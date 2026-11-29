// The product is always written "PlanWise ESL" (decided 28 Nov 2026). This
// catches the old spellings "PLAN WISE ESL" and "Plan Wise ESL" coming back in
// the signed-in app and public pages. shared/site-facts.ts and the SEO/JSON-LD
// alternate names list old spellings on purpose, so they are not checked here.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";

function clientSource(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return clientSource(path);
    return /\.(tsx?|css)$/.test(name) && !/\.test\./.test(name) ? [path] : [];
  });
}

const files = clientSource("client/src").filter(
  (file) => !/SEOHead\.tsx$/.test(file),
);

describe("PlanWise ESL is spelled one way", () => {
  it("finds client source to check", () => {
    expect(files.length).toBeGreaterThan(20);
  });

  it.each(files)("%s doesn't use PLAN WISE or Plan Wise ESL", (file) => {
    const text = readFileSync(file, "utf8");
    expect(text).not.toMatch(/PLAN WISE|Plan Wise ESL/);
  });
});
