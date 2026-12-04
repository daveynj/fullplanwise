// @vitest-environment node
/**
 * The founder's 15-minute walkthrough call link is teacher-only chrome:
 * - defined once in shared/site-facts.ts (FOUNDER_WALKTHROUGH_CALL_URL)
 * - used only in the lesson-ready screen and the Coach next-step panel
 * - never hardcoded elsewhere, never on public pages, library lessons,
 *   class mode, presenter, fullscreen, print, or the student's own page
 * - carries no tracking parameters with names or ids.
 */
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "fs";
import path from "path";
import { FOUNDER_WALKTHROUGH_CALL_URL } from "@shared/site-facts";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");

function collectFiles(dir: string, exts: RegExp): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name !== "__tests__" && name !== "node_modules" && name !== "dist") {
        out.push(...collectFiles(full, exts));
      }
    } else if (exts.test(name) && !/\.test\.(ts|tsx)$/.test(name)) {
      out.push(full);
    }
  }
  return out;
}

function rel(file: string): string {
  return path.relative(ROOT, file).split(path.sep).join("/");
}

describe("founder walkthrough call link placement", () => {
  it("keeps the URL in one shared constant with no tracking parameters", () => {
    const parsed = new URL(FOUNDER_WALKTHROUGH_CALL_URL);
    expect(parsed.origin + parsed.pathname).toBe(
      "https://calendly.com/daveynj113/planwiseesl-walkthrough-with-dave-15-min",
    );
    expect(parsed.search).toBe("");
    expect(parsed.hash).toBe("");

    const allFiles = [
      ...collectFiles(path.join(ROOT, "client", "src"), /\.(ts|tsx)$/),
      ...collectFiles(path.join(ROOT, "server"), /\.(ts|tsx)$/),
      ...collectFiles(path.join(ROOT, "shared"), /\.(ts|tsx)$/),
      ...collectFiles(path.join(ROOT, "public"), /\.(txt|html|json|xml)$/),
    ];

    const withLiteralUrl = allFiles
      .filter((file) => readFileSync(file, "utf8").includes("calendly.com"))
      .map(rel)
      .sort();

    expect(withLiteralUrl).toEqual(["shared/site-facts.ts"]);
  });

  it("uses FOUNDER_WALKTHROUGH_CALL_URL only in LessonReady and CoachPanel", () => {
    const allCode = [
      ...collectFiles(path.join(ROOT, "client", "src"), /\.(ts|tsx)$/),
      ...collectFiles(path.join(ROOT, "server"), /\.(ts|tsx)$/),
      ...collectFiles(path.join(ROOT, "shared"), /\.(ts|tsx)$/),
    ];

    const users = allCode
      .filter((file) => rel(file) !== "shared/site-facts.ts")
      .filter((file) => readFileSync(file, "utf8").includes("FOUNDER_WALKTHROUGH_CALL_URL"))
      .map(rel)
      .sort();

    expect(users).toEqual([
      "client/src/components/coach/CoachPanel.tsx",
      "client/src/components/lesson/lesson-ready.tsx",
    ]);
  });

  it("only mounts LessonReady and CoachPanel on teacher-only pages", () => {
    const clientFiles = collectFiles(path.join(ROOT, "client", "src"), /\.(ts|tsx)$/);

    const lessonReadyImporters = clientFiles
      .filter((file) => rel(file) !== "client/src/components/lesson/lesson-ready.tsx")
      .filter((file) => /from\s+["'][^"']*lesson\/lesson-ready["']/.test(readFileSync(file, "utf8")))
      .map(rel)
      .sort();
    expect(lessonReadyImporters).toEqual(["client/src/pages/lesson-generator-page.tsx"]);

    const coachPanelImporters = clientFiles
      .filter((file) => !rel(file).startsWith("client/src/components/coach/"))
      .filter((file) => /from\s+["'][^"']*coach\/CoachPanel["']/.test(readFileSync(file, "utf8")))
      .map(rel)
      .sort();
    expect(coachPanelImporters).toEqual([
      "client/src/components/home/student-home.tsx",
      "client/src/pages/student-detail-page.tsx",
    ]);
  });
});
