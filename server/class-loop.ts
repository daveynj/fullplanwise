/**
 * Closing the class loop (see shared/class-loop.ts).
 *
 * - class_events: which lessons were opened on a class screen, reached the
 *   last stage of the route, or had the student's page sent. One row per
 *   lesson and event, with the first and last time it happened. No personal
 *   data: the class screen is usually a signed-out student.
 * - teacher_feedback: "How did the class go?" after "We did this".
 * - Routes: "Send <Name> their page", the feedback, and the teacher home's
 *   "Taught it?" list.
 *
 * The tables are created here with plain SQL at start-up, as elsewhere in
 * this project (no drizzle push). The scoreboard reads them, so their names
 * and columns are part of the contract:
 *
 *   class_events (id serial, lesson_id integer NOT NULL, event text NOT NULL,
 *                 first_at timestamptz, last_at timestamptz, UNIQUE (lesson_id, event))
 *     event: 'opened' | 'last_stage' | 'student_page_sent'
 *   teacher_feedback (id serial, user_id integer NOT NULL, kind text NOT NULL,
 *                     choice text NOT NULL, text text NULL, lesson_id integer NULL,
 *                     student_id integer NULL, created_at timestamptz)
 *     kind 'class': choice 'went_well' | 'ok' | 'didnt_work'
 */
import { randomBytes } from "node:crypto";
import type { Express, NextFunction, Request, Response } from "express";
import {
  CLASS_EVENT_LAST_STAGE,
  CLASS_EVENT_OPENED,
  CLASS_EVENT_STUDENT_PAGE_SENT,
  FEEDBACK_CHOICES,
  FEEDBACK_TEXT_MAX,
  TAUGHT_IT_MAX_ROWS,
  TAUGHT_IT_MIN_AGE_HOURS,
  type ClassEvent,
} from "../shared/class-loop";
import { studentPagePath } from "../shared/student-page";

export interface Queryable {
  query: (text: string, values?: unknown[]) => Promise<{ rows: any[] }>;
}

/* ------------------------------------------------------------------ */
/* Tables                                                              */
/* ------------------------------------------------------------------ */

