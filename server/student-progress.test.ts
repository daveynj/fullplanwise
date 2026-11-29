// @vitest-environment node
// Every student's progress in one call, for the teacher home.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";

vi.mock("./db", () => ({ db: { execute: vi.fn(async () => ({ rows: [] })) } }));

import { shapeStudentProgress } from "./student-progress";

describe("student progress for the teacher home", () => {
  it("turns database rows into counts and an ISO date", () => {
    const shaped = shapeStudentProgress([
      { student_id: "7", lesson_count: "3", untaught_count: 1, word_count: "15", last_taught_at: new Date("2026-11-25T10:00:00Z") },
      { student_id: 9, lesson_count: null, untaught_count: null, word_count: null, last_taught_at: null },
    ]);
    expect(shaped).toEqual([
      { studentId: 7, lessonCount: 3, untaughtCount: 1, wordCount: 15, lastTaughtAt: "2026-11-25T10:00:00.000Z" },
      { studentId: 9, lessonCount: 0, untaughtCount: 0, wordCount: 0, lastTaughtAt: null },
    ]);
  });

  it("ignores impossible values", () => {
    const [row] = shapeStudentProgress([
      { student_id: 1, lesson_count: -2, untaught_count: "abc", word_count: 4.7, last_taught_at: "not a date" },
    ]);
    expect(row).toEqual({ studentId: 1, lessonCount: 0, untaughtCount: 0, wordCount: 4, lastTaughtAt: null });
  });

  it("is registered before /api/students/:id, so 'progress' is not read as a student id", () => {
    const routes = readFileSync(join(__dirname, "routes.ts"), "utf-8");
    const progress = routes.indexOf('app.get("/api/students/progress"');
    const byId = routes.indexOf('app.get("/api/students/:id"');
    expect(progress).toBeGreaterThan(-1);
    expect(byId).toBeGreaterThan(-1);
    expect(progress).toBeLessThan(byId);
  });
});
