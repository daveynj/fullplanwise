import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { ProtectedRoute } from "./lib/protected-route";
import { AuthenticatedLandingRedirect } from "./lib/authenticated-landing-redirect";
import { AuthProvider } from "./hooks/use-auth";
import { ConsentBar } from "@/components/consent-bar";

// Pages needed on first visit stay in the main bundle
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing-page";

// Everything else is loaded on demand so first load downloads less JavaScript
const AuthPage = lazy(() => import("@/pages/auth-page"));
const DashboardPage = lazy(() => import("@/pages/dashboard-page"));
const LessonGeneratorPage = lazy(() => import("@/pages/lesson-generator-page"));
const StudentsPage = lazy(() => import("@/pages/students-page"));
const StudentDetailPage = lazy(() => import("@/pages/student-detail-page"));
const TeachPage = lazy(() => import("@/pages/teach-page"));
const LessonHistoryPage = lazy(() => import("@/pages/lesson-history-page"));
const BuyCreditsPage = lazy(() => import("@/pages/buy-credits-page"));
const SettingsPage = lazy(() => import("@/pages/settings-page"));
const FullScreenLessonPage = lazy(() => import("@/pages/full-screen-lesson-page"));
const SubscriptionSuccessPage = lazy(() => import("@/pages/subscription-success-page"));
const ForgotPasswordPage = lazy(() => import("@/pages/forgot-password-page"));
const ResetPasswordPage = lazy(() => import("@/pages/reset-password-page"));
const AdminDashboardPage = lazy(() =>
  import("@/pages/admin-dashboard-page").then((m) => ({ default: m.AdminDashboardPage })),
);
const TwitterCardPreview = lazy(() => import("@/pages/twitter-card-preview"));
const GrammarTestPage = lazy(() => import("@/pages/grammar-test-page"));
const GrammarComponentShowcase = lazy(() =>
  import("@/components/lesson/grammar-component-showcase").then((m) => ({
    default: m.GrammarComponentShowcase,
  })),
);
const PublicLibraryPage = lazy(() => import("@/pages/public-library-page"));
const AdminLessonManagementPage = lazy(() => import("@/pages/admin-lesson-management-page"));
const BlogIndex = lazy(() => import("@/pages/blog-index"));
const BlogPost = lazy(() => import("@/pages/blog-post"));
const PublicLessonsIndexPage = lazy(() => import("@/pages/public-lessons-index-page"));
const MarketingPage = lazy(() => import("@/pages/marketing-page"));
const AdminBlogPosts = lazy(() => import("@/pages/admin-blog-posts"));
// A student's own page (/s/<code>), reached by the private link from their teacher
const StudentPageHomePage = lazy(() => import("@/pages/student-page-home"));
const StudentPageWordsPage = lazy(() => import("@/pages/student-page-words"));
const StudentPageFlashcardsPage = lazy(() => import("@/pages/student-page-flashcards"));
const StudentPageLessonPage = lazy(() => import("@/pages/student-page-lesson"));
const StudentPageNextPage = lazy(() => import("@/pages/student-page-next"));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

function GrammarShowcasePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <GrammarComponentShowcase />
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <AuthenticatedLandingRedirect path="/" component={LandingPage} />
      <ProtectedRoute path="/dashboard" component={DashboardPage} />
      <ProtectedRoute path="/generate" component={LessonGeneratorPage} />
      <ProtectedRoute path="/students" component={StudentsPage} />
      <ProtectedRoute path="/students/:id" component={StudentDetailPage} />
      <ProtectedRoute path="/history" component={LessonHistoryPage} />
      <ProtectedRoute path="/history/:id" component={FullScreenLessonPage} />
      <Route path="/lessons/:id" component={FullScreenLessonPage} />
      <ProtectedRoute path="/fullscreen/:id" component={FullScreenLessonPage} />
      <ProtectedRoute path="/teach/:id" component={TeachPage} />
      <ProtectedRoute path="/public-library" component={PublicLibraryPage} />
      <ProtectedRoute path="/buy-credits" component={BuyCreditsPage} />
      <ProtectedRoute path="/subscription-success" component={SubscriptionSuccessPage} />
      <ProtectedRoute path="/settings" component={SettingsPage} />
      <ProtectedRoute path="/admin" component={AdminDashboardPage} requireAdmin={true} />
      <ProtectedRoute path="/admin/lessons" component={AdminLessonManagementPage} requireAdmin={true} />
      <ProtectedRoute path="/admin/blog" component={AdminBlogPosts} requireAdmin={true} />
      <ProtectedRoute path="/grammar-test" component={GrammarTestPage} />
      <ProtectedRoute path="/grammar-showcase" component={GrammarShowcasePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/esl-lessons" component={PublicLessonsIndexPage} />
      <Route path="/esl-lessons/topics/:tag" component={PublicLessonsIndexPage} />
      <Route path="/esl-lessons/:level/topics/:tag" component={PublicLessonsIndexPage} />
      <Route path="/esl-lessons/:level/:slug" component={FullScreenLessonPage} />
      <Route path="/esl-lessons/:level" component={PublicLessonsIndexPage} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/blog" component={BlogIndex} />
      <Route path="/how-it-works" component={MarketingPage} />
      <Route path="/about" component={MarketingPage} />
      <Route path="/privacy" component={MarketingPage} />
      <Route path="/terms" component={MarketingPage} />
      <Route path="/pricing" component={MarketingPage} />
      <Route path="/student-experience" component={MarketingPage} />
      <Route path="/try-a-lesson" component={MarketingPage} />
      <Route path="/for/online-tutors" component={MarketingPage} />
      <Route path="/for/preply-tutors" component={MarketingPage} />
      <Route path="/for/italki-tutors" component={MarketingPage} />
      <Route path="/for/freelance-esl-teachers" component={MarketingPage} />
      <Route path="/for/language-schools" component={MarketingPage} />
      <Route path="/for/new-esl-teachers" component={MarketingPage} />
      <Route path="/for/experienced-esl-teachers" component={MarketingPage} />
      <Route path="/compare" component={MarketingPage} />
      <Route path="/compare/engoo" component={MarketingPage} />
      <Route path="/compare/esl-pals" component={MarketingPage} />
      <Route path="/compare/breaking-news-english" component={MarketingPage} />
      <Route path="/compare/printdiscuss" component={MarketingPage} />
      <Route path="/compare/edio" component={MarketingPage} />
      <Route path="/compare/immerly" component={MarketingPage} />
      <Route path="/compare/esl-joy" component={MarketingPage} />
      <Route path="/compare/twee" component={MarketingPage} />
      <Route path="/compare/magicschool-diffit" component={MarketingPage} />
      <Route path="/compare/esl-brains" component={MarketingPage} />
      <Route path="/compare/fluentize" component={MarketingPage} />
      <Route path="/compare/linguahouse" component={MarketingPage} />
      <Route path="/compare/off2class" component={MarketingPage} />
      <Route path="/compare/chatgpt" component={MarketingPage} />
      <Route path="/compare/cefr-benchmark" component={MarketingPage} />
      <Route path="/compare/student-memory-proof" component={MarketingPage} />
      <Route path="/compare/same-lesson-three-tools" component={MarketingPage} />
      <Route path="/compare/esl-tools-for-one-to-one-tutors-2026" component={MarketingPage} />
      <Route path="/guides" component={MarketingPage} />
      <Route path="/guides/how-to-plan-an-esl-conversation-lesson" component={MarketingPage} />
      <Route path="/guides/esl-conversation-topics-by-level" component={MarketingPage} />
      <Route path="/guides/cefr-levels-explained" component={MarketingPage} />
      <Route path="/guides/personalise-esl-lessons" component={MarketingPage} />
      <Route path="/guides/free-esl-conversation-lessons-for-adults" component={MarketingPage} />
      <Route path="/guides/free-b1-esl-conversation-lessons" component={MarketingPage} />
      <Route path="/guides/christmas-and-new-year-esl-lessons-for-adults" component={MarketingPage} />
      <Route path="/guides/30-minute-online-esl-conversation-lesson" component={MarketingPage} />
      <Route path="/guides/esl-lessons-for-adults-learning-english-as-a-hobby" component={MarketingPage} />
      <Route path="/guides/ai-tools-and-prompts-for-esl-tutors" component={MarketingPage} />
      <Route path="/guides/running-out-of-conversation-topics-regular-student" component={MarketingPage} />
      <Route path="/guides/speaking-warm-up-using-last-weeks-words" component={MarketingPage} />
      <Route path="/guides/structure-free-talk-lessons" component={MarketingPage} />
      <Route path="/guides/track-topics-and-vocabulary-for-each-esl-student" component={MarketingPage} />
      <Route path="/guides/ai-esl-lesson-generator-for-one-to-one-tutors" component={MarketingPage} />
      <Route path="/guides/track-esl-student-progress-and-vocabulary-tools" component={MarketingPage} />
      <Route path="/guides/business-english-role-play-scenarios-b2-c1" component={MarketingPage} />
      <Route path="/guides/five-conversation-questions-for-adult-b1-students" component={MarketingPage} />
      <Route path="/guides/last-five-minutes-of-a-conversation-lesson" component={MarketingPage} />
      <Route path="/guides/prepare-trial-lesson-in-10-minutes" component={MarketingPage} />
      <Route path="/guides/reuse-one-esl-lesson-with-several-students" component={MarketingPage} />
      <Route path="/guides/show-conversation-student-progress-three-months" component={MarketingPage} />
      <Route path="/guides/tutor-notes-after-preply-cambly-italki-lessons" component={MarketingPage} />
      <Route path="/guides/vocabulary-tracker-for-online-english-tutors" component={MarketingPage} />
      <Route path="/guides/zero-prep-activities-for-online-tutors" component={MarketingPage} />
      <Route path="/guides/simplify-news-article-to-b1-for-conversation-lesson" component={MarketingPage} />
      <Route path="/guides/teach-job-interview-english-online-b1-c1" component={MarketingPage} />
      <Route path="/guides/teach-meetings-english-one-to-one" component={MarketingPage} />
      <Route path="/guides/teach-negotiation-language-b2-c1" component={MarketingPage} />
      <Route path="/guides/teach-idioms-and-phrasal-verbs-in-conversation-lessons" component={MarketingPage} />
      <Route path="/guides/british-vs-american-english-what-to-teach-adult-students" component={MarketingPage} />
      <Route path="/guides/find-a-new-students-level-in-the-first-lesson" component={MarketingPage} />
      <Route path="/guides/free-conversation-lesson-resources-for-one-to-one-tutors" component={MarketingPage} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      <Route path="/reset-password/:token" component={ResetPasswordPage} />
      <Route path="/twitter-card" component={TwitterCardPreview} />
      <Route path="/s/:token/words" component={StudentPageWordsPage} />
      <Route path="/s/:token/flashcards" component={StudentPageFlashcardsPage} />
      <Route path="/s/:token/lessons/:lessonId" component={StudentPageLessonPage} />
      <Route path="/s/:token/next" component={StudentPageNextPage} />
      <Route path="/s/:token" component={StudentPageHomePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <Router />
        </Suspense>
        <Toaster />
        <ConsentBar />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
