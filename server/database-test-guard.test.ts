// @vitest-environment node
import { describe, it, expect } from "vitest";
import { databaseModeForEnv, TEST_DATABASE_BLOCKED_MESSAGE } from "./database-url";

describe("databaseModeForEnv", () => {
  it("is normal outside vitest", () => {
    expect(databaseModeForEnv({ NEON_DATABASE_URL: "postgres://x/y" })).toEqual({ mode: "normal" });
  });

  it("blocks the live database under vitest without TEST_DATABASE_URL", () => {
    expect(
      databaseModeForEnv({ VITEST: "true", NEON_DATABASE_URL: "postgres://live/db", DATABASE_URL: "postgres://live/db" }),
    ).toEqual({ mode: "blocked" });
    expect(TEST_DATABASE_BLOCKED_MESSAGE).toMatch(/TEST_DATABASE_URL/);
  });

  it("uses TEST_DATABASE_URL under vitest when it is set", () => {
    expect(
      databaseModeForEnv({ VITEST: "true", TEST_DATABASE_URL: "postgres://test/db", NEON_DATABASE_URL: "postgres://live/db" }),
    ).toEqual({ mode: "test", connectionString: "postgres://test/db" });
  });

  it("rejects a TEST_DATABASE_URL that is not a postgres URL", () => {
    expect(() => databaseModeForEnv({ VITEST: "true", TEST_DATABASE_URL: "http://nope" })).toThrow(/TEST_DATABASE_URL/);
  });
});
