/**
 * The lesson the lesson-ready step (/generate?ready=<id>) showed last in this
 * tab. The coach is told about it so it does not repeat "Open the lesson" or
 * "Send <Name> their page" straight after. Storage may be blocked: then the
 * coach simply doesn't know.
 */
const KEY = "planwise.coach.readyShown";

export function rememberReadyShown(lessonId: number): void {
  try {
    window.sessionStorage.setItem(KEY, String(lessonId));
  } catch {
    // Not available: nothing to remember.
  }
}

export function readyShownLessonId(): number | null {
  try {
    const n = Number(window.sessionStorage.getItem(KEY));
    return Number.isInteger(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}
