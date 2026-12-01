// @vitest-environment node
import { afterEach, describe, expect, it, vi, beforeEach } from "vitest";
afterEach(() => vi.restoreAllMocks());

vi.mock("./db", () => ({ pool: { connect: vi.fn(), query: vi.fn() } }));
vi.mock("./features", () => ({ isFreeTrialActive: () => false }));

import {
  CANDIDATE_SQL,
  MAX_EMAILS_PER_RUN,
  NEXT_CLASS_EMAILS_START,
  NEXT_CLASS_JOB_NAME,
  NEXT_CLASS_LOCK_KEY,
  buildNextClassEmail,
  canMakeLessonsNow,
  ignoredThreeInARow,
  nextClassSendingOn,
  recentDistinctWords,
  registerNextClassEmailRoutes,
  runNextClassEmails,
  runScheduledNextClassEmails,
  selectRecipients,
  type Candidate,
} from "./next-class-email";

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date("2026-12-20T10:00:00Z");
const daysAgo = (n: number) => new Date(NOW.getTime() - n * DAY);

function candidate(over: Partial<Candidate> = {}): Candidate {
  return {
    teacherId: 1,
    teacherEmail: "teacher@example.com",
    teacherName: "Maria Silva",
    isAdmin: false,
    subscriptionTier: "unlimited",
    trialExpiresAt: null,
    freeCreditsRemaining: 0,
    studentId: 10,
    studentName: "Ken",
    lessonId: 100,
    lessonTitle: "Booking a doctor's appointment",
    lessonCreatedAt: daysAgo(7),
    lastEmailAt: null,
    lastClicked: [],
    wordCount: 0,
    recentWords: [],
    ...over,
  };
}

describe("sending switch", () => {
  it("needs the env var and the start date", () => {
    expect(nextClassSendingOn({ NEXT_CLASS_EMAILS: "on" }, NOW)).toBe(true);
    expect(nextClassSendingOn({}, NOW)).toBe(false);
    expect(nextClassSendingOn({ NEXT_CLASS_EMAILS: "off" }, NOW)).toBe(false);
  });

  it("sends nothing before 14 December 2026 even when on", () => {
    expect(NEXT_CLASS_EMAILS_START.toISOString()).toBe("2026-12-14T00:00:00.000Z");
    expect(nextClassSendingOn({ NEXT_CLASS_EMAILS: "on" }, new Date("2026-12-13T23:59:59Z"))).toBe(false);
    expect(nextClassSendingOn({ NEXT_CLASS_EMAILS: "on" }, new Date("2026-12-14T00:00:00Z"))).toBe(true);
  });
});

describe("who can make lessons", () => {
  const base = { isAdmin: false, subscriptionTier: "free", trialExpiresAt: null, freeCreditsRemaining: 0 };
  it("allows admins and unlimited subscribers", () => {
    expect(canMakeLessonsNow({ ...base, isAdmin: true }, NOW, false)).toBe(true);
    expect(canMakeLessonsNow({ ...base, subscriptionTier: "unlimited" }, NOW, false)).toBe(true);
  });
  it("allows the global trial, a personal trial in the future, or credits", () => {
    expect(canMakeLessonsNow(base, NOW, true)).toBe(true);
    expect(canMakeLessonsNow({ ...base, trialExpiresAt: daysAgo(-1) }, NOW, false)).toBe(true);
    expect(canMakeLessonsNow({ ...base, freeCreditsRemaining: 1 }, NOW, false)).toBe(true);
  });
  it("refuses an expired trial with no credits", () => {
    expect(canMakeLessonsNow({ ...base, trialExpiresAt: daysAgo(1) }, NOW, false)).toBe(false);
    expect(canMakeLessonsNow({ ...base, freeCreditsRemaining: null }, NOW, false)).toBe(false);
  });
});

describe("ignored three in a row", () => {
  it("stops only when the last three were all unclicked", () => {
    expect(ignoredThreeInARow([false, false, false])).toBe(true);
    expect(ignoredThreeInARow([false, false, true])).toBe(false);
    expect(ignoredThreeInARow([true, false, false])).toBe(false);
    expect(ignoredThreeInARow([false, false])).toBe(false);
    expect(ignoredThreeInARow([])).toBe(false);
  });
});

