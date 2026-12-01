// @vitest-environment node
//
// The coach's next step: every rule, the order they are checked in, the
// wording rules, and that a teacher only ever sees their own students.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import express from "express";
import type { AddressInfo } from "net";
import type { Server } from "http";
import {
  ADD_STUDENT_SUGGESTION,
  coachNextSteps,
  firstName,
  suggestionForStudent,
  type CoachLessonRow,
  type CoachStudentData,
} from "./coach-rules";
import { registerCoachRoutes } from "./coach-routes";

const NOW = new Date("2026-12-14T12:00:00Z");
const hoursAgo = (h: number) => new Date(NOW.getTime() - h * 3_600_000).toISOString();

let nextId = 1;
function lesson(opts: { done?: boolean; hoursOld: number; title?: string; byStudent?: boolean; lessonId?: number }): CoachLessonRow {
  const id = nextId++;
  return {
    id,
    lessonId: opts.lessonId ?? 1000 + id,
    status: opts.done ? "completed" : "assigned",
    assignedAt: hoursAgo(opts.hoursOld),
    completedAt: opts.done ? hoursAgo(opts.hoursOld - 1) : null,
    madeByStudent: opts.byStudent ?? false,
    lesson: { title: opts.title ?? `Lesson ${id}` },
  };
}

function student(lessons: CoachLessonRow[], extra: Partial<CoachStudentData["student"]> = {}, wordCount = 0): CoachStudentData {
  return { student: { id: 7, name: "Maria Silva", pageEnabled: false, ...extra }, lessons, wordCount };
}

const at = { now: NOW };

