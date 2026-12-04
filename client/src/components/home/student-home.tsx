import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, ChevronRight, Link2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { isLessonDone } from "@shared/student-page";
import { topicIdeas } from "@/components/lesson/topic-ideas";
import type { Student } from "@shared/schema";
import { CoachPanel } from "@/components/coach/CoachPanel";
import { StudentPracticeLine } from "@/components/student/student-practice-line";
import { useMarkLessonDone, WORDS_ADDED_EXPLANATION } from "@/components/lesson/student-lesson-finish";

/** One student's progress, from GET /api/students/progress (server/student-progress.ts). */
export interface StudentProgress {
  studentId: number;
  lessonCount: number;
  untaughtCount: number;
  wordCount: number;
  lastTaughtAt: string | null;
  practiceDaysThisWeek?: number;
  reviewsThisWeek?: number;
  lastPractisedAt?: string | null;
  stillLearning?: string[];
}

interface StudentLessonRow {
  id: number;
  lessonId: number;
  status: string | null;
  assignedAt: string;
  completedAt?: string | null;
  madeByStudent?: boolean | null;
  lesson?: { title?: string | null } | null;
}

interface VocabularyRow {
  id: number;
  word: string;
  lessonId?: number | null;
}

interface IdeaRow {
  id: number;
  topic: string;
}

export type StudentStatusTone = "pending" | "ready" | "new";

/** The one-line status shown under each student's name. */
export function studentStatus(progress: StudentProgress | undefined): { label: string; tone: StudentStatusTone } {
  if (!progress || progress.lessonCount === 0) return { label: "New", tone: "new" };
  if (progress.untaughtCount > 0) return { label: "Not taught yet", tone: "pending" };
  return { label: "Ready for next lesson", tone: "ready" };
}

/**
 * Which student the home opens on: the one the teacher last made a lesson
 * for (the lesson maker remembers it), else the first with a lesson waiting
 * to be taught, else the first student.
 */
export function initialStudentId(students: Pick<Student, "id">[], progress: StudentProgress[], rememberedId: string | null): number | null {
  if (students.length === 0) return null;
  const remembered = rememberedId ? students.find((s) => String(s.id) === rememberedId) : undefined;
  if (remembered) return remembered.id;
  const waiting = students.find((s) => progress.some((p) => p.studentId === s.id && p.untaughtCount > 0));
  return (waiting ?? students[0]).id;
}

/** Where "Make <name>'s next lesson" goes: the lesson maker with the student chosen, and the topic (plus ideaId for a student's own idea) if one was picked. */
export function nextLessonLink(studentId: number, topic: string | null, ideaId?: number | null): string {
  const params = new URLSearchParams({ studentId: String(studentId) });
  if (topic) params.set("topic", topic);
  if (ideaId != null) params.set("ideaId", String(ideaId));
  return `/generate?${params.toString()}`;
}

const toneStyles: Record<StudentStatusTone, string> = {
  pending: "bg-[#FCF3D9] text-[#7A4F00]",
  ready: "bg-[#E7EEF7] text-[#24507D]",
  new: "bg-[#F1EFE8] text-[#4B5563]",
};

