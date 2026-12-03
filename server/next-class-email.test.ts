// @vitest-environment node
import { afterEach, describe, expect, it, vi, beforeEach } from "vitest";
afterEach(() => vi.restoreAllMocks());

vi.mock("./db", () => ({ pool: { connect: vi.fn(), query: vi.fn() } }));
vi.mock("./features", () => ({ isFreeTrialActive: () => false }));

import {
  ATTACH_STUDENT_CANDIDATE_SQL,
  CANDIDATE_SQL,
  MAX_EMAILS_PER_RUN,
  NEXT_CLASS_EMAILS_START,
  NEXT_CLASS_JOB_NAME,
  NEXT_CLASS_LOCK_KEY,
  attachStudentSendingOn,
  attachStudentStartDate,
  buildAttachStudentEmail,
  buildNextClassEmail,
  canMakeLessonsNow,
  ignoredThreeInARow,
  nextClassSendingOn,
  nextClassStartDate,
  recentDistinctWords,
  registerNextClassEmailRoutes,
  runAttachStudentEmails,
  runNextClassEmails,
  runScheduledNextClassEmails,
  selectAttachStudentRecipients,
  selectRecipients,
  type AttachStudentCandidate,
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

function attachCandidate(over: Partial<AttachStudentCandidate> = {}): AttachStudentCandidate {
  return {
    teacherId: 1,
    teacherEmail: "teacher@example.com",
    teacherName: "Maria Silva",
    isAdmin: false,
    subscriptionTier: "unlimited",
    trialExpiresAt: null,
    lessonId: 200,
    lessonTitle: "Small talk at a conference",
    lessonCreatedAt: daysAgo(2.5),
    lastEmailAt: null,
    ...over,
  };
}

describe("sending switches and configurable start date", () => {
  it("needs the env var and the start date (off by default)", () => {
    expect(nextClassSendingOn({ NEXT_CLASS_EMAILS: "on" }, NOW)).toBe(true);
    expect(nextClassSendingOn({}, NOW)).toBe(false);
    expect(nextClassSendingOn({ NEXT_CLASS_EMAILS: "off" }, NOW)).toBe(false);
  });

  it("defaults to 14 December 2026 even when on", () => {
    expect(NEXT_CLASS_EMAILS_START.toISOString()).toBe("2026-12-14T00:00:00.000Z");
    expect(nextClassStartDate({})?.toISOString()).toBe("2026-12-14T00:00:00.000Z");
    expect(nextClassSendingOn({ NEXT_CLASS_EMAILS: "on" }, new Date("2026-12-13T23:59:59Z"))).toBe(false);
    expect(nextClassSendingOn({ NEXT_CLASS_EMAILS: "on" }, new Date("2026-12-14T00:00:00Z"))).toBe(true);
  });

  it("allows NEXT_CLASS_EMAILS_START to be overridden by env and fails closed on invalid values", () => {
    const customEnv = { NEXT_CLASS_EMAILS: "on", NEXT_CLASS_EMAILS_START: "2026-12-05T00:00:00Z" };
    expect(nextClassStartDate(customEnv)?.toISOString()).toBe("2026-12-05T00:00:00.000Z");
    expect(nextClassSendingOn(customEnv, new Date("2026-12-04T23:59:59Z"))).toBe(false);
    expect(nextClassSendingOn(customEnv, new Date("2026-12-05T00:00:00Z"))).toBe(true);
    // Still off if NEXT_CLASS_EMAILS is not "on".
    expect(nextClassSendingOn({ NEXT_CLASS_EMAILS_START: "2026-12-01T00:00:00Z" }, NOW)).toBe(false);
    // Invalid date fails closed.
    expect(nextClassStartDate({ NEXT_CLASS_EMAILS_START: "not-a-date" })).toBeNull();
    expect(nextClassSendingOn({ NEXT_CLASS_EMAILS: "on", NEXT_CLASS_EMAILS_START: "not-a-date" }, NOW)).toBe(false);
  });

  it("keeps the Day-2 attach-student switch off by default and honours start date overrides", () => {
    expect(attachStudentSendingOn({}, NOW)).toBe(false);
    expect(attachStudentSendingOn({ NEXT_CLASS_EMAILS: "on" }, NOW)).toBe(false);
    expect(attachStudentSendingOn({ ATTACH_STUDENT_EMAILS: "on" }, new Date("2026-12-13T23:59:59Z"))).toBe(false);
    expect(attachStudentSendingOn({ ATTACH_STUDENT_EMAILS: "on" }, new Date("2026-12-14T00:00:00Z"))).toBe(true);
    // Inherits NEXT_CLASS_EMAILS_START when ATTACH_STUDENT_EMAILS_START is unset.
    expect(
      attachStudentSendingOn(
        { ATTACH_STUDENT_EMAILS: "on", NEXT_CLASS_EMAILS_START: "2026-12-06T00:00:00Z" },
        new Date("2026-12-06T00:00:00Z"),
      ),
    ).toBe(true);
    // ATTACH_STUDENT_EMAILS_START overrides NEXT_CLASS_EMAILS_START.
    const ownStart = {
      ATTACH_STUDENT_EMAILS: "on",
      NEXT_CLASS_EMAILS_START: "2026-12-14T00:00:00Z",
      ATTACH_STUDENT_EMAILS_START: "2026-12-07T00:00:00Z",
    };
    expect(attachStudentStartDate(ownStart)?.toISOString()).toBe("2026-12-07T00:00:00.000Z");
    expect(attachStudentSendingOn(ownStart, new Date("2026-12-06T23:59:59Z"))).toBe(false);
    expect(attachStudentSendingOn(ownStart, new Date("2026-12-07T00:00:00Z"))).toBe(true);
    expect(attachStudentSendingOn({ ATTACH_STUDENT_EMAILS: "on", ATTACH_STUDENT_EMAILS_START: "bad" }, NOW)).toBe(
      false,
    );
  });
});

describe("who can make lessons", () => {
  const base = { isAdmin: false, subscriptionTier: "free", trialExpiresAt: null };
  it("allows admins and unlimited subscribers", () => {
    expect(canMakeLessonsNow({ ...base, isAdmin: true }, NOW, false)).toBe(true);
    expect(canMakeLessonsNow({ ...base, subscriptionTier: "unlimited" }, NOW, false)).toBe(true);
  });
  it("allows the global trial or a personal trial in the future", () => {
    expect(canMakeLessonsNow(base, NOW, true)).toBe(true);
    expect(canMakeLessonsNow({ ...base, trialExpiresAt: daysAgo(-1) }, NOW, false)).toBe(true);
  });
  it("refuses an expired trial or free account without an active trial (ignores retired freeCreditsRemaining)", () => {
    expect(canMakeLessonsNow({ ...base, trialExpiresAt: daysAgo(1) }, NOW, false)).toBe(false);
    expect(canMakeLessonsNow(base, NOW, false)).toBe(false);
    expect(
      canMakeLessonsNow({ ...base, trialExpiresAt: daysAgo(1), freeCreditsRemaining: 5 } as any, NOW, false),
    ).toBe(false);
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
    const c = candidate({ subscriptionTier: "free" });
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

describe("selectAttachStudentRecipients", () => {
  const pick = (cs: AttachStudentCandidate[], limit?: number) => selectAttachStudentRecipients(cs, NOW, limit, false);

  it("takes lessons 2 to 7 days old and stops after a week of silence", () => {
    expect(pick([attachCandidate({ lessonCreatedAt: daysAgo(1.9) })])).toHaveLength(0);
    expect(pick([attachCandidate({ lessonCreatedAt: daysAgo(2) })])).toHaveLength(1);
    expect(pick([attachCandidate({ lessonCreatedAt: daysAgo(7) })])).toHaveLength(1);
    expect(pick([attachCandidate({ lessonCreatedAt: daysAgo(7.1) })])).toHaveLength(0);
  });

  it("needs a valid email, ability to make lessons, and no recent reminder", () => {
    expect(pick([attachCandidate({ teacherEmail: null })])).toHaveLength(0);
    expect(pick([attachCandidate({ subscriptionTier: "free" })])).toHaveLength(0);
    expect(pick([attachCandidate({ lastEmailAt: daysAgo(6.9) })])).toHaveLength(0);
    expect(pick([attachCandidate({ lastEmailAt: daysAgo(7.1) })])).toHaveLength(1);
  });

  it("picks at most one lesson per teacher (the newest, matching the dashboard panel)", () => {
    const older = attachCandidate({ lessonId: 201, lessonCreatedAt: daysAgo(4) });
    const newer = attachCandidate({ lessonId: 202, lessonCreatedAt: daysAgo(2.5) });
    const result = pick([older, newer]);
    expect(result).toHaveLength(1);
    expect(result[0].lessonId).toBe(202);
  });

  it("caps the run at 50 emails", () => {
    const many = Array.from({ length: 65 }, (_, i) => attachCandidate({ teacherId: i + 1, lessonId: i + 1 }));
    expect(pick(many)).toHaveLength(50);
    expect(pick(many, 2)).toHaveLength(2);
  });
});

describe("candidate SQL", () => {
  const sql = CANDIDATE_SQL.replace(/\s+/g, " ");
  it("uses the real table and column names and omits retired free_credits_remaining", () => {
    for (const fragment of [
      "lessons l",
      "l.teacher_id",
      "l.student_id",
      "l.created_at",
      "student_lessons sl",
      "sl.made_by_student",
      "sl.lesson_id",
      "sl.student_id",
      "sl.teacher_id",
      "sl.assigned_at",
      "students s",
      "s.name",
      "s.teacher_id",
      "student_vocabulary v",
      "v.student_id",
      "v.word",
      "v.learned_at",
      "users u",
      "u.trial_expires_at",
      "u.subscription_tier",
      "u.is_admin",
      "next_class_emails e",
      "e.lesson_id",
      "next_class_email_optouts o",
    ]) {
      expect(sql).toContain(fragment);
    }
    expect(sql).not.toContain("free_credits_remaining");
  });

  it("includes lessons assigned via student_lessons, caps at LIMIT 500, and ignores student-made lessons, newer lessons, opt-outs and already-emailed lessons", () => {
    expect(sql).toContain("WITH teacher_student_lessons AS");
    expect(sql).toContain("UNION ALL");
    expect(sql).toContain("FROM student_lessons sl JOIN lessons l ON l.id = sl.lesson_id WHERE NOT COALESCE(sl.made_by_student, false)");
    expect(sql).toContain("NOT EXISTS ( SELECT 1 FROM student_lessons sl WHERE sl.lesson_id = l.id AND sl.made_by_student )");
    expect(sql).toContain("n.lesson_at > tsl.lesson_at");
    expect(sql).toContain("NOT EXISTS (SELECT 1 FROM next_class_email_optouts");
    expect(sql).toContain("NOT EXISTS (SELECT 1 FROM next_class_emails e WHERE e.lesson_id = tsl.lesson_id)");
    expect(sql).toContain("AND e.failed_at IS NULL");
    expect(sql).toContain("LIMIT 500");
  });
});

describe("attach-student candidate SQL", () => {
  const sql = ATTACH_STUDENT_CANDIDATE_SQL.replace(/\s+/g, " ");
  it("finds unattached non-public lessons 2 to 7 days old for teachers with no students, one nudge only, honouring opt-outs, capped at LIMIT 500", () => {
    for (const fragment of [
      "l.student_id IS NULL",
      "NOT COALESCE(l.is_public, false)",
      "interval '7 days'",
      "interval '2 days'",
      "NOT EXISTS (SELECT 1 FROM student_lessons sl WHERE sl.lesson_id = l.id)",
      "NOT EXISTS (SELECT 1 FROM students s WHERE s.teacher_id = l.teacher_id)",
      "NOT EXISTS (SELECT 1 FROM attach_student_emails a WHERE a.teacher_id = l.teacher_id)",
      "NOT EXISTS (SELECT 1 FROM next_class_email_optouts o WHERE o.teacher_id = l.teacher_id)",
      "LIMIT 500",
    ]) {
      expect(sql).toContain(fragment);
    }
    expect(sql).not.toContain("free_credits_remaining");
  });
});

describe("recent words", () => {
  it("keeps the newest five distinct words", () => {
    expect(recentDistinctWords(["shift", "Patient", "patient", "schedule", "a", "b", "c", "d"])).toEqual([
      "shift", "Patient", "schedule", "a", "b",
    ]);
  });
});

const BANNED_WORDING = [/automatically/i, /in every lesson/i, /guaranteed/i, /lesson plan/i, /planner/i, /planning/i, /cambly/i];
const EXPECTED_SIGN_OFF = "Dave Jackson, British English teacher and tech founder of PlanWise ESL";

describe("the weekly email", () => {
  const token = "abcdefghijklmnopqrstuvwxyz012345";

  it("has the subject, greeting, links and sign-off", () => {
    const mail = buildNextClassEmail(candidate(), token);
    expect(mail.subject).toBe("Ken's next lesson is one click away");
    expect(mail.to).toBe("teacher@example.com");
    for (const body of [mail.text, mail.html!]) {
      expect(body).toContain("Hi Maria,");
      expect(body).toMatch(/Last week you set up (&quot;|")Booking a doctor/);
      expect(body).not.toContain("Last week you made");
      expect(body).toContain("their next lesson takes about 2 minutes.");
      expect(body).toContain("Make Ken's next lesson");
      expect(body).toContain(`https://planwiseesl.com/api/next-class/go/${token}`);
      expect(body).toContain(`https://planwiseesl.com/api/next-class/stop/${token}`);
      expect(body).toContain("Teaching Ken on a different day? The link works whenever you're ready.");
      expect(body).toContain(EXPECTED_SIGN_OFF);
      expect(body).toContain("You're getting this because you set up a lesson for Ken on PlanWise ESL.");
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
    for (const re of BANNED_WORDING) {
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

describe("the Day-2 attach-student email", () => {
  const token = "abcdefghijklmnopqrstuvwxyz012345";

  it("points to the attach-student panel, states it is one nudge only, and includes unsubscribe", () => {
    const mail = buildAttachStudentEmail(attachCandidate(), token);
    expect(mail.to).toBe("teacher@example.com");
    expect(mail.subject).toBe("Add a student so their next lesson builds on this one");
    for (const body of [mail.text, mail.html!]) {
      expect(body).toContain("Hi Maria,");
      expect(body).toMatch(/Recently you made (&quot;|")Small talk at a conference/);
      expect(body).not.toContain("A couple of days ago");
      expect(body).toContain("Add a student to this lesson");
      expect(body).toContain(`https://planwiseesl.com/api/next-class/attach-go/${token}`);
      expect(body).toContain(`https://planwiseesl.com/api/next-class/stop/${token}`);
      expect(body).toContain("we won't send this nudge again.");
      expect(body).toContain(EXPECTED_SIGN_OFF);
    }
  });

  it("never uses banned wording and escapes user-supplied values", () => {
    const mail = buildAttachStudentEmail(
      attachCandidate({ lessonTitle: `<script>alert(1)</script>`, teacherName: null }),
      token,
    );
    expect(mail.text).toContain("Hi there,");
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("&lt;script&gt;");
    for (const re of BANNED_WORDING) {
      expect(mail.subject).not.toMatch(re);
      expect(mail.text).not.toMatch(re);
      expect(mail.html).not.toMatch(re);
    }
    expect(mail.text).not.toMatch(/\bplan ?wise\b(?! ESL)/i);
  });
});

/** A fake database that answers the queries the run makes. */
function fakeDb(rows: any[], attachRows: any[] = []) {
  const calls: Array<{ text: string; values?: unknown[] }> = [];
  return {
    calls,
    query: vi.fn(async (text: string, values?: unknown[]) => {
      calls.push({ text, values });
      if (text.includes("WITH teacher_student_lessons")) return { rows };
      if (text.includes("l.student_id IS NULL")) return { rows: attachRows };
      if (text.includes("RETURNING id")) return { rows: [{ id: 1 }] };
      return { rows: [] };
    }),
  };
}

const row = (over: Record<string, unknown> = {}) => ({
  lesson_id: 100, lesson_title: "Title", lesson_created_at: daysAgo(7), teacher_id: 1, student_id: 10, student_name: "Ken",
  teacher_email: "teacher@example.com", teacher_name: "Maria", is_admin: false, subscription_tier: "unlimited",
  trial_expires_at: null, last_email_at: null, last_clicked: [], word_count: 3,
  recent_words: ["a", "b", "c"], ...over,
});

const attachRow = (over: Record<string, unknown> = {}) => ({
  lesson_id: 200, lesson_title: "Small talk at a conference", lesson_created_at: daysAgo(2.5), teacher_id: 5,
  teacher_email: "newteacher@example.com", teacher_name: "Sam", is_admin: false, subscription_tier: "unlimited",
  trial_expires_at: null, last_email_at: null, ...over,
});

describe("runNextClassEmails", () => {
  beforeEach(() => vi.spyOn(console, "log").mockImplementation(() => {}));

  it("creates the tables, records BEFORE sending, and then sends", async () => {
    const events: string[] = [];
    const baseDb = fakeDb([row()]);
    const db = {
      calls: baseDb.calls,
      query: vi.fn(async (text: string, values?: unknown[]) => {
        if (text.includes("INSERT INTO next_class_emails")) events.push("insert");
        return baseDb.query(text, values);
      }),
    };
    const send = vi.fn(async () => {
      events.push("send");
    });
    const result = await runNextClassEmails({ db, send, now: () => NOW, token: () => "tok" });
    expect(result).toEqual({ qualified: 1, sent: 1, failed: 0 });
    expect(events).toEqual(["insert", "send"]);
    expect(db.calls.some((c) => c.text.includes("CREATE TABLE IF NOT EXISTS next_class_emails"))).toBe(true);
    expect(db.calls.some((c) => c.text.includes("CREATE TABLE IF NOT EXISTS attach_student_emails"))).toBe(true);
    expect(db.calls.some((c) => c.text.includes("CREATE TABLE IF NOT EXISTS next_class_email_optouts"))).toBe(true);
    const insert = db.calls.find((c) => c.text.includes("INSERT INTO next_class_emails"))!;
    expect(insert.values).toEqual([1, 10, 100, "tok"]);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("does not send if recording fails or hits a conflict", async () => {
    const baseDb = fakeDb([row(), row({ teacher_id: 2, lesson_id: 101, student_id: 11 })]);
    let insertCount = 0;
    const db = {
      calls: baseDb.calls,
      query: vi.fn(async (text: string, values?: unknown[]) => {
        if (text.includes("INSERT INTO next_class_emails")) {
          insertCount++;
          if (insertCount === 1) throw new Error("db write failed");
          return { rows: [] }; // ON CONFLICT DO NOTHING
        }
        return baseDb.query(text, values);
      }),
    };
    const send = vi.fn(async () => {});
    const result = await runNextClassEmails({ db, send, now: () => NOW });
    expect(result).toEqual({ qualified: 2, sent: 0, failed: 1 });
    expect(send).not.toHaveBeenCalled();
  });

  it("marks failed sends with failed_at so they are not retried, and carries on", async () => {
    const db = fakeDb([row(), row({ teacher_id: 2, lesson_id: 101, student_id: 11 })]);
    const send = vi.fn().mockRejectedValueOnce(new Error("smtp down")).mockResolvedValueOnce(undefined);
    const tokens = ["tok1", "tok2"];
    const result = await runNextClassEmails({ db, send, now: () => NOW, token: () => tokens.shift()! });
    expect(result).toEqual({ qualified: 2, sent: 1, failed: 1 });
    expect(db.calls.filter((c) => c.text.includes("INSERT INTO next_class_emails"))).toHaveLength(2);
    const markFailed = db.calls.filter((c) => c.text.includes("UPDATE next_class_emails SET failed_at = now()"));
    expect(markFailed).toHaveLength(1);
    expect(markFailed[0].values).toEqual(["tok1"]);
  });

  it("logs counts only, with no addresses or names", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await runNextClassEmails({ db: fakeDb([row()]), send: async () => {}, now: () => NOW });
    const lines = log.mock.calls.map((c) => String(c[0])).filter((l) => l.startsWith("[NextClassEmail]"));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toBe("[NextClassEmail] qualified 1, sent 1, failed 0");
  });
});

describe("runAttachStudentEmails", () => {
  beforeEach(() => vi.spyOn(console, "log").mockImplementation(() => {}));

  it("records in attach_student_emails BEFORE sending", async () => {
    const events: string[] = [];
    const baseDb = fakeDb([], [attachRow()]);
    const db = {
      calls: baseDb.calls,
      query: vi.fn(async (text: string, values?: unknown[]) => {
        if (text.includes("INSERT INTO attach_student_emails")) events.push("insert");
        return baseDb.query(text, values);
      }),
    };
    const send = vi.fn(async () => {
      events.push("send");
    });
    const result = await runAttachStudentEmails({ db, send, now: () => NOW, token: () => "atok" });
    expect(result).toEqual({ qualified: 1, sent: 1, failed: 0 });
    expect(events).toEqual(["insert", "send"]);
    const insert = db.calls.find((c) => c.text.includes("INSERT INTO attach_student_emails"))!;
    expect(insert.values).toEqual([5, 200, "atok"]);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("does not send when insert fails", async () => {
    const baseDb = fakeDb([], [attachRow()]);
    const db = {
      calls: baseDb.calls,
      query: vi.fn(async (text: string, values?: unknown[]) => {
        if (text.includes("INSERT INTO attach_student_emails")) throw new Error("db error");
        return baseDb.query(text, values);
      }),
    };
    const send = vi.fn(async () => {});
    const result = await runAttachStudentEmails({ db, send, now: () => NOW });
    expect(result).toEqual({ qualified: 1, sent: 0, failed: 1 });
    expect(send).not.toHaveBeenCalled();
  });

  it("marks failed sends with failed_at so they are not retried and logs counts only", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const db = fakeDb([], [attachRow()]);
    const send = vi.fn().mockRejectedValueOnce(new Error("smtp down"));
    const result = await runAttachStudentEmails({ db, send, now: () => NOW, token: () => "atok" });
    expect(result).toEqual({ qualified: 1, sent: 0, failed: 1 });
    expect(db.calls.some((c) => c.text.includes("INSERT INTO attach_student_emails"))).toBe(true);
    const markFailed = db.calls.find((c) => c.text.includes("UPDATE attach_student_emails SET failed_at = now()"));
    expect(markFailed?.values).toEqual(["atok"]);
    const lines = log.mock.calls.map((c) => String(c[0])).filter((l) => l.startsWith("[AttachStudentEmail]"));
    expect(lines).toEqual(["[AttachStudentEmail] qualified 1, sent 0, failed 1"]);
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
        if (text.includes("WITH teacher_student_lessons")) return { rows: [row()] };
        if (text.includes("l.student_id IS NULL")) return { rows: [attachRow()] };
        if (text.includes("RETURNING id")) return { rows: [{ id: 1 }] };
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

  it("runs weekly next-class emails, records the run and unlocks", async () => {
    const f = fakePool({ elapsedMs: 51 * 60 * 1000 });
    const send = vi.fn(async () => {});
    const result = await runScheduledNextClassEmails({ ...base, pool: f.pool, send, env });
    expect(result).toEqual({ qualified: 1, sent: 1, failed: 0 });
    expect(f.queries.some((q) => q.includes("INSERT INTO scheduled_job_runs"))).toBe(true);
    expect(f.queries[f.queries.length - 1]).toContain("pg_advisory_unlock");
  });

  it("runs only attach-student nudges when ATTACH_STUDENT_EMAILS=on and NEXT_CLASS_EMAILS is off", async () => {
    const f = fakePool({ elapsedMs: 51 * 60 * 1000 });
    const send = vi.fn(async () => {});
    const result = await runScheduledNextClassEmails({
      ...base,
      pool: f.pool,
      send,
      env: { ATTACH_STUDENT_EMAILS: "on" },
    });
    expect(result).toEqual({ qualified: 1, sent: 1, failed: 0 });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0].subject).toBe("Add a student so their next lesson builds on this one");
  });

  it("runs both when both flags are on", async () => {
    const f = fakePool({ elapsedMs: 51 * 60 * 1000 });
    const send = vi.fn(async () => {});
    const result = await runScheduledNextClassEmails({
      ...base,
      pool: f.pool,
      send,
      env: { NEXT_CLASS_EMAILS: "on", ATTACH_STUDENT_EMAILS: "on" },
    });
    expect(result).toEqual({ qualified: 2, sent: 2, failed: 0 });
    expect(send).toHaveBeenCalledTimes(2);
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
        if (text.startsWith("UPDATE attach_student_emails")) return { rows: rows.attachUpdate ?? [] };
        if (text.includes("SELECT teacher_id FROM next_class_emails")) return { rows: rows.token ?? [] };
        if (text.includes("SELECT teacher_id FROM attach_student_emails")) return { rows: rows.attachToken ?? [] };
        if (text.includes("WITH teacher_student_lessons")) return { rows: rows.candidates ?? [] };
        if (text.includes("l.student_id IS NULL")) return { rows: rows.attachCandidates ?? [] };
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

  it("attach-go: records the click and redirects to the attach-student panel", async () => {
    const { handlers, calls } = setup({ attachUpdate: [{ lesson_id: 200 }] });
    const res = fakeRes();
    await handlers.get("/api/next-class/attach-go/:token")!({ params: { token } }, res);
    expect(res.statusCode).toBe(302);
    expect(res.location).toBe(
      "/dashboard?utm_source=planwise&utm_medium=email&utm_campaign=attach-student#add-next-student",
    );
    expect(calls[0].text).toContain("UPDATE attach_student_emails SET clicked_at = COALESCE(clicked_at, now())");
    expect(calls[0].values).toEqual([token]);
  });

  it("attach-go: an unknown token goes to /dashboard#add-next-student", async () => {
    const { handlers } = setup({ attachUpdate: [] });
    const res = fakeRes();
    await handlers.get("/api/next-class/attach-go/:token")!({ params: { token } }, res);
    expect(res.statusCode).toBe(302);
    expect(res.location).toBe("/dashboard#add-next-student");
  });

  it("stop: opening the link only shows a button, avoids 'next lesson' wording, and changes nothing", async () => {
    const { handlers, calls } = setup({ token: [{ teacher_id: 7 }] });
    const res = fakeRes();
    await handlers.get("/api/next-class/stop/:token")!({ params: { token } }, res);
    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('method="post"');
    expect(res.body).toContain(`action="/api/next-class/stop/${token}"`);
    expect(res.body).toContain("Stop reminder emails from PlanWise ESL?");
    expect(res.body).not.toContain("next lesson");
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

  it("stop: also opts out teachers using a Day-2 attach-student token", async () => {
    const { handlers, calls } = setup({ token: [], attachToken: [{ teacher_id: 9 }] });
    const res = fakeRes();
    await handlers.get("POST /api/next-class/stop/:token")!({ params: { token } }, res);
    expect(res.statusCode).toBe(200);
    const insert = calls.find((c) => c.text.includes("INSERT INTO next_class_email_optouts"))!;
    expect(insert.values).toEqual([9]);
  });

  it("stop: an unknown token shows the same page and changes nothing", async () => {
    const known = setup({ token: [{ teacher_id: 7 }] });
    const unknown = setup({ token: [], attachToken: [] });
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

  it("preview: lists who would get both emails, with first names only, and sends nothing", async () => {
    const { handlers } = setup({
      candidates: [row({ student_name: "Ken Watanabe" })],
      attachCandidates: [attachRow()],
    });
    const res = fakeRes();
    await handlers.get("/api/admin/next-class-emails/preview")!(previewReq(), res);
    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.recipients).toEqual([
      { teacherId: 1, studentFirstName: "Ken", lessonId: 100, lessonDate: daysAgo(7).toISOString() },
    ]);
    expect(res.body.attachStudent).toEqual({
      sendingOn: false,
      startsAt: "2026-12-14T00:00:00.000Z",
      count: 1,
      recipients: [{ teacherId: 5, lessonId: 200, lessonDate: daysAgo(2.5).toISOString() }],
    });
    expect(JSON.stringify(res.body)).not.toContain("example.com");
  });
});
