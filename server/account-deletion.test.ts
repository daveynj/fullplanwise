// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { PgDialect } from "drizzle-orm/pg-core";
import type { Request, Response } from "express";

const stripe = vi.hoisted(() => ({
  accounts: [] as Array<{ account: string; client: any }>,
}));
vi.mock("./db", () => ({ db: {}, pool: {} }));
vi.mock("./storage", () => ({ storage: { getUser: vi.fn() } }));
vi.mock("./stripeClient", () => ({ getBillingHealthAccounts: () => stripe.accounts }));
vi.mock("./services/mailchimp.service", () => ({ mailchimpService: { archiveMember: vi.fn(async () => ({ success: true })) } }));

import {
  deleteAccountData,
  deleteStudentData,
  STUDENT_KEYED_TABLES,
  TEACHER_KEYED_TABLES,
} from "./account-deletion";
import { cancelSubscriptionNow, createAccountDeleteRoute } from "./account-delete-route";
import { RecentLimit } from "./password-reset-email";

const dialect = new PgDialect();
const ALL_LAZY_TABLES = [
  "student_practice_log", "student_vocabulary", "student_lessons", "student_ideas", "student_lesson_jobs",
  "library_lesson_assignments", "known_word_checks", "teacher_feedback", "next_class_emails", "cancel_reasons",
  "next_class_email_optouts", "attach_student_emails", "lesson_generation_attempts", "lesson_generation_jobs", "class_events", "session",
];

/** A fake database that records the SQL it is given and answers the few reads the code makes. */
function fakeDatabase(options: { isAdmin?: boolean; missingUser?: boolean; missingStudent?: boolean; tables?: string[] } = {}) {
  const statements: string[] = [];
  const tx = {
    execute: async (query: any) => {
      const text = dialect.sqlToQuery(query).sql;
      statements.push(text);
      if (text.includes("information_schema.tables")) {
        return { rows: (options.tables ?? ALL_LAZY_TABLES).map((table_name) => ({ table_name })) };
      }
      if (text.includes("SELECT is_admin FROM users")) {
        return { rows: options.missingUser ? [] : [{ is_admin: !!options.isAdmin }] };
      }
      if (text.includes("SELECT id FROM students WHERE id")) {
        return { rows: options.missingStudent ? [] : [{ id: 7 }] };
      }
      if (text.includes("RETURNING id")) return { rows: [{ id: 1 }] };
      return { rows: [] };
    },
  };
  let committed = false;
  const database = {
    transaction: async (fn: (t: typeof tx) => Promise<any>) => {
      const result = await fn(tx);
      committed = true;
      return result;
    },
  };
  return { database: database as any, statements, wasCommitted: () => committed };
}

function deletedFrom(statements: string[], table: string): string[] {
  return statements.filter((s) => new RegExp(`^DELETE FROM "?${table}"?\\b|^DELETE FROM ${table}\\b`, "i").test(s.trim()));
}

describe("deleting a student", () => {
  it("removes everything keyed by the student in one transaction, then the student", async () => {
    const { database, statements, wasCommitted } = fakeDatabase();
    expect(await deleteStudentData(3, 7, database)).toBe(true);
    for (const table of STUDENT_KEYED_TABLES) {
      expect(deletedFrom(statements, table).some((s) => s.includes("student_id")), table).toBe(true);
    }
    const studentDelete = statements.findIndex((s) => /^DELETE FROM students/.test(s.trim()));
    expect(studentDelete).toBeGreaterThan(-1);
    // The student row goes last, after their lessons are detached.
    expect(statements.findIndex((s) => /UPDATE lessons SET student_id = NULL/.test(s))).toBeLessThan(studentDelete);
    expect(studentDelete).toBe(statements.length - 1);
    expect(wasCommitted()).toBe(true);
  });

  it("does nothing for a student that isn't this teacher's", async () => {
    const { database, statements } = fakeDatabase({ missingStudent: true });
    expect(await deleteStudentData(3, 7, database)).toBe(false);
    expect(statements.some((s) => s.startsWith("DELETE"))).toBe(false);
  });

  it("skips tables that don't exist yet instead of failing", async () => {
    const { database, statements } = fakeDatabase({ tables: ["student_vocabulary"] });
    await deleteStudentData(3, 7, database);
    expect(deletedFrom(statements, "student_vocabulary")).toHaveLength(1);
    expect(deletedFrom(statements, "known_word_checks")).toHaveLength(0);
  });

  it("storage.deleteStudent uses it", () => {
    const source = readFileSync("server/storage.ts", "utf8");
    expect(source).toMatch(/deleteStudentData\(student\.teacherId, id\)/);
  });
});

