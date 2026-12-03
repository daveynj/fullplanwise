import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const routeMocks = vi.hoisted(() => ({
  matches: {} as Record<string, Record<string, string>>,
}));

vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: any) => createElement("a", { href, ...props }, children),
  useRoute: (pattern: string) => (pattern in routeMocks.matches ? [true, routeMocks.matches[pattern]] : [false, undefined]),
}));
vi.mock("@/components/SEOHead", () => ({ SEOHead: () => null }));
vi.mock("@/components/layout/blog-header", () => ({ BlogHeader: () => null }));
import PublicLessonsIndexPage from "./public-lessons-index-page";
import { capturePrerenderHubIntro, resetPrerenderHubIntro } from "@/lib/prerender-hub-intro";

const lessons = [
  { id: 1, title: "Planning a trip with artificial intelligence", cefrLevel: "B1", publicCategory: "general-english", tags: ["travel", "artificial-intelligence"] },
  { id: 2, title: "Technology at work", cefrLevel: "B2", publicCategory: "business-english", tags: ["technology", "work"] },
  { id: 3, title: "A weekend in the city", cefrLevel: "A2", publicCategory: "general-english", tags: null },
];

function show() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return { ...render(createElement(QueryClientProvider, { client }, createElement(PublicLessonsIndexPage))), client };
}

beforeEach(() => {
  routeMocks.matches = {};
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ lessons }) }));
});
afterEach(() => { cleanup(); resetPrerenderHubIntro(); vi.unstubAllGlobals(); });

