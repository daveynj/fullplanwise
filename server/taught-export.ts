import type { Express, NextFunction, Request, Response } from "express";
import { LESSON_STATUS_DONE } from "@shared/student-page";

/**
 * "Download lesson list": for each of the teacher's students, the lessons
 * marked "We did this" (student_lessons.status = "completed"), as a CSV for
 * Excel or a printable page. Read-only.
 *
 * Switched on only for the user ids listed in TAUGHT_EXPORT_USER_IDS
 * (comma-separated). Empty or unset means nobody. Admin accounts are not
 * treated differently. For everyone else the export routes answer 404.
 *
 *   GET /api/teacher/taught-export/enabled   { enabled: boolean }
 *   GET /api/teacher/taught-export.csv
 *   GET /api/teacher/taught-export/print
 */

export const TAUGHT_EXPORT_ENV = "TAUGHT_EXPORT_USER_IDS";

export function taughtExportUserIds(raw: string | undefined): Set<number> {
  const ids = new Set<number>();
  for (const part of (raw ?? "").split(",")) {
    const trimmed = part.trim();
    if (/^\d+$/.test(trimmed)) ids.add(Number(trimmed));
  }
  return ids;
}

export function taughtExportEnabledFor(userId: unknown, raw: string | undefined = process.env[TAUGHT_EXPORT_ENV]): boolean {
  return typeof userId === "number" && Number.isInteger(userId) && taughtExportUserIds(raw).has(userId);
}

export interface TaughtLessonRow {
  studentId: number;
  studentName: string;
  lessonTitle: string;
  cefrLevel: string;
  /** When the teacher pressed "We did this"; the lesson's creation date if that is missing. */
  taughtAt: Date | string | null;
}

export interface Queryable {
  query: (text: string, params?: unknown[]) => Promise<{ rows: any[] }>;
}

// Every table is limited to the logged-in teacher ($1), so another teacher's
// students or lessons can never appear, even if an assignment row were wrong.
export const TAUGHT_LESSONS_SQL = `
  SELECT s.id AS student_id,
         s.name AS student_name,
         l.title AS lesson_title,
         l.cefr_level AS cefr_level,
         COALESCE(sl.completed_at, l.created_at) AS taught_at
    FROM student_lessons sl
    JOIN students s ON s.id = sl.student_id AND s.teacher_id = $1
    JOIN lessons l ON l.id = sl.lesson_id AND l.teacher_id = $1
   WHERE sl.teacher_id = $1
     AND sl.status = $2
   ORDER BY lower(s.name), s.id, taught_at, l.id`;

function toTime(value: Date | string | null): number {
  if (value === null || value === undefined) return Number.POSITIVE_INFINITY;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time;
}

/** Student name (A to Z, ignoring case), then date taught, oldest first. */
export function sortTaughtRows(rows: TaughtLessonRow[]): TaughtLessonRow[] {
  return [...rows].sort((a, b) => {
    const byName = a.studentName.localeCompare(b.studentName, "en", { sensitivity: "base" });
    if (byName !== 0) return byName;
    if (a.studentId !== b.studentId) return a.studentId - b.studentId;
    return toTime(a.taughtAt) - toTime(b.taughtAt);
  });
}

export async function loadTaughtLessons(db: Queryable, teacherId: number): Promise<TaughtLessonRow[]> {
  const { rows } = await db.query(TAUGHT_LESSONS_SQL, [teacherId, LESSON_STATUS_DONE]);
  return sortTaughtRows(
    rows.map((row) => ({
      studentId: Number(row.student_id),
      studentName: String(row.student_name ?? ""),
      lessonTitle: String(row.lesson_title ?? ""),
      cefrLevel: String(row.cefr_level ?? ""),
      taughtAt: row.taught_at ?? null,
    })),
  );
}

