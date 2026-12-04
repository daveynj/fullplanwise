/**
 * The "lesson ready" step after a lesson is made: a student's first lesson
 * shows its new words and offers next week's lesson; a later lesson names the
 * earlier words it does not teach again and shows where they come back in the
 * reading. The wait before it says only true things.
 */
import { describe, it, expect, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { render, cleanup, screen, fireEvent, waitFor } from "@testing-library/react";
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

import { LessonReady, nextTopicIdeas } from "@/components/lesson/lesson-ready";
import { buildLessonRequest } from "@/components/lesson/lesson-request";
import { waitProgress, HOW_THE_CLASS_RUNS } from "@/components/shared/loading-overlay";
import { earlierWordsInReading, markWords } from "@shared/lesson-words";
import { FOUNDER_WALKTHROUGH_CALL_URL } from "@shared/site-facts";

const content = {
  sections: [
    { type: "vocabulary", words: [{ term: "colleague" }, { term: "shift" }, { term: "settle in" }] },
    {
      type: "reading",
      paragraphs: [
        "Maria moved to a new flat last month. Her colleague helped her settle in.",
        "On her first shift she felt homesick, but the contract was clear.",
      ],
    },
  ],
};

const lesson = { id: 300, title: "A first week at work", topic: "A typical day at work", cefrLevel: "B1", studentId: 7, content };

function renderReady(note: unknown, props: Record<string, unknown> = {}) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, queryFn: async ({ queryKey }) => (String(queryKey[0]).endsWith("/student-memory") ? note : null) } },
  });
  const onMakeNext = vi.fn();
  render(h(QueryClientProvider, { client }, h(LessonReady as any, { lesson, onMakeNext, canMakeNext: true, ...props })));
  return onMakeNext;
}

beforeEach(() => {
  api.apiRequest.mockReset();
  api.trackEvent.mockClear();
});
afterEach(cleanup);

describe("marking words in the reading", () => {
  it("marks whole words only, longest first, and new words win over earlier ones", () => {
    const parts = markWords("They settle in. Settlers settle fast.", ["settle in"], ["settle", "settle in"]);
    expect(parts.filter((p) => p.kind)).toEqual([
      { text: "settle in", kind: "new" },
      { text: "settle", kind: "known" },
    ]);
    expect(parts.map((p) => p.text).join("")).toBe("They settle in. Settlers settle fast.");
  });

  it("finds the sentences where earlier words come back", () => {
    const found = earlierWordsInReading(content, ["contract", "homesick", "flat", "passport"]);
    expect(found.words).toEqual(["flat", "homesick", "contract"]);
    expect(found.sentences).toHaveLength(2);
    expect(found.sentences[1].filter((p) => p.kind).map((p) => [p.text, p.kind])).toEqual([
      ["shift", "new"],
      ["homesick", "known"],
      ["contract", "known"],
    ]);
  });
});

