import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowRight, Brain, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { trackEvent } from "@/lib/analytics";
import { isLessonDone, LESSON_STATUS_DONE } from "@shared/student-page";

interface StudentLessonRow {
  id: number;
  lessonId: number;
  status: string | null;
}

/** This lesson's place on the student's list (the row "We did this" marks), if it has one. */
export function assignmentForLesson<T extends StudentLessonRow>(rows: T[], lessonId: number): T | null {
  return rows.find((r) => r.lessonId === lessonId) ?? null;
}

/** Where "Make their next lesson" goes: the lesson maker with this student already chosen. */
export function nextLessonHref(studentId: number): string {
  return `/generate?studentId=${studentId}`;
}

/**
 * The end of a lesson the teacher made for one of their students: the moment
 * class finishes. "We did this" adds the lesson's words to the student's list,
 * then the next lesson is one click away. This is the step that makes the
 * student's second lesson build on the first, so it sits where the teacher
 * already is instead of on the student's page.
 */
export function StudentLessonFinish({ lessonId, studentId }: { lessonId: number; studentId: number }) {
  const { data: student } = useQuery<{ name: string }>({ queryKey: [`/api/students/${studentId}`] });
  const { data: rows } = useQuery<StudentLessonRow[]>({ queryKey: [`/api/students/${studentId}/lessons`] });
  const mark = useMutation({
    mutationFn: async (assignmentId: number) => {
      const res = await apiRequest("PUT", `/api/students/lessons/${assignmentId}/status`, { status: LESSON_STATUS_DONE });
      return (await res.json()) as { wordsAdded?: number };
    },
    onSuccess: (result) => {
      trackEvent("lesson_marked_done", { words_added: result?.wordsAdded ?? 0, location: "lesson_end" });
      void queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}/lessons`] });
      void queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}/vocabulary`] });
      void queryClient.invalidateQueries({ queryKey: [`/api/lessons/${lessonId}/student-memory`] });
    },
  });

  if (!student || !rows) return null;
  const name = student.name;
  const row = assignmentForLesson(rows, lessonId);
  const done = mark.isSuccess || (row !== null && isLessonDone(row.status));
  const added = mark.data?.wordsAdded ?? 0;

  const nextLink = (
    <Button asChild>
      <Link
        href={nextLessonHref(studentId)}
        onClick={() => trackEvent("next_lesson_clicked", { location: "lesson_end", marked_done: done })}
      >
        Make {name}’s next lesson <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
      </Link>
    </Button>
  );
  const studentLink = (
    <Link href={`/students/${studentId}`} className="text-sm text-gray-700 underline underline-offset-2">
      {name}’s page
    </Link>
  );

  return (
    <section
      aria-label={`After class with ${name}`}
      className="mt-6 rounded-lg border-2 border-primary/30 bg-primary/5 p-4 print:hidden"
      data-testid="student-lesson-finish"
    >
      {done ? (
        <>
          <p className="flex items-start gap-2 font-semibold text-gray-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            {mark.isSuccess
              ? added > 0
                ? `Saved: ${added} new ${added === 1 ? "word" : "words"} added to ${name}’s list.`
                : `Saved: these words were already on ${name}’s list.`
              : `You’ve taught this one with ${name}.`}
          </p>
          <p className="mt-1 text-sm text-gray-700">
            {name}’s next lesson skips the words they already know and can bring some back in the reading.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {nextLink}
            {studentLink}
          </div>
        </>
      ) : (
        <>
          <p className="flex items-start gap-2 font-semibold text-gray-900">
            <Brain className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            Finished with {name}?
          </p>
          <p className="mt-1 text-sm text-gray-700">
            Press “We did this” and this lesson’s words join {name}’s list and flashcards. Their next lesson then builds on them
            instead of teaching them again.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {row ? (
              <Button type="button" onClick={() => mark.mutate(row.id)} disabled={mark.isPending}>
                {mark.isPending ? "Saving…" : "We did this"}
              </Button>
            ) : (
              nextLink
            )}
            {studentLink}
          </div>
          {mark.isError && (
            <p className="mt-2 text-sm text-red-700" role="alert">
              That didn’t save. Try again, or mark it on {name}’s page.
            </p>
          )}
        </>
      )}
    </section>
  );
}
