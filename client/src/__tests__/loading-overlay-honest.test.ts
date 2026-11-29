import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

describe("loading overlay", () => {
  const source = readFileSync(
    resolve(__dirname, "../components/shared/loading-overlay.tsx"),
    "utf8",
  );

  it("contains no invented statistics or fake community activity", () => {
    expect(source).not.toMatch(/\d\s*%/);
    expect(source).not.toMatch(/\b3x\b/);
    expect(source).not.toMatch(/Other teachers/i);
    expect(source).not.toMatch(/Teaching Tip/i);
  });
});
