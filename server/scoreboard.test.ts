import { beforeEach, describe, expect, it, vi } from "vitest";

const execute = vi.fn();
vi.mock("./db", () => ({ db: { execute: (...args: unknown[]) => execute(...args) } }));

import {
  getScoreboard,
  groupSignupSources,
  landingFamily,
  scoreboardTokenMatches,
  signupSourceLabel,
} from "./scoreboard";
import { sanitizeSignupSource, SIGNUP_SOURCE_MAX } from "@shared/signup-source";

function sqlText(call: unknown[]): string {
  const query = call[0] as { queryChunks?: Array<unknown> };
  return (query.queryChunks ?? [])
    // Parameter values (null, numbers, dates) are not SQL text; skip them.
    .map((chunk) =>
      typeof chunk === "string"
        ? chunk
        : chunk && typeof chunk === "object" && Array.isArray((chunk as { value?: unknown }).value)
          ? ((chunk as { value: string[] }).value).join("")
          : "")
    .join("");
}

describe("scoreboard token", () => {
  it("accepts the right bearer token", () => {
    expect(scoreboardTokenMatches("Bearer s3cret-token", "s3cret-token")).toBe(true);
  });

  it("rejects wrong, missing and malformed tokens", () => {
    expect(scoreboardTokenMatches("Bearer wrong-token!", "s3cret-token")).toBe(false);
    expect(scoreboardTokenMatches("Bearer short", "s3cret-token")).toBe(false);
    expect(scoreboardTokenMatches("s3cret-token", "s3cret-token")).toBe(false);
    expect(scoreboardTokenMatches(undefined, "s3cret-token")).toBe(false);
  });

  it("is off when SCOREBOARD_TOKEN is not set", () => {
    expect(scoreboardTokenMatches("Bearer ", undefined)).toBe(false);
    expect(scoreboardTokenMatches("Bearer anything", undefined)).toBe(false);
    expect(scoreboardTokenMatches("Bearer anything", "")).toBe(false);
  });
});

describe("sign-up source labels", () => {
  it("prefers the campaign, then the referrer host, then the landing page family, then direct", () => {
    expect(signupSourceLabel({ campaign: "winback", referrer: "https://google.com/", landing: "/compare" })).toBe("winback");
    expect(signupSourceLabel({ referrer: "https://www.facebook.com/groups/x", landing: "/" })).toBe("facebook.com");
    expect(signupSourceLabel({ referrer: "https://planwiseesl.com/", landing: "/esl-lessons/business" })).toBe("/esl-lessons");
    expect(signupSourceLabel({ landing: "/" })).toBe("/");
    expect(signupSourceLabel({})).toBe("direct");
  });

  it("makes landing families from the first path segment", () => {
    expect(landingFamily("/compare/preply?x=1")).toBe("/compare");
    expect(landingFamily("/")).toBe("/");
    expect(landingFamily("")).toBeNull();
  });

  it("adds up rows that share a label, biggest first", () => {
    const grouped = groupSignupSources([
      { campaign: null, referrer: "https://google.com/", landing: "/", signups: 2 },
      { campaign: null, referrer: "https://www.google.com/search", landing: "/compare", signups: "3" },
      { campaign: "winback", referrer: null, landing: null, signups: 1 },
      { campaign: null, referrer: null, landing: null, signups: 4 },
    ]);
    expect(grouped).toEqual([
      { source: "google.com", signups: 5 },
      { source: "direct", signups: 4 },
      { source: "winback", signups: 1 },
    ]);
  });
});

describe("sign-up source from the browser", () => {
  it("keeps only strings, trims them and cuts them to 200 characters", () => {
    const source = sanitizeSignupSource({
      utm_source: "  newsletter\n",
      utm_medium: 42,
      utm_campaign: "x".repeat(500),
      referrer: "https://example.com/",
      landing: "/esl-lessons",
    });
    expect(source.utmSource).toBe("newsletter");
    expect(source.utmMedium).toBeNull();
    expect(source.utmCampaign).toHaveLength(SIGNUP_SOURCE_MAX);
    expect(source.landingPath).toBe("/esl-lessons");
  });

  it("copes with a missing or odd value", () => {
    expect(Object.values(sanitizeSignupSource(undefined)).every((v) => v === null)).toBe(true);
    expect(Object.values(sanitizeSignupSource("text")).every((v) => v === null)).toBe(true);
  });
});

