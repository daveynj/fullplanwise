import { sql } from "drizzle-orm";
import { db } from "./db";
import { readingParagraphsOf, targetWordsOf } from "@shared/lesson-words";

/**
 * The teacher-only note on a student's lesson that shows the memory working:
 * how many words from the student's earlier lessons this one builds on (not
 * re-taught), and which of them came back in the reading. Worked out when the
 * teacher opens the lesson, never stored in the lesson, so a lesson published
 * later can't carry anything about the student.
 */

export interface StudentMemoryNote {
  studentName: string;
  /** Words the student had met before this lesson (earlier lessons and their word list). */
  earlierWords: number;
  /** Earlier words that appear in this lesson's reading, up to 8. */
  reusedInReading: string[];
  /** The earlier words by name, most recent lessons first, up to EARLIER_WORD_LIST_LIMIT. */
  earlierWordList: string[];
}

export { targetWordsOf };

function readingTextOf(content: unknown): string {
  return readingParagraphsOf(content).join(" ");
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The most earlier words named in one note. */
export const EARLIER_WORD_LIST_LIMIT = 40;

/**
 * Pure: which earlier words this lesson builds on. Earlier words that are
 * also this lesson's target words are left out (they are being taught again,
 * not reused).
 */
export function buildMemoryNote(content: unknown, earlierWords: string[], studentName: string): StudentMemoryNote {
  const targets = new Set(targetWordsOf(content).map((w) => w.toLowerCase()));
  const earlier = [...new Set(earlierWords.map((w) => w.trim()).filter(Boolean).map((w) => w.toLowerCase()))]
    .filter((w) => !targets.has(w));
  const reading = readingTextOf(content).toLowerCase();
  const reused = earlier.filter((w) => new RegExp(`(^|[^a-z])${escapeRegExp(w)}([^a-z]|$)`).test(reading)).slice(0, 8);
  return { studentName, earlierWords: earlier.length, reusedInReading: reused, earlierWordList: earlier.slice(0, EARLIER_WORD_LIST_LIMIT) };
}

/** The note for a lesson the teacher owns, or null when it isn't a student's lesson. */
export async function studentMemoryNoteFor(lessonId: number, teacherId: number): Promise<StudentMemoryNote | null> {
  const lessonRows = await db.execute(sql`
    SELECT l.id, l.student_id, l.created_at, l.content, s.name AS student_name
    FROM lessons l JOIN students s ON s.id = l.student_id AND s.teacher_id = l.teacher_id
    WHERE l.id = ${lessonId} AND l.teacher_id = ${teacherId}
  `);
  const lesson = lessonRows.rows[0] as { student_id: number; created_at: Date; content: unknown; student_name: string } | undefined;
  if (!lesson) return null;

  const [wordList, earlierLessons] = await Promise.all([
    db.execute(sql`
      SELECT word FROM student_vocabulary
      WHERE student_id = ${lesson.student_id} AND learned_at < ${lesson.created_at}
    `),
    db.execute(sql`
      SELECT content FROM lessons
      WHERE student_id = ${lesson.student_id} AND teacher_id = ${teacherId} AND created_at < ${lesson.created_at}
      ORDER BY created_at DESC LIMIT 30
    `),
  ]);
  // Lessons first (newest first), then the rest of the word list, so the
  // words named in the note are the ones the teacher saw most recently.
  const earlier = [
    ...(earlierLessons.rows as Array<{ content: unknown }>).flatMap((r) => targetWordsOf(r.content)),
    ...(wordList.rows as Array<{ word: string }>).map((r) => r.word),
  ];
  return buildMemoryNote(lesson.content, earlier, lesson.student_name);
}
