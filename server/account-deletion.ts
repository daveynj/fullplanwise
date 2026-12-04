import { sql } from "drizzle-orm";
import { db } from "./db";

/**
 * Real deletion of a student, or of a whole teacher account.
 *
 * Everything runs in one transaction, so a failure leaves the data as it was.
 * Several tables are created lazily at start-up (`CREATE TABLE IF NOT EXISTS`),
 * so each one is checked for first: a table that doesn't exist yet holds
 * nothing, and a failing statement would otherwise cancel the whole transaction.
 *
 * Every table that holds a student_id, a teacher_id or a user_id is listed
 * here. When you add a table like that, add it to the lists below.
 */

/** Tables keyed by student_id: delete the rows whose student is being removed. */
export const STUDENT_KEYED_TABLES = [
  "student_practice_log",
  "student_vocabulary",
  "student_lessons",
  "student_ideas",
  "student_lesson_jobs",
  "library_lesson_assignments",
  "known_word_checks",
  "teacher_feedback",
  "next_class_emails",
] as const;

/** Tables keyed by the teacher (teacher_id or user_id) alone. */
export const TEACHER_KEYED_TABLES: ReadonlyArray<{ table: string; column: string }> = [
  { table: "teacher_feedback", column: "user_id" },
  { table: "cancel_reasons", column: "user_id" },
  { table: "next_class_emails", column: "teacher_id" },
  { table: "next_class_email_optouts", column: "teacher_id" },
  { table: "attach_student_emails", column: "teacher_id" },
  { table: "student_ideas", column: "teacher_id" },
  { table: "student_lesson_jobs", column: "teacher_id" },
  { table: "student_lessons", column: "teacher_id" },
  { table: "library_lesson_assignments", column: "teacher_id" },
  { table: "lesson_generation_attempts", column: "teacher_id" },
  { table: "lesson_generation_jobs", column: "teacher_id" },
];

const ALL_TABLES = [
  ...STUDENT_KEYED_TABLES,
  ...TEACHER_KEYED_TABLES.map((t) => t.table),
  "class_events",
  "session",
];

type Tx = Pick<typeof db, "execute">;
type Database = { transaction: <T>(fn: (tx: Tx) => Promise<T>) => Promise<T> };

async function existingTables(tx: Tx): Promise<Set<string>> {
  const names = Array.from(new Set(ALL_TABLES));
  const result = await tx.execute(sql`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = current_schema() AND table_name IN (${sql.join(names.map((n) => sql`${n}`), sql`, `)})
  `);
  return new Set((result.rows as Array<{ table_name: string }>).map((r) => r.table_name));
}

/** `DELETE FROM <table> WHERE <column> IN (<ids>)`, built from fixed names only. */
function deleteWhere(table: string, column: string, ids: ReturnType<typeof sql>) {
  return sql`DELETE FROM ${sql.raw(table)} WHERE ${sql.raw(column)} IN (${ids})`;
}

/**
 * Deletes one student and everything about them, for their teacher. The
 * teacher's lessons stay (they are the teacher's own work) but no longer point
 * at the student. Removing the row also switches off the student's page link,
 * which is looked up in the students table.
 */
export async function deleteStudentData(teacherId: number, studentId: number, database: Database = db as unknown as Database): Promise<boolean> {
  return database.transaction(async (tx) => {
    const owned = await tx.execute(sql`SELECT id FROM students WHERE id = ${studentId} AND teacher_id = ${teacherId}`);
    if (owned.rows.length === 0) return false;
    const have = await existingTables(tx);
    const ids = sql`${studentId}`;
    for (const table of STUDENT_KEYED_TABLES) {
      if (have.has(table)) await tx.execute(deleteWhere(table, "student_id", ids));
    }
    await tx.execute(sql`UPDATE lessons SET student_id = NULL WHERE student_id = ${studentId} AND teacher_id = ${teacherId}`);
    const deleted = await tx.execute(sql`DELETE FROM students WHERE id = ${studentId} AND teacher_id = ${teacherId} RETURNING id`);
    return deleted.rows.length > 0;
  });
}

/**
 * Deletes a teacher account and everything it owns: students and all their
 * data, lessons, usage records, feedback and sessions. Lessons published in the
 * public library are kept for the library: they lose their link to any student
 * and move to the first admin account (the lesson table needs an owner).
 * Admins are refused here.
 */
export async function deleteAccountData(userId: number, database: Database = db as unknown as Database): Promise<"deleted" | "not_found" | "admin"> {
  return database.transaction(async (tx) => {
    const found = await tx.execute(sql`SELECT is_admin FROM users WHERE id = ${userId}`);
    const row = found.rows[0] as { is_admin?: boolean } | undefined;
    if (!row) return "not_found";
    if (row.is_admin) return "admin";

    const have = await existingTables(tx);
    const myStudents = sql`SELECT id FROM students WHERE teacher_id = ${userId}`;
    const myLessons = sql`SELECT id FROM lessons WHERE teacher_id = ${userId} AND is_public = false`;

    // Student-keyed rows (this also covers other tables' rows for these students).
    for (const table of STUDENT_KEYED_TABLES) {
      if (have.has(table)) await tx.execute(deleteWhere(table, "student_id", myStudents));
    }
    // Rows that belong to the lessons about to be deleted.
    for (const table of ["class_events", "known_word_checks", "next_class_emails", "student_lessons"]) {
      if (have.has(table)) await tx.execute(deleteWhere(table, "lesson_id", myLessons));
    }
    // Rows keyed by the teacher alone.
    for (const { table, column } of TEACHER_KEYED_TABLES) {
      if (have.has(table)) await tx.execute(sql`DELETE FROM ${sql.raw(table)} WHERE ${sql.raw(column)} = ${userId}`);
    }
    await tx.execute(sql`DELETE FROM students WHERE teacher_id = ${userId}`);
    // Public library lessons stay, handed to the first admin.
    await tx.execute(sql`
      UPDATE lessons
      SET student_id = NULL,
          teacher_id = COALESCE((SELECT id FROM users WHERE is_admin = true ORDER BY id LIMIT 1), teacher_id)
      WHERE teacher_id = ${userId} AND is_public = true
    `);
    await tx.execute(sql`DELETE FROM lessons WHERE teacher_id = ${userId} AND is_public = false`);
    if (have.has("session")) {
      await tx.execute(sql`DELETE FROM session WHERE (sess::jsonb)->'passport'->>'user' = ${String(userId)}`);
    }
    const gone = await tx.execute(sql`DELETE FROM users WHERE id = ${userId} AND is_admin = false RETURNING id`);
    return gone.rows.length > 0 ? "deleted" : "not_found";
  });
}
