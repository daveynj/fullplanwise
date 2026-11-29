/**
 * "Who is this lesson for?" in the lesson maker: teachers without students
 * type a first name, which creates the student with the lesson; a name is
 * required until they have a student (then a quiet link allows no student); teachers with students pick one. A new
 * student starts with no level chosen; a chosen student's lesson starts at
 * their level.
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

import { LessonForm } from "@/components/lesson/lesson-form";
import { initialStudentMode } from "@/components/lesson/student-mode";

function renderForm(props: Record<string, unknown>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, queryFn: async () => [] } } });
  return render(h(QueryClientProvider, { client }, h(LessonForm as any, props)));
}

const typeTopic = () =>
  fireEvent.change(screen.getByLabelText("What will you talk about?"), { target: { value: "Working from home" } });
const pickLevel = (level: string) => fireEvent.click(screen.getByRole("button", { name: level }));
const generate = () => fireEvent.click(screen.getByRole("button", { name: /^Make .*lesson$/ }));

beforeEach(() => {
  api.apiRequest.mockReset();
  api.invalidateQueries.mockClear();
});
afterEach(cleanup);

describe("who is this lesson for", () => {
  it("starts by asking for a name when the teacher has no students", () => {
    expect(initialStudentMode(0)).toBe("new");
    expect(initialStudentMode(3)).toBe("existing");
    expect(initialStudentMode(0, "12")).toBe("existing");
  });

  it("creates the student from a first name and makes the lesson for them", async () => {
    api.apiRequest.mockResolvedValue({ json: async () => ({ id: 42 }) });
    const onSubmit = vi.fn();
    renderForm({ students: [], onSubmit });
    typeTopic();
    pickLevel("B1");
    fireEvent.change(screen.getByLabelText("Student’s first name"), { target: { value: "Maria" } });
    expect(screen.getByRole("button", { name: "Make Maria’s lesson" })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("About the student (optional)"), { target: { value: "nurse, loves football" } });
    generate();
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(api.apiRequest).toHaveBeenCalledWith("POST", "/api/students", { name: "Maria", cefrLevel: "B1", notes: "nurse, loves football" });
    expect(onSubmit.mock.calls[0][0].studentId).toBe(42);
  });

  it("requires a name from a teacher with no students, however often the button is pressed", async () => {
    const onSubmit = vi.fn();
    renderForm({ students: [], onSubmit });
    typeTopic();
    pickLevel("A2");
    expect(screen.queryByRole("button", { name: /without a student|Just exploring/ })).toBeNull();
    generate();
    await screen.findByText("Type your student’s first name, so PlanWise can remember their words.");
    generate();
    generate();
    await screen.findByText("Type your student’s first name, so PlanWise can remember their words.");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(api.apiRequest).not.toHaveBeenCalled();
  });

  it("does not let a no-student link skip the name for a teacher with no students", async () => {
    const onSubmit = vi.fn();
    renderForm({ students: [], onSubmit, initialStudentId: "none", initialTopic: "Travel", initialCefrLevel: "B1" });
    expect(screen.getByLabelText("Student’s first name")).toBeTruthy();
    expect((screen.getByLabelText("What will you talk about?") as HTMLInputElement).value).toBe("Travel");
    expect(screen.getByRole("button", { name: "B1" }).getAttribute("aria-pressed")).toBe("true");
    generate();
    await screen.findByText(/Type your student’s first name/);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("offers a quiet link to make a lesson without a student once the teacher has one", async () => {
    const onSubmit = vi.fn();
    renderForm({ students: [{ id: 5, name: "Tom", cefrLevel: "A2" }], onSubmit });
    typeTopic();
    pickLevel("B1");
    fireEvent.click(screen.getByRole("button", { name: "Make a lesson without a student" }));
    generate();
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0].studentId).toBeUndefined();
  });

  it("starts with no level chosen and asks for one before making the lesson", async () => {
    const onSubmit = vi.fn();
    renderForm({ students: [], onSubmit });
    expect(screen.queryAllByRole("button", { pressed: true })).toHaveLength(0);
    typeTopic();
    fireEvent.change(screen.getByLabelText("Student’s first name"), { target: { value: "Maria" } });
    generate();
    await screen.findByText("Choose a level");
    expect(api.apiRequest).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("starts a chosen student's lesson at their level", () => {
    renderForm({ students: [{ id: 5, name: "Tom", cefrLevel: "A2" }], onSubmit: vi.fn(), initialStudentId: "5" });
    expect(screen.getByRole("button", { name: "A2" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Tom’s level")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Make Tom’s lesson" })).toBeTruthy();
  });

  it("offers the teacher's students or a new one", () => {
    renderForm({ students: [{ id: 5, name: "Tom", cefrLevel: "A2" }], onSubmit: vi.fn() });
    expect(screen.getByTestId("who-is-this-for")).toBeTruthy();
    expect(screen.queryByLabelText("Student’s first name")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Add a new student" }));
    expect(screen.getByLabelText("Student’s first name")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Choose one of my students" }));
    expect(screen.queryByLabelText("Student’s first name")).toBeNull();
  });
});
