import { sql } from "drizzle-orm";
import { db } from "./db";
import type { KnownWordCheckResult } from "@shared/known-word-check";

/**
 * One row per lesson made for a student whose known words were checked
 * (shared/known-word-check.ts): how many lesson words repeat a word the
 * student already knows, and which. Measure only: nothing in the lesson is
 * changed, so leaks_first and leaks_final are the same number for now; the
 * two columns leave room for a fix step later. Counts and the repeated words
 * only; no names or other personal data.
 *
 * Kept out of the drizzle schema like the other tables added at startup: the
 * table is created the first time a check is recorded.
 */

let ready: Promise<void> | undefined;

export function ensureKnownWordChecksTable(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS known_word_checks (
          id serial PRIMARY KEY,
          lesson_id integer NOT NULL,
          student_id integer,
          checked_at timestamptz NOT NULL DEFAULT now(),
          known_words integer NOT NULL DEFAULT 0,
          leaks_first integer NOT NULL,
          leaks_final integer NOT NULL,
          words text
        )
      `);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS known_word_checks_checked_at_idx ON known_word_checks (checked_at)`);
    })().catch((error) => {
      ready = undefined;
      throw error;
    });
  }
  return ready;
}

/** The one log line per check, e.g. `[known-words] lesson=12 leaks_first=1 leaks_final=1 words="negotiating"`. */
export function knownWordCheckLogLine(lessonId: number, check: KnownWordCheckResult): string {
  const words = check.words.length ? ` words="${check.words.join(", ").replace(/"/g, "'")}"` : "";
  return `[known-words] lesson=${lessonId} leaks_first=${check.leaks} leaks_final=${check.leaks}${words}`;
}

/**
 * Logs and saves the check for a saved lesson. Never throws: the lesson is
 * already saved, so a failure here is only logged.
 */
export async function recordKnownWordCheck(
  lessonId: number,
  studentId: number | null | undefined,
  check: KnownWordCheckResult | null | undefined,
): Promise<void> {
  if (!check) return;
  try {
    console.log(knownWordCheckLogLine(lessonId, check));
    await ensureKnownWordChecksTable();
    await db.execute(sql`
      INSERT INTO known_word_checks (lesson_id, student_id, known_words, leaks_first, leaks_final, words)
      VALUES (
        ${lessonId}, ${studentId ?? null}, ${check.knownWords}, ${check.leaks}, ${check.leaks},
        ${check.words.length ? check.words.join(", ") : null}
      )
    `);
  } catch (error) {
    console.error(`[known-words] Could not save the check for lesson ${lessonId}:`, error);
  }
}
