import { sql } from "drizzle-orm";
import { db } from "./db";
import { sanitizeSignupSource } from "@shared/signup-source";

/**
 * Where each new teacher came from (first visit's utm values, referrer and
 * landing page), for the team scoreboard.
 *
 * Like users.created_at, these columns are deliberately NOT in the drizzle
 * `users` schema: sign-in selects every user column on every request, so a
 * column still being added would break logins. They are written with a
 * separate, best-effort UPDATE after the account exists.
 */

let ready: Promise<void> | undefined;

export function ensureSignupSourceColumns(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      for (const column of [
        "signup_utm_source",
        "signup_utm_medium",
        "signup_utm_campaign",
        "signup_referrer",
        "signup_landing_path",
      ]) {
        await db.execute(sql.raw(`ALTER TABLE users ADD COLUMN IF NOT EXISTS ${column} text`));
      }
    })().catch((error) => {
      ready = undefined;
      console.error("[Users] Could not add the sign-up source columns:", error);
      throw error;
    });
  }
  return ready;
}

/** Stores the sign-up source for a new account. Never throws: a sign-up must not fail over this. */
export async function saveSignupSource(userId: number, raw: unknown): Promise<void> {
  try {
    const source = sanitizeSignupSource(raw);
    if (!Object.values(source).some(Boolean)) return;
    await ensureSignupSourceColumns();
    await db.execute(sql`
      UPDATE users SET
        signup_utm_source = ${source.utmSource},
        signup_utm_medium = ${source.utmMedium},
        signup_utm_campaign = ${source.utmCampaign},
        signup_referrer = ${source.referrer},
        signup_landing_path = ${source.landingPath}
      WHERE id = ${userId}
    `);
  } catch (error) {
    console.error("[Users] Could not save the sign-up source:", error);
  }
}
