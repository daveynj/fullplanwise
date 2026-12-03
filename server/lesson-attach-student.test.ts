// @vitest-environment node
/**
 * One-field "Add the student you teach next" endpoint:
 * POST /api/lessons/:id/attach-student
 *
 * Creates a student at the lesson's CEFR level, attaches the lesson via the
 * existing assignment method, updates lessons.student_id, and enforces
 * ownership, validation and privacy.
 */
import express from "express";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanStudentName,
  normaliseCefrLevel,
  registerLessonAttachStudentRoutes,
  type AttachStudentLesson,
} from "./lesson-attach-student";

const OWNER_ID = 10;
const OTHER_ID = 20;

let currentUserId: number | null = OWNER_ID;
let lessonsById: Record<number, AttachStudentLesson & { topic?: string; notes?: string }>;

const deps = {
  ensureAuthenticated: (req: any, res: any, next: any) => {
    if (currentUserId === null) return res.status(401).json({ message: "Unauthorized" });
    req.user = { id: currentUserId, isAdmin: false };
    next();
  },
  parseId: (raw: string) => (/^\d{1,9}$/.test(raw) && Number(raw) > 0 ? Number(raw) : null),
  getLesson: vi.fn(async (id: number) => lessonsById[id]),
  createStudent: vi.fn(async (data: { teacherId: number; name: string; cefrLevel: string }) => ({
    id: 55,
    name: data.name,
    cefrLevel: data.cefrLevel,
  })),
  assignLessonToStudent: vi.fn(async (studentId: number, lessonId: number) => ({
    id: 88,
    studentId,
    lessonId,
    status: "assigned",
  })),
  updateLessonStudent: vi.fn(async () => ({})),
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
  lessonsById = {
    42: {
      id: 42,
      teacherId: OWNER_ID,
      studentId: null,
      cefrLevel: "b2",
      topic: "PRIVATE_TOPIC_SECRET",
      notes: "PRIVATE_NOTES_SECRET",
    },
    43: {
      id: 43,
      teacherId: OWNER_ID,
      studentId: 7,
      cefrLevel: "B1",
    },
    44: {
      id: 44,
      teacherId: OWNER_ID,
      studentId: null,
      cefrLevel: "B1",
      isPublic: true,
    },
    99: {
      id: 99,
      teacherId: OTHER_ID,
      studentId: null,
      cefrLevel: "A2",
    },
  };
  vi.clearAllMocks();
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
  it("creates the student at the lesson's level, assigns the lesson, and links lessons.student_id", async () => {
    const res = await post("/api/lessons/42/attach-student", { name: "  Maria  " });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body).toEqual({
      student: { id: 55, name: "Maria", cefrLevel: "B2" },
      assignment: { id: 88, studentId: 55, lessonId: 42, status: "assigned" },
    });
    expect(JSON.stringify(body)).not.toContain("PRIVATE_TOPIC_SECRET");
    expect(JSON.stringify(body)).not.toContain("PRIVATE_NOTES_SECRET");

    expect(deps.createStudent).toHaveBeenCalledWith({
      teacherId: OWNER_ID,
      name: "Maria",
      cefrLevel: "B2",
    });
    expect(deps.assignLessonToStudent).toHaveBeenCalledWith(55, 42, OWNER_ID);
    expect(deps.updateLessonStudent).toHaveBeenCalledWith(42, 55);
    expect(deps.onStudentAdded).toHaveBeenCalledTimes(1);
  });

  it("rejects empty names with 400 and does not touch storage", async () => {
    const res = await post("/api/lessons/42/attach-student", { name: "   " });
    expect(res.status).toBe(400);
    expect(deps.createStudent).not.toHaveBeenCalled();
    expect(deps.assignLessonToStudent).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated requests with 401", async () => {
    currentUserId = null;
    const res = await post("/api/lessons/42/attach-student", { name: "Maria" });
    expect(res.status).toBe(401);
    expect(deps.createStudent).not.toHaveBeenCalled();
  });

  it("rejects another teacher's lesson with 403", async () => {
    const res = await post("/api/lessons/99/attach-student", { name: "Maria" });
    expect(res.status).toBe(403);
    expect(deps.createStudent).not.toHaveBeenCalled();
  });

  it("rejects a lesson that already has a student attached with 409", async () => {
    const res = await post("/api/lessons/43/attach-student", { name: "Maria" });
    expect(res.status).toBe(409);
    expect(deps.createStudent).not.toHaveBeenCalled();
    expect(deps.assignLessonToStudent).not.toHaveBeenCalled();
  });

  it("rejects a public library lesson with 409", async () => {
    const res = await post("/api/lessons/44/attach-student", { name: "Maria" });
    expect(res.status).toBe(409);
    expect(deps.createStudent).not.toHaveBeenCalled();
    expect(deps.assignLessonToStudent).not.toHaveBeenCalled();
  });

  it("returns 404 for invalid or missing lesson IDs", async () => {
    expect((await post("/api/lessons/not-a-number/attach-student", { name: "Maria" })).status).toBe(404);
    expect((await post("/api/lessons/999/attach-student", { name: "Maria" })).status).toBe(404);
  });
});
