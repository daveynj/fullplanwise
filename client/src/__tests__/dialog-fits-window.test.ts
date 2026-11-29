// @vitest-environment node
//
// Dialogs must never be taller than the window. On a 1366×768 laptop the Add
// Student form (with its "Words they already know" box) was about 806px tall
// in a 642px window, with no scrolling, so "Save Student" could not be reached.
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

describe("shared dialog", () => {
  it("caps its height at the window and scrolls inside", () => {
    const source = readFileSync(resolve(__dirname, "../components/ui/dialog.tsx"), "utf8");
    const content = source.slice(source.indexOf("const DialogContent"), source.indexOf("DialogContent.displayName"));
    expect(content).toContain("max-h-[calc(100dvh-2rem)]");
    expect(content).toContain("overflow-y-auto");
  });
});
