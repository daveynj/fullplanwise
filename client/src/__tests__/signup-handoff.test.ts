/**
 * Start with the student: what a visitor chooses before signing up (a
 * student's first name, level and topic on the homepage, or a free library
 * lesson) goes through sign-up in this tab's sessionStorage, never in the
 * address, and the new teacher lands on it: the lesson maker with the student
 * filled in, or the library lesson with the picker open. The sign-up page
 * shows the sign-up tab as selected when it shows the sign-up form.
 */
import { describe, it, expect, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { render, cleanup, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { createElement as h } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const auth = vi.hoisted(() => ({
  user: null as null | { id: number; isAdmin: boolean },
  register: vi.fn(),
  login: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    user: auth.user,
    isLoading: false,
    loginMutation: { mutate: auth.login, isPending: false },
    registerMutation: { mutate: auth.register, isPending: false },
  }),
}));
const analytics = vi.hoisted(() => ({ trackEvent: vi.fn(), trackCta: vi.fn() }));
vi.mock("@/lib/analytics", () => analytics);
vi.mock("@/lib/queryClient", () => ({ apiRequest: vi.fn(), queryClient: { invalidateQueries: vi.fn() } }));
vi.mock("@/hooks/use-trial-status", () => ({
  useTrialStatus: () => ({ canGenerateLessons: true, isInTrial: true, isSubscriber: false, freeCreditsRemaining: 0 }),
}));
vi.mock("@/hooks/use-free-trial", () => ({ useFreeTrial: () => ({ isFreeTrialActive: false, freeTrialEndDate: null }) }));
vi.mock("@/components/landing/interactive-product-preview", () => ({ InteractiveProductPreview: () => null }));

import AuthPage, { initialAuthTab } from "@/pages/auth-page";
import LandingPage from "@/pages/landing-page";
import { LessonForm } from "@/components/lesson/lesson-form";
import { TeachFreeLesson, TEACH_SIGNUP_PATH } from "@/components/lesson/teach-free-lesson";
import {
  SIGNUP_HANDOFF_KEY,
  afterSignupPath,
  cleanStudentName,
  newStudentDraft,
  readSignupHandoff,
  saveSignupHandoff,
} from "@/lib/signup-handoff";

const LESSON = { path: "/esl-lessons/b1/robots-at-work", title: "Robots at Work", level: "B1" };

function withQueries(node: ReturnType<typeof h>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, queryFn: async () => null } } });
  return h(QueryClientProvider, { client }, node);
}

/** Every address the page moved to during the test. */
let addresses: string[] = [];
const here = () => `${window.location.pathname}${window.location.search}${window.location.hash}`;
function go(path: string) {
  window.history.replaceState(null, "", path);
  addresses.push(here());
}
function watchAddresses() {
  const push = window.history.pushState.bind(window.history);
  const replace = window.history.replaceState.bind(window.history);
  vi.spyOn(window.history, "pushState").mockImplementation((...args: Parameters<History["pushState"]>) => {
    push(...args);
    addresses.push(here());
  });
  vi.spyOn(window.history, "replaceState").mockImplementation((...args: Parameters<History["replaceState"]>) => {
    replace(...args);
    addresses.push(here());
  });
}

beforeEach(() => {
  auth.user = null;
  auth.register.mockReset();
  auth.login.mockReset();
  window.sessionStorage.clear();
  addresses = [];
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, status: 200, json: async () => null })));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("the hand-off store", () => {
  it("keeps a first name, a level and a topic, cleaned", () => {
    saveSignupHandoff({ student: { name: "  Maria\n " }, level: "B1", topic: " Job interviews " });
    const saved = readSignupHandoff();
    expect(saved?.student).toEqual({ name: "Maria" });
    expect(saved?.level).toBe("B1");
    expect(saved?.topic).toBe("Job interviews");
    expect(newStudentDraft(saved)).toEqual({ name: "Maria", level: "B1", topic: "Job interviews" });
    expect(afterSignupPath(saved)).toBe("/generate");
    expect(cleanStudentName("x".repeat(80))).toHaveLength(40);
  });

  it("only returns to library lessons on this site", () => {
    saveSignupHandoff({ lesson: { path: "https://evil.example/esl-lessons/x", title: "X", level: "B1" } });
    expect(readSignupHandoff()).toBeNull();
    saveSignupHandoff({ lesson: { path: "/dashboard", title: "X", level: "B1" } });
    expect(readSignupHandoff()).toBeNull();
    saveSignupHandoff({ lesson: LESSON });
    expect(afterSignupPath(readSignupHandoff())).toBe(`${LESSON.path}?teach=1`);
  });

  it("ignores a hand-off from hours ago", () => {
    saveSignupHandoff({ student: { name: "Maria" } }, Date.now() - 7 * 60 * 60 * 1000);
    expect(readSignupHandoff()).toBeNull();
  });
});

