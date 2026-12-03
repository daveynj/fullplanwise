import { timingSafeEqual } from "crypto";
import { sql } from "drizzle-orm";
import { db } from "./db";
import { ensureUserSignupDate } from "./user-signup-date-schema";
import { ensureSignupSourceColumns } from "./signup-source-schema";

/**
 * The team scoreboard: counts only, no names, emails or other personal data.
 * Read by the admin dashboard and, with a bearer token, by the analytics job.
 */

// ---- Token check (pure, tested) ----

/** True when `header` is `Bearer <token>` and the token equals `expected`, compared in constant time. */
export function scoreboardTokenMatches(header: unknown, expected: string | undefined): boolean {
  if (!expected || typeof header !== "string") return false;
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header);
  if (!match) return false;
  const supplied = Buffer.from(match[1]);
  const wanted = Buffer.from(expected);
  // timingSafeEqual needs equal lengths; spend similar time when they differ.
  if (supplied.length !== wanted.length) {
    timingSafeEqual(wanted, wanted);
    return false;
  }
  return timingSafeEqual(supplied, wanted);
}

// ---- Sign-up source (pure, tested) ----

const OWN_HOSTS = ["planwiseesl.com"];

function referrerHost(referrer: string | null | undefined): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    if (!host || OWN_HOSTS.includes(host)) return null;
    return host;
  } catch {
    return null;
  }
}

