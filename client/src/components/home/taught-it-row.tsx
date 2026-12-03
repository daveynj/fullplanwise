import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMarkLessonDone, WORDS_ADDED_EXPLANATION } from "@/components/lesson/student-lesson-finish";

/** One row of GET /api/taught-it (server/class-loop.ts). */
export interface TaughtItLesson {
  assignmentId: number;
  lessonId: number;
  studentId: number;
  studentName: string;
  lessonTitle: string;
  assignedAt: string | null;
}

/** The line under the heading: names the student when every lesson is for one student. */
export function taughtItWhy(lessons: Pick<TaughtItLesson, "studentId" | "studentName">[]): string {
  const ids = new Set(lessons.map((l) => l.studentId));
  const name = lessons[0]?.studentName?.trim();
  return ids.size === 1 && name
    ? `Marking it saves ${name}’s new words, so the next lesson avoids re-teaching them.`
    : "Marking it saves your student’s new words, so the next lesson avoids re-teaching them.";
}

const shortDate = (value: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  return isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

/**
 * The teacher home's "Taught it?" row: lessons made for a student at least
 * 12 hours ago that aren't marked "We did this" yet, newest first, five at
 * most. One click marks each; with two or more, one click marks them all.
 * Nothing shows when there is nothing to mark.
 */
export function TaughtItRow() {
  const { data: lessons = [] } = useQuery<TaughtItLesson[]>({ queryKey: ["/api/taught-it"], retry: false });
  const mark = useMarkLessonDone("home_taught_it");
  const markAll = useMarkLessonDone("home_taught_it_all");
  const [saved, setSaved] = useState<number | null>(null);
  const [allPending, setAllPending] = useState(false);
  const [failed, setFailed] = useState(false);

  if (lessons.length === 0) {
    return saved !== null ? (
      <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm text-emerald-900" role="status">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div>
          <p>
            All marked. {saved > 0 ? `${saved} new ${saved === 1 ? "word" : "words"} saved.` : "The word lists are up to date."}
          </p>
          {saved > 0 && <p className="mt-0.5 text-xs text-emerald-900/80">{WORDS_ADDED_EXPLANATION}</p>}
        </div>
      </div>
    ) : null;
  }

  const one = (lesson: TaughtItLesson) => {
    setFailed(false);
    mark.mutate(
      { assignmentId: lesson.assignmentId, studentId: lesson.studentId, lessonId: lesson.lessonId },
      {
        onSuccess: (result) => setSaved((n) => (n ?? 0) + (result?.wordsAdded ?? 0)),
        onError: () => setFailed(true),
      },
    );
  };

  const all = async () => {
    setFailed(false);
    setAllPending(true);
    let words = 0;
    try {
      // One at a time: each adds that lesson's words to the student's list.
      for (const lesson of lessons) {
        const result = await markAll.mutateAsync({ assignmentId: lesson.assignmentId, studentId: lesson.studentId, lessonId: lesson.lessonId });
        words += result?.wordsAdded ?? 0;
      }
    } catch {
      setFailed(true);
    } finally {
      setSaved((n) => (n ?? 0) + words);
      setAllPending(false);
    }
  };

  const busy = mark.isPending || allPending;

  return (
    <section aria-labelledby="taught-it-h" className="rounded-2xl border border-[#EADFC2] bg-[#FBF7EC] px-6 py-5" data-testid="taught-it">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="taught-it-h" className="text-base font-semibold text-brand-navy">Taught it?</h2>
          <p className="text-sm text-[#4A3B12]">{taughtItWhy(lessons)}</p>
        </div>
        {lessons.length >= 2 && (
          <Button type="button" size="sm" variant="brand" onClick={all} disabled={busy}>
            {allPending ? "Saving…" : "Mark all as taught"}
          </Button>
        )}
      </div>
      <ul className="mt-3 flex flex-col divide-y divide-[#EADFC2]">
        {lessons.map((lesson) => (
          <li key={lesson.assignmentId} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
            <span className="min-w-0 flex-1">
              <Link href={`/lessons/${lesson.lessonId}`} className="block truncate text-[15px] font-semibold text-brand-navy hover:underline">
                {lesson.lessonTitle || "Untitled lesson"}
              </Link>
              <span className="text-[13px] text-[#5B6473]">
                {lesson.studentName}
                {shortDate(lesson.assignedAt) && <> · made {shortDate(lesson.assignedAt)}</>}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-3">
              <Link href={`/lessons/${lesson.lessonId}`} className="text-sm text-[#4B5563] underline underline-offset-2">
                Open
              </Link>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="border-brand-navy bg-white text-brand-navy"
                onClick={() => one(lesson)}
                disabled={busy}
                aria-label={`Yes, we did it: “${lesson.lessonTitle || "this lesson"}” with ${lesson.studentName}`}
              >
                Yes, we did it
              </Button>
            </span>
          </li>
        ))}
      </ul>
      {saved !== null && !failed && (
        <div className="mt-2 text-sm text-emerald-800" role="status">
          <p>
            Saved. {saved > 0 ? `${saved} new ${saved === 1 ? "word" : "words"} added so far.` : "The word lists are up to date."}
          </p>
          {saved > 0 && <p className="mt-0.5 text-xs text-emerald-800/80">{WORDS_ADDED_EXPLANATION}</p>}
        </div>
      )}
      {failed && (
        <p className="mt-2 text-sm text-red-700" role="alert">
          That didn’t save. Try again, or mark it on the student’s page.
        </p>
      )}
    </section>
  );
}
