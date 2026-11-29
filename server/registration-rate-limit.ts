import type { NextFunction, Request, Response } from "express";
import { createHash } from "crypto";
import { RecentLimit } from "./password-reset-email";

/** Sign-up attempts per IP address per hour. */
export const REGISTRATION_LIMIT_PER_HOUR = 5;

/**
 * In-memory sliding window per IP (same approach as the password-reset limit).
 * Pass your own limiter in tests.
 */
export function registrationRateLimit(
  limiter: RecentLimit = new RecentLimit(REGISTRATION_LIMIT_PER_HOUR, 60 * 60 * 1000),
) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!limiter.allow(req.ip || "unknown")) {
      return res.status(429).json({ message: "Too many sign-up attempts from this address. Please try again in an hour." });
    }
    next();
  };
}

/** A short, one-way tag for log lines, so an email address never appears in them. */
export function shortHash(value: string): string {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex").slice(0, 8);
}
