import { CEFR_LEVEL_NAMES } from "./lesson-public-metadata";
import { PUBLIC_LESSON_TAGS, type PublicLessonTag } from "./public-lesson-tags";
import { LEVEL_TEACHING_NOTES, type CefrLevel } from "./library-browse";

/**
 * Titles, headings and descriptions for the free lesson library's hub pages
 * (/esl-lessons, /esl-lessons/<level>, /esl-lessons/topics/<topic>).
 *
 * One place for both the server prerender (what Google and AI crawlers read)
 * and the client page, so the two can't drift apart.
 *
 * Wording follows what teachers type into Google. Search Console (Aug–Nov 2026)
 * showed searches like "a1 english lesson plans", "a1 lesson plans",
 * "a1 english lesson plans for adults" and "create lesson plans online": teachers
 * search for "lesson plans", not "lessons".
 */

const BRAND = "PlanWise ESL";

function levelName(level: string): string {
  return CEFR_LEVEL_NAMES[level] ?? level;
}

/** The index of the whole library. */
export const LIBRARY_INDEX_HEADING = "Free ESL Conversation Lesson Plans (A1–C2)";
export const LIBRARY_INDEX_TITLE = `Free ESL Conversation Lesson Plans for Adults (A1–C2) | ${BRAND}`;

export function libraryIndexDescription(count: number): string {
  const lead = count > 0 ? `${count} free` : "Free";
  return `${lead} ready-to-teach ESL conversation lesson plans for adults, A1 to C2: key vocabulary, a levelled reading and discussion questions. No login.`;
}

export function libraryIndexIntro(): string {
  return "Free, ready-to-teach ESL conversation lesson plans for adults at every CEFR level, A1 to C2. Open any lesson with no login.";
}

/** A level page, e.g. /esl-lessons/a1. */
export function libraryLevelHeading(level: string): string {
  return `Free ${level} ESL Lesson Plans for Adults (${levelName(level)})`;
}

export function libraryLevelTitle(level: string): string {
  return `${libraryLevelHeading(level)} | ${BRAND}`;
}

export function libraryLevelDescription(level: string, count: number): string {
  const name = levelName(level).toLowerCase();
  const lead = count > 0 ? `${count} ready-to-teach` : "Ready-to-teach";
  return `Free ${level} ${name} ESL lesson plans for adults: ${lead} conversation lessons with vocabulary, a reading and discussion questions.`;
}

export function libraryLevelIntro(level: string): string {
  const note = LEVEL_TEACHING_NOTES[level as CefrLevel] ?? "";
  return `Free ${level} ${levelName(level).toLowerCase()} ESL lesson plans for adults, ready to teach with no login.${note ? ` ${note}` : ""}`;
}

/** A theme page, e.g. /esl-lessons/topics/holidays. */
export function libraryTopicHeading(topic: PublicLessonTag): string {
  return `Free ${PUBLIC_LESSON_TAGS[topic]} ESL Lesson Plans (A1–C2)`;
}

export function libraryTopicTitle(topic: PublicLessonTag): string {
  return `${libraryTopicHeading(topic)} | ${BRAND}`;
}
