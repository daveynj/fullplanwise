import type { Express, Request, Response } from 'express';
import { storage } from './storage';
import { lessonPath } from '@shared/lesson-url';
import { isSelfCanonicalLesson } from '@shared/cross-domain-canonical';
import { PUBLIC_LESSON_TAGS, publicTags } from '@shared/public-lesson-tags';
import {
  TRY_LEVELS,
  TRY_KEY_WORDS,
  TRY_TOPIC_MAX_LENGTH,
  type TryLesson,
  type TryLessonResult,
} from '@shared/try-a-lesson-page';
import { sectionsOf, questionText, hasRenderableSections } from './lesson-prerender';
import { RecentLimit } from './password-reset-email';

/**
 * Matching for the "Try a lesson" door (/try-a-lesson). No AI runs here: it
 * picks the closest lesson from the free public library.
 *
 * Only public lessons are read, and only their title, level, curated tags,
 * public address, warm-up questions and key words. The teacher's original
 * request (`topic`), notes and student are never selected or returned
 * (.agents/memory/lesson-topic-privacy.md).
 */

export interface TryLessonSource {
  id: number;
  title: string;
  cefrLevel: string;
  isPublic?: boolean | null;
  publicSlug?: string | null;
  publicLevel?: string | null;
  tags?: string[] | null;
  content: unknown;
  createdAt: Date | string;
}

const WARM_UP_MAX = 5;
const RESULTS_WHEN_NO_TOPIC_FITS = 3;
const LEVEL_INDEX = new Map<string, number>(TRY_LEVELS.map((lv, i) => [lv, i]));

const STOP_WORDS = new Set(['the', 'and', 'for', 'about', 'with', 'english', 'lesson', 'lessons', 'topic', 'talk', 'how', 'what', 'some']);

const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

/** Lower-case word stems of a text: letters and digits only, short and filler words dropped. */
export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
    .map((w) => (w.endsWith('ies') && w.length > 4 ? `${w.slice(0, -3)}y` : w.endsWith('s') && !w.endsWith('ss') && w.length > 3 ? w.slice(0, -1) : w));
}

function fieldHits(queryTokens: string[], field: string[]): number {
  let hits = 0;
  for (const q of queryTokens) {
    if (field.some((t) => t === q || (q.length >= 4 && t.length >= 4 && (t.startsWith(q) || q.startsWith(t))))) hits += 1;
  }
  return hits;
}

interface Candidate {
  lesson: TryLesson;
  createdAt: number;
  titleTokens: string[];
  tagTokens: string[];
  wordTokens: string[];
  warmUpTokens: string[];
}

/** A public lesson with its warm-up questions and exactly five key words, or null when it has not got them. */
function toCandidate(source: TryLessonSource): Candidate | null {
  if (!source || source.isPublic !== true) return null;
  // The same lessons the sitemap lists: not hosted elsewhere, and with something to show.
  if (!isSelfCanonicalLesson(source) || !hasRenderableSections(source.content)) return null;
  const sections = sectionsOf(source.content).filter(Boolean);
  const warmUp = [
    ...new Set(
      sections
        .filter((s) => s.type === 'warmup' || s.type === 'warm-up')
        .flatMap((s) => (Array.isArray(s.questions) ? s.questions : []))
        .map(questionText)
        .filter(Boolean),
    ),
  ].slice(0, WARM_UP_MAX);
  const keyWords = sections
    .filter((s) => s.type === 'vocabulary')
    .flatMap((s) => (Array.isArray(s.words) ? s.words : []))
    .map((w) => str(w?.term) || str(w?.word))
    .filter(Boolean)
    .slice(0, TRY_KEY_WORDS);
  if (!warmUp.length || keyWords.length < TRY_KEY_WORDS) return null;

  const tagWords = publicTags(source.tags).flatMap((tag) => [tag, PUBLIC_LESSON_TAGS[tag]]).join(' ');
  return {
    lesson: {
      id: source.id,
      title: source.title,
      level: source.cefrLevel,
      path: lessonPath(source),
      warmUp,
      keyWords,
      exactLevel: true,
    },
    createdAt: new Date(source.createdAt).getTime() || 0,
    titleTokens: tokens(source.title),
    tagTokens: tokens(tagWords),
    wordTokens: tokens(keyWords.join(' ')),
    warmUpTokens: tokens(warmUp.join(' ')),
  };
}

