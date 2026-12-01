/**
 * What a visitor chose before signing up, carried through sign-up in this
 * tab's sessionStorage, so it never appears in a URL (a student's first name
 * would otherwise end up in browser history, analytics and server logs).
 *
 * - From the homepage hero or the sign-up form: a student's first name, their
 *   level and a topic. The lesson maker opens with them filled in.
 * - From a free library lesson: that lesson. The sign-up page names it, and
 *   the teacher lands back on it with the "teach this to a student" picker open.
 *
 * Nothing here is sent to the server until the teacher makes the lesson.
 */
import { safeRedirectPath } from "@shared/auth-redirect";

export const SIGNUP_HANDOFF_KEY = "planwise.signupHandoff";
/** A hand-off older than this is ignored (the visitor wandered off). */
const MAX_AGE_MS = 6 * 60 * 60 * 1000;
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type HandoffLevel = (typeof LEVELS)[number];

export interface HandoffStudent {
  name: string;
}

export interface HandoffLesson {
  /** The library lesson's own path, e.g. /esl-lessons/b1/robots-at-work. */
  path: string;
  title: string;
  level: string;
}

export interface SignupHandoff {
  student?: HandoffStudent;
  /** The student's level (or the level picked for the topic). */
  level?: HandoffLevel;
  topic?: string;
  lesson?: HandoffLesson;
  savedAt: number;
}

const isLevel = (value: unknown): value is HandoffLevel => typeof value === "string" && (LEVELS as readonly string[]).includes(value);

/** A first name as typed: trimmed, one line, at most 40 characters. */
export function cleanStudentName(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
}

function cleanTopic(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
}

/** Only library lesson pages on this site. */
function cleanLessonPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const path = safeRedirectPath(value);
  if (!path) return null;
  const { pathname } = new URL(path, "https://planwiseesl.com");
  return /^\/(esl-lessons|lessons)\//.test(pathname) ? pathname : null;
}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

function sanitise(raw: unknown, now: number): SignupHandoff | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, any>;
  const savedAt = Number(value.savedAt);
  if (!Number.isFinite(savedAt) || now - savedAt > MAX_AGE_MS || savedAt - now > 60_000) return null;
  const result: SignupHandoff = { savedAt };
  const name = cleanStudentName(value.student?.name);
  if (name) result.student = { name };
  if (isLevel(value.level)) result.level = value.level;
  const topic = cleanTopic(value.topic);
  if (topic) result.topic = topic;
  const path = cleanLessonPath(value.lesson?.path);
  const title = cleanTopic(value.lesson?.title);
  if (path && title) result.lesson = { path, title, level: isLevel(value.lesson?.level) ? value.lesson.level : "" };
  return result.student || result.topic || result.lesson ? result : null;
}

/** Saves (replacing) what the visitor chose. Returns false when the browser refuses storage. */
export function saveSignupHandoff(handoff: Omit<SignupHandoff, "savedAt">, now: number = Date.now()): boolean {
  const clean = sanitise({ ...handoff, savedAt: now }, now);
  const store = storage();
  if (!store) return false;
  try {
    if (clean) store.setItem(SIGNUP_HANDOFF_KEY, JSON.stringify(clean));
    else store.removeItem(SIGNUP_HANDOFF_KEY);
    return true;
  } catch {
    return false;
  }
}

/** Adds to what is already saved (e.g. the sign-up form's student name). */
export function updateSignupHandoff(patch: Omit<SignupHandoff, "savedAt">, now: number = Date.now()): boolean {
  const current = readSignupHandoff(now);
  const { savedAt: _old, ...rest } = current ?? { savedAt: now };
  return saveSignupHandoff({ ...rest, ...patch }, now);
}

export function readSignupHandoff(now: number = Date.now()): SignupHandoff | null {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(SIGNUP_HANDOFF_KEY);
    return raw ? sanitise(JSON.parse(raw), now) : null;
  } catch {
    return null;
  }
}

export function clearSignupHandoff(): void {
  try {
    storage()?.removeItem(SIGNUP_HANDOFF_KEY);
  } catch {
    // Nothing to clear.
  }
}

/**
 * Where a new account should land: back on the chosen library lesson (picker
 * open), or the lesson maker when a student or topic was chosen. Null means
 * "no preference" (the usual dashboard). Never carries the student's name.
 */
export function afterSignupPath(handoff: SignupHandoff | null): string | null {
  if (!handoff) return null;
  if (handoff.lesson) return `${handoff.lesson.path}?teach=1`;
  if (handoff.student || handoff.topic) return "/generate";
  return null;
}

/** For the lesson maker: the new student's name, level and topic chosen before sign-up. */
export function newStudentDraft(handoff: SignupHandoff | null): { name: string; level?: HandoffLevel; topic?: string } | null {
  if (!handoff?.student && !handoff?.topic) return null;
  return {
    name: handoff.student?.name ?? "",
    ...(handoff.level ? { level: handoff.level } : {}),
    ...(handoff.topic ? { topic: handoff.topic } : {}),
  };
}

export const HANDOFF_LEVELS = LEVELS;
