import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { queryClient } from "@/lib/queryClient";
import { trackEvent } from "@/lib/analytics";
import { useTrialStatus } from "@/hooks/use-trial-status";
import { clearSignupHandoff, saveSignupHandoff } from "@/lib/signup-handoff";
import {
  LIBRARY_TEACH_SOURCE,
  SUBSCRIBE_PATH,
  TEACH_LEVELS,
  knownWordsLine,
  madeForStudentReason,
  skipKnownWordsHref,
  teachSignupHref,
} from "@shared/library-teach";

interface TeachStudentOption {
  id: number;
  name: string;
  cefrLevel: string;
  /** The student's copy of this lesson when they already have it. */
  lessonId: number | null;
  /** How many of this lesson's words are already in the student's list. */
  knownWords: number;
}

interface TeachOptions {
  targetWords: number;
  students: TeachStudentOption[];
}

interface TeachResult {
  lessonId: number;
  student: { id: number; name: string; cefrLevel: string };
  newStudent: boolean;
  knownWords: number;
}

interface TeachFreeLessonProps {
  lessonId: number;
  /** The library lesson's own address, for the sign-up redirect. */
  lessonPath: string;
  title: string;
  level: string;
  signedIn: boolean;
  /** Open the student picker straight away (back from sign-up). */
  autoOpen?: boolean;
  /** Button label; defaults to "Save to my student". */
  label?: string;
  /** Optional extra classes on the trigger button/link. */
  className?: string;
  /** When provided for a signed-in teacher, opens a shared dialog managed by the parent. */
  onOpenPicker?: () => void;
}

// The library lesson's main free action (public-lesson-start.tsx).
const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-sm sm:px-5 sm:py-2.5 sm:text-base font-bold text-brand-navy shadow hover:bg-amber-300";

/** Sign-up for this lesson: the lesson itself goes through sign-up in sessionStorage, not the URL. */
export const TEACH_SIGNUP_PATH = `/auth?register=true&source=${LIBRARY_TEACH_SOURCE}`;

/** Shared with the "lesson ready" step: the paid way to a lesson that avoids known words. */
export function SkipKnownWordsLink({
  studentId, studentName, topic, level, canMakeLessons, location,
}: { studentId: number; studentName: string; topic: string; level: string; canMakeLessons: boolean; location: string }) {
  const href = canMakeLessons ? skipKnownWordsHref(studentId, topic, level) : SUBSCRIBE_PATH;
  return (
    <span>
      <a
        href={href}
        onClick={() => trackEvent("free_lesson_upgrade_clicked", { location, can_make_lessons: canMakeLessons })}
        className="font-semibold text-brand-navy underline underline-offset-2"
      >
        Make a lesson on this topic that avoids them
      </a>
      {!canMakeLessons && <span className="block text-gray-600">{madeForStudentReason(studentName)}</span>}
    </span>
  );
}

/**
 * "Save to my student" on a free library lesson. Signed in, it opens a
 * picker of the teacher's students (or a new one); choosing one saves a copy
 * of the lesson for that student, planned, and opens the "lesson ready" step.
 * Signed out, it goes to sign-up and comes back to this lesson.
 * Never shown on a class link (the page leaves it out there).
 */
