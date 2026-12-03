// @vitest-environment node
/**
 * Storage-level atomicity tests for storage.attachNewStudentToLesson:
 * verifies all 3 writes (create student, assign lesson, set lessons.student_id)
 * run inside one db.transaction with a FOR UPDATE row lock, so a mid-write
 * failure rolls back everything and a second submit sees already_attached.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { calls, db, setTxHandlers } = vi.hoisted(() => {
  const calls: string[] = [];
  let selectResult: unknown[] = [];
  let insertResults: unknown[][] = [];
  let updateResult: unknown[] = [];
  let failOnStep: string | null = null;

  const makeBuilder = (name: string, getResult: () => unknown) => {
    const builder: any = {};
    for (const step of ["from", "where", "for", "values", "set", "returning", "limit"]) {
      builder[step] = vi.fn((...args: unknown[]) => {
        const detail =
          step === "for" ? ` ${args[0]}` :
          step === "set" ? ` ${JSON.stringify(args[0])}` : "";
        calls.push(`${name}.${step}${detail}`);
        return builder;
      });
    }
    builder.then = (resolve: (value: unknown) => void, reject: (err: unknown) => void) => {
      if (failOnStep === name) {
        reject(new Error(`${name} failed`));
        return;
      }
      resolve(getResult());
    };
    return builder;
  };

  let insertIdx = 0;
  const tx = {
    select: vi.fn(() => makeBuilder("tx.select", () => selectResult)),
    insert: vi.fn(() => {
      const idx = insertIdx++;
      const stepName = idx === 0 ? "tx.insert.student" : "tx.insert.assignment";
      return makeBuilder(stepName, () => insertResults[idx] ?? []);
    }),
    update: vi.fn(() => makeBuilder("tx.update.lesson", () => updateResult)),
  };

  const db = {
    transaction: vi.fn(async (fn: (t: typeof tx) => Promise<unknown>) => {
      calls.push("transaction.begin");
      insertIdx = 0;
      try {
        const result = await fn(tx);
        calls.push("transaction.commit");
        return result;
      } catch (err) {
        calls.push("transaction.rollback");
        throw err;
      }
    }),
  };

  const setTxHandlers = (opts: {
    select?: unknown[];
    inserts?: unknown[][];
    update?: unknown[];
    failOn?: string | null;
  }) => {
    selectResult = opts.select ?? [];
    insertResults = opts.inserts ?? [];
    updateResult = opts.update ?? [];
    failOnStep = opts.failOn ?? null;
  };

  return { calls, db, setTxHandlers };
});

vi.mock("./db", () => ({ db, pool: { end: vi.fn() } }));
vi.mock("./session-store", () => ({ createSessionStore: vi.fn(() => ({})) }));

import { storage } from "./storage";
import { normaliseCefrLevel } from "./lesson-attach-student";

beforeEach(() => {
  calls.length = 0;
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("storage.attachNewStudentToLesson", () => {
  it("locks the lesson row (FOR UPDATE) and runs all three writes inside one transaction", async () => {
    setTxHandlers({
      select: [{ id: 42, teacherId: 10, studentId: null, cefrLevel: "b2", isPublic: false }],
      inserts: [
        [{ id: 55, teacherId: 10, name: "Maria", cefrLevel: "B2", pageEnabled: true }],
        [{ id: 88, studentId: 55, lessonId: 42, teacherId: 10, status: "assigned" }],
      ],
      update: [{ id: 42 }],
    });

    const result = await storage.attachNewStudentToLesson(42, 10, "Maria", normaliseCefrLevel);
    expect(result).toEqual({
      ok: true,
      student: { id: 55, teacherId: 10, name: "Maria", cefrLevel: "B2", pageEnabled: true },
      assignment: { id: 88, studentId: 55, lessonId: 42, teacherId: 10, status: "assigned" },
    });
    expect(db.transaction).toHaveBeenCalledTimes(1);
    expect(calls).toContain("tx.select.for update");
    expect(calls).toContain('tx.update.lesson.set {"studentId":55}');
    expect(calls[0]).toBe("transaction.begin");
    expect(calls[calls.length - 1]).toBe("transaction.commit");
  });

  it("rolls back the transaction (no orphan student) if assigning the lesson fails", async () => {
    setTxHandlers({
      select: [{ id: 42, teacherId: 10, studentId: null, cefrLevel: "B1", isPublic: false }],
      inserts: [[{ id: 55, teacherId: 10, name: "Maria", cefrLevel: "B1", pageEnabled: true }]],
      failOn: "tx.insert.assignment",
    });

    await expect(storage.attachNewStudentToLesson(42, 10, "Maria", normaliseCefrLevel)).rejects.toThrow(
      "tx.insert.assignment failed",
    );
    expect(calls[0]).toBe("transaction.begin");
    expect(calls[calls.length - 1]).toBe("transaction.rollback");
  });

  it("rolls back the transaction if linking lessons.student_id fails or races", async () => {
    setTxHandlers({
      select: [{ id: 42, teacherId: 10, studentId: null, cefrLevel: "B1", isPublic: false }],
      inserts: [
        [{ id: 55, teacherId: 10, name: "Maria", cefrLevel: "B1", pageEnabled: true }],
        [{ id: 88, studentId: 55, lessonId: 42, teacherId: 10, status: "assigned" }],
      ],
      update: [], // Simulates lessons.student_id no longer NULL
    });

    await expect(storage.attachNewStudentToLesson(42, 10, "Maria", normaliseCefrLevel)).rejects.toThrow(
      "Lesson was already attached concurrently",
    );
    expect(calls[calls.length - 1]).toBe("transaction.rollback");
  });

  it("returns already_attached without inserting a student when the lesson already has one", async () => {
    setTxHandlers({
      select: [{ id: 42, teacherId: 10, studentId: 55, cefrLevel: "B1", isPublic: false }],
    });

    const result = await storage.attachNewStudentToLesson(42, 10, "Maria", normaliseCefrLevel);
    expect(result).toEqual({ ok: false, code: "already_attached" });
    expect(calls).not.toContain("tx.insert.student.values");
  });

  it("returns not_found, forbidden, and public_lesson without inserting a student", async () => {
    setTxHandlers({ select: [] });
    expect(await storage.attachNewStudentToLesson(999, 10, "Maria", normaliseCefrLevel)).toEqual({
      ok: false,
      code: "not_found",
    });

    setTxHandlers({ select: [{ id: 42, teacherId: 99, studentId: null, cefrLevel: "B1", isPublic: false }] });
    expect(await storage.attachNewStudentToLesson(42, 10, "Maria", normaliseCefrLevel)).toEqual({
      ok: false,
      code: "forbidden",
    });

    setTxHandlers({ select: [{ id: 42, teacherId: 10, studentId: null, cefrLevel: "B1", isPublic: true }] });
    expect(await storage.attachNewStudentToLesson(42, 10, "Maria", normaliseCefrLevel)).toEqual({
      ok: false,
      code: "public_lesson",
    });
  });
});
