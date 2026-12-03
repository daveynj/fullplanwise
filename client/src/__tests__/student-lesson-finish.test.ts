/**
 * The end of a lesson made for a student: "We did this" saves the lesson's
 * words to the student's list, then "Make their next lesson" opens the lesson
 * maker with that student chosen. Topic ideas in the lesson maker fill the
 * topic in one click.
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

const api = vi.hoisted(() => ({
  apiRequest: vi.fn(),
  invalidateQueries: vi.fn(async () => {}),
  trackEvent: vi.fn(),
}));
vi.mock("@/lib/queryClient", () => ({
  apiRequest: api.apiRequest,
  queryClient: { invalidateQueries: api.invalidateQueries },
}));
vi.mock("@/lib/analytics", () => ({ trackEvent: api.trackEvent }));
vi.mock("@/hooks/use-trial-status", () => ({
  useTrialStatus: () => ({ canGenerateLessons: true, isInTrial: true, isSubscriber: false, freeCreditsRemaining: 0 }),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => ({ user: { id: 1, isAdmin: false } }) }));

import { StudentLessonFinish, assignmentForLesson, nextLessonHref } from "@/components/lesson/student-lesson-finish";
import { LessonForm, topicIdeas } from "@/components/lesson/lesson-form";

const STUDENT_ID = 7;
const LESSON_ID = 300;

function renderFinish(rows: unknown[]) {
  const data: Record<string, unknown> = {
    [`/api/students/${STUDENT_ID}`]: { id: STUDENT_ID, name: "Maria" },
    [`/api/students/${STUDENT_ID}/lessons`]: rows,
  };
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, queryFn: async ({ queryKey }) => data[String(queryKey[0])] ?? null } },
  });
  return render(h(QueryClientProvider, { client }, h(StudentLessonFinish, { lessonId: LESSON_ID, studentId: STUDENT_ID })));
}

const writeText = vi.fn(async () => {});

beforeEach(() => {
  api.apiRequest.mockReset();
  api.invalidateQueries.mockClear();
  api.trackEvent.mockClear();
  writeText.mockClear();
  Object.assign(navigator, { clipboard: { writeText } });
});
afterEach(cleanup);

describe("which row the end of the lesson marks", () => {
  it("finds this lesson's row on the student's list, or nothing", () => {
    const rows = [
      { id: 1, lessonId: 100, status: "completed" },
      { id: 2, lessonId: LESSON_ID, status: "assigned" },
    ];
    expect(assignmentForLesson(rows, LESSON_ID)?.id).toBe(2);
    expect(assignmentForLesson(rows, 999)).toBeNull();
    expect(nextLessonHref(STUDENT_ID)).toBe("/generate?studentId=7");
  });
});

describe("end of a student's lesson", () => {
  it("asks whether class happened, saves the words, then offers the page and next lesson", async () => {
    api.apiRequest.mockImplementation(async (_method: string, url: string) => {
      if (url.endsWith("/status")) return { json: async () => ({ wordsAdded: 5 }) };
      if (url.endsWith("/page/send")) return { json: async () => ({ path: "/s/abc123", created: true }) };
      return { json: async () => ({}) };
    });
    renderFinish([{ id: 2, lessonId: LESSON_ID, status: "assigned" }]);

    expect(await screen.findByText("Finished with Maria?")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Send Maria their page" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Make Maria’s next lesson/ })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "We did this" }));
    await waitFor(() => expect(screen.getByText(/Saved: 5 new words added to Maria’s list/)).toBeTruthy());
    expect(screen.getByText(/five new words plus any idioms, phrasal verbs and expressions/i)).toBeTruthy();
    expect(api.apiRequest).toHaveBeenCalledWith("PUT", "/api/students/lessons/2/status", { status: "completed" });
    expect(api.trackEvent).toHaveBeenCalledWith("lesson_marked_done", { words_added: 5, location: "lesson_end" });

    const send = screen.getByRole("button", { name: "Send Maria their page" });
    const next = screen.getByRole("link", { name: /Make Maria’s next lesson/ });
    expect(send.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(next.getAttribute("href")).toBe("/generate?studentId=7");

    fireEvent.click(send);
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(api.apiRequest).toHaveBeenCalledWith("POST", "/api/students/7/page/send", { lessonId: LESSON_ID });
    expect(api.trackEvent).toHaveBeenCalledWith("student_page_sent", { location: "lesson_end", page_created: true });

    fireEvent.click(next);
    expect(api.trackEvent).toHaveBeenCalledWith("next_lesson_clicked", { location: "lesson_end", marked_done: true });
  });

  it("goes straight to sending the page and the next lesson when this one is already marked done", async () => {
    renderFinish([{ id: 2, lessonId: LESSON_ID, status: "completed" }]);
    expect(await screen.findByText("You’ve taught this one with Maria.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "We did this" })).toBeNull();
    expect(screen.getByRole("button", { name: "Send Maria their page" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Make Maria’s next lesson/ })).toBeTruthy();
    expect(screen.getByTestId("student-lesson-finish").className).toContain("print:hidden");
  });

  it("says so when saving fails, and keeps the button", async () => {
    api.apiRequest.mockRejectedValue(new Error("500: oops"));
    renderFinish([{ id: 2, lessonId: LESSON_ID, status: "assigned" }]);
    fireEvent.click(await screen.findByRole("button", { name: "We did this" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("button", { name: "We did this" })).toBeTruthy();
  });
});

describe("topic ideas in the lesson maker", () => {
  it("fills the topic in one click and hides the ideas once there is a topic", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, queryFn: async () => [] } } });
    render(h(QueryClientProvider, { client }, h(LessonForm as any, { students: [], onSubmit: vi.fn() })));

    expect(screen.getByTestId("topic-ideas")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: topicIdeas[0] }));
    await waitFor(() => expect(screen.queryByTestId("topic-ideas")).toBeNull());
    expect((screen.getByLabelText("What will you talk about?") as HTMLTextAreaElement).value).toBe(topicIdeas[0]);
  });
});
