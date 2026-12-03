/**
 * Opening the presenter (/teach/:id) with ?length=30|45|60 pre-selects that
 * class length route, overriding a saved route of a different length.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, screen, waitFor } from "@testing-library/react";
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

function renderTeach(path: string) {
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
  const { hook, searchHook } = memoryLocation({ path });
  return render(
    h(
      QueryClientProvider,
      { client },
      h(Router, { hook, searchHook }, h(Route, { path: "/teach/:id", component: TeachPage })),
    ),
  );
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

  it("defaults to the 30-minute route when no length is in the URL", async () => {
    renderTeach("/teach/300");
    const btn30 = await screen.findByRole("button", { name: "30 min" });
    await waitFor(() => expect(btn30.getAttribute("aria-pressed")).toBe("true"));
    expect(screen.getByText("Route: 30 of 30 min")).toBeTruthy();
  });
});
