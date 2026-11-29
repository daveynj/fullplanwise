import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  isStudentFacingPage,
  readConsent,
  saveConsent,
  type ConsentChoice,
} from "@/lib/analytics-consent";

/**
 * A small bar at the bottom asking whether to count the visit with Google
 * Analytics. Shown until the visitor chooses; "Cookie settings" in the footer
 * opens it again. Never shown on a student's page or the class screen.
 */
export function ConsentBar() {
  const [location] = useLocation();
  const [choice, setChoice] = useState<ConsentChoice | null>(() => readConsent());
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
  }, []);

  if (isStudentFacingPage(location, window.location.search)) return null;
  if (choice !== null && !reopened) return null;

  const decide = (next: ConsentChoice) => {
    saveConsent(next);
    setChoice(next);
    setReopened(false);
  };

  return (
    <div
      role="region"
      aria-label="Analytics choice"
      className="fixed bottom-0 inset-x-0 z-50 border-t bg-white shadow-[0_-2px_8px_rgba(0,0,0,0.08)]"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-3 text-sm text-gray-700 sm:flex-row sm:items-center sm:justify-between">
        <p>
          We use Google Analytics to see which pages help teachers. OK to count your visit?{" "}
          <Link href="/privacy" className="underline">Privacy</Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <Button size="sm" variant="outline" onClick={() => decide("denied")}>No thanks</Button>
          <Button size="sm" onClick={() => decide("granted")}>Accept</Button>
        </div>
      </div>
    </div>
  );
}

/** Footer link that opens the bar again so the visitor can change their choice. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}
    >
      Cookie settings
    </button>
  );
}