describe("scoreboard queries", () => {
  beforeEach(() => {
    execute.mockReset();
    vi.resetModules();
  });

  it("works before the optional tables exist, reads only counts, and leaves out admins", async () => {
    execute.mockImplementation(async (query: unknown) => {
      const text = sqlText([query]);
      if (/to_regclass/.test(text)) return { rows: [{ present: false }] };
      if (/signups_7d/.test(text)) return { rows: [{ signups_7d: 4, signups_all: 20, fast_7d: 1, fast_all: 5 }] };
      if (/weekly_teaching/.test(text)) {
        return { rows: [{ weekly_teaching: 3, taught_3_weeks: 1, second_students: 6, second_teachers: 4, second_new: 2, third_students: 2, third_teachers: 2, third_new: 1, pages: 5, lessons_7d: 30 }] };
      }
      if (/AS paying/.test(text)) return { rows: [{ paying: 3 }] };
      if (/signup_utm_campaign/.test(text)) return { rows: [{ campaign: null, referrer: null, landing: "/compare", signups: 2 }] };
      return { rows: [] };
    });
    const board = await getScoreboard();
    expect(board.signups.namedStudentLessonWithin24h.last7Days.percent).toBe(25);
    expect(board.signups.bySourceLast7Days).toEqual([{ source: "/compare", signups: 2 }]);
    expect(board.teaching.weeklyTeachingTeachers).toBe(3);
    expect(board.teaching.thirdLessonSameStudent.studentsNewThisWeek).toBe(1);
    expect(board.paying).toEqual({ payingTeachers: 3, newSubscriptionsLast7Days: null });
    expect(board.classEvents.available).toBe(false);
    expect(board.teacherFeedback.available).toBe(false);
    expect(board.cancelReasons.available).toBe(false);
    expect(board.knownWordChecks.available).toBe(false);
    expect(board.generation.failedJobsLast24h).toBeNull();

    const statements = execute.mock.calls.map(sqlText);
    const userQueries = statements.filter((s) => /FROM users|users WHERE/.test(s));
    expect(userQueries.length).toBeGreaterThan(0);
    expect(userQueries.every((s) => /NOT COALESCE\(is_admin, false\)/.test(s))).toBe(true);
    expect(statements.some((s) => /\b(email|full_name|password)\b/.test(s))).toBe(false);
    expect(statements.some((s) => /FROM class_events/.test(s))).toBe(false);
    expect(statements.some((s) => /FROM stripe\.subscriptions/.test(s))).toBe(false);

    const signupsSql = statements.find((s) => /signups_7d/.test(s))!;
    expect(signupsSql).toContain("FROM student_lessons sl");
    const teachingSql = statements.find((s) => /weekly_teaching/.test(s))!;
    expect(teachingSql).toContain("student_lesson_pairs");
    expect(teachingSql).toContain("FROM student_lessons sl");
    expect(teachingSql).toContain("GROUP BY teacher_id, student_id, lesson_id");
  });

  it("reads the optional tables once they exist", async () => {
    execute.mockImplementation(async (query: unknown) => {
      const text = sqlText([query]);
      if (/to_regclass/.test(text)) return { rows: [{ present: true }] };
      if (/FROM stripe\.subscriptions/.test(text)) return { rows: [{ n: 2 }] };
      if (/FROM class_events/.test(text)) return { rows: [{ opened: 7, last_stage: 4 }] };
      if (/FROM teacher_feedback/.test(text)) return { rows: [{ kind: "nps", choice: "yes", count: 2 }] };
      if (/FROM cancel_reasons/.test(text)) return { rows: [{ reason: "too_expensive", count: 1 }] };
      if (/FROM lesson_generation_jobs/.test(text)) return { rows: [{ failed: 2 }] };
      if (/FROM known_word_checks/.test(text)) return { rows: [{ checks: 9, still_leaked: 1 }] };
      return { rows: [{}] };
    });
    const board = await getScoreboard();
    expect(board.paying.newSubscriptionsLast7Days).toBe(2);
    expect(board.classEvents).toEqual({ available: true, lessonsOpened7d: 7, lessonsReachedLastStage7d: 4 });
    expect(board.teacherFeedback.last7DaysByKind).toEqual([{ kind: "nps", choice: "yes", count: 2 }]);
    expect(board.cancelReasons.last7DaysByReason).toEqual([{ reason: "too_expensive", count: 1 }]);
    expect(board.generation.failedJobsLast24h).toBe(2);
    expect(board.knownWordChecks).toEqual({ available: true, checksLast7Days: 9, stillLeakedLast7Days: 1 });
  });
});
