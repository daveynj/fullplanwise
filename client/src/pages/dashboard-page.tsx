import type { ReactNode } from "react";
import { ReviewRequestCard } from "@/components/review-request-card";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Lesson, Student } from "@shared/schema";
import { StudentHome, type StudentProgress } from "@/components/home/student-home";
import { TaughtItRow } from "@/components/home/taught-it-row";
import {
  ActivationChecklist,
  deriveActivationChecklistState,
  isActivationChecklistReady,
} from "@/components/home/activation-checklist";
import { AddNextStudentPanel } from "@/components/lesson/add-next-student-panel";
import { useTrialStatus } from "@/hooks/use-trial-status";
import { KeepBuildingCard, FounderOfferNote, useKeepSummary } from "@/components/keep-building-card";
import { format } from 'date-fns';

// Define interface for paginated lessons
interface PaginatedLessons {
  lessons: Lesson[];
  total: number;
}

/** Free time over: what the teacher has built, and how to keep building it. */
const FreeTimeEndedCard = () => {
  const { data } = useKeepSummary(true);
  return (
    <div>
      <KeepBuildingCard summary={data} mode="ended" location="dashboard" />
    </div>
  );
};

/** One calm line about the teacher's plan, with a single action. */
const PlanNote = ({ lead, detail, action, children }: { lead: string; detail: string; action: string; children?: ReactNode }) => (
  <div className="flex flex-col gap-2 rounded-xl border border-[#EADFC2] bg-[#FBF7EC] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="text-sm text-[#4A3B12]">
      <p><strong className="font-semibold">{lead}</strong> {detail}</p>
      {children}
    </div>
    <Link href="/buy-credits">
      <Button variant="brand" size="sm" className="shrink-0 font-semibold">{action}</Button>
    </Link>
  </div>
);

export const TrialStatusBanner = () => {
  const {
    isSubscriber,
    isPersonalTrial,
    isGlobalTrial,
    trialDaysRemaining,
    canGenerateLessons,
    isLoading,
  } = useTrialStatus();

  // Subscribers don't need to see this
  if (isSubscriber) {
    return null;
  }

  // Free for everyone (until 10 Dec 2026): subscribing now costs nothing until then.
  if (isGlobalTrial && !isPersonalTrial) {
    return (
      <PlanNote
        lead={`Free for everyone for ${trialDaysRemaining} more day${trialDaysRemaining !== 1 ? 's' : ''}.`}
        detail="Subscribe now and nothing is charged until the free period ends."
        action="Lock in Unlimited"
      >
        <FounderOfferNote className="mt-1.5 bg-white/70" />
      </PlanNote>
    );
  }

  // A teacher's own free trial.
  if (isPersonalTrial && trialDaysRemaining > 0) {
    return (
      <PlanNote
        lead={`Free trial: ${trialDaysRemaining} day${trialDaysRemaining !== 1 ? 's' : ''} left.`}
        detail="Make as many lessons as you like until then."
        action="Subscribe"
      >
        <FounderOfferNote className="mt-1.5 bg-white/70" />
      </PlanNote>
    );
  }

  // Old free-lesson credits no longer allow lesson-making once the free time is over.

  // Free time over: show what they've built instead of a red "ended" banner.
  if (!canGenerateLessons && !isLoading) {
    return <FreeTimeEndedCard />;
  }

  return null;
};


export default function DashboardPage() {
  const { user } = useAuth();

  const { data: students = [], isLoading: studentsLoading, isError: studentsError } = useQuery<Student[]>({
    queryKey: ["/api/students"],
    retry: false,
  });

  // Recent lessons (paginated response); also gives the total for the review ask.
  const { data: lessonData, isLoading: lessonsLoading, isError: lessonsError } = useQuery<PaginatedLessons>({
    queryKey: ["/api/lessons"],
    retry: false,
  });

  const { data: progress = [], isLoading: progressLoading, isError: progressError } = useQuery<StudentProgress[]>({
    queryKey: ["/api/students/progress"],
    enabled: !!user && students.length > 0,
    retry: false,
  });

  const lessons = lessonData?.lessons || [];
  const totalLessons = lessonData?.total || 0;
  // Lessons made without a student don't show on the student home, so list the latest here.
  const unattachedLessons = lessons.filter((l) => !l.studentId && !l.isPublic);
  const latestUnattachedLesson = unattachedLessons[0] ?? null;
  const otherLessons = unattachedLessons.slice(0, 3);

  const checklistReady = isActivationChecklistReady({
    hasUser: !!user,
    studentsLoading,
    studentsError,
    lessonsLoading,
    lessonsError,
    studentCount: students.length,
    progressLoading,
    progressError,
  });
  const checklistState = deriveActivationChecklistState({
    totalLessons,
    studentCount: students.length,
    progress,
  });

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F7F6F2]">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8 lg:px-12">
          <div className="max-w-6xl mx-auto flex flex-col gap-7">
            <header className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-1.5 text-sm text-[#5B6473]">{format(new Date(), "EEEE d MMMM")}</p>
                <h1 className="font-nunito text-3xl md:text-[34px] font-extrabold leading-tight text-brand-navy">
                  {students.length > 0 ? "Who are you teaching next?" : `Welcome, ${user?.fullName?.split(" ")[0] || "teacher"}`}
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/generate?studentId=none" className="text-sm text-[#4B5563] underline-offset-2 hover:underline">
                  Make a lesson without a student
                </Link>
                {students.length > 0 && (
                  <Link
                    href="/students"
                    className="inline-flex min-h-11 items-center rounded-lg border border-brand-navy bg-white px-4 text-[15px] font-semibold text-brand-navy hover:bg-[#FAFAF7]"
                  >
                    + Add a student
                  </Link>
                )}
              </div>
            </header>

            <TrialStatusBanner />

            {/* Small 3-step activation checklist; disappears once all 3 steps are done. */}
            {checklistReady && (
              <ActivationChecklist state={checklistState} hasUnattachedLesson={!!latestUnattachedLesson} />
            )}

            {/* After a lesson is made without a student attached: one-field add-student next step. */}
            {user && students.length === 0 && latestUnattachedLesson && (
              <AddNextStudentPanel
                key={latestUnattachedLesson.id}
                lesson={latestUnattachedLesson}
                location="dashboard"
                userId={user.id}
              />
            )}

            {/* Lessons made for a student but not marked "We did this" yet. */}
            {user && students.length > 0 && <TaughtItRow />}

            {user && (
              <StudentHome
                students={students}
                userId={user.id}
                hasUnattachedLesson={!!latestUnattachedLesson}
              />
            )}

            {/* Once a teacher has made enough lessons to judge, ask for an honest public review. */}
            {user && <ReviewRequestCard userId={user.id} totalLessons={totalLessons} />}

            {otherLessons.length > 0 && (
              <section aria-label="Lessons without a student" className="rounded-2xl border border-[#E4E2DB] bg-white px-7 py-5">
                {user && students.length > 0 && latestUnattachedLesson && (
                  <AddNextStudentPanel
                    key={latestUnattachedLesson.id}
                    lesson={latestUnattachedLesson}
                    location="dashboard"
                    userId={user.id}
                    className="mb-4"
                  />
                )}
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <h2 className="text-[15px] font-semibold text-brand-navy">Lessons without a student</h2>
                  <Link href="/history" className="text-sm text-[#4B5563] underline underline-offset-2">All lessons</Link>
                </div>
                <ul className="flex flex-col divide-y divide-[#EFEDE6]">
                  {otherLessons.map((lesson) => (
                    <li key={lesson.id} className="flex items-center justify-between gap-3 py-2.5">
                      <Link href={`/lessons/${lesson.id}`} className="min-w-0 truncate text-[15px] text-brand-navy hover:underline">{lesson.title}</Link>
                      <span className="shrink-0 text-[13px] text-[#5B6473]">{lesson.cefrLevel} · {format(new Date(lesson.createdAt), "d MMM")}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
