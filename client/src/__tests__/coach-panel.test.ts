/**
 * The coach panel: shows the one next step for the chosen student, sends only
 * the rule id to analytics, and its buttons reuse "We did this" and "Send
 * <Name> their page".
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

import { CoachPanel, pickSuggestion, type CoachSuggestion } from "@/components/coach/CoachPanel";
import { FOUNDER_WALKTHROUGH_CALL_URL } from "@shared/site-facts";

const suggestions: CoachSuggestion[] = [
  {
    rule: "add_student",
    studentId: null,
    message: "Who are you teaching this week? Add them and their first lesson builds around them.",
    button: "Add a student",
    action: { kind: "link", href: "/generate" },
  },
  {
    rule: "mark_taught",
    studentId: 1,
    message: "Did you teach ‘Job interviews’ with Maria? Mark it done and Maria’s words are saved.",
    button: "We did this",
    action: { kind: "mark_taught", assignmentId: 13, lessonId: 103 },
  },
  {
    rule: "turn_on_page",
    studentId: 2,
    message: "Give Kenji their flashcards between classes.",
    button: "Turn on their page",
    action: { kind: "turn_on_page" },
    secondary: { button: "Make Kenji’s next lesson", action: { kind: "link", href: "/generate?studentId=2" } },
  },
  { rule: "make_next", studentId: 3, message: "Tom’s next lesson uses their word list (4 words).", button: "Make Tom’s next lesson", action: { kind: "link", href: "/generate?studentId=3" } },
  { rule: "first_lesson", studentId: 4, message: "Ana’s first lesson builds around them.", button: "Make Ana’s first lesson", action: { kind: "link", href: "/generate?studentId=4" } },
  { rule: "lesson_ready", studentId: 5, message: "Leo’s lesson is ready.", button: "Open it", action: { kind: "link", href: "/lessons/55" } },
];

function renderPanel(studentId: number | null, studentName?: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, queryFn: async ({ queryKey }) => (queryKey[0] === "/api/coach/next-steps" ? suggestions : []) } },
  });
  return render(h(QueryClientProvider, { client }, h(CoachPanel, { studentId, studentName })));
}

beforeEach(() => {
  api.apiRequest.mockReset();
  api.invalidateQueries.mockClear();
  api.trackEvent.mockClear();
});
afterEach(cleanup);

describe("coach panel", () => {
  it("picks the chosen student's suggestion", () => {
    expect(pickSuggestion(suggestions, 2)?.rule).toBe("turn_on_page");
    expect(pickSuggestion(suggestions, 99)).toBeNull();
    expect(pickSuggestion(suggestions, null)?.rule).toBe("add_student");
  });

  it("shows the step and sends only the rule id", async () => {
    renderPanel(3, "Tom Jones");
    const link = await screen.findByRole("link", { name: /Make Tom’s next lesson/ });
    expect(link.getAttribute("href")).toBe("/generate?studentId=3");
    expect(api.trackEvent).toHaveBeenCalledWith("coach_next_step_shown", { rule: "make_next" });
    fireEvent.click(link);
    expect(api.trackEvent).toHaveBeenCalledWith("coach_next_step_clicked", { rule: "make_next" });
  });

  it("'We did this' marks the lesson taught", async () => {
    api.apiRequest.mockResolvedValue({ json: async () => ({ wordsAdded: 5 }) });
    renderPanel(1, "Maria");
    fireEvent.click(await screen.findByRole("button", { name: "We did this" }));
    await waitFor(() => expect(api.apiRequest).toHaveBeenCalledWith("PUT", "/api/students/lessons/13/status", { status: "completed" }));
    await waitFor(() => expect(screen.getByText(/5 new words on Maria’s list/)).toBeTruthy());
    expect(api.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["/api/coach/next-steps"] });
    expect(api.trackEvent).toHaveBeenCalledWith("coach_next_step_clicked", { rule: "mark_taught" });
  });

  it("'Turn on their page' uses the send-page step and never replaces the link", async () => {
    api.apiRequest.mockResolvedValue({ json: async () => ({ path: "/s/abc", created: false }) });
    renderPanel(2, "Kenji");
    fireEvent.click(await screen.findByRole("button", { name: "Turn on their page" }));
    await waitFor(() => expect(api.apiRequest).toHaveBeenCalledWith("POST", "/api/students/2/page/send", {}));
    await waitFor(() => expect(screen.getByText(/Kenji’s page is on/)).toBeTruthy());
  });

  it("shows the second button and counts its click as make_next", async () => {
    renderPanel(2, "Kenji");
    const link = await screen.findByRole("link", { name: "Make Kenji’s next lesson" });
    expect(link.getAttribute("href")).toBe("/generate?studentId=2");
    expect(screen.getByRole("button", { name: "Turn on their page" })).toBeTruthy();
    expect(api.trackEvent).toHaveBeenCalledWith("coach_next_step_shown", { rule: "turn_on_page" });
    fireEvent.click(link);
    expect(api.trackEvent).toHaveBeenCalledWith("coach_next_step_clicked", { rule: "make_next" });
    expect(api.apiRequest).not.toHaveBeenCalled();
  });

  it("has no second button when the step has none", async () => {
    renderPanel(1, "Maria");
    await screen.findByRole("button", { name: "We did this" });
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("with no student chosen, shows 'Add a student'", async () => {
    renderPanel(null);
    const link = await screen.findByRole("link", { name: /Add a student/ });
    expect(link.getAttribute("href")).toBe("/generate");
    expect(screen.getByText(/Who are you teaching this week\?/)).toBeTruthy();
    expect(api.trackEvent).toHaveBeenCalledWith("coach_next_step_shown", { rule: "add_student" });
    fireEvent.click(link);
    expect(api.trackEvent).toHaveBeenCalledWith("coach_next_step_clicked", { rule: "add_student" });
  });

  it("shows nothing when there is no step for this student", async () => {
    renderPanel(99, "Nobody");
    await waitFor(() => expect(api.trackEvent).not.toHaveBeenCalled());
    expect(screen.queryByTestId("coach-panel")).toBeNull();
  });

  it.each([
    ["add_student", null, undefined],
    ["first_lesson", 4, "Ana"],
    ["make_next", 3, "Tom"],
  ] as const)("shows the quiet walkthrough call link in stuck state (%s)", async (_rule, studentId, name) => {
    renderPanel(studentId, name);
    const container = await screen.findByTestId("founder-walkthrough-link");
    expect(container.className).toContain("print:hidden");
    const link = screen.getByRole("link", { name: "Book a 15-minute call with Dave" });
    expect(link.getAttribute("href")).toBe(FOUNDER_WALKTHROUGH_CALL_URL);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener");
  });

  it.each([
    ["mark_taught", 1, "Maria"],
    ["turn_on_page", 2, "Kenji"],
    ["lesson_ready", 5, "Leo"],
  ] as const)("does not show the walkthrough call link in non-stuck state (%s)", async (_rule, studentId, name) => {
    renderPanel(studentId, name);
    await screen.findByTestId("coach-panel");
    expect(screen.queryByTestId("founder-walkthrough-link")).toBeNull();
  });
});
