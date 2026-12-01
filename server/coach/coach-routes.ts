/**
 * GET /api/coach/next-steps: the coach's next step for each of the signed-in
 * teacher's students (rules in ./coach-rules.ts). Only the teacher's own
 * students are read: the list comes from getStudents(teacher id) and lessons
 * are only fetched for students on that list whose teacherId matches.
 *
 * ?readyShown=<lesson id> names the lesson the lesson-ready step has just shown.
 */
import type { Express, NextFunction, Request, Response } from "express";
import { coachNextSteps, type CoachLessonRow, type CoachStudent, type CoachStudentData } from "./coach-rules";

export interface CoachRouteDeps {
  ensureAuthenticated: (req: Request, res: Response, next: NextFunction) => void;
  getStudents: (teacherId: number) => Promise<Array<CoachStudent & { teacherId: number }>>;
  getStudentLessons: (studentId: number) => Promise<CoachLessonRow[]>;
  /** Word counts per student for this teacher (server/student-progress.ts). */
  getWordCounts: (teacherId: number) => Promise<Array<{ studentId: number; wordCount: number }>>;
  now?: () => Date;
}

function optionalLessonId(raw: unknown): number | null {
  if (typeof raw !== "string" || !/^\d{1,9}$/.test(raw)) return null;
  const n = Number(raw);
  return n > 0 ? n : null;
}

export function registerCoachRoutes(app: Express, deps: CoachRouteDeps) {
  app.get("/api/coach/next-steps", deps.ensureAuthenticated, async (req, res) => {
    try {
      const teacherId = (req.user as { id?: number } | undefined)?.id;
      if (typeof teacherId !== "number") return res.status(401).json({ message: "Unauthorized" });

      const [students, counts] = await Promise.all([deps.getStudents(teacherId), deps.getWordCounts(teacherId)]);
      const own = students.filter((s) => s.teacherId === teacherId);
      const data: CoachStudentData[] = await Promise.all(
        own.map(async (s) => ({
          student: { id: s.id, name: s.name, pageEnabled: s.pageEnabled },
          lessons: await deps.getStudentLessons(s.id),
          wordCount: counts.find((c) => c.studentId === s.id)?.wordCount ?? 0,
        })),
      );
      res.json(
        coachNextSteps(data, {
          now: deps.now?.() ?? new Date(),
          readyShownLessonId: optionalLessonId(req.query.readyShown),
        }),
      );
    } catch (error) {
      console.error("Could not load coach next steps:", error);
      res.status(500).json({ message: "Could not load your next steps" });
    }
  });
}
