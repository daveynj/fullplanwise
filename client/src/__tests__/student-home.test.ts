/**
 * The student-first teacher home: each student's status, the selected
 * student's words and lessons, "We did this" from the home, and the link to
 * their next lesson. Teachers without students get one clear first step.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, screen, fireEvent, waitFor, within } from "@testing-library/react";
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

import { StudentHome, studentStatus, initialStudentId, nextLessonLink } from "@/components/home/student-home";
import { initialStudentMode } from "@/components/lesson/student-mode";

const maria = { id: 1, name: "Maria", cefrLevel: "B1", notes: "Nurse, loves football" } as any;
const kenji = { id: 2, name: "Kenji", cefrLevel: "B2", notes: null } as any;
const tom = { id: 3, name: "Tom", cefrLevel: "A2", notes: null } as any;

const progress = [
  { studentId: 1, lessonCount: 3, untaughtCount: 1, wordCount: 10, lastTaughtAt: "2026-11-18T10:00:00Z" },
  { studentId: 2, lessonCount: 2, untaughtCount: 0, wordCount: 12, lastTaughtAt: "2026-11-26T10:00:00Z" },
];

function renderHome(students: unknown[], extra: Record<string, unknown> = {}) {
  const data: Record<string, unknown> = {
    "/api/students/progress": progress,
    "/api/students/1/lessons": [
      { id: 11, lessonId: 101, status: "completed", assignedAt: "2026-11-11T10:00:00Z", completedAt: "2026-11-11T11:00:00Z", lesson: { title: "Healthy habits on night shifts" } },
      { id: 12, lessonId: 102, status: "completed", assignedAt: "2026-11-18T10:00:00Z", completedAt: "2026-11-18T11:00:00Z", lesson: { title: "Working as a team" } },
      { id: 13, lessonId: 103, status: "assigned", assignedAt: "2026-11-24T10:00:00Z", lesson: { title: "Job interviews" } },
    ],
    "/api/students/1/vocabulary": ["shift", "patient", "schedule"].map((word, i) => ({ id: i + 1, word })),
    "/api/students/1/ideas": [],
    "/api/students/2/lessons": [],
    "/api/students/2/vocabulary": [],
    "/api/students/2/ideas": [{ id: 5, topic: "Explaining a delay to a client" }],
    ...extra,
  };
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, queryFn: async ({ queryKey }) => data[String(queryKey[0])] ?? [] } },
  });
  return render(h(QueryClientProvider, { client }, h(StudentHome, { students: students as any, userId: 99 })));
}

beforeEach(() => {
  api.apiRequest.mockReset();
  api.invalidateQueries.mockClear();
  api.trackEvent.mockClear();
  try { window.localStorage?.clear(); } catch { /* storage can be unavailable in tests */ }
});
afterEach(cleanup);

describe("home rules", () => {
  it("gives each student one status line", () => {
    expect(studentStatus(undefined).label).toBe("New");
    expect(studentStatus(progress[0]).label).toBe("Not taught yet");
    expect(studentStatus(progress[1]).label).toBe("Ready for next lesson");
  });

  it("opens on the remembered student, else one with a lesson waiting, else the first", () => {
    expect(initialStudentId([kenji, maria], progress, "1")).toBe(1);
    expect(initialStudentId([kenji, maria], progress, null)).toBe(1);
    expect(initialStudentId([kenji, tom], progress, "404")).toBe(2);
    expect(initialStudentId([], progress, null)).toBeNull();
  });

  it("links the next lesson to the lesson maker with the student, topic and ideaId when chosen", () => {
    expect(nextLessonLink(1, null)).toBe("/generate?studentId=1");
    expect(nextLessonLink(1, "Job interviews")).toBe("/generate?studentId=1&topic=Job+interviews");
    expect(nextLessonLink(2, "Explaining a delay to a client", 5)).toBe("/generate?studentId=2&topic=Explaining+a+delay+to+a+client&ideaId=5");
  });

  it("starts the lesson maker in 'just exploring' from a no-student link", () => {
    expect(initialStudentMode(3, "none")).toBe("none");
    expect(initialStudentMode(0, "none")).toBe("none");
    expect(initialStudentMode(0)).toBe("new");
  });
});

