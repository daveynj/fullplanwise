// The homepage shows one real teacher's words, exactly as she wrote them, and
// without her name (no permission to name her yet).
import { describe, it, expect } from "vitest";
import { hero } from "@shared/homepage-content";

describe("homepage teacher quote", () => {
  it("is her exact sentence, unnamed", () => {
    expect(hero.teacherQuote.text).toBe(
      "Just wanted to let you know that I am really enjoying your platform, thus far I have thrown some pretty technical stuff at it and it has surpassed my expectations.",
    );
    expect(hero.teacherQuote.attribution).not.toMatch(/Catherine|Soares/i);
  });
});
