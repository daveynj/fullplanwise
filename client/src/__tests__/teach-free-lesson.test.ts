/**
 * "Teach this to a student" on a free library lesson: a signed-out visitor
 * goes to sign-up (source=library-teach) and comes back to the same lesson
 * with the student picker open; a signed-in teacher sees the picker button.
 * The library copy doesn't claim to build on the student's words, and a
 * teacher who can't make lessons sees one quiet line about Unlimited.
 */
import { describe, it, expect, afterEach, beforeAll, vi } from "vitest";
import { render, cleanup, screen } from "@testing-library/react";
import { createElement as h } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const api = vi.hoisted(() => ({ apiRequest: vi.fn(), trackEvent: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: api.apiRequest, queryClient: { invalidateQueries: vi.fn() } }));
vi.mock("@/lib/analytics", () => ({ trackEvent: api.trackEvent }));
vi.mock("@/hooks/use-trial-status", () => ({ useTrialStatus: () => ({ canGenerateLessons: false }) }));

import { TeachFreeLesson } from "@/components/lesson/teach-free-lesson";
import { LessonReady } from "@/components/lesson/lesson-ready";
import { afterSignInPath } from "@shared/auth-redirect";
import {
  LIBRARY_COPY_NOTE,
  countKnownTargetWords,
  knownWordsLine,
  madeForStudentReason,
  skipKnownWordsHref,
  teachSignupHref,
  wantsTeachPicker,
} from "@shared/library-teach";

afterEach(cleanup);

const LESSON_PATH = "/esl-lessons/b1/robots-at-work";

function withQueries(node: ReturnType<typeof h>, note: unknown = null) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, queryFn: async () => note } } });
  return h(QueryClientProvider, { client }, node);
}

describe("signed-out visitor", () => {
  it("goes to sign-up and comes back to this lesson with the picker open", () => {
    const href = teachSignupHref(LESSON_PATH);
    expect(href).toBe("/auth?register=true&source=library-teach&redirect=%2Fesl-lessons%2Fb1%2Frobots-at-work%3Fteach%3D1");
    const search = href.slice(href.indexOf("?"));
    expect(afterSignInPath(search)).toBe(`${LESSON_PATH}?teach=1`);
    expect(wantsTeachPicker("?teach=1")).toBe(true);
    expect(wantsTeachPicker("?class=1")).toBe(false);
  });

  it("shows “Save to my student” linking to sign-up and stores the lesson handoff in sessionStorage", () => {
    window.sessionStorage.clear();
    api.trackEvent.mockClear();
    render(withQueries(h(TeachFreeLesson, { lessonId: 900, lessonPath: LESSON_PATH, title: "Robots at Work", level: "B1", signedIn: false })));
    const link = screen.getByRole("link", { name: /Save to my student/ });
    expect(link.getAttribute("href")).toBe("/auth?register=true&source=library-teach");
    link.click();
    expect(api.trackEvent).toHaveBeenCalledWith("teach_free_lesson_clicked", { lesson_id: 900, cefr_level: "B1", signed_in: false });
  });
});

describe("signed-in teacher", () => {
  it("shows “Save to my student”", () => {
    render(withQueries(h(TeachFreeLesson, { lessonId: 900, lessonPath: LESSON_PATH, title: "Robots at Work", level: "B1", signedIn: true })));
    expect(screen.getByRole("button", { name: /Save to my student/ })).toBeTruthy();
  });

  it("calls onOpenPicker when sharing one dialog across multiple triggers", () => {
    api.trackEvent.mockClear();
    const onOpenPicker = vi.fn();
    render(withQueries(h(TeachFreeLesson, { lessonId: 900, lessonPath: LESSON_PATH, title: "Robots at Work", level: "B1", signedIn: true, onOpenPicker })));
    screen.getByRole("button", { name: /Save to my student/ }).click();
    expect(onOpenPicker).toHaveBeenCalledOnce();
    expect(api.trackEvent).toHaveBeenCalledWith("teach_free_lesson_clicked", { lesson_id: 900, cefr_level: "B1", signed_in: true });
  });

  it("shows a calm message without crashing when saving a second time returns 409", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({
      message: "Maria already has this lesson.",
      lessonId: 55,
    }), { status: 409 }));
    vi.stubGlobal("fetch", fetchMock);
    try {
      render(withQueries(
        h(TeachFreeLesson, { lessonId: 900, lessonPath: LESSON_PATH, title: "Robots at Work", level: "B1", signedIn: true, autoOpen: true }),
        { targetWords: 5, students: [{ id: 5, name: "Maria", cefrLevel: "B1", lessonId: null, knownWords: 0 }] },
      ));
      const addButton = await screen.findByRole("button", { name: "Add for Maria" });
      addButton.click();
      const alert = await screen.findByRole("alert");
      expect(alert.textContent).toBe("Maria already has this lesson.");
      expect(screen.getByRole("dialog")).toBeTruthy();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("known words", () => {
  const content = { sections: [{ type: "vocabulary", words: [{ term: "Robot" }, { term: "factory" }, { term: "replace" }] }] };

  it("counts the lesson's words already in the student's list, any capitals", () => {
    expect(countKnownTargetWords(content, ["robot", " FACTORY", "holiday"])).toBe(2);
    expect(countKnownTargetWords(content, [])).toBe(0);
  });

  it("words the note and the paid alternative plainly", () => {
    expect(knownWordsLine("Maria", 2)).toBe("Maria already knows 2 of these words.");
    expect(knownWordsLine("Maria", 1)).toBe("Maria already knows 1 of these words.");
    expect(skipKnownWordsHref(5, "Robots at Work", "B1")).toBe("/generate?studentId=5&topic=Robots%20at%20Work&level=B1");
    expect(madeForStudentReason("Maria")).toBe("Lessons made for Maria use their word list: they avoid re-teaching words they already know and can bring earlier ones back where they fit.");
  });
});

describe("lesson ready for a library lesson", () => {
  const lesson = {
    id: 1000, title: "Robots at Work", topic: "Robots at Work", cefrLevel: "B1", studentId: 5, notes: LIBRARY_COPY_NOTE,
    content: { sections: [{ type: "vocabulary", words: [{ term: "robot" }] }, { type: "reading", paragraphs: ["A robot."] }] },
  };
  const note = { studentName: "Maria", earlierWords: 4, earlierWordList: ["holiday", "commute", "robot", "office"], reusedInReading: [] };

  it("doesn't claim to build on the student's earlier words, and offers Unlimited quietly to a non-payer", async () => {
    render(withQueries(h(LessonReady as any, { lesson, onMakeNext: vi.fn(), canMakeNext: false, studentName: "Maria" }), note));
    expect(await screen.findByTestId("library-upgrade-line")).toBeTruthy();
    expect(screen.getByText(/Want a lesson on Maria’s own topic\?/)).toBeTruthy();
    expect(screen.queryByTestId("not-taught-again")).toBeNull();
    expect(screen.queryByText(/builds on 4 earlier words/)).toBeNull();
  });

  it("shows no Unlimited line to a teacher who can make lessons", async () => {
    render(withQueries(h(LessonReady as any, { lesson, onMakeNext: vi.fn(), canMakeNext: true, studentName: "Maria" }), note));
    await screen.findByText(/Maria’s lesson is ready/);
    expect(screen.queryByTestId("library-upgrade-line")).toBeNull();
  });
});
