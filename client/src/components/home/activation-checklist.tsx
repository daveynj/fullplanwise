import { Link } from "wouter";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";

export interface ActivationChecklistState {
  madeLesson: boolean;
  addedStudent: boolean;
  markedTaught: boolean;
}

export interface ActivationProgressRow {
  lessonCount: number;
  untaughtCount: number;
  lastTaughtAt: string | null;
}

/**
 * Derives the 3 activation steps directly from the teacher's existing
 * dashboard data (lessons, students, student progress).
 */
export function deriveActivationChecklistState({
  totalLessons,
  studentCount,
  progress,
}: {
  totalLessons: number;
  studentCount: number;
  progress: ActivationProgressRow[];
}): ActivationChecklistState {
  const madeLesson = totalLessons > 0 || progress.some((p) => p.lessonCount > 0);
  const addedStudent = studentCount > 0;
  const markedTaught = progress.some((p) => Boolean(p.lastTaughtAt) || p.lessonCount > p.untaughtCount);
  return { madeLesson, addedStudent, markedTaught };
}

/**
 * Only show the checklist once every query it depends on has succeeded. If
 * /api/students/progress (or students/lessons) errors, stay quiet so an
 * existing teacher who already finished all 3 steps never sees the checklist
 * reappear with empty fallback data.
 */
export function isActivationChecklistReady({
  hasUser,
  studentsLoading,
  studentsError,
  lessonsLoading,
  lessonsError,
  studentCount,
  progressLoading,
  progressError,
}: {
  hasUser: boolean;
  studentsLoading: boolean;
  studentsError: boolean;
  lessonsLoading: boolean;
  lessonsError: boolean;
  studentCount: number;
  progressLoading: boolean;
  progressError: boolean;
}): boolean {
  if (!hasUser) return false;
  if (studentsLoading || studentsError || lessonsLoading || lessonsError) return false;
  if (studentCount > 0 && (progressLoading || progressError)) return false;
  return true;
}

export const ACTIVATION_STEPS = [
  { key: "madeLesson" as const, label: "Make a lesson" },
  { key: "addedStudent" as const, label: "Add a student" },
  { key: "markedTaught" as const, label: "Press “We did this”" },
] as const;

export interface ActivationChecklistProps {
  state: ActivationChecklistState;
  /** True when the dashboard is already showing the inline add-student form for an unattached lesson. */
  hasUnattachedLesson?: boolean;
}

/**
 * Small 3-step dashboard checklist: make a lesson, add a student, press
 * "We did this". Disappears once all 3 steps are done.
 */
export function ActivationChecklist({ state, hasUnattachedLesson = false }: ActivationChecklistProps) {
  const doneCount = ACTIVATION_STEPS.filter((step) => state[step.key]).length;
  if (doneCount === ACTIVATION_STEPS.length) return null;

  const nextStep = ACTIVATION_STEPS.find((step) => !state[step.key])?.key ?? null;

  const focusAddStudent = () => {
    const panel = document.getElementById("add-next-student");
    const input = panel?.querySelector("input");
    if (panel) panel.scrollIntoView({ behavior: "smooth", block: "center" });
    if (input instanceof HTMLInputElement) input.focus();
  };

  return (
    <section
      aria-label="Getting started checklist"
      data-testid="activation-checklist"
      className="rounded-2xl border border-[#E4E2DB] bg-white px-5 py-4 sm:px-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-brand-navy">Your first 3 steps</h2>
        <span className="text-xs font-medium text-[#5B6473]">{doneCount} of 3 done</span>
      </div>

      <ol className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {ACTIVATION_STEPS.map((step, index) => {
          const isDone = state[step.key];
          const isNext = step.key === nextStep;
          return (
            <li
              key={step.key}
              data-step={step.key}
              data-done={isDone ? "true" : "false"}
              className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm ${
                isDone
                  ? "border-[#E4E2DB] bg-[#FAFAF7] text-[#5B6473]"
                  : isNext
                    ? "border-[#EADFC2] bg-[#FBF7EC] text-brand-navy"
                    : "border-[#EFEDE6] bg-white text-[#4B5563]"
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-label="Done" />
              ) : (
                <Circle
                  className={`mt-0.5 h-4 w-4 shrink-0 ${isNext ? "text-[#7A4F00]" : "text-[#C7C4B8]"}`}
                  aria-label="Not done yet"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className={`font-semibold leading-snug ${isDone ? "line-through text-[#6B7280]" : "text-brand-navy"}`}>
                  {index + 1}. {step.label}
                </p>
                {!isDone && step.key === "madeLesson" && isNext && (
                  <Link
                    href="/generate"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-navy underline underline-offset-2"
                  >
                    Make a lesson <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                )}
                {!isDone && step.key === "addedStudent" && isNext && (
                  hasUnattachedLesson ? (
                    <button
                      type="button"
                      onClick={focusAddStudent}
                      className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-navy underline underline-offset-2"
                    >
                      Add below <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ) : (
                    <Link
                      href="/students"
                      className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-navy underline underline-offset-2"
                    >
                      Add a student <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  )
                )}
                {!isDone && step.key === "markedTaught" && (
                  <p className="mt-0.5 text-xs text-[#5B6473]">
                    Saves the lesson’s words so the next lesson builds on them.
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
