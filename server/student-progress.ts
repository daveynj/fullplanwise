import { sql } from "drizzle-orm";
import { db } from "./db";

/**
 * Where each of a teacher's students is, for the teacher home: how many
 * lessons they have, how many are made but not yet marked "We did this", how
 * many words they have learned, when they were last taught, and how they have
 * practised their flashcards on their own page. A few queries for all
 * students at once, so the home page can show every student's status.
 *
 * Every query is limited to the signed-in teacher's students
 * (`students.teacher_id`), and the practice summary also drops any row for a
 * student who is not in that list.
 */
export interface StudentProgress {
  studentId: number;
  lessonCount: number;
  untaughtCount: number;
  wordCount: number;
  lastTaughtAt: string | null;
  /** Days in the last 7 with at least one flashcard answer. */
  practiceDaysThisWeek: number;
  /** Flashcard answers in the last 7 days. */
  reviewsThisWeek: number;
  lastPractisedAt: string | null;
  /** Up to 3 words due for practice that the student has marked "Not yet" most. */
  stillLearning: string[];
}

export const PRACTICE_WINDOW_DAYS = 7;
export const STILL_LEARNING_SHOWN = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

interface ProgressRow {
  student_id: number | string;
  lesson_count: number | string | null;
  untaught_count: number | string | null;
  word_count: number | string | null;
  last_taught_at: Date | string | null;
  last_practised_at?: Date | string | null;
}

/** One flashcard answer in the last 7 days. */
export interface PracticeLogRow {
  student_id: number | string;
  practised_at: Date | string;
}

/** A practised word that is due again, with how often it was marked "Not yet". */
export interface DueWordRow {
  student_id: number | string;
  word: string | null;
  practice_level: number | string | null;
  again_count: number | string | null;
}

export interface PracticeSummary {
  practiceDaysThisWeek: number;
  reviewsThisWeek: number;
  stillLearning: string[];
}

