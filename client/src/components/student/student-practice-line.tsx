import { Layers } from "lucide-react";
import { SendStudentPageButton } from "@/components/student/send-student-page-button";

/** The practice fields of GET /api/students/progress (server/student-progress.ts). */
export interface PracticeProgress {
  practiceDaysThisWeek?: number;
  reviewsThisWeek?: number;
  lastPractisedAt?: string | null;
  stillLearning?: string[];
}

interface PracticeStudent {
  id: number;
  name: string;
  pageEnabled?: boolean | null;
  pageToken?: string | null;
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

const shortDay = (iso: string) => {
  const date = new Date(iso);
  return isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

/**
 * What the teacher sees about a student's flashcard practice, in one line.
 * "none" when the student hasn't practised yet (the teacher is offered the
 * page link instead), null when their page is off: the coach already
 * suggests switching it on.
 */
export function practiceLine(
  student: PracticeStudent,
  progress: PracticeProgress | undefined,
): { kind: "practised"; text: string } | { kind: "none"; text: string } | null {
  if (!student.pageEnabled || !student.pageToken) return null;
  if (!progress?.lastPractisedAt) return { kind: "none", text: "No practice yet." };

  const days = progress.practiceDaysThisWeek ?? 0;
  const reviews = progress.reviewsThisWeek ?? 0;
  const parts: string[] = [];
  if (days > 0) {
    parts.push(`Practised on ${days} ${days === 1 ? "day" : "days"} this week (${reviews} ${reviews === 1 ? "card" : "cards"})`);
  } else {
    const day = shortDay(progress.lastPractisedAt);
    parts.push(day ? `Last practised ${day}` : "Not practised this week");
  }
  const words = (progress.stillLearning ?? []).slice(0, 3);
  if (words.length > 0) parts.push(`still learning: ${words.join(", ")}`);
  return { kind: "practised", text: parts.join(" · ") };
}

/**
 * The practice line for the teacher's student card and student page. Teacher
 * only: never used on the student's own page, the class screen or the presenter.
 */
export function StudentPracticeLine({
  student,
  progress,
  location,
  className = "",
}: {
  student: PracticeStudent;
  progress: PracticeProgress | undefined;
  /** For analytics: where the send button is. */
  location: string;
  className?: string;
}) {
  const line = practiceLine(student, progress);
  if (!line) return null;
  const name = firstName(student.name);

  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] text-[#4B5563] ${className}`} data-testid="student-practice-line">
      <span className="flex items-center gap-2">
        <Layers aria-hidden="true" className="h-4 w-4 shrink-0 text-[#5B6473]" />
        {line.text}
      </span>
      {line.kind === "none" && (
        <SendStudentPageButton studentId={student.id} studentName={name} when="before_class" location={location} variant="outline" />
      )}
    </div>
  );
}
