/**
 * Closing the class loop: at the last stage the presenter asks "Class
 * finished? We did this", then offers "Send <Name> their page" (one tap makes
 * the page and copies a message), "Make <Name>'s next lesson" and "How did
 * the class go?". The teacher home's "Taught it?" row marks older lessons in
 * one click.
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

import { StudentLessonFinish } from "@/components/lesson/student-lesson-finish";
import { TaughtItRow, taughtItWhy } from "@/components/home/taught-it-row";

const STUDENT_ID = 7;
const LESSON_ID = 300;

function renderWith(data: Record<string, unknown>, element: ReturnType<typeof h>) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, queryFn: async ({ queryKey }) => data[String(queryKey[0])] ?? null } },
  });
  return render(h(QueryClientProvider, { client }, element));
}

function renderClassEnd(rows: unknown[], onDone = vi.fn()) {
  renderWith(
    {
      [`/api/students/${STUDENT_ID}`]: { id: STUDENT_ID, name: "Maria" },
      [`/api/students/${STUDENT_ID}/lessons`]: rows,
    },
    h(StudentLessonFinish, { lessonId: LESSON_ID, studentId: STUDENT_ID, variant: "class-end" as const, onDone }),
  );
  return onDone;
}

const writeText = vi.fn(async () => {});

beforeEach(() => {
  api.apiRequest.mockReset();
  api.apiRequest.mockImplementation(async (_method: string, url: string) => {
    if (url.endsWith("/status")) return { json: async () => ({ wordsAdded: 4 }) };
    if (url.endsWith("/page/send")) return { json: async () => ({ path: "/s/abc123", created: true, student: { id: STUDENT_ID } }) };
    return { json: async () => ({ id: 1 }) };
  });
  api.invalidateQueries.mockClear();
  api.trackEvent.mockClear();
  writeText.mockClear();
  Object.assign(navigator, { clipboard: { writeText } });
});
afterEach(cleanup);

describe("presenter at the end of class", () => {
  it("asks 'Class finished? We did this', then offers the page before the next lesson", async () => {
    const onDone = renderClassEnd([{ id: 2, lessonId: LESSON_ID, status: "assigned" }]);
    const finish = await screen.findByRole("button", { name: /Class finished\? We did this/ });
    expect(screen.queryByRole("button", { name: "Send Maria their page" })).toBeNull();

    fireEvent.click(finish);
    await waitFor(() => expect(screen.getByText(/Saved: 4 new words added to Maria’s list/)).toBeTruthy());
    expect(api.apiRequest).toHaveBeenCalledWith("PUT", "/api/students/lessons/2/status", { status: "completed" });
    expect(api.trackEvent).toHaveBeenCalledWith("lesson_marked_done", { words_added: 4, location: "presenter_class_end" });
    expect(onDone).toHaveBeenCalledTimes(1);

    // In this order: send the page, then make the next lesson.
    const send = screen.getByRole("button", { name: "Send Maria their page" });
    const next = screen.getByRole("link", { name: /Make Maria’s next lesson/ });
    expect(next.getAttribute("href")).toBe("/generate?studentId=7");
    expect(send.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText("How did the class go?")).toBeTruthy();
  });

  it("sends the page in one tap: makes it, copies a ready message and counts it", async () => {
    renderClassEnd([{ id: 2, lessonId: LESSON_ID, status: "completed" }]);
    fireEvent.click(await screen.findByRole("button", { name: "Send Maria their page" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(api.apiRequest).toHaveBeenCalledWith("POST", "/api/students/7/page/send", { lessonId: LESSON_ID });
    expect(writeText).toHaveBeenCalledWith(
      `Hi Maria, here’s your page with today’s lesson, your words and flashcards: ${window.location.origin}/s/abc123`,
    );
    expect(api.trackEvent).toHaveBeenCalledWith("student_page_sent", { location: "presenter_class_end", page_created: true });
    expect(await screen.findByRole("button", { name: "Message copied" })).toBeTruthy();
  });

  it("shows the message to copy by hand when the clipboard is blocked", async () => {
    writeText.mockRejectedValueOnce(new Error("blocked"));
    renderClassEnd([{ id: 2, lessonId: LESSON_ID, status: "completed" }]);
    fireEvent.click(await screen.findByRole("button", { name: "Send Maria their page" }));
    const box = (await screen.findByLabelText("Message for Maria")) as HTMLTextAreaElement;
    expect(box.value).toContain("/s/abc123");
  });

  it("saves 'How did the class go?' in one tap, with the optional line", async () => {
    renderClassEnd([{ id: 2, lessonId: LESSON_ID, status: "completed" }]);
    fireEvent.change(await screen.findByLabelText("Anything to add about the class (optional)"), { target: { value: "Good pace" } });
    fireEvent.click(screen.getByRole("button", { name: "Went well" }));
    expect(api.apiRequest).toHaveBeenCalledWith("POST", "/api/teacher-feedback", {
      kind: "class", choice: "went_well", text: "Good pace", lessonId: LESSON_ID, studentId: STUDENT_ID,
    });
    expect(screen.getByText("Thanks, that helps.")).toBeTruthy();
  });

  it("lets the teacher skip the question", async () => {
    renderClassEnd([{ id: 2, lessonId: LESSON_ID, status: "completed" }]);
    fireEvent.click(await screen.findByRole("button", { name: "Skip" }));
    expect(screen.queryByText("How did the class go?")).toBeNull();
    expect(api.apiRequest).not.toHaveBeenCalledWith("POST", "/api/teacher-feedback", expect.anything());
  });
});

describe("Taught it? on the teacher home", () => {
  const lessons = [
    { assignmentId: 11, lessonId: 301, studentId: 7, studentName: "Maria", lessonTitle: "Booking a hotel", assignedAt: "2026-11-27T09:00:00Z" },
    { assignmentId: 12, lessonId: 300, studentId: 7, studentName: "Maria", lessonTitle: "A first week at work", assignedAt: "2026-11-20T09:00:00Z" },
  ];

  it("explains why, naming the student when there is one", () => {
    expect(taughtItWhy(lessons)).toBe("Marking it saves Maria’s new words, so the next lesson avoids re-teaching them.");
    expect(taughtItWhy([...lessons, { studentId: 8, studentName: "Shingo" }])).toBe(
      "Marking it saves your student’s new words, so the next lesson avoids re-teaching them.",
    );
  });

  it("marks one lesson in one click, and links to it", async () => {
    renderWith({ "/api/taught-it": lessons }, h(TaughtItRow));
    expect(await screen.findByText("Taught it?")).toBeTruthy();
    expect(screen.getAllByRole("link", { name: "Open" })[0].getAttribute("href")).toBe("/lessons/301");
    fireEvent.click(screen.getByRole("button", { name: /Yes, we did it: “Booking a hotel”/ }));
    await waitFor(() => expect(api.apiRequest).toHaveBeenCalledWith("PUT", "/api/students/lessons/11/status", { status: "completed" }));
    expect(api.trackEvent).toHaveBeenCalledWith("lesson_marked_done", { words_added: 4, location: "home_taught_it" });
    expect(api.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["/api/taught-it"] });
  });

  it("marks them all, one after another, when two or more are waiting", async () => {
    renderWith({ "/api/taught-it": lessons }, h(TaughtItRow));
    fireEvent.click(await screen.findByRole("button", { name: "Mark all as taught" }));
    await waitFor(() => expect(api.apiRequest).toHaveBeenCalledTimes(2));
    expect(api.apiRequest.mock.calls.map((c) => c[1])).toEqual([
      "/api/students/lessons/11/status",
      "/api/students/lessons/12/status",
    ]);
  });

  it("offers no 'Mark all' for a single lesson, and shows nothing when all are marked", async () => {
    renderWith({ "/api/taught-it": lessons.slice(0, 1) }, h(TaughtItRow));
    await screen.findByText("Taught it?");
    expect(screen.queryByRole("button", { name: "Mark all as taught" })).toBeNull();
    cleanup();

    renderWith({ "/api/taught-it": [] }, h(TaughtItRow));
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByTestId("taught-it")).toBeNull();
  });
});
