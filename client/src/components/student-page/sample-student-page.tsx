import { useCallback } from "react";
import type { StudentPageHome } from "@shared/student-page";
import { StudentPageHomeView } from "@/pages/student-page-home";

/**
 * A made-up student, to show teachers what their student's page looks like.
 * No real student, nothing fetched: the real page's view, given this data.
 * The lesson titles are examples.
 */
export const SAMPLE_STUDENT_PAGE: StudentPageHome = {
  student: { name: "Sample student", cefrLevel: "B1" },
  teacherName: "Your name",
  stats: { lessonsDone: 3, words: 15, expressions: 6 },
  practice: { due: 8, new: 5, again: 3 },
  comingUp: [
    { id: 2097, title: "Growing Plants at Home", cefrLevel: "B1", date: "2026-12-08T09:00:00.000Z", words: 0, expressions: 0, madeByYou: false },
  ],
  finished: [
    { id: 2112, title: "Robots at Work: Friends or Rivals?", cefrLevel: "B1", date: "2026-12-01T09:00:00.000Z", words: 5, expressions: 3, madeByYou: false },
    { id: 2094, title: "Photography as a Hobby", cefrLevel: "B1", date: "2026-11-24T09:00:00.000Z", words: 5, expressions: 3, madeByYou: false },
    { id: 2090, title: "Weekend Plans", cefrLevel: "B1", date: "2026-11-17T09:00:00.000Z", words: 5, expressions: 0, madeByYou: false },
  ],
  nextLessonId: null,
  canMakeLessons: false,
  making: null,
};

/** The token the sample's links are built from; the picture is inert, so they are never followed. */
const SAMPLE_TOKEN = "sample";

/**
 * The student page as a picture: rendered, but inert (no clicks, no focus),
 * inside a phone-sized frame, with a caption saying it is sample data.
 */
export function SampleStudentPage() {
  // React 18 doesn't know the `inert` attribute, so set it on the element directly.
  // Its links point at /s/sample/..., which isn't a real page: crawlers mustn't follow them.
  const makeInert = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    el.setAttribute("inert", "");
    el.querySelectorAll("a").forEach((a) => {
      const rel = new Set((a.getAttribute("rel") ?? "").split(/\s+/).filter(Boolean));
      rel.add("nofollow");
      a.setAttribute("rel", [...rel].join(" "));
    });
  }, []);
  return (
    <figure className="mx-auto my-8 w-full max-w-sm" data-testid="sample-student-page">
      <div className="overflow-hidden rounded-[2rem] border-[10px] border-brand-navy bg-white shadow-2xl shadow-brand-navy/20">
        <div
          ref={makeInert}
          aria-hidden="true"
          className="pointer-events-none max-h-[640px] select-none overflow-hidden [&_.min-h-screen]:min-h-0"
        >
          <StudentPageHomeView data={SAMPLE_STUDENT_PAGE} token={SAMPLE_TOKEN} onChoose={() => {}} />
        </div>
      </div>
      <figcaption className="mt-3 text-center text-sm text-slate-600">
        A student’s page with sample data (not a real student). They open it from a private link, with no login: their
        lessons, their words, flashcards and a word sheet for each lesson.
      </figcaption>
    </figure>
  );
}
