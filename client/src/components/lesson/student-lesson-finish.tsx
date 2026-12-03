import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowRight, Brain, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { trackEvent } from "@/lib/analytics";
import { isLessonDone, LESSON_STATUS_DONE } from "@shared/student-page";
import { SendStudentPageButton } from "@/components/student/send-student-page-button";
import { ClassFeedback } from "@/components/lesson/class-feedback";

interface StudentLessonRow {
  id: number;
  lessonId: number;
  status: string | null;
}

/** This lesson's place on the student's list (the row "We did this" marks), if it has one. */
export function assignmentForLesson<T extends StudentLessonRow>(rows: T[], lessonId: number): T | null {
  return rows.find((r) => r.lessonId === lessonId) ?? null;
}

/**
 * Plain explanation shown next to the "N new words added" confirmation:
 * server/storage.ts (extractAndSaveVocabulary) saves the vocabulary section's
 * 5 new words plus any items from the optional expressions section (idioms,
 * phrasal verbs and expressions). Collocations are not counted separately.
 */
export const WORDS_ADDED_EXPLANATION =
  "This counts the five new words plus any idioms, phrasal verbs and expressions taught in the lesson.";

/** Where "Make their next lesson" goes: the lesson maker with this student already chosen. */
export function nextLessonHref(studentId: number): string {
  return `/generate?studentId=${studentId}`;
}

/**
 * "We did this": marks a lesson on a student's list as done, so its words join
 * the student's list, and refreshes everything that shows it. Used at the end
 * of the lesson, on the presenter and on the teacher home's "Taught it?" row.
 */
export function useMarkLessonDone(location: string) {
  return useMutation({
    mutationFn: async ({ assignmentId }: { assignmentId: number; studentId: number; lessonId?: number }) => {
      const res = await apiRequest("PUT", `/api/students/lessons/${assignmentId}/status`, { status: LESSON_STATUS_DONE });
      return (await res.json()) as { wordsAdded?: number };
    },
    onSuccess: (result, { studentId, lessonId }) => {
      trackEvent("lesson_marked_done", { words_added: result?.wordsAdded ?? 0, location });
      void queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}/lessons`] });
      void queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}/vocabulary`] });
      void queryClient.invalidateQueries({ queryKey: ["/api/students/progress"] });
      void queryClient.invalidateQueries({ queryKey: ["/api/taught-it"] });
      void queryClient.invalidateQueries({ queryKey: ["/api/coach/next-steps"] });
      if (lessonId !== undefined) void queryClient.invalidateQueries({ queryKey: [`/api/lessons/${lessonId}/student-memory`] });
    },
  });
}

/**
 * The end of a lesson the teacher made for one of their students: the moment
 * class finishes. "We did this" adds the lesson's words to the student's list,
 * then the next lesson is one click away. This is the step that makes the
 * student's second lesson build on the first, so it sits where the teacher
 * already is instead of on the student's page.
 *
 * variant "class-end" is the presenter at the last stage of today's route: a
 * large "Class finished? We did this", then "Send <Name> their page", "Make
 * <Name>'s next lesson" and "How did the class go?".
 */
