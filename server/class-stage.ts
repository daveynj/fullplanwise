// Which stage of a lesson is open on the class screen right now.
//
// In class, the student often drives: the teacher sends the lesson link
// before class, the student opens it, shares their screen and presses Next.
// The teacher's presenter (/teach/:id) follows along by reading the stage the
// class screen last reported. Nothing is stored in the database: a stage is
// only useful for the next few minutes, and a restart simply means the
// presenter waits for the next "Next" press.
import type { Express, Request, Response, NextFunction } from "express";

export interface ClassStage {
  id: string;
  label: string;
  index: number;
  total: number;
  /** When the class screen opened this stage (ms since epoch). */
  at: number;
}

export interface ClassStageLesson {
  teacherId: number;
  isPublic?: boolean | null;
  isShared?: boolean | null;
}

const MAX_LESSONS = 2000;
const MAX_TEXT = 80;

export class ClassStageStore {
  private stages = new Map<number, ClassStage>();

  constructor(private readonly maxLessons = MAX_LESSONS) {}

  set(lessonId: number, stage: ClassStage) {
    // Re-insert so the Map's order is "least recently updated first".
    this.stages.delete(lessonId);
    this.stages.set(lessonId, stage);
    while (this.stages.size > this.maxLessons) {
      const oldest = this.stages.keys().next().value as number;
      this.stages.delete(oldest);
    }
  }

  get(lessonId: number): ClassStage | null {
    return this.stages.get(lessonId) ?? null;
  }

  get size() {
    return this.stages.size;
  }
}

/** Validates what a class screen reports. Returns null for anything malformed. */
export function parseStageReport(body: unknown, now = Date.now()): ClassStage | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const id = typeof b.id === "string" ? b.id.trim() : "";
  const label = typeof b.label === "string" ? b.label.trim() : "";
  const index = Number(b.index);
  const total = Number(b.total);
  if (!/^[A-Za-z][A-Za-z0-9_-]{0,40}$/.test(id)) return null;
  if (!label || label.length > MAX_TEXT) return null;
  if (!Number.isInteger(index) || !Number.isInteger(total) || index < 0 || total < 1 || total > 50 || index >= total) {
    return null;
  }
  return { id, label, index, total, at: now };
}

export function registerClassStageRoutes(
  app: Express,
  deps: {
    getLesson: (id: number) => Promise<ClassStageLesson | undefined>;
    ensureAuthenticated: (req: Request, res: Response, next: NextFunction) => void;
    parseId: (raw: string) => number | null;
    store?: ClassStageStore;
  },
) {
  const store = deps.store ?? new ClassStageStore();

  // The class screen reports the stage it just opened. Anyone who can open
  // the lesson link can report (the student usually isn't signed in), so the
  // lesson must be shared by link or published, or the caller must own it.
  app.post("/api/class/:id/stage", async (req, res) => {
    const lessonId = deps.parseId(req.params.id);
    const stage = parseStageReport(req.body);
    if (lessonId === null || !stage) return res.status(400).json({ message: "Invalid stage" });
    try {
      const lesson = await deps.getLesson(lessonId);
      const isOwnerOrAdmin = req.isAuthenticated?.() && lesson &&
        (lesson.teacherId === (req.user as any)?.id || !!(req.user as any)?.isAdmin);
      if (!lesson || !(lesson.isPublic || lesson.isShared || isOwnerOrAdmin)) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      store.set(lessonId, stage);
      res.status(204).end();
    } catch (error) {
      console.error("Could not record the class stage:", error);
      res.status(500).json({ message: "Could not record the class stage" });
    }
  });

  // The teacher's presenter reads it. Only the lesson's owner (or an admin).
  app.get("/api/class/:id/stage", deps.ensureAuthenticated, async (req, res) => {
    const lessonId = deps.parseId(req.params.id);
    if (lessonId === null) return res.status(404).json({ message: "Lesson not found" });
    try {
      const lesson = await deps.getLesson(lessonId);
      const user = req.user as any;
      if (!lesson || (lesson.teacherId !== user?.id && !user?.isAdmin)) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.set("Cache-Control", "private, no-store").json({ stage: store.get(lessonId) });
    } catch (error) {
      console.error("Could not read the class stage:", error);
      res.status(500).json({ message: "Could not read the class stage" });
    }
  });

  return store;
}
