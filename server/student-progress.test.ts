// @vitest-environment node
// Every student's progress in one call, for the teacher home, including how
// they have practised their flashcards in the last 7 days.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";
import { PgDialect } from "drizzle-orm/pg-core";

const database = vi.hoisted(() => ({ execute: vi.fn(async (_query: unknown) => ({ rows: [] as unknown[] })) }));
vi.mock("./db", () => ({ db: database }));

import { getStudentProgress, shapeStudentProgress, summarisePractice } from "./student-progress";

const NOW = new Date("2026-12-01T12:00:00Z");
const daysAgo = (days: number, hour = 12) => new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000 + (hour - 12) * 60 * 60 * 1000);

const empty = { practiceDaysThisWeek: 0, reviewsThisWeek: 0, lastPractisedAt: null, stillLearning: [] };

describe("student progress for the teacher home", () => {
  it("turns database rows into counts and an ISO date", () => {
    const shaped = shapeStudentProgress([
      { student_id: "7", lesson_count: "3", untaught_count: 1, word_count: "15", last_taught_at: new Date("2026-11-25T10:00:00Z") },
      { student_id: 9, lesson_count: null, untaught_count: null, word_count: null, last_taught_at: null },
    ]);
    expect(shaped).toEqual([
      { studentId: 7, lessonCount: 3, untaughtCount: 1, wordCount: 15, lastTaughtAt: "2026-11-25T10:00:00.000Z", ...empty },
      { studentId: 9, lessonCount: 0, untaughtCount: 0, wordCount: 0, lastTaughtAt: null, ...empty },
    ]);
  });

  it("ignores impossible values", () => {
    const [row] = shapeStudentProgress([
      { student_id: 1, lesson_count: -2, untaught_count: "abc", word_count: 4.7, last_taught_at: "not a date", last_practised_at: "nope" },
    ]);
    expect(row).toEqual({ studentId: 1, lessonCount: 0, untaughtCount: 0, wordCount: 4, lastTaughtAt: null, ...empty });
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

describe("practice summary", () => {
  it("counts days with practice separately from the number of cards", () => {
    const log = [
      { student_id: 7, practised_at: daysAgo(0, 9) },
      { student_id: 7, practised_at: daysAgo(0, 10) },
      { student_id: 7, practised_at: daysAgo(0, 11) },
      { student_id: "7", practised_at: daysAgo(2) },
      { student_id: 7, practised_at: daysAgo(5).toISOString() },
    ];
    const summary = summarisePractice([7], log, [], NOW).get(7);
    expect(summary).toEqual({ practiceDaysThisWeek: 3, reviewsThisWeek: 5, stillLearning: [] });
  });

  it("only counts the last 7 days", () => {
    const log = [
      { student_id: 7, practised_at: daysAgo(6, 13) },
      { student_id: 7, practised_at: daysAgo(7, 11) },
      { student_id: 7, practised_at: daysAgo(10) },
      { student_id: 7, practised_at: "not a date" },
    ];
    expect(summarisePractice([7], log, [], NOW).get(7)).toMatchObject({ practiceDaysThisWeek: 1, reviewsThisWeek: 1 });
  });

  it("never counts more than 7 days, even when answers fall on 8 calendar dates", () => {
    const log = [
      { student_id: 7, practised_at: new Date("2026-11-24T13:00:00Z") },
      ...[25, 26, 27, 28, 29, 30].map((day) => ({ student_id: 7, practised_at: new Date(`2026-11-${day}T11:00:00Z`) })),
      { student_id: 7, practised_at: new Date("2026-12-01T11:00:00Z") },
      { student_id: 7, practised_at: NOW },
    ];
    expect(summarisePractice([7], log, [], NOW).get(7)).toMatchObject({ practiceDaysThisWeek: 7, reviewsThisWeek: 9 });
  });

  it("chooses up to 3 still-learning words: most 'Not yet' answers, then the lowest level", () => {
    const due = [
      { student_id: 7, word: "deadline", practice_level: 2, again_count: 0 },
      { student_id: 7, word: "mitigate", practice_level: 0, again_count: 4 },
      { student_id: 7, word: "bottleneck", practice_level: 0, again_count: 2 },
      { student_id: 7, word: "leverage", practice_level: 1, again_count: 2 },
      { student_id: 7, word: "Mitigate", practice_level: 0, again_count: 1 },
      { student_id: 7, word: "outsource", practice_level: 0, again_count: 1 },
      { student_id: 7, word: "  ", practice_level: 0, again_count: 9 },
    ];
    expect(summarisePractice([7], [], due, NOW).get(7)?.stillLearning).toEqual(["mitigate", "bottleneck", "leverage"]);
  });

  it("never includes another teacher's student", () => {
    const summaries = summarisePractice(
      [7],
      [{ student_id: 99, practised_at: daysAgo(1) }],
      [{ student_id: 99, word: "secret", practice_level: 0, again_count: 3 }],
      NOW,
    );
    expect([...summaries.keys()]).toEqual([7]);
    expect(summaries.get(7)).toEqual({ practiceDaysThisWeek: 0, reviewsThisWeek: 0, stillLearning: [] });
  });
});

describe("getStudentProgress", () => {
  const dialect = new PgDialect();
  const queries = () => database.execute.mock.calls.map(([query]) => dialect.sqlToQuery(query as any));

  beforeEach(() => database.execute.mockReset());

  it("reads only the signed-in teacher's students and leaves out rows for anyone else", async () => {
    database.execute
      .mockResolvedValueOnce({ rows: [{ student_id: 7, lesson_count: 2, untaught_count: 0, word_count: 10, last_taught_at: null, last_practised_at: daysAgo(1) }] })
      .mockResolvedValueOnce({ rows: [{ student_id: 7, practised_at: daysAgo(1) }, { student_id: 99, practised_at: daysAgo(1) }] })
      .mockResolvedValueOnce({ rows: [{ student_id: 99, word: "secret", practice_level: 0, again_count: 5 }, { student_id: 7, word: "mitigate", practice_level: 0, again_count: 1 }] });

    const progress = await getStudentProgress(10, NOW);

    expect(progress).toEqual([
      expect.objectContaining({ studentId: 7, practiceDaysThisWeek: 1, reviewsThisWeek: 1, lastPractisedAt: daysAgo(1).toISOString(), stillLearning: ["mitigate"] }),
    ]);
    const sent = queries();
    expect(sent).toHaveLength(3);
    for (const query of sent) {
      expect(query.sql).toMatch(/s\.teacher_id = \$1/);
      expect(query.params[0]).toBe(10);
    }
    // The practice log is read from 7 days before now.
    const asText = (value: unknown) => (value instanceof Date ? value.toISOString() : value);
    expect(sent[1].params.map(asText)).toContain(daysAgo(7).toISOString());
  });

  it("asks nothing more when the teacher has no students", async () => {
    database.execute.mockResolvedValueOnce({ rows: [] });
    expect(await getStudentProgress(10, NOW)).toEqual([]);
    expect(database.execute).toHaveBeenCalledTimes(1);
  });
});

describe("stillLearningWordsFor", () => {
  const dialect = new PgDialect();
  const queries = () => database.execute.mock.calls.map(([query]) => dialect.sqlToQuery(query as any));

  beforeEach(() => database.execute.mockReset());

  it("returns up to 3 due words marked 'Not yet' for one student in priority order", async () => {
    database.execute.mockResolvedValueOnce({
      rows: [
        { student_id: 7, word: "deadline", practice_level: 2, again_count: 0 },
        { student_id: 7, word: "mitigate", practice_level: 0, again_count: 3 },
        { student_id: 7, word: "bottleneck", practice_level: 0, again_count: 1 },
        { student_id: 7, word: "leverage", practice_level: 1, again_count: 1 },
        { student_id: 7, word: "outsource", practice_level: 2, again_count: 1 },
        { student_id: 99, word: "other-student", practice_level: 0, again_count: 9 },
      ],
    });

    const { stillLearningWordsFor } = await import("./student-progress");
    expect(await stillLearningWordsFor(7, NOW)).toEqual(["mitigate", "bottleneck", "leverage"]);
    const [sent] = queries();
    expect(sent.sql).toMatch(/v\.student_id = \$1/);
    expect(sent.params[0]).toBe(7);
  });
});
