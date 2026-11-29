import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { trackEvent } from "@/lib/analytics";
import { CLASS_FEEDBACK_CHOICES, FEEDBACK_KIND_CLASS, FEEDBACK_TEXT_MAX, type ClassFeedbackChoice } from "@shared/class-loop";

/**
 * "How did the class go?" after "We did this": one tap saves the answer, with
 * the line of text if the teacher typed one. Skippable, and a failed save
 * never gets in the way: the teacher just sees thanks.
 */
export function ClassFeedback({ lessonId, studentId }: { lessonId: number; studentId: number }) {
  const [text, setText] = useState("");
  const [state, setState] = useState<"asking" | "sent" | "skipped">("asking");

  if (state === "skipped") return null;
  if (state === "sent") {
    return (
      <p className="text-sm text-gray-700" role="status">
        Thanks, that helps.
      </p>
    );
  }

  const answer = (choice: ClassFeedbackChoice) => {
    setState("sent");
    trackEvent("class_feedback", { choice, with_text: text.trim().length > 0 });
    apiRequest("POST", "/api/teacher-feedback", {
      kind: FEEDBACK_KIND_CLASS,
      choice,
      text: text.trim() || undefined,
      lessonId,
      studentId,
    }).catch(() => {
      /* never block the end of class */
    });
  };

  return (
    <div className="space-y-2 border-t border-slate-200 pt-4" data-testid="class-feedback">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-semibold text-gray-900">How did the class go?</p>
        <button type="button" className="text-sm text-gray-600 underline underline-offset-2" onClick={() => setState("skipped")}>
          Skip
        </button>
      </div>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={FEEDBACK_TEXT_MAX}
        placeholder="Anything to add? One line, optional"
        aria-label="Anything to add about the class (optional)"
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-gray-800"
      />
      <div className="flex flex-wrap gap-2">
        {CLASS_FEEDBACK_CHOICES.map((c) => (
          <button
            key={c.value}
            type="button"
            onClick={() => answer(c.value)}
            className="rounded-full border border-slate-300 bg-white px-4 py-1.5 text-sm font-semibold text-brand-navy hover:border-brand-navy"
          >
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}
