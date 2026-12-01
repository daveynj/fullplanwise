/**
 * The lesson the lesson-ready step last showed, remembered for the coach so it
 * doesn't repeat that screen's prompts.
 */
import { describe, it, expect, afterEach, vi } from "vitest";
import { readyShownLessonId, rememberReadyShown } from "@/components/coach/coach-memory";

afterEach(() => {
  vi.restoreAllMocks();
  try { window.sessionStorage.clear(); } catch { /* storage can be unavailable in tests */ }
});

describe("coach memory", () => {
  it("is empty at first, then returns the last lesson shown", () => {
    expect(readyShownLessonId()).toBeNull();
    rememberReadyShown(41);
    rememberReadyShown(42);
    expect(readyShownLessonId()).toBe(42);
  });

  it("ignores a value that isn't a lesson id", () => {
    window.sessionStorage.setItem("planwise.coach.readyShown", "abc");
    expect(readyShownLessonId()).toBeNull();
    window.sessionStorage.setItem("planwise.coach.readyShown", "-3");
    expect(readyShownLessonId()).toBeNull();
  });

  it("never throws when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(() => rememberReadyShown(7)).not.toThrow();
    expect(readyShownLessonId()).toBeNull();
  });
});
