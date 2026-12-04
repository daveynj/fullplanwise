import { useQuery } from "@tanstack/react-query";
import { Brain } from "lucide-react";

interface StudentMemoryNote {
  studentName: string;
  earlierWords: number;
  reusedInReading: string[];
  stillLearningInReading?: string[];
  stillLearning?: string[];
}

/**
 * Teacher-only note at the top of a student's lesson: the moment PlanWise's
 * word memory becomes visible. On a first lesson it says what to do so the
 * next one builds on it.
 */
export function StudentMemoryNoteBanner({ lessonId, studentId }: { lessonId: number; studentId: number }) {
  const { data } = useQuery<StudentMemoryNote>({ queryKey: [`/api/lessons/${lessonId}/student-memory`] });
  if (!data) return null;
  const name = data.studentName;
  const stillLearningInReading = data.stillLearningInReading ?? [];
  const stillLearning = data.stillLearning ?? [];
  const stillLearningInReadingSet = new Set(stillLearningInReading.map((w) => w.toLowerCase()));
  const otherReused = data.reusedInReading.filter((w) => !stillLearningInReadingSet.has(w.toLowerCase()));

  const summary = data.earlierWords > 0
    ? `Built on ${name}’s earlier lessons: ${data.earlierWords} known word${data.earlierWords === 1 ? "" : "s"} not taught again`
    : `${name}’s first lesson`;

  // Collapsed by default: a teacher who shares this tab shows the student a single short line,
  // and the page hides the note entirely in full screen.
  return (
    <details className="group my-3 max-w-4xl mx-auto rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900 print:hidden">
      <summary className="flex cursor-pointer list-none items-center gap-2 font-medium">
        <Brain className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="flex-1">{summary}</span>
        <span className="text-xs font-normal text-emerald-700">Only you see this · hidden in full screen</span>
      </summary>
      <p className="mt-2 pl-6">
        {data.earlierWords > 0 ? (
          <span>
            {data.earlierWords} word{data.earlierWords === 1 ? "" : "s"} {name} has already met {data.earlierWords === 1 ? "is" : "are"} not
            taught again as new words.
            {stillLearningInReading.length > 0 && (
              <> Still practising in flashcards (‘Not yet’) and in today’s reading: <strong>{stillLearningInReading.join(", ")}</strong>.</>
            )}
            {otherReused.length > 0 && (
              <> {stillLearningInReading.length > 0 ? "Also back in today’s reading" : "Back in today’s reading"}: <strong>{otherReused.join(", ")}</strong>.</>
            )}
            {stillLearningInReading.length === 0 && stillLearning.length > 0 && (
              <> Still practising in flashcards (‘Not yet’): <strong>{stillLearning.join(", ")}</strong> (none appear in today’s reading).</>
            )}
          </span>
        ) : (
          <span>
            After class, press “We did this” at the end of the lesson (or on{" "}
            <a className="underline underline-offset-2" href={`/students/${studentId}`}>{name}’s page</a>) and their next lesson will
            build on these words instead of teaching them again.
          </span>
        )}
      </p>
    </details>
  );
}