describe("public lesson topic tags", () => {
  it("updates topic counts and matches after reviewed corrections and clearing are refreshed", async () => {
    const { client } = show();
    await screen.findByRole("button", { name: "Travel (1)" });
    // The admin save invalidates this same query family, fetching fresh summaries.
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true, json: async () => ({ lessons: lessons.map((lesson) => lesson.id === 1 ? { ...lesson, tags: ["technology"] } : lesson) }),
    } as Response);
    await client.invalidateQueries({ queryKey: ["public-lesson-index"] });
    await screen.findByRole("button", { name: "Technology (2)" });
    expect(screen.queryByRole("button", { name: "Travel (1)" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Technology (2)" }));
    expect(screen.getByText(lessons[0].title)).toBeTruthy();
    expect(screen.getByText(lessons[1].title)).toBeTruthy();

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true, json: async () => ({ lessons: lessons.map((lesson) => lesson.id === 1 ? { ...lesson, tags: [] } : lesson) }),
    } as Response);
    await client.invalidateQueries({ queryKey: ["public-lesson-index"] });
    await screen.findByRole("button", { name: "Technology (1)" });
    expect(screen.queryByText(lessons[0].title)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "All tags" }));
    // Unfiltered, the newest lessons show in "Start here" and in the full list.
    expect(screen.getAllByText(lessons[0].title).length).toBeGreaterThan(0);
    expect(screen.getAllByText(lessons[2].title).length).toBeGreaterThan(0);
  });

  it("shows curated tags, counts them, and combines selected topic tag with search labels", async () => {
    show();
    await screen.findAllByText("Planning a trip with artificial intelligence");
    expect(screen.getAllByText("Travel").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Technology (1)" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Artificial intelligence (1)" }));
    expect(screen.getByText("Planning a trip with artificial intelligence")).toBeTruthy();
    expect(screen.queryByText("Technology at work")).toBeNull();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search free ESL lessons" }), { target: { value: "travel" } });
    expect(screen.getByText("Planning a trip with artificial intelligence")).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search free ESL lessons" }), { target: { value: "work" } });
    expect(screen.getByText(/No public lessons match/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "All tags" }).getAttribute("aria-pressed")).toBe("true"));
    expect(screen.getAllByText("Technology at work").length).toBeGreaterThan(0);
  });

  it("opens a quick preview with the target words and a link to the lesson", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => String(url).includes("/api/public-lesson-preview/2")
      ? { ok: true, json: async () => ({ words: [{ term: "deadline", partOfSpeech: "noun", definition: "the time by which work must be finished" }], readingTitle: "A new tool", readingIntro: "", discussionQuestion: "Which tool do you use most at work?", minutes: 45 }) }
      : { ok: true, json: async () => ({ lessons }) }));
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Business English (1)" }));
    const toggle = screen.getByRole("button", { name: "Quick preview" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle);
    expect(await screen.findByText("deadline")).toBeTruthy();
    expect(screen.getByText("Which tool do you use most at work?")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hide preview" }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: /Try this lesson/ })).toBeTruthy();
  });

  it("offers start-here paths with true counts and hides them once a filter is on", async () => {
    show();
    const path = await screen.findByRole("link", { name: /Work & meetings.*1 lesson/ });
    expect(path.getAttribute("href")).toBe("/esl-lessons/topics/work");
    fireEvent.click(screen.getByRole("button", { name: "Technology (1)" }));
    expect(screen.queryByText("New here? Start with one of these")).toBeNull();
  });

  it("shows request failures with a retry action", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503, statusText: "Unavailable" }));
    show();
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });

  it("keeps the teaching guide, licence, AI prompt and FAQ only on /esl-lessons, not on sub-hubs", async () => {
    const main = show();
    await screen.findAllByText("Planning a trip with artificial intelligence");
    expect(main.container.querySelector("#how-to-teach-free-lessons")).not.toBeNull();
    expect(main.container.querySelector("#free-to-use")).not.toBeNull();
    expect(main.container.querySelector("#self-study-with-ai")).not.toBeNull();
    expect(main.container.querySelector("#free-library-faq")).not.toBeNull();
    cleanup();

    for (const matches of [
      { "/esl-lessons/:level": { level: "b1" } },
      { "/esl-lessons/topics/:tag": { tag: "travel" } },
      { "/esl-lessons/:level/topics/:tag": { level: "b1", tag: "travel" } },
    ] as Record<string, Record<string, string>>[]) {
      routeMocks.matches = matches;
      const hub = show();
      await screen.findAllByText("Planning a trip with artificial intelligence");
      expect(hub.container.querySelector("#how-to-teach-free-lessons")).toBeNull();
      expect(hub.container.querySelector("#free-to-use")).toBeNull();
      expect(hub.container.querySelector("#self-study-with-ai")).toBeNull();
      expect(hub.container.querySelector("#free-library-faq")).toBeNull();
      expect(hub.container.querySelector('a[href="/esl-lessons#how-to-teach-free-lessons"]')).not.toBeNull();
      cleanup();
    }
  });

  it("renders all 17 theme links after hydration without a 'Show all' button", async () => {
    const { PUBLIC_LESSON_TAGS } = await import("@shared/public-lesson-tags");
    const allTags = Object.keys(PUBLIC_LESSON_TAGS);
    expect(allTags).toHaveLength(17);
    const allThemeLessons = allTags.map((tag, i) => ({
      id: 100 + i,
      title: `Lesson for ${tag}`,
      cefrLevel: "B1",
      publicCategory: "general-english",
      tags: [tag],
    }));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ lessons: allThemeLessons }) }));

    const view = show();
    await screen.findByText("Browse by Theme");
    for (const tag of allTags) {
      expect(view.container.querySelector(`a[href="/esl-lessons/topics/${tag}"]`), tag).not.toBeNull();
    }
    expect(screen.queryByRole("button", { name: /Show all/i })).toBeNull();
  });

  it("renders real level-by-theme links on hydrated level, theme and level-by-theme hubs", async () => {
    const richLibrary = [
      { id: 1, title: "Office Talk", cefrLevel: "B1", publicCategory: "business-english", tags: ["work"] },
      { id: 2, title: "Job Interviews", cefrLevel: "B1", publicCategory: "business-english", tags: ["work"] },
      { id: 3, title: "Team Meetings", cefrLevel: "B1", publicCategory: "business-english", tags: ["work"] },
      { id: 4, title: "City Break", cefrLevel: "B1", publicCategory: "general-english", tags: ["travel"] },
      { id: 5, title: "Negotiations", cefrLevel: "B2", publicCategory: "business-english", tags: ["work"] },
      { id: 6, title: "Presentations", cefrLevel: "B2", publicCategory: "business-english", tags: ["work"] },
      { id: 7, title: "Feedback", cefrLevel: "B2", publicCategory: "business-english", tags: ["work"] },
    ];
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      const parsed = new URL(String(url), "https://planwiseesl.com");
      const lv = parsed.searchParams.get("level");
      const subset = lv ? richLibrary.filter((l) => l.cefrLevel === lv) : richLibrary;
      return { ok: true, json: async () => ({ lessons: subset }) };
    }));

    // Level hub (/esl-lessons/b1) links B1+work (3 lessons) to /esl-lessons/b1/topics/work and B1+travel (1 lesson) to /esl-lessons/topics/travel.
    routeMocks.matches = { "/esl-lessons/:level": { level: "b1" } };
    const levelView = show();
    await screen.findByText("Browse B1 Lessons by Theme");
    expect(levelView.container.querySelector('a[href="/esl-lessons/b1/topics/work"]')).not.toBeNull();
    expect(levelView.container.querySelector('a[href="/esl-lessons/topics/travel"]')).not.toBeNull();
    cleanup();

    // Theme hub (/esl-lessons/topics/work) links directly to both B1 and B2 level-by-theme pages.
    routeMocks.matches = { "/esl-lessons/topics/:tag": { tag: "work" } };
    const topicView = show();
    await screen.findByText("Office Talk");
    expect(topicView.container.querySelector('a[href="/esl-lessons/b1/topics/work"]')).not.toBeNull();
    expect(topicView.container.querySelector('a[href="/esl-lessons/b2/topics/work"]')).not.toBeNull();
    cleanup();

    // Level-by-theme hub (/esl-lessons/b1/topics/work) links to B2 work, all-levels work, and other B1 themes.
    routeMocks.matches = { "/esl-lessons/:level/topics/:tag": { level: "b1", tag: "work" } };
    const levelTopicView = show();
    await screen.findByText("Other B1 themes");
    expect(levelTopicView.container.querySelector('a[href="/esl-lessons/b2/topics/work"]')).not.toBeNull();
    expect(levelTopicView.container.querySelector('a[href="/esl-lessons/topics/work"]')).not.toBeNull();
    expect(levelTopicView.container.querySelector('a[href="/esl-lessons/topics/travel"]')).not.toBeNull();
  });

  it("renders the server-prerendered hub intro on first paint while lessons are loading, only for the matching path", () => {
    const serverIntro = "12 free B1 (Intermediate) ESL lessons ready to teach today, with no login required.";
    window.history.replaceState({}, "", "/esl-lessons/b1");
    const prerender = document.createElement("div");
    prerender.id = "lesson-prerender";
    const p = document.createElement("p");
    p.setAttribute("data-hub-intro", serverIntro);
    prerender.appendChild(p);
    document.body.appendChild(prerender);
    capturePrerenderHubIntro();
    prerender.remove();

    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));

    // Matching path uses the captured server intro immediately instead of flashing the 0-count fallback.
    routeMocks.matches = { "/esl-lessons/:level": { level: "b1" } };
    const b1View = show();
    expect(b1View.container.textContent).toContain(serverIntro);
    cleanup();

    // A different hub path must not reuse the B1 intro.
    routeMocks.matches = { "/esl-lessons/:level": { level: "b2" } };
    const b2View = show();
    expect(b2View.container.textContent).not.toContain(serverIntro);
    expect(b2View.container.textContent).toContain("B2");
  });
});

