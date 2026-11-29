import { ReviewRequestCard } from "@/components/review-request-card";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Sparkles, Gift } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Lesson, Student } from "@shared/schema";
import { StudentHome } from "@/components/home/student-home";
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
    <div className="mb-6">
      <KeepBuildingCard summary={data} mode="ended" location="dashboard" />
    </div>
  );
};

const TrialStatusBanner = () => {
  const {
    isSubscriber,
    isInTrial,
    isPersonalTrial,
    isGlobalTrial,
    trialDaysRemaining,
    freeCreditsRemaining,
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
      <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50/70 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-amber-950">
          <p className="font-bold text-base">PlanWise ESL is free for everyone for {trialDaysRemaining} more day{trialDaysRemaining !== 1 ? 's' : ''}.</p>
          <p>Want your students' lessons to keep coming after that? Subscribe now and nothing is charged until the free period ends.</p>
          <FounderOfferNote className="mt-2 bg-white/70" />
        </div>
        <Link href="/buy-credits">
          <Button variant="brand" size="sm" className="font-bold shrink-0">
            Lock in Unlimited
          </Button>
        </Link>
      </div>
    );
  }

  // Show trial banner if user is in personal trial
  if (isPersonalTrial && trialDaysRemaining > 0) {
    return (
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg mb-6 p-4 shadow-lg">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-full">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-lg">🎉 Free Trial Active!</p>
              <p className="text-white/90">
                {trialDaysRemaining} day{trialDaysRemaining !== 1 ? 's' : ''} left of unlimited lesson generation
              </p>
            </div>
          </div>
          <Link href="/buy-credits">
            <Button variant="secondary" size="sm" className="font-bold">
              Subscribe for Unlimited
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Show credits banner if user has credits remaining (after trial ends)
  if (freeCreditsRemaining > 0) {
    return (
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg mb-6 p-4 shadow-lg">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-full">
              <Gift className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-lg">📚 Free Lessons Available</p>
              <p className="text-white/90">
                {freeCreditsRemaining} free lesson{freeCreditsRemaining !== 1 ? 's' : ''} remaining
              </p>
            </div>
          </div>
          <Link href="/buy-credits">
            <Button variant="secondary" size="sm" className="font-bold">
              Get Unlimited Lessons
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Free time over: show what they've built instead of a red "ended" banner.
  if (!canGenerateLessons && !isLoading) {
    return <FreeTimeEndedCard />;
  }

  return null;
};


export default function DashboardPage() {
  const { user } = useAuth();

  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
    retry: false,
  });

  // Recent lessons (paginated response); also gives the total for the review ask.
  const { data: lessonData } = useQuery<PaginatedLessons>({
    queryKey: ["/api/lessons"],
    retry: false,
  });
  const lessons = lessonData?.lessons || [];
  const totalLessons = lessonData?.total || 0;
  // Lessons made without a student don't show on the student home, so list the latest here.
  const otherLessons = lessons.filter((l) => !l.studentId).slice(0, 3);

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

            {user && <StudentHome students={students} userId={user.id} />}

            {/* Once a teacher has made enough lessons to judge, ask for an honest public review. */}
            {user && <ReviewRequestCard userId={user.id} totalLessons={totalLessons} />}

            {otherLessons.length > 0 && (
              <section aria-label="Lessons without a student" className="rounded-2xl border border-[#E4E2DB] bg-white px-7 py-5">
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
