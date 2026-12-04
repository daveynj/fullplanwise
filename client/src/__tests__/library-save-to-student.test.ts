/**
 * End-to-end checks on FullScreenLessonPage for the free "Save to my student"
 * experience on public library lessons:
 * - Visible "Teaching this to a regular?" box near the top with "Save to my student"
 * - Nudge near Discussion/Quiz with the same action
 * - Word sheet download stays unblocked and offers the student page
 * - Signed-out click goes to sign-up and returning with ?teach=1 opens the picker
 * - "Download JSON" is hidden from visitors and non-admins, kept for admins
 * - Never shown on a teacher's private lesson page or in class mode
 */
import { describe, it, expect, beforeEach, afterEach, beforeAll, vi } from "vitest";
import { render, cleanup, screen, fireEvent, waitFor } from "@testing-library/react";
import { createElement as h } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Router } from "wouter";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const auth = vi.hoisted(() => ({ user: null as null | { id: number; isAdmin: boolean } }));
const analytics = vi.hoisted(() => ({ trackEvent: vi.fn(), trackCta: vi.fn() }));

vi.mock("@/hooks/use-auth", () => ({ useAuth: () => ({ user: auth.user, isLoading: false }) }));
vi.mock("@/hooks/use-trial-status", () => ({ useTrialStatus: () => ({ canGenerateLessons: false }) }));
vi.mock("@/lib/analytics", () => analytics);
vi.mock("@/components/related-public-lessons", () => ({ RelatedPublicLessons: () => null }));
vi.mock("@/components/lesson/lesson-content", () => ({
  LessonContent: ({ intro, saveToStudentNudge, endOfLesson }: any) =>
    h("div", { "data-testid": "lesson-content" }, intro, saveToStudentNudge, endOfLesson),
}));

import FullScreenLessonPage from "@/pages/full-screen-lesson-page";
import { saveSignupHandoff, SIGNUP_HANDOFF_KEY } from "@/lib/signup-handoff";

const publicLesson = {
  id: 900,
  teacherId: 1,
  title: "Robots at Work",
  topic: "private topic",
  cefrLevel: "B1",
  isPublic: true,
  publicSlug: "robots-at-work",
  publicLevel: "b1",
  tags: ["technology"],
  notes: null,
  grammarSpotlight: null,
  studentId: null,
  content: {
    title: "Robots at Work",
    estimatedTime: 60,
    sections: [
      { type: "warmup", questions: ["Q1"] },
      { type: "vocabulary", words: [{ term: "a" }, { term: "b" }, { term: "c" }, { term: "d" }, { term: "e" }] },
      { type: "reading", paragraphs: ["Text"] },
      { type: "discussion", questions: [{ question: "D1" }] },
      { type: "quiz", questions: [{ question: "Quiz 1" }] },
    ],
  },
};

const privateLesson = {
  ...publicLesson,
  id: 901,
  teacherId: 7,
  isPublic: false,
  publicSlug: null,
  publicLevel: null,
};

function renderPage(url: string, lessonPayload: unknown) {
  window.history.replaceState(null, "", url);
  const pathOnly = url.split("?")[0];
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const target = String(input);
    if (target.includes("/teach")) {
      return new Response(JSON.stringify({ targetWords: 5, students: [] }), { status: 200 });
    }
    return new Response(JSON.stringify(lessonPayload), { status: 200 });
  });
  vi.stubGlobal("fetch", fetchMock);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    h(
      QueryClientProvider,
      { client },
      h(Router, { ssrPath: pathOnly }, h(FullScreenLessonPage)),
    ),
  );
}

