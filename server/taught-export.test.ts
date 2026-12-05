// @vitest-environment node
/**
 * "Download lesson list": the taught-lessons CSV and printable page.
 * The database is faked; no real database is used.
 */
import express from "express";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  TAUGHT_LESSONS_SQL,
  buildTaughtCsv,
  buildTaughtPrintHtml,
  csvCell,
  registerTaughtExportRoutes,
  taughtExportEnabledFor,
  taughtExportUserIds,
} from "./taught-export";

const TEACHER_A = 10;
const TEACHER_B = 20;
const TEACHER_OFF = 30;

// A tiny stand-in for the three tables the query reads.
const students = [
  { id: 1, teacher_id: TEACHER_A, name: "Zoë" },
  { id: 2, teacher_id: TEACHER_A, name: "andrés" },
  { id: 3, teacher_id: TEACHER_B, name: "Bea Other" },
];
const lessons = [
  { id: 100, teacher_id: TEACHER_A, title: "Ordering food", topic: "PRIVATE-REQUEST shy student", cefr_level: "B1", created_at: new Date("2026-10-01T09:00:00Z") },
  { id: 101, teacher_id: TEACHER_A, title: "=HYPERLINK(\"http://x\")", topic: "PRIVATE-REQUEST", cefr_level: "B2", created_at: new Date("2026-10-02T09:00:00Z") },
  { id: 102, teacher_id: TEACHER_A, title: "<script>alert(1)</script> & \"Travel\"", topic: "PRIVATE-REQUEST", cefr_level: "A2", created_at: new Date("2026-10-03T09:00:00Z") },
  { id: 103, teacher_id: TEACHER_A, title: "Planned, not taught", topic: "PRIVATE-REQUEST", cefr_level: "C1", created_at: new Date("2026-10-04T09:00:00Z") },
  { id: 200, teacher_id: TEACHER_B, title: "Teacher B secret lesson", topic: "PRIVATE-REQUEST", cefr_level: "C2", created_at: new Date("2026-10-05T09:00:00Z") },
];
const studentLessons = [
  // Out of order on purpose: the export must sort them.
  { student_id: 1, lesson_id: 100, teacher_id: TEACHER_A, status: "completed", completed_at: new Date("2026-11-20T10:00:00Z") },
  { student_id: 2, lesson_id: 102, teacher_id: TEACHER_A, status: "completed", completed_at: new Date("2026-11-15T10:00:00Z") },
  { student_id: 1, lesson_id: 101, teacher_id: TEACHER_A, status: "completed", completed_at: new Date("2026-11-02T10:00:00Z") },
  { student_id: 2, lesson_id: 100, teacher_id: TEACHER_A, status: "completed", completed_at: null },
  { student_id: 2, lesson_id: 103, teacher_id: TEACHER_A, status: "assigned", completed_at: null },
  { student_id: 3, lesson_id: 200, teacher_id: TEACHER_B, status: "completed", completed_at: new Date("2026-11-01T10:00:00Z") },
  // A bad row naming teacher A but pointing at teacher B's student and lesson.
  { student_id: 3, lesson_id: 200, teacher_id: TEACHER_A, status: "completed", completed_at: new Date("2026-11-01T10:00:00Z") },
];

// Applies the same joins and filters as TAUGHT_LESSONS_SQL, without ordering.
const query = vi.fn(async (_text: string, params?: unknown[]) => {
  const [teacherId, status] = params as [number, string];
  const rows = studentLessons
    .filter((sl) => sl.teacher_id === teacherId && sl.status === status)
    .flatMap((sl) => {
      const s = students.find((x) => x.id === sl.student_id && x.teacher_id === teacherId);
      const l = lessons.find((x) => x.id === sl.lesson_id && x.teacher_id === teacherId);
      if (!s || !l) return [];
      return [{
        student_id: s.id,
        student_name: s.name,
        lesson_title: l.title,
        cefr_level: l.cefr_level,
        taught_at: sl.completed_at ?? l.created_at,
      }];
    });
  return { rows };
});

