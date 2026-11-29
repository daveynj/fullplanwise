import { sql } from "drizzle-orm";
import { db } from "./db";
import { CANCEL_REASON_TEXT_MAX, isCancelReason } from "@shared/cancel-reasons";

/** Creates the cancel_reasons table if it is missing. Safe to call every start. */
export async function ensureCancelReasonsTable(): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS cancel_reasons (
      id serial PRIMARY KEY,
      user_id integer NOT NULL,
      reason text NOT NULL,
      text text,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);
}

/** Reads the optional reason from the cancel request body. Anything unexpected is ignored. */
export function parseCancelReason(body: unknown): { reason: string; text: string | null } | null {
  const b = (body ?? {}) as { reason?: unknown; text?: unknown };
  if (!isCancelReason(b.reason)) return null;
  const text = typeof b.text === "string" ? b.text.trim().slice(0, CANCEL_REASON_TEXT_MAX) : "";
  return { reason: b.reason, text: text || null };
}

/** Stores why a teacher cancelled. Never throws: the cancellation matters more than the note. */
export async function recordCancelReason(userId: number, body: unknown): Promise<void> {
  const parsed = parseCancelReason(body);
  if (!parsed) return;
  try {
    await db.execute(sql`
      INSERT INTO cancel_reasons (user_id, reason, text)
      VALUES (${userId}, ${parsed.reason}, ${parsed.text})
    `);
  } catch {
    console.error("Could not store the cancellation reason");
  }
}