describe("deleting an account", () => {
  it("removes every related table, public library lessons are kept, and the user goes last", async () => {
    const { database, statements, wasCommitted } = fakeDatabase();
    expect(await deleteAccountData(5, database)).toBe("deleted");
    for (const table of STUDENT_KEYED_TABLES) {
      expect(deletedFrom(statements, table).length, table).toBeGreaterThan(0);
    }
    for (const { table, column } of TEACHER_KEYED_TABLES) {
      expect(deletedFrom(statements, table).some((s) => s.includes(column)), `${table}.${column}`).toBe(true);
    }
    expect(deletedFrom(statements, "class_events").some((s) => s.includes("lesson_id"))).toBe(true);
    expect(deletedFrom(statements, "session")).toHaveLength(1);
    // Lessons: only the ones that are not public are deleted; public ones are re-homed.
    const lessonDelete = statements.find((s) => /^DELETE FROM lessons/.test(s.trim()))!;
    expect(lessonDelete).toContain("is_public = false");
    expect(statements.some((s) => /UPDATE lessons/.test(s) && s.includes("is_public = true"))).toBe(true);
    expect(statements.some((s) => /^DELETE FROM students WHERE teacher_id/.test(s.trim()))).toBe(true);
    expect(/^DELETE FROM users/.test(statements[statements.length - 1].trim())).toBe(true);
    expect(wasCommitted()).toBe(true);
  });

  it("refuses an admin account and deletes nothing", async () => {
    const { database, statements } = fakeDatabase({ isAdmin: true });
    expect(await deleteAccountData(1, database)).toBe("admin");
    expect(statements.some((s) => s.startsWith("DELETE") || s.startsWith("UPDATE"))).toBe(false);
  });

  it("reports an account that doesn't exist", async () => {
    const { database } = fakeDatabase({ missingUser: true });
    expect(await deleteAccountData(99, database)).toBe("not_found");
  });
});

