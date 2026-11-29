/**
 * Where a teacher's first visit came from (first touch). Kept in the browser
 * until they register, then stored on their account. Shared by the client
 * (capture) and the server (validate and truncate).
 */
export const SIGNUP_SOURCE_MAX = 200;

export interface SignupSource {
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  referrer: string | null;
  landingPath: string | null;
}

function clean(value: unknown): string | null {
  if (typeof value !== "string") return null;
  // Drop control characters and surrounding space; keep at most 200 characters.
  const text = value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, SIGNUP_SOURCE_MAX);
  return text || null;
}

/** Accepts the raw request value (anything) and returns safe, truncated fields. */
export function sanitizeSignupSource(raw: unknown): SignupSource {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    utmSource: clean(input.utm_source),
    utmMedium: clean(input.utm_medium),
    utmCampaign: clean(input.utm_campaign),
    referrer: clean(input.referrer),
    landingPath: clean(input.landing),
  };
}
