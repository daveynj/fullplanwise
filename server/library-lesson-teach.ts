import type { Express, Request, Response } from "express";
import {
  LIBRARY_COPY_NOTE,
  TEACH_LEVELS,
  normalisedTargetWords,
} from "@shared/library-teach";
import { LESSON_STATUS_DONE } from "@shared/student-page";

/**
 * "Teach this to a student" on a free library lesson (shared/library-teach.ts).
 *
 *   GET  /api/library-lessons/:id/teach  the teacher's students, with whether each
 *        already has this lesson and how many of its words they already know.
 *   POST /api/library-lessons/:id/teach  { studentId } or { newStudent: { name, cefrLevel } }
 *        saves a copy of the lesson for that student and plans it.
 *
 * This is not lesson generation: no AI runs, so neither the 402 "free time has
 * ended" check nor the daily generation cap applies. Teachers who don't pay keep
 * teaching with the free library, and the words still build up under each
 * student when they press "We did this" (storage.markStudentLessonDone reads
 * the copy's vocabulary section).
 *
 * Every assignment is a row in library_lesson_assignments, which is also the
 * count for the scoreboard (libraryLessonTeachCounts below).
 */

export interface Queryable {
  query: (text: string, values?: unknown[]) => Promise<{ rows: any[] }>;
}

interface LibraryLesson {
  id: number;
  teacherId: number;
  title: string;
  cefrLevel: string;
  content: unknown;
  grammarSpotlight?: string | null;
  category?: string | null;
  isPublic: boolean;
}

interface TeachStudent {
  id: number;
  teacherId: number;
  name: string;
  cefrLevel: string;
}

export interface LibraryTeachDeps {
  db: Queryable;
  getLesson: (id: number) => Promise<LibraryLesson | undefined>;
  getStudent: (id: number) => Promise<TeachStudent | undefined>;
  getStudents: (teacherId: number) => Promise<TeachStudent[]>;
  createStudent: (data: { teacherId: number; name: string; cefrLevel: string }) => Promise<TeachStudent>;
  createLesson: (data: {
    teacherId: number;
    studentId: number;
    title: string;
    topic: string;
    cefrLevel: string;
    content: any;
    notes: string;
    grammarSpotlight: string | null;
    category: string;
    tags: string[];
  }) => Promise<{ id: number }>;
  assignLessonToStudent: (studentId: number, lessonId: number, teacherId: number) => Promise<unknown>;
  checkLessonAssignment: (studentId: number, lessonId: number) => Promise<unknown | undefined>;
  deleteLesson: (id: number) => Promise<unknown>;
}

/** Library lessons one teacher can add in 24 hours: far above real use, it only stops a script filling the database. */
export const LIBRARY_TEACH_DAILY_LIMIT = 60;
const MAX_NAME_LENGTH = 60;

let tablesReady: Promise<void> | null = null;

