/**
 * The "Next class" weekly reminder email and the Day-2 "attach a student" nudge.
 *
 * Weekly "Next class" reminder:
 * About six days after a teacher made or assigned a lesson for a student, the
 * teacher gets one short email saying the student's next lesson is one click
 * away. Most tutors see the same student at a fixed weekly time, so this lands
 * just before the next class.
 *
 * Rules (all must hold):
 * - Sending is switched on (NEXT_CLASS_EMAILS=on), the date is on or after
 *   NEXT_CLASS_EMAILS_START (env override or default 2026-12-14T00:00:00Z) and
 *   the server is in production.
 * - The lesson was made by the teacher for a student (or assigned via
 *   student_lessons) 6 to 8 days ago, with no newer teacher lesson for that
 *   student. Lessons the student made themselves are ignored.
 * - The student still exists and has a name.
 * - The teacher has a valid address, has not opted out and can make lessons now.
 * - No next-class email to this teacher in the last 7 days, and the last three
 *   were not all ignored. One email per lesson. One per teacher per run, 50 per run.
 *
 * Day-2 "attach a student" reminder:
 * Two days after a teacher made a lesson without a student and still has no
 * students, they can get one short nudge pointing to the attach-student panel.
 * Off by default (requires ATTACH_STUDENT_EMAILS=on and start date passed),
 * one nudge only per teacher, stopped after a week of silence (7 days), and
 * honours the shared unsubscribe list.
 *
 * The tables are created here with plain SQL, as elsewhere in this project
 * (no drizzle push). The scheduler takes a Postgres advisory lock so only one
 * server sends in each cycle.
 */
import { randomBytes } from "node:crypto";
import type { Express } from "express";
import { siteFacts } from "../shared/site-facts";
import { pool } from "./db";
import { isFreeTrialActive } from "./features";
import { isEmailAddress, mailConfig, sendMail, type MailMessage } from "./mailer";

/** Default earliest moment anything is sent, even when switched on. */
export const NEXT_CLASS_EMAILS_START = new Date("2026-12-14T00:00:00Z");

