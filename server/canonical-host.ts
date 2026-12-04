import type { RequestHandler } from "express";

/**
 * Consolidate browser/crawler page visits on the existing non-www domain.
 * Read Host directly: Express trusts a proxy for session handling, but a
 * caller-supplied X-Forwarded-Host must not trigger this redirect.
 * APIs and non-read requests retain their existing behavior, including
 * webhook delivery, sign-in, checkout and request-bound gateway signatures.
 */
export const redirectWwwPages: RequestHandler = (req, res, next) => {
  if (
    (req.method !== "GET" && req.method !== "HEAD") ||
    !/^www\.planwiseesl\.com\.?(?::\d+)?$/i.test(req.headers.host ?? "") ||
    /^\/api(?:\/|$)/i.test(req.path) ||
    !req.originalUrl.startsWith("/")
  ) {
    next();
    return;
  }

  // Concatenate the original path/query, rather than resolving it as a URL:
  // even a path starting "//" must never replace the trusted destination host.
  res.redirect(308, `https://planwiseesl.com${req.originalUrl}`);
};
