import { trackEvent } from "@/lib/analytics";

/**
 * Google Analytics on a student's page (/s/<code>/...), with nothing that
 * identifies the student. Analytics storage stays off on student pages
 * (client/index.html), so no cookie is set. The page's address holds the
 * student's private code, so Google only ever gets a generic address ("/s",
 * "/s/flashcards"), the title "Student page" and no referrer: on the first
 * page view (client/index.html), on each page of the student's site
 * (`useAnonymousStudentPage`) and on every event below. Never add a student
 * id, name, code or word to these events.
 */

export const STUDENT_PAGE_GA_TITLE = "Student page";

/** "/s/<code>/lessons/42" → "/s/lessons"; "/s/<code>" → "/s". Must match client/index.html. */
export function studentPageGaPath(pathname: string): string {
  const parts = pathname.split("/");
  const section = parts[3] && /^[a-z-]+$/.test(parts[3]) ? `/${parts[3]}` : "";
  return `/s${section}`;
}

export function anonymousStudentPage(): Record<string, string> {
  let origin = "";
  let path = "/s";
  try {
    origin = window.location.origin;
    path = studentPageGaPath(window.location.pathname);
  } catch {
    // No window: a bare "/s".
  }
  return { page_location: `${origin}${path}`, page_path: path, page_title: STUDENT_PAGE_GA_TITLE, page_referrer: "" };
}

/** Sets the generic address and title for everything GA sends from this page on. */
export function setAnonymousStudentPage(): void {
  try {
    (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.("set", anonymousStudentPage());
  } catch {
    // Analytics must never break the page.
  }
}

/** The student opened their page. */
export function trackStudentPageOpened(): void {
  trackEvent("student_page_opened", anonymousStudentPage());
}

/** The student finished a flashcard session of `cards` cards. */
export function trackFlashcardsSessionDone(cards: number): void {
  const count = Number.isFinite(cards) && cards > 0 ? Math.floor(cards) : 0;
  trackEvent("flashcards_session_done", { cards: count, ...anonymousStudentPage() });
}
