// @vitest-environment node
/**
 * The coach panel is only for the teacher home and a student's detail page.
 * It must never reach the class screen, the presenter, full screen or the
 * student's own page (/s/...), so only those two files may import it.
 */
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "fs";
import path from "path";

const CLIENT_SRC = path.resolve(import.meta.dirname, "..");

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name !== "__tests__" && name !== "node_modules") out.push(...sourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name)) {
      out.push(full);
    }
  }
  return out;
}

describe("where the coach panel appears", () => {
  it("is imported only by the teacher home and the student's detail page", () => {
    const importers = sourceFiles(CLIENT_SRC)
      .filter((file) => !file.includes(`${path.sep}components${path.sep}coach${path.sep}`))
      .filter((file) => /from\s+["'][^"']*coach\/CoachPanel["']/.test(readFileSync(file, "utf8")))
      .map((file) => path.relative(CLIENT_SRC, file).split(path.sep).join("/"))
      .sort();
    expect(importers).toEqual(["components/home/student-home.tsx", "pages/student-detail-page.tsx"]);
  });
});