describe("lesson ready", () => {
  it("offers next week's lesson after a student's first lesson, with this lesson's words", async () => {
    const onMakeNext = renderReady({ studentName: "Maria", earlierWords: 0, reusedInReading: [], earlierWordList: [] });
    expect(await screen.findByText("Maria’s lesson is ready")).toBeTruthy();
    expect(screen.getByText("This lesson’s 3 new words")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open the lesson" }).getAttribute("href")).toBe("/lessons/300");

    await screen.findByTestId("next-week-offer");
    const ideas = nextTopicIdeas(lesson.topic);
    expect(ideas).not.toContain(lesson.topic);
    fireEvent.click(screen.getByRole("button", { name: ideas[0] }));
    expect(onMakeNext).toHaveBeenCalledWith(ideas[0]);

    fireEvent.change(screen.getByLabelText("Your own topic for next week’s lesson"), { target: { value: "Finding a flat" } });
    fireEvent.click(screen.getByRole("button", { name: "Make next week’s lesson" }));
    expect(onMakeNext).toHaveBeenLastCalledWith("Finding a flat");
  });

  it("does not offer another lesson when the teacher has none left", async () => {
    renderReady({ studentName: "Maria", earlierWords: 0, reusedInReading: [], earlierWordList: [] }, { canMakeNext: false });
    await screen.findByText("Maria’s lesson is ready");
    expect(screen.queryByTestId("next-week-offer")).toBeNull();
  });

  it("names the earlier words a later lesson does not teach again, and where they come back", async () => {
    renderReady({ studentName: "Maria", earlierWords: 18, reusedInReading: ["homesick"], earlierWordList: ["homesick", "contract", "flat"] });
    await screen.findByTestId("not-taught-again");
    expect(screen.getByText("18 words from Maria’s earlier lessons.")).toBeTruthy();
    expect(screen.getByText("and 15 more")).toBeTruthy();
    expect(screen.getByText("New today")).toBeTruthy();
    expect(screen.getByTestId("back-in-reading").textContent).toContain("homesick");
    expect(screen.queryByTestId("next-week-offer")).toBeNull();
  });

  it("shows earlier words back in the reading even when they are not among the named ones", async () => {
    renderReady({ studentName: "Maria", earlierWords: 101, reusedInReading: ["contract"], earlierWordList: ["passport", "visa"] });
    const back = await screen.findByTestId("back-in-reading");
    expect(back.textContent).toContain("contract");
  });

  it("shows still-learning flashcard words that appear in today's reading, or notes when none appear", async () => {
    renderReady({
      studentName: "Maria",
      earlierWords: 12,
      reusedInReading: ["homesick"],
      earlierWordList: ["homesick", "contract"],
      stillLearningInReading: ["homesick"],
      stillLearning: ["homesick", "passport"],
    });
    const fromFlashcards = await screen.findByTestId("still-learning-in-reading");
    expect(fromFlashcards.textContent).toContain("Words Maria is still practising");
    expect(fromFlashcards.textContent).toContain("Marked ‘Not yet’ in flashcards. These appear in today’s reading:");
    expect(fromFlashcards.textContent).toContain("homesick");
    expect(fromFlashcards.textContent).not.toContain("passport");
    expect(fromFlashcards.textContent?.toLowerCase()).not.toContain("automatically");
    expect(screen.queryByTestId("still-learning-words")).toBeNull();
    cleanup();

    renderReady({
      studentName: "Maria",
      earlierWords: 12,
      reusedInReading: [],
      earlierWordList: ["passport"],
      stillLearningInReading: [],
      stillLearning: ["passport"],
    });
    const practising = await screen.findByTestId("still-learning-words");
    expect(practising.textContent).toContain("Words Maria is still practising");
    expect(practising.textContent).toContain("Marked ‘Not yet’ in flashcards. None of them appear in today’s reading.");
    expect(practising.textContent).toContain("passport");
    expect(practising.textContent?.toLowerCase()).not.toContain("automatically");
    expect(screen.queryByTestId("still-learning-in-reading")).toBeNull();
  });

  it("copies the class link that opens without an account, with today's route", async () => {
    const writeText = vi.fn(async () => {});
    Object.assign(navigator, { clipboard: { writeText } });
    api.apiRequest.mockResolvedValue({ json: async () => ({ shareUrl: "/lessons/300" }) });
    renderReady({ studentName: "Maria", earlierWords: 0, reusedInReading: [], earlierWordList: [] });
    fireEvent.click(screen.getByRole("button", { name: "Copy the class link" }));
    // Class mode with the suggested 30-minute route, so the presenter can follow the student.
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const copied = new URL((writeText.mock.calls as unknown as string[][])[0][0]);
    expect(copied.origin + copied.pathname).toBe(`${window.location.origin}/lessons/300`);
    expect(copied.searchParams.get("class")).toBe("1");
    expect(copied.searchParams.get("stages")?.split(",")[0]).toBe("overview");
    expect(api.apiRequest).toHaveBeenCalledWith("POST", "/api/lessons/300/share");
    expect(await screen.findByRole("button", { name: "Link copied" })).toBeTruthy();
  });

  it("shows 30, 45 and 60 minute class lengths that update the presenter link and class link", async () => {
    const writeText = vi.fn(async () => {});
    Object.assign(navigator, { clipboard: { writeText } });
    api.apiRequest.mockResolvedValue({ json: async () => ({ shareUrl: "/lessons/300" }) });

    renderReady(null, { lesson: { ...lesson, studentId: null } });
    const picker = screen.getByTestId("class-length-picker");
    expect(picker.textContent).toContain("How long is your class? Pick a class length; you can change it any time.");
    expect(picker.textContent).not.toMatch(/\broute\b/i);

    const btn30 = screen.getByRole("button", { name: /30 min/i });
    const btn45 = screen.getByRole("button", { name: /45 min/i });
    const btn60 = screen.getByRole("button", { name: /60 min/i });
    expect(btn30.getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByRole("button", { name: /15 min/i })).toBeNull();

    const presenterLink = screen.getByRole("link", { name: "Open your presenter (30 min)" });
    expect(presenterLink.getAttribute("href")).toBe("/teach/300?length=30");
    expect(presenterLink.className).toContain("min-h-11");

    // Pick 45 min: presenter link updates and Copy the class link uses the 45-minute stages (which include vocabulary).
    fireEvent.click(btn45);
    expect(btn45.getAttribute("aria-pressed")).toBe("true");
    const updatedPresenter = screen.getByRole("link", { name: "Open your presenter (45 min)" });
    expect(updatedPresenter.getAttribute("href")).toBe("/teach/300?length=45");

    fireEvent.click(screen.getByRole("button", { name: "Copy the class link" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const copied45 = new URL((writeText.mock.calls as unknown as string[][])[0][0]);
    expect(copied45.searchParams.get("stages")?.split(",")).toContain("vocabulary");
    expect(api.trackEvent).toHaveBeenCalledWith("class_link_copied", { from: "lesson_ready", class_length: 45 });

    // Switching to 60 min resets the copied label and updates the presenter link.
    fireEvent.click(btn60);
    expect(screen.getByRole("link", { name: "Open your presenter (60 min)" }).getAttribute("href")).toBe("/teach/300?length=60");
    expect(screen.getByRole("button", { name: "Copy the class link" })).toBeTruthy();
  });

  it("explains the memory when the lesson isn't for a student", () => {
    renderReady(null, { lesson: { ...lesson, studentId: null } });
    expect(screen.getByText("Your lesson is ready")).toBeTruthy();
    expect(screen.getByText(/This lesson isn’t saved to a student/)).toBeTruthy();
  });
  it("presents screen-sharing as the normal path and the class link as optional", async () => {
    renderReady({ studentName: "Maria", earlierWords: 0, reusedInReading: [], earlierWordList: [] });
    const status = await screen.findByRole("status");
    expect(status.textContent).toMatch(/share your screen/i);
    expect(status.textContent).toMatch(/optional/i);
    expect(status.textContent).toMatch(/control the pace/i);
  });

  it("shows the secondary founder walkthrough call link using the shared constant", async () => {
    renderReady({ studentName: "Maria", earlierWords: 0, reusedInReading: [], earlierWordList: [] });
    const container = await screen.findByTestId("founder-walkthrough-link");
    expect(container.textContent).toBe("Want help making your student's next lesson? Book a 15-minute call with Dave.");
    expect(container.className).toContain("print:hidden");
    const link = screen.getByRole("link", { name: "Book a 15-minute call with Dave." });
    expect(link.getAttribute("href")).toBe(FOUNDER_WALKTHROUGH_CALL_URL);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener");
  });
});

describe("next week's lesson request", () => {
  it("asks for the same lesson sequence as the form", () => {
    expect(buildLessonRequest({ cefrLevel: "B1", topic: "Finding a flat", studentId: 7, expressionsChoice: true })).toMatchObject({
      cefrLevel: "B1",
      studentId: 7,
      category: "general",
      useStudentHistory: true,
      components: ["warm-up", "vocabulary", "reading", "comprehension", "sentences", "discussion", "quiz", "expressions"],
    });
    expect(buildLessonRequest({ cefrLevel: "A1", topic: "My family", expressionsChoice: true }).components).not.toContain("expressions");
  });
});

describe("the wait", () => {
  it("never shows the bar full, and presents screen-share first with an optional class link", () => {
    expect(waitProgress(0)).toBe(0);
    expect(waitProgress(50)).toBeCloseTo(0.45);
    expect(waitProgress(100)).toBeCloseTo(0.9);
    expect(waitProgress(10_000)).toBeLessThan(1);
    expect(HOW_THE_CLASS_RUNS).toHaveLength(3);
    expect(HOW_THE_CLASS_RUNS[0]).toMatch(/share your screen/i);
    expect(HOW_THE_CLASS_RUNS[2]).toMatch(/^Optional:/i);
    expect(HOW_THE_CLASS_RUNS[2]).toMatch(/class link/i);
    expect(HOW_THE_CLASS_RUNS[2]).toMatch(/control the pace/i);
  });
});
