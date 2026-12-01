import { trackEvent } from "@/lib/analytics";

/**
 * Counts of how students use their page, with nothing that identifies them.
 * Analytics storage stays off on student pages (client/index.html), so no
 * cookie is set. The page's address holds the student's private code and the
 * tab title holds their name, so both are replaced with a generic page here
 * rather than left for Google to fill in. Never add a student id, name, code
 * or word to these events.
 */
function anonymousPage(): Record<string, string> {
  let origin = "";
  try {
    origin = window.location.origin;
  } catch {
    // No window: leave the origin empty.
  }
  return { page_location: `${origin}/s`, page_path: "/s", page_title: "Student page", page_referrer: "" };
}

/** The student opened their page. */
export function trackStudentPageOpened(): void {
  trackEvent("student_page_opened", anonymousPage());
}

/** The student finished a flashcard session of `cards` cards. */
export function trackFlashcardsSessionDone(cards: number): void {
  const count = Number.isFinite(cards) && cards > 0 ? Math.floor(cards) : 0;
  trackEvent("flashcards_session_done", { cards: count, ...anonymousPage() });
}
