import type { Express, NextFunction, Request, Response } from "express";

/**
 * One-field student attach for an unattached lesson:
 *
 *   POST /api/lessons/:id/attach-student   { name }
 *
 * Runs atomically via `attachNewStudentToLesson` (one DB transaction with a
 * row lock on the lesson) so a mid-write failure never leaves an orphan
 * student and a fast double submit cannot create a duplicate.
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

export type AttachNewStudentOutcome =
  | { ok: true; student: AttachStudentRecord; assignment: AttachAssignmentRecord }
  | { ok: false; code: "not_found" | "forbidden" | "public_lesson" | "already_attached" };

export interface LessonAttachStudentDeps {
  ensureAuthenticated: (req: Request, res: Response, next: NextFunction) => void;
  parseId: (raw: string) => number | null;
  attachNewStudentToLesson: (
    lessonId: number,
    teacherId: number,
    name: string,
    normaliseCefr: (value: unknown) => string,
  ) => Promise<AttachNewStudentOutcome>;
  onStudentAdded?: (req: Request, student: AttachStudentRecord) => void;
}

export function registerLessonAttachStudentRoutes(app: Express, deps: LessonAttachStudentDeps): void {
  // Fast in-process guard against overlapping double submits for the same lesson
  // (in addition to the Postgres FOR UPDATE row lock inside the transaction).
  const inFlightLessons = new Set<number>();

  app.post("/api/lessons/:id/attach-student", deps.ensureAuthenticated, async (req, res) => {
    let lockedLessonId: number | null = null;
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

      if (inFlightLessons.has(lessonId)) {
        return res.status(409).json({ message: "This lesson already has a student attached." });
      }
      inFlightLessons.add(lessonId);
      lockedLessonId = lessonId;

      const outcome = await deps.attachNewStudentToLesson(lessonId, teacherId, name, normaliseCefrLevel);
      if (!outcome.ok) {
        switch (outcome.code) {
          case "not_found":
            return res.status(404).json({ message: "Lesson not found" });
          case "forbidden":
            return res.status(403).json({ message: "Unauthorized access to lesson" });
          case "public_lesson":
            return res.status(409).json({ message: "Public library lessons cannot be attached directly." });
          case "already_attached":
            return res.status(409).json({ message: "This lesson already has a student attached." });
        }
      }

      const student: AttachStudentRecord = {
        id: outcome.student.id,
        name: outcome.student.name,
        cefrLevel: outcome.student.cefrLevel,
      };
      const assignment: AttachAssignmentRecord = {
        id: outcome.assignment.id,
        studentId: outcome.assignment.studentId,
        lessonId: outcome.assignment.lessonId,
        status: outcome.assignment.status,
      };

      deps.onStudentAdded?.(req, student);
      return res.status(201).json({ student, assignment });
    } catch (error: any) {
      console.error("Error attaching student to lesson:", error);
      return res.status(500).json({ message: "Could not add that student. Please try again." });
    } finally {
      if (lockedLessonId !== null) {
        inFlightLessons.delete(lockedLessonId);
      }
    }
  });
}