beforeEach(() => {
  auth.user = null;
  analytics.trackEvent.mockClear();
  window.sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("public library lesson: Save to my student", () => {
  it("shows the top box, discussion/quiz nudge, word-sheet student offer, and hides Download JSON for visitors", async () => {
    renderPage("/esl-lessons/b1/robots-at-work", publicLesson);

    const box = await screen.findByTestId("save-to-student-box");
    expect(box.textContent).toContain("Teaching this to a regular?");
    expect(box.textContent).toContain("free");
    expect(box.textContent).not.toMatch(/free for good|forever/i);

    const nudge = screen.getByTestId("save-to-student-nudge");
    expect(nudge.textContent).toContain("Taught this? Save these 5 words to your student's flashcards.");

    // Download JSON is hidden from visitors
    expect(screen.queryByTestId("button-download-json")).toBeNull();

    // Word sheet download stays unblocked and offers the student page
    const pdfLink = screen.getByTestId("button-word-sheet-pdf");
    expect(pdfLink.getAttribute("href")).toBe("/api/lessons/900/pdf");
    expect(screen.queryByTestId("word-sheet-student-offer")).toBeNull();
    fireEvent.click(pdfLink);
    const offer = await screen.findByTestId("word-sheet-student-offer");
    expect(offer.textContent).toContain("their own page");
    expect(analytics.trackEvent).toHaveBeenCalledWith("public_library_pdf_downloaded", {
      lesson_id: 900,
      cefr_level: "B1",
      format: "pdf",
    });
  });

  it("auto-opens the student picker when a signed-in tutor returns from sign-up with ?teach=1 and still hides Download JSON", async () => {
    auth.user = { id: 42, isAdmin: false };
    saveSignupHandoff({ lesson: { path: "/esl-lessons/b1/robots-at-work", title: "Robots at Work", level: "B1" } });

    renderPage("/esl-lessons/b1/robots-at-work?teach=1", publicLesson);

    await screen.findByRole("dialog");
    expect(screen.getByRole("heading", { name: "Save to my student" })).toBeTruthy();
    await waitFor(() => expect(window.sessionStorage.getItem(SIGNUP_HANDOFF_KEY)).toBeNull());
    expect(screen.queryByTestId("button-download-json")).toBeNull();
  });

  it("keeps Download JSON visible for admins", async () => {
    auth.user = { id: 1, isAdmin: true };
    renderPage("/esl-lessons/b1/robots-at-work", publicLesson);

    await screen.findByTestId("button-download-json");
  });

  it("never shows the box, nudge, or word-sheet student offer on a teacher's private lesson page", async () => {
    auth.user = { id: 7, isAdmin: false };
    renderPage("/lessons/901", privateLesson);

    await screen.findByTestId("lesson-content");
    expect(screen.queryByTestId("save-to-student-box")).toBeNull();
    expect(screen.queryByTestId("save-to-student-nudge")).toBeNull();
    fireEvent.click(screen.getByTestId("button-word-sheet-pdf"));
    expect(screen.queryByTestId("word-sheet-student-offer")).toBeNull();
  });

  it("never shows the box, nudge, or word-sheet student offer in class mode", async () => {
    renderPage("/esl-lessons/b1/robots-at-work?class=1", publicLesson);

    await screen.findByTestId("lesson-content");
    expect(screen.queryByTestId("save-to-student-box")).toBeNull();
    expect(screen.queryByTestId("save-to-student-nudge")).toBeNull();
    expect(screen.queryByTestId("word-sheet-student-offer")).toBeNull();
    expect(screen.queryByTestId("button-download-json")).toBeNull();
  });

  it("hides the nudge, word-sheet offer and student picker dialog in fullscreen mode", async () => {
    auth.user = { id: 42, isAdmin: false };
    renderPage("/esl-lessons/b1/robots-at-work?teach=1", publicLesson);

    // Before fullscreen: nudge, dialog, and (after clicking Word sheet) offer are visible
    await screen.findByRole("dialog");
    expect(screen.getByTestId("save-to-student-nudge")).toBeTruthy();
    fireEvent.click(screen.getByTestId("button-word-sheet-pdf"));
    await screen.findByTestId("word-sheet-student-offer");

    // Enter fullscreen
    Object.defineProperty(document, "fullscreenElement", { configurable: true, value: document.documentElement });
    fireEvent(document, new Event("fullscreenchange"));

    await waitFor(() => {
      expect(screen.queryByTestId("save-to-student-nudge")).toBeNull();
      expect(screen.queryByTestId("word-sheet-student-offer")).toBeNull();
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    // Clean up mocked property
    Object.defineProperty(document, "fullscreenElement", { configurable: true, value: null });
  });
});
