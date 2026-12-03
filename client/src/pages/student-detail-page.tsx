import { trackEvent } from "@/lib/analytics";
import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Avatar, 
  AvatarFallback 
} from "@/components/ui/avatar";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StudentForm } from "@/components/student/student-form";
import { StudentPageLinkCard } from "@/components/student/student-page-link-card";
import { StudentPracticeCard } from "@/components/student/student-practice-card";
import { StudentPracticeLine, type PracticeProgress } from "@/components/student/student-practice-line";
import { StudentIdeasCard } from "@/components/student/student-ideas-card";
import { CoachPanel } from "@/components/coach/CoachPanel";
import { possessive } from "@/components/student-page/student-page-layout";
import { Badge } from "@/components/ui/badge";
import { ToastAction } from "@/components/ui/toast";
import { Loader2, BookOpen, Edit, ArrowLeft, Plus, User, AlertTriangle, LogOut, BookMarked, Library, Check, Star } from "lucide-react";
import { Student, Lesson } from "@shared/schema";
import { LESSON_STATUS_DONE, LESSON_STATUS_PLANNED, isLessonDone } from "@shared/student-page";
import { WORDS_ADDED_EXPLANATION } from "@/components/lesson/student-lesson-finish";

interface StudentLessonAssignment {
  id: number;
  lesson?: Lesson | null;
  /** "assigned" while planned, "completed" once marked done (shared/student-page.ts). */
  status?: string | null;
  completedAt?: string | null;
  /** The student made it on their page. */
  madeByStudent?: boolean;
  /** Made from one of the student's ideas. */
  fromIdea?: boolean;
  /** The planned lesson the student chose to do next. */
  isNext?: boolean;
}

