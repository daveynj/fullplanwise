// @vitest-environment node
// New students get their own page switched on; students who already exist are
// left as they are, and the teacher can still switch a page off.
import { beforeEach, describe, expect, it, vi } from "vitest";

const database = vi.hoisted(() => {
  const written: { inserted: Record<string, unknown>[]; updated: Record<string, unknown>[] } = { inserted: [], updated: [] };
  return {
    written,
    db: {
      insert: vi.fn(() => ({
        values: (value: Record<string, unknown>) => {
          written.inserted.push(value);
          return { returning: async () => [{ id: 7, ...value }] };
        },
      })),
      update: vi.fn(() => ({
        set: (value: Record<string, unknown>) => {
          written.updated.push(value);
          return { where: () => ({ returning: async () => [{ id: 8, name: "Kenji", ...value }] }) };
        },
      })),
    },
  };
});
vi.mock("./db", () => ({ db: database.db, pool: {} }));
vi.mock("./session-store", () => ({ createSessionStore: () => ({}) }));
vi.mock("./lesson-url-schema", () => ({ ensureLessonUrlSchema: vi.fn(async () => {}), LESSON_URL_LOCK: 420003 }));

import { storage } from "./storage";

beforeEach(() => {
  database.written.inserted.length = 0;
  database.written.updated.length = 0;
});

describe("student pages for new students", () => {
  it("switches the page on, with its own private code, when a student is added", async () => {
    const student = await storage.createStudent({ teacherId: 10, name: "Maria", cefrLevel: "B1" });
    expect(student.pageEnabled).toBe(true);
    expect(student.pageToken).toMatch(/^[A-Za-z0-9_-]{24}$/);
    expect(database.written.inserted[0]).toMatchObject({ teacherId: 10, name: "Maria", cefrLevel: "B1", pageEnabled: true });
  });

  it("gives every new student a different code", async () => {
    const a = await storage.createStudent({ teacherId: 10, name: "Maria", cefrLevel: "B1" });
    const b = await storage.createStudent({ teacherId: 10, name: "Maria", cefrLevel: "B1" });
    expect(a.pageToken).not.toBe(b.pageToken);
  });

  it("leaves existing students alone when they are edited", async () => {
    await storage.updateStudent(8, { notes: "Prefers mornings" });
    expect(database.written.updated).toEqual([{ notes: "Prefers mornings" }]);
  });

  it("still lets the teacher switch a page off", async () => {
    const student = await storage.updateStudent(8, { pageEnabled: false });
    expect(student.pageEnabled).toBe(false);
    expect(database.written.updated).toEqual([{ pageEnabled: false }]);
  });
});