describe("coach rules", () => {
  it("1. no students: one 'Add a student' suggestion", () => {
    expect(coachNextSteps([], at)).toEqual([ADD_STUDENT_SUGGESTION]);
    expect(ADD_STUDENT_SUGGESTION.message).toBe("Who are you teaching this week? Add them and their first lesson builds around them.");
    expect(ADD_STUDENT_SUGGESTION.button).toBe("Add a student");
    expect(ADD_STUDENT_SUGGESTION.action).toEqual({ kind: "link", href: "/generate" });
  });

  it("2. a lesson made but not marked taught: 'We did this' with the mark-taught action", () => {
    const waiting = lesson({ hoursOld: 30, title: "Coffee culture" });
    const s = suggestionForStudent(student([waiting]), at)!;
    expect(s.rule).toBe("mark_taught");
    expect(s.message).toBe("Did you teach ‘Coffee culture’ with Maria? Mark it done and Maria’s words are saved.");
    expect(s.button).toBe("We did this");
    expect(s.action).toEqual({ kind: "mark_taught", assignmentId: waiting.id, lessonId: waiting.lessonId });
  });

  it("5. a new first lesson is never asked about: it is ready", () => {
    const first = lesson({ hoursOld: 1 });
    const s = suggestionForStudent(student([first]), at)!;
    expect(s.rule).toBe("lesson_ready");
    expect(s.message).toBe("Maria’s lesson is ready.");
    expect(s.button).toBe("Open it");
    expect(s.action).toEqual({ kind: "link", href: `/lessons/${first.lessonId}` });
  });

  describe("the 12-hour line", () => {
    it("11.9 hours old: ready, not asked about (first lesson or not)", () => {
      expect(suggestionForStudent(student([lesson({ hoursOld: 11.9 })]), at)!.rule).toBe("lesson_ready");
      expect(suggestionForStudent(student([lesson({ done: true, hoursOld: 100 }), lesson({ hoursOld: 11.9 })]), at)!.rule).toBe("lesson_ready");
    });

    it("12.1 hours old: asked about (first lesson or not)", () => {
      expect(suggestionForStudent(student([lesson({ hoursOld: 12.1 })]), at)!.rule).toBe("mark_taught");
      expect(suggestionForStudent(student([lesson({ done: true, hoursOld: 100 }), lesson({ hoursOld: 12.1 })]), at)!.rule).toBe("mark_taught");
    });
  });

  it("3. last lesson taught, nothing newer: make the next lesson with the student chosen", () => {
    const s = suggestionForStudent(student([lesson({ done: true, hoursOld: 50 })], {}, 15), at)!;
    expect(s.rule).toBe("make_next");
    expect(s.message).toBe("Maria’s next lesson uses their word list (15 words).");
    expect(s.button).toBe("Make Maria’s next lesson");
    expect(s.action).toEqual({ kind: "link", href: "/generate?studentId=7" });
    expect(suggestionForStudent(student([lesson({ done: true, hoursOld: 50 })], {}, 1), at)!.message).toContain("(1 word)");
  });

  it("4. two or more taught, page off, next lesson waiting: turn on their page", () => {
    const s = suggestionForStudent(
      student([lesson({ done: true, hoursOld: 200 }), lesson({ done: true, hoursOld: 100 }), lesson({ hoursOld: 2 })]),
      at,
    )!;
    expect(s.rule).toBe("turn_on_page");
    expect(s.message).toBe("Give Maria their flashcards between classes.");
    expect(s.button).toBe("Turn on their page");
    expect(s.action).toEqual({ kind: "turn_on_page" });
  });

  it("5. next lesson made and not taught, for a student taught before: open it", () => {
    const next = lesson({ hoursOld: 2 });
    const s = suggestionForStudent(student([lesson({ done: true, hoursOld: 100 }), next]), at)!;
    expect(s.rule).toBe("lesson_ready");
    expect(s.message).toBe("Maria’s next lesson is ready.");
    expect(s.button).toBe("Open it");
    expect(s.action).toEqual({ kind: "link", href: `/lessons/${next.lessonId}` });
  });

  it("5. with the page already on, two taught lessons give 'Open it', not the page", () => {
    const lessons = [lesson({ done: true, hoursOld: 200 }), lesson({ done: true, hoursOld: 100 }), lesson({ hoursOld: 2 })];
    expect(suggestionForStudent(student(lessons, { pageEnabled: true }), at)!.rule).toBe("lesson_ready");
  });

  it("a student with no lessons: make their first lesson", () => {
    const s = suggestionForStudent(student([]), at)!;
    expect(s.rule).toBe("first_lesson");
    expect(s.button).toBe("Make Maria’s first lesson");
    expect(s.action).toEqual({ kind: "link", href: "/generate?studentId=7" });
  });

  describe("priority order", () => {
    it("2 beats 4 and 5: an old untaught lesson is asked about first", () => {
      const lessons = [lesson({ done: true, hoursOld: 300 }), lesson({ done: true, hoursOld: 200 }), lesson({ hoursOld: 20 })];
      expect(suggestionForStudent(student(lessons), at)!.rule).toBe("mark_taught");
    });

    it("4 beats 3: two taught, nothing waiting, page off: the page first, next lesson as the second button", () => {
      const lessons = [lesson({ done: true, hoursOld: 300 }), lesson({ done: true, hoursOld: 200 })];
      const s = suggestionForStudent(student(lessons), at)!;
      expect(s.rule).toBe("turn_on_page");
      expect(s.message).toBe("Give Maria their flashcards between classes.");
      expect(s.button).toBe("Turn on their page");
      expect(s.action).toEqual({ kind: "turn_on_page" });
      expect(s.secondary).toEqual({ button: "Make Maria’s next lesson", action: { kind: "link", href: "/generate?studentId=7" } });
    });

    it("3 once the page is on, with no second button", () => {
      const lessons = [lesson({ done: true, hoursOld: 300 }), lesson({ done: true, hoursOld: 200 })];
      const s = suggestionForStudent(student(lessons, { pageEnabled: true }), at)!;
      expect(s.rule).toBe("make_next");
      expect(s.secondary).toBeUndefined();
    });

    it("3 with only one lesson taught, even with the page off", () => {
      expect(suggestionForStudent(student([lesson({ done: true, hoursOld: 50 })]), at)!.rule).toBe("make_next");
    });

    it("4 with a next lesson waiting has no second button", () => {
      const lessons = [lesson({ done: true, hoursOld: 300 }), lesson({ done: true, hoursOld: 200 }), lesson({ hoursOld: 1 })];
      expect(suggestionForStudent(student(lessons), at)!.secondary).toBeUndefined();
    });

    it("4 beats 5", () => {
      const lessons = [lesson({ done: true, hoursOld: 300 }), lesson({ done: true, hoursOld: 200 }), lesson({ hoursOld: 1 })];
      expect(suggestionForStudent(student(lessons, { pageEnabled: false }), at)!.rule).toBe("turn_on_page");
    });

    it("asks about the newest untaught lesson", () => {
      const older = lesson({ hoursOld: 100, title: "Older" });
      const newer = lesson({ hoursOld: 40, title: "Newer" });
      const s = suggestionForStudent(student([older, newer]), at)!;
      expect(s.message).toContain("‘Newer’");
    });
  });

  it("ignores lessons the student made on their page", () => {
    const lessons = [lesson({ done: true, hoursOld: 100 }), lesson({ hoursOld: 30, byStudent: true })];
    expect(suggestionForStudent(student(lessons), at)!.rule).toBe("make_next");
  });

  it("does not repeat what the lesson-ready step has just shown", () => {
    const next = lesson({ hoursOld: 0.1, lessonId: 555 });
    const withPage = [lesson({ done: true, hoursOld: 200 }), lesson({ done: true, hoursOld: 100 }), next];
    expect(suggestionForStudent(student(withPage), { ...at, readyShownLessonId: 555 })).toBeNull();
    expect(suggestionForStudent(student(withPage, { pageEnabled: true }), { ...at, readyShownLessonId: 555 })).toBeNull();
    // A different lesson does not hide it.
    expect(suggestionForStudent(student(withPage), { ...at, readyShownLessonId: 9 })!.rule).toBe("turn_on_page");
    expect(coachNextSteps([student(withPage)], { ...at, readyShownLessonId: 555 })).toEqual([]);
    // A first lesson just shown on the lesson-ready step, too.
    expect(suggestionForStudent(student([lesson({ hoursOld: 0.1, lessonId: 556 })]), { ...at, readyShownLessonId: 556 })).toBeNull();
  });

  it("uses the first name only and never says the banned words", () => {
    expect(firstName("  Maria  Silva ")).toBe("Maria");
    const all = [
      suggestionForStudent(student([lesson({ hoursOld: 30 })]), at)!,
      suggestionForStudent(student([lesson({ done: true, hoursOld: 30 })], {}, 3), at)!,
      suggestionForStudent(student([lesson({ done: true, hoursOld: 300 }), lesson({ done: true, hoursOld: 200 }), lesson({ hoursOld: 1 })]), at)!,
      suggestionForStudent(student([lesson({ done: true, hoursOld: 300 }), lesson({ hoursOld: 1 })]), at)!,
      suggestionForStudent(student([]), at)!,
      ADD_STUDENT_SUGGESTION,
    ];
    expect(new Set(all.map((s) => s.rule)).size).toBe(6);
    for (const s of all) {
      const text = `${s.message} ${s.button}`;
      expect(text).not.toContain("Silva");
      expect(text).not.toMatch(/skip|never re-teach|automatically/i);
      expect(s.button.length).toBeGreaterThan(0);
    }
  });

  it("gives one suggestion per student", () => {
    const a = student([lesson({ hoursOld: 30 })]);
    const b: CoachStudentData = { ...student([]), student: { id: 8, name: "Shingo", pageEnabled: false } };
    expect(coachNextSteps([a, b], at).map((s) => [s.studentId, s.rule])).toEqual([[7, "mark_taught"], [8, "first_lesson"]]);
  });
});

