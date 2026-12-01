import { useState } from "react";
import { Check, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { trackEvent } from "@/lib/analytics";
import { studentPageMessage } from "@shared/class-loop";

/**
 * "Send <Name> their page": one tap makes the student's page if there is
 * none (or switches it back on), and copies a short message with the link,
 * ready to paste into the teacher's chat with the student. An existing link
 * is never replaced.
 */
export function SendStudentPageButton({
  studentId,
  studentName,
  lessonId,
  when,
  location,
  variant = "default",
}: {
  studentId: number;
  studentName: string;
  /** The lesson this is sent after (or before), counted for the scoreboard. */
  lessonId?: number;
  when: "after_class" | "before_class";
  /** For analytics: where the button is. */
  location: string;
  variant?: "default" | "outline";
}) {
  const [state, setState] = useState<"idle" | "sending" | "copied" | "manual" | "failed">("idle");
  const [message, setMessage] = useState("");

  const send = async () => {
    setState("sending");
    let text = "";
    try {
      const res = await apiRequest("POST", `/api/students/${studentId}/page/send`, lessonId ? { lessonId } : {});
      const { path, created } = (await res.json()) as { path: string; created?: boolean };
      text = studentPageMessage(studentName, `${window.location.origin}${path}`, when);
      setMessage(text);
      trackEvent("student_page_sent", { location, page_created: !!created });
      void queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}`] });
      void queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      void queryClient.invalidateQueries({ queryKey: ["/api/coach/next-steps"] });
    } catch {
      setState("failed");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      // Shown below to copy by hand.
      setState("manual");
    }
  };

  return (
    <div className="space-y-2" data-testid="send-student-page">
      <Button
        type="button"
        variant={variant}
        size={variant === "default" ? "lg" : "default"}
        className={variant === "outline" ? "border-brand-navy text-brand-navy" : "px-5"}
        onClick={send}
        disabled={state === "sending"}
      >
        {state === "copied" ? <Check className="mr-2 h-4 w-4" aria-hidden="true" /> : <Send className="mr-2 h-4 w-4" aria-hidden="true" />}
        {state === "copied" ? "Message copied" : `Send ${studentName} their page`}
      </Button>
      <div role="status" className="text-sm text-gray-700">
        {state === "copied" && <p>Paste it into your chat with {studentName}. It has the link to their page.</p>}
        {state === "manual" && <p>Copy this message and send it to {studentName}:</p>}
        {state === "failed" && <p className="text-red-700">That didn’t work. Try again in a moment.</p>}
      </div>
      {state === "manual" && (
        <textarea
          readOnly
          value={message}
          rows={3}
          onFocus={(e) => e.currentTarget.select()}
          aria-label={`Message for ${studentName}`}
          className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-gray-800"
        />
      )}
    </div>
  );
}
