/**
 * Closing the class loop: what happens when a class with a student ends.
 *
 * A lesson's words join the student's list only when the teacher presses
 * "We did this". These shared rules decide when the presenter asks for it,
 * what the "Send <Name> their page" message says, and which answers
 * "How did the class go?" accepts. The server side is server/class-loop.ts.
 */

/** Events saved in class_events (one row per lesson and event). */
export const CLASS_EVENT_OPENED = "opened";
export const CLASS_EVENT_LAST_STAGE = "last_stage";
export const CLASS_EVENT_STUDENT_PAGE_SENT = "student_page_sent";
export type ClassEvent =
  | typeof CLASS_EVENT_OPENED
  | typeof CLASS_EVENT_LAST_STAGE
  | typeof CLASS_EVENT_STUDENT_PAGE_SENT;

/**
 * Whether the class has reached the end of today's route: the class screen
 * reports its last stage (its stage count is the class link's route), or it
 * is on the last stage of the route the presenter shows.
 */
export function isLastStageOfRoute(
  stage: { id: string; index: number; total: number } | null | undefined,
  routeStageIds: string[],
): boolean {
  if (!stage) return false;
  if (stage.total > 0 && stage.index === stage.total - 1) return true;
  return routeStageIds.length > 0 && stage.id === routeStageIds[routeStageIds.length - 1];
}

/** "How did the class go?" (teacher_feedback.kind = "class"). */
export const FEEDBACK_KIND_CLASS = "class";
export const CLASS_FEEDBACK_CHOICES = [
  { value: "went_well", label: "Went well" },
  { value: "ok", label: "OK" },
  { value: "didnt_work", label: "Didn’t work" },
] as const;
export type ClassFeedbackChoice = (typeof CLASS_FEEDBACK_CHOICES)[number]["value"];
/** The optional line of text is one line, not an essay. */
export const FEEDBACK_TEXT_MAX = 300;

/** Feedback kinds the server accepts, and the choices each allows. */
export const FEEDBACK_CHOICES: Record<string, readonly string[]> = {
  [FEEDBACK_KIND_CLASS]: CLASS_FEEDBACK_CHOICES.map((c) => c.value),
};

/** "Taught it?" on the teacher home: planned lessons at least this old. */
export const TAUGHT_IT_MIN_AGE_HOURS = 12;
export const TAUGHT_IT_MAX_ROWS = 5;

/**
 * The message "Send <Name> their page" copies. After class it points at
 * today's lesson; before class (the lesson-ready step) at getting ready.
 */
export function studentPageMessage(name: string, url: string, when: "after_class" | "before_class"): string {
  const first = name.trim() || "there";
  return when === "after_class"
    ? `Hi ${first}, here’s your page with today’s lesson, your words and flashcards: ${url}`
    : `Hi ${first}, here’s your page. You can read before our next lesson and practise your words with flashcards: ${url}`;
}
