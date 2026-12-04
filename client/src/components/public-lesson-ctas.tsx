import { BookOpen } from "lucide-react";
import { freeLessonLicence, freeLessonUseRights } from "@shared/site-facts";

interface TopRemixBannerProps {
  title: string;
  href: string;
}

export function TopRemixBanner({ title, href }: TopRemixBannerProps) {
  return (
    <aside className="my-5 max-w-4xl mx-auto rounded-lg border border-[#edc437]/40 bg-[#051d40] px-4 py-3 text-[#fdfdfd] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 print:hidden">
      <p className="text-sm">
        Teaching <span className="font-semibold text-[#edc437]">{title}</span> to one student? Make a lesson like this for your own student: type their first name, pick their level and a topic. PlanWise ESL remembers the words they learn.
      </p>
      <a
        href={href}
        className="shrink-0 rounded-md bg-[#edc437] px-3.5 py-1.5 text-sm font-semibold text-[#051d40] hover:opacity-90 transition"
      >
        Make this lesson for your student
      </a>
    </aside>
  );
}

interface VocabFlashcardCTAProps {
  href: string;
}

export function VocabFlashcardCTA({ href }: VocabFlashcardCTAProps) {
  return (
    <div className="my-6 max-w-4xl mx-auto rounded-lg border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 print:hidden">
      <div>
        <p className="text-sm font-semibold text-[#051d40]">
          Help students remember these words beyond today&apos;s lesson.
        </p>
        <p className="text-xs text-slate-600 mt-0.5">
          Mark lessons complete from a student&apos;s page to add their vocabulary to spaced-repetition flashcards, and PlanWise ESL reuses earlier words in future lessons where they fit naturally.
        </p>
      </div>
      <a
        href={href}
        className="shrink-0 rounded-md border border-[#051d40] px-3 py-1.5 text-xs font-semibold text-[#051d40] hover:bg-[#051d40] hover:text-white transition"
      >
        <BookOpen className="inline h-3.5 w-3.5 mr-1" aria-hidden="true" />
        Try PlanWise ESL free
      </a>
    </div>
  );
}

/** What teachers may do with a free public lesson (same wording as the server-rendered page). */
export function FreeLessonLicenceNote() {
  return (
    <p className="my-6 max-w-4xl mx-auto text-sm text-slate-600">
      <strong className="text-[#051d40]">{freeLessonLicence.heading}:</strong> {freeLessonLicence.short}{" "}
      <a href={freeLessonLicence.path} className="underline underline-offset-2 hover:text-[#051d40]">
        What you can do with free lessons
      </a>
      .
    </p>
  );
}

/** Whether the lesson page shows the use-rights note: public lessons with content, in the normal (not class or full-screen) view. */
export function showFreeLessonUseRights(lesson: { isPublic?: boolean | null }, hasContent: boolean, showExtras: boolean): boolean {
  return !!lesson.isPublic && hasContent && showExtras;
}

/** Use rights for a free public lesson, shown near the top of the page (same wording as the server-rendered page). */
export function FreeLessonUseRightsNote() {
  return (
    <p className="my-4 max-w-4xl mx-auto text-sm text-slate-700" data-testid="free-lesson-use-rights">
      {freeLessonUseRights}
    </p>
  );
}