interface StudentVocabularyItem {
  id: number;
  word: string;
  definition?: string | null;
  cefrLevel?: string | null;
  learnedAt: string;
}
import { useAuth } from "@/hooks/use-auth";

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const studentId = parseInt(id);
  const { toast } = useToast();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  // After "We did this": nudge straight to the student's next lesson, the
  // one that builds on the words just added.
  const [nextLessonNudge, setNextLessonNudge] = useState(false);
  const [activeTab, setActiveTab] = useState("lessons");
  const [isUnassignDialogOpen, setIsUnassignDialogOpen] = useState(false);
  const [unassignTarget, setUnassignTarget] = useState<{ assignmentId: number; lesson: Lesson } | null>(null);
  const [, navigate] = useLocation();
  const { logoutMutation } = useAuth();
  
  // Fetch student details
  const { 
    data: student,
    isLoading: isStudentLoading, 
    error: studentError 
  } = useQuery<Student>({
    queryKey: [`/api/students/${studentId}`],
    retry: false,
  });
  
  // Fetch student's lessons (from student-lesson associations)
  const { 
    data: studentLessons = [],
    isLoading: isLessonsLoading
  } = useQuery<StudentLessonAssignment[]>({
    queryKey: [`/api/students/${studentId}/lessons`],
    enabled: !!studentId,
    retry: false,
  });
  
  // Fetch student's vocabulary
  const { 
    data: vocabulary = [],
    isLoading: isVocabularyLoading
  } = useQuery<StudentVocabularyItem[]>({
    queryKey: [`/api/students/${studentId}/vocabulary`],
    enabled: !!studentId,
    retry: false,
  });

  // How the student is practising (the same per-teacher data as the home)
  const { data: progress = [] } = useQuery<Array<PracticeProgress & { studentId: number }>>({
    queryKey: ["/api/students/progress"],
    retry: false,
  });
  const practice = progress.find((p) => p.studentId === student?.id);

  // Update student mutation
  const updateStudentMutation = useMutation({
    mutationFn: async (studentData: Partial<Student>) => {
      const res = await apiRequest("PUT", `/api/students/${studentId}`, studentData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setIsEditDialogOpen(false);
      toast({
        title: "Student updated successfully!",
        description: "The student profile has been updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update student",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Unassign lesson mutation
  const unassignLessonMutation = useMutation({
    mutationFn: async (assignmentId: number) => {
      await apiRequest("DELETE", `/api/students/${studentId}/lessons/assignment/${assignmentId}`);
    },
    onSuccess: (_, assignmentId) => {
      toast({
        title: "Lesson Unassigned",
        description: `Lesson has been removed from this student's profile.`,
      });
      queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}/lessons`] });
      queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}/vocabulary`] });
      setIsUnassignDialogOpen(false);
      setUnassignTarget(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Unassign Lesson",
        description: error.message,
        variant: "destructive",
      });
      setIsUnassignDialogOpen(false);
      setUnassignTarget(null);
    }
  });

  // "We did this": the lesson's words join the student's list. "Undo" plans it again.
  const lessonStatusMutation = useMutation({
    mutationFn: async ({ assignmentId, status }: { assignmentId: number; status: string }) => {
      const res = await apiRequest("PUT", `/api/students/lessons/${assignmentId}/status`, { status });
      return await res.json() as { wordsAdded: number };
    },
    onSuccess: (result, { assignmentId, status }) => {
      queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}/lessons`] });
      queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}/vocabulary`] });
      queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}/practice`] });
      queryClient.invalidateQueries({ queryKey: ["/api/students/progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/taught-it"] });
      queryClient.invalidateQueries({ queryKey: ["/api/coach/next-steps"] });
      const name = student?.name ?? "the student";
      if (status === LESSON_STATUS_DONE) {
        trackEvent("lesson_marked_done", { words_added: result.wordsAdded });
        setNextLessonNudge(true);
        toast({
          title: "Marked as done",
          description: result.wordsAdded > 0
            ? `${result.wordsAdded} new ${result.wordsAdded === 1 ? "word" : "words"} added to ${name}'s list. ${WORDS_ADDED_EXPLANATION}`
            : `Its words were already in ${name}'s list.`,
          action: (
            <ToastAction
              altText="Undo marking this lesson as done"
              onClick={() => lessonStatusMutation.mutate({ assignmentId, status: LESSON_STATUS_PLANNED })}
            >
              Undo
            </ToastAction>
          ),
        });
      } else {
        toast({ title: "Back to planned", description: `The lesson's words were taken off ${name}'s list.` });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Couldn't update the lesson",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle form submission for student edit
  const handleUpdateStudent = (data: Pick<Student, 'name' | 'cefrLevel' | 'email' | 'notes'>) => {
    updateStudentMutation.mutate(data);
  };

  // Handle opening the unassign dialog
  const handleUnassignLesson = (assignmentData: { assignmentId: number, lesson: Lesson }) => {
    setUnassignTarget(assignmentData);
    setIsUnassignDialogOpen(true);
  };

  // Confirm unassignment
  const confirmUnassign = () => {
    if (unassignTarget) {
      unassignLessonMutation.mutate(unassignTarget.assignmentId);
    }
  };

  // Handle potential auth errors during fetch
  useEffect(() => {
    if (studentError && (studentError as Error & { status?: number }).status === 401) {
      toast({
        title: "Authentication Error",
        description: "Your session may have expired. Please log in again.",
        variant: "destructive",
      });
      logoutMutation.mutate();
      navigate('/auth');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentError]);

  // If error loading student
  if (studentError) {
    return (
      <div className="min-h-screen flex flex-col md:flex-row bg-gray-light">
        <Sidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <div className="text-red-500 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold mb-2">Student Not Found</h2>
                <p className="text-gray-600 mb-6">The student you're looking for doesn't exist or you don't have access to it.</p>
                <Link href="/students">
                  <Button className="bg-primary hover:bg-primary/90">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Students
                  </Button>
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // Get initials for avatar
  const getInitials = (name: string = "") => {
    if (!name) return "";
    return name
      .split(" ")
      .map(part => part[0])
      .join("")
      .toUpperCase();
  };

  // Format date
  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-light">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            {/* Back button and page header */}
            <div className="mb-6">
              <Link href="/students">
                <Button variant="outline" className="mb-4">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back to Students
                </Button>
              </Link>
              
              {isStudentLoading ? (
                <div className="flex items-center space-x-4">
                  <div className="h-12 w-12 rounded-full bg-gray-200 animate-pulse"></div>
                  <div>
                    <div className="h-6 w-40 bg-gray-200 animate-pulse rounded mb-2"></div>
                    <div className="h-4 w-24 bg-gray-200 animate-pulse rounded"></div>
                  </div>
                </div>
              ) : student ? (
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center">
                    <Avatar className="h-12 w-12 mr-4">
                      <AvatarFallback className="bg-primary text-brand-navy">
                        {getInitials(student.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h1 className="text-2xl md:text-3xl font-nunito font-bold">{student.name}</h1>
                      <div className="flex items-center mt-1">
                        <Badge variant="outline" className="mr-2 bg-amber-100 text-amber-800">
                          CEFR {student.cefrLevel}
                        </Badge>
                        {student.email && (
                          <span className="text-gray-500">{student.email}</span>
                        )}
                      </div>
                      <StudentPracticeLine student={student} progress={practice} location="student_detail" className="mt-2" />
                    </div>
                  </div>
                  
                  <div className="mt-4 md:mt-0 flex space-x-3">
                    <Link href={`/generate?studentId=${student.id}`}>
                      <Button className="bg-primary hover:bg-primary/90">
                        <Plus className="mr-2 h-4 w-4" /> New Lesson
                      </Button>
                    </Link>
                    
                    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline">
                          <Edit className="mr-2 h-4 w-4" /> Edit Profile
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle className="font-nunito text-xl">Edit Student</DialogTitle>
                        </DialogHeader>
                        {student && (
                          <StudentForm 
                            onSubmit={handleUpdateStudent}
                            isSubmitting={updateStudentMutation.isPending}
                            defaultValues={{
                              name: student.name,
                              cefrLevel: student.cefrLevel,
                              email: student.email || "",
                              notes: student.notes || "",
                            }}
                          />
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              ) : null}
            </div>
            
            {/* The coach's next step for this student */}
            {student && (
              <div className="mb-6">
                <CoachPanel studentId={student.id} studentName={student.name} />
              </div>
            )}

            {/* The student's own page (private link) */}
            {student && (
              <div className="mb-6">
                <StudentPageLinkCard student={student} />
              </div>
            )}

            {/* Topics the student suggested on their page */}
            {student && <StudentIdeasCard student={student} className="mb-6" />}

            {/* Content tabs */}
            {student && (
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="info" className="text-base px-6" data-testid="tab-student-info">
                    <User className="mr-2 h-4 w-4" /> Student Info
                  </TabsTrigger>
                  <TabsTrigger value="lessons" className="text-base px-6" data-testid="tab-lessons">
                    <BookOpen className="mr-2 h-4 w-4" /> Lessons
                  </TabsTrigger>
                  <TabsTrigger value="vocabulary" className="text-base px-6" data-testid="tab-vocabulary">
                    <BookMarked className="mr-2 h-4 w-4" /> Vocabulary
                  </TabsTrigger>
                </TabsList>
                
                {/* Student Info Tab */}
                <TabsContent value="info" className="mt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="font-nunito">Student Details</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-sm font-medium text-gray-500">Full Name</h3>
                            <p className="mt-1">{student.name}</p>
                          </div>
                          <div>
                            <h3 className="text-sm font-medium text-gray-500">CEFR Level</h3>
                            <p className="mt-1">{student.cefrLevel}</p>
                          </div>
                          <div>
                            <h3 className="text-sm font-medium text-gray-500">Email</h3>
                            <p className="mt-1">{student.email || "Not provided"}</p>
                          </div>
                          <div>
                            <h3 className="text-sm font-medium text-gray-500">Added on</h3>
                            <p className="mt-1">{formatDate(student.createdAt)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="font-nunito">Notes</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {student.notes ? (
                          <p className="text-gray-600">{student.notes}</p>
                        ) : (
                          <div className="text-center py-6">
                            <p className="text-gray-500">No notes added for this student.</p>
                            <Button 
                              variant="outline" 
                              className="mt-3"
                              onClick={() => setIsEditDialogOpen(true)}
                            >
                              <Edit className="mr-2 h-4 w-4" /> Add Notes
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
                
                {/* Lesson History Tab */}
                <TabsContent value="lessons" className="mt-0">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="font-nunito">Lesson History</CardTitle>
                      <Link href={`/generate?studentId=${student.id}`}>
                        <Button size="sm" className="bg-primary hover:bg-primary/90">
                          <Plus className="mr-2 h-4 w-4" />
                          {studentLessons.some((sl) => isLessonDone(sl.status)) ? `Make ${possessive(student.name)} next lesson` : "New Lesson"}
                        </Button>
                      </Link>
                    </CardHeader>
                    <CardContent>
                      {nextLessonNudge && (
                        <div className="mb-4 flex flex-col gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 sm:flex-row sm:items-center sm:justify-between">
                          <p>
                            <strong>{possessive(student.name)} next lesson can build on this.</strong>{" "}
                            {vocabulary.length > 0
                              ? `It avoids re-teaching the ${vocabulary.length} words now on ${possessive(student.name)} list, and can reuse them where they fit.`
                              : "It avoids re-teaching the words from this lesson."}
                          </p>
                          <Link href={`/generate?studentId=${student.id}`}>
                            <Button size="sm" className="shrink-0 bg-primary hover:bg-primary/90">
                              Make {possessive(student.name)} next lesson
                            </Button>
                          </Link>
                        </div>
                      )}
                      {isLessonsLoading ? (
                        <div className="flex justify-center py-8">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                      ) : studentLessons.length > 0 ? (
                        <div className="space-y-4">
                          {studentLessons.some((sl) => !isLessonDone(sl.status)) && (
                            <p className="text-sm text-gray-600">
                              Press “We did this” after class to add a lesson’s words to {possessive(student.name)} memory. Their next lesson can build on those words.
                            </p>
                          )}
                          {studentLessons
                            .filter((sl) => !!(sl.lesson && sl.lesson.title))
                            .map((sl) => {
                            const lesson = sl.lesson!;
                            const assignmentId = sl.id;
                            const done = isLessonDone(sl.status);
                            return (
                              <div key={assignmentId} className="flex flex-wrap items-center gap-y-3 p-4 bg-gray-50 rounded-lg">
                                <div className="bg-primary/10 p-2 rounded-lg mr-4">
                                  <BookOpen className="h-6 w-6 text-primary" />
                                </div>
                                <div className="flex-1 min-w-[12rem]">
                                  <h4 className="font-semibold">{lesson.title}</h4>
                                  <div className="flex flex-wrap items-center gap-2 mt-1">
                                    {done ? (
                                      <Badge variant="outline" className="bg-green-100 text-green-800" data-testid={`lesson-status-${assignmentId}`}>
                                        Done{sl.completedAt ? ` · ${new Date(sl.completedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""}
                                      </Badge>
                                    ) : (
                                      <Badge variant="outline" className="bg-amber-100 text-amber-800" data-testid={`lesson-status-${assignmentId}`}>
                                        Planned
                                      </Badge>
                                    )}
                                    <Badge variant="outline" className="bg-blue-100 text-blue-800">
                                      CEFR {lesson.cefrLevel}
                                    </Badge>
                                    {sl.madeByStudent && (
                                      <Badge variant="outline" className="bg-purple-100 text-purple-800" data-testid={`lesson-made-by-student-${assignmentId}`}>
                                        Made by {student.name}
                                      </Badge>
                                    )}
                                    {sl.fromIdea && (
                                      <Badge variant="outline" className="bg-purple-50 text-purple-800">
                                        From {possessive(student.name)} idea
                                      </Badge>
                                    )}
                                    {sl.isNext && (
                                      <Badge variant="outline" className="bg-yellow-100 text-yellow-900" data-testid={`lesson-next-${assignmentId}`}>
                                        <Star className="mr-1 h-3 w-3 fill-current" aria-hidden="true" />
                                        {possessive(student.name)} choice for next class
                                      </Badge>
                                    )}
                                    <span className="text-sm text-gray-500">
                                      {formatDate(lesson.createdAt)}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                  {!done && (
                                    <Button
                                      size="sm"
                                      className="bg-green-700 text-white hover:bg-green-800"
                                      onClick={() => lessonStatusMutation.mutate({ assignmentId, status: LESSON_STATUS_DONE })}
                                      disabled={lessonStatusMutation.isPending}
                                      data-testid={`button-lesson-done-${assignmentId}`}
                                    >
                                      <Check className="mr-1 h-4 w-4" /> We did this
                                    </Button>
                                  )}
                                  <Link href={`/history/${lesson.id}`}>
                                    <Button variant="outline" size="sm">View</Button>
                                  </Link>
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="text-orange-600 border-orange-200 hover:bg-orange-100 hover:text-orange-700"
                                    onClick={() => handleUnassignLesson({ assignmentId, lesson: lesson as Lesson })}
                                    disabled={unassignLessonMutation.isPending}
                                  >
                                    <LogOut className="mr-1 h-4 w-4" /> Unassign
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">No lessons yet</h3>
                          <p className="text-gray-500 max-w-md mx-auto mb-6">
                            No lessons have been made for this student yet. Each lesson gives them five new words, a levelled reading, practice activities and a deep conversation.
                          </p>
                          <Link href={`/generate?studentId=${student.id}`}>
                            <Button className="bg-primary hover:bg-primary/90">
                              <Plus className="mr-2 h-4 w-4" /> Create First Lesson
                            </Button>
                          </Link>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                
                {/* Vocabulary Tab */}
                <TabsContent value="vocabulary" className="mt-0 space-y-6">
                  <StudentPracticeCard student={student} />
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-nunito">Learned Vocabulary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isVocabularyLoading ? (
                        <div className="flex justify-center py-8">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                      ) : vocabulary.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {vocabulary.map((vocab) => (
                            <div key={vocab.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200" data-testid={`vocabulary-${vocab.id}`}>
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h4 className="font-semibold text-lg" data-testid={`vocab-word-${vocab.id}`}>{vocab.word}</h4>
                                  {vocab.definition && (
                                    <p className="text-gray-600 mt-1" data-testid={`vocab-definition-${vocab.id}`}>{vocab.definition}</p>
                                  )}
                                  <div className="flex items-center gap-2 mt-2">
                                    {vocab.cefrLevel && (
                                      <Badge variant="outline" className="text-xs bg-purple-100 text-purple-800">
                                        {vocab.cefrLevel}
                                      </Badge>
                                    )}
                                    <span className="text-xs text-gray-500">
                                      {formatDate(vocab.learnedAt)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <BookMarked className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">No vocabulary yet</h3>
                          <p className="text-gray-500 mb-6">
                            A lesson's words appear here when you mark it as done ("We did this").
                          </p>
                          <Link href={`/generate?studentId=${student.id}`}>
                            <Button className="bg-primary hover:bg-primary/90">
                              <Plus className="mr-2 h-4 w-4" /> Create Lesson
                            </Button>
                          </Link>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            )}
          </div>
        </main>
      </div>

      {/* Unassign Lesson Confirmation Dialog */}
      <Dialog open={isUnassignDialogOpen} onOpenChange={setIsUnassignDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-orange-500 mr-2" />
              Confirm Unassignment
            </DialogTitle>
            <DialogDescription className="pt-2">
              Are you sure you want to unassign the lesson 
              <span className="font-semibold"> "{unassignTarget?.lesson.title}" </span> 
              from this student? The lesson itself will not be deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-end mt-4">
            <Button 
              variant="outline" 
              onClick={() => setIsUnassignDialogOpen(false)}
              disabled={unassignLessonMutation.isPending}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              className="bg-orange-600 hover:bg-orange-700"
              onClick={confirmUnassign}
              disabled={unassignLessonMutation.isPending}
            >
              {unassignLessonMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Unassigning...
                </>
              ) : (
                <>Unassign Lesson</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