/** First path segment as a family: "/esl-lessons/foo" becomes "/esl-lessons", "/" stays "/". */
export function landingFamily(path: string | null | undefined): string | null {
  if (!path) return null;
  const first = path.split(/[?#]/)[0].split("/").filter(Boolean)[0];
  return first ? `/${first.toLowerCase()}` : "/";
}

/** utm_campaign, else the referrer's host, else the landing page family, else "direct". */
export function signupSourceLabel(row: {
  campaign?: string | null;
  referrer?: string | null;
  landing?: string | null;
}): string {
  const campaign = row.campaign?.trim();
  if (campaign) return campaign;
  const host = referrerHost(row.referrer);
  if (host) return host;
  return landingFamily(row.landing) ?? "direct";
}

export interface SourceCount {
  source: string;
  signups: number;
}

/** Groups raw (campaign, referrer, landing) counts into labelled sources, biggest first. */
export function groupSignupSources(
  rows: Array<{ campaign: string | null; referrer: string | null; landing: string | null; signups: number | string }>,
): SourceCount[] {
  const totals = new Map<string, number>();
  for (const row of rows) {
    const label = signupSourceLabel(row);
    totals.set(label, (totals.get(label) ?? 0) + Number(row.signups));
  }
  return Array.from(totals, ([source, signups]) => ({ source, signups })).sort(
    (a, b) => b.signups - a.signups || a.source.localeCompare(b.source),
  );
}

// ---- Report ----

interface FastShare {
  signups: number;
  madeLesson: number;
  percent: number;
}

interface NthLesson {
  studentsAllTime: number;
  teachersAllTime: number;
  studentsNewThisWeek: number;
}

export interface Scoreboard {
  generatedAt: string;
  signups: {
    last7Days: number;
    allTime: number;
    /** Accounts made before source tracking have no source; they show under their landing page or "direct". */
    bySourceLast7Days: SourceCount[];
    bySourceAllTime: SourceCount[];
    /** Share of sign-ups who made a lesson for a named student within 24 hours. */
    namedStudentLessonWithin24h: { last7Days: FastShare; allTime: FastShare };
  };
  teaching: {
    weeklyTeachingTeachers: number;
    teachersTaught3PlusWeeks: number;
    secondLessonSameStudent: NthLesson;
    thirdLessonSameStudent: NthLesson;
    studentPagesEnabled: number;
    lessonsMadeLast7Days: number;
  };
  paying: {
    payingTeachers: number;
    /** New unlimited subscriptions created in the last 7 days (from stripe.subscriptions when synced). */
    newSubscriptionsLast7Days: number | null;
  };
  generation: { failedJobsLast24h: number | null };
  classEvents: { available: boolean; lessonsOpened7d?: number; lessonsReachedLastStage7d?: number };
  teacherFeedback: { available: boolean; last7DaysByKind?: Array<{ kind: string; choice: string | null; count: number }> };
  cancelReasons: { available: boolean; last7DaysByReason?: Array<{ reason: string; count: number }> };
  /** Lessons for a student checked for words they already know (server/known-word-checks.ts), and how many still taught one. */
  knownWordChecks: { available: boolean; checksLast7Days?: number; stillLeakedLast7Days?: number };
}

type Row = Record<string, unknown>;

const num = (v: unknown) => Number(v ?? 0);
const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

async function tableExists(name: string): Promise<boolean> {
  const r = await db.execute(sql`SELECT to_regclass(${name}) IS NOT NULL AS present`);
  return Boolean((r.rows[0] as { present?: boolean } | undefined)?.present);
}

/** Runs an optional query; a missing table or a failure leaves the section marked unavailable. */
async function optional<T>(table: string, read: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return (await tableExists(table)) ? await read() : fallback;
  } catch (error) {
    console.error(`[Scoreboard] ${table}:`, error);
    return fallback;
  }
}

async function sourceCounts(sinceDays: number | null): Promise<SourceCount[]> {
  const r = await db.execute(sql`
    SELECT signup_utm_campaign AS campaign, signup_referrer AS referrer, signup_landing_path AS landing, count(*)::int AS signups
    FROM users
    WHERE NOT COALESCE(is_admin, false) AND created_at IS NOT NULL
      AND (${sinceDays}::int IS NULL OR created_at >= now() - make_interval(days => ${sinceDays}::int))
    GROUP BY 1, 2, 3
  `);
  return groupSignupSources(r.rows as Parameters<typeof groupSignupSources>[0]);
}

export async function getScoreboard(): Promise<Scoreboard> {
  await ensureUserSignupDate();
  await ensureSignupSourceColumns();

  const signups = (
    await db.execute(sql`
      WITH u AS (
        SELECT id, created_at FROM users WHERE NOT COALESCE(is_admin, false) AND created_at IS NOT NULL
      ),
      made AS (
        SELECT u.id, u.created_at,
          (
            EXISTS (
              SELECT 1 FROM lessons l
              WHERE l.teacher_id = u.id AND l.student_id IS NOT NULL
                AND l.created_at <= u.created_at + interval '24 hours'
            )
            OR EXISTS (
              SELECT 1 FROM student_lessons sl
              WHERE sl.teacher_id = u.id
                AND NOT COALESCE(sl.made_by_student, false)
                AND sl.assigned_at <= u.created_at + interval '24 hours'
            )
          ) AS fast
        FROM u
      )
      SELECT
        count(*) FILTER (WHERE created_at >= now() - interval '7 days')::int AS signups_7d,
        count(*)::int AS signups_all,
        count(*) FILTER (WHERE fast AND created_at >= now() - interval '7 days')::int AS fast_7d,
        count(*) FILTER (WHERE fast)::int AS fast_all
      FROM made
    `)
  ).rows[0] as Row;

  const teaching = (
    await db.execute(sql`
      WITH t AS (SELECT id FROM users WHERE NOT COALESCE(is_admin, false)),
      done AS (
        SELECT x.teacher_id, x.completed_at
        FROM student_lessons x JOIN t ON t.id = x.teacher_id
        WHERE x.completed_at IS NOT NULL AND NOT COALESCE(x.made_by_student, false)
      ),
      student_lesson_pairs AS (
        SELECT teacher_id, student_id, lesson_id, min(event_at) AS created_at
        FROM (
          SELECT l.teacher_id, l.student_id, l.id AS lesson_id, l.created_at AS event_at
          FROM lessons l JOIN t ON t.id = l.teacher_id
          WHERE l.student_id IS NOT NULL
          UNION ALL
          SELECT sl.teacher_id, sl.student_id, sl.lesson_id, sl.assigned_at AS event_at
          FROM student_lessons sl JOIN t ON t.id = sl.teacher_id
          WHERE NOT COALESCE(sl.made_by_student, false)
        ) all_pairs
        GROUP BY teacher_id, student_id, lesson_id
      ),
      nth AS (
        SELECT p.teacher_id, p.student_id, p.created_at,
          row_number() OVER (PARTITION BY p.teacher_id, p.student_id ORDER BY p.created_at, p.lesson_id) AS n
        FROM student_lesson_pairs p
      )
      SELECT
        (SELECT count(DISTINCT teacher_id) FROM done WHERE completed_at >= now() - interval '7 days')::int AS weekly_teaching,
        (SELECT count(*) FROM (
           SELECT teacher_id FROM done GROUP BY teacher_id
           HAVING count(DISTINCT date_trunc('week', completed_at)) >= 3
         ) w)::int AS taught_3_weeks,
        (SELECT count(*) FROM nth WHERE n = 2)::int AS second_students,
        (SELECT count(DISTINCT teacher_id) FROM nth WHERE n = 2)::int AS second_teachers,
        (SELECT count(*) FROM nth WHERE n = 2 AND created_at >= now() - interval '7 days')::int AS second_new,
        (SELECT count(*) FROM nth WHERE n = 3)::int AS third_students,
        (SELECT count(DISTINCT teacher_id) FROM nth WHERE n = 3)::int AS third_teachers,
        (SELECT count(*) FROM nth WHERE n = 3 AND created_at >= now() - interval '7 days')::int AS third_new,
        (SELECT count(*) FROM students s JOIN t ON t.id = s.teacher_id WHERE s.page_enabled)::int AS pages,
        (SELECT count(*) FROM lessons l JOIN t ON t.id = l.teacher_id WHERE l.created_at >= now() - interval '7 days')::int AS lessons_7d
    `)
  ).rows[0] as Row;

  const paying = (
    await db.execute(sql`
      SELECT count(*)::int AS paying FROM users
      WHERE NOT COALESCE(is_admin, false) AND subscription_tier = 'unlimited'
    `)
  ).rows[0] as Row;

  const newSubscriptionsLast7Days = await optional<number | null>(
    "stripe.subscriptions",
    async () =>
      num(
        (
          (
            await db.execute(sql`
              SELECT count(DISTINCT u.id)::int AS n
              FROM stripe.subscriptions s
              JOIN users u ON u.stripe_subscription_id = s.id
              WHERE NOT COALESCE(u.is_admin, false)
                AND u.subscription_tier = 'unlimited'
                AND s.created IS NOT NULL
                AND to_timestamp(s.created) >= now() - interval '7 days'
            `)
          ).rows[0] as Row
        ).n,
      ),
    null,
  );

  const failedJobs = await optional<number | null>(
    "lesson_generation_jobs",
    async () =>
      num(
        (
          (
            await db.execute(sql`
              SELECT count(*)::int AS failed FROM lesson_generation_jobs
              WHERE status = 'error' AND created_at >= now() - interval '24 hours'
            `)
          ).rows[0] as Row
        ).failed,
      ),
    null,
  );

  // Tables another change adds: read them only once they exist.
  const classEvents = await optional<Scoreboard["classEvents"]>(
    "class_events",
    async () => {
      const r = (
        await db.execute(sql`
          SELECT
            count(DISTINCT lesson_id) FILTER (WHERE event = 'opened' AND first_at >= now() - interval '7 days')::int AS opened,
            count(DISTINCT lesson_id) FILTER (WHERE event = 'last_stage' AND first_at >= now() - interval '7 days')::int AS last_stage
          FROM class_events
        `)
      ).rows[0] as Row;
      return { available: true, lessonsOpened7d: num(r.opened), lessonsReachedLastStage7d: num(r.last_stage) };
    },
    { available: false },
  );

  const teacherFeedback = await optional<Scoreboard["teacherFeedback"]>(
    "teacher_feedback",
    async () => {
      const r = await db.execute(sql`
        SELECT kind, choice, count(*)::int AS count FROM teacher_feedback
        WHERE created_at >= now() - interval '7 days'
        GROUP BY kind, choice ORDER BY count DESC
      `);
      return {
        available: true,
        last7DaysByKind: (r.rows as Row[]).map((x) => ({
          kind: String(x.kind),
          choice: (x.choice as string | null) ?? null,
          count: num(x.count),
        })),
      };
    },
    { available: false },
  );

  const cancelReasons = await optional<Scoreboard["cancelReasons"]>(
    "cancel_reasons",
    async () => {
      const r = await db.execute(sql`
        SELECT reason, count(*)::int AS count FROM cancel_reasons
        WHERE created_at >= now() - interval '7 days'
        GROUP BY reason ORDER BY count DESC
      `);
      return {
        available: true,
        last7DaysByReason: (r.rows as Row[]).map((x) => ({ reason: String(x.reason), count: num(x.count) })),
      };
    },
    { available: false },
  );

  const knownWordChecks = await optional<Scoreboard["knownWordChecks"]>(
    "known_word_checks",
    async () => {
      const r = (
        await db.execute(sql`
          SELECT
            count(*)::int AS checks,
            count(*) FILTER (WHERE leaks_final > 0)::int AS still_leaked
          FROM known_word_checks
          WHERE checked_at >= now() - interval '7 days'
        `)
      ).rows[0] as Row;
      return { available: true, checksLast7Days: num(r.checks), stillLeakedLast7Days: num(r.still_leaked) };
    },
    { available: false },
  );

  const s7 = num(signups.signups_7d);
  const sAll = num(signups.signups_all);
  return {
    generatedAt: new Date().toISOString(),
    signups: {
      last7Days: s7,
      allTime: sAll,
      bySourceLast7Days: await sourceCounts(7),
      bySourceAllTime: await sourceCounts(null),
      namedStudentLessonWithin24h: {
        last7Days: { signups: s7, madeLesson: num(signups.fast_7d), percent: pct(num(signups.fast_7d), s7) },
        allTime: { signups: sAll, madeLesson: num(signups.fast_all), percent: pct(num(signups.fast_all), sAll) },
      },
    },
    teaching: {
      weeklyTeachingTeachers: num(teaching.weekly_teaching),
      teachersTaught3PlusWeeks: num(teaching.taught_3_weeks),
      secondLessonSameStudent: {
        studentsAllTime: num(teaching.second_students),
        teachersAllTime: num(teaching.second_teachers),
        studentsNewThisWeek: num(teaching.second_new),
      },
      thirdLessonSameStudent: {
        studentsAllTime: num(teaching.third_students),
        teachersAllTime: num(teaching.third_teachers),
        studentsNewThisWeek: num(teaching.third_new),
      },
      studentPagesEnabled: num(teaching.pages),
      lessonsMadeLast7Days: num(teaching.lessons_7d),
    },
    paying: { payingTeachers: num(paying.paying), newSubscriptionsLast7Days },
    generation: { failedJobsLast24h: failedJobs },
    classEvents,
    teacherFeedback,
    cancelReasons,
    knownWordChecks,
  };
}
