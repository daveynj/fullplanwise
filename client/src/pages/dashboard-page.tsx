import { GettingStartedChecklist } from "@/components/getting-started-checklist";
import { ReviewRequestCard } from "@/components/review-request-card";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BookOpen, Users, Clock, BarChart2, ArrowRight,
  CheckCircle2, Lightbulb, PenSquare, Award, Sparkles, Gift, Zap
} from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Lesson, Student } from "@shared/schema";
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
  const { isSubscriber, isInTrial, isPersonalTrial, trialDaysRemaining, freeCreditsRemaining } = useTrialStatus();

  // Fetch students for quick access
  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
    retry: false,
  });

  // Fetch recent lessons (now returns paginated response)
  const { data: lessonData } = useQuery<PaginatedLessons>({
    queryKey: ["/api/lessons"],
    retry: false,
  });

  // Extract lesson array from the paginated response
  const lessons = lessonData?.lessons || [];
  const totalLessons = lessonData?.total || 0;

  // For demo purposes, we'll show the most recent lessons
  const recentLessons = lessons.slice(0, 3);

  // Get stats for the dashboard
  const stats = [
    {
      title: "Total Lessons",
      value: totalLessons,
      icon: <BookOpen className="h-10 w-10 text-primary" />,
      trend: "+5% from last week",
      color: "bg-blue-50"
    },
    {
      title: "Students",
      value: students.length,
      icon: <Users className="h-10 w-10 text-[#FFB400]" />,
      trend: "No change",
      color: "bg-amber-50"
    },
    {
      title: "Account Status",
      value: isSubscriber ? 'Unlimited' : (isInTrial ? 'Free Trial' : 'Free Plan'),
      icon: <Sparkles className="h-10 w-10 text-[#28A745]" />,
      trend: isSubscriber ? 'Unlimited lessons' : (isPersonalTrial ? `${trialDaysRemaining} day${trialDaysRemaining !== 1 ? 's' : ''} remaining` : 'Upgrade for unlimited'),
      color: "bg-green-50"
    },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-light">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            {/* Welcome section */}
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-nunito font-bold mb-3">Welcome, {user?.fullName}!</h1>
              <p className="text-gray-700 text-xl font-medium">Here's what's happening with your PlanWise ESL teaching</p>
            </div>

            <TrialStatusBanner />

            {/* The three steps that make PlanWise click; ticks itself off and disappears when done. */}
            {user && (
              <GettingStartedChecklist
                userId={user.id}
                state={{
                  hasStudent: students.length > 0,
                  hasLessonForStudent: lessons.some((l) => !!l.studentId),
                  hasSecondLessonForStudent: lessons.some((l, i) => !!l.studentId && lessons.some((m, j) => j !== i && m.studentId === l.studentId)),
                  hasStudentPage: students.some((st) => !!st.pageEnabled),
                }}
              />
            )}

            {/* Once a teacher has made enough lessons to judge, ask for an honest public review. */}
            {user && <ReviewRequestCard userId={user.id} totalLessons={totalLessons} />}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {stats.map((stat, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <div className={`p-3 rounded-lg mr-4 ${stat.color}`}>
                        {stat.icon}
                      </div>
                      <div>
                        <p className="text-gray-600 text-lg font-medium">{stat.title}</p>
                        <h3 className="text-3xl font-nunito font-bold my-1">{stat.value}</h3>
                        <p className="text-sm text-gray-600">{stat.trend}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="mb-10">
              <h2 className="text-2xl font-nunito font-bold mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link href="/generate">
                  <Button
                    className={`w-full ${totalLessons === 0 ? 'bg-green-600 hover:bg-green-700 shadow-lg' : 'bg-primary hover:bg-primary/90'} h-auto py-5 text-center relative`}
                  >
                    {totalLessons === 0 && (
                      <div className="absolute -top-2 -right-2 bg-yellow-500 text-white text-sm px-2 py-1 rounded-full font-bold">
                        Start Here!
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-lg">
                        {totalLessons === 0 ? 'Create Your First Lesson' : 'Generate New Lesson'}
                      </p>
                      <p className="text-sm text-white/90 mt-1">
                        {totalLessons === 0 ? 'Ready in 1–2 minutes' : 'For one of your students'}
                      </p>
                    </div>
                  </Button>
                </Link>
                <Link href="/students">
                  <Button variant="outline" className="w-full h-auto py-5 text-center">
                    <div>
                      <p className="font-bold text-lg">Add Student</p>
                      <p className="text-sm text-gray-600 mt-1">Create a student profile</p>
                    </div>
                  </Button>
                </Link>
                <Link href="/buy-credits">
                  <Button variant="outline" className="w-full h-auto py-5 text-center" disabled={isSubscriber}>
                    <div>
                      <p className="font-bold text-lg">
                        {isSubscriber ? 'Unlimited Active' : 'Upgrade to Unlimited'}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        {isSubscriber ? 'Manage in Settings' : '$19.99/mo · Cancel anytime'}
                      </p>
                    </div>
                  </Button>
                </Link>

                <Link href="/history">
                  <Button variant="outline" className="w-full h-auto py-5 text-center">
                    <div>
                      <p className="font-bold text-lg">Lesson History</p>
                      <p className="text-sm text-gray-600 mt-1">View past lessons</p>
                    </div>
                  </Button>
                </Link>
              </div>
            </div>

            {/* Feature Highlights - Only shown for users with 0 lessons */}
            {totalLessons === 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-nunito font-bold mb-6">What You Can Do with PLAN WISE ESL</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="bg-gradient-to-br from-blue-50 to-blue-100 shadow-md">
                    <CardContent className="p-8">
                      <div className="flex flex-col items-center text-center">
                        <div className="bg-blue-100 p-4 rounded-full mb-5">
                          <Lightbulb className="h-10 w-10 text-blue-600" />
                        </div>
                        <h3 className="font-nunito font-bold text-xl mb-3">Complete AI-Generated Lessons</h3>
                        <p className="text-gray-700 text-lg">Get full lessons including warm-up activities, vocabulary practice, reading comprehension, and discussion questions.</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-green-50 to-green-100 shadow-md">
                    <CardContent className="p-8">
                      <div className="flex flex-col items-center text-center">
                        <div className="bg-green-100 p-4 rounded-full mb-5">
                          <PenSquare className="h-10 w-10 text-green-600" />
                        </div>
                        <h3 className="font-nunito font-bold text-xl mb-3">Customized for Any Level</h3>
                        <p className="text-gray-700 text-lg">Choose from CEFR levels A1 to C2 to match your students' proficiency with appropriate vocabulary and grammar.</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-purple-50 to-purple-100 shadow-md">
                    <CardContent className="p-8">
                      <div className="flex flex-col items-center text-center">
                        <div className="bg-purple-100 p-4 rounded-full mb-5">
                          <Award className="h-10 w-10 text-purple-600" />
                        </div>
                        <h3 className="font-nunito font-bold text-xl mb-3">Ready-to-Teach Format</h3>
                        <p className="text-gray-700 text-lg">All lessons come in a clear, structured format that you can use immediately in your classroom with minimal preparation.</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Lessons */}
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle className="font-nunito text-2xl font-bold">Recent Lessons</CardTitle>
                </CardHeader>
                <CardContent>
                  {recentLessons.length > 0 ? (
                    <div className="space-y-5">
                      {recentLessons.map((lesson, idx) => (
                        <div key={idx} className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                          <div className="bg-primary/10 p-3 rounded-lg mr-4">
                            <BookOpen className="h-6 w-6 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-lg">{lesson.title}</h4>
                            <p className="text-sm text-gray-600 font-medium">
                              {new Date(lesson.createdAt).toLocaleDateString()}
                              {lesson.studentId && ` • Student #${lesson.studentId}`}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <BookOpen className="h-14 w-14 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-600 text-lg font-medium mb-2">No lessons yet</p>
                      <Link href="/generate">
                        <Button className="mt-4 bg-primary hover:bg-primary/90 px-6 py-3 text-lg font-bold">
                          Create Your First Lesson
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Students */}
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle className="font-nunito text-2xl font-bold">Your Students</CardTitle>
                </CardHeader>
                <CardContent>
                  {students.length > 0 ? (
                    <div className="space-y-5">
                      {students.slice(0, 5).map((student: Student, idx: number) => (
                        <div key={idx} className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                          <div className="bg-amber-100 p-3 rounded-lg mr-4">
                            <Users className="h-6 w-6 text-amber-500" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-lg">{student.name}</h4>
                            <p className="text-sm text-gray-600 font-medium">
                              Level: {student.cefrLevel}
                              {student.email && ` • ${student.email}`}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <Users className="h-14 w-14 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-600 text-lg font-medium mb-2">No students added yet</p>
                      <Link href="/students">
                        <Button className="mt-4 bg-primary hover:bg-primary/90 px-6 py-3 text-lg font-bold">
                          Add Your First Student
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
