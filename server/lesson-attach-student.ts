import type { Express, NextFunction, Request, Response } from "express";

/**
 * One-field student attach for an unattached lesson:
 *
 *   POST /api/lessons/:id/attach-student   { name }
 *
 * Creates a student at the lesson's CEFR level (using the existing student
 * creation and assignment methods), links the lesson to that student on both
 * student_lessons and lessons.student_id, and leaves the lesson planned until
 * the teacher presses "We did this".
 */

const ALLOWED_CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
const DEFAULT_CEFR_LEVEL = "B1";
const MAX_NAME_LENGTH = 60;

export function cleanStudentName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  return cleaned.length > 0 && cleaned.length <= MAX_NAME_LENGTH ? cleaned : null;
}

export function normaliseCefrLevel(value: unknown): string {
  if (typeof value !== "string") return DEFAULT_CEFR_LEVEL;
  const upper = value.trim().toUpperCase();
  return (ALLOWED_CEFR_LEVELS as readonly string[]).includes(upper) ? upper : DEFAULT_CEFR_LEVEL;
}

export interface AttachStudentLesson {
  id: number;
  teacherId: number;
  studentId: number | null;
  cefrLevel: string | null;
  isPublic?: boolean | null;
}

export interface AttachStudentRecord {
  id: number;
  name: string;
  cefrLevel: string;
}

export interface AttachAssignmentRecord {
  id: number;
  studentId: number;
  lessonId: number;
  status: string | null;
}

export interface LessonAttachStudentDeps {
  ensureAuthenticated: (req: Request, res: Response, next: NextFunction) => void;
  parseId: (raw: string) => number | null;
  getLesson: (id: number) => Promise<AttachStudentLesson | undefined>;
  createStudent: (data: { teacherId: number; name: string; cefrLevel: string }) => Promise<AttachStudentRecord>;
  assignLessonToStudent: (studentId: number, lessonId: number, teacherId: number) => Promise<AttachAssignmentRecord>;
  updateLessonStudent: (lessonId: number, studentId: number) => Promise<unknown>;
  onStudentAdded?: (req: Request, student: AttachStudentRecord) => void;
}

export function registerLessonAttachStudentRoutes(app: Express, deps: LessonAttachStudentDeps): void {
  app.post("/api/lessons/:id/attach-student", deps.ensureAuthenticated, async (req, res) => {
    try {
      const teacherId = (req.user as { id?: number } | undefined)?.id;
      if (typeof teacherId !== "number") {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const lessonId = deps.parseId(req.params.id);
      if (lessonId === null) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      const name = cleanStudentName(req.body?.name);
      if (!name) {
        return res.status(400).json({ message: "Type your student's name." });
      }

      const lesson = await deps.getLesson(lessonId);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      if (lesson.teacherId !== teacherId) {
        return res.status(403).json({ message: "Unauthorized access to lesson" });
      }
      if (lesson.isPublic) {
        return res.status(409).json({ message: "Public library lessons cannot be attached directly." });
      }
      if (lesson.studentId != null) {
        return res.status(409).json({ message: "This lesson already has a student attached." });
      }

      const cefrLevel = normaliseCefrLevel(lesson.cefrLevel);
      const student = await deps.createStudent({ teacherId, name, cefrLevel });
      const assignment = await deps.assignLessonToStudent(student.id, lesson.id, teacherId);
      await deps.updateLessonStudent(lesson.id, student.id);

      deps.onStudentAdded?.(req, student);
      return res.status(201).json({ student, assignment });
    } catch (error: any) {
      console.error("Error attaching student to lesson:", error);
      return res.status(500).json({ message: "Could not add that student. Please try again." });
    }
  });
}