export function TeachFreeLesson({
  lessonId,
  lessonPath,
  title,
  level,
  signedIn,
  autoOpen = false,
  label = "Save to my student",
  className,
  onOpenPicker,
}: TeachFreeLessonProps) {
  const mergedClass = className ? `${buttonClass} ${className}` : buttonClass;

  if (!signedIn) {
    return (
      <a
        href={TEACH_SIGNUP_PATH}
        onClick={(e) => {
          trackEvent("teach_free_lesson_clicked", { lesson_id: lessonId, cefr_level: level, signed_in: false });
          // The sign-up page names this lesson and brings the teacher back to it.
          // If the browser refuses storage, fall back to the old address-based return.
          if (!saveSignupHandoff({ lesson: { path: lessonPath, title, level } })) {
            e.preventDefault();
            window.location.assign(teachSignupHref(lessonPath));
          }
        }}
        className={mergedClass}
        data-testid="teach-free-lesson"
      >
        <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </a>
    );
  }

  if (onOpenPicker) {
    return (
      <button
        type="button"
        onClick={() => {
          trackEvent("teach_free_lesson_clicked", { lesson_id: lessonId, cefr_level: level, signed_in: true });
          onOpenPicker();
        }}
        className={mergedClass}
        data-testid="teach-free-lesson"
      >
        <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <TeachFreeLessonPicker
      lessonId={lessonId}
      title={title}
      level={level}
      autoOpen={autoOpen}
      label={label}
      className={mergedClass}
    />
  );
}

function TeachFreeLessonPicker({
  lessonId,
  title,
  level,
  autoOpen,
  label,
  className,
}: {
  lessonId: number;
  title: string;
  level: string;
  autoOpen: boolean;
  label: string;
  className: string;
}) {
  const [open, setOpen] = useState(autoOpen);
  // Back from sign-up with the picker open: the hand-off has done its job.
  useEffect(() => {
    if (autoOpen) clearSignupHandoff();
  }, [autoOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          trackEvent("teach_free_lesson_clicked", { lesson_id: lessonId, cefr_level: level, signed_in: true });
          setOpen(true);
        }}
        className={className}
        data-testid="teach-free-lesson"
      >
        <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>
      <TeachFreeLessonDialog
        lessonId={lessonId}
        title={title}
        level={level}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}

export interface TeachFreeLessonDialogProps {
  lessonId: number;
  title: string;
  level: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TeachFreeLessonDialog({ lessonId, title, level, open, onOpenChange }: TeachFreeLessonDialogProps) {
  const [, setLocation] = useLocation();
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newLevel, setNewLevel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { canGenerateLessons } = useTrialStatus();

  useEffect(() => {
    if (open) setError(null);
  }, [open]);

  const optionsUrl = `/api/library-lessons/${lessonId}/teach`;
  const { data: options, isLoading, isError } = useQuery<TeachOptions>({
    queryKey: [optionsUrl],
    enabled: open,
    retry: false,
    staleTime: 0,
  });

  const assign = useMutation({
    mutationFn: async (body: { studentId: number } | { newStudent: { name: string; cefrLevel: string } }) => {
      const res = await fetch(optionsUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Could not add the lesson. Please try again.");
      return data as TeachResult;
    },
    onSuccess: (result) => {
      trackEvent("teach_free_lesson_assigned", {
        lesson_id: lessonId,
        cefr_level: level,
        new_student: result.newStudent,
        known_words: result.knownWords,
      });
      void queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      void queryClient.invalidateQueries({ queryKey: [optionsUrl] });
      onOpenChange(false);
      // The same "lesson ready" step the lesson maker shows.
      setLocation(`/generate?ready=${result.lessonId}`);
    },
    onError: (err: Error) => {
      setError(err.message);
      void queryClient.invalidateQueries({ queryKey: [optionsUrl] });
    },
  });

  const students = options?.students ?? [];
  const showNewForm = adding || (!isLoading && !isError && students.length === 0);
  const canAddNew = newName.trim().length > 0 && newLevel !== "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle className="text-brand-navy">Save to my student</DialogTitle>
        <DialogDescription>
          It goes on their page as a planned lesson, free. After class, press “We did this” and its words join their list.
        </DialogDescription>

        {isLoading && <p className="text-sm text-gray-600" role="status">Loading your students…</p>}
        {isError && <p className="text-sm text-red-700">We couldn’t load your students. Please try again.</p>}

        {students.length > 0 && (
          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200" data-testid="teach-student-list">
            {students.map((s) => (
              <li key={s.id} className="space-y-1 px-3 py-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-brand-navy">
                    {s.name} <span className="font-normal text-gray-600">· {s.cefrLevel}</span>
                  </span>
                  {s.lessonId !== null ? (
                    <a href={`/lessons/${s.lessonId}`} className="text-gray-600 underline underline-offset-2">
                      Already has this lesson
                    </a>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      className="bg-brand-yellow text-brand-navy hover:bg-brand-yellow-light"
                      disabled={assign.isPending}
                      onClick={() => {
                        setError(null);
                        assign.mutate({ studentId: s.id });
                      }}
                    >
                      Add for {s.name}
                    </Button>
                  )}
                </div>
                {s.lessonId === null && s.knownWords > 0 && (
                  <p className="text-gray-600" data-testid="teach-known-words">
                    {knownWordsLine(s.name, s.knownWords)}{" "}
                    <SkipKnownWordsLink
                      studentId={s.id}
                      studentName={s.name}
                      topic={title}
                      level={level}
                      canMakeLessons={canGenerateLessons}
                      location="teach_picker"
                    />
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}

        {!showNewForm && !isLoading && !isError && (
          <button
            type="button"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-navy underline underline-offset-2"
            onClick={() => setAdding(true)}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" /> Add a new student
          </button>
        )}

        {showNewForm && !isLoading && !isError && (
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!canAddNew) return;
              setError(null);
              assign.mutate({ newStudent: { name: newName.trim(), cefrLevel: newLevel } });
            }}
          >
            <p className="text-sm font-semibold text-brand-navy">Add a new student</p>
            <div className="flex flex-wrap gap-2">
              <Input
                aria-label="Your student's first name"
                placeholder="First name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={60}
                className="min-w-0 flex-1 basis-40 bg-white"
              />
              <select
                aria-label="Their level"
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value)}
                className="h-10 rounded-md border border-input bg-white px-3 text-sm"
              >
                <option value="">Level</option>
                {TEACH_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <Button type="submit" variant="outline" className="border-brand-navy text-brand-navy" disabled={!canAddNew || assign.isPending}>
              Add and save this lesson
            </Button>
          </form>
        )}

        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      </DialogContent>
    </Dialog>
  );
}