/** Creates the two tables if they are missing. Safe to call on every start. */
export async function ensureClassLoopTables(db: Queryable): Promise<void> {
  await db.query(`
    CREATE TABLE IF NOT EXISTS class_events (
      id serial PRIMARY KEY,
      lesson_id integer NOT NULL,
      event text NOT NULL,
      first_at timestamptz NOT NULL DEFAULT now(),
      last_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (lesson_id, event)
    )
  `);
  await db.query(`
    CREATE TABLE IF NOT EXISTS teacher_feedback (
      id serial PRIMARY KEY,
      user_id integer NOT NULL,
      kind text NOT NULL,
      choice text NOT NULL,
      text text,
      lesson_id integer,
      student_id integer,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.query("CREATE INDEX IF NOT EXISTS teacher_feedback_user_idx ON teacher_feedback (user_id, created_at)");
}

const RETRY_AFTER_MS = 60_000;
const ready = new WeakMap<Queryable, Promise<boolean>>();
const failedAt = new WeakMap<Queryable, number>();

/**
 * Starts the table step once per database, or returns the one already
 * running. Never rejects: resolves false when the tables couldn't be made
 * (retried after a minute), so callers can skip their write.
 */
export function classLoopTablesReady(db: Queryable): Promise<boolean> {
  const running = ready.get(db);
  if (running) return running;
  const failed = failedAt.get(db);
  if (failed && Date.now() - failed < RETRY_AFTER_MS) return Promise.resolve(false);
  const started = ensureClassLoopTables(db).then(
    () => true,
    (error) => {
      console.error("[Class loop] Could not create the class_events and teacher_feedback tables:", error);
      ready.delete(db);
      failedAt.set(db, Date.now());
      return false;
    },
  );
  ready.set(db, started);
  return started;
}

/* ------------------------------------------------------------------ */
/* Class events                                                        */
/* ------------------------------------------------------------------ */

/** The events one stage report stands for: always "opened", and "last_stage" at the end of the route. */
export function classEventsForStage(stage: { index: number; total: number }): ClassEvent[] {
  return stage.index === stage.total - 1 ? [CLASS_EVENT_OPENED, CLASS_EVENT_LAST_STAGE] : [CLASS_EVENT_OPENED];
}

export const UPSERT_CLASS_EVENT_SQL = `
  INSERT INTO class_events (lesson_id, event) VALUES ($1, $2)
  ON CONFLICT (lesson_id, event) DO UPDATE SET last_at = now()
`;

/**
 * Saves class events. The class screen reports every "Next" press, so each
 * lesson and event is written at most once a minute (in memory; a restart
 * only means one extra write). Failures are logged and never reach the class.
 */
export class ClassEventRecorder {
  private lastWrite = new Map<string, number>();

  constructor(
    private readonly db: Queryable,
    private readonly minGapMs = 60_000,
    private readonly maxKeys = 5000,
  ) {}

  async record(lessonId: number, event: ClassEvent, now = Date.now()): Promise<void> {
    const key = `${lessonId}:${event}`;
    const last = this.lastWrite.get(key);
    if (last !== undefined && now - last < this.minGapMs) return;
    this.lastWrite.delete(key);
    this.lastWrite.set(key, now);
    while (this.lastWrite.size > this.maxKeys) {
      this.lastWrite.delete(this.lastWrite.keys().next().value as string);
    }
    try {
      if (!(await classLoopTablesReady(this.db))) return;
      await this.db.query(UPSERT_CLASS_EVENT_SQL, [lessonId, event]);
    } catch (error) {
      this.lastWrite.delete(key);
      console.error("[Class loop] Could not save a class event:", error);
    }
  }

  /** For the class stage POST: fire and forget. */
  recordStage(lessonId: number, stage: { index: number; total: number }): void {
    for (const event of classEventsForStage(stage)) void this.record(lessonId, event);
  }
}

/* ------------------------------------------------------------------ */
/* Feedback                                                            */
/* ------------------------------------------------------------------ */

export interface FeedbackInput {
  kind: string;
  choice: string;
  text: string | null;
  lessonId: number | null;
  studentId: number | null;
}

const optionalId = (value: unknown): number | null | "bad" => {
  if (value === undefined || value === null) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : "bad";
};

/** Validates "How did the class go?". Returns null for anything malformed. */
export function parseFeedback(body: unknown): FeedbackInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const kind = typeof b.kind === "string" ? b.kind : "";
  const choice = typeof b.choice === "string" ? b.choice : "";
  if (!FEEDBACK_CHOICES[kind]?.includes(choice)) return null;
  let text: string | null = null;
  if (b.text !== undefined && b.text !== null) {
    if (typeof b.text !== "string") return null;
    // One line: newlines become spaces.
    const clean = b.text.replace(/\s+/g, " ").trim();
    if (clean.length > FEEDBACK_TEXT_MAX) return null;
    text = clean || null;
  }
  const lessonId = optionalId(b.lessonId);
  const studentId = optionalId(b.studentId);
  if (lessonId === "bad" || studentId === "bad") return null;
  return { kind, choice, text, lessonId, studentId };
}

/* ------------------------------------------------------------------ */
/* "Taught it?"                                                        */
/* ------------------------------------------------------------------ */

/**
 * The teacher's lessons on a student's list that aren't marked "We did this"
 * and are at least 12 hours old, newest first. Lessons a student made for
 * themselves are left out, as in the student progress and the lesson maker.
 */
export const TAUGHT_IT_SQL = `
  SELECT sl.id AS assignment_id, sl.lesson_id, sl.student_id, sl.assigned_at,
    s.name AS student_name, l.title AS lesson_title
  FROM student_lessons sl
  JOIN students s ON s.id = sl.student_id AND s.teacher_id = $1
  JOIN lessons l ON l.id = sl.lesson_id
  WHERE sl.teacher_id = $1
    AND NOT coalesce(sl.made_by_student, false)
    AND coalesce(sl.status, 'assigned') <> 'completed'
    AND sl.assigned_at <= now() - interval '${TAUGHT_IT_MIN_AGE_HOURS} hours'
  ORDER BY sl.assigned_at DESC, sl.id DESC
  LIMIT ${TAUGHT_IT_MAX_ROWS}
`;

export interface TaughtItLesson {
  assignmentId: number;
  lessonId: number;
  studentId: number;
  studentName: string;
  lessonTitle: string;
  assignedAt: string | null;
}

export function shapeTaughtItRows(rows: any[]): TaughtItLesson[] {
  return rows.map((row) => {
    const date = row.assigned_at ? new Date(row.assigned_at) : null;
    return {
      assignmentId: Number(row.assignment_id),
      lessonId: Number(row.lesson_id),
      studentId: Number(row.student_id),
      studentName: String(row.student_name ?? ""),
      lessonTitle: String(row.lesson_title ?? ""),
      assignedAt: date && !isNaN(date.getTime()) ? date.toISOString() : null,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

interface LoopStudent {
  id: number;
  teacherId: number;
  pageToken?: string | null;
  pageEnabled?: boolean | null;
}

export function registerClassLoopRoutes(
  app: Express,
  deps: {
    db: Queryable;
    ensureAuthenticated: (req: Request, res: Response, next: NextFunction) => void;
    parseId: (raw: string) => number | null;
    getStudent: (id: number) => Promise<LoopStudent | undefined>;
    updateStudent: (id: number, updates: { pageToken?: string; pageEnabled?: boolean }) => Promise<LoopStudent | undefined>;
    getLesson: (id: number) => Promise<{ teacherId: number } | undefined>;
    events: ClassEventRecorder;
    newPageToken?: () => string;
  },
) {
  const newPageToken = deps.newPageToken ?? (() => randomBytes(18).toString("base64url"));
  const userId = (req: Request) => (req.user as { id?: number } | undefined)?.id;

  // "Send <Name> their page": makes the page if there is none and switches it
  // on if it was off, but never replaces an existing link (the student may
  // already have it). The client copies a short message with the link.
  app.post("/api/students/:id/page/send", deps.ensureAuthenticated, async (req, res) => {
    try {
      const studentId = deps.parseId(req.params.id);
      const student = studentId === null ? undefined : await deps.getStudent(studentId);
      if (!student || student.teacherId !== userId(req)) {
        return res.status(404).json({ message: "Student not found" });
      }
      let updated: LoopStudent | undefined = student;
      const created = !student.pageToken;
      if (created) {
        updated = await deps.updateStudent(student.id, { pageToken: newPageToken(), pageEnabled: true });
      } else if (!student.pageEnabled) {
        updated = await deps.updateStudent(student.id, { pageEnabled: true });
      }
      const token = updated?.pageToken;
      if (!token) {
        return res.status(500).json({ message: "Could not make the page. Please try again." });
      }

      // Counted per lesson for the scoreboard; never in the way of the reply.
      const lessonId = optionalId(req.body?.lessonId);
      if (typeof lessonId === "number") {
        void deps.getLesson(lessonId)
          .then((lesson) => {
            if (lesson && lesson.teacherId === userId(req)) {
              return deps.events.record(lessonId, CLASS_EVENT_STUDENT_PAGE_SENT, Date.now());
            }
          })
          .catch((error) => console.error("[Class loop] Could not count a sent student page:", error));
      }

      res.json({ student: updated, path: studentPagePath(token), created });
    } catch (error) {
      console.error("Error sending a student page:", error);
      res.status(500).json({ message: "Could not make the page. Please try again." });
    }
  });

  // "How did the class go?" One row per answer; skipping sends nothing.
  app.post("/api/teacher-feedback", deps.ensureAuthenticated, async (req, res) => {
    const input = parseFeedback(req.body);
    if (!input) return res.status(400).json({ message: "Invalid feedback" });
    try {
      const teacherId = userId(req);
      if (input.lessonId !== null) {
        const lesson = await deps.getLesson(input.lessonId);
        if (!lesson || lesson.teacherId !== teacherId) return res.status(404).json({ message: "Lesson not found" });
      }
      if (input.studentId !== null) {
        const student = await deps.getStudent(input.studentId);
        if (!student || student.teacherId !== teacherId) return res.status(404).json({ message: "Student not found" });
      }
      if (!(await classLoopTablesReady(deps.db))) {
        return res.status(503).json({ message: "Could not save that just now." });
      }
      const result = await deps.db.query(
        `INSERT INTO teacher_feedback (user_id, kind, choice, text, lesson_id, student_id)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [teacherId, input.kind, input.choice, input.text, input.lessonId, input.studentId],
      );
      res.status(201).json({ id: result.rows[0]?.id ?? null });
    } catch (error) {
      console.error("Error saving teacher feedback:", error);
      res.status(500).json({ message: "Could not save that just now." });
    }
  });

  // The teacher home's "Taught it?" row.
  app.get("/api/taught-it", deps.ensureAuthenticated, async (req, res) => {
    try {
      const result = await deps.db.query(TAUGHT_IT_SQL, [userId(req)]);
      res.set("Cache-Control", "private, no-store").json(shapeTaughtItRows(result.rows));
    } catch (error) {
      console.error("Could not load lessons waiting to be marked:", error);
      res.status(500).json({ message: "Could not load your lessons" });
    }
  });
}
