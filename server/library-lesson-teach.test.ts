// @vitest-environment node
//
// "Teach this to a student" on a free library lesson:
//  - works for a teacher whose free time has ended (no subscription, no trial):
//    it copies the lesson, generates nothing, and never answers 402 or 429;
//  - the copy is the teacher's, for that student, planned, with the library
//    lesson's vocabulary, so "We did this" adds its words to the student's list;
//  - only the teacher's own students; never the same lesson twice for one student;
//  - shows how many of the lesson's words each student already knows.
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  LIBRARY_TEACH_DAILY_LIMIT,
  libraryLessonTeachCounts,
  newStudentFrom,
  registerLibraryLessonTeachRoutes,
  resetLibraryTeachTableForTests,
} from "./library-lesson-teach";
import { LIBRARY_COPY_NOTE } from "@shared/library-teach";

const TEACHER = 4100;
const OTHER = 4200;

/** A teacher whose free time ended: no subscription, trial over. */
const NON_PAYER = { id: TEACHER, isAdmin: false, subscriptionTier: "free", trialExpiresAt: new Date("2026-11-01T00:00:00Z"), freeCreditsRemaining: 0 };

const CONTENT = {
  title: "Robots at Work",
  sections: [
    { type: "vocabulary", words: [{ term: "Robot" }, { term: "factory" }, { term: "replace" }] },
    { type: "reading", paragraphs: ["Robots work in the factory."] },
  ],
};

const LIBRARY_LESSON = { id: 900, teacherId: 1, title: "Robots at Work", topic: "Dave's private request", cefrLevel: "B1", content: CONTENT, grammarSpotlight: null, category: "general", isPublic: true };
const PRIVATE_LESSON = { ...LIBRARY_LESSON, id: 901, isPublic: false };

const STUDENTS = [
  { id: 5, teacherId: TEACHER, name: "Maria", cefrLevel: "B1" },
  { id: 6, teacherId: TEACHER, name: "Ken", cefrLevel: "B2" },
  { id: 7, teacherId: OTHER, name: "Someone else's", cefrLevel: "A2" },
];

function fakeApp() {
  const handlers = new Map<string, (req: any, res: any) => Promise<unknown>>();
  return {
    handlers,
    app: {
      get: (path: string, handler: any) => handlers.set(`GET ${path}`, handler),
      post: (path: string, handler: any) => handlers.set(`POST ${path}`, handler),
    } as any,
  };
}

function fakeRes() {
  const res: any = { statusCode: 200, headers: {} as Record<string, string> };
  res.set = (k: string, v: string) => ((res.headers[k] = v), res);
  res.status = (code: number) => ((res.statusCode = code), res);
  res.json = (body: unknown) => ((res.body = body), res);
  return res;
}

const req = (user: any, body: unknown = {}, id = "900") => ({
  params: { id },
  body,
  user,
  isAuthenticated: () => !!user,
});

