// @vitest-environment node
/**
 * One-field "Add the student you teach next" endpoint:
 * POST /api/lessons/:id/attach-student
 *
 * Tests validation, ownership, privacy, concurrent double-submit protection,
 * and retry after failure.
 */
import express from "express";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanStudentName,
  normaliseCefrLevel,
  registerLessonAttachStudentRoutes,
  type AttachNewStudentOutcome,
} from "./lesson-attach-student";

const OWNER_ID = 10;
const OTHER_ID = 20;

let currentUserId: number | null = OWNER_ID;

const deps = {
  ensureAuthenticated: (req: any, res: any, next: any) => {
    if (currentUserId === null) return res.status(401).json({ message: "Unauthorized" });
    req.user = { id: currentUserId, isAdmin: false };
    next();
  },
  parseId: (raw: string) => (/^\d{1,9}$/.test(raw) && Number(raw) > 0 ? Number(raw) : null),
  attachNewStudentToLesson: vi.fn<
    (lessonId: number, teacherId: number, name: string, normaliseCefr: (v: unknown) => string) => Promise<AttachNewStudentOutcome>
  >(),
  onStudentAdded: vi.fn(),
};

let server: Server;
let baseUrl = "";

async function post(path: string, body: unknown) {
  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeAll(async () => {
  const app = express();
  app.use(express.json());
  registerLessonAttachStudentRoutes(app, deps);
  server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

beforeEach(() => {
  currentUserId = OWNER_ID;
  vi.clearAllMocks();
  deps.attachNewStudentToLesson.mockImplementation(async (lessonId, teacherId, name, normaliseCefr) => {
    if (lessonId === 999) return { ok: false, code: "not_found" };
    if (lessonId === 99 && teacherId !== OTHER_ID) return { ok: false, code: "forbidden" };
    if (lessonId === 44) return { ok: false, code: "public_lesson" };
    if (lessonId === 43) return { ok: false, code: "already_attached" };
    return {
      ok: true,
      student: { id: 55, name, cefrLevel: normaliseCefr("b2") },
      assignment: { id: 88, studentId: 55, lessonId, status: "assigned" },
    };
  });
});

describe("attach-student helpers", () => {
  it("cleans student names and rejects blank or overlong values", () => {
    expect(cleanStudentName("  Maria  ")).toBe("Maria");
    expect(cleanStudentName("Ana\tSilva")).toBe("Ana Silva");
    expect(cleanStudentName("   ")).toBeNull();
    expect(cleanStudentName("")).toBeNull();
    expect(cleanStudentName("a".repeat(61))).toBeNull();
    expect(cleanStudentName(123)).toBeNull();
  });

  it("normalises CEFR levels and falls back to B1", () => {
    expect(normaliseCefrLevel("a2")).toBe("A2");
    expect(normaliseCefrLevel(" C1 ")).toBe("C1");
    expect(normaliseCefrLevel("unknown")).toBe("B1");
    expect(normaliseCefrLevel(null)).toBe("B1");
  });
});

describe("POST /api/lessons/:id/attach-student", () => {
  it("calls the atomic storage helper and returns only safe student and assignment fields", async () => {
    deps.attachNewStudentToLesson.mockResolvedValueOnce({
      ok: true,
      student: { id: 55, name: "Maria", cefrLevel: "B2", notes: "PRIVATE_NOTES_SECRET" } as any,
      assignment: { id: 88, studentId: 55, lessonId: 42, status: "assigned", topic: "PRIVATE_TOPIC_SECRET" } as any,
    });

    const res = await post("/api/lessons/42/attach-student", { name: "  Maria  " });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body).toEqual({
      student: { id: 55, name: "Maria", cefrLevel: "B2" },
      assignment: { id: 88, studentId: 55, lessonId: 42, status: "assigned" },
    });
    expect(JSON.stringify(body)).not.toContain("PRIVATE_TOPIC_SECRET");
    expect(JSON.stringify(body)).not.toContain("PRIVATE_NOTES_SECRET");

    expect(deps.attachNewStudentToLesson).toHaveBeenCalledWith(42, OWNER_ID, "Maria", normaliseCefrLevel);
    expect(deps.onStudentAdded).toHaveBeenCalledTimes(1);
  });

  it("blocks a concurrent fast double submit so only one student is created", async () => {
    let releaseFirst!: () => void;
    const firstGate = new Promise<void>((resolve) => {
      releaseFirst = resolve;
    });
    let startedFirst!: () => void;
    const firstStarted = new Promise<void>((resolve) => {
      startedFirst = resolve;
    });

    deps.attachNewStudentToLesson.mockImplementationOnce(async (lessonId, _teacherId, name, normaliseCefr) => {
      startedFirst();
      await firstGate;
      return {
        ok: true,
        student: { id: 55, name, cefrLevel: normaliseCefr("B1") },
        assignment: { id: 88, studentId: 55, lessonId, status: "assigned" },
      };
    });

    const firstReq = post("/api/lessons/42/attach-student", { name: "Maria" });
    await firstStarted;
    const secondReq = post("/api/lessons/42/attach-student", { name: "Maria" });
    const secondRes = await secondReq;
    releaseFirst();
    const firstRes = await firstReq;

    expect(firstRes.status).toBe(201);
    expect(secondRes.status).toBe(409);
    expect(deps.attachNewStudentToLesson).toHaveBeenCalledTimes(1);
    expect(deps.onStudentAdded).toHaveBeenCalledTimes(1);
  });

  it("releases the in-flight lock after a failure so a retry can succeed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    deps.attachNewStudentToLesson.mockRejectedValueOnce(new Error("db hiccup"));

    const failed = await post("/api/lessons/42/attach-student", { name: "Maria" });
    expect(failed.status).toBe(500);

    const retried = await post("/api/lessons/42/attach-student", { name: "Maria" });
    expect(retried.status).toBe(201);
    expect(deps.attachNewStudentToLesson).toHaveBeenCalledTimes(2);
    vi.restoreAllMocks();
  });

  it("rejects empty names with 400 and does not touch storage", async () => {
    const res = await post("/api/lessons/42/attach-student", { name: "   " });
    expect(res.status).toBe(400);
    expect(deps.attachNewStudentToLesson).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated requests with 401", async () => {
    currentUserId = null;
    const res = await post("/api/lessons/42/attach-student", { name: "Maria" });
    expect(res.status).toBe(401);
    expect(deps.attachNewStudentToLesson).not.toHaveBeenCalled();
  });

  it("rejects another teacher's lesson with 403", async () => {
    const res = await post("/api/lessons/99/attach-student", { name: "Maria" });
    expect(res.status).toBe(403);
    expect(deps.onStudentAdded).not.toHaveBeenCalled();
  });

  it("rejects a lesson that already has a student attached with 409", async () => {
    const res = await post("/api/lessons/43/attach-student", { name: "Maria" });
    expect(res.status).toBe(409);
    expect(deps.onStudentAdded).not.toHaveBeenCalled();
  });

  it("rejects a public library lesson with 409", async () => {
    const res = await post("/api/lessons/44/attach-student", { name: "Maria" });
    expect(res.status).toBe(409);
    expect(deps.onStudentAdded).not.toHaveBeenCalled();
  });

  it("returns 404 for invalid or missing lesson IDs", async () => {
    expect((await post("/api/lessons/not-a-number/attach-student", { name: "Maria" })).status).toBe(404);
    expect((await post("/api/lessons/999/attach-student", { name: "Maria" })).status).toBe(404);
  });
});
