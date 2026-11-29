// @vitest-environment node
//
// Closing the class loop: class events saved from the stage reports,
// "Send <Name> their page", "How did the class go?" and "Taught it?".
// A fake database records the SQL; nothing touches a real one.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import express from "express";
import type { AddressInfo } from "net";
import type { Server } from "http";
import {
  ClassEventRecorder,
  TAUGHT_IT_SQL,
  UPSERT_CLASS_EVENT_SQL,
  classEventsForStage,
  parseFeedback,
  registerClassLoopRoutes,
  shapeTaughtItRows,
  type Queryable,
} from "./class-loop";
import { isLastStageOfRoute, studentPageMessage } from "../shared/class-loop";

function fakeDb(rowsFor: (text: string) => any[] = () => []) {
  const calls: { text: string; values?: unknown[] }[] = [];
  const db: Queryable = {
    query: vi.fn(async (text: string, values?: unknown[]) => {
      calls.push({ text, values });
      return { rows: rowsFor(text) };
    }),
  };
  const writes = () => calls.filter((c) => !/CREATE (TABLE|INDEX)/.test(c.text));
  return { db, calls, writes };
}

describe("the last stage of today's route", () => {
  it("is the class screen's last stage, or the presenter route's last stage", () => {
    const route = ["overview", "reading", "discussion"];
    expect(isLastStageOfRoute({ id: "discussion", index: 4, total: 5 }, route)).toBe(true);
    expect(isLastStageOfRoute({ id: "quiz", index: 4, total: 5 }, route)).toBe(true);
    expect(isLastStageOfRoute({ id: "reading", index: 1, total: 3 }, route)).toBe(false);
    expect(isLastStageOfRoute({ id: "reading", index: 1, total: 3 }, [])).toBe(false);
    expect(isLastStageOfRoute(null, route)).toBe(false);
  });

  it("saves 'opened' for every report and 'last_stage' at the end", () => {
    expect(classEventsForStage({ index: 0, total: 4 })).toEqual(["opened"]);
    expect(classEventsForStage({ index: 3, total: 4 })).toEqual(["opened", "last_stage"]);
    expect(classEventsForStage({ index: 0, total: 1 })).toEqual(["opened", "last_stage"]);
  });
});

describe("the student page message", () => {
  it("is short, names the student and ends with the link", () => {
    expect(studentPageMessage("Maria", "https://planwiseesl.com/s/abc", "after_class")).toBe(
      "Hi Maria, here’s your page with today’s lesson, your words and flashcards: https://planwiseesl.com/s/abc",
    );
    const before = studentPageMessage(" Maria ", "https://planwiseesl.com/s/abc", "before_class");
    expect(before.startsWith("Hi Maria, ")).toBe(true);
    expect(before.endsWith(": https://planwiseesl.com/s/abc")).toBe(true);
  });
});

describe("ClassEventRecorder", () => {
  it("upserts each lesson and event at most once a minute", async () => {
    const { db, writes } = fakeDb();
    const recorder = new ClassEventRecorder(db, 60_000);
    await recorder.record(5, "opened", 1_000);
    await recorder.record(5, "opened", 30_000); // too soon: skipped
    await recorder.record(5, "last_stage", 30_000);
    await recorder.record(5, "opened", 61_000);
    expect(writes().map((w) => w.values)).toEqual([[5, "opened"], [5, "last_stage"], [5, "opened"]]);
    expect(writes()[0].text).toBe(UPSERT_CLASS_EVENT_SQL);
    expect(UPSERT_CLASS_EVENT_SQL).toContain("ON CONFLICT (lesson_id, event) DO UPDATE SET last_at = now()");
  });

  it("creates the tables first, and a failed write never throws", async () => {
    let fail = false;
    const db: Queryable = {
      query: vi.fn(async (text: string) => {
        if (fail && text === UPSERT_CLASS_EVENT_SQL) throw new Error("db down");
        return { rows: [] };
      }),
    };
    const recorder = new ClassEventRecorder(db);
    await recorder.record(1, "opened");
    const texts = (db.query as any).mock.calls.map((c: unknown[]) => String(c[0]));
    expect(texts.findIndex((t: string) => t.includes("CREATE TABLE IF NOT EXISTS class_events"))).toBeLessThan(
      texts.indexOf(UPSERT_CLASS_EVENT_SQL),
    );
    expect(texts.some((t: string) => t.includes("CREATE TABLE IF NOT EXISTS teacher_feedback"))).toBe(true);

    fail = true;
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(recorder.record(2, "opened")).resolves.toBeUndefined();
  });
});

