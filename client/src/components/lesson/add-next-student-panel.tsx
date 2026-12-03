import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { CheckCircle2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { trackEvent } from "@/lib/analytics";

export interface AttachedStudentResult {
  student: { id: number; name: string; cefrLevel: string };
  assignment: { id: number; studentId: number; lessonId: number; status: string | null };
}

export interface AddNextStudentPanelProps {
  lesson: { id: number; title: string; cefrLevel?: string | null };
  location: "dashboard" | "lesson_page" | "lesson_ready";
  userId?: number;
  onAttached?: (result: AttachedStudentResult) => void;
  className?: string;
}

/**
 * Next-step panel shown after a lesson is made without a student attached.
 * One field (the student's name) creates the student at the lesson's CEFR
 * level and attaches this lesson to them so "We did this" can build their
 * word memory. Teacher-only; never rendered for public visitors, class mode,
 * fullscreen screen-sharing or print.
 */
export function AddNextStudentPanel({
  lesson,
  location,
  userId,
  onAttached,
  className = "",
}: AddNextStudentPanelProps) {
  const [name, setName] = useState("");
  const [attached, setAttached] = useState<AttachedStudentResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const attach = useMutation({
    mutationFn: async (studentName: string) => {
      const res = await apiRequest("POST", `/api/lessons/${lesson.id}/attach-student`, {
        name: studentName,
      });
      return (await res.json()) as AttachedStudentResult;
    },
    onSuccess: (result) => {
      setError(null);
      setAttached(result);
      setName("");
      if (userId != null) {
        try {
          window.localStorage.setItem(`planwise.lastStudent.${userId}`, String(result.student.id));
        } catch {
          // Storage can be unavailable in private windows.
        }
      }
      trackEvent("student_attached_from_activation", { location });
      void queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      void queryClient.invalidateQueries({ queryKey: ["/api/students/progress"] });
      void queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
      void queryClient.invalidateQueries({ queryKey: [`/api/lessons/${lesson.id}`] });
      void queryClient.invalidateQueries({ queryKey: [`/api/lessons/${lesson.id}/student-memory`] });
      void queryClient.invalidateQueries({ queryKey: [`/api/students/${result.student.id}/lessons`] });
      void queryClient.invalidateQueries({ queryKey: ["/api/taught-it"] });
      void queryClient.invalidateQueries({ queryKey: ["/api/coach/next-steps"] });
      onAttached?.(result);
    },
    onError: (err: Error) => {
      const raw = err?.message || "";
      const cleaned = raw.replace(/^\d{3}:\s*/, "").trim();
      setError(cleaned || "That didn’t save. Please try again.");
    },
  });

  const inputId = `add-next-student-name-${lesson.id}`;
  const trimmed = name.trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed || attach.isPending) return;
    setError(null);
    attach.mutate(trimmed);
  };

  if (attached) {
    return (
      <section
        aria-label="Student attached"
        data-testid="add-next-student-done"
        className={`rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-emerald-950 print:hidden ${className}`}
      >
        <p className="flex items-start gap-2 text-[15px] font-semibold" role="status">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>
            Attached to {attached.student.name}. After class, press “We did this” to add this lesson’s words to{" "}
            {attached.student.name}’s memory so their next lesson builds on them.
          </span>
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-4 pl-7 text-sm">
          <Link href={`/students/${attached.student.id}`} className="font-semibold text-brand-navy underline underline-offset-2">
            Open {attached.student.name}’s page
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      id="add-next-student"
      aria-labelledby={`add-next-student-h-${lesson.id}`}
      data-testid="add-next-student-panel"
      className={`rounded-2xl border border-[#EADFC2] bg-[#FBF7EC] px-5 py-5 sm:px-6 print:hidden ${className}`}
    >
      <div className="flex flex-col gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#7A4F00]">Next step</p>
          <h2 id={`add-next-student-h-${lesson.id}`} className="font-nunito text-xl font-extrabold text-brand-navy">
            Add the student you teach next
          </h2>
          <p className="text-sm sm:text-[15px] text-[#4A3B12]">
            Attach “{lesson.title}” to a student. After class, press “We did this” to add its words to their memory, so
            their next lesson builds on those words.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <label htmlFor={inputId} className="sr-only">
            Student’s first name
          </label>
          <Input
            id={inputId}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Student’s first name (e.g. Maria)"
            maxLength={60}
            autoComplete="off"
            disabled={attach.isPending}
            className="h-11 min-w-0 flex-1 bg-white border-[#D9CEB0] text-base text-brand-navy placeholder:font-normal placeholder:text-slate-400"
          />
          <Button
            type="submit"
            variant="brand"
            disabled={!trimmed || attach.isPending}
            className="h-11 shrink-0 px-5 text-[15px] font-bold"
          >
            <UserPlus className="mr-2 h-4 w-4" aria-hidden="true" />
            {attach.isPending ? "Saving…" : "Add student & attach lesson"}
          </Button>
        </form>

        {error && (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