describe("student-first home", () => {
  it("lists students with their status and opens on the one with a lesson waiting", async () => {
    renderHome([kenji, maria, tom]);
    const list = screen.getByRole("region", { name: "Your students" });
    await waitFor(() => expect(within(list).getByText("Not taught yet")).toBeTruthy());
    expect(within(list).getByText("Ready for next lesson")).toBeTruthy();
    expect(within(list).getByText("New")).toBeTruthy();
    const panel = await screen.findByRole("region", { name: "Maria, selected student" });
    expect(await within(panel).findByText("3")).toBeTruthy();
    expect(within(panel).getByText("shift")).toBeTruthy();
    expect(within(panel).getByText(/Teach “Job interviews” first/)).toBeTruthy();
  });

  it("marks the waiting lesson as taught from the home", async () => {
    api.apiRequest.mockResolvedValue({ json: async () => ({ wordsAdded: 5 }) });
    renderHome([maria]);
    fireEvent.click(await screen.findByRole("button", { name: "We did this" }));
    await waitFor(() => expect(screen.getByText(/Saved: 5 new words added to Maria's list/)).toBeTruthy());
    expect(api.apiRequest).toHaveBeenCalledWith("PUT", "/api/students/lessons/13/status", { status: "completed" });
    expect(api.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["/api/students/progress"] });
    expect(api.trackEvent).toHaveBeenCalledWith("lesson_marked_done", { words_added: 5, location: "home" });
  });

  it("offers the student's own topic ideas and carries the chosen one and its ideaId to the lesson maker", async () => {
    renderHome([kenji, maria]);
    fireEvent.click(await screen.findByRole("button", { name: /Kenji/ }));
    const panel = await screen.findByRole("region", { name: "Kenji, selected student" });
    fireEvent.click(await within(panel).findByRole("button", { name: "Explaining a delay to a client" }));
    const cta = within(panel).getByRole("link", { name: /Make Kenji's next lesson/ });
    expect(cta.getAttribute("href")).toBe("/generate?studentId=2&topic=Explaining+a+delay+to+a+client&ideaId=5");
  });

  it("does not add ideaId when picking a built-in topic suggestion", async () => {
    renderHome([maria]);
    const panel = await screen.findByRole("region", { name: "Maria, selected student" });
    const group = await within(panel).findByRole("group", { name: "Topic ideas" });
    const firstChip = within(group).getAllByRole("button")[0];
    fireEvent.click(firstChip);
    const cta = within(panel).getByRole("link", { name: /Make Maria's next lesson/ });
    const href = cta.getAttribute("href") ?? "";
    expect(href).toContain("/generate?studentId=1&topic=");
    expect(href).not.toContain("ideaId=");
  });

  it("shows how the student is practising on their card, only when their page is on", async () => {
    const practised = [{ ...progress[0], practiceDaysThisWeek: 3, reviewsThisWeek: 24, lastPractisedAt: "2026-11-30T10:00:00Z", stillLearning: ["mitigate", "bottleneck"] }];
    renderHome([{ ...maria, pageEnabled: true, pageToken: "abc" }], { "/api/students/progress": practised });
    const panel = await screen.findByRole("region", { name: "Maria, selected student" });
    expect(await within(panel).findByText("Practised on 3 days this week (24 cards) · still learning: mitigate, bottleneck")).toBeTruthy();
    cleanup();

    renderHome([{ ...maria, pageEnabled: true, pageToken: "abc" }]);
    const fresh = await screen.findByRole("region", { name: "Maria, selected student" });
    expect(await within(fresh).findByText("No practice yet.")).toBeTruthy();
    expect(within(fresh).getByRole("button", { name: "Send Maria their page" })).toBeTruthy();
    cleanup();

    renderHome([{ ...maria, pageEnabled: false }], { "/api/students/progress": practised });
    const off = await screen.findByRole("region", { name: "Maria, selected student" });
    await within(off).findByText("shift");
    expect(within(off).queryByTestId("student-practice-line")).toBeNull();
  });

  it("gives a teacher with no students one clear first step", () => {
    renderHome([]);
    expect(screen.getByRole("heading", { name: "Make a lesson for a real student" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Make your first student's lesson/ }).getAttribute("href")).toBe("/generate");
  });
});
