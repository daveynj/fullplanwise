/**
 * The coach's "next step": one suggestion per student, chosen by fixed rules
 * (no AI). Pure functions, so every rule and the order they are checked in
 * can be tested without a database. The route is in ./coach-routes.ts.
 *
 * Rules, checked in this order for each student:
 *   1. add_student   - the teacher has no students yet (one suggestion, no student).
 *   2. mark_taught   - a lesson made for the student is not marked "We did this".
 *                      A lesson made in the last 12 hours is never asked about:
 *                      it is the coming class, so it goes to 4/5.
 *   4. turn_on_page  - two or more lessons taught and the student page is off.
 *                      Checked before 3 when nothing is waiting, with "Make
 *                      <name>'s next lesson" as a second button.
 *   3. make_next     - the last lesson is marked taught and nothing newer is waiting.
 *   5. lesson_ready  - a lesson made in the last 12 hours, not taught yet.
 *   first_lesson     - a student with no lessons yet (none of 2-5 can apply).
 *
 * The lesson-ready step (/generate?ready=<id>) has just offered "Open the
 * lesson" and "Send <Name> their page" for the lesson it shows, so rules 4 and
 * 5 stay quiet for that lesson: the student then gets no suggestion.
 */
import { TAUGHT_IT_MIN_AGE_HOURS } from "../../shared/class-loop";
import { isLessonDone } from "../../shared/student-page";

export type CoachRuleId =
  | "add_student"
  | "mark_taught"
  | "make_next"
  | "turn_on_page"
  | "lesson_ready"
  | "first_lesson";

export type CoachAction =
  | { kind: "link"; href: string }
  | { kind: "mark_taught"; assignmentId: number; lessonId: number }
  | { kind: "turn_on_page" };

export interface CoachSuggestion {
  rule: CoachRuleId;
  /** Null only for add_student. */
  studentId: number | null;
  message: string;
  button: string;
  action: CoachAction;
  /** A quieter second button (its clicks count as rule "make_next"). */
  secondary?: { button: string; action: CoachAction };
}

export interface CoachStudent {
  id: number;
  name: string;
  pageEnabled?: boolean | null;
}

/** One row of the student's lessons (storage.getStudentLessons). */
export interface CoachLessonRow {
  id: number;
  lessonId: number;
  status: string | null;
  assignedAt: Date | string;
  completedAt?: Date | string | null;
  madeByStudent?: boolean | null;
  lesson?: { title?: string | null } | null;
}

export interface CoachStudentData {
  student: CoachStudent;
  lessons: CoachLessonRow[];
  /** Words on the student's list (student_vocabulary). */
  wordCount: number;
}

export interface CoachOptions {
  now?: Date;
  /** The lesson the lesson-ready step has just shown, if any. */
  readyShownLessonId?: number | null;
}

/** A lesson made more recently than this is "the next class", not one to ask about. */
export const FRESH_LESSON_MS = TAUGHT_IT_MIN_AGE_HOURS * 60 * 60 * 1000;

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "your student";
}

function possessive(name: string): string {
  return /s$/i.test(name) ? `${name}’` : `${name}’s`;
}

function time(value: Date | string | null | undefined): number {
  if (!value) return 0;
  const t = new Date(value).getTime();
  return Number.isFinite(t) ? t : 0;
}

function generateLink(studentId: number): string {
  return `/generate?studentId=${studentId}`;
}

export const ADD_STUDENT_SUGGESTION: CoachSuggestion = {
  rule: "add_student",
  studentId: null,
  message: "Who are you teaching this week? Add them and their first lesson builds around them.",
  button: "Add a student",
  action: { kind: "link", href: "/generate" },
};

function turnOnPage(studentId: number, name: string): CoachSuggestion {
  return {
    rule: "turn_on_page",
    studentId,
    message: `Give ${name} their flashcards between classes.`,
    button: "Turn on their page",
    action: { kind: "turn_on_page" },
  };
}

/** The one next step for one student, or null when the lesson-ready step has just covered it. */
export function suggestionForStudent(data: CoachStudentData, options: CoachOptions = {}): CoachSuggestion | null {
  const now = (options.now ?? new Date()).getTime();
  const { student } = data;
  const name = firstName(student.name);
  const names = possessive(name);

  // Lessons the student made on their page are not ones the teacher teaches.
  const lessons = data.lessons
    .filter((row) => !row.madeByStudent)
    .sort((a, b) => time(b.assignedAt) - time(a.assignedAt) || b.id - a.id);
  const taught = lessons.filter((row) => isLessonDone(row.status));
  const waiting = lessons.find((row) => !isLessonDone(row.status)) ?? null;
  const taughtBefore = taught.length > 0;
  const freshLesson = waiting !== null && now - time(waiting.assignedAt) < FRESH_LESSON_MS;

  // 2. Not marked taught.
  if (waiting && !freshLesson) {
    const title = waiting.lesson?.title?.trim() || "the last lesson";
    return {
      rule: "mark_taught",
      studentId: student.id,
      message: `Did you teach ‘${title}’ with ${name}? Mark it done and ${names} words are saved.`,
      button: "We did this",
      action: { kind: "mark_taught", assignmentId: waiting.id, lessonId: waiting.lessonId },
    };
  }

  // 4 before 3: nothing waiting, two or more taught and the page is off. The
  // next lesson stays one click away as the second button.
  if (!waiting && taught.length >= 2 && !student.pageEnabled) {
    return {
      ...turnOnPage(student.id, name),
      secondary: { button: `Make ${names} next lesson`, action: { kind: "link", href: generateLink(student.id) } },
    };
  }

  // 3. Taught, nothing newer.
  if (!waiting && taughtBefore) {
    const n = Math.max(0, Math.floor(data.wordCount || 0));
    return {
      rule: "make_next",
      studentId: student.id,
      message: `${names} next lesson uses their word list (${n} ${n === 1 ? "word" : "words"}).`,
      button: `Make ${names} next lesson`,
      action: { kind: "link", href: generateLink(student.id) },
    };
  }

  // No lessons yet.
  if (!waiting) {
    return {
      rule: "first_lesson",
      studentId: student.id,
      message: `${names} first lesson builds around them.`,
      button: `Make ${names} first lesson`,
      action: { kind: "link", href: generateLink(student.id) },
    };
  }

  // A lesson made in the last 12 hours, not taught yet. The lesson-ready step
  // has just offered both 4 and 5 for it.
  if (options.readyShownLessonId != null && waiting.lessonId === options.readyShownLessonId) return null;

  // 4. Page off after two or more lessons.
  if (taught.length >= 2 && !student.pageEnabled) return turnOnPage(student.id, name);

  // 5. Lesson ready ("next" once the student has been taught before).
  return {
    rule: "lesson_ready",
    studentId: student.id,
    message: taughtBefore ? `${names} next lesson is ready.` : `${names} lesson is ready.`,
    button: "Open it",
    action: { kind: "link", href: `/lessons/${waiting.lessonId}` },
  };
}

/** Every suggestion for one teacher: add_student when there are no students, else one per student. */
export function coachNextSteps(students: CoachStudentData[], options: CoachOptions = {}): CoachSuggestion[] {
  if (students.length === 0) return [ADD_STUDENT_SUGGESTION];
  const out: CoachSuggestion[] = [];
  for (const data of students) {
    const suggestion = suggestionForStudent(data, options);
    if (suggestion) out.push(suggestion);
  }
  return out;
}