const shortDate = (value: string | null | undefined) => {
  if (!value) return "";
  const date = new Date(value);
  return isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

/**
 * The teacher home, built around students rather than lessons: pick who you
 * are teaching next, see the words they already know, mark the last lesson as
 * taught, and make their next one. This is where PlanWise's word memory is
 * visible, so it is the first thing a teacher sees.
 */
export function StudentHome({
  students,
  userId,
  hasUnattachedLesson = false,
}: {
  students: Student[];
  userId: number;
  hasUnattachedLesson?: boolean;
}) {
  const { data: progress = [] } = useQuery<StudentProgress[]>({ queryKey: ["/api/students/progress"], retry: false });
  // Until the teacher picks someone, the default follows the data as it
  // arrives (progress loads after the student list).
  const [pickedId, setSelectedId] = useState<number | null>(null);
  const remembered = useMemo(() => {
    try {
      return window.localStorage.getItem(`planwise.lastStudent.${userId}`);
    } catch {
      return null;
    }
  }, [userId]);

  if (students.length === 0) {
    if (hasUnattachedLesson) return null;
    return (
      <div className="flex flex-col gap-6">
        <CoachPanel studentId={null} />
        <FirstStudentCard />
      </div>
    );
  }

  const picked = pickedId !== null ? students.find((s) => s.id === pickedId) : undefined;
  const defaultId = initialStudentId(students, progress, remembered);
  const selected = picked ?? students.find((s) => s.id === defaultId) ?? students[0];
  const progressFor = (id: number) => progress.find((p) => p.studentId === id);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(280px,1fr)_minmax(0,2fr)] items-start">
      <section aria-label="Your students" className="rounded-2xl border border-[#E4E2DB] bg-white overflow-hidden">
        <div className="flex items-baseline justify-between border-b border-[#E4E2DB] px-5 py-4">
          <h2 className="text-base font-semibold text-brand-navy">Your students</h2>
          <span className="text-sm text-[#5B6473]">{students.length}</span>
        </div>
        <ul>
          {students.map((student) => {
            const status = studentStatus(progressFor(student.id));
            const active = student.id === selected.id;
            return (
              <li key={student.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedId(student.id)}
                  className={`flex w-full items-center gap-3 border-b border-[#EFEDE6] px-5 py-3.5 text-left transition-colors ${active ? "bg-[#F4F1E6] shadow-[inset_3px_0_0_#EDC437]" : "bg-white hover:bg-[#FAFAF7]"}`}
                >
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF1F6] font-bold text-brand-navy">
                    {student.name.trim().charAt(0).toUpperCase() || "?"}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="flex items-baseline gap-2">
                      <span className="truncate text-base font-semibold text-brand-navy">{student.name}</span>
                      <span className="text-sm text-[#5B6473]">{student.cefrLevel}</span>
                    </span>
                    <span className={`self-start whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${toneStyles[status.tone]}`}>{status.label}</span>
                  </span>
                  <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[#9AA1AC]" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <StudentPanel key={selected.id} student={selected} progress={progressFor(selected.id)} />
    </div>
  );
}

function StudentPanel({ student, progress }: { student: Student; progress: StudentProgress | undefined }) {
  const name = student.name;
  const { data: rows = [] } = useQuery<StudentLessonRow[]>({ queryKey: [`/api/students/${student.id}/lessons`], retry: false });
  const { data: vocabulary = [] } = useQuery<VocabularyRow[]>({ queryKey: [`/api/students/${student.id}/vocabulary`], retry: false });
  const { data: ideas = [] } = useQuery<IdeaRow[]>({ queryKey: [`/api/students/${student.id}/ideas`], retry: false });
  const [selectedTopic, setSelectedTopic] = useState<{ topic: string; ideaId?: number } | null>(null);
  const [savedWords, setSavedWords] = useState<number | null>(null);

  const mark = useMarkLessonDone("home");
  const markDone = (assignmentId: number, lessonId: number) => {
    mark.mutate(
      { assignmentId, studentId: student.id, lessonId },
      {
        onSuccess: (result) => {
          setSavedWords(result?.wordsAdded ?? 0);
        },
      },
    );
  };

  const lessons = useMemo(
    () => rows
      .filter((r) => !r.madeByStudent)
      .sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime()),
    [rows],
  );
  const recent = lessons.slice(0, 4);
  const hasUntaughtRecent = recent.some((r) => !isLessonDone(r.status));
  const waiting = lessons.find((r) => !isLessonDone(r.status)) ?? null;
  const words = vocabulary.map((v) => v.word).filter(Boolean);
  const shownWords = words.slice(0, 24);
  const lessonCount = progress?.lessonCount ?? lessons.length;
  const topicChoices: Array<{ topic: string; ideaId?: number }> = (
    ideas.length > 0
      ? ideas.map((i) => ({ topic: i.topic, ideaId: i.id }))
      : topicIdeas.map((t) => ({ topic: t }))
  ).slice(0, 4);

  let nextTitle = `${name}'s next lesson`;
  let nextLine = `Uses ${name}'s word list (${words.length} words) to avoid re-teaching them, teaches 5 new ones at ${student.cefrLevel}, and can bring a few known words back in the reading.`;
  let ctaLabel = `Make ${name}'s next lesson`;
  if (lessonCount === 0) {
    nextTitle = `${name}'s first lesson`;
    nextLine = `Five new words at ${student.cefrLevel}, a reading, practice and discussion, built around what you know about ${name}.`;
    ctaLabel = `Make ${name}'s first lesson`;
  } else if (waiting) {
    nextLine = `Teach “${waiting.lesson?.title?.trim() || "the last lesson"}” first and press “We did this”. Then the next lesson builds on its words too.`;
  }

  return (
    <section aria-label={`${name}, selected student`} className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-4">
      <CoachPanel studentId={student.id} studentName={name} />
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E4E2DB] bg-white px-7 py-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-nunito text-2xl font-extrabold text-brand-navy">
              {name} <span className="font-sans text-base font-medium text-[#5B6473]">{student.cefrLevel}</span>
            </h2>
            {student.notes?.trim() && <p className="mt-1 text-[15px] text-[#4B5563]">{student.notes.trim()}</p>}
            <StudentPracticeLine student={student} progress={progress} location="home_student_card" className="mt-2" />
          </div>
          <Link
            href={`/students/${student.id}`}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#E4E2DB] px-3.5 text-sm font-semibold text-brand-navy hover:bg-[#FAFAF7]"
          >
            <Link2 aria-hidden="true" className="h-4 w-4" /> {name}'s page
          </Link>
        </div>

        <div className="border-t border-[#EFEDE6] pt-4">
          {words.length > 0 ? (
            <>
              <p className="text-[15px] text-brand-navy">
                <strong className="font-nunito text-[22px]">{words.length}</strong> words {name} has met in class with you. The next lesson
                avoids re-teaching these, and can bring a few back in the reading.
              </p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Words ${name} knows`}>
                {shownWords.map((word, i) => (
                  <li key={`${word}-${i}`} className="rounded-full border border-[#E4E2DB] bg-[#FAFAF7] px-2.5 py-1 text-sm text-brand-navy">{word}</li>
                ))}
                {words.length > shownWords.length && (
                  <li className="px-1 py-1 text-sm text-[#5B6473]">and {words.length - shownWords.length} more</li>
                )}
              </ul>
            </>
          ) : (
            <p className="text-[15px] text-[#4B5563]">
              {lessonCount === 0
                ? `No lessons yet. Make ${name}'s first lesson, teach it, then press “We did this”: from the second lesson on, PlanWise builds on the words ${name} already knows.`
                : `After class, press “We did this” on ${name}'s lesson and its words start ${name}'s list.`}
            </p>
          )}
        </div>
      </div>

      {recent.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#E4E2DB] bg-white px-7 py-6">
          <div>
            <h3 className="text-[15px] font-semibold text-brand-navy">{name}'s lessons</h3>
            {hasUntaughtRecent && (
              <p className="mt-1 text-sm text-[#5B6473]">
                Press “We did this” after class to add a lesson’s words to {name}’s memory. Their next lesson can build on those words.
              </p>
            )}
          </div>
          <ol className="flex flex-col gap-2.5">
            {recent.map((row) => {
              const done = isLessonDone(row.status);
              const title = row.lesson?.title?.trim() || "Untitled lesson";
              return (
                <li key={row.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-[#EFEDE6] bg-[#FAFAF7] px-4 py-3">
                  <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${done ? "bg-[#2F6B4F]" : "bg-[#D9A400]"}`} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <Link href={`/lessons/${row.lessonId}`} className="truncate text-[15px] font-semibold text-brand-navy hover:underline">{title}</Link>
                    <span className="text-[13px] text-[#5B6473]">
                      {done ? `Taught ${shortDate(row.completedAt ?? row.assignedAt)}` : `Made ${shortDate(row.assignedAt)} · not taught yet`}
                    </span>
                  </span>
                  {!done && (
                    <Button type="button" size="sm" className="bg-brand-navy text-white hover:bg-brand-navy/90" onClick={() => markDone(row.id, row.lessonId)} disabled={mark.isPending}>
                      {mark.isPending ? "Saving…" : "We did this"}
                    </Button>
                  )}
                </li>
              );
            })}
          </ol>
          {savedWords !== null && (
            <div role="status" className="flex items-start gap-2 rounded-xl bg-[#E9F3EC] px-4 py-2.5 text-sm text-[#1F5136]">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p>
                  {savedWords > 0 ? `Saved: ${savedWords} new ${savedWords === 1 ? "word" : "words"} added to ${name}'s list and flashcards.` : `Saved. These words were already on ${name}'s list.`}
                </p>
                {savedWords > 0 && <p className="mt-0.5 text-xs text-[#1F5136]/80">{WORDS_ADDED_EXPLANATION}</p>}
              </div>
            </div>
          )}
          {mark.isError && <p role="alert" className="text-sm text-red-700">That didn't save. Try again, or mark it on {name}'s page.</p>}
          {lessons.length > recent.length && (
            <Link href={`/students/${student.id}`} className="text-sm text-[#4B5563] underline underline-offset-2">All {lessons.length} lessons on {name}'s page</Link>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3.5 rounded-2xl bg-brand-navy px-7 py-6 text-white">
        <h3 className="font-nunito text-[22px] font-extrabold">{nextTitle}</h3>
        <p className="text-[15px] text-[#D5DAE3]">{nextLine}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={ideas.length > 0 ? `Topics ${name} asked for` : "Topic ideas"}>
          {topicChoices.map((choice) => {
            const on = selectedTopic !== null && (
              choice.ideaId != null
                ? selectedTopic.ideaId === choice.ideaId
                : selectedTopic.ideaId == null && selectedTopic.topic === choice.topic
            );
            return (
              <button
                key={choice.ideaId != null ? `idea-${choice.ideaId}` : choice.topic}
                type="button"
                aria-pressed={on}
                onClick={() => setSelectedTopic(on ? null : choice)}
                className={`min-h-10 rounded-full border px-3.5 text-sm ${on ? "border-brand-yellow bg-brand-yellow font-semibold text-brand-navy" : "border-[#3A4A6B] bg-transparent text-white hover:border-white/60"}`}
              >
                {choice.topic}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3.5">
          <Button asChild variant="brand" className="min-h-12 px-5 text-base font-bold">
            <Link
              href={nextLessonLink(student.id, selectedTopic?.topic ?? null, selectedTopic?.ideaId)}
              onClick={() => trackEvent("next_lesson_clicked", { location: "home", has_topic: !!selectedTopic })}
            >
              {ctaLabel} <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <span className="text-sm text-[#D5DAE3]">{selectedTopic ? `Topic: ${selectedTopic.topic}` : "Pick a topic, or write your own on the next screen"}</span>
        </div>
      </div>
    </section>
  );
}

/** No students yet: one clear first step instead of empty widgets. */
function FirstStudentCard() {
  return (
    <section aria-label="Your first student" className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-stretch">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E4E2DB] bg-white px-8 py-7">
        <h2 className="font-nunito text-2xl font-extrabold text-brand-navy">Make a lesson for a real student</h2>
        <p className="text-base leading-relaxed text-[#4B5563]">
          Type their first name, their level and a line about them. In 1–2 minutes you have a finished lesson to screen-share or send
          as a link: warm-up, five key words with pictures, a reading at their level, practice and discussion.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="brand" className="min-h-12 px-5 text-base font-bold">
            <Link href="/generate" onClick={() => trackEvent("first_student_cta_clicked", { location: "home" })}>
              <UserPlus aria-hidden="true" className="mr-2 h-4 w-4" /> Make your first student's lesson
            </Link>
          </Button>
          <Link href="/public-library" className="text-sm text-[#4B5563] underline underline-offset-2">Or browse free lessons first</Link>
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-2xl bg-brand-navy px-8 py-7 text-white">
        <h3 className="font-nunito text-xl font-extrabold">How each student's lessons build on each other</h3>
        <ol className="flex flex-col gap-3 text-[15px] text-[#D5DAE3]">
          <li><span className="mr-2 font-nunito text-lg font-extrabold text-brand-yellow">1</span>Teach the lesson.</li>
          <li><span className="mr-2 font-nunito text-lg font-extrabold text-brand-yellow">2</span>At the end, press “We did this”. Its words join your student's list.</li>
          <li><span className="mr-2 font-nunito text-lg font-extrabold text-brand-yellow">3</span>Their next lesson avoids re-teaching those words and can bring some back in the reading.</li>
        </ol>
      </div>
    </section>
  );
}