function setup(options: { vocabulary?: Array<{ student_id: number; word: string }>; failAssign?: boolean; todayCount?: number } = {}) {
  const assignments: Array<{ id: number; teacher_id: number; student_id: number; source_lesson_id: number; lesson_id: number | null }> = [];
  const studentLessons: Array<{ studentId: number; lessonId: number; teacherId: number; status: string }> = [];
  let nextLessonId = 1000;
  let nextAssignmentId = 1;

  const db = {
    query: vi.fn(async (text: string, values: any[] = []) => {
      if (/^\s*CREATE/.test(text)) return { rows: [] };
      if (text.includes("SELECT a.student_id, a.lesson_id FROM library_lesson_assignments")) {
        const [teacherId, source, only] = values;
        const rows = [
          ...assignments
            .filter((a) => a.teacher_id === teacherId && a.source_lesson_id === source && a.lesson_id !== null)
            .filter((a) => only === null || a.student_id === only)
            .filter((a) => studentLessons.some((sl) => sl.studentId === a.student_id && sl.lessonId === a.lesson_id)),
          ...studentLessons
            .filter((sl) => sl.teacherId === teacherId && sl.lessonId === source && (only === null || sl.studentId === only))
            .map((sl) => ({ student_id: sl.studentId, lesson_id: sl.lessonId })),
        ];
        return { rows };
      }
      if (text.includes("FROM student_vocabulary")) {
        const [teacherId, words] = values;
        const mine = new Set(STUDENTS.filter((s) => s.teacherId === teacherId).map((s) => s.id));
        return {
          rows: (options.vocabulary ?? [])
            .filter((v) => mine.has(v.student_id) && words.includes(v.word.trim().toLowerCase()))
            .map((v) => ({ student_id: v.student_id, word: v.word.trim().toLowerCase() })),
        };
      }
      if (text.includes("SELECT count(*)::int AS n FROM library_lesson_assignments")) {
        return { rows: [{ n: options.todayCount ?? assignments.length }] };
      }
      if (text.includes("DELETE FROM library_lesson_assignments a")) {
        const [studentId, source] = values;
        for (let i = assignments.length - 1; i >= 0; i--) {
          const a = assignments[i];
          const gone = a.lesson_id !== null && !studentLessons.some((sl) => sl.studentId === a.student_id && sl.lessonId === a.lesson_id);
          if (a.student_id === studentId && a.source_lesson_id === source && gone) assignments.splice(i, 1);
        }
        return { rows: [] };
      }
      if (text.includes("INSERT INTO library_lesson_assignments")) {
        const [teacherId, studentId, source] = values;
        if (assignments.some((a) => a.student_id === studentId && a.source_lesson_id === source)) return { rows: [] };
        const row = { id: nextAssignmentId++, teacher_id: teacherId, student_id: studentId, source_lesson_id: source, lesson_id: null };
        assignments.push(row);
        return { rows: [{ id: row.id }] };
      }
      if (text.startsWith("UPDATE library_lesson_assignments")) {
        const [lessonId, id] = values;
        const row = assignments.find((a) => a.id === id);
        if (row) row.lesson_id = lessonId;
        return { rows: [] };
      }
      if (text.startsWith("DELETE FROM library_lesson_assignments WHERE id")) {
        const i = assignments.findIndex((a) => a.id === values[0]);
        if (i >= 0) assignments.splice(i, 1);
        return { rows: [] };
      }
      return { rows: [] };
    }),
  };

  const deps = {
    db,
    getLesson: vi.fn(async (id: number) => [LIBRARY_LESSON, PRIVATE_LESSON].find((l) => l.id === id)),
    getStudent: vi.fn(async (id: number) => STUDENTS.find((s) => s.id === id)),
    getStudents: vi.fn(async (teacherId: number) => STUDENTS.filter((s) => s.teacherId === teacherId)),
    createStudent: vi.fn(async (data: { teacherId: number; name: string; cefrLevel: string }) => ({ id: 50, ...data })),
    createLesson: vi.fn(async (data: any) => ({ id: nextLessonId++, ...data })),
    assignLessonToStudent: vi.fn(async (studentId: number, lessonId: number, teacherId: number) => {
      if (options.failAssign) throw new Error("database down");
      studentLessons.push({ studentId, lessonId, teacherId, status: "assigned" });
      return { id: 1, studentId, lessonId, teacherId, status: "assigned" };
    }),
    checkLessonAssignment: vi.fn(async (studentId: number, lessonId: number) =>
      studentLessons.find((sl) => sl.studentId === studentId && sl.lessonId === lessonId)),
    deleteLesson: vi.fn(async () => true),
  };

  const { app, handlers } = fakeApp();
  registerLibraryLessonTeachRoutes(app, deps);
  const get = handlers.get("GET /api/library-lessons/:id/teach")!;
  const post = handlers.get("POST /api/library-lessons/:id/teach")!;
  return { deps, db, get, post, assignments, studentLessons };
}

beforeEach(() => resetLibraryTeachTableForTests());