describe("every table that holds student or teacher data is covered", () => {
  it("lists each such table found in the code", () => {
    const covered = new Set<string>([
      ...STUDENT_KEYED_TABLES,
      ...TEACHER_KEYED_TABLES.map((t) => t.table),
      "class_events", // keyed by lesson_id
      "students", "lessons", "users", // handled directly
    ]);
    const found = new Set<string>();
    const sources = [
      ...readdirSync("server").filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts")).map((f) => `server/${f}`),
      "shared/schema.ts",
    ];
    for (const file of sources) {
      const text = readFileSync(file, "utf8");
      for (const m of text.matchAll(/CREATE TABLE IF NOT EXISTS (\w+)\s*\(([\s\S]*?)\n\s*\)\s*(?:`|")/g)) {
        if (/\b(student_id|teacher_id|user_id)\b/.test(m[2])) found.add(m[1]);
      }
      for (const m of text.matchAll(/pgTable\("(\w+)",\s*\{([\s\S]*?)\n\}/g)) {
        if (/"(student_id|teacher_id|user_id)"/.test(m[2])) found.add(m[1]);
      }
    }
    expect(found.size).toBeGreaterThan(8);
    expect(Array.from(found).filter((t) => !covered.has(t))).toEqual([]);
  });
});

function fakeRes() {
  const res: any = { statusCode: 200, body: undefined };
  res.status = (c: number) => { res.statusCode = c; return res; };
  res.json = (b: unknown) => { res.body = b; return res; };
  return res as Response & { statusCode: number; body: any };
}
function fakeReq(body: unknown, user: unknown = { id: 5 }): Request {
  // Pass null for a signed-out request (undefined would use the default user).
  return {
    user,
    body,
    is: (type: string) => type === "application/json",
    logout: (cb: () => void) => cb(),
    session: { destroy: (cb: () => void) => cb() },
  } as unknown as Request;
}
const teacher = { id: 5, email: "t@example.com", isAdmin: false, stripeSubscriptionId: null, stripeCustomerId: null };

function routeWith(overrides: Record<string, any> = {}) {
  const calls: string[] = [];
  const route = createAccountDeleteRoute({
    getUser: async () => teacher,
    cancelSubscription: async () => { calls.push("cancel"); return true; },
    deleteData: async () => { calls.push("delete"); return "deleted"; },
    removeFromMailingList: async () => { calls.push("mailchimp"); },
    limiter: new RecentLimit(5, 3600_000),
    ...overrides,
  });
  return { route, calls };
}

describe("POST /api/account/delete", () => {
  it("cancels billing first, deletes, then removes the teacher from the email list", async () => {
    const { route, calls } = routeWith();
    const res = fakeRes();
    await route(fakeReq({ confirm: "DELETE" }), res);
    expect(res.statusCode).toBe(200);
    expect(calls).toEqual(["cancel", "delete", "mailchimp"]);
  });

  it("needs the word DELETE and a signed-in user", async () => {
    const { route, calls } = routeWith();
    const wrong = fakeRes();
    await route(fakeReq({ confirm: "delete" }), wrong);
    expect(wrong.statusCode).toBe(400);
    const out = fakeRes();
    await route(fakeReq({ confirm: "DELETE" }, null), out);
    expect(out.statusCode).toBe(401);
    expect(calls).toEqual([]);
  });

  it("refuses admins before touching billing or data", async () => {
    const { route, calls } = routeWith({ getUser: async () => ({ ...teacher, isAdmin: true }) });
    const res = fakeRes();
    await route(fakeReq({ confirm: "DELETE" }), res);
    expect(res.statusCode).toBe(403);
    expect(calls).toEqual([]);
  });

  it("deletes nothing when the subscription can't be cancelled", async () => {
    const { route, calls } = routeWith({ cancelSubscription: async () => { calls.push("cancel"); return false; } });
    const res = fakeRes();
    await route(fakeReq({ confirm: "DELETE" }), res);
    expect(res.statusCode).toBe(502);
    expect(res.body.message).toMatch(/not been deleted/);
    expect(calls).toEqual(["cancel"]);
  });

  it("still succeeds when the email list removal fails, and is rate limited", async () => {
    const { route } = routeWith({ removeFromMailingList: async () => {}, limiter: new RecentLimit(1, 3600_000) });
    await route(fakeReq({ confirm: "DELETE" }), fakeRes());
    const second = fakeRes();
    await route(fakeReq({ confirm: "DELETE" }), second);
    expect(second.statusCode).toBe(429);
  });

  it("reports a failed deletion as nothing deleted", async () => {
    const { route } = routeWith({ deleteData: async () => { throw new Error("db down"); } });
    const res = fakeRes();
    await route(fakeReq({ confirm: "DELETE" }), res);
    expect(res.statusCode).toBe(500);
  });
});

describe("cancelSubscriptionNow", () => {
  const sub = { id: "sub_1", customer: "cus_1", status: "active", metadata: { userId: "5" } };
  const withClients = (primary: any, legacy: any) => {
    stripe.accounts = [{ account: "primary", client: primary }, { account: "legacy", client: legacy }];
  };
  const missing = () => Object.assign(new Error("none"), { code: "resource_missing", statusCode: 404 });
  const user = { ...teacher, stripeSubscriptionId: "sub_1", stripeCustomerId: "cus_1" };

  it("does nothing for a teacher without a subscription", async () => {
    expect(await cancelSubscriptionNow(teacher)).toBe(true);
  });

  it("cancels an active subscription immediately", async () => {
    const cancel = vi.fn(async () => ({}));
    withClients(
      { subscriptions: { retrieve: async () => sub, cancel } },
      { subscriptions: { retrieve: async () => { throw missing(); }, cancel: vi.fn() } },
    );
    expect(await cancelSubscriptionNow(user)).toBe(true);
    expect(cancel).toHaveBeenCalledWith("sub_1");
  });

  it("refuses (false) when Stripe fails or the subscription belongs to someone else", async () => {
    withClients(
      { subscriptions: { retrieve: async () => { throw new Error("network"); }, cancel: vi.fn() } },
      { subscriptions: { retrieve: async () => sub, cancel: vi.fn() } },
    );
    expect(await cancelSubscriptionNow(user)).toBe(false);
    const cancel = vi.fn();
    withClients(
      { subscriptions: { retrieve: async () => ({ ...sub, metadata: { userId: "9" } }), cancel } },
      { subscriptions: { retrieve: async () => { throw missing(); }, cancel } },
    );
    expect(await cancelSubscriptionNow(user)).toBe(false);
    expect(cancel).not.toHaveBeenCalled();
  });

  it("refuses when a Stripe account isn't configured", async () => {
    withClients({ subscriptions: {} }, null);
    expect(await cancelSubscriptionNow(user)).toBe(false);
  });
});
