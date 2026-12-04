import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { trackEvent } from "@/lib/analytics";
import { useMarkLessonDone, WORDS_ADDED_EXPLANATION } from "@/components/lesson/student-lesson-finish";
import { studentPageMessage } from "@shared/class-loop";
import { FOUNDER_WALKTHROUGH_CALL_URL } from "@shared/site-facts";
import { readyShownLessonId } from "./coach-memory";

/** One suggestion from GET /api/coach/next-steps (server/coach/coach-rules.ts). */
export interface CoachSuggestion {
  rule: string;
  studentId: number | null;
  message: string;
  button: string;
  action:
    | { kind: "link"; href: string }
    | { kind: "mark_taught"; assignmentId: number; lessonId: number }
    | { kind: "turn_on_page" };
  /** A quieter second button; only links are used. Its clicks count as "make_next". */
  secondary?: { button: string; action: CoachSuggestion["action"] };
}

export const COACH_QUERY_KEY = "/api/coach/next-steps";

/**
 * Coach states where a teacher may be stuck (no student yet, no first lesson
 * yet, or no next lesson yet) and a quiet walkthrough link is helpful.
 */
export const STUCK_COACH_RULES = new Set<string>(["add_student", "first_lesson", "make_next"]);

/** The suggestion for this student, or the "Add a student" one when studentId is null. */
export function pickSuggestion(all: CoachSuggestion[], studentId: number | null): CoachSuggestion | null {
  return all.find((s) => s.studentId === studentId) ?? null;
}

/**
 * The coach's next step for one student: one line and one button, chosen by
 * fixed rules on the server. On the teacher home (next to the selected
 * student) and on the student's detail page; never on the class screen, the
 * student's own page, full screen or the presenter.
 */
export function CoachPanel({ studentId, studentName }: { studentId: number | null; studentName?: string }) {
  const [readyShown] = useState(() => readyShownLessonId());
  const { data = [] } = useQuery<CoachSuggestion[]>({
    queryKey: [COACH_QUERY_KEY, { readyShown: readyShown ?? undefined }],
    retry: false,
  });
  const suggestion = pickSuggestion(data, studentId);
  const mark = useMarkLessonDone("coach");
  const [note, setNote] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const rule = suggestion?.rule;
  useEffect(() => {
    if (rule) trackEvent("coach_next_step_shown", { rule });
  }, [rule, studentId]);

  if (!suggestion) {
    return note ? <CoachNote text={note} /> : null;
  }

  const name = studentName?.trim().split(/\s+/)[0] || "your student";
  const clicked = () => trackEvent("coach_next_step_clicked", { rule: suggestion.rule });
  const refresh = () => void queryClient.invalidateQueries({ queryKey: [COACH_QUERY_KEY] });

  const markTaught = (assignmentId: number, lessonId: number) => {
    if (studentId === null) return;
    clicked();
    setFailed(false);
    mark.mutate(
      { assignmentId, studentId, lessonId },
      {
        onSuccess: (result) => {
          const added = result?.wordsAdded ?? 0;
          setNote(
            added > 0
              ? `Saved: ${added} new ${added === 1 ? "word" : "words"} on ${name}’s list. ${WORDS_ADDED_EXPLANATION}`
              : `Saved. These words were already on ${name}’s list.`,
          );
          refresh();
        },
        onError: () => setFailed(true),
      },
    );
  };

  // The same step as "Send <Name> their page": makes the page or switches it
  // back on (an existing link is never replaced), then copies the message.
  const turnOnPage = async () => {
    if (studentId === null) return;
    clicked();
    setFailed(false);
    setBusy(true);
    try {
      const res = await apiRequest("POST", `/api/students/${studentId}/page/send`, {});
      const { path, created } = (await res.json()) as { path: string; created?: boolean };
      trackEvent("student_page_sent", { location: "coach", page_created: !!created });
      const text = studentPageMessage(name, `${window.location.origin}${path}`, "after_class");
      let copied = false;
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
      setNote(copied
        ? `${name}’s page is on. A message with the link is copied: paste it into your chat with ${name}.`
        : `${name}’s page is on. Copy the link from ${name}’s page in your students.`);
      void queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}`] });
      void queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      refresh();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const action = suggestion.action;
  const secondary = suggestion.secondary;
  const secondaryHref = secondary?.action.kind === "link" ? secondary.action.href : null;
  const showWalkthroughLink = STUCK_COACH_RULES.has(suggestion.rule);
  const pending = busy || mark.isPending;
  const buttonClass = "min-h-11 shrink-0 px-4 text-[15px] font-semibold";

  return (
    <div className="flex flex-col gap-2">
      {note && <CoachNote text={note} />}
      <section
        aria-label="Next step"
        data-testid="coach-panel"
        className="flex flex-col gap-3 rounded-2xl border border-[#EADFC2] bg-[#FBF7EC] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#7A4F00]">Next step</p>
          <p className="mt-0.5 text-[15px] text-brand-navy">{suggestion.message}</p>
          {failed && <p role="alert" className="mt-1 text-sm text-red-700">That didn’t save. Try again in a moment.</p>}
          {showWalkthroughLink && (
            <p className="mt-1.5 text-xs text-[#5B6473] print:hidden" data-testid="founder-walkthrough-link">
              Stuck?{" "}
              <a
                href={FOUNDER_WALKTHROUGH_CALL_URL}
                target="_blank"
                rel="noopener"
                className="text-brand-navy underline underline-offset-2 hover:text-brand-navy/80"
              >
                Book a 15-minute call with Dave
              </a>
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
          {secondary && secondaryHref && (
            <Button asChild variant="outline" className={`${buttonClass} border-brand-navy bg-white text-brand-navy`}>
              <Link href={secondaryHref} onClick={() => trackEvent("coach_next_step_clicked", { rule: "make_next" })}>
                {secondary.button}
              </Link>
            </Button>
          )}
          {action.kind === "link" && (
            <Button asChild variant="brand" className={buttonClass}>
              <Link href={action.href} onClick={clicked}>
                {suggestion.button} <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          )}
          {action.kind === "mark_taught" && (
            <Button type="button" variant="brand" className={buttonClass} disabled={pending} onClick={() => markTaught(action.assignmentId, action.lessonId)}>
              {mark.isPending ? "Saving…" : suggestion.button}
            </Button>
          )}
          {action.kind === "turn_on_page" && (
            <Button type="button" variant="brand" className={buttonClass} disabled={pending} onClick={turnOnPage}>
              {busy ? "Turning on…" : suggestion.button}
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}

function CoachNote({ text }: { text: string }) {
  return (
    <p role="status" className="flex items-center gap-2 rounded-2xl bg-[#E9F3EC] px-5 py-3 text-sm text-[#1F5136]">
      <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
      {text}
    </p>
  );
}