describe("selectRecipients", () => {
  const pick = (cs: Candidate[], limit?: number) => selectRecipients(cs, NOW, limit, false);

  it("accepts a normal candidate", () => {
    expect(pick([candidate()])).toHaveLength(1);
  });
  it("only takes lessons 6 to 8 days old", () => {
    expect(pick([candidate({ lessonCreatedAt: daysAgo(5.9) })])).toHaveLength(0);
    expect(pick([candidate({ lessonCreatedAt: daysAgo(6) })])).toHaveLength(1);
    expect(pick([candidate({ lessonCreatedAt: daysAgo(8) })])).toHaveLength(1);
    expect(pick([candidate({ lessonCreatedAt: daysAgo(8.1) })])).toHaveLength(0);
  });
  it("needs a student with a name", () => {
    expect(pick([candidate({ studentName: null })])).toHaveLength(0);
    expect(pick([candidate({ studentName: "   " })])).toHaveLength(0);
  });
  it("needs a valid teacher address", () => {
    expect(pick([candidate({ teacherEmail: "not an address" })])).toHaveLength(0);
    expect(pick([candidate({ teacherEmail: null })])).toHaveLength(0);
  });
  it("skips teachers who cannot make lessons now", () => {
    const c = candidate({ subscriptionTier: "free", freeCreditsRemaining: 0 });
    expect(pick([c])).toHaveLength(0);
  });
  it("skips a teacher emailed in the last 7 days, not one emailed earlier", () => {
    expect(pick([candidate({ lastEmailAt: daysAgo(6.9) })])).toHaveLength(0);
    expect(pick([candidate({ lastEmailAt: daysAgo(7.1) })])).toHaveLength(1);
  });
  it("skips a teacher who ignored the last three", () => {
    expect(pick([candidate({ lastClicked: [false, false, false] })])).toHaveLength(0);
    expect(pick([candidate({ lastClicked: [false, true, false] })])).toHaveLength(1);
  });
  it("sends one per teacher: the oldest lesson", () => {
    const newer = candidate({ lessonId: 2, studentId: 20, studentName: "Ana", lessonCreatedAt: daysAgo(6.5) });
    const older = candidate({ lessonId: 3, studentId: 30, studentName: "Bo", lessonCreatedAt: daysAgo(7.5) });
    const result = pick([newer, older]);
    expect(result).toHaveLength(1);
    expect(result[0].lessonId).toBe(3);
  });
  it("caps the run at 50 emails", () => {
    const many = Array.from({ length: 80 }, (_, i) => candidate({ teacherId: i + 1, lessonId: i + 1, studentId: i + 1 }));
    expect(MAX_EMAILS_PER_RUN).toBe(50);
    expect(pick(many)).toHaveLength(50);
    expect(pick(many, 3)).toHaveLength(3);
  });
});

describe("candidate SQL", () => {
  const sql = CANDIDATE_SQL.replace(/\s+/g, " ");
  it("uses the real table and column names", () => {
    for (const fragment of [
      "lessons l", "l.teacher_id", "l.student_id", "l.created_at", "student_lessons sl", "sl.made_by_student",
      "sl.lesson_id", "students s", "s.name", "s.teacher_id", "student_vocabulary v", "v.student_id", "v.word",
      "v.learned_at", "users u", "u.free_credits_remaining", "u.trial_expires_at", "u.subscription_tier", "u.is_admin",
      "next_class_emails e", "e.lesson_id", "next_class_email_optouts o",
    ]) {
      expect(sql).toContain(fragment);
    }
  });
  it("ignores student-made lessons, newer lessons, opt-outs and already-emailed lessons", () => {
    expect(sql).toContain("NOT EXISTS ( SELECT 1 FROM student_lessons sl WHERE sl.lesson_id = l.id AND sl.made_by_student )");
    expect(sql).toContain("n.created_at > l.created_at");
    expect(sql).toContain("NOT EXISTS (SELECT 1 FROM next_class_email_optouts");
    expect(sql).toContain("NOT EXISTS (SELECT 1 FROM next_class_emails e WHERE e.lesson_id = l.id)");
  });
});

