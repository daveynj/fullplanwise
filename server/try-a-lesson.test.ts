// @vitest-environment node
//
// The "Try a lesson" door: the matcher only ever returns public library
// lessons, with the warm-up questions and exactly five key words, and the
// route is limited and validated. No database or AI is involved.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import type { Server } from "http";
vi.mock("./storage", () => ({ storage: { getPublicLessonsWithContent: vi.fn(async () => []) } }));

import { matchTryLessons, registerTryALessonRoutes, tokens, type TryLessonSource } from "./try-a-lesson";
import { RecentLimit } from "./password-reset-email";
import { tryALessonPage, tryDoorLessonHref } from "../shared/try-a-lesson-page";

let nextId = 1;
function lesson(over: Partial<TryLessonSource> & { words?: string[]; warmUp?: unknown[] } = {}): TryLessonSource {
  const id = over.id ?? nextId++;
  const { words, warmUp, ...rest } = over;
  const terms = words ?? ["alpha", "beta", "gamma", "delta", "omega", "extra"];
  return {
    id,
    title: "Plain lesson",
    cefrLevel: "B1",
    isPublic: true,
    publicSlug: `lesson-${id}`,
    publicLevel: "b1",
    tags: [],
    createdAt: new Date(2026, 0, id),
    // A private field that must never come back.
    topic: "PRIVATE REQUEST about my student",
    content: {
      sections: [
        { type: "warmup", questions: warmUp ?? ["Do you like it?", { question: "Why?" }] },
        { type: "vocabulary", words: terms.map((term) => ({ term })) },
      ],
    },
    ...rest,
  } as TryLessonSource;
}

describe("matchTryLessons", () => {
  it("never returns a lesson that is not public", () => {
    const lessons = [
      lesson({ id: 1, title: "Travel secrets", isPublic: false }),
      lesson({ id: 2, title: "Travel secrets", isPublic: null }),
      lesson({ id: 3, title: "Cooking basics" }),
    ];
    const out = matchTryLessons(lessons, "B1", "travel");
    expect(out.results.map((r) => r.id)).toEqual([3]);
    expect(out.matched).toBe("nearest");
  });

  it("returns the warm-up questions and exactly five key words, and nothing private", () => {
    const out = matchTryLessons([lesson({ id: 5, title: "Travel plans" })], "B1", "travel");
    const [r] = out.results;
    expect(r.keyWords).toEqual(["alpha", "beta", "gamma", "delta", "omega"]);
    expect(r.warmUp).toEqual(["Do you like it?", "Why?"]);
    expect(r.path).toBe("/esl-lessons/b1/lesson-5");
    expect(JSON.stringify(out)).not.toContain("PRIVATE");
    expect(Object.keys(r).sort()).toEqual(["exactLevel", "id", "keyWords", "level", "path", "title", "warmUp"]);
  });

  it("leaves out lessons that have no warm-up or fewer than five key words", () => {
    const lessons = [lesson({ id: 1, words: ["aaa", "bbb"] }), lesson({ id: 2, warmUp: [] }), lesson({ id: 3 })];
    expect(matchTryLessons(lessons, "B1", "").results.map((r) => r.id)).toEqual([3]);
  });

  it("prefers the exact level, then falls back to the nearest level", () => {
    const lessons = [
      lesson({ id: 1, title: "Travel at A2", cefrLevel: "A2" }),
      lesson({ id: 2, title: "Travel at C2", cefrLevel: "C2" }),
      lesson({ id: 3, title: "Travel at B2", cefrLevel: "B2" }),
    ];
    const exact = matchTryLessons(lessons, "C2", "travel").results[0];
    expect(exact.id).toBe(2);
    expect(exact.exactLevel).toBe(true);
    // B2 and C2 are both one step from C1 and score the same: the newer lesson wins.
    const near = matchTryLessons(lessons, "C1", "travel").results[0];
    expect(near.id).toBe(3);
    expect(near.exactLevel).toBe(false);
  });

  it("scores the title above key words and warm-up text", () => {
    const lessons = [
      lesson({ id: 1, title: "Something else", warmUp: ["Do you enjoy cooking?"] }),
      lesson({ id: 2, title: "Cooking together" }),
    ];
    expect(matchTryLessons(lessons, "B1", "cooking").results[0].id).toBe(2);
  });

  it("matches the curated theme of a lesson", () => {
    const lessons = [lesson({ id: 1, title: "Untitled one", tags: ["travel"] }), lesson({ id: 2, title: "Untitled two" })];
    expect(matchTryLessons(lessons, "B1", "travel").results.map((r) => r.id)).toEqual([1]);
  });

  it("shows the three nearest lessons for the level when no topic fits", () => {
    const lessons = [
      lesson({ id: 1, cefrLevel: "A1" }),
      lesson({ id: 2, cefrLevel: "B1" }),
      lesson({ id: 3, cefrLevel: "B1" }),
      lesson({ id: 4, cefrLevel: "B2" }),
      lesson({ id: 5, cefrLevel: "B1" }),
    ];
    const out = matchTryLessons(lessons, "B1", "volcanoes");
    expect(out.matched).toBe("nearest");
    expect(out.results).toHaveLength(3);
    expect(out.results.every((r) => r.level === "B1" && r.exactLevel)).toBe(true);
    expect(matchTryLessons(lessons, "B1", "   ").results).toHaveLength(3);
  });

  it("returns nothing when the library has no usable lesson", () => {
    expect(matchTryLessons([], "B1", "travel").results).toEqual([]);
  });

  it("splits a topic into plain word stems", () => {
    expect(tokens("The Travelling lessons, hotels & parties!")).toEqual(["travelling", "hotel", "party"]);
  });
});

describe("the Try a lesson page", () => {
  it("tags the link to a lesson for analytics", () => {
    expect(tryDoorLessonHref("/esl-lessons/b1/x")).toBe("/esl-lessons/b1/x?utm_source=tryDoor");
  });
  it("names itself for online tutors and keeps a short description", () => {
    expect(tryALessonPage.h1).toBe("For online tutors: try a lesson in one minute");
    expect(tryALessonPage.description.length).toBeLessThanOrEqual(160);
  });
});

describe("GET /api/try-a-lesson", () => {
  let server: Server;
  let baseUrl: string;
  const load = vi.fn(async () => [lesson({ id: 9, title: "Travel talk" })]);

  beforeAll(async () => {
    const express = (await import("express")).default;
    const app = express();
    registerTryALessonRoutes(app, { load, limiter: new RecentLimit(4, 60_000) });
    server = await new Promise<Server>((resolve) => {
      const s = app.listen(0, "127.0.0.1", () => resolve(s));
    });
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("no port");
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  });

  it("validates the level and topic, then answers, then limits repeat searches", async () => {
    expect((await fetch(`${baseUrl}/api/try-a-lesson?level=Z9&topic=travel`)).status).toBe(400); // 1
    expect((await fetch(`${baseUrl}/api/try-a-lesson?level=B1&topic=${"x".repeat(200)}`)).status).toBe(400); // 2
    const ok = await fetch(`${baseUrl}/api/try-a-lesson?level=b1&topic=travel`); // 3
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");
    const body = await ok.json();
    expect(body.matched).toBe("topic");
    expect(body.results[0].keyWords).toHaveLength(5);
    expect((await fetch(`${baseUrl}/api/try-a-lesson?level=B1`)).status).toBe(200); // 4
    expect((await fetch(`${baseUrl}/api/try-a-lesson?level=B1&topic=travel`)).status).toBe(429); // 5
  });
});
