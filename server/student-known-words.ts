import type { InsertStudentVocabulary, StudentVocabulary } from "@shared/schema";
import { storage } from "./storage";

/**
 * Words a teacher says a student already knows: typed or pasted when adding
 * or editing a student, so even the first lesson avoids teaching them again.
 *
 * They go in the student's word list with source "known" (not "lesson", and
 * not "manual", which already means a word whose lesson was deleted). The
 * lesson maker always avoids them and may reuse them where they fit, like any
 * learned word. They stay off the student's own page and flashcards: the
 * student didn't learn them in a PlanWise lesson, and they have no lesson,
 * example or picture to practise with.
 */
export const KNOWN_WORD_SOURCE = "known";

/** At most this many words from one paste. */
export const MAX_KNOWN_WORDS_PER_PASTE = 200;

/** The lesson maker gets every known word, up to this many. */
export const MAX_KNOWN_WORDS_FOR_LESSONS = 300;

/**
 * The lesson maker gets the student's words from lessons, newest first, up to
 * this many: about a year of weekly lessons (5 words plus a few idioms each).
 * The list is the only thing that stops a lesson teaching an old word again
 * as new, so it should hold the student's whole history; the ceiling only
 * keeps the request from growing without end.
 */
export const MAX_LESSON_WORDS_FOR_LESSONS = 400;

const MAX_WORD_LENGTH = 60;

/**
 * Pure: the words in what the teacher pasted. Commas, semicolons, tabs and new
 * lines separate words; list bullets and numbers are dropped; repeats (any
 * capitals) count once. A phrase such as "look forward to" stays one item.
 */
export function parseKnownWords(text: unknown): string[] {
  if (typeof text !== "string") return [];
  const seen = new Set<string>();
  const words: string[] = [];
  for (const piece of text.split(/[,;\t\r\n]+/)) {
    const word = piece
      .replace(/^\s*(?:[-*•·–]+|\d+[.)])\s*/, "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^["'“”‘’]+|["'“”‘’.]+$/g, "")
      .trim();
    if (!word || word.length > MAX_WORD_LENGTH) continue;
    const key = word.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    words.push(word);
    if (words.length >= MAX_KNOWN_WORDS_PER_PASTE) break;
  }
  return words;
}

export function isKnownWord(word: Pick<StudentVocabulary, "source">): boolean {
  return word.source === KNOWN_WORD_SOURCE;
}

/** The words a student learned in PlanWise lessons: what their own page and flashcards show. */
export function lessonWordsOnly<T extends Pick<StudentVocabulary, "source">>(vocabulary: T[]): T[] {
  return vocabulary.filter((word) => !isKnownWord(word));
}

/**
 * Pure: the rows to add, leaving out words already in the student's list
 * (from a lesson or an earlier paste).
 */
export function newKnownWordRows(
  student: { id: number; cefrLevel: string },
  pasted: string[],
  existing: Array<Pick<StudentVocabulary, "word">>,
): InsertStudentVocabulary[] {
  const have = new Set(existing.map((row) => row.word.trim().toLowerCase()));
  return pasted
    .filter((word) => !have.has(word.toLowerCase()))
    .map((word) => ({
      studentId: student.id,
      lessonId: null,
      word,
      definition: null,
      cefrLevel: student.cefrLevel,
      kind: null,
      source: KNOWN_WORD_SOURCE,
    }));
}

/**
 * Saves the pasted words for a student the caller has already checked belongs
 * to the teacher. Returns how many were new.
 */
export async function saveKnownWords(student: { id: number; cefrLevel: string }, text: unknown): Promise<number> {
  const pasted = parseKnownWords(text);
  if (pasted.length === 0) return 0;
  const existing = await storage.getStudentVocabulary(student.id);
  const rows = newKnownWordRows(student, pasted, existing);
  if (rows.length === 0) return 0;
  await storage.addStudentVocabulary(rows);
  return rows.length;
}

/**
 * For the add and edit student routes: the student is saved whatever happens
 * here, so a failure to save the words is logged and counted as none added.
 */
export async function saveKnownWordsSafely(student: { id: number; cefrLevel: string }, text: unknown): Promise<number> {
  try {
    return await saveKnownWords(student, text);
  } catch (error) {
    console.error(`[Known words] Could not save known words for student ${student.id}:`, error);
    return 0;
  }
}

/**
 * Pure: the words a new lesson should not teach again, from the student's
 * list: their words from lessons (newest first), plus every word the teacher
 * said the student knows, however old.
 */
export function wordsToAvoidFrom(
  vocabulary: Array<Pick<StudentVocabulary, "word" | "source" | "learnedAt">>,
  lessonWordLimit = MAX_LESSON_WORDS_FOR_LESSONS,
): string[] {
  const newestFirst = [...vocabulary].sort((a, b) => new Date(b.learnedAt).getTime() - new Date(a.learnedAt).getTime());
  const fromLessons = newestFirst.filter((row) => !isKnownWord(row)).slice(0, lessonWordLimit);
  const known = newestFirst.filter(isKnownWord).slice(0, MAX_KNOWN_WORDS_FOR_LESSONS);
  const seen = new Set<string>();
  const words: string[] = [];
  for (const row of [...fromLessons, ...known]) {
    const word = row.word?.trim();
    if (!word || seen.has(word.toLowerCase())) continue;
    seen.add(word.toLowerCase());
    words.push(word);
  }
  return words;
}