/** Creates the table if it is missing. Safe to call every run. */
export function ensureLibraryTeachTable(db: Queryable): Promise<void> {
  tablesReady ??= (async () => {
    await db.query(`
      CREATE TABLE IF NOT EXISTS library_lesson_assignments (
        id serial PRIMARY KEY,
        teacher_id integer NOT NULL,
        student_id integer NOT NULL,
        source_lesson_id integer NOT NULL,
        lesson_id integer,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    // One copy of a library lesson per student, even with two clicks at once.
    await db.query(
      "CREATE UNIQUE INDEX IF NOT EXISTS library_lesson_assignments_student_source_idx ON library_lesson_assignments (student_id, source_lesson_id)",
    );
    await db.query(
      "CREATE INDEX IF NOT EXISTS library_lesson_assignments_teacher_created_idx ON library_lesson_assignments (teacher_id, created_at)",
    );
  })().catch((error) => {
    tablesReady = null;
    throw error;
  });
  return tablesReady;
}

/** For tests: forget that the table was checked. */
export function resetLibraryTeachTableForTests(): void {
  tablesReady = null;
}

/**
 * The students (of this teacher) who already have this library lesson: through
 * an earlier copy that is still planned or done for them, or the original
 * itself (when the teacher owns it). Lesson id is the one to open.
 */
async function studentsWithLesson(db: Queryable, teacherId: number, sourceLessonId: number, studentId?: number): Promise<Map<number, number>> {
  const { rows } = await db.query(
    `SELECT a.student_id, a.lesson_id FROM library_lesson_assignments a
       WHERE a.teacher_id = $1 AND a.source_lesson_id = $2 AND a.lesson_id IS NOT NULL
         AND ($3::int IS NULL OR a.student_id = $3)
         AND EXISTS (SELECT 1 FROM student_lessons sl WHERE sl.student_id = a.student_id AND sl.lesson_id = a.lesson_id)
     UNION ALL
     SELECT sl.student_id, sl.lesson_id FROM student_lessons sl
       WHERE sl.teacher_id = $1 AND sl.lesson_id = $2 AND ($3::int IS NULL OR sl.student_id = $3)`,
    [teacherId, sourceLessonId, studentId ?? null],
  );
  const found = new Map<number, number>();
  for (const row of rows) {
    const sid = Number(row.student_id);
    if (!found.has(sid)) found.set(sid, Number(row.lesson_id));
  }
  return found;
}

/** Each student's words (lower case) that are also this lesson's target words. */
async function knownTargetWordsByStudent(db: Queryable, teacherId: number, content: unknown): Promise<Map<number, string[]>> {
  const targets = normalisedTargetWords(content);
  const byStudent = new Map<number, string[]>();
  if (targets.length === 0) return byStudent;
  const { rows } = await db.query(
    `SELECT v.student_id, lower(trim(v.word)) AS word
       FROM student_vocabulary v JOIN students s ON s.id = v.student_id
      WHERE s.teacher_id = $1 AND lower(trim(v.word)) = ANY($2::text[])`,
    [teacherId, targets],
  );
  for (const row of rows) {
    const sid = Number(row.student_id);
    byStudent.set(sid, [...(byStudent.get(sid) ?? []), String(row.word)]);
  }
  return byStudent;
}

function teacherOf(req: Request): { id: number } | null {
  const authed = typeof req.isAuthenticated === "function" && req.isAuthenticated();
  const id = Number((req.user as { id?: number } | undefined)?.id);
  return authed && Number.isInteger(id) && id > 0 ? { id } : null;
}

function lessonIdOf(req: Request): number | null {
  const raw = String(req.params.id ?? "");
  if (!/^\d{1,9}$/.test(raw)) return null;
  const id = Number(raw);
  return id > 0 ? id : null;
}

/** A published library lesson with content, or undefined. */
async function libraryLesson(deps: LibraryTeachDeps, id: number | null): Promise<LibraryLesson | undefined> {
  if (id === null) return undefined;
  const lesson = await deps.getLesson(id);
  return lesson && lesson.isPublic && lesson.content ? lesson : undefined;
}

/** Validates { name, cefrLevel } for a new student; returns null when it isn't usable. */
export function newStudentFrom(body: unknown): { name: string; cefrLevel: string } | null {
  const input = (body && typeof body === "object" ? body : {}) as { name?: unknown; cefrLevel?: unknown };
  const name = typeof input.name === "string" ? input.name.replace(/[\u0000-\u001f\u007f]/g, "").trim() : "";
  const level = typeof input.cefrLevel === "string" ? input.cefrLevel.trim().toUpperCase() : "";
  if (!name || name.length > MAX_NAME_LENGTH) return null;
  if (!(TEACH_LEVELS as readonly string[]).includes(level)) return null;
  return { name, cefrLevel: level };
}

export function registerLibraryLessonTeachRoutes(app: Express, deps: LibraryTeachDeps): void {
  app.get("/api/library-lessons/:id/teach", async (req: Request, res: Response) => {
    res.set("Cache-Control", "private, no-store");
    const teacher = teacherOf(req);
    if (!teacher) return res.status(401).json({ message: "Sign in to add this lesson to a student." });
    try {
      const lesson = await libraryLesson(deps, lessonIdOf(req));
      if (!lesson) return res.status(404).json({ message: "Lesson not found" });
      await ensureLibraryTeachTable(deps.db);
      const [students, has, known] = await Promise.all([
        deps.getStudents(teacher.id),
        studentsWithLesson(deps.db, teacher.id, lesson.id),
        knownTargetWordsByStudent(deps.db, teacher.id, lesson.content),
      ]);
      res.json({
        targetWords: normalisedTargetWords(lesson.content).length,
        students: students
          .filter((s) => s.teacherId === teacher.id)
          .map((s) => ({
            id: s.id,
            name: s.name,
            cefrLevel: s.cefrLevel,
            lessonId: has.get(s.id) ?? null,
            knownWords: new Set(known.get(s.id) ?? []).size,
          })),
      });
    } catch (error) {
      console.error("[LibraryTeach] Could not list students:", error instanceof Error ? error.message : error);
      res.status(500).json({ message: "Could not load your students. Please try again." });
    }
  });

  app.post("/api/library-lessons/:id/teach", async (req: Request, res: Response) => {
    res.set("Cache-Control", "private, no-store");
    const teacher = teacherOf(req);
    if (!teacher) return res.status(401).json({ message: "Sign in to add this lesson to a student." });
    try {
      const lesson = await libraryLesson(deps, lessonIdOf(req));
      if (!lesson) return res.status(404).json({ message: "Lesson not found" });
      await ensureLibraryTeachTable(deps.db);

      const body = (req.body ?? {}) as { studentId?: unknown; newStudent?: unknown };
      const wantsNew = body.newStudent !== undefined && body.newStudent !== null;
      const studentId = Number(body.studentId);
      const newStudent = wantsNew ? newStudentFrom(body.newStudent) : null;
      if (wantsNew && !newStudent) {
        return res.status(400).json({ message: "Type your student's first name and pick their level." });
      }
      if (!wantsNew && !(Number.isInteger(studentId) && studentId > 0)) {
        return res.status(400).json({ message: "Choose a student." });
      }

      const { rows: countRows } = await deps.db.query(
        "SELECT count(*)::int AS n FROM library_lesson_assignments WHERE teacher_id = $1 AND created_at > now() - interval '24 hours'",
        [teacher.id],
      );
      if (Number(countRows[0]?.n ?? 0) >= LIBRARY_TEACH_DAILY_LIMIT) {
        return res.status(429).json({ message: "You've added a lot of library lessons today. Please try again tomorrow." });
      }

      let student: TeachStudent | undefined;
      if (newStudent) {
        student = await deps.createStudent({ teacherId: teacher.id, ...newStudent });
      } else {
        student = await deps.getStudent(studentId);
        if (!student || student.teacherId !== teacher.id) {
          return res.status(403).json({ message: "Unauthorized access to student" });
        }
        const existing = (await studentsWithLesson(deps.db, teacher.id, lesson.id, student.id)).get(student.id);
        if (existing !== undefined || (await deps.checkLessonAssignment(student.id, lesson.id))) {
          return res.status(409).json({
            message: `${student.name} already has this lesson.`,
            lessonId: existing ?? lesson.id,
          });
        }
      }

      // An earlier copy the teacher has since removed from the student, or a
      // claim left by a failed attempt, no longer counts.
      await deps.db.query(
        `DELETE FROM library_lesson_assignments a
          WHERE a.student_id = $1 AND a.source_lesson_id = $2
            AND ((a.lesson_id IS NULL AND a.created_at < now() - interval '10 minutes')
              OR (a.lesson_id IS NOT NULL AND NOT EXISTS (
                    SELECT 1 FROM student_lessons sl WHERE sl.student_id = a.student_id AND sl.lesson_id = a.lesson_id)))`,
        [student.id, lesson.id],
      );
      // Claim first: a double click makes one copy, not two.
      const { rows: claimRows } = await deps.db.query(
        `INSERT INTO library_lesson_assignments (teacher_id, student_id, source_lesson_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (student_id, source_lesson_id) DO NOTHING
         RETURNING id`,
        [teacher.id, student.id, lesson.id],
      );
      const claimId = claimRows[0]?.id;
      if (claimId === undefined || claimId === null) {
        return res.status(409).json({ message: `${student.name} already has this lesson.` });
      }

      let copyId: number | null = null;
      try {
        const copy = await deps.createLesson({
          teacherId: teacher.id,
          studentId: student.id,
          title: lesson.title,
          // Visitors see the title as the topic too (POST /api/lessons/:id/copy).
          topic: lesson.title,
          cefrLevel: lesson.cefrLevel,
          content: lesson.content,
          notes: LIBRARY_COPY_NOTE,
          grammarSpotlight: lesson.grammarSpotlight ?? null,
          category: lesson.category || "general",
          tags: [],
        });
        copyId = copy.id;
        // Planned ("assigned"): the words join the student's list on "We did this".
        await deps.assignLessonToStudent(student.id, copy.id, teacher.id);
        await deps.db.query("UPDATE library_lesson_assignments SET lesson_id = $1 WHERE id = $2", [copy.id, claimId]);
      } catch (error) {
        await deps.db.query("DELETE FROM library_lesson_assignments WHERE id = $1", [claimId]).catch(() => {});
        if (copyId !== null) await Promise.resolve(deps.deleteLesson(copyId)).catch(() => {});
        throw error;
      }

      const known = (await knownTargetWordsByStudent(deps.db, teacher.id, lesson.content)).get(student.id) ?? [];
      res.status(201).json({
        lessonId: copyId,
        student: { id: student.id, name: student.name, cefrLevel: student.cefrLevel },
        newStudent: !!newStudent,
        knownWords: new Set(known).size,
      });
    } catch (error) {
      console.error("[LibraryTeach] Could not add the lesson:", error instanceof Error ? error.message : error);
      res.status(500).json({ message: "Could not add the lesson. Please try again." });
    }
  });
}

/**
 * For the scoreboard: library lessons added to students in the last `days`
 * days, by how many teachers, and how many of those were taught ("We did this").
 */
export async function libraryLessonTeachCounts(db: Queryable, days = 7): Promise<{ added: number; teachers: number; taught: number }> {
  await ensureLibraryTeachTable(db);
  const { rows } = await db.query(
    `SELECT count(*)::int AS added,
            count(DISTINCT a.teacher_id)::int AS teachers,
            count(*) FILTER (WHERE EXISTS (
              SELECT 1 FROM student_lessons sl
               WHERE sl.student_id = a.student_id AND sl.lesson_id = a.lesson_id AND sl.status = $2))::int AS taught
       FROM library_lesson_assignments a
      WHERE a.lesson_id IS NOT NULL AND a.created_at > now() - make_interval(days => $1::int)`,
    [days, LESSON_STATUS_DONE],
  );
  const row = rows[0] ?? {};
  return { added: Number(row.added ?? 0), teachers: Number(row.teachers ?? 0), taught: Number(row.taught ?? 0) };
}