describe("recent words", () => {
  it("keeps the newest five distinct words", () => {
    expect(recentDistinctWords(["shift", "Patient", "patient", "schedule", "a", "b", "c", "d"])).toEqual([
      "shift", "Patient", "schedule", "a", "b",
    ]);
  });
});

describe("the email", () => {
  const token = "abcdefghijklmnopqrstuvwxyz012345";
  const banned = [/automatically/i, /in every lesson/i, /guaranteed/i, /lesson plan/i, /planner/i, /planning/i, /cambly/i];

  it("has the subject, greeting, links and sign-off", () => {
    const mail = buildNextClassEmail(candidate(), token);
    expect(mail.subject).toBe("Ken's next lesson is one click away");
    expect(mail.to).toBe("teacher@example.com");
    for (const body of [mail.text, mail.html!]) {
      expect(body).toContain("Hi Maria,");
      expect(body).toMatch(/Last week you made (&quot;|")Booking a doctor/);
      expect(body).toContain("their next lesson takes about 2 minutes.");
      expect(body).toContain("Make Ken's next lesson");
      expect(body).toContain(`https://planwiseesl.com/api/next-class/go/${token}`);
      expect(body).toContain(`https://planwiseesl.com/api/next-class/stop/${token}`);
      expect(body).toContain("Teaching Ken on a different day? The link works whenever you're ready.");
      expect(body).toContain("Dave");
      expect(body).toContain("PlanWise ESL");
      expect(body).toContain("You're getting this because you made a lesson for Ken on PlanWise ESL.");
    }
    expect(mail.html).toContain("background:#edc437");
  });

  it("says 'Hi there,' when the teacher has no usable first name", () => {
    expect(buildNextClassEmail(candidate({ teacherName: "a@b.com" }), token).text).toContain("Hi there,");
    expect(buildNextClassEmail(candidate({ teacherName: null }), token).text).toContain("Hi there,");
  });

  it("leaves the word lines out when the student has no words", () => {
    const mail = buildNextClassEmail(candidate({ wordCount: 0, recentWords: [] }), token);
    expect(mail.text).not.toContain("already knows");
    expect(mail.text).not.toContain("Recent words");
    expect(mail.html).not.toContain("Recent words");
  });

  it("includes the word count and up to five recent words", () => {
    const words = ["shift", "patient", "schedule"];
    const mail = buildNextClassEmail(candidate({ wordCount: 42, recentWords: words }), token);
    for (const body of [mail.text, mail.html!]) {
      expect(body).toContain("PlanWise ESL avoids re-teaching the 42 words Ken already knows, and it can bring some back in the reading where they fit naturally.");
      expect(body).toContain("Recent words: shift, patient, schedule.");
    }
  });

  it("uses the singular for one word", () => {
    const mail = buildNextClassEmail(candidate({ wordCount: 1, recentWords: ["shift"] }), token);
    expect(mail.text).toContain("avoids re-teaching the 1 word Ken already knows");
  });

  it("never uses banned wording", () => {
    const mail = buildNextClassEmail(candidate({ wordCount: 12, recentWords: ["a", "b"] }), token);
    for (const re of banned) {
      expect(mail.subject).not.toMatch(re);
      expect(mail.text).not.toMatch(re);
      expect(mail.html).not.toMatch(re);
    }
    // "PlanWise" is always followed by " ESL" (the web address has no word boundary after "planwise").
    expect(mail.text).not.toMatch(/\bplan ?wise\b(?! ESL)/i);
  });

  it("escapes user-supplied values in the HTML", () => {
    const mail = buildNextClassEmail(
      candidate({
        studentName: `<b>Ken</b> & "Co"`,
        lessonTitle: `<script>alert(1)</script>`,
        teacherName: "Maria",
        wordCount: 2,
        recentWords: ["<i>x</i>"],
      }),
      token,
    );
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).not.toContain("<b>Ken</b>");
    expect(mail.html).not.toContain("<i>x</i>");
    expect(mail.html).toContain("&lt;b&gt;Ken&lt;/b&gt; &amp; &quot;Co&quot;");
    expect(mail.html).toContain("&lt;script&gt;");
  });
});

/** A fake database that answers the queries the run makes. */
function fakeDb(rows: any[]) {
  const calls: Array<{ text: string; values?: unknown[] }> = [];
  return {
    calls,
    query: vi.fn(async (text: string, values?: unknown[]) => {
      calls.push({ text, values });
      if (text.includes("FROM lessons l")) return { rows };
      return { rows: [] };
    }),
  };
}

const row = (over: Record<string, unknown> = {}) => ({
  lesson_id: 100, lesson_title: "Title", lesson_created_at: daysAgo(7), teacher_id: 1, student_id: 10, student_name: "Ken",
  teacher_email: "teacher@example.com", teacher_name: "Maria", is_admin: false, subscription_tier: "unlimited",
  trial_expires_at: null, free_credits_remaining: 0, last_email_at: null, last_clicked: [], word_count: 3,
  recent_words: ["a", "b", "c"], ...over,
});

describe("runNextClassEmails", () => {
  beforeEach(() => vi.spyOn(console, "log").mockImplementation(() => {}));

  it("creates the tables, sends and records after the mail is accepted", async () => {
    const db = fakeDb([row()]);
    const send = vi.fn(async () => {});
    const result = await runNextClassEmails({ db, send, now: () => NOW, token: () => "tok" });
    expect(result).toEqual({ qualified: 1, sent: 1, failed: 0 });
    expect(db.calls.some((c) => c.text.includes("CREATE TABLE IF NOT EXISTS next_class_emails"))).toBe(true);
    expect(db.calls.some((c) => c.text.includes("CREATE TABLE IF NOT EXISTS next_class_email_optouts"))).toBe(true);
    const insert = db.calls.find((c) => c.text.includes("INSERT INTO next_class_emails"))!;
    expect(insert.values).toEqual([1, 10, 100, "tok"]);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("records nothing when sending fails, and carries on", async () => {
    const db = fakeDb([row(), row({ teacher_id: 2, lesson_id: 101, student_id: 11 })]);
    const send = vi.fn().mockRejectedValueOnce(new Error("smtp down")).mockResolvedValueOnce(undefined);
    const result = await runNextClassEmails({ db, send, now: () => NOW });
    expect(result).toEqual({ qualified: 2, sent: 1, failed: 1 });
    expect(db.calls.filter((c) => c.text.includes("INSERT INTO next_class_emails"))).toHaveLength(1);
  });

  it("logs counts only, with no addresses or names", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await runNextClassEmails({ db: fakeDb([row()]), send: async () => {}, now: () => NOW });
    const lines = log.mock.calls.map((c) => String(c[0])).filter((l) => l.startsWith("[NextClassEmail]"));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toBe("[NextClassEmail] qualified 1, sent 1, failed 0");
  });
});

describe("runScheduledNextClassEmails", () => {
  beforeEach(() => vi.spyOn(console, "log").mockImplementation(() => {}));

  function fakePool(opts: { locked?: boolean; elapsedMs?: number | null } = {}) {
    const queries: string[] = [];
    const release = vi.fn();
    const client = {
      release,
      query: vi.fn(async (text: string, values?: unknown[]) => {
        queries.push(text);
        if (text.includes("pg_try_advisory_lock")) {
          expect(values).toEqual([NEXT_CLASS_LOCK_KEY]);
          return { rows: [{ locked: opts.locked ?? true }] };
        }
        if (text.includes("elapsed_ms")) {
          expect(values).toEqual([NEXT_CLASS_JOB_NAME]);
          return { rows: opts.elapsedMs == null ? [] : [{ elapsed_ms: String(opts.elapsedMs) }] };
        }
        if (text.includes("FROM lessons l")) return { rows: [row()] };
        return { rows: [] };
      }),
    };
    return { pool: { connect: vi.fn(async () => client) }, queries, release };
  }
  const env = { NEXT_CLASS_EMAILS: "on" } as NodeJS.ProcessEnv;
  const base = { minGapMs: 50 * 60 * 1000, now: () => NOW, hasMailConfig: () => true };

  it("does not even connect when switched off or before the start date", async () => {
    const f = fakePool();
    expect(await runScheduledNextClassEmails({ ...base, pool: f.pool, send: vi.fn(), env: {} })).toBeNull();
    expect(
      await runScheduledNextClassEmails({ ...base, pool: f.pool, send: vi.fn(), env, now: () => new Date("2026-12-13T00:00:00Z") }),
    ).toBeNull();
    expect(f.pool.connect).not.toHaveBeenCalled();
  });

  it("does nothing without mail settings", async () => {
    const f = fakePool();
    expect(await runScheduledNextClassEmails({ ...base, pool: f.pool, send: vi.fn(), env, hasMailConfig: () => false })).toBeNull();
    expect(f.pool.connect).not.toHaveBeenCalled();
  });

  it("skips when another server holds the lock", async () => {
    const f = fakePool({ locked: false });
    const send = vi.fn(async () => {});
    expect(await runScheduledNextClassEmails({ ...base, pool: f.pool, send, env })).toBeNull();
    expect(send).not.toHaveBeenCalled();
    expect(f.release).toHaveBeenCalled();
  });

  it("skips when a run finished less than 50 minutes ago", async () => {
    const f = fakePool({ elapsedMs: 49 * 60 * 1000 });
    const send = vi.fn(async () => {});
    expect(await runScheduledNextClassEmails({ ...base, pool: f.pool, send, env })).toBeNull();
    expect(send).not.toHaveBeenCalled();
    expect(f.queries.some((q) => q.includes("pg_advisory_unlock"))).toBe(true);
  });

  it("runs, records the run and unlocks", async () => {
    const f = fakePool({ elapsedMs: 51 * 60 * 1000 });
    const send = vi.fn(async () => {});
    const result = await runScheduledNextClassEmails({ ...base, pool: f.pool, send, env });
    expect(result).toEqual({ qualified: 1, sent: 1, failed: 0 });
    expect(f.queries.some((q) => q.includes("INSERT INTO scheduled_job_runs"))).toBe(true);
    expect(f.queries[f.queries.length - 1]).toContain("pg_advisory_unlock");
  });
});

/** Minimal Express stand-in: collects handlers and lets a test call them. */
function fakeApp() {
  const handlers = new Map<string, (req: any, res: any) => Promise<unknown>>();
  return {
    handlers,
    app: {
      get: (path: string, handler: any) => handlers.set(path, handler),
      post: (path: string, handler: any) => handlers.set(`POST ${path}`, handler),
    } as any,
  };
}

function fakeRes() {
  const res: any = { statusCode: 200, headers: {} as Record<string, string> };
  res.set = (k: string, v: string) => ((res.headers[k] = v), res);
  res.vary = () => res;
  res.status = (code: number) => ((res.statusCode = code), res);
  res.type = () => res;
  res.send = (body: string) => ((res.body = body), res);
  res.json = (body: unknown) => ((res.body = body), res);
  res.redirect = (code: number, url: string) => ((res.statusCode = code), (res.location = url), res);
  return res;
}

describe("routes", () => {
  const token = "abcdefghijklmnopqrstuvwxyz012345";
  const setup = (rows: Record<string, any[]>, getUser: any = async () => ({ isAdmin: true })) => {
    const calls: Array<{ text: string; values?: unknown[] }> = [];
    const db = {
      query: vi.fn(async (text: string, values?: unknown[]) => {
        calls.push({ text, values });
        if (text.startsWith("UPDATE next_class_emails")) return { rows: rows.update ?? [] };
        if (text.includes("SELECT teacher_id FROM next_class_emails")) return { rows: rows.token ?? [] };
        if (text.includes("FROM lessons l")) return { rows: rows.candidates ?? [] };
        return { rows: [] };
      }),
    };
    const { app, handlers } = fakeApp();
    registerNextClassEmailRoutes(app, { db, getUser, now: () => NOW });
    return { handlers, calls };
  };

  it("go: records the click and redirects to the student's lesson maker", async () => {
    const { handlers, calls } = setup({ update: [{ student_id: 10 }] });
    const res = fakeRes();
    await handlers.get("/api/next-class/go/:token")!({ params: { token } }, res);
    expect(res.statusCode).toBe(302);
    expect(res.location).toBe("/generate?studentId=10&utm_source=planwise&utm_medium=email&utm_campaign=next-class");
    expect(calls[0].text).toContain("COALESCE(clicked_at, now())");
    expect(calls[0].values).toEqual([token]);
  });

  it("go: an unknown token goes to /generate", async () => {
    const { handlers } = setup({ update: [] });
    const res = fakeRes();
    await handlers.get("/api/next-class/go/:token")!({ params: { token } }, res);
    expect(res.statusCode).toBe(302);
    expect(res.location).toBe("/generate");
    const bad = fakeRes();
    await handlers.get("/api/next-class/go/:token")!({ params: { token: "x" } }, bad);
    expect(bad.location).toBe("/generate");
  });

  it("stop: opening the link only shows a button and changes nothing", async () => {
    const { handlers, calls } = setup({ token: [{ teacher_id: 7 }] });
    const res = fakeRes();
    await handlers.get("/api/next-class/stop/:token")!({ params: { token } }, res);
    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('method="post"');
    expect(res.body).toContain(`action="/api/next-class/stop/${token}"`);
    expect(res.body).toContain("Stop these reminders");
    expect(calls).toHaveLength(0);
  });

  it("stop: pressing the button opts the teacher out and shows the page", async () => {
    const { handlers, calls } = setup({ token: [{ teacher_id: 7 }] });
    const res = fakeRes();
    await handlers.get("POST /api/next-class/stop/:token")!({ params: { token } }, res);
    expect(res.statusCode).toBe(200);
    expect(res.body).toContain("Done. You won't get these reminders again.");
    expect(res.body).toContain("https://planwiseesl.com");
    const insert = calls.find((c) => c.text.includes("INSERT INTO next_class_email_optouts"))!;
    expect(insert.text).toContain("ON CONFLICT");
    expect(insert.values).toEqual([7]);
  });

  it("stop: an unknown token shows the same page and changes nothing", async () => {
    const known = setup({ token: [{ teacher_id: 7 }] });
    const unknown = setup({ token: [] });
    const a = fakeRes();
    const b = fakeRes();
    await known.handlers.get("POST /api/next-class/stop/:token")!({ params: { token } }, a);
    await unknown.handlers.get("POST /api/next-class/stop/:token")!({ params: { token } }, b);
    expect(b.statusCode).toBe(200);
    expect(b.body).toBe(a.body);
    expect(unknown.calls.some((c) => c.text.includes("INSERT INTO next_class_email_optouts"))).toBe(false);
  });

  const previewReq = (authed = true) => ({ isAuthenticated: () => authed, user: authed ? { id: 1 } : undefined });

  it("preview: needs sign-in and an admin", async () => {
    const anon = setup({});
    const r1 = fakeRes();
    await anon.handlers.get("/api/admin/next-class-emails/preview")!(previewReq(false), r1);
    expect(r1.statusCode).toBe(401);

    const notAdmin = setup({}, async () => ({ isAdmin: false }));
    const r2 = fakeRes();
    await notAdmin.handlers.get("/api/admin/next-class-emails/preview")!(previewReq(), r2);
    expect(r2.statusCode).toBe(403);
    expect(notAdmin.calls).toHaveLength(0);
  });

  it("preview: lists who would get an email, with first names only, and sends nothing", async () => {
    const { handlers } = setup({ candidates: [row({ student_name: "Ken Watanabe" })] });
    const res = fakeRes();
    await handlers.get("/api/admin/next-class-emails/preview")!(previewReq(), res);
    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.recipients).toEqual([
      { teacherId: 1, studentFirstName: "Ken", lessonId: 100, lessonDate: daysAgo(7).toISOString() },
    ]);
    expect(JSON.stringify(res.body)).not.toContain("example.com");
  });
});
