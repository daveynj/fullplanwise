import { sql } from "drizzle-orm";
import { db } from "./db";

/**
 * Where each of a teacher's students is, for the teacher home: how many
 * lessons they have, how many are made but not yet marked "We did this", how
 * many words they have learned, and when they were last taught. One query for
 * all students, so the home page can show every student's status at once.
 */
export interface StudentProgress {
  studentId: number;
  lessonCount: number;
  untaughtCount: number;
  wordCount: number;
  lastTaughtAt: string | null;
}

interface ProgressRow {
  student_id: number | string;
  lesson_count: number | string | null;
  untaught_count: number | string | null;
  word_count: number | string | null;
  last_taught_at: Date | string | null;
}

const toCount = (value: number | string | null | undefined): number => {
  const n = Number(value ?? 0);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

export function shapeStudentProgress(rows: ProgressRow[]): StudentProgress[] {
  return rows.map((row) => {
    let lastTaughtAt: string | null = null;
    if (row.last_taught_at) {
      const date = new Date(row.last_taught_at);
      lastTaughtAt = isNaN(date.getTime()) ? null : date.toISOString();
    }
    return {
      studentId: Number(row.student_id),
      lessonCount: toCount(row.lesson_count),
      untaughtCount: toCount(row.untaught_count),
      wordCount: toCount(row.word_count),
      lastTaughtAt,
    };
  });
}

export async function getStudentProgress(teacherId: number): Promise<StudentProgress[]> {
  // Lessons a student made for themselves are not ones the teacher teaches, so
  // they don't count as "not taught yet" (the same rule as the lesson maker's
  // "Did you teach it?" prompt).
  const result = await db.execute(sql`
    SELECT s.id AS student_id,
      (SELECT count(*)::int FROM student_lessons sl
        WHERE sl.student_id = s.id AND NOT sl.made_by_student) AS lesson_count,
      (SELECT count(*)::int FROM student_lessons sl
        WHERE sl.student_id = s.id AND NOT sl.made_by_student
          AND coalesce(sl.status, 'assigned') <> 'completed') AS untaught_count,
      (SELECT count(*)::int FROM student_vocabulary v WHERE v.student_id = s.id) AS word_count,
      (SELECT max(sl.completed_at) FROM student_lessons sl
        WHERE sl.student_id = s.id AND sl.status = 'completed') AS last_taught_at
    FROM students s
    WHERE s.teacher_id = ${teacherId}
  `);
  return shapeStudentProgress(result.rows as unknown as ProgressRow[]);
}