describe("parseFeedback", () => {
  it("accepts a class answer with an optional one-line note", () => {
    expect(parseFeedback({ kind: "class", choice: "went_well" })).toEqual({
      kind: "class", choice: "went_well", text: null, lessonId: null, studentId: null,
    });
    expect(parseFeedback({ kind: "class", choice: "didnt_work", text: "  Too long\nfor 30 min ", lessonId: 3, studentId: 7 })).toEqual({
      kind: "class", choice: "didnt_work", text: "Too long for 30 min", lessonId: 3, studentId: 7,
    });
    expect(parseFeedback({ kind: "class", choice: "ok", text: "   " })?.text).toBeNull();
  });

  it("rejects anything else", () => {
    expect(parseFeedback(null)).toBeNull();
    expect(parseFeedback({ kind: "class", choice: "amazing" })).toBeNull();
    expect(parseFeedback({ kind: "other", choice: "ok" })).toBeNull();
    expect(parseFeedback({ kind: "class", choice: "ok", text: "x".repeat(301) })).toBeNull();
    expect(parseFeedback({ kind: "class", choice: "ok", text: 5 })).toBeNull();
    expect(parseFeedback({ kind: "class", choice: "ok", lessonId: "abc" })).toBeNull();
    expect(parseFeedback({ kind: "class", choice: "ok", studentId: -1 })).toBeNull();
  });
});

describe("Taught it?", () => {
  it("lists planned lessons on a student's list, 12 hours old or more, newest first, five at most", () => {
    expect(TAUGHT_IT_SQL).toContain("coalesce(sl.status, 'assigned') <> 'completed'");
    expect(TAUGHT_IT_SQL).toContain("NOT coalesce(sl.made_by_student, false)");
    expect(TAUGHT_IT_SQL).toContain("interval '12 hours'");
    expect(TAUGHT_IT_SQL).toContain("ORDER BY sl.assigned_at DESC");
    expect(TAUGHT_IT_SQL).toContain("LIMIT 5");
    expect(TAUGHT_IT_SQL).toContain("s.teacher_id = $1");
  });

  it("shapes the rows for the client", () => {
    expect(shapeTaughtItRows([
      { assignment_id: "11", lesson_id: 300, student_id: "7", student_name: "Maria", lesson_title: "A first week", assigned_at: new Date("2026-11-28T09:00:00Z") },
      { assignment_id: 12, lesson_id: 301, student_id: 7, student_name: null, lesson_title: null, assigned_at: null },
    ])).toEqual([
      { assignmentId: 11, lessonId: 300, studentId: 7, studentName: "Maria", lessonTitle: "A first week", assignedAt: "2026-11-28T09:00:00.000Z" },
      { assignmentId: 12, lessonId: 301, studentId: 7, studentName: "", lessonTitle: "", assignedAt: null },
    ]);
  });
});