describe("homepage hero", () => {
  it("asks for the student's first name and carries it to sign-up without putting it in the address", async () => {
    watchAddresses();
    go("/");
    render(withQueries(h(LandingPage)));
    const nameInput = screen.getByLabelText("Your student’s first name");
    const form = within(nameInput.closest("form")!);
    fireEvent.change(nameInput, { target: { value: "Maria" } });
    fireEvent.click(form.getByRole("button", { name: "C1" }));
    fireEvent.change(form.getByLabelText("A topic they care about"), { target: { value: "Football" } });
    fireEvent.click(form.getByRole("button", { name: /Make Maria’s lesson/ }));

    await waitFor(() => expect(window.location.pathname).toBe("/auth"));
    expect(readSignupHandoff()).toMatchObject({ student: { name: "Maria" }, level: "C1", topic: "Football" });
    for (const address of addresses) expect(address).not.toMatch(/Maria|Football/);
  });

  it("shows a sign-up button in the header on phones", () => {
    go("/");
    render(withQueries(h(LandingPage)));
    const button = screen.getByTestId("mobile-header-signup");
    expect(button.getAttribute("href")).toBe("/auth?register=true");
    expect(button.textContent).toContain("Sign Up Free");
    // In the header bar itself (not the collapsed menu), shown below the desktop breakpoint.
    expect(button.closest("nav")).not.toBeNull();
    expect(button.closest("div")?.className).toContain("lg:hidden");
  });
});

describe("sign-up page", () => {
  it("selects the tab that matches the form shown", () => {
    expect(initialAuthTab("?register=true")).toBe("register");
    expect(initialAuthTab("")).toBe("login");

    go("/auth?register=true");
    render(withQueries(h(AuthPage)));
    const signUp = screen.getByTestId("auth-tab-register");
    const logIn = screen.getByTestId("auth-tab-login");
    expect(signUp.getAttribute("aria-selected")).toBe("true");
    expect(signUp.className).toContain("bg-brand-yellow");
    expect(logIn.getAttribute("aria-selected")).toBe("false");
    expect(logIn.className).not.toMatch(/(^|\s)bg-brand-yellow(\s|$)/);
    expect(screen.getByRole("button", { name: /Start My 14-Day Free Trial/ })).toBeTruthy();

    cleanup();
    go("/auth");
    render(withQueries(h(AuthPage)));
    expect(screen.getByTestId("auth-tab-login").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByTestId("auth-tab-login").className).toContain("bg-brand-yellow");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
  });

  it("takes an optional student name, keeps it off the server and out of the address, and opens the lesson maker", async () => {
    watchAddresses();
    go("/auth?register=true&source=hero");
    const view = render(withQueries(h(AuthPage)));
    fireEvent.change(screen.getByLabelText("Your name (the teacher)"), { target: { value: "Sam Teacher" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "sam@example.com" } });
    fireEvent.change(screen.getByPlaceholderText("At least 8 characters"), { target: { value: "longenough" } });
    fireEvent.change(screen.getByTestId("register-student-name"), { target: { value: "Kenji" } });
    fireEvent.click(screen.getByRole("button", { name: /Start My 14-Day Free Trial/ }));

    await waitFor(() => expect(auth.register).toHaveBeenCalledOnce());
    expect(auth.register.mock.calls[0][0]).toEqual({ fullName: "Sam Teacher", email: "sam@example.com", password: "longenough", username: "" });
    expect(readSignupHandoff()?.student).toEqual({ name: "Kenji" });

    auth.user = { id: 5, isAdmin: false };
    view.rerender(withQueries(h(AuthPage)));
    await waitFor(() => expect(window.location.pathname).toBe("/generate"));
    for (const address of addresses) expect(address).not.toContain("Kenji");
  });

  it("names the library lesson chosen before sign-up and lands the teacher back on it", async () => {
    watchAddresses();
    saveSignupHandoff({ lesson: LESSON });
    go(TEACH_SIGNUP_PATH);
    const view = render(withQueries(h(AuthPage)));
    expect(screen.getByTestId("register-title").textContent).toBe("Teach “Robots at Work” to your student");
    expect(screen.queryByTestId("register-student-name")).toBeNull();

    auth.user = { id: 5, isAdmin: false };
    view.rerender(withQueries(h(AuthPage)));
    await waitFor(() => expect(here()).toBe(`${LESSON.path}?teach=1`));
    // The lesson travelled in sessionStorage: the sign-up address never named it.
    expect(addresses.filter((a) => a.startsWith("/auth")).every((a) => !a.includes("robots-at-work"))).toBe(true);
    // Used up: a later visit to the sign-up page doesn't name this lesson again.
    expect(window.sessionStorage.getItem(SIGNUP_HANDOFF_KEY)).toBeNull();
  });

  it("keeps a student's name after sign-up until the lesson maker has read it", async () => {
    saveSignupHandoff({ student: { name: "Kenji" }, level: "B2" });
    go("/auth?register=true");
    const view = render(withQueries(h(AuthPage)));
    auth.user = { id: 5, isAdmin: false };
    view.rerender(withQueries(h(AuthPage)));
    await waitFor(() => expect(window.location.pathname).toBe("/generate"));
    expect(readSignupHandoff()?.student).toEqual({ name: "Kenji" });
  });
});

