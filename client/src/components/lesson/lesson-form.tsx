import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Student, AIProviderEnum, LessonCategoryEnum, CATEGORY_LABELS } from "@shared/schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ChevronDown } from "lucide-react";
import { expressionsRulesFor } from "@shared/lesson-expressions";
import { grammarTopicHint } from "@shared/topic-hints";
import { useTrialStatus } from "@/hooks/use-trial-status";
import { useAuth } from "@/hooks/use-auth";
import { TaughtPrompt } from "@/components/lesson/taught-prompt";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { initialStudentMode, type StudentMode } from "@/components/lesson/student-mode";
import { Link } from "wouter";
import { buildLessonRequest, includesExpressions } from "@/components/lesson/lesson-request";

// CEFR levels, with the name a teacher would say out loud.
const cefrLevels = [
  { value: "A1", label: "Beginner" },
  { value: "A2", label: "Elementary" },
  { value: "B1", label: "Intermediate" },
  { value: "B2", label: "Upper intermediate" },
  { value: "C1", label: "Advanced" },
  { value: "C2", label: "Proficiency" },
];
const isLevel = (value: string | null | undefined): value is string =>
  !!value && cefrLevels.some((level) => level.value === value);

// Schema for the form
const formSchema = z.object({
  studentId: z.string().optional(),
  // No level is chosen for a new student: the teacher picks it, so a lesson is
  // never made at a level nobody chose.
  cefrLevel: z.string().min(1, "Choose a level"),
  topic: z.string().trim().min(3, "Write a topic, or pick one"),
  targetVocabulary: z.string().optional(),
  aiProvider: AIProviderEnum.default("gemini"),
  focus: z.string().default("general"),
  lessonLength: z.number().default(60),
  category: LessonCategoryEnum.default("general"),
});

type FormValues = z.infer<typeof formSchema>;

interface LessonFormProps {
  students: Student[];
  onSubmit: (data: any) => void;
  /** Called when an expired teacher clicks the main button, so the page can open KeepBuildingCard. */
  onUpgradeRequired?: () => void;
  initialStudentId?: string;
  /** Filled in when making a lesson from a student's idea. */
  initialTopic?: string;
  initialCefrLevel?: string;
  /** A new student's first name typed before sign-up: the form opens on "a new student" with it filled in. */
  initialNewStudentName?: string;
}

export { topicIdeas } from "./topic-ideas";
import { topicIdeas } from "./topic-ideas";