const toCount = (value: number | string | null | undefined): number => {
  const n = Number(value ?? 0);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

const toIso = (value: Date | string | null | undefined): string | null => {
  if (!value) return null;
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date.toISOString();
};

/**
 * Each student's practice in the 7 days up to `now`: the days with at least
 * one answer (24-hour days counted back from `now`), the number of answers, and up to 3 words still
 * being learned. A still-learning word is one due again that the student has
 * marked "Not yet" at least once: most "Not yet" answers first, then the
 * lowest flashcard level. Rows for students not in `studentIds` are ignored.
 */
export function summarisePractice(
  studentIds: number[],
  logRows: PracticeLogRow[],
  dueWords: DueWordRow[],
  now: Date = new Date(),
): Map<number, PracticeSummary> {
  const since = now.getTime() - PRACTICE_WINDOW_DAYS * DAY_MS;
  const days = new Map<number, Set<string>>();
  const reviews = new Map<number, number>();
  const candidates = new Map<number, { word: string; again: number; level: number }[]>();
  for (const id of studentIds) {
    days.set(id, new Set());
    reviews.set(id, 0);
    candidates.set(id, []);
  }

  for (const row of logRows) {
    const id = Number(row.student_id);
    const when = new Date(row.practised_at).getTime();
    if (!days.has(id) || isNaN(when) || when < since || when > now.getTime()) continue;
    // Days counted from the start of the window, so 7 x 24 hours is never 8 days.
    days.get(id)!.add(String(Math.min(PRACTICE_WINDOW_DAYS - 1, Math.floor((when - since) / DAY_MS))));
    reviews.set(id, reviews.get(id)! + 1);
  }

  for (const row of dueWords) {
    const id = Number(row.student_id);
    const word = row.word?.trim();
    const again = toCount(row.again_count);
    if (!candidates.has(id) || !word || again === 0) continue;
    candidates.get(id)!.push({ word, again, level: toCount(row.practice_level) });
  }

  const summaries = new Map<number, PracticeSummary>();
  for (const id of studentIds) {
    const seen = new Set<string>();
    const stillLearning = candidates.get(id)!
      .sort((a, b) => b.again - a.again || a.level - b.level || a.word.localeCompare(b.word))
      .filter(({ word }) => {
        const key = word.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, STILL_LEARNING_SHOWN)
      .map(({ word }) => word);
    summaries.set(id, { practiceDaysThisWeek: days.get(id)!.size, reviewsThisWeek: reviews.get(id)!, stillLearning });
  }
  return summaries;
}

export function shapeStudentProgress(
  rows: ProgressRow[],
  practice: Map<number, PracticeSummary> = new Map(),
): StudentProgress[] {
  return rows.map((row) => {
    const studentId = Number(row.student_id);
    const summary = practice.get(studentId);
    return {
      studentId,
      lessonCount: toCount(row.lesson_count),
      untaughtCount: toCount(row.untaught_count),
      wordCount: toCount(row.word_count),
      lastTaughtAt: toIso(row.last_taught_at),
      practiceDaysThisWeek: summary?.practiceDaysThisWeek ?? 0,
      reviewsThisWeek: summary?.reviewsThisWeek ?? 0,
      lastPractisedAt: toIso(row.last_practised_at),
      stillLearning: summary?.stillLearning ?? [],
    };
  });
}

export async function getStudentProgress(teacherId: number, now: Date = new Date()): Promise<StudentProgress[]> {
  // Lessons a student made for themselves are not ones the teacher teaches, so
  // they don't count as "not taught yet" (the same rule as the lesson maker's
  // "Did you teach it?" prompt).
  const result = await db.execute(sql`
    SELECT s.id AS student_id,
      (SELECT count(*)::int FROM student_lessons sl
        WHERE sl.student_id = s.id AND NOT sl.made_by_student) AS lesson_count,
      (SELECT count(*)::int FROM student_lessons sl
        WHERE sl.student_id = s.id AND NOT sl.made_by_student
          AND coalesce(sl.status, 'assigned') <> 'completed') AS untaught_count,
      (SELECT count(*)::int FROM student_vocabulary v WHERE v.student_id = s.id) AS word_count,
      (SELECT max(sl.completed_at) FROM student_lessons sl
        WHERE sl.student_id = s.id AND sl.status = 'completed') AS last_taught_at,
      (SELECT max(pl.practised_at) FROM student_practice_log pl
        WHERE pl.student_id = s.id) AS last_practised_at
    FROM students s
    WHERE s.teacher_id = ${teacherId}
  `);
  const rows = result.rows as unknown as ProgressRow[];
  if (rows.length === 0) return [];

  const since = new Date(now.getTime() - PRACTICE_WINDOW_DAYS * DAY_MS);
  const log = await db.execute(sql`
    SELECT pl.student_id, pl.practised_at
    FROM student_practice_log pl
    JOIN students s ON s.id = pl.student_id
    WHERE s.teacher_id = ${teacherId} AND pl.practised_at >= ${since}
  `);
  const due = await db.execute(sql`
    SELECT v.student_id, v.word, v.practice_level,
      (SELECT count(*)::int FROM student_practice_log pl
        WHERE pl.student_id = v.student_id AND pl.vocabulary_id = v.id AND pl.result = 'again') AS again_count
    FROM student_vocabulary v
    JOIN students s ON s.id = v.student_id
    WHERE s.teacher_id = ${teacherId}
      AND v.last_practised_at IS NOT NULL
      AND v.next_practice_at IS NOT NULL AND v.next_practice_at <= ${now}
  `);

  const practice = summarisePractice(
    rows.map((row) => Number(row.student_id)),
    log.rows as unknown as PracticeLogRow[],
    due.rows as unknown as DueWordRow[],
    now,
  );
  return shapeStudentProgress(rows, practice);
}

/**
 * Up to STILL_LEARNING_SHOWN words for one student that are due for practice
 * and have been marked "Not yet" at least once, using the same ranking as
 * getStudentProgress.
 */
export async function stillLearningWordsFor(studentId: number, now: Date = new Date()): Promise<string[]> {
  const due = await db.execute(sql`
    SELECT v.student_id, v.word, v.practice_level,
      (SELECT count(*)::int FROM student_practice_log pl
        WHERE pl.student_id = v.student_id AND pl.vocabulary_id = v.id AND pl.result = 'again') AS again_count
    FROM student_vocabulary v
    WHERE v.student_id = ${studentId}
      AND v.last_practised_at IS NOT NULL
      AND v.next_practice_at IS NOT NULL AND v.next_practice_at <= ${now}
  `);
  const summary = summarisePractice([studentId], [], due.rows as unknown as DueWordRow[], now).get(studentId);
  return summary?.stillLearning ?? [];
}