describe("class loop routes", () => {
  type S = { id: number; teacherId: number; name: string; pageToken: string | null; pageEnabled: boolean };
  let students: Record<number, S>;
  const lessons: Record<number, { teacherId: number }> = { 300: { teacherId: 10 }, 400: { teacherId: 99 } };
  let signedInAs: { id: number } | null = null;
  let server: Server;
  let base = "";
  let database: ReturnType<typeof fakeDb>;
  const updateStudent = vi.fn(async (id: number, updates: Partial<S>) => {
    students[id] = { ...students[id], ...updates };
    return students[id];
  });

  beforeAll(async () => {
    database = fakeDb((text) =>
      text === TAUGHT_IT_SQL
        ? [{ assignment_id: 11, lesson_id: 300, student_id: 7, student_name: "Maria", lesson_title: "A first week", assigned_at: "2026-11-28T09:00:00Z" }]
        : text.includes("INSERT INTO teacher_feedback") ? [{ id: 1 }] : [],
    );
    const app = express();
    app.use(express.json());
    app.use((req: any, _res, next) => {
      req.user = signedInAs ?? undefined;
      req.isAuthenticated = () => !!signedInAs;
      next();
    });
    registerClassLoopRoutes(app, {
      db: database.db,
      ensureAuthenticated: (req: any, res, next) => (req.isAuthenticated() ? next() : res.status(401).json({ message: "Unauthorized" })),
      parseId: (raw) => (/^\d+$/.test(raw) ? Number(raw) : null),
      getStudent: async (id) => students[id],
      updateStudent,
      getLesson: async (id) => lessons[id],
      events: new ClassEventRecorder(database.db, 0),
      newPageToken: () => "new-token",
    });
    server = app.listen(0);
    await new Promise((r) => server.once("listening", r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => new Promise<void>((r) => server.close(() => r())));
  beforeEach(() => {
    students = {
      7: { id: 7, teacherId: 10, name: "Maria", pageToken: null, pageEnabled: false },
      8: { id: 8, teacherId: 10, name: "Shingo", pageToken: "old-token", pageEnabled: false },
      9: { id: 9, teacherId: 10, name: "Ana", pageToken: "ana-token", pageEnabled: true },
      20: { id: 20, teacherId: 99, name: "Not yours", pageToken: null, pageEnabled: false },
    };
    updateStudent.mockClear();
    database.calls.length = 0;
    signedInAs = { id: 10 };
  });

  const post = (path: string, body: unknown) =>
    fetch(`${base}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const waitForWrite = async (match: (c: { text: string; values?: unknown[] }) => boolean) => {
    for (let i = 0; i < 20 && !database.writes().some(match); i++) await new Promise((r) => setTimeout(r, 5));
    return database.writes().some(match);
  };

  describe("Send <Name> their page", () => {
    it("makes the page when there is none, and counts it for the lesson", async () => {
      const res = await post("/api/students/7/page/send", { lessonId: 300 });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toMatchObject({ path: "/s/new-token", created: true });
      expect(body.student).toMatchObject({ pageToken: "new-token", pageEnabled: true });
      expect(updateStudent).toHaveBeenCalledWith(7, { pageToken: "new-token", pageEnabled: true });
      expect(await waitForWrite((c) => c.text === UPSERT_CLASS_EVENT_SQL && c.values?.[0] === 300 && c.values?.[1] === "student_page_sent")).toBe(true);
    });

    it("switches a page that was off back on, and keeps its link", async () => {
      const body = await (await post("/api/students/8/page/send", {})).json();
      expect(body).toMatchObject({ path: "/s/old-token", created: false });
      expect(updateStudent).toHaveBeenCalledWith(8, { pageEnabled: true });
    });

    it("leaves a page that is already on alone", async () => {
      const body = await (await post("/api/students/9/page/send", {})).json();
      expect(body).toMatchObject({ path: "/s/ana-token", created: false });
      expect(updateStudent).not.toHaveBeenCalled();
    });

    it("doesn't count another teacher's lesson", async () => {
      expect((await post("/api/students/9/page/send", { lessonId: 400 })).status).toBe(200);
      await new Promise((r) => setTimeout(r, 30));
      expect(database.writes().some((c) => c.text === UPSERT_CLASS_EVENT_SQL)).toBe(false);
    });

    it("only works for the teacher's own student, signed in", async () => {
      expect((await post("/api/students/20/page/send", {})).status).toBe(404);
      expect((await post("/api/students/abc/page/send", {})).status).toBe(404);
      signedInAs = null;
      expect((await post("/api/students/7/page/send", {})).status).toBe(401);
      expect(updateStudent).not.toHaveBeenCalled();
    });
  });

  describe("How did the class go?", () => {
    it("saves one row with the teacher, the answer and the lesson", async () => {
      const res = await post("/api/teacher-feedback", { kind: "class", choice: "went_well", text: "She loved it", lessonId: 300, studentId: 7 });
      expect(res.status).toBe(201);
      const insert = database.writes().find((c) => c.text.includes("INSERT INTO teacher_feedback"));
      expect(insert?.values).toEqual([10, "class", "went_well", "She loved it", 300, 7]);
    });

    it("refuses bad answers and other teachers' lessons or students", async () => {
      expect((await post("/api/teacher-feedback", { kind: "class", choice: "meh" })).status).toBe(400);
      expect((await post("/api/teacher-feedback", { kind: "class", choice: "ok", lessonId: 400 })).status).toBe(404);
      expect((await post("/api/teacher-feedback", { kind: "class", choice: "ok", studentId: 20 })).status).toBe(404);
      signedInAs = null;
      expect((await post("/api/teacher-feedback", { kind: "class", choice: "ok" })).status).toBe(401);
      expect(database.writes().some((c) => c.text.includes("INSERT INTO teacher_feedback"))).toBe(false);
    });
  });

  describe("Taught it?", () => {
    it("lists the signed-in teacher's lessons waiting to be marked", async () => {
      const res = await fetch(`${base}/api/taught-it`);
      expect(res.status).toBe(200);
      expect(res.headers.get("cache-control")).toContain("no-store");
      expect(await res.json()).toEqual([
        { assignmentId: 11, lessonId: 300, studentId: 7, studentName: "Maria", lessonTitle: "A first week", assignedAt: "2026-11-28T09:00:00.000Z" },
      ]);
      expect(database.calls.find((c) => c.text === TAUGHT_IT_SQL)?.values).toEqual([10]);
      signedInAs = null;
      expect((await fetch(`${base}/api/taught-it`)).status).toBe(401);
    });
  });
});
