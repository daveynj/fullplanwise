/**
 * Finds lessons marked done for a student ("We did this") whose words never
 * reached the student's word list, and adds them.
 *
 * Before 30 October 2026 a lesson's words were saved when it was given to a
 * student, and a failure there was only logged. The start-up step that
 * introduced "We did this" then marked every earlier lesson done, so a few
 * finished lessons have no words on the student's page. A lesson marked done
 * since then always has its words saved first.
 *
 * Usage (prints counts only, never names or lesson topics):
 *   npx tsx scripts/backfill-taught-lesson-words.ts                 # dry run: count only
 *   npx tsx scripts/backfill-taught-lesson-words.ts --teacher 1     # dry run for one teacher
 *   npx tsx scripts/backfill-taught-lesson-words.ts --apply         # add the missing words
 *
 * Safe to run twice: a lesson that now has words in the student's list is
 * skipped. Words the student already has (from another lesson, or marked as
 * known) are not added again, the same as "We did this".
 */
import { pool } from "../server/db";
import { storage } from "../server/storage";
import { lessonWordDetails } from "../server/lesson-word-details";
import { LESSON_STATUS_DONE } from "../shared/student-page";

const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const teacherArg = args.indexOf("--teacher");
const TEACHER_ID = teacherArg >= 0 ? Number(args[teacherArg + 1]) : null;
if (TEACHER_ID !== null && !Number.isInteger(TEACHER_ID)) {
  console.error("--teacher needs a teacher's numeric id");
  process.exit(1);
}

async function main() {
  // One row per student and lesson, oldest first, so that a word taught in
  // two of these lessons goes with the earlier one.
  const { rows } = await pool.query<{ student_id: number; lesson_id: number; teacher_id: number }>(
    `SELECT sl.student_id, sl.lesson_id, min(sl.teacher_id) AS teacher_id
       FROM student_lessons sl
       JOIN lessons l ON l.id = sl.lesson_id
      WHERE sl.status = $1
        AND ($2::int IS NULL OR sl.teacher_id = $2)
        AND NOT EXISTS (
          SELECT 1 FROM student_vocabulary v
           WHERE v.student_id = sl.student_id AND v.lesson_id = sl.lesson_id)
      GROUP BY sl.student_id, sl.lesson_id
      ORDER BY min(coalesce(sl.completed_at, sl.assigned_at)), sl.lesson_id`,
    [LESSON_STATUS_DONE, TEACHER_ID],
  );

  const known = new Map<number, Set<string>>();
  const knownWords = async (studentId: number) => {
    let words = known.get(studentId);
    if (!words) {
      words = new Set((await storage.getStudentVocabulary(studentId)).map((v) => v.word.trim().toLowerCase()));
      known.set(studentId, words);
    }
    return words;
  };

  let teachingWords = 0;
  let wordsToAdd = 0;
  const students = new Set<number>();
  const teachers = new Set<number>();
  for (const row of rows) {
    const terms = (await lessonWordDetails(row.lesson_id)).map((d) => d.term.trim().toLowerCase());
    if (terms.length === 0) continue;
    teachingWords++;
    students.add(row.student_id);
    teachers.add(row.teacher_id);
    if (APPLY) {
      wordsToAdd += await storage.extractAndSaveVocabulary(row.student_id, row.lesson_id);
    } else {
      const have = await knownWords(row.student_id);
      for (const term of terms) {
        if (have.has(term)) continue;
        have.add(term);
        wordsToAdd++;
      }
    }
  }

  console.log(
    `Finished lessons with no words in the student's list: ${rows.length}` +
      (TEACHER_ID !== null ? ` (teacher ${TEACHER_ID})` : "") + "\n" +
      `  of these, lessons that teach words: ${teachingWords}` +
      ` (${students.size} students, ${teachers.size} teachers)\n` +
      `  words ${APPLY ? "added" : "to add"}: ${wordsToAdd}` +
      (APPLY ? "" : "\nDry run: nothing was written. Run again with --apply to add them."),
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