export function StudentLessonFinish({
  lessonId,
  studentId,
  variant = "lesson-end",
  onDone,
}: {
  lessonId: number;
  studentId: number;
  variant?: "lesson-end" | "class-end" | "lesson-bar";
  /** Called once "We did this" has saved. */
  onDone?: () => void;
}) {
  const classEnd = variant === "class-end";
  const lessonBar = variant === "lesson-bar";
  const location = classEnd ? "presenter_class_end" : lessonBar ? "lesson_top" : "lesson_end";
  const { data: student } = useQuery<{ name: string }>({ queryKey: [`/api/students/${studentId}`] });
  const { data: rows } = useQuery<StudentLessonRow[]>({ queryKey: [`/api/students/${studentId}/lessons`] });
  const mark = useMarkLessonDone(location);

  if (!student || !rows) return null;
  const name = student.name;
  const row = assignmentForLesson(rows, lessonId);
  const done = mark.isSuccess || (row !== null && isLessonDone(row.status));
  const added = mark.data?.wordsAdded ?? 0;
  const showWordsExplanation = mark.isSuccess && added > 0;
  const markDone = (assignmentId: number) =>
    mark.mutate({ assignmentId, studentId, lessonId }, { onSuccess: () => onDone?.() });

  const nextLink = (
    <Button asChild variant={done ? "outline" : "default"} size={classEnd ? "lg" : "default"} className={classEnd ? "px-5" : undefined}>
      <Link
        href={nextLessonHref(studentId)}
        onClick={() => trackEvent("next_lesson_clicked", { location, marked_done: done })}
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
  const savedLine = mark.isSuccess
    ? added > 0
      ? `Saved: ${added} new ${added === 1 ? "word" : "words"} added to ${name}’s list.`
      : `Saved: these words were already on ${name}’s list.`
    : `You’ve taught this one with ${name}.`;

  if (lessonBar) {
    if (!done && !row) return null;
    return (
      <section
        aria-label={`Lesson memory for ${name}`}
        data-testid="student-lesson-bar"
        className={`my-3 max-w-4xl mx-auto rounded-xl border px-4 py-3 print:hidden ${
          done ? "border-emerald-200 bg-emerald-50 text-emerald-950" : "border-[#EADFC2] bg-[#FBF7EC] text-brand-navy"
        }`}
      >
        {done ? (
          <div className="space-y-2.5">
            <div className="flex items-start gap-2 text-sm" role="status">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <div>
                <p>
                  <strong className="font-semibold">{savedLine}</strong> Their next lesson can build on those words.
                </p>
                {showWordsExplanation && (
                  <p className="mt-0.5 text-xs text-emerald-900/80">{WORDS_ADDED_EXPLANATION}</p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-start gap-3">
              <SendStudentPageButton
                studentId={studentId}
                studentName={name}
                lessonId={lessonId}
                when="after_class"
                location={location}
                variant="outline"
              />
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={nextLessonHref(studentId)}
                  onClick={() => trackEvent("next_lesson_clicked", { location, marked_done: true })}
                  className="inline-flex items-center text-sm font-semibold text-brand-navy underline underline-offset-2"
                >
                  Make {name}’s next lesson <ArrowRight className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                {studentLink}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 text-sm">
              <p className="font-semibold text-brand-navy">Taught this with {name}?</p>
              <p className="text-[#4A3B12]">
                Press “We did this” to add this lesson’s words to {name}’s memory. Their next lesson can build on those words.
              </p>
              {mark.isError && (
                <p className="mt-1 text-sm text-red-700" role="alert">
                  That didn’t save. Try again, or mark it on {name}’s page.
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button
                type="button"
                variant="brand"
                size="sm"
                onClick={() => row && markDone(row.id)}
                disabled={mark.isPending}
                className="h-10 px-4 text-sm font-bold"
              >
                {mark.isPending ? "Saving…" : "We did this"}
              </Button>
              {studentLink}
            </div>
          </div>
        )}
      </section>
    );
  }

  if (classEnd) {
    return (
      <section aria-label={`End of class with ${name}`} className="space-y-4 p-4" data-testid="class-end">
        {done ? (
          <>
            <div className="space-y-1">
              <p className="flex items-start gap-2 text-lg font-semibold text-gray-900">
                <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                {savedLine}
              </p>
              {showWordsExplanation && (
                <p className="pl-7 text-xs text-gray-600">{WORDS_ADDED_EXPLANATION}</p>
              )}
            </div>
            <p className="text-sm text-gray-700">{name}’s next lesson uses their word list and avoids re-teaching words they already know.</p>
            <div className="flex flex-col items-start gap-3">
              <SendStudentPageButton studentId={studentId} studentName={name} lessonId={lessonId} when="after_class" location="presenter_class_end" />
              {nextLink}
            </div>
            <ClassFeedback lessonId={lessonId} studentId={studentId} />
          </>
        ) : row ? (
          <>
            <Button
              type="button"
              onClick={() => markDone(row.id)}
              disabled={mark.isPending}
              className="h-auto w-full flex-col gap-0.5 whitespace-normal rounded-xl bg-brand-yellow py-5 text-brand-navy hover:bg-brand-yellow-light"
            >
              <span className="text-base font-semibold">Class finished?</span>{" "}
              <span className="text-2xl font-bold">{mark.isPending ? "Saving…" : "We did this"}</span>
            </Button>
            <p className="text-sm text-gray-700">
              One tap saves this lesson’s words to {name}’s list and flashcards, so the next lesson avoids re-teaching them.
            </p>
            {mark.isError && (
              <p className="text-sm text-red-700" role="alert">
                That didn’t save. Try again, or mark it on {name}’s page.
              </p>
            )}
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {nextLink}
            {studentLink}
          </div>
        )}
      </section>
    );
  }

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
            {savedLine}
          </p>
          {showWordsExplanation && (
            <p className="mt-1 pl-7 text-xs text-gray-600">{WORDS_ADDED_EXPLANATION}</p>
          )}
          <p className="mt-1 text-sm text-gray-700">
            {name}’s next lesson uses their word list: it avoids re-teaching words they already know and can bring some back in the reading.
          </p>
          <div className="mt-3 flex flex-col items-start gap-3">
            <SendStudentPageButton
              studentId={studentId}
              studentName={name}
              lessonId={lessonId}
              when="after_class"
              location={location}
            />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {nextLink}
              {studentLink}
            </div>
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
              <Button type="button" onClick={() => markDone(row.id)} disabled={mark.isPending}>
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
