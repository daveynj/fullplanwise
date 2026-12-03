/**
 * Teacher activation flow:
 * (1) 'Add the student you teach next' one-field panel on the dashboard and lesson page;
 * (2) 'We did this' bar on each student lesson reusing useMarkLessonDone with a plain explanation;
 * (3) small 3-step dashboard checklist (make a lesson, add a student, press We did this)
 *     that disappears once all 3 steps are done.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, screen, fireEvent, waitFor } from "@testing-library/react";
import { createElement as h } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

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

import { AddNextStudentPanel } from "@/components/lesson/add-next-student-panel";
import { StudentLessonFinish } from "@/components/lesson/student-lesson-finish";
import {
  ActivationChecklist,
  deriveActivationChecklistState,
  isActivationChecklistReady,
} from "@/components/home/activation-checklist";

function renderWithQuery(element: ReturnType<typeof h>, data: Record<string, unknown> = {}) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, queryFn: async ({ queryKey }) => data[String(queryKey[0])] ?? null },
    },
  });
  return render(h(QueryClientProvider, { client }, element));
}

beforeEach(() => {
  api.apiRequest.mockReset();
  api.invalidateQueries.mockClear();
  api.trackEvent.mockClear();
  try {
    window.localStorage.clear();
  } catch {
    // Storage may be unavailable in restricted environments.
  }
});
afterEach(cleanup);

describe("Add the student you teach next panel", () => {
  const lesson = { id: 300, title: "Ordering coffee in London", cefrLevel: "B1" };

  it("renders a one-field add-student form and attaches the lesson on submit", async () => {
    const onAttached = vi.fn();
    api.apiRequest.mockResolvedValue({
      json: async () => ({
        student: { id: 12, name: "Maria", cefrLevel: "B1" },
        assignment: { id: 77, studentId: 12, lessonId: 300, status: "assigned" },
      }),
    });

    renderWithQuery(
      h(AddNextStudentPanel, { lesson, location: "dashboard", userId: 5, onAttached }),
    );

    expect(screen.getByRole("heading", { name: "Add the student you teach next" })).toBeTruthy();
    expect(screen.getByText(/Ordering coffee in London/)).toBeTruthy();

    const inputs = screen.getAllByRole("textbox");
    expect(inputs).toHaveLength(1);

    const submit = screen.getByRole("button", { name: /Add student/i }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);

    fireEvent.change(inputs[0], { target: { value: "Maria" } });
    expect(submit.disabled).toBe(false);
    fireEvent.click(submit);

    await waitFor(() =>
      expect(api.apiRequest).toHaveBeenCalledWith("POST", "/api/lessons/300/attach-student", { name: "Maria" }),
    );
    expect(await screen.findByTestId("add-next-student-done")).toBeTruthy();
    expect(screen.getByText(/Attached to Maria/)).toBeTruthy();
    expect(onAttached).toHaveBeenCalledWith({
      student: { id: 12, name: "Maria", cefrLevel: "B1" },
      assignment: { id: 77, studentId: 12, lessonId: 300, status: "assigned" },
    });
    expect(api.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["/api/students"] });
    expect(api.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["/api/lessons"] });
    expect(api.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["/api/lessons/300"] });
    expect(api.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["/api/students/progress"] });
    expect(api.trackEvent).toHaveBeenCalledWith("student_attached_from_activation", { location: "dashboard" });
    expect(window.localStorage.getItem("planwise.lastStudent.5")).toBe("12");
  });

  it("shows an error alert when saving fails and keeps the form available", async () => {
    api.apiRequest.mockRejectedValue(new Error("500: Could not add that student. Please try again."));

    renderWithQuery(h(AddNextStudentPanel, { lesson, location: "lesson_page" }));

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Kenji" } });
    fireEvent.click(screen.getByRole("button", { name: /Add student/i }));

    expect((await screen.findByRole("alert")).textContent).toContain("Could not add that student");
    expect(screen.getByRole("textbox")).toBeTruthy();
  });

  it("never uses banned wording ('lesson planner', 'plan lessons', 'automatically')", () => {
    const { container } = renderWithQuery(h(AddNextStudentPanel, { lesson, location: "dashboard" }));
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/lesson planner|plan lessons|automatically/i);
  });
});

describe("We did this bar on the lesson page", () => {
  const STUDENT_ID = 7;
  const LESSON_ID = 300;

  it("reuses the existing mark-done endpoint and explains that the next lesson can build on those words", async () => {
    const writeText = vi.fn(async () => {});
    Object.assign(navigator, { clipboard: { writeText } });
    api.apiRequest.mockImplementation(async (_method: string, url: string) => {
      if (url.endsWith("/status")) return { json: async () => ({ wordsAdded: 8 }) };
      if (url.endsWith("/page/send")) return { json: async () => ({ path: "/s/abc123", created: false }) };
      return { json: async () => ({}) };
    });

    renderWithQuery(
      h(StudentLessonFinish, { lessonId: LESSON_ID, studentId: STUDENT_ID, variant: "lesson-bar" }),
      {
        [`/api/students/${STUDENT_ID}`]: { id: STUDENT_ID, name: "Maria" },
        [`/api/students/${STUDENT_ID}/lessons`]: [{ id: 21, lessonId: LESSON_ID, status: "assigned" }],
      },
    );

    const bar = await screen.findByTestId("student-lesson-bar");
    expect(bar.className).toContain("print:hidden");
    expect(bar.textContent).toContain("next lesson can build on those words");
    expect(bar.textContent).not.toContain("next lesson will build on those words");
    expect(bar.textContent).not.toMatch(/lesson planner|plan lessons|automatically/i);
    expect(screen.queryByRole("button", { name: "Send Maria their page" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "We did this" }));

    await waitFor(() =>
      expect(api.apiRequest).toHaveBeenCalledWith("PUT", "/api/students/lessons/21/status", { status: "completed" }),
    );
    expect(await screen.findByText(/Saved: 8 new words added to Maria’s list/)).toBeTruthy();
    expect(screen.getByText(/five new words plus any idioms, phrasal verbs and expressions/i)).toBeTruthy();
    expect(bar.textContent).toContain("next lesson can build on those words");
    expect(bar.textContent).not.toMatch(/automatically|collocations/i);
    const send = screen.getByRole("button", { name: "Send Maria their page" });
    const next = screen.getByRole("link", { name: /Make Maria’s next lesson/ });
    expect(send.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(next.getAttribute("href")).toBe("/generate?studentId=7");
    expect(api.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["/api/students/progress"] });

    fireEvent.click(send);
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(api.apiRequest).toHaveBeenCalledWith("POST", "/api/students/7/page/send", { lessonId: LESSON_ID });
    expect(api.trackEvent).toHaveBeenCalledWith("student_page_sent", { location: "lesson_top", page_created: false });
  });

  it("shows the saved confirmation and send-page button straight away when the lesson is already done", async () => {
    renderWithQuery(
      h(StudentLessonFinish, { lessonId: LESSON_ID, studentId: STUDENT_ID, variant: "lesson-bar" }),
      {
        [`/api/students/${STUDENT_ID}`]: { id: STUDENT_ID, name: "Maria" },
        [`/api/students/${STUDENT_ID}/lessons`]: [{ id: 21, lessonId: LESSON_ID, status: "completed" }],
      },
    );

    expect(await screen.findByText(/You’ve taught this one with Maria/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "We did this" })).toBeNull();
    expect(screen.getByRole("button", { name: "Send Maria their page" })).toBeTruthy();
  });
});

describe("3-step dashboard activation checklist", () => {
  it("derives each step from existing dashboard data", () => {
    expect(
      deriveActivationChecklistState({ totalLessons: 0, studentCount: 0, progress: [] }),
    ).toEqual({ madeLesson: false, addedStudent: false, markedTaught: false });

    expect(
      deriveActivationChecklistState({ totalLessons: 1, studentCount: 0, progress: [] }),
    ).toEqual({ madeLesson: true, addedStudent: false, markedTaught: false });

    expect(
      deriveActivationChecklistState({
        totalLessons: 1,
        studentCount: 1,
        progress: [{ lessonCount: 1, untaughtCount: 1, lastTaughtAt: null }],
      }),
    ).toEqual({ madeLesson: true, addedStudent: true, markedTaught: false });

    expect(
      deriveActivationChecklistState({
        totalLessons: 1,
        studentCount: 1,
        progress: [{ lessonCount: 1, untaughtCount: 0, lastTaughtAt: "2026-12-01T10:00:00Z" }],
      }),
    ).toEqual({ madeLesson: true, addedStudent: true, markedTaught: true });
  });

  it("shows 3 steps with progress count and advances through each step", () => {
    const { rerender, container } = render(
      h(ActivationChecklist, {
        state: { madeLesson: false, addedStudent: false, markedTaught: false },
      }),
    );
    expect(screen.getByText("0 of 3 done")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Make a lesson/ }).getAttribute("href")).toBe("/generate");
    expect(container.textContent).not.toMatch(/lesson planner|plan lessons|automatically/i);

    rerender(
      h(ActivationChecklist, {
        state: { madeLesson: true, addedStudent: false, markedTaught: false },
        hasUnattachedLesson: true,
      }),
    );
    expect(screen.getByText("1 of 3 done")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Add below/ })).toBeTruthy();
    const items = [...document.querySelectorAll("li[data-done]")].map((li) => li.getAttribute("data-done"));
    expect(items).toEqual(["true", "false", "false"]);

    rerender(
      h(ActivationChecklist, {
        state: { madeLesson: true, addedStudent: true, markedTaught: false },
      }),
    );
    expect(screen.getByText("2 of 3 done")).toBeTruthy();
    expect(screen.getByText(/Press “We did this”/)).toBeTruthy();
  });

  it("disappears when all 3 steps are done", () => {
    render(
      h(ActivationChecklist, {
        state: { madeLesson: true, addedStudent: true, markedTaught: true },
      }),
    );
    expect(screen.queryByTestId("activation-checklist")).toBeNull();
  });

  it("treats a /api/students/progress error as not ready so an existing teacher does not see the checklist", () => {
    const base = {
      hasUser: true,
      studentsLoading: false,
      studentsError: false,
      lessonsLoading: false,
      lessonsError: false,
      studentCount: 2,
      progressLoading: false,
      progressError: false,
    };
    expect(isActivationChecklistReady(base)).toBe(true);
    expect(isActivationChecklistReady({ ...base, progressError: true })).toBe(false);
    expect(isActivationChecklistReady({ ...base, progressLoading: true })).toBe(false);
    expect(isActivationChecklistReady({ ...base, studentsError: true })).toBe(false);
    expect(isActivationChecklistReady({ ...base, lessonsError: true })).toBe(false);
    // When the teacher has 0 students, /api/students/progress is disabled and not needed.
    expect(isActivationChecklistReady({ ...base, studentCount: 0, progressError: true })).toBe(true);
  });
});