describe("POST /api/library-lessons/:id/teach", () => {
  it("adds the lesson for a teacher whose free time has ended, without generating anything", async () => {
    const { post, deps, studentLessons, assignments } = setup();
    const res = fakeRes();
    await post(req(NON_PAYER, { studentId: 5 }), res);

    expect(res.statusCode).toBe(201);
    expect(res.statusCode).not.toBe(402);
    expect(res.body).toMatchObject({ lessonId: 1000, student: { id: 5, name: "Maria" }, newStudent: false });

    // The teacher's own copy, for Maria, with the library lesson's words.
    expect(deps.createLesson).toHaveBeenCalledTimes(1);
    const copy = deps.createLesson.mock.calls[0][0];
    expect(copy).toMatchObject({ teacherId: TEACHER, studentId: 5, title: "Robots at Work", cefrLevel: "B1", notes: LIBRARY_COPY_NOTE });
    expect(copy.content).toEqual(CONTENT);
    // Never the library owner's original request.
    expect(copy.topic).toBe("Robots at Work");

    // Planned for Maria: "We did this" (markStudentLessonDone) adds the copy's words.
    expect(deps.assignLessonToStudent).toHaveBeenCalledWith(5, 1000, TEACHER);
    expect(studentLessons).toEqual([{ studentId: 5, lessonId: 1000, teacherId: TEACHER, status: "assigned" }]);
    // Counted for the scoreboard.
    expect(assignments).toEqual([expect.objectContaining({ teacher_id: TEACHER, student_id: 5, source_lesson_id: 900, lesson_id: 1000 })]);
  });

  it("refuses another teacher's student", async () => {
    const { post, deps } = setup();
    const res = fakeRes();
    await post(req(NON_PAYER, { studentId: 7 }), res);
    expect(res.statusCode).toBe(403);
    expect(deps.createLesson).not.toHaveBeenCalled();
    expect(deps.assignLessonToStudent).not.toHaveBeenCalled();
  });

  it("never adds the same lesson twice for one student", async () => {
    const { post, deps } = setup();
    const first = fakeRes();
    await post(req(NON_PAYER, { studentId: 5 }), first);
    const second = fakeRes();
    await post(req(NON_PAYER, { studentId: 5 }), second);

    expect(second.statusCode).toBe(409);
    expect(second.body).toEqual({ message: "Maria already has this lesson.", lessonId: 1000 });
    expect(deps.createLesson).toHaveBeenCalledTimes(1);

    // Another student can still have it.
    const ken = fakeRes();
    await post(req(NON_PAYER, { studentId: 6 }), ken);
    expect(ken.statusCode).toBe(201);
  });

  it("can add it again after the teacher removed the earlier copy from the student", async () => {
    const { post, studentLessons, deps } = setup();
    await post(req(NON_PAYER, { studentId: 5 }), fakeRes());
    studentLessons.length = 0;
    const res = fakeRes();
    await post(req(NON_PAYER, { studentId: 5 }), res);
    expect(res.statusCode).toBe(201);
    expect(deps.createLesson).toHaveBeenCalledTimes(2);
  });

  it("adds a new student with a first name and level, then the lesson", async () => {
    const { post, deps } = setup();
    const res = fakeRes();
    await post(req(NON_PAYER, { newStudent: { name: "  Aiko ", cefrLevel: "b2" } }), res);
    expect(res.statusCode).toBe(201);
    expect(deps.createStudent).toHaveBeenCalledWith({ teacherId: TEACHER, name: "Aiko", cefrLevel: "B2" });
    expect(deps.assignLessonToStudent).toHaveBeenCalledWith(50, 1000, TEACHER);
    expect(res.body.newStudent).toBe(true);
  });

  it("needs a first name and a real level for a new student", async () => {
    const { post, deps } = setup();
    const res = fakeRes();
    await post(req(NON_PAYER, { newStudent: { name: "Aiko", cefrLevel: "" } }), res);
    expect(res.statusCode).toBe(400);
    expect(deps.createStudent).not.toHaveBeenCalled();
    expect(newStudentFrom({ name: "", cefrLevel: "B1" })).toBeNull();
    expect(newStudentFrom({ name: "Aiko", cefrLevel: "B7" })).toBeNull();
  });

  it("only works for published library lessons and signed-in teachers", async () => {
    const { post, deps } = setup();
    const privateRes = fakeRes();
    await post(req(NON_PAYER, { studentId: 5 }, "901"), privateRes);
    expect(privateRes.statusCode).toBe(404);

    const signedOut = fakeRes();
    await post(req(undefined, { studentId: 5 }), signedOut);
    expect(signedOut.statusCode).toBe(401);
    expect(deps.createLesson).not.toHaveBeenCalled();
  });

  it("says so when the student already has the original lesson", async () => {
    const { post, studentLessons, deps } = setup();
    studentLessons.push({ studentId: 5, lessonId: 900, teacherId: TEACHER, status: "assigned" });
    const res = fakeRes();
    await post(req(NON_PAYER, { studentId: 5 }), res);
    expect(res.statusCode).toBe(409);
    expect(deps.createLesson).not.toHaveBeenCalled();
  });

  it("removes its claim and the copy when planning the lesson fails", async () => {
    const { post, deps, assignments } = setup({ failAssign: true });
    const res = fakeRes();
    await post(req(NON_PAYER, { studentId: 5 }), res);
    expect(res.statusCode).toBe(500);
    expect(deps.deleteLesson).toHaveBeenCalledWith(1000);
    expect(assignments).toEqual([]);
  });

  it("stops a flood of copies from one account", async () => {
    const { post, deps } = setup({ todayCount: LIBRARY_TEACH_DAILY_LIMIT });
    const res = fakeRes();
    await post(req(NON_PAYER, { studentId: 5 }), res);
    expect(res.statusCode).toBe(429);
    expect(deps.createLesson).not.toHaveBeenCalled();
  });
});

describe("GET /api/library-lessons/:id/teach", () => {
  it("lists the teacher's students with what each already has and knows", async () => {
    const { get, post } = setup({
      vocabulary: [
        { student_id: 6, word: "robot" },
        { student_id: 6, word: "Factory " },
        { student_id: 6, word: "holiday" },
        { student_id: 7, word: "robot" },
      ],
    });
    await post(req(NON_PAYER, { studentId: 5 }), fakeRes());
    const res = fakeRes();
    await get(req(NON_PAYER), res);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      targetWords: 3,
      students: [
        { id: 5, name: "Maria", cefrLevel: "B1", lessonId: 1000, knownWords: 0 },
        { id: 6, name: "Ken", cefrLevel: "B2", lessonId: null, knownWords: 2 },
      ],
    });
  });

  it("needs sign-in", async () => {
    const { get } = setup();
    const res = fakeRes();
    await get(req(undefined), res);
    expect(res.statusCode).toBe(401);
  });
});

describe("libraryLessonTeachCounts", () => {
  it("reads the count for the scoreboard", async () => {
    const db = { query: vi.fn(async (text: string) => (text.includes("count(DISTINCT") ? { rows: [{ added: 4, teachers: 2, taught: 1 }] } : { rows: [] })) };
    expect(await libraryLessonTeachCounts(db)).toEqual({ added: 4, teachers: 2, taught: 1 });
  });
});
