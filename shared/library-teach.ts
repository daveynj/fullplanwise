/**
 * "Teach this to a student" on a free library lesson.
 *
 * A teacher (paying or not) adds a library lesson to one of their students.
 * The server saves a copy of the lesson in the teacher's lessons, for that
 * student, and plans it (student_lessons, status "assigned"). When the teacher
 * presses "We did this", the copy's words join the student's list, exactly as
 * with a lesson PlanWise made for them. Nothing is generated, so it costs no
 * AI and is open to teachers whose free time has ended.
 *
 * Shared by the server (server/library-lesson-teach.ts) and the lesson page.
 */
import { targetWordsOf } from "./lesson-words";

/** The note saved on the teacher's copy, so the app can tell a library copy from a made lesson. */
export const LIBRARY_COPY_NOTE = "From the free library";

/** Where the lesson page sends a signed-out visitor: sign up, then back to this lesson with the picker open. */
export const LIBRARY_TEACH_SOURCE = "library-teach";
export const TEACH_QUERY_PARAM = "teach";

export const TEACH_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

export function isLibraryCopy(lesson: { notes?: string | null } | null | undefined): boolean {
  return lesson?.notes === LIBRARY_COPY_NOTE;
}

/** The sign-up link for a signed-out visitor on a library lesson at `lessonPath`. */
export function teachSignupHref(lessonPath: string): string {
  const back = `${lessonPath}?${TEACH_QUERY_PARAM}=1`;
  return `/auth?register=true&source=${LIBRARY_TEACH_SOURCE}&redirect=${encodeURIComponent(back)}`;
}

/** True when the page was opened from the sign-up redirect, so the picker opens by itself. */
export function wantsTeachPicker(search: string): boolean {
  return new URLSearchParams(search).get(TEACH_QUERY_PARAM) === "1";
}

const norm = (word: string) => word.trim().toLowerCase();

/** The lesson's target words, lower case and without repeats (what the server compares). */
export function normalisedTargetWords(content: unknown): string[] {
  return [...new Set(targetWordsOf(content).map(norm).filter(Boolean))];
}

/** How many of the lesson's target words are already in the student's word list. */
export function countKnownTargetWords(content: unknown, studentWords: string[]): number {
  const known = new Set(studentWords.map(norm));
  return normalisedTargetWords(content).filter((w) => known.has(w)).length;
}

/** "Maria already knows 2 of these words." */
export function knownWordsLine(name: string, known: number): string {
  return `${name} already knows ${known} of these words.`;
}

/** The lesson maker with this student, the library lesson's topic and level filled in. */
export function skipKnownWordsHref(studentId: number, topic: string, level: string): string {
  return `/generate?studentId=${studentId}&topic=${encodeURIComponent(topic)}&level=${encodeURIComponent(level)}`;
}

/** Shown under the link when the teacher can't make lessons now (it goes to the subscribe page). */
export function madeForStudentReason(name: string): string {
  return `Lessons made for ${name} use their word list: they avoid re-teaching words they already know and can bring earlier ones back where they fit.`;
}

export const SUBSCRIBE_PATH = "/buy-credits";
