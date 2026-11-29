// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { RecentLimit } from "./password-reset-email";
import { registrationRateLimit, shortHash } from "./registration-rate-limit";

function run(mw: ReturnType<typeof registrationRateLimit>, ip: string) {
  const res: any = {
    statusCode: 200,
    body: undefined,
    status(c: number) { this.statusCode = c; return this; },
    json(b: unknown) { this.body = b; return this; },
  };
  const next = vi.fn();
  mw({ ip } as any, res, next);
  return { res, next };
}

describe("registrationRateLimit", () => {
  it("allows 5 sign-ups per IP and answers 429 on the 6th", () => {
    const mw = registrationRateLimit(new RecentLimit(5, 60 * 60 * 1000));
    for (let i = 0; i < 5; i++) expect(run(mw, "1.2.3.4").next).toHaveBeenCalled();
    const sixth = run(mw, "1.2.3.4");
    expect(sixth.next).not.toHaveBeenCalled();
    expect(sixth.res.statusCode).toBe(429);
  });

  it("counts each IP on its own", () => {
    const mw = registrationRateLimit(new RecentLimit(1, 60 * 60 * 1000));
    expect(run(mw, "1.1.1.1").next).toHaveBeenCalled();
    expect(run(mw, "2.2.2.2").next).toHaveBeenCalled();
    expect(run(mw, "1.1.1.1").res.statusCode).toBe(429);
  });
});

describe("shortHash", () => {
  it("is short, stable, case-insensitive and does not contain the address", () => {
    const h = shortHash("Teacher@Example.com");
    expect(h).toBe(shortHash(" teacher@example.com "));
    expect(h).toHaveLength(8);
    expect(h).not.toContain("teacher");
  });
});
