import { trackEvent } from "@/lib/analytics";
import { useState, useEffect, useRef } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { LessonForm } from "@/components/lesson/lesson-form";
import { LoadingOverlay } from "@/components/shared/loading-overlay";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { LessonGenerateParams, Student } from "@shared/schema";
import { decodeLessonContent } from "@shared/lesson-content";
import { useLocation } from "wouter";
import { useTrialStatus } from "@/hooks/use-trial-status";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { KeepBuildingCard, useKeepSummary } from "@/components/keep-building-card";

export default function LessonGeneratorPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [generatingLesson, setGeneratingLesson] = useState(false);
  const [pollingJobId, setPollingJobId] = useState<string | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { canGenerateLessons, refetch: refetchTrialStatus } = useTrialStatus();
  // When a teacher's free time is over, the lesson maker shows what they've
  // built and how to keep building, instead of an error.
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { data: keepSummary } = useKeepSummary(upgradeOpen);

  const urlParams = new URLSearchParams(window.location.search);
  const studentIdFromUrl = urlParams.get('studentId');
  // "Make this lesson" on a student's idea opens the form with the idea's
  // topic and the student's level; the idea is marked as made with the lesson.
  const ideaIdFromUrl = Number(urlParams.get('ideaId')) || undefined;
  const topicFromUrl = urlParams.get('topic') ?? undefined;
  const levelFromUrl = urlParams.get('level') ?? undefined;

  useEffect(() => {
    setGeneratingLesson(false);
  }, []);

  // Clean up polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  // Who the lesson being made is for, so the wait can explain the student's word memory.
  const [overlayStudent, setOverlayStudent] = useState<string | undefined>();

  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
    retry: false,
  });

  const handleJobComplete = (lesson: any) => {
    if (pollingRef.current) clearInterval(pollingRef.current);
    pollingRef.current = null;
    setPollingJobId(null);
    setGeneratingLesson(false);

    if (lesson && lesson.id) {
      trackEvent("lesson_generated", { cefr_level: lesson.cefrLevel, for_student: !!lesson.studentId });
      toast({
        title: "Lesson generated successfully!",
        description: "Opening your new lesson...",
      });

      if (lesson.content) {
        queryClient.setQueryData([`/api/lessons/${lesson.id}`], {
          id: lesson.id,
          title: lesson.title,
          topic: lesson.topic,
          cefrLevel: lesson.cefrLevel,
          content: decodeLessonContent(lesson.content),
          grammarSpotlight: lesson.grammarSpotlight,
          teacherId: lesson.teacherId,
          studentId: lesson.studentId,
          notes: lesson.notes || "Auto-saved lesson",
          category: lesson.category || 'general',
          tags: lesson.tags || [],
          isPublic: false,
          publicCategory: null,
          createdAt: lesson.createdAt || lesson.generatedAt,
        });
      }

      setLocation(`/lessons/${lesson.id}`);

      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/user"] });
        queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
        if (lesson.studentId) {
          queryClient.invalidateQueries({ queryKey: [`/api/students/${lesson.studentId}/lessons`] });
          queryClient.invalidateQueries({ queryKey: [`/api/students/${lesson.studentId}/ideas`] });
          queryClient.invalidateQueries({ queryKey: ["/api/student-requests"] });
        }
      }, 100);
    } else {
      toast({
        title: "Lesson created but couldn't be opened automatically",
        description: "Please check your lesson history to view this lesson.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
    }
  };

  const startPolling = (jobId: string) => {
    setPollingJobId(jobId);
    if (pollingRef.current) clearInterval(pollingRef.current);

    pollingRef.current = setInterval(async () => {
      try {
        const res = await apiRequest("GET", `/api/lessons/job/${jobId}`);
        const data = await res.json();

        if (data.status === 'complete') {
          handleJobComplete(data.lesson);
        } else if (data.status === 'error') {
          if (pollingRef.current) clearInterval(pollingRef.current);
          pollingRef.current = null;
          setPollingJobId(null);
          setGeneratingLesson(false);
          toast({
            title: "Failed to generate lesson",
            description: data.error || "An unexpected error occurred.",
            variant: "destructive",
          });
        }
        // If 'pending', keep polling
      } catch (err: any) {
        if (pollingRef.current) clearInterval(pollingRef.current);
        pollingRef.current = null;
        setPollingJobId(null);
        setGeneratingLesson(false);
        // Lesson may have saved even if polling lost track of it
        queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
        toast({
          title: "Connection lost while waiting",
          description: "Your lesson may have finished saving — please check your Lesson Library. If it's not there, try generating again.",
          variant: "destructive",
        });
      }
    }, 5000);
  };

  const generateLessonMutation = useMutation({
    mutationFn: async (params: LessonGenerateParams) => {
      const res = await fetch("/api/lessons/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
        credentials: "include",
      });
      if (res.status === 409) {
        // A generation job is already pending — resume polling it
        const data = await res.json();
        if (data.jobId) return data;
        throw new Error(data.message || "A lesson is already being generated.");
      }
      if (!res.ok) {
        const text = (await res.text()) || res.statusText;
        let message = text;
        try {
          message = JSON.parse(text).message || text;
        } catch {}
        throw Object.assign(new Error(message), { status: res.status });
      }
      return await res.json();
    },
    onMutate: () => {
      setGeneratingLesson(true);
    },
    onSuccess: (data) => {
      if (data.jobId) {
        // New async job pattern — start polling
        startPolling(data.jobId);
      } else if (data && data.id) {
        // Legacy direct response fallback
        handleJobComplete(data);
      } else {
        setGeneratingLesson(false);
        toast({
          title: "Lesson created but couldn't be opened automatically",
          description: "Please check your lesson history to view this lesson.",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
      }
    },
    onError: (error: Error & { status?: number }) => {
      setGeneratingLesson(false);
      if (error.status === 402) {
        // Free time ended while the form was open.
        setUpgradeOpen(true);
        void refetchTrialStatus?.();
        return;
      }
      toast({
        title: "Failed to generate lesson",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGenerateLesson = (params: LessonGenerateParams) => {
    // Prevent double-submit while a generation is already in flight
    if (generateLessonMutation.isPending || generatingLesson) return;

    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to generate lessons.",
        variant: "destructive",
      });
      return;
    }

    if (!canGenerateLessons && !user.isAdmin) {
      setUpgradeOpen(true);
      return;
    }

    setOverlayStudent(students.find((s) => params.studentId != null && String(s.id) === String(params.studentId))?.name);
    generateLessonMutation.mutate(ideaIdFromUrl ? { ...params, ideaId: ideaIdFromUrl } : params);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-light">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-nunito font-bold">Generate New Lesson</h1>
                <p className="text-gray-600">A finished lesson for your student, ready to teach in 1–2 minutes</p>
              </div>
            </div>

            <div className="max-w-3xl mx-auto">
              <LessonForm
                students={students}
                onSubmit={handleGenerateLesson}
                initialStudentId={studentIdFromUrl || undefined}
                initialTopic={topicFromUrl}
                initialCefrLevel={levelFromUrl}
              />
            </div>
          </div>
        </main>
      </div>

      <Dialog open={upgradeOpen} onOpenChange={setUpgradeOpen}>
        <DialogContent className="max-w-lg p-0 border-0 bg-transparent shadow-none">
          <DialogTitle className="sr-only">Keep building your students' lessons</DialogTitle>
          {upgradeOpen && <KeepBuildingCard summary={keepSummary} mode="ended" location="lesson_maker" />}
        </DialogContent>
      </Dialog>

      <LoadingOverlay
        isLoading={generatingLesson}
        message="Creating Your Lesson"
        progressText="Your lesson will open automatically when ready..."
        studentName={overlayStudent}
      />
    </div>
  );
}