describe("GET /api/coach/next-steps", () => {
  type S = { id: number; teacherId: number; name: string; pageEnabled: boolean };
  const allStudents: S[] = [
    { id: 7, teacherId: 10, name: "Maria", pageEnabled: false },
    { id: 20, teacherId: 99, name: "Not yours", pageEnabled: false },
  ];
  let signedInAs: { id: number } | null = null;
  let server: Server;
  let base = "";
  const getStudentLessons = vi.fn(async (_id: number): Promise<CoachLessonRow[]> => []);
  const getWordCounts = vi.fn(async (_teacherId: number) => [{ studentId: 7, wordCount: 5 }, { studentId: 20, wordCount: 9 }]);
  // A broken store that ignores the teacher id: the route must still filter.
  let leakyStore = false;
  const getStudents = vi.fn(async (teacherId: number) => (leakyStore ? allStudents : allStudents.filter((s) => s.teacherId === teacherId)));

  beforeAll(async () => {
    const app = express();
    app.use((req: any, _res, next) => {
      req.user = signedInAs ?? undefined;
      req.isAuthenticated = () => !!signedInAs;
      next();
    });
    registerCoachRoutes(app, {
      ensureAuthenticated: (req: any, res, next) => (req.isAuthenticated() ? next() : res.status(401).json({ message: "Unauthorized" })),
      getStudents,
      getStudentLessons,
      getWordCounts,
      now: () => NOW,
    });
    server = app.listen(0);
    await new Promise((r) => server.once("listening", r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => new Promise<void>((r) => server.close(() => r())));
  beforeEach(() => {
    signedInAs = { id: 10 };
    leakyStore = false;
    getStudents.mockClear();
    getStudentLessons.mockClear();
    getWordCounts.mockClear();
  });

  it("needs a signed-in teacher", async () => {
    signedInAs = null;
    expect((await fetch(`${base}/api/coach/next-steps`)).status).toBe(401);
    expect(getStudents).not.toHaveBeenCalled();
  });

  it("returns only the teacher's own students", async () => {
    const res = await fetch(`${base}/api/coach/next-steps`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(getStudents).toHaveBeenCalledWith(10);
    expect(getWordCounts).toHaveBeenCalledWith(10);
    expect(body.map((s: { studentId: number }) => s.studentId)).toEqual([7]);
    expect(JSON.stringify(body)).not.toContain("Not yours");
    expect(getStudentLessons.mock.calls.map((c) => c[0])).toEqual([7]);
  });

  it("never returns another teacher's student, even if the store hands one back", async () => {
    leakyStore = true;
    const body = await (await fetch(`${base}/api/coach/next-steps`)).json();
    expect(body.map((s: { studentId: number }) => s.studentId)).toEqual([7]);
    expect(getStudentLessons.mock.calls.map((c) => c[0])).not.toContain(20);
  });

  it("the other teacher sees only their student", async () => {
    signedInAs = { id: 99 };
    const body = await (await fetch(`${base}/api/coach/next-steps`)).json();
    expect(body.map((s: { studentId: number }) => s.studentId)).toEqual([20]);
    expect(JSON.stringify(body)).not.toContain("Maria");
  });

  it("a teacher with no students gets 'Add a student'", async () => {
    signedInAs = { id: 55 };
    const body = await (await fetch(`${base}/api/coach/next-steps`)).json();
    expect(body).toEqual([ADD_STUDENT_SUGGESTION]);
  });

  it("passes ?readyShown on to the rules and ignores a bad value", async () => {
    getStudentLessons.mockResolvedValueOnce([
      { id: 1, lessonId: 300, status: "completed", assignedAt: hoursAgo(100) },
      { id: 2, lessonId: 301, status: "assigned", assignedAt: hoursAgo(1) },
    ]);
    expect(await (await fetch(`${base}/api/coach/next-steps?readyShown=301`)).json()).toEqual([]);
    getStudentLessons.mockResolvedValueOnce([
      { id: 1, lessonId: 300, status: "completed", assignedAt: hoursAgo(100) },
      { id: 2, lessonId: 301, status: "assigned", assignedAt: hoursAgo(1) },
    ]);
    const body = await (await fetch(`${base}/api/coach/next-steps?readyShown=abc`)).json();
    expect(body[0].rule).toBe("lesson_ready");
  });
});
