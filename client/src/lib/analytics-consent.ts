/**
 * Consent for Google Analytics (Google Consent Mode v2).
 *
 * client/index.html sets every consent signal to "denied" before GA starts, so
 * nothing is stored or read until a visitor says yes. "Accept" switches
 * analytics_storage on. Advertising signals stay denied: PlanWise doesn't use
 * them. The choice is remembered in this browser (localStorage).
 *
 * The student's page (/s/...) and the class screen (?class=1) never ask and
 * never turn analytics on: those are used by the teacher's students.
 */

export const CONSENT_STORAGE_KEY = "planwise_analytics_consent";
/** Fired by the footer's "Cookie settings" link to open the bar again. */
export const OPEN_COOKIE_SETTINGS_EVENT = "planwise:cookie-settings";

export type ConsentChoice = "granted" | "denied";

/** Student pages and the class screen: analytics stays off and no bar is shown. */
export function isStudentFacingPage(pathname: string, search: string): boolean {
  if (pathname === "/s" || pathname.startsWith("/s/")) return true;
  return new URLSearchParams(search).get("class") === "1";
}

export function readConsent(): ConsentChoice | null {
  try {
    const value = localStorage.getItem(CONSENT_STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

/** Google's own cookies: _ga and _ga_<stream id>. */
export function analyticsCookieNames(cookie: string): string[] {
  return cookie
    .split(";")
    .map((part) => part.split("=")[0].trim())
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));
}

function clearAnalyticsCookies(): void {
  try {
    const hostParts = location.hostname.split(".");
    const domains = [location.hostname, ...(hostParts.length > 2 ? [hostParts.slice(-2).join(".")] : [location.hostname])];
    for (const name of analyticsCookieNames(document.cookie)) {
      for (const domain of Array.from(new Set(domains))) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`;
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${domain}`;
      }
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    }
  } catch {
    // Nothing to do if cookies can't be changed.
  }
}

/** Remembers the choice and tells Google. Declining also removes Google's cookies. */
export function saveConsent(choice: ConsentChoice): void {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Private mode: the choice just lasts until the page is closed.
  }
  try {
    (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.("consent", "update", { analytics_storage: choice });
  } catch {
    // Analytics must never break the page.
  }
  if (choice === "denied") clearAnalyticsCookies();
}