/** YYYY-MM-DD, which Excel reads as a date in any locale. */
export function isoDate(value: Date | string | null): string {
  if (value === null || value === undefined) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

/** "5 December 2026" for the printed page. */
export function longDate(value: Date | string | null): string {
  if (value === null || value === undefined) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** One CSV cell: formula-like text gets a leading quote; quotes doubled when needed. */
export function csvCell(value: string): string {
  let text = value;
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[",\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

export const CSV_HEADER = ["Student", "Lesson", "Level", "Date taught"];

/** UTF-8 BOM so Excel shows accented names correctly; CRLF line endings. */
export function buildTaughtCsv(rows: TaughtLessonRow[]): string {
  const lines = [CSV_HEADER, ...sortTaughtRows(rows).map((row) => [
    row.studentName,
    row.lessonTitle,
    row.cefrLevel,
    isoDate(row.taughtAt),
  ])].map((cells) => cells.map(csvCell).join(","));
  return `﻿${lines.join("\r\n")}\r\n`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildTaughtPrintHtml(rows: TaughtLessonRow[]): string {
  const groups: { name: string; rows: TaughtLessonRow[] }[] = [];
  let lastId: number | null = null;
  for (const row of sortTaughtRows(rows)) {
    if (row.studentId !== lastId) {
      groups.push({ name: row.studentName, rows: [] });
      lastId = row.studentId;
    }
    groups[groups.length - 1].rows.push(row);
  }

  const blocks = groups.map((group) => `
  <section class="student">
    <h2>${escapeHtml(group.name)}</h2>
    <table>
      <thead><tr><th>Lesson</th><th>Level</th><th>Date</th></tr></thead>
      <tbody>
${group.rows.map((row) => `        <tr><td>${escapeHtml(row.lessonTitle)}</td><td>${escapeHtml(row.cefrLevel)}</td><td>${escapeHtml(longDate(row.taughtAt))}</td></tr>`).join("\n")}
      </tbody>
    </table>
  </section>`).join("\n");

  const empty = groups.length === 0
    ? `\n  <p>No lessons marked "We did this" yet. When you press "We did this" after a class, the lesson appears here.</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lessons taught</title>
<style>
  body { font-family: Georgia, "Times New Roman", serif; font-size: 16px; line-height: 1.5; color: #111; margin: 24px auto; max-width: 900px; padding: 0 16px; }
  h1 { font-size: 26px; margin: 0 0 4px; }
  h2 { font-size: 21px; margin: 0 0 8px; }
  .intro { margin: 0 0 24px; }
  .student { margin: 0 0 28px; page-break-inside: avoid; break-inside: avoid; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #999; vertical-align: top; }
  th { border-bottom: 2px solid #111; }
  td:nth-child(2), th:nth-child(2) { width: 70px; }
  td:nth-child(3), th:nth-child(3) { width: 180px; }
  .print { font: inherit; font-size: 16px; padding: 8px 18px; margin: 0 0 20px; cursor: pointer; }
  @media print {
    body { font-size: 14pt; margin: 0; max-width: none; }
    h1 { font-size: 20pt; }
    h2 { font-size: 17pt; }
    .no-print { display: none !important; }
  }
</style>
</head>
<body>
  <button type="button" class="print no-print" onclick="window.print()">Print</button>
  <h1>Lessons taught</h1>
  <p class="intro">Each lesson you marked "We did this", by student.</p>${empty}${blocks}
</body>
</html>
`;
}

export interface TaughtExportDeps {
  ensureAuthenticated: (req: Request, res: Response, next: NextFunction) => void;
  db: Queryable;
  /** The raw allow-list; read on each request (defaults to the environment variable). */
  allowList?: () => string | undefined;
}

export function registerTaughtExportRoutes(app: Express, deps: TaughtExportDeps): void {
  const allowList = deps.allowList ?? (() => process.env[TAUGHT_EXPORT_ENV]);
  const userIdOf = (req: Request) => (req.user as { id?: unknown } | undefined)?.id;

  app.get("/api/teacher/taught-export/enabled", deps.ensureAuthenticated, (req, res) => {
    res.set("Cache-Control", "private, no-store");
    res.json({ enabled: taughtExportEnabledFor(userIdOf(req), allowList()) });
  });

  const exportRoute = (format: "csv" | "print") => async (req: Request, res: Response) => {
    const teacherId = userIdOf(req);
    if (!taughtExportEnabledFor(teacherId, allowList())) {
      return res.status(404).json({ message: "Not found" });
    }
    try {
      const rows = await loadTaughtLessons(deps.db, teacherId as number);
      res.set("Cache-Control", "private, no-store");
      res.set("X-Robots-Tag", "noindex, nofollow");
      if (format === "csv") {
        res.set("Content-Type", "text/csv; charset=utf-8");
        res.set("Content-Disposition", 'attachment; filename="lessons-taught.csv"');
        return res.send(buildTaughtCsv(rows));
      }
      res.set("Content-Type", "text/html; charset=utf-8");
      return res.send(buildTaughtPrintHtml(rows));
    } catch (error) {
      console.error("Error building the lesson list:", error);
      return res.status(500).json({ message: "Could not build the lesson list. Please try again." });
    }
  };

  app.get("/api/teacher/taught-export.csv", deps.ensureAuthenticated, exportRoute("csv"));
  app.get("/api/teacher/taught-export/print", deps.ensureAuthenticated, exportRoute("print"));
}