export function LessonForm({ students, onSubmit, onUpgradeRequired, initialStudentId, initialTopic, initialCefrLevel, initialNewStudentName }: LessonFormProps) {
  const presetName = initialStudentId ? "" : (initialNewStudentName ?? "").trim().slice(0, 60);
  const levelFromLink = isLevel(initialCefrLevel) ? initialCefrLevel : "";
  // The level follows the chosen student until the teacher picks one.
  const [levelChosenByTeacher, setLevelChosenByTeacher] = useState(!!levelFromLink);
  const [moreOpen, setMoreOpen] = useState(false);
  const { canGenerateLessons, isLoading: trialStatusLoading } = useTrialStatus();
  const { user } = useAuth();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      studentId: initialStudentId || "none",
      cefrLevel: levelFromLink,
      topic: initialTopic ?? "",
      targetVocabulary: "",
      aiProvider: "gemini",
      focus: "general",
      lessonLength: 60,
      category: "general",
    },
  });

  // Start from the student the teacher made a lesson for last time, so the
  // next lesson builds on that student's words instead of "No specific
  // student". A student chosen in the link (?studentId=) always wins.
  const lastStudentKey = user ? `planwise.lastStudent.${user.id}` : null;
  useEffect(() => {
    if (!lastStudentKey || initialStudentId) return;
    if (form.getValues("studentId") !== "none" || form.formState.dirtyFields.studentId) return;
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(lastStudentKey);
    } catch {
      saved = null;
    }
    if (saved && students.some((s) => String(s.id) === saved)) {
      form.setValue("studentId", saved);
    }
  }, [students, lastStudentKey, initialStudentId, form]);
  const selectedStudentId = form.watch("studentId");
  const selectedStudent = students.find((s) => String(s.id) === selectedStudentId);

  // "Who is this lesson for?" Teachers with students pick one; teachers
  // without any type a first name, which creates the student on the spot.
  // A lesson for a named student is what makes PlanWise remember their words.
  const [studentModeState, setStudentMode] = useState<StudentMode>(() =>
    presetName ? "new" : initialStudentMode(students.length, initialStudentId),
  );
  // A teacher with no students must name one: "just exploring" (even from a
  // ?studentId=none link) is only available once they have at least one.
  const noStudents = students.length === 0;
  const studentMode: StudentMode = noStudents && studentModeState === "none" ? "new" : studentModeState;
  const [newStudentName, setNewStudentName] = useState(presetName);
  const [newStudentAbout, setNewStudentAbout] = useState("");
  const [askedForName, setAskedForName] = useState(false);
  const [creatingStudent, setCreatingStudent] = useState(false);
  const [studentError, setStudentError] = useState<string | null>(null);
  useEffect(() => {
    // Students load after the form: switch to picking one once they arrive,
    // unless the teacher already started typing a new name.
    if (students.length > 0 && studentMode === "new" && !newStudentName.trim()) setStudentMode("existing");
  }, [students.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // A chosen student's lesson starts at that student's level. A new student,
  // or no student, starts with no level chosen.
  const studentLevel = studentMode === "existing" && isLevel(selectedStudent?.cefrLevel) ? selectedStudent!.cefrLevel : "";
  useEffect(() => {
    if (levelChosenByTeacher) return;
    if (form.getValues("cefrLevel") !== studentLevel) {
      form.setValue("cefrLevel", studentLevel, { shouldValidate: form.formState.isSubmitted });
    }
  }, [studentLevel, levelChosenByTeacher, form]);

  // The idioms & phrasal verbs switch follows the level's default until the
  // teacher changes it; it is never offered for A1.
  const [expressionsChoice, setExpressionsChoice] = useState<boolean | null>(null);
  const cefrLevel = form.watch("cefrLevel");
  const expressionsRules = cefrLevel ? expressionsRulesFor(cefrLevel) : null;
  const expressionsOn = !!cefrLevel && includesExpressions(cefrLevel, expressionsChoice);
  const category = form.watch("category");

  // Gentle, non-blocking check when a teacher enters a grammar point instead
  // of a conversation topic. Never blocks: "Keep my topic" or a second submit
  // proceeds with whatever they wrote.
  const topicValue = form.watch("topic") || "";
  const normalizedTopic = topicValue.trim().toLowerCase();
  const [keptGrammarTopic, setKeptGrammarTopic] = useState<string | null>(null);
  const [grammarCheckPending, setGrammarCheckPending] = useState(false);
  const activeGrammarHint =
    keptGrammarTopic === normalizedTopic ? null : grammarTopicHint(topicValue);

  const runSubmit = async (values: FormValues, skipGrammarCheck = false) => {
    setStudentError(null);
    if (studentMode === "new") {
      const name = newStudentName.trim();
      if (!name && (noStudents || !askedForName)) {
        // No students yet: the name is required, every time. Otherwise ask
        // once; pressing the button again makes the lesson without a student.
        setAskedForName(true);
        return;
      }
    }

    const norm = values.topic.trim().toLowerCase();
    if (!skipGrammarCheck && grammarTopicHint(values.topic) && keptGrammarTopic !== norm && !grammarCheckPending) {
      setGrammarCheckPending(true);
      return;
    }
    setGrammarCheckPending(false);

    if (studentMode === "new") {
      const name = newStudentName.trim();
      if (name) {
        setCreatingStudent(true);
        try {
          const res = await apiRequest("POST", "/api/students", {
            name,
            cefrLevel: values.cefrLevel,
            ...(newStudentAbout.trim() ? { notes: newStudentAbout.trim() } : {}),
          });
          const created = (await res.json()) as { id: number };
          // Counted in Analytics by the server (student_added), not here.
          await queryClient.invalidateQueries({ queryKey: ["/api/students"] });
          values = { ...values, studentId: String(created.id) };
          // The level the teacher just chose stays when the form switches to this student.
          setLevelChosenByTeacher(true);
          form.setValue("studentId", String(created.id));
          setStudentMode("existing");
          setNewStudentName("");
          setNewStudentAbout("");
        } catch {
          setStudentError(
            noStudents
              ? "We couldn’t save the student. Please try again."
              : "We couldn’t save the student. Try again, or make a lesson without a student.",
          );
          setCreatingStudent(false);
          return;
        }
        setCreatingStudent(false);
      } else {
        values = { ...values, studentId: "none" };
      }
    } else if (studentMode === "none") {
      values = { ...values, studentId: "none" };
    }

    const request = buildLessonRequest({
      cefrLevel: values.cefrLevel,
      topic: values.topic,
      studentId: values.studentId && values.studentId !== "none" ? parseInt(values.studentId) : undefined,
      category: values.category,
      targetVocabulary: values.targetVocabulary,
      expressionsChoice,
    });

    if (lastStudentKey) {
      try {
        if (request.studentId) window.localStorage.setItem(lastStudentKey, String(request.studentId));
      } catch {
        // Private windows can refuse storage; the form then starts from "No specific student".
      }
    }
    onSubmit(request);
  };

  const handleUseSuggestedTopic = (suggestion: string) => {
    const wasPending = grammarCheckPending;
    setGrammarCheckPending(false);
    setKeptGrammarTopic(null);
    form.setValue("topic", suggestion, { shouldValidate: true, shouldDirty: true });
    if (wasPending) {
      void form.handleSubmit((values) => runSubmit(values, true))();
    }
  };

  const handleKeepMyTopic = (norm: string) => {
    const wasPending = grammarCheckPending;
    setGrammarCheckPending(false);
    setKeptGrammarTopic(norm);
    if (wasPending) {
      void form.handleSubmit((values) => runSubmit(values, true))();
    }
  };

  const canGenerate = canGenerateLessons || !!user?.isAdmin;
  const freeTimeEnded = !trialStatusLoading && !canGenerate;
  const lessonFor =
    studentMode === "new" ? newStudentName.trim() : studentMode === "existing" ? selectedStudent?.name?.trim() ?? "" : "";
  const levelName = cefrLevels.find((level) => level.value === cefrLevel)?.label;
  const moreSummary = [
    CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] ?? "General English",
    cefrLevel && expressionsRules ? `idioms & phrasal verbs ${expressionsOn ? "on" : "off"}` : null,
  ].filter(Boolean).join(" · ");

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) => runSubmit(values, false))}
        className="rounded-xl border border-gray-200 bg-white p-5 md:p-6 space-y-4"
        noValidate
      >
        {/* Who is this lesson for? */}
        <section className="space-y-2" data-testid="who-is-this-for">
          <div>
            <h2 className="text-base font-semibold text-brand-navy">Who is this lesson for?</h2>
            <p className="text-sm font-normal text-gray-600">
              PlanWise remembers each student’s words, so their next lesson builds on this one.
            </p>
          </div>

          {studentMode === "existing" && students.length > 0 && (
            <FormField
              control={form.control}
              name="studentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="sr-only">Student</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      if (value === "__new") {
                        setStudentMode("new");
                        field.onChange("none");
                      } else {
                        field.onChange(value);
                      }
                    }}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full bg-white">
                        <SelectValue placeholder="Choose a student" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem key={student.id} value={student.id.toString()}>
                          {student.name} ({student.cefrLevel})
                        </SelectItem>
                      ))}
                      <SelectItem value="__new">+ A new student</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {studentMode === "new" && (
            <div className="space-y-2">
              <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                <Input
                  aria-label="Student’s first name"
                  placeholder="First name, e.g. Maria"
                  value={newStudentName}
                  onChange={(e) => {
                    setNewStudentName(e.target.value);
                    setAskedForName(false);
                  }}
                  className="bg-white text-brand-navy placeholder:font-normal placeholder:text-slate-400"
                  maxLength={60}
                />
                <Input
                  aria-label="About the student (optional)"
                  placeholder="Optional: job, interests, why they’re learning"
                  value={newStudentAbout}
                  onChange={(e) => setNewStudentAbout(e.target.value)}
                  className="bg-white text-brand-navy placeholder:font-normal placeholder:text-slate-400"
                  maxLength={200}
                />
                <p className="text-xs text-slate-500 mt-1">
                  First names and learning notes only. Please don't add health, family or contact details.
                </p>
              </div>
              {askedForName && !newStudentName.trim() && (
                <p className="text-sm text-amber-800" role="status">
                  {noStudents
                    ? "Type your student’s first name, so PlanWise can remember their words."
                    : "Add their first name so PlanWise can remember their words, or press the button again to make this lesson without a student."}
                </p>
              )}
            </div>
          )}

          {studentMode === "none" && (
            <p className="text-sm text-gray-700">This lesson won’t be saved to a student.</p>
          )}

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {studentMode !== "existing" && students.length > 0 && (
              <button type="button" className="text-brand-navy underline underline-offset-2" onClick={() => setStudentMode("existing")}>
                Choose one of my students
              </button>
            )}
            {studentMode !== "new" && (
              <button
                type="button"
                className="text-brand-navy underline underline-offset-2"
                onClick={() => {
                  setStudentMode("new");
                  form.setValue("studentId", "none");
                }}
              >
                {students.length > 0 ? "Add a new student" : "Add a student"}
              </button>
            )}
            {studentMode !== "none" && !noStudents && (
              <button
                type="button"
                className="text-xs text-gray-500 underline underline-offset-2"
                onClick={() => {
                  setStudentMode("none");
                  form.setValue("studentId", "none");
                }}
              >
                Make a lesson without a student
              </button>
            )}
          </div>
          {studentError && <p className="text-sm text-red-700" role="alert">{studentError}</p>}
        </section>
        {studentMode === "existing" && selectedStudent && <TaughtPrompt studentId={selectedStudent.id} studentName={selectedStudent.name} />}

        {/* Level */}
        <FormField
          control={form.control}
          name="cefrLevel"
          render={({ field }) => (
            <FormItem className="space-y-2">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <FormLabel className="text-base font-semibold text-brand-navy">
                  {lessonFor ? `${lessonFor}’s level` : "Level"}
                </FormLabel>
                <span className="text-sm font-normal text-gray-600" aria-live="polite">
                  {levelName ? `${field.value} · ${levelName}` : "Choose one. You can change it for any lesson."}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2" role="group" aria-label="CEFR level">
                {cefrLevels.map((level) => {
                  const chosen = field.value === level.value;
                  return (
                    <button
                      key={level.value}
                      type="button"
                      aria-pressed={chosen}
                      title={level.label}
                      className={`h-11 rounded-md border text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy focus-visible:ring-offset-2 ${
                        chosen
                          ? "border-brand-navy bg-brand-navy text-white"
                          : "border-gray-300 bg-white text-brand-navy hover:border-brand-navy"
                      }`}
                      onClick={() => {
                        setLevelChosenByTeacher(true);
                        field.onChange(level.value);
                      }}
                    >
                      {level.value}
                    </button>
                  );
                })}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Topic */}
        <FormField
          control={form.control}
          name="topic"
          render={({ field }) => (
            <FormItem className="space-y-2">
              <FormLabel className="text-base font-semibold text-brand-navy">What will you talk about?</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="e.g. Job interviews in tech, or travel plans for Japan"
                  rows={2}
                  {...field}
                  aria-describedby="topic-helper-text"
                  onChange={(e) => {
                    field.onChange(e);
                    if (grammarCheckPending) setGrammarCheckPending(false);
                  }}
                  className="min-h-[4.5rem] resize-none bg-white text-base text-brand-navy placeholder:font-normal placeholder:text-slate-400"
                />
              </FormControl>
              <p id="topic-helper-text" className="text-sm font-normal text-gray-600" data-testid="topic-helper-text">
                Choose a conversation topic your student wants to talk about, like job interviews or travel. PlanWise teaches new vocabulary through conversation, not grammar drills.
              </p>
              {!(field.value || "").trim() && (
                <div className="flex flex-wrap items-center gap-2" data-testid="topic-ideas">
                  <span className="text-sm font-normal text-gray-600">Try a topic:</span>
                  {topicIdeas.slice(0, 3).map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      className="rounded-full border border-gray-300 bg-white px-3 py-1 text-sm text-brand-navy hover:border-brand-navy"
                      onClick={() => {
                        setGrammarCheckPending(false);
                        setKeptGrammarTopic(null);
                        form.setValue("topic", idea, { shouldValidate: true, shouldDirty: true });
                      }}
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              )}
              {activeGrammarHint && (
                <div
                  className={`rounded-md border p-3.5 text-sm text-amber-950 ${
                    grammarCheckPending
                      ? "border-amber-500 bg-amber-50 ring-2 ring-amber-300"
                      : "border-amber-300 bg-amber-50"
                  }`}
                  role={grammarCheckPending ? "alert" : "status"}
                  data-testid="grammar-topic-hint"
                >
                  <p>
                    PlanWise makes <strong>conversation lessons</strong> that teach vocabulary, not grammar lessons.
                    To practise {activeGrammarHint.grammar}, try a conversation topic like{" "}
                    <strong>“{activeGrammarHint.suggestion}”</strong>.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="bg-brand-navy text-white hover:bg-brand-navy/90"
                      onClick={() => handleUseSuggestedTopic(activeGrammarHint.suggestion)}
                    >
                      Use this topic
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-amber-400 bg-white text-amber-950 hover:bg-amber-100"
                      onClick={() => handleKeepMyTopic(normalizedTopic)}
                    >
                      Keep my topic
                    </Button>
                  </div>
                </div>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        {/* The one main button on the screen */}
        <div className="space-y-2">
          {freeTimeEnded ? (
            onUpgradeRequired ? (
              <Button
                type="button"
                className="h-12 w-full rounded-lg bg-brand-yellow text-base font-semibold text-brand-navy hover:bg-brand-yellow-light"
                onClick={onUpgradeRequired}
              >
                {lessonFor ? `Make ${lessonFor}’s lesson` : "Make the lesson"}
              </Button>
            ) : (
              <Button
                asChild
                className="h-12 w-full rounded-lg bg-brand-yellow text-base font-semibold text-brand-navy hover:bg-brand-yellow-light"
              >
                <Link href="/buy-credits">Subscribe to keep making lessons</Link>
              </Button>
            )
          ) : (
            <Button
              type="submit"
              className="h-12 w-full rounded-lg bg-brand-yellow text-base font-semibold text-brand-navy hover:bg-brand-yellow-light"
              disabled={trialStatusLoading || form.formState.isSubmitting || creatingStudent}
            >
              {lessonFor ? `Make ${lessonFor}’s lesson` : "Make the lesson"}
            </Button>
          )}
          {freeTimeEnded ? (
            <p className="text-center text-sm text-slate-700" data-testid="free-time-ended-note">
              Your free time has ended.{" "}
              <Link
                href="/buy-credits"
                className="font-semibold text-brand-navy underline decoration-brand-yellow decoration-2 underline-offset-2"
              >
                Subscribe to Unlimited
              </Link>{" "}
              to keep making lessons for your students.
            </p>
          ) : (
            <p className="text-center text-sm font-normal text-gray-600">
              Ready to teach in 1–2 minutes.
            </p>
          )}
        </div>

        {/* More options: every lesson works without opening this. */}
        <div className="border-t border-gray-200 pt-3">
          <button
            type="button"
            className="flex w-full flex-wrap items-center gap-x-2 text-left text-sm text-brand-navy"
            aria-expanded={moreOpen}
            aria-controls="lesson-more-options"
            onClick={() => setMoreOpen((open) => !open)}
          >
            <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${moreOpen ? "rotate-180" : ""}`} aria-hidden="true" />
            <span className="font-semibold underline underline-offset-2">More options</span>
            <span className="font-normal text-gray-600">{moreSummary}</span>
          </button>

          <div id="lesson-more-options" hidden={!moreOpen} className="mt-4 space-y-5">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold">Subject</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full bg-white">
                        <SelectValue placeholder="Select subject" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="targetVocabulary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold">Words you want in the lesson (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g. sustainable, recycle, ecosystem, conservation"
                      rows={2}
                      {...field}
                      className="min-h-[4.5rem] resize-none bg-white text-base text-brand-navy placeholder:font-normal placeholder:text-slate-400"
                    />
                  </FormControl>
                  <p className="text-sm font-normal text-gray-600">Separate words with commas.</p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-between gap-4 rounded-md border border-gray-200 p-4">
              <div className="min-w-0 flex-1">
                <Label htmlFor="include-expressions" className="font-semibold">Idioms &amp; phrasal verbs</Label>
                <p id="include-expressions-hint" className="mt-1 text-sm font-normal text-gray-600">
                  {!cefrLevel
                    ? "Choose a level first."
                    : expressionsRules
                      ? expressionsRules.formHint
                      : "Not offered for A1 lessons. Beginners focus on the five words."}
                </p>
              </div>
              <Switch
                id="include-expressions"
                checked={expressionsOn}
                onCheckedChange={setExpressionsChoice}
                disabled={!expressionsRules}
                aria-describedby="include-expressions-hint"
              />
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
