import type { LessonGenerateParams } from '@shared/schema';
import { EXPRESSIONS_SECTION_TYPE } from '@shared/lesson-expressions';
import { knownWordLeaksIn, type KnownWordLeak } from '@shared/known-word-check';
import { checkLessonSection, findSection, fixSection, lessonSectionContext } from './lesson-check';
import type { LessonSectionContext } from './lesson-prompt';
import { sectionFromReply, type LessonSectionRegenerator } from './lesson-repair';

/**
 * Checks a lesson made for a student, after the lesson check and repair, for
 * words the student already knows (see shared/known-word-check.ts), and fixes
 * what it can:
 *
 * - When a target word repeats a known word, the vocabulary section is
 *   requested again once, through the same single-section request the lesson
 *   repair uses, with the repeated words added to the words to avoid. The new
 *   section is kept when it is complete and repeats fewer known words.
 * - An idiom or phrasal verb that repeats a known word is taken out of its
 *   section, as long as the section keeps at least one.
 *
 * Whatever happens, the lesson is never failed over this: when words still
 * repeat, the lesson is kept and the result says so, so it can be counted.
 */

export interface KnownWordCheckResult {
  /** How many known words the lesson was checked against. */
  knownWords: number;
  /** Lesson words that repeated a known word before any fix. */
  leaksFirst: number;
  /** Lesson words that still repeat a known word in the lesson as saved. */
  leaksFinal: number;
  wordsFirst: string[];
  wordsFinal: string[];
  /** Whether the vocabulary section was requested again. */
  retried: boolean;
}

export interface KnownWordCheckOptions {
  params: LessonGenerateParams;
  regenerator: LessonSectionRegenerator;
  /** The words this lesson should not teach again (server/lesson-generation.ts wordsToAvoid). */
  knownWords: string[];
  model?: string;
  /** Start of each log line, e.g. "[Job 1a2b]". */
  logPrefix?: string;
}

type Section = Record<string, unknown>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const allLeaks = (content: unknown, knownWords: string[]): KnownWordLeak[] => {
  const leaks = knownWordLeaksIn(content, knownWords);
  return [...leaks.vocabulary, ...leaks.expressions];
};

const listLeaks = (leaks: KnownWordLeak[]) =>
  leaks.map((leak) => (leak.word.toLowerCase() === leak.known.toLowerCase() ? `"${leak.word}"` : `"${leak.word}" (known: "${leak.known}")`)).join(', ');

/** Gets a replacement vocabulary section ready for the lesson, as the first lesson reply's words are. */
function prepareWords(section: Section): void {
  if (!Array.isArray(section.words)) return;
  for (const word of section.words) {
    if (!isRecord(word)) continue;
    if (!word.imagePrompt && typeof word.term === 'string' && word.term) {
      word.imagePrompt = `An illustration showing the meaning of "${word.term}" in a clear, educational way. No text visible in the image.`;
    }
    word.imageBase64 = null;
  }
}

/**
 * Checks the lesson and fixes repeated known words in place. Returns null
 * when there were no known words to check against. Never throws for a failed
 * request; the outcome is logged and returned.
 */
export async function checkKnownWords(
  content: { sections?: unknown; [key: string]: unknown },
  options: KnownWordCheckOptions,
): Promise<KnownWordCheckResult | null> {
  const { params, regenerator, model } = options;
  const knownWords = options.knownWords.filter((word) => typeof word === 'string' && word.trim());
  if (!knownWords.length || !Array.isArray(content.sections)) return null;
  const sections = content.sections as unknown[];
  const prefix = options.logPrefix ? `${options.logPrefix} ` : '';

  const first = knownWordLeaksIn(content, knownWords);
  const firstAll = [...first.vocabulary, ...first.expressions];
  const result: KnownWordCheckResult = {
    knownWords: knownWords.length,
    leaksFirst: firstAll.length,
    leaksFinal: firstAll.length,
    wordsFirst: firstAll.map((leak) => leak.word),
    wordsFinal: firstAll.map((leak) => leak.word),
    retried: false,
  };
  if (!firstAll.length) return result;

  console.warn(`${prefix}Known words: the lesson teaches ${firstAll.length} word(s) the student already knows: ${listLeaks(firstAll)}`);

  if (first.vocabulary.length) {
    result.retried = true;
    try {
      // No target words in the context, so the request chooses new ones; the
      // repeated words join the words to avoid.
      const lesson: LessonSectionContext = { ...lessonSectionContext(content), targetWords: [] };
      const avoid = [...knownWords, ...first.vocabulary.map((leak) => leak.word)];
      const reply = await regenerator.regenerateLessonSection('vocabulary', params, lesson, avoid, model);
      const retry = sectionFromReply(reply, 'vocabulary');
      if (!retry) throw new Error('the reply had no vocabulary section');
      fixSection('vocabulary', retry);
      const check = checkLessonSection('vocabulary', retry);
      const retryLeaks = knownWordLeaksIn({ sections: [retry] }, knownWords).vocabulary;
      if (check.status !== 'ok') {
        console.error(`${prefix}Known words: the new vocabulary section was ${check.status} (${check.detail}); keeping the first one`);
      } else if (retryLeaks.length >= first.vocabulary.length) {
        console.error(`${prefix}Known words: the new vocabulary section still teaches known words (${listLeaks(retryLeaks)}); keeping the first one`);
      } else {
        const original = findSection(content, 'vocabulary');
        if (typeof original?.title === 'string' && typeof retry.title !== 'string') retry.title = original.title;
        prepareWords(retry);
        const index = sections.findIndex((item) => isRecord(item) && item.type === 'vocabulary');
        sections[index] = retry;
        console.log(`${prefix}Known words: replaced the vocabulary section (${check.detail})`);
      }
    } catch (error) {
      console.error(
        `${prefix}Known words: asking for a new vocabulary section failed: ${error instanceof Error ? error.message : String(error)}; keeping the first one`,
      );
    }
  }

  if (first.expressions.length) {
    const section = sections.find((item): item is Section => isRecord(item) && item.type === EXPRESSIONS_SECTION_TYPE);
    if (section && Array.isArray(section.items)) {
      const repeated = new Set(first.expressions.map((leak) => leak.word.toLowerCase()));
      const kept = section.items.filter(
        (item) => !(isRecord(item) && typeof item.expression === 'string' && repeated.has(item.expression.trim().toLowerCase())),
      );
      if (kept.length > 0 && kept.length < section.items.length) {
        console.log(`${prefix}Known words: took ${section.items.length - kept.length} known idiom(s) or phrasal verb(s) out of their section`);
        section.items = kept;
      } else if (kept.length === 0) {
        console.error(`${prefix}Known words: every idiom and phrasal verb is one the student knows; keeping the section as it is`);
      }
    }
  }

  const final = allLeaks(content, knownWords);
  result.leaksFinal = final.length;
  result.wordsFinal = final.map((leak) => leak.word);
  if (final.length) {
    console.error(`${prefix}Known words: the lesson is kept, but still teaches known word(s): ${listLeaks(final)}`);
  }
  return result;
}
