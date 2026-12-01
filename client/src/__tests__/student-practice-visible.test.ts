/**
 * Students practising, and teachers seeing it:
 * - the student's page counts opens and finished flashcard sessions, with no
 *   student id, name, private code or word in the event;
 * - the teacher's one-line practice summary on the student card;
 * - the "send their page" step right after adding a student.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, screen, fireEvent, waitFor } from "@testing-library/react";
import { createElement as h, type ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Router, Route } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import StudentPageFlashcardsPage from "@/pages/student-page-flashcards";
import StudentPageHomePage from "@/pages/student-page-home";
import { practiceLine, firstName } from "@/components/student/student-practice-line";

const TOKEN = "k7Qm2xV9pLr4Tz8eR2t8Wq5n";
const ALLOWED_PARAMS = ["cards", "page_location", "page_path", "page_title", "page_referrer"];

function serve(routes: Record<string, unknown>) {
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === "POST") return new Response(JSON.stringify({ ok: true }), { status: 200 });
    const body = routes[url];
    return new Response(JSON.stringify(body ?? { message: "Not found" }), { status: body === undefined ? 404 : 200 });
  }));
}

function show(path: string, pattern: string, page: ComponentType) {
  const { hook } = memoryLocation({ path });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(h(QueryClientProvider, { client }, h(Router, { hook }, h(Route, { path: pattern, component: page }))));
}

let gtag: ReturnType<typeof vi.fn>;
const events = (name: string) =>
  gtag.mock.calls.filter(([command, event]) => command === "event" && event === name).map(([, , params]) => params as Record<string, unknown>);

/** Nothing in the event can point to the student. */
function expectAnonymous(params: Record<string, unknown>, ...secrets: string[]) {
  for (const key of Object.keys(params)) expect(ALLOWED_PARAMS).toContain(key);
  const text = JSON.stringify(params);
  for (const secret of [TOKEN, ...secrets]) expect(text).not.toContain(secret);
}

beforeEach(() => {
  gtag = vi.fn();
  (window as unknown as { gtag: unknown }).gtag = gtag;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  delete (window as unknown as { gtag?: unknown }).gtag;
});

describe("counting use of the student's page", () => {
  it("counts the page opening once, with no id, name or code", async () => {
    serve({
      [`/api/student-page/${TOKEN}`]: {
        student: { name: "Shingo", cefrLevel: "B2" },
        teacherName: "Dave",
        stats: { lessonsDone: 0, words: 0, expressions: 0 },
        practice: { due: 0, new: 0, again: 0 },
        comingUp: [],
        finished: [],
        nextLessonId: null,
        canMakeLessons: false,
        making: null,
      },
    });
    show(`/s/${TOKEN}`, "/s/:token", StudentPageHomePage);
    await screen.findByText(/Hi Shingo/);
    await waitFor(() => expect(events("student_page_opened")).toHaveLength(1));
    expectAnonymous(events("student_page_opened")[0], "Shingo", "Dave");
    expect(events("student_page_opened")[0]).toMatchObject({ page_path: "/s", page_title: "Student page" });
  });

  it("doesn't count a link that no longer works", async () => {
    serve({});
    show(`/s/${TOKEN}`, "/s/:token", StudentPageHomePage);
    await screen.findByRole("heading", { name: "This page isn't available" });
    expect(events("student_page_opened")).toHaveLength(0);
  });

  it("counts a finished flashcard session with only the number of cards", async () => {
    const card = (id: number, word: string) => ({
      id, word, meaning: `the meaning of ${word}`, kind: "word", example: `I like my **${word}**.`,
      partOfSpeech: "noun", lessonTitle: "Working from Home", imageUrl: null,
    });
    serve({ [`/api/student-page/${TOKEN}/flashcards`]: { due: 2, cards: [card(1, "commute"), card(2, "routine")] } });
    show(`/s/${TOKEN}/flashcards`, "/s/:token/flashcards", StudentPageFlashcardsPage);

    await screen.findByRole("heading", { name: "commute" });
    fireEvent.click(screen.getByRole("button", { name: "Show the meaning" }));
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(events("flashcards_session_done")).toHaveLength(0);
    fireEvent.click(await screen.findByRole("button", { name: "Show the meaning" }));
    fireEvent.click(screen.getByRole("button", { name: "Not yet" }));
    await screen.findByRole("heading", { name: "Nice work!" });

    await waitFor(() => expect(events("flashcards_session_done")).toHaveLength(1));
    const [params] = events("flashcards_session_done");
    expect(params.cards).toBe(2);
    expectAnonymous(params, "commute", "routine", "Working from Home");

    // "Practise that card again" is a new session of 1 card.
    fireEvent.click(screen.getByRole("button", { name: "Practise that card again" }));
    fireEvent.click(await screen.findByRole("button", { name: "Show the meaning" }));
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    await waitFor(() => expect(events("flashcards_session_done")).toHaveLength(2));
    expect(events("flashcards_session_done")[1].cards).toBe(1);
  });
});

describe("the teacher's practice line", () => {
  const maria = { id: 1, name: "Maria Lopez", pageEnabled: true, pageToken: "abc" };

  it("shows days practised, cards and the words still being learned", () => {
    expect(practiceLine(maria, {
      practiceDaysThisWeek: 3, reviewsThisWeek: 24, lastPractisedAt: "2026-11-30T10:00:00Z", stillLearning: ["mitigate", "bottleneck"],
    })).toEqual({ kind: "practised", text: "Practised on 3 days this week (24 cards) · still learning: mitigate, bottleneck" });
    expect(practiceLine(maria, { practiceDaysThisWeek: 1, reviewsThisWeek: 1, lastPractisedAt: "2026-11-30T10:00:00Z", stillLearning: [] }))
      .toEqual({ kind: "practised", text: "Practised on 1 day this week (1 card)" });
  });

  it("gives the last practice date when it was before this week", () => {
    expect(practiceLine(maria, { practiceDaysThisWeek: 0, reviewsThisWeek: 0, lastPractisedAt: "2026-11-10T10:00:00Z", stillLearning: ["deadline"] }))
      .toEqual({ kind: "practised", text: "Last practised 10 Nov · still learning: deadline" });
  });

  it("offers the page link when the page is on and there is no practice yet", () => {
    expect(practiceLine(maria, { lastPractisedAt: null })).toEqual({ kind: "none", text: "No practice yet." });
    expect(practiceLine(maria, undefined)).toEqual({ kind: "none", text: "No practice yet." });
  });

  it("shows nothing when the page is off", () => {
    expect(practiceLine({ ...maria, pageEnabled: false }, { practiceDaysThisWeek: 3, reviewsThisWeek: 9, lastPractisedAt: "2026-11-30T10:00:00Z" })).toBeNull();
    expect(practiceLine({ ...maria, pageToken: null }, undefined)).toBeNull();
  });

  it("uses first names only", () => {
    expect(firstName("  Maria Lopez ")).toBe("Maria");
    expect(firstName("Kenji")).toBe("Kenji");
  });
});