const DAY_MS = 24 * 60 * 60 * 1000;
export const MIN_LESSON_AGE_MS = 6 * DAY_MS;
export const MAX_LESSON_AGE_MS = 8 * DAY_MS;
export const MIN_ATTACH_AGE_MS = 2 * DAY_MS;
export const MAX_ATTACH_AGE_MS = 7 * DAY_MS;
export const MIN_GAP_BETWEEN_EMAILS_MS = 7 * DAY_MS;
export const MAX_EMAILS_PER_RUN = 50;
/** Stop after this many emails in a row with no click. */
export const IGNORED_IN_A_ROW = 3;
export const MAX_RECENT_WORDS = 5;

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** "Maria" from "Maria Silva"; nothing from an email-like or empty name. */
function teacherFirstName(fullName: string | null | undefined): string {
  const first = (fullName ?? "").trim().split(/\s+/)[0] ?? "";
  return /^[\p{L}][\p{L}'’-]{0,39}$/u.test(first) ? first : "";
}

/* ------------------------------------------------------------------ */
/* Switch and eligibility rules (pure)                                 */
/* ------------------------------------------------------------------ */

/** Parses an optional ISO date/timestamp env var; returns fallback if unset/blank, or null if invalid. */
function parseStartDate(raw: string | undefined, fallback: Date): Date | null {
  const trimmed = raw?.trim();
  if (!trimmed) return fallback;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Effective start date for next-class emails (env NEXT_CLASS_EMAILS_START, else default; null if invalid). */
export function nextClassStartDate(env: NodeJS.ProcessEnv = process.env): Date | null {
  return parseStartDate(env.NEXT_CLASS_EMAILS_START, NEXT_CLASS_EMAILS_START);
}

/** Rule 1: the env switch is on and the start date has passed. */
export function nextClassSendingOn(env: NodeJS.ProcessEnv = process.env, now: Date = new Date()): boolean {
  if (env.NEXT_CLASS_EMAILS !== "on") return false;
  const start = nextClassStartDate(env);
  return start !== null && now.getTime() >= start.getTime();
}

/** Effective start date for Day-2 attach-student nudges (ATTACH_STUDENT_EMAILS_START, else nextClassStartDate). */
export function attachStudentStartDate(env: NodeJS.ProcessEnv = process.env): Date | null {
  const trimmed = env.ATTACH_STUDENT_EMAILS_START?.trim();
  if (trimmed) return parseStartDate(trimmed, NEXT_CLASS_EMAILS_START);
  return nextClassStartDate(env);
}

/** Day-2 attach-student reminder switch: off by default; needs ATTACH_STUDENT_EMAILS=on and start date passed. */
export function attachStudentSendingOn(env: NodeJS.ProcessEnv = process.env, now: Date = new Date()): boolean {
  if (env.ATTACH_STUDENT_EMAILS !== "on") return false;
  const start = attachStudentStartDate(env);
  return start !== null && now.getTime() >= start.getTime();
}

export interface LessonMaker {
  isAdmin: boolean | null;
  subscriptionTier: string | null;
  trialExpiresAt: Date | string | null;
}

/** Who can make a custom lesson right now (retired freeCreditsRemaining is not honoured). */
export function canMakeLessonsNow(
  user: LessonMaker,
  now: Date = new Date(),
  freeTrialActive: boolean = isFreeTrialActive(),
): boolean {
  if (user.isAdmin) return true;
  if (user.subscriptionTier === "unlimited") return true;
  if (freeTrialActive) return true;
  if (user.trialExpiresAt && now < new Date(user.trialExpiresAt)) return true;
  return false;
}

/** Rule 6: the last three emails (newest first) were all left unclicked. */
export function ignoredThreeInARow(lastClicked: boolean[]): boolean {
  return lastClicked.length >= IGNORED_IN_A_ROW && lastClicked.slice(0, IGNORED_IN_A_ROW).every((clicked) => !clicked);
}

export interface Candidate {
  teacherId: number;
  teacherEmail: string | null;
  teacherName: string | null;
  isAdmin: boolean | null;
  subscriptionTier: string | null;
  trialExpiresAt: Date | string | null;
  studentId: number;
  studentName: string | null;
  lessonId: number;
  lessonTitle: string;
  lessonCreatedAt: Date;
  /** When this teacher last got a next-class email (any student). */
  lastEmailAt: Date | null;
  /** Whether each of the teacher's last three emails was clicked, newest first. */
  lastClicked: boolean[];
  wordCount: number;
  recentWords: string[];
}

export interface AttachStudentCandidate {
  teacherId: number;
  teacherEmail: string | null;
  teacherName: string | null;
  isAdmin: boolean | null;
  subscriptionTier: string | null;
  trialExpiresAt: Date | string | null;
  lessonId: number;
  lessonTitle: string;
  lessonCreatedAt: Date;
  /** When this teacher last got a reminder email. */
  lastEmailAt: Date | null;
}

/**
 * Applies the teacher-level rules and picks at most one lesson per teacher
 * (the oldest) and at most `limit` in all. Candidates are sorted oldest lesson
 * first here, so the result never depends on the order they arrive in.
 */
export function selectRecipients(
  candidates: Candidate[],
  now: Date = new Date(),
  limit: number = MAX_EMAILS_PER_RUN,
  freeTrialActive: boolean = isFreeTrialActive(),
): Candidate[] {
  const ordered = [...candidates].sort(
    (a, b) => new Date(a.lessonCreatedAt).getTime() - new Date(b.lessonCreatedAt).getTime() || a.lessonId - b.lessonId,
  );
  const chosen: Candidate[] = [];
  const teachers = new Set<number>();
  for (const c of ordered) {
    if (chosen.length >= limit) break;
    if (teachers.has(c.teacherId)) continue;
    if (!c.studentName || !c.studentName.trim()) continue;
    if (!isEmailAddress(c.teacherEmail)) continue;
    const age = now.getTime() - new Date(c.lessonCreatedAt).getTime();
    if (age < MIN_LESSON_AGE_MS || age > MAX_LESSON_AGE_MS) continue;
    if (c.lastEmailAt && now.getTime() - new Date(c.lastEmailAt).getTime() < MIN_GAP_BETWEEN_EMAILS_MS) continue;
    if (ignoredThreeInARow(c.lastClicked)) continue;
    if (!canMakeLessonsNow(c, now, freeTrialActive)) continue;
    teachers.add(c.teacherId);
    chosen.push(c);
  }
  return chosen;
}

/**
 * Selects teachers for the one-off Day-2 attach-student nudge: lessons 2 to 7
 * days old (stopped after a week of silence), at most one per teacher (newest
 * unattached lesson first so it matches the dashboard panel), capped at `limit`.
 */
export function selectAttachStudentRecipients(
  candidates: AttachStudentCandidate[],
  now: Date = new Date(),
  limit: number = MAX_EMAILS_PER_RUN,
  freeTrialActive: boolean = isFreeTrialActive(),
): AttachStudentCandidate[] {
  const ordered = [...candidates].sort(
    (a, b) => new Date(b.lessonCreatedAt).getTime() - new Date(a.lessonCreatedAt).getTime() || b.lessonId - a.lessonId,
  );
  const chosen: AttachStudentCandidate[] = [];
  const teachers = new Set<number>();
  for (const c of ordered) {
    if (chosen.length >= limit) break;
    if (teachers.has(c.teacherId)) continue;
    if (!isEmailAddress(c.teacherEmail)) continue;
    const age = now.getTime() - new Date(c.lessonCreatedAt).getTime();
    if (age < MIN_ATTACH_AGE_MS || age > MAX_ATTACH_AGE_MS) continue;
    if (c.lastEmailAt && now.getTime() - new Date(c.lastEmailAt).getTime() < MIN_GAP_BETWEEN_EMAILS_MS) continue;
    if (!canMakeLessonsNow(c, now, freeTrialActive)) continue;
    teachers.add(c.teacherId);
    chosen.push(c);
  }
  return chosen;
}

/* ------------------------------------------------------------------ */
/* Database                                                            */
/* ------------------------------------------------------------------ */

export interface Queryable {
  query: (text: string, values?: unknown[]) => Promise<{ rows: any[] }>;
}

/** Creates the reminder tables if they are missing. Safe to call every run. */
export async function ensureNextClassTables(db: Queryable): Promise<void> {
  await db.query(`
    CREATE TABLE IF NOT EXISTS next_class_emails (
      id serial PRIMARY KEY,
      teacher_id integer NOT NULL,
      student_id integer NOT NULL,
      lesson_id integer NOT NULL,
      token text NOT NULL UNIQUE,
      sent_at timestamptz NOT NULL DEFAULT now(),
      clicked_at timestamptz,
      failed_at timestamptz
    )
  `);
  await db.query("ALTER TABLE next_class_emails ADD COLUMN IF NOT EXISTS failed_at timestamptz");
  await db.query("CREATE INDEX IF NOT EXISTS next_class_emails_teacher_sent_idx ON next_class_emails (teacher_id, sent_at)");
  // One email per lesson, even if two servers ever ran at once.
  await db.query("CREATE UNIQUE INDEX IF NOT EXISTS next_class_emails_lesson_idx ON next_class_emails (lesson_id)");
  await db.query(`
    CREATE TABLE IF NOT EXISTS attach_student_emails (
      id serial PRIMARY KEY,
      teacher_id integer NOT NULL UNIQUE,
      lesson_id integer NOT NULL,
      token text NOT NULL UNIQUE,
      sent_at timestamptz NOT NULL DEFAULT now(),
      clicked_at timestamptz,
      failed_at timestamptz
    )
  `);
  await db.query("ALTER TABLE attach_student_emails ADD COLUMN IF NOT EXISTS failed_at timestamptz");
  await db.query(`
    CREATE TABLE IF NOT EXISTS next_class_email_optouts (
      teacher_id integer PRIMARY KEY,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);
}

/**
 * Lessons a teacher made for a student — or assigned via student_lessons — 6 to
 * 8 days ago that have no newer teacher lesson for the same student, with the
 * facts the other rules need. Lessons the student made themselves
 * (student_lessons.made_by_student) are ignored, both as the lesson to remind
 * about and as a "newer lesson".
 */
export const CANDIDATE_SQL = `
  WITH teacher_student_lessons AS (
    SELECT DISTINCT ON (lesson_id, student_id)
      lesson_id,
      teacher_id,
      student_id,
      lesson_at
    FROM (
      SELECT
        l.id AS lesson_id,
        l.teacher_id,
        l.student_id,
        l.created_at AS lesson_at
      FROM lessons l
      WHERE l.student_id IS NOT NULL
        AND NOT EXISTS (
          SELECT 1 FROM student_lessons sl
          WHERE sl.lesson_id = l.id AND sl.made_by_student
        )
      UNION ALL
      SELECT
        sl.lesson_id,
        sl.teacher_id,
        sl.student_id,
        COALESCE(sl.assigned_at, l.created_at) AS lesson_at
      FROM student_lessons sl
      JOIN lessons l ON l.id = sl.lesson_id
      WHERE NOT COALESCE(sl.made_by_student, false)
    ) raw_links
    ORDER BY lesson_id, student_id, lesson_at DESC
  )
  SELECT
    tsl.lesson_id,
    l.title AS lesson_title,
    tsl.lesson_at AS lesson_created_at,
    tsl.teacher_id,
    tsl.student_id,
    s.name AS student_name,
    u.email AS teacher_email,
    u.full_name AS teacher_name,
    u.is_admin,
    u.subscription_tier,
    u.trial_expires_at,
    (SELECT max(e.sent_at) FROM next_class_emails e WHERE e.teacher_id = tsl.teacher_id AND e.failed_at IS NULL) AS last_email_at,
    ARRAY(
      SELECT (e.clicked_at IS NOT NULL) FROM next_class_emails e
      WHERE e.teacher_id = tsl.teacher_id AND e.failed_at IS NULL ORDER BY e.sent_at DESC, e.id DESC LIMIT 3
    ) AS last_clicked,
    (SELECT count(DISTINCT lower(v.word)) FROM student_vocabulary v WHERE v.student_id = s.id) AS word_count,
    ARRAY(
      SELECT v.word FROM student_vocabulary v WHERE v.student_id = s.id
      ORDER BY v.learned_at DESC, v.id DESC LIMIT 25
    ) AS recent_words
  FROM teacher_student_lessons tsl
  JOIN lessons l ON l.id = tsl.lesson_id
  JOIN students s ON s.id = tsl.student_id AND s.teacher_id = tsl.teacher_id
  JOIN users u ON u.id = tsl.teacher_id
  WHERE tsl.lesson_at >= $1::timestamptz - interval '8 days'
    AND tsl.lesson_at <= $1::timestamptz - interval '6 days'
    AND btrim(s.name) <> ''
    AND NOT EXISTS (
      SELECT 1 FROM teacher_student_lessons n
      WHERE n.teacher_id = tsl.teacher_id
        AND n.student_id = tsl.student_id
        AND n.lesson_at > tsl.lesson_at
    )
    AND NOT EXISTS (SELECT 1 FROM next_class_emails e WHERE e.lesson_id = tsl.lesson_id)
    AND NOT EXISTS (SELECT 1 FROM next_class_email_optouts o WHERE o.teacher_id = tsl.teacher_id)
  ORDER BY tsl.lesson_at ASC, tsl.lesson_id ASC
  LIMIT 500
`;

/**
 * Teachers who made a non-public lesson without a student 2 to 7 days ago,
 * still have no students, have no newer lesson, have never had this nudge,
 * and have not opted out.
 */
export const ATTACH_STUDENT_CANDIDATE_SQL = `
  SELECT
    l.id AS lesson_id,
    l.title AS lesson_title,
    l.created_at AS lesson_created_at,
    l.teacher_id,
    u.email AS teacher_email,
    u.full_name AS teacher_name,
    u.is_admin,
    u.subscription_tier,
    u.trial_expires_at,
    (SELECT max(e.sent_at) FROM next_class_emails e WHERE e.teacher_id = l.teacher_id AND e.failed_at IS NULL) AS last_email_at
  FROM lessons l
  JOIN users u ON u.id = l.teacher_id
  WHERE l.student_id IS NULL
    AND NOT COALESCE(l.is_public, false)
    AND l.created_at >= $1::timestamptz - interval '7 days'
    AND l.created_at <= $1::timestamptz - interval '2 days'
    AND NOT EXISTS (SELECT 1 FROM student_lessons sl WHERE sl.lesson_id = l.id)
    AND NOT EXISTS (SELECT 1 FROM students s WHERE s.teacher_id = l.teacher_id)
    AND NOT EXISTS (
      SELECT 1 FROM lessons newer
      WHERE newer.teacher_id = l.teacher_id
        AND NOT COALESCE(newer.is_public, false)
        AND newer.created_at > l.created_at
    )
    AND NOT EXISTS (SELECT 1 FROM attach_student_emails a WHERE a.teacher_id = l.teacher_id)
    AND NOT EXISTS (SELECT 1 FROM next_class_email_optouts o WHERE o.teacher_id = l.teacher_id)
  ORDER BY l.created_at DESC, l.id DESC
  LIMIT 500
`;

/** The most recent distinct words, newest first. */
export function recentDistinctWords(words: string[], max: number = MAX_RECENT_WORDS): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of words) {
    const word = (raw ?? "").trim();
    const key = word.toLowerCase();
    if (!word || seen.has(key)) continue;
    seen.add(key);
    out.push(word);
    if (out.length >= max) break;
  }
  return out;
}

function toCandidate(row: any): Candidate {
  return {
    teacherId: Number(row.teacher_id),
    teacherEmail: row.teacher_email ?? null,
    teacherName: row.teacher_name ?? null,
    isAdmin: row.is_admin ?? null,
    subscriptionTier: row.subscription_tier ?? null,
    trialExpiresAt: row.trial_expires_at ?? null,
    studentId: Number(row.student_id),
    studentName: row.student_name ?? null,
    lessonId: Number(row.lesson_id),
    lessonTitle: row.lesson_title ?? "",
    lessonCreatedAt: new Date(row.lesson_created_at),
    lastEmailAt: row.last_email_at ? new Date(row.last_email_at) : null,
    lastClicked: Array.isArray(row.last_clicked) ? row.last_clicked.map(Boolean) : [],
    wordCount: Number(row.word_count ?? 0),
    recentWords: recentDistinctWords(Array.isArray(row.recent_words) ? row.recent_words : []),
  };
}

function toAttachStudentCandidate(row: any): AttachStudentCandidate {
  return {
    teacherId: Number(row.teacher_id),
    teacherEmail: row.teacher_email ?? null,
    teacherName: row.teacher_name ?? null,
    isAdmin: row.is_admin ?? null,
    subscriptionTier: row.subscription_tier ?? null,
    trialExpiresAt: row.trial_expires_at ?? null,
    lessonId: Number(row.lesson_id),
    lessonTitle: row.lesson_title ?? "",
    lessonCreatedAt: new Date(row.lesson_created_at),
    lastEmailAt: row.last_email_at ? new Date(row.last_email_at) : null,
  };
}

/** Everyone who would get a weekly next-class email at `now`, ignoring the on/off switch. */
export async function findRecipients(db: Queryable, now: Date = new Date()): Promise<Candidate[]> {
  await ensureNextClassTables(db);
  const { rows } = await db.query(CANDIDATE_SQL, [now.toISOString()]);
  return selectRecipients(rows.map(toCandidate), now);
}

/** Everyone who would get the Day-2 attach-student nudge at `now`, ignoring the on/off switch. */
export async function findAttachStudentRecipients(
  db: Queryable,
  now: Date = new Date(),
): Promise<AttachStudentCandidate[]> {
  await ensureNextClassTables(db);
  const { rows } = await db.query(ATTACH_STUDENT_CANDIDATE_SQL, [now.toISOString()]);
  return selectAttachStudentRecipients(rows.map(toAttachStudentCandidate), now);
}

/* ------------------------------------------------------------------ */
/* The emails                                                          */
/* ------------------------------------------------------------------ */

export const newToken = () => randomBytes(24).toString("base64url");

export const goUrl = (token: string) => `${siteFacts.url}/api/next-class/go/${token}`;
export const attachStudentGoUrl = (token: string) => `${siteFacts.url}/api/next-class/attach-go/${token}`;
export const stopUrl = (token: string) => `${siteFacts.url}/api/next-class/stop/${token}`;

const EMAIL_SIGN_OFF = `Dave Jackson, British English teacher and tech founder of ${siteFacts.brand}`;

export function buildNextClassEmail(c: Candidate, token: string): MailMessage {
  const student = (c.studentName ?? "").trim();
  const name = teacherFirstName(c.teacherName);
  const hello = name ? `Hi ${name},` : "Hi there,";
  const intro = `Last week you set up "${c.lessonTitle}" for ${student}. If you see ${student} this week, their next lesson takes about 2 minutes.`;
  const vocab =
    c.wordCount > 0
      ? c.wordCount === 1
        ? `${siteFacts.brand} avoids re-teaching the 1 word ${student} already knows, and it can bring it back in the reading where it fits naturally.`
        : `${siteFacts.brand} avoids re-teaching the ${c.wordCount} words ${student} already knows, and it can bring some back in the reading where they fit naturally.`
      : null;
  const recent = c.wordCount > 0 && c.recentWords.length ? `Recent words: ${c.recentWords.join(", ")}.` : null;
  const buttonText = `Make ${student}'s next lesson`;
  const flexible = `Teaching ${student} on a different day? The link works whenever you're ready.`;
  const footerBefore = `You're getting this because you set up a lesson for ${student} on ${siteFacts.brand}. Don't want these reminders? `;
  const go = goUrl(token);
  const stop = stopUrl(token);

  const text = [
    hello,
    "",
    intro,
    ...(vocab ? ["", vocab] : []),
    ...(recent ? [recent] : []),
    "",
    `${buttonText}: ${go}`,
    "",
    flexible,
    "",
    EMAIL_SIGN_OFF,
    "",
    `${footerBefore}Stop them: ${stop}`,
  ].join("\n");

  const p = (value: string) => `<p style="margin:0 0 16px;">${escapeHtml(value)}</p>`;
  const html = `<!DOCTYPE html><html><body style="margin:0;padding:24px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#222222;">
${p(hello)}
${p(intro)}
${vocab ? p(vocab) : ""}${recent ? p(recent) : ""}
<p style="margin:0 0 20px;"><a href="${escapeHtml(go)}" style="display:inline-block;background:#edc437;color:#051d40;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:6px;">${escapeHtml(buttonText)}</a></p>
${p(flexible)}
<p style="margin:0 0 24px;">${escapeHtml(EMAIL_SIGN_OFF)}</p>
<p style="margin:0;font-size:12px;line-height:1.5;color:#888888;">${escapeHtml(footerBefore)}<a href="${escapeHtml(stop)}" style="color:#888888;">Stop them</a></p>
</body></html>`;

  return { to: c.teacherEmail ?? "", subject: `${student}'s next lesson is one click away`, text, html };
}

export function buildAttachStudentEmail(c: AttachStudentCandidate, token: string): MailMessage {
  const name = teacherFirstName(c.teacherName);
  const hello = name ? `Hi ${name},` : "Hi there,";
  const intro = `Recently you made "${c.lessonTitle}" on ${siteFacts.brand}, without a student attached.`;
  const body = `Add the student's name and attach the lesson in one quick step. After class, press "We did this" and ${siteFacts.brand} will remember those words — avoiding re-teaching them and bringing them back in future readings where they fit naturally.`;
  const buttonText = "Add a student to this lesson";
  const oneNudge = `Just trying ${siteFacts.brand} out? No need to do anything — we won't send this nudge again.`;
  const footerBefore = `You're getting this because you made a lesson on ${siteFacts.brand}. Don't want these reminders? `;
  const go = attachStudentGoUrl(token);
  const stop = stopUrl(token);

  const text = [
    hello,
    "",
    intro,
    "",
    body,
    "",
    `${buttonText}: ${go}`,
    "",
    oneNudge,
    "",
    EMAIL_SIGN_OFF,
    "",
    `${footerBefore}Stop them: ${stop}`,
  ].join("\n");

  const p = (value: string) => `<p style="margin:0 0 16px;">${escapeHtml(value)}</p>`;
  const html = `<!DOCTYPE html><html><body style="margin:0;padding:24px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#222222;">
${p(hello)}
${p(intro)}
${p(body)}
<p style="margin:0 0 20px;"><a href="${escapeHtml(go)}" style="display:inline-block;background:#edc437;color:#051d40;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:6px;">${escapeHtml(buttonText)}</a></p>
${p(oneNudge)}
<p style="margin:0 0 24px;">${escapeHtml(EMAIL_SIGN_OFF)}</p>
<p style="margin:0;font-size:12px;line-height:1.5;color:#888888;">${escapeHtml(footerBefore)}<a href="${escapeHtml(stop)}" style="color:#888888;">Stop them</a></p>
</body></html>`;

  return {
    to: c.teacherEmail ?? "",
    subject: "Add a student so their next lesson builds on this one",
    text,
    html,
  };
}

/* ------------------------------------------------------------------ */
/* Sending                                                             */
/* ------------------------------------------------------------------ */

export interface RunResult {
  qualified: number;
  sent: number;
  failed: number;
}

export interface RunDeps {
  db: Queryable;
  send: (message: MailMessage) => Promise<void>;
  now?: () => Date;
  token?: () => string;
}

/**
 * Finds the weekly next-class recipients, records each row BEFORE sending so
 * a DB failure can never trigger hourly resends, and marks failed sends with
 * failed_at so they are not retried. Logs counts only.
 */
export async function runNextClassEmails(deps: RunDeps): Promise<RunResult> {
  const now = (deps.now ?? (() => new Date()))();
  const recipients = await findRecipients(deps.db, now);
  const result: RunResult = { qualified: recipients.length, sent: 0, failed: 0 };
  for (const c of recipients) {
    const token = (deps.token ?? newToken)();
    let claimed = false;
    try {
      const { rows } = await deps.db.query(
        "INSERT INTO next_class_emails (teacher_id, student_id, lesson_id, token) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING RETURNING id",
        [c.teacherId, c.studentId, c.lessonId, token],
      );
      claimed = rows.length > 0;
    } catch {
      result.failed++;
      continue;
    }
    if (!claimed) continue;
    try {
      await deps.send(buildNextClassEmail(c, token));
      result.sent++;
    } catch {
      result.failed++;
      try {
        await deps.db.query("UPDATE next_class_emails SET failed_at = now() WHERE token = $1", [token]);
      } catch {
        // Row is already recorded, so the lesson will not be retried.
      }
    }
  }
  console.log(`[NextClassEmail] qualified ${result.qualified}, sent ${result.sent}, failed ${result.failed}`);
  return result;
}

/**
 * Finds the Day-2 attach-student recipients, records each row BEFORE sending
 * so a DB failure can never trigger hourly resends, and marks failed sends
 * with failed_at so they are not retried. Logs counts only.
 */
export async function runAttachStudentEmails(deps: RunDeps): Promise<RunResult> {
  const now = (deps.now ?? (() => new Date()))();
  const recipients = await findAttachStudentRecipients(deps.db, now);
  const result: RunResult = { qualified: recipients.length, sent: 0, failed: 0 };
  for (const c of recipients) {
    const token = (deps.token ?? newToken)();
    let claimed = false;
    try {
      const { rows } = await deps.db.query(
        "INSERT INTO attach_student_emails (teacher_id, lesson_id, token) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING id",
        [c.teacherId, c.lessonId, token],
      );
      claimed = rows.length > 0;
    } catch {
      result.failed++;
      continue;
    }
    if (!claimed) continue;
    try {
      await deps.send(buildAttachStudentEmail(c, token));
      result.sent++;
    } catch {
      result.failed++;
      try {
        await deps.db.query("UPDATE attach_student_emails SET failed_at = now() WHERE token = $1", [token]);
      } catch {
        // Row is already recorded, so the teacher will not be retried.
      }
    }
  }
  console.log(`[AttachStudentEmail] qualified ${result.qualified}, sent ${result.sent}, failed ${result.failed}`);
  return result;
}

/* ------------------------------------------------------------------ */
/* Scheduler                                                           */
/* ------------------------------------------------------------------ */

const RUN_INTERVAL_MS = 60 * 60 * 1000;
const FIRST_RUN_DELAY_MS = 2 * 60_000;

export const NEXT_CLASS_LOCK_KEY = "planwise:scheduled-next-class-emails";
export const NEXT_CLASS_JOB_NAME = "next-class-emails";
/** Skip if any server completed a run less than 50 minutes ago. */
export const NEXT_CLASS_MIN_GAP_MS = 50 * 60 * 1000;

type LockClient = {
  query: (text: string, values?: unknown[]) => Promise<{ rows: any[] }>;
  release: (destroy?: boolean | Error) => void;
};

export interface ScheduledDeps {
  pool: { connect: () => Promise<LockClient> };
  send: (message: MailMessage) => Promise<void>;
  minGapMs: number;
  now?: () => Date;
  env?: NodeJS.ProcessEnv;
  hasMailConfig?: () => boolean;
}

const defaultDeps = (): ScheduledDeps => ({
  pool: pool as unknown as ScheduledDeps["pool"],
  send: (message) => sendMail(message),
  minGapMs: NEXT_CLASS_MIN_GAP_MS,
});

/** One scheduled run on at most one server. Returns null when skipped. */
export async function runScheduledNextClassEmails(deps: ScheduledDeps = defaultDeps()): Promise<RunResult | null> {
  const now = deps.now ?? (() => new Date());
  const env = deps.env ?? process.env;
  const at = now();
  const nextClassOn = nextClassSendingOn(env, at);
  const attachStudentOn = attachStudentSendingOn(env, at);
  if (!nextClassOn && !attachStudentOn) return null;
  if (!(deps.hasMailConfig ?? (() => !!mailConfig()))()) return null;

  const client = await deps.pool.connect();
  let locked = false;
  let releaseError: Error | undefined;
  try {
    const { rows } = await client.query("SELECT pg_try_advisory_lock(hashtext($1)) AS locked", [NEXT_CLASS_LOCK_KEY]);
    locked = rows[0]?.locked === true;
    if (!locked) return null;

    await client.query(`
      CREATE TABLE IF NOT EXISTS scheduled_job_runs (
        name text PRIMARY KEY,
        last_completed_at timestamptz NOT NULL
      )
    `);
    const last = await client.query(
      "SELECT EXTRACT(EPOCH FROM (now() - last_completed_at)) * 1000 AS elapsed_ms FROM scheduled_job_runs WHERE name = $1",
      [NEXT_CLASS_JOB_NAME],
    );
    const elapsedMs = last.rows[0] ? Number(last.rows[0].elapsed_ms) : null;
    if (elapsedMs !== null && elapsedMs < deps.minGapMs) return null;

    const total: RunResult = { qualified: 0, sent: 0, failed: 0 };
    if (nextClassOn) {
      const r = await runNextClassEmails({ db: client, send: deps.send, now });
      total.qualified += r.qualified;
      total.sent += r.sent;
      total.failed += r.failed;
    }
    if (attachStudentOn) {
      const r = await runAttachStudentEmails({ db: client, send: deps.send, now });
      total.qualified += r.qualified;
      total.sent += r.sent;
      total.failed += r.failed;
    }
    await client.query(
      `INSERT INTO scheduled_job_runs (name, last_completed_at) VALUES ($1, now())
       ON CONFLICT (name) DO UPDATE SET last_completed_at = EXCLUDED.last_completed_at`,
      [NEXT_CLASS_JOB_NAME],
    );
    return total;
  } finally {
    if (locked) {
      try {
        await client.query("SELECT pg_advisory_unlock(hashtext($1))", [NEXT_CLASS_LOCK_KEY]);
      } catch (error) {
        releaseError = error instanceof Error ? error : new Error(String(error));
      }
    }
    client.release(releaseError);
  }
}

/** Starts one server's timers: first run shortly after start-up, then every hour. Returns a stop function. */
export function startScheduledNextClassEmails(deps: ScheduledDeps = defaultDeps()): () => void {
  const run = () =>
    runScheduledNextClassEmails(deps).catch((error) =>
      console.error("[NextClassEmail] Run failed:", error instanceof Error ? error.message : "unknown error"),
    );
  const first = setTimeout(run, FIRST_RUN_DELAY_MS);
  const repeat = setInterval(run, RUN_INTERVAL_MS);
  first.unref();
  repeat.unref();
  return () => {
    clearTimeout(first);
    clearInterval(repeat);
  };
}

/** Production only. Does nothing until a reminder flag is on and the start date has passed. */
export function scheduleNextClassEmails(): void {
  if (process.env.NODE_ENV !== "production") return;
  startScheduledNextClassEmails();
}

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

const STOPPED_MESSAGE = "Done. You won't get these reminders again.";
const ERROR_MESSAGE = "Something went wrong. Please try the link again in a minute.";

const messagePage = (message: string) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${siteFacts.brand}</title></head><body style="margin:0;padding:48px 24px;font-family:Arial,Helvetica,sans-serif;font-size:18px;line-height:1.6;color:#222222;text-align:center;">
<p>${escapeHtml(message)}</p>
<p><a href="${siteFacts.url}" style="color:#0b5cad;">${siteFacts.url}</a></p>
</body></html>`;

const TOKEN_SHAPE = /^[A-Za-z0-9_-]{16,64}$/;

/** The page the stop link opens: one button that switches the reminders off. */
export const stopConfirmPage = (action: string) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${siteFacts.brand}</title></head><body style="margin:0;padding:48px 24px;font-family:Arial,Helvetica,sans-serif;font-size:18px;line-height:1.6;color:#222222;text-align:center;">
<p>Stop reminder emails from ${escapeHtml(siteFacts.brand)}?</p>
<form method="post" action="${escapeHtml(action)}"><button type="submit" style="font-size:18px;padding:12px 22px;border-radius:6px;border:0;background:#edc437;color:#051d40;font-weight:bold;cursor:pointer;">Stop these reminders</button></form>
<p style="font-size:15px;"><a href="${siteFacts.url}" style="color:#0b5cad;">Back to ${escapeHtml(siteFacts.brand)}</a></p>
</body></html>`;

export interface RouteDeps {
  db: Queryable;
  getUser: (id: number) => Promise<{ isAdmin: boolean | null } | undefined>;
  now?: () => Date;
}

export function registerNextClassEmailRoutes(app: Express, deps: RouteDeps): void {
  const now = () => (deps.now ?? (() => new Date()))();

  app.get("/api/next-class/go/:token", async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    const token = String(req.params.token ?? "");
    try {
      if (TOKEN_SHAPE.test(token)) {
        const { rows } = await deps.db.query(
          "UPDATE next_class_emails SET clicked_at = COALESCE(clicked_at, now()) WHERE token = $1 RETURNING student_id",
          [token],
        );
        const studentId = Number(rows[0]?.student_id);
        if (Number.isInteger(studentId) && studentId > 0) {
          return res.redirect(
            302,
            `/generate?studentId=${studentId}&utm_source=planwise&utm_medium=email&utm_campaign=next-class`,
          );
        }
      }
    } catch (error) {
      console.error("[NextClassEmail] Click not recorded:", error instanceof Error ? error.message : "unknown error");
    }
    return res.redirect(302, "/generate");
  });

  app.get("/api/next-class/attach-go/:token", async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    const token = String(req.params.token ?? "");
    try {
      if (TOKEN_SHAPE.test(token)) {
        const { rows } = await deps.db.query(
          "UPDATE attach_student_emails SET clicked_at = COALESCE(clicked_at, now()) WHERE token = $1 RETURNING lesson_id",
          [token],
        );
        const lessonId = Number(rows[0]?.lesson_id);
        if (Number.isInteger(lessonId) && lessonId > 0) {
          return res.redirect(
            302,
            "/dashboard?utm_source=planwise&utm_medium=email&utm_campaign=attach-student#add-next-student",
          );
        }
      }
    } catch (error) {
      console.error("[AttachStudentEmail] Click not recorded:", error instanceof Error ? error.message : "unknown error");
    }
    return res.redirect(302, "/dashboard#add-next-student");
  });

  // Opening the link only shows a button: mail apps and link scanners open
  // links on their own, and that must not switch a teacher's reminders off.
  app.get("/api/next-class/stop/:token", (req, res) => {
    res.set("Cache-Control", "private, no-store");
    res.set("X-Robots-Tag", "noindex");
    const token = String(req.params.token ?? "");
    const action = TOKEN_SHAPE.test(token) ? `/api/next-class/stop/${token}` : "/api/next-class/stop/invalid-link-0000";
    return res.status(200).type("html").send(stopConfirmPage(action));
  });

  app.post("/api/next-class/stop/:token", async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    res.set("X-Robots-Tag", "noindex");
    const token = String(req.params.token ?? "");
    try {
      if (TOKEN_SHAPE.test(token)) {
        const { rows } = await deps.db.query("SELECT teacher_id FROM next_class_emails WHERE token = $1", [token]);
        let teacherId = Number(rows[0]?.teacher_id);
        if (!Number.isInteger(teacherId) || teacherId <= 0) {
          const attachRows = await deps.db.query("SELECT teacher_id FROM attach_student_emails WHERE token = $1", [
            token,
          ]);
          teacherId = Number(attachRows.rows[0]?.teacher_id);
        }
        if (Number.isInteger(teacherId) && teacherId > 0) {
          await deps.db.query(
            "INSERT INTO next_class_email_optouts (teacher_id) VALUES ($1) ON CONFLICT (teacher_id) DO NOTHING",
            [teacherId],
          );
        }
      }
      return res.status(200).type("html").send(messagePage(STOPPED_MESSAGE));
    } catch (error) {
      console.error("[NextClassEmail] Opt-out failed:", error instanceof Error ? error.message : "unknown error");
      return res.status(500).type("html").send(messagePage(ERROR_MESSAGE));
    }
  });

  app.get("/api/admin/next-class-emails/preview", async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    res.vary("Cookie");
    if (!req.isAuthenticated() || !req.user) return res.status(401).json({ message: "Authentication required" });
    try {
      const user = await deps.getUser(req.user.id);
      if (!user?.isAdmin) return res.status(403).json({ message: "Unauthorized. Admin privileges required." });
      const at = now();
      const recipients = await findRecipients(deps.db, at);
      const attachRecipients = await findAttachStudentRecipients(deps.db, at);
      const start = nextClassStartDate(process.env);
      const attachStart = attachStudentStartDate(process.env);
      return res.json({
        sendingOn: nextClassSendingOn(process.env, at),
        startsAt: start ? start.toISOString() : null,
        count: recipients.length,
        recipients: recipients.map((c) => ({
          teacherId: c.teacherId,
          studentFirstName: (c.studentName ?? "").trim().split(/\s+/)[0] ?? "",
          lessonId: c.lessonId,
          lessonDate: new Date(c.lessonCreatedAt).toISOString(),
        })),
        attachStudent: {
          sendingOn: attachStudentSendingOn(process.env, at),
          startsAt: attachStart ? attachStart.toISOString() : null,
          count: attachRecipients.length,
          recipients: attachRecipients.map((c) => ({
            teacherId: c.teacherId,
            lessonId: c.lessonId,
            lessonDate: new Date(c.lessonCreatedAt).toISOString(),
          })),
        },
      });
    } catch {
      return res.status(503).json({ message: "Preview unavailable. Try again shortly." });
    }
  });
}