const levelGap = (a: string, b: string) => Math.abs((LEVEL_INDEX.get(a) ?? 99) - (LEVEL_INDEX.get(b) ?? 99));

/**
 * The best lesson for a level and a topic.
 * - Topic words found: the best-scoring lesson, preferring the exact level and
 *   then the nearest one (title counts most, then theme, key words, warm-up).
 * - Nothing fits (or no topic): the three lessons nearest to the level.
 */
export function matchTryLessons(lessons: readonly TryLessonSource[], level: string, topic: string): TryLessonResult {
  const candidates = lessons.map(toCandidate).filter((c): c is Candidate => !!c);
  const query = [...new Set(tokens(topic))];
  const scored = candidates.map((c) => ({
    c,
    gap: levelGap(c.lesson.level, level),
    score:
      5 * fieldHits(query, c.titleTokens) +
      4 * fieldHits(query, c.tagTokens) +
      3 * fieldHits(query, c.wordTokens) +
      fieldHits(query, c.warmUpTokens),
  }));
  const toResult = (item: (typeof scored)[number]): TryLesson => ({ ...item.c.lesson, exactLevel: item.gap === 0 });
  const newest = (a: (typeof scored)[number], b: (typeof scored)[number]) => b.c.createdAt - a.c.createdAt || b.c.lesson.id - a.c.lesson.id;

  const fitting = scored.filter((s) => s.score > 0);
  if (query.length && fitting.length) {
    fitting.sort((a, b) => a.gap - b.gap || b.score - a.score || newest(a, b));
    return { level, matched: 'topic', results: [toResult(fitting[0])] };
  }
  scored.sort((a, b) => a.gap - b.gap || newest(a, b));
  return { level, matched: 'nearest', results: scored.slice(0, RESULTS_WHEN_NO_TOPIC_FITS).map(toResult) };
}

// ---------------------------------------------------------------------------
// Route: GET /api/try-a-lesson?level=B1&topic=travel
// ---------------------------------------------------------------------------

/** Searches per address per 10 minutes. The page makes one request per search. */
export const TRY_LESSON_LIMIT = 30;
const TRY_LESSON_WINDOW_MS = 10 * 60 * 1000;
const CACHE_MS = 10 * 60 * 1000;

let cached: { builtAt: number; lessons: TryLessonSource[] } | null = null;
let inFlight: Promise<TryLessonSource[]> | null = null;

export function clearTryLessonCache(): void {
  cached = null;
  inFlight = null;
}

async function loadLessons(): Promise<TryLessonSource[]> {
  if (cached && Date.now() - cached.builtAt < CACHE_MS) return cached.lessons;
  inFlight ??= (async () => {
    try {
      const lessons = (await storage.getPublicLessonsWithContent()) as TryLessonSource[];
      cached = { builtAt: Date.now(), lessons };
      return lessons;
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}

export function registerTryALessonRoutes(
  app: Express,
  deps: { load?: () => Promise<TryLessonSource[]>; limiter?: RecentLimit } = {},
): void {
  const load = deps.load ?? loadLessons;
  const limiter = deps.limiter ?? new RecentLimit(TRY_LESSON_LIMIT, TRY_LESSON_WINDOW_MS);

  app.get('/api/try-a-lesson', async (req: Request, res: Response) => {
    res.set('Cache-Control', 'no-store');
    if (!limiter.allow(req.ip || 'unknown')) {
      return res.status(429).json({ message: 'Too many searches from this address. Please try again in a few minutes.' });
    }
    const level = typeof req.query.level === 'string' ? req.query.level.toUpperCase() : '';
    if (!LEVEL_INDEX.has(level)) return res.status(400).json({ message: 'Choose a level from A1 to C2.' });
    const rawTopic = req.query.topic;
    if (rawTopic !== undefined && typeof rawTopic !== 'string') return res.status(400).json({ message: 'Topic must be text.' });
    const topic = (rawTopic ?? '').trim();
    if (topic.length > TRY_TOPIC_MAX_LENGTH) {
      return res.status(400).json({ message: `Keep the topic under ${TRY_TOPIC_MAX_LENGTH} characters.` });
    }
    try {
      const result = matchTryLessons(await load(), level, topic);
      if (!result.results.length) return res.status(404).json({ message: 'No lessons are available just now.' });
      return res.json(result);
    } catch (error) {
      console.error('Error matching a library lesson:', error);
      return res.status(503).json({ message: 'Lessons are temporarily unavailable. Please try again shortly.' });
    }
  });
}