describe("back on the library lesson after sign-up", () => {
  it("clears the hand-off when the picker opens by itself", async () => {
    saveSignupHandoff({ lesson: LESSON });
    render(withQueries(h(TeachFreeLesson, { lessonId: 900, lessonPath: LESSON.path, title: LESSON.title, level: "B1", signedIn: true, autoOpen: true })));
    await waitFor(() => expect(window.sessionStorage.getItem(SIGNUP_HANDOFF_KEY)).toBeNull());
  });

  it("leaves it alone when the picker wasn't opened from sign-up", () => {
    saveSignupHandoff({ lesson: LESSON });
    render(withQueries(h(TeachFreeLesson, { lessonId: 900, lessonPath: LESSON.path, title: LESSON.title, level: "B1", signedIn: true, autoOpen: false })));
    expect(readSignupHandoff()?.lesson).toEqual(LESSON);
  });
});

describe("library lesson", () => {
  it("has one main action that saves the lesson for sign-up instead of putting it in the address", () => {
    render(withQueries(h(TeachFreeLesson, { lessonId: 900, lessonPath: LESSON.path, title: LESSON.title, level: "B1", signedIn: false })));
    const link = screen.getByRole("link", { name: /Teach “Robots at Work” to your student/ });
    expect(link.textContent).toContain("Their next lesson builds on it");
    expect(link.getAttribute("href")).toBe(TEACH_SIGNUP_PATH);
    expect(link.getAttribute("href")).not.toContain("robots-at-work");
    link.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(link);
    expect(JSON.parse(window.sessionStorage.getItem(SIGNUP_HANDOFF_KEY)!).lesson).toEqual(LESSON);
  });
});

describe("lesson maker", () => {
  it("opens on a new student with the name from sign-up filled in, even when the teacher has students", () => {
    render(withQueries(h(LessonForm as any, {
      students: [{ id: 1, name: "Ana", cefrLevel: "B1" }],
      onSubmit: vi.fn(), initialNewStudentName: "Maria", initialTopic: "Football", initialCefrLevel: "C1",
    })));
    expect((screen.getByLabelText("Student’s first name") as HTMLInputElement).value).toBe("Maria");
    expect((screen.getByLabelText("What will you talk about?") as HTMLInputElement).value).toBe("Football");
  });
});