let currentUser: { id: number; isAdmin?: boolean } | null = { id: TEACHER_A };
let allowList: string | undefined = `${TEACHER_A}, ${TEACHER_B}`;

let server: Server;
let baseUrl = "";

beforeAll(async () => {
  const app = express();
  registerTaughtExportRoutes(app, {
    ensureAuthenticated: (req: any, res: any, next: any) => {
      if (!currentUser) return res.status(401).json({ message: "Unauthorized" });
      req.user = currentUser;
      next();
    },
    db: { query },
    allowList: () => allowList,
  });
  server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

beforeEach(() => {
  query.mockClear();
  currentUser = { id: TEACHER_A };
  allowList = `${TEACHER_A}, ${TEACHER_B}`;
});

const get = (path: string) => fetch(`${baseUrl}${path}`);

describe("allow-list", () => {
  it("reads numeric ids only; empty or unset means nobody", () => {
    expect([...taughtExportUserIds(" 5, 12 ,abc,,7x, 9")]).toEqual([5, 12, 9]);
    expect(taughtExportUserIds("").size).toBe(0);
    expect(taughtExportUserIds(undefined).size).toBe(0);
    expect(taughtExportEnabledFor(5, "5,6")).toBe(true);
    expect(taughtExportEnabledFor(7, "5,6")).toBe(false);
    expect(taughtExportEnabledFor(5, undefined)).toBe(false);
    expect(taughtExportEnabledFor("5", "5")).toBe(false);
  });
});

describe("flag off", () => {
  it("hides the button and answers 404 on both exports for a teacher not on the list", async () => {
    currentUser = { id: TEACHER_OFF };
    const enabled = await get("/api/teacher/taught-export/enabled");
    expect(enabled.status).toBe(200);
    expect(await enabled.json()).toEqual({ enabled: false });
    expect((await get("/api/teacher/taught-export.csv")).status).toBe(404);
    expect((await get("/api/teacher/taught-export/print")).status).toBe(404);
    expect(query).not.toHaveBeenCalled();
  });

  it("does not let admin accounts past the list", async () => {
    currentUser = { id: TEACHER_OFF, isAdmin: true };
    expect(await (await get("/api/teacher/taught-export/enabled")).json()).toEqual({ enabled: false });
    expect((await get("/api/teacher/taught-export.csv")).status).toBe(404);
  });

  it("is off for everyone when the list is empty or unset", async () => {
    for (const value of ["", undefined]) {
      allowList = value;
      expect(await (await get("/api/teacher/taught-export/enabled")).json()).toEqual({ enabled: false });
      expect((await get("/api/teacher/taught-export.csv")).status).toBe(404);
      expect((await get("/api/teacher/taught-export/print")).status).toBe(404);
    }
  });

  it("needs a login", async () => {
    currentUser = null;
    expect((await get("/api/teacher/taught-export/enabled")).status).toBe(401);
    expect((await get("/api/teacher/taught-export.csv")).status).toBe(401);
  });
});

describe("CSV", () => {
  it("is an attachment with a BOM, CRLF, a header and rows sorted by student then date", async () => {
    expect(await (await get("/api/teacher/taught-export/enabled")).json()).toEqual({ enabled: true });
    const res = await get("/api/teacher/taught-export.csv");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/csv");
    expect(res.headers.get("content-disposition")).toMatch(/^attachment; filename="[^"]+\.csv"$/);
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const text = new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes);
    expect(text.startsWith("﻿")).toBe(true);
    const lines = text.slice(1).split("\r\n");
    expect(lines[lines.length - 1]).toBe("");
    expect(lines.slice(0, -1)).toEqual([
      "Student,Lesson,Level,Date taught",
      "andrés,Ordering food,B1,2026-10-01",
      'andrés,"<script>alert(1)</script> & ""Travel""",A2,2026-11-15',
      `Zoë,"'=HYPERLINK(""http://x"")",B2,2026-11-02`,
      "Zoë,Ordering food,B1,2026-11-20",
    ]);
    expect(text).not.toContain("\n\n");
    expect(text.replace(/\r\n/g, "")).not.toContain("\n");
    // Only "We did this" lessons; never the private request.
    expect(text).not.toContain("Planned, not taught");
    expect(text).not.toContain("PRIVATE-REQUEST");
  });

  it("escapes formula-like cells", () => {
    expect(csvCell("=1+1")).toBe("'=1+1");
    expect(csvCell("+44 123")).toBe("'+44 123");
    expect(csvCell("-2")).toBe("'-2");
    expect(csvCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(csvCell("Plain, with comma")).toBe('"Plain, with comma"');
    expect(csvCell("Normal")).toBe("Normal");
    const csv = buildTaughtCsv([{ studentId: 1, studentName: "=cmd()", lessonTitle: "x", cefrLevel: "B1", taughtAt: null }]);
    expect(csv).toContain("\r\n'=cmd(),x,B1,\r\n");
  });
});

describe("printable list", () => {
  it("has one block per student, a print button hidden in print, large type, and escaped text", async () => {
    const res = await get("/api/teacher/taught-export/print");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    const html = await res.text();
    expect(html.match(/<section class="student">/g)).toHaveLength(2);
    expect(html.indexOf("<h2>andrés</h2>")).toBeGreaterThan(-1);
    expect(html.indexOf("<h2>andrés</h2>")).toBeLessThan(html.indexOf("<h2>Zoë</h2>"));
    expect(html).toContain("page-break-inside: avoid");
    expect(html).toMatch(/@media print \{[^}]*body \{[^}]*font-size: 14pt/);
    expect(html).toMatch(/\.no-print \{ display: none/);
    expect(html).toContain('class="print no-print"');
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;Travel&quot;");
    expect(html).toContain("15 November 2026");
    expect(html).not.toContain("PRIVATE-REQUEST");
  });

  it("escapes student names too", () => {
    const html = buildTaughtPrintHtml([{ studentId: 1, studentName: "<b>Ann</b>", lessonTitle: "x", cefrLevel: "B1", taughtAt: null }]);
    expect(html).toContain("<h2>&lt;b&gt;Ann&lt;/b&gt;</h2>");
  });
});

describe("ownership", () => {
  it("limits every table in the query to the logged-in teacher", async () => {
    await get("/api/teacher/taught-export.csv");
    expect(query).toHaveBeenCalledTimes(1);
    const [sql, params] = query.mock.calls[0];
    expect(sql).toBe(TAUGHT_LESSONS_SQL);
    expect(params).toEqual([TEACHER_A, "completed"]);
    expect(sql).toMatch(/sl\.teacher_id = \$1/);
    expect(sql).toMatch(/s\.teacher_id = \$1/);
    expect(sql).toMatch(/l\.teacher_id = \$1/);
    expect(sql).not.toMatch(/\btopic\b|\bnotes\b/);
  });

  it("teacher A never sees teacher B's students or lessons, and B sees only theirs", async () => {
    const a = await (await get("/api/teacher/taught-export.csv")).text();
    expect(a).not.toContain("Bea Other");
    expect(a).not.toContain("Teacher B secret lesson");
    const aPrint = await (await get("/api/teacher/taught-export/print")).text();
    expect(aPrint).not.toContain("Bea Other");

    currentUser = { id: TEACHER_B };
    const b = await (await get("/api/teacher/taught-export.csv")).text();
    expect(b).toContain("Bea Other,Teacher B secret lesson,C2,2026-11-01");
    expect(b).not.toContain("Zoë");
    expect(b).not.toContain("andrés");
    expect(b).not.toContain("Ordering food");
  });
});
