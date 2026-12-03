/**
 * Opening the presenter (/teach/:id) with ?length=30|45|60 pre-selects that
 * class length route, overriding a saved route of a different length.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, screen, waitFor, fireEvent } from "@testing-library/react";
import { createElement as h } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Router, Route } from "wouter";
import { memoryLocation } from "wouter/memory-location";

vi.mock("@/lib/queryClient", () => ({ apiRequest: vi.fn(), queryClient: { invalidateQueries: vi.fn() } }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import TeachPage from "@/pages/teach-page";

const fullLesson = {
  id: 300,
  title: "A first week at work",
  cefrLevel: "B1",
  studentId: null,
  grammarSpotlight: null,
  content: {
    sections: [
      { type: "warmup" },
      { type: "reading" },
      { type: "vocabulary" },
      { type: "comprehension" },
      { type: "expressions" },
      { type: "sentenceFrames" },
      { type: "cloze" },
      { type: "sentenceUnscramble" },
      { type: "discussion" },
      { type: "quiz" },
    ],
  },
};

function renderTeach(pathOrLocation: string | ReturnType<typeof memoryLocation>) {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        queryFn: async ({ queryKey }) => {
          const key = String(queryKey[0]);
          if (key === "/api/lessons/300") return fullLesson;
          if (key === "/api/class/300/stage") return { stage: null };
          return null;
        },
      },
    },
  });
  const loc = typeof pathOrLocation === "string" ? memoryLocation({ path: pathOrLocation }) : pathOrLocation;
  const view = render(
    h(
      QueryClientProvider,
      { client },
      h(Router, { hook: loc.hook, searchHook: loc.searchHook }, h(Route, { path: "/teach/:id", component: TeachPage })),
    ),
  );
  return { ...view, loc };
}

beforeEach(() => {
  localStorage.clear();
});
afterEach(cleanup);

describe("presenter route from URL length", () => {
  it("opens on the 45-minute route when ?length=45 is in the URL", async () => {
    renderTeach("/teach/300?length=45");
    const btn45 = await screen.findByRole("button", { name: "45 min" });
    await waitFor(() => expect(btn45.getAttribute("aria-pressed")).toBe("true"));
    expect(screen.getByText("Route: 45 of 45 min")).toBeTruthy();
  });

  it("opens on the 60-minute route even if a 30-minute route was saved earlier", async () => {
    localStorage.setItem("pw-class-route-300", JSON.stringify({ length: 30, route: ["overview", "warmup", "discussion"] }));
    renderTeach("/teach/300?length=60");
    const btn60 = await screen.findByRole("button", { name: "60 min" });
    await waitFor(() => expect(btn60.getAttribute("aria-pressed")).toBe("true"));
    expect(screen.getByText("Route: 60 of 60 min")).toBeTruthy();
  });

  it("keeps the newly chosen length and stages after a mid-class refresh", async () => {
    const loc = memoryLocation({ path: "/teach/300?length=45" });
    renderTeach(loc);

    const btn45 = await screen.findByRole("button", { name: "45 min" });
    await waitFor(() => expect(btn45.getAttribute("aria-pressed")).toBe("true"));

    // Switch to 60 min inside the presenter and toggle Quiz off.
    fireEvent.click(screen.getByRole("button", { name: "60 min" }));
    const btn60 = screen.getByRole("button", { name: "60 min" });
    await waitFor(() => expect(btn60.getAttribute("aria-pressed")).toBe("true"));
    const quizCheckbox = screen.getByLabelText(/Quiz/i) as HTMLInputElement;
    expect(quizCheckbox.checked).toBe(true);
    fireEvent.click(quizCheckbox);
    expect(quizCheckbox.checked).toBe(false);

    // Simulate a page refresh at the current URL.
    cleanup();
    renderTeach(loc);

    const refreshedBtn60 = await screen.findByRole("button", { name: "60 min" });
    await waitFor(() => expect(refreshedBtn60.getAttribute("aria-pressed")).toBe("true"));
    expect((screen.getByLabelText(/Quiz/i) as HTMLInputElement).checked).toBe(false);
    expect(screen.getByText("Route: 58 of 60 min")).toBeTruthy();
  });

  it("defaults to the 30-minute route when no length is in the URL", async () => {
    renderTeach("/teach/300");
    const btn30 = await screen.findByRole("button", { name: "30 min" });
    await waitFor(() => expect(btn30.getAttribute("aria-pressed")).toBe("true"));
    expect(screen.getByText("Route: 30 of 30 min")).toBeTruthy();
  });
});
