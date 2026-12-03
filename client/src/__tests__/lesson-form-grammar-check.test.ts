/**
 * Create-lesson form topic helper text, clickable example topics, and the
 * gentle, non-blocking grammar-topic check ("Use this topic" / "Keep my topic").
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
}));
vi.mock("@/lib/queryClient", () => ({
  apiRequest: api.apiRequest,
  queryClient: { invalidateQueries: api.invalidateQueries },
}));
vi.mock("@/hooks/use-trial-status", () => ({
  useTrialStatus: () => ({ canGenerateLessons: true, isInTrial: true, isSubscriber: false, freeCreditsRemaining: 0 }),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => ({ user: { id: 1, isAdmin: false } }) }));

import { LessonForm, topicIdeas } from "@/components/lesson/lesson-form";

function renderForm(props: Record<string, unknown>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, queryFn: async () => [] } } });
  return render(h(QueryClientProvider, { client }, h(LessonForm as any, props)));
}

const student = { id: 5, name: "Tom", cefrLevel: "B1" };
const topicInput = () => screen.getByLabelText("What will you talk about?") as HTMLTextAreaElement;
const typeTopic = (value: string) => fireEvent.change(topicInput(), { target: { value } });
const generate = () => fireEvent.click(screen.getByRole("button", { name: /^Make .*lesson$/ }));

beforeEach(() => {
  api.apiRequest.mockReset();
  api.invalidateQueries.mockClear();
});
afterEach(cleanup);

describe("lesson form conversation helper and grammar check", () => {
  it("shows plain helper text under the topic box and three clickable example topics", async () => {
    renderForm({ students: [student], initialStudentId: "5", onSubmit: vi.fn() });

    const helper = screen.getByTestId("topic-helper-text");
    expect(helper.textContent).toContain("vocabulary through conversation");
    expect(helper.textContent).toContain("not grammar drills");
    expect(topicInput().getAttribute("aria-describedby")).toContain("topic-helper-text");

    const ideas = screen.getByTestId("topic-ideas");
    const buttons = ideas.querySelectorAll("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0].textContent).toBe(topicIdeas[0]);

    fireEvent.click(buttons[0]);
    await waitFor(() => expect(topicInput().value).toBe(topicIdeas[0]));
  });

  it("offers 'Use this topic' and 'Keep my topic' when a grammar topic is typed", async () => {
    const onSubmit = vi.fn();
    renderForm({ students: [student], initialStudentId: "5", onSubmit });

    typeTopic("past simple");
    const hint = await screen.findByTestId("grammar-topic-hint");
    expect(hint.textContent).toContain("A trip you remember");
    expect(screen.getByRole("button", { name: "Use this topic" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Keep my topic" })).toBeTruthy();

    // Clicking "Use this topic" while typing replaces the topic without submitting yet.
    fireEvent.click(screen.getByRole("button", { name: "Use this topic" }));
    await waitFor(() => expect(topicInput().value).toBe("A trip you remember"));
    expect(screen.queryByTestId("grammar-topic-hint")).toBeNull();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("lets a teacher click 'Keep my topic' while typing and submit immediately", async () => {
    const onSubmit = vi.fn();
    renderForm({ students: [student], initialStudentId: "5", onSubmit });

    typeTopic("present perfect");
    await screen.findByTestId("grammar-topic-hint");

    fireEvent.click(screen.getByRole("button", { name: "Keep my topic" }));
    expect(screen.queryByTestId("grammar-topic-hint")).toBeNull();
    expect(topicInput().value).toBe("present perfect");

    generate();
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0].topic).toBe("present perfect");
  });

  it("pauses gently once before generating on a grammar topic, then submits via 'Use this topic'", async () => {
    const onSubmit = vi.fn();
    renderForm({ students: [student], initialStudentId: "5", onSubmit });

    typeTopic("past simple");
    generate();

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("A trip you remember");
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Use this topic" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0].topic).toBe("A trip you remember");
    expect(topicInput().value).toBe("A trip you remember");
  });

  it("never blocks: 'Keep my topic' after clicking submit proceeds with the teacher's topic", async () => {
    const onSubmit = vi.fn();
    renderForm({ students: [student], initialStudentId: "5", onSubmit });

    typeTopic("modal verbs");
    generate();

    await screen.findByRole("alert");
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Keep my topic" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0].topic).toBe("modal verbs");
  });

  it("never blocks: clicking generate a second time also proceeds with the teacher's topic", async () => {
    const onSubmit = vi.fn();
    renderForm({ students: [student], initialStudentId: "5", onSubmit });

    typeTopic("conditionals");
    generate();

    await screen.findByRole("alert");
    expect(onSubmit).not.toHaveBeenCalled();

    generate();
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0].topic).toBe("conditionals");
  });

  it("does not create a new student before the teacher confirms a grammar topic", async () => {
    api.apiRequest.mockResolvedValue({ json: async () => ({ id: 99 }) });
    const onSubmit = vi.fn();
    renderForm({ students: [], onSubmit });

    fireEvent.change(screen.getByLabelText("Student’s first name"), { target: { value: "Maria" } });
    fireEvent.click(screen.getByRole("button", { name: "B1" }));
    typeTopic("past simple");
    generate();

    await screen.findByRole("alert");
    expect(api.apiRequest).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Use this topic" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(api.apiRequest).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].topic).toBe("A trip you remember");
  });

  it("submits straight away for a normal conversation topic", async () => {
    const onSubmit = vi.fn();
    renderForm({ students: [student], initialStudentId: "5", onSubmit });

    typeTopic("Job interviews");
    expect(screen.queryByTestId("grammar-topic-hint")).toBeNull();
    generate();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0].topic).toBe("Job interviews");
  });

  it("submits on the first click on ?studentId=none after picking B1 and clicking 'Food and eating out'", async () => {
    const onSubmit = vi.fn();
    renderForm({ students: [student], initialStudentId: "none", onSubmit });

    fireEvent.click(screen.getByRole("button", { name: "B1" }));
    fireEvent.click(screen.getByRole("button", { name: "Food and eating out" }));
    expect(screen.queryByTestId("grammar-topic-hint")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Make the lesson" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      cefrLevel: "B1",
      topic: "Food and eating out",
      studentId: undefined,
    });
  });

  it("renders placeholders visibly lighter than typed text on the lesson form", () => {
    renderForm({ students: [], onSubmit: vi.fn() });

    const nameInput = screen.getByLabelText("Student’s first name") as HTMLInputElement;
    expect(nameInput.placeholder).toContain("Maria");
    expect(nameInput.className).toContain("placeholder:text-slate-400");
    expect(nameInput.className).toContain("placeholder:font-normal");
    expect(nameInput.className).toContain("text-brand-navy");

    const topicBox = topicInput();
    expect(topicBox.className).toContain("placeholder:text-slate-400");
    expect(topicBox.className).toContain("placeholder:font-normal");
  });
});
