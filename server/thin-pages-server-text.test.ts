import { describe, it, expect, vi, beforeEach } from "vitest";
import { PUBLIC_LESSON_TAGS } from "@shared/public-lesson-tags";

const getPublicLessonSummaries = vi.fn();
const getPublicLessonContentsByIds = vi.fn();
const getPublicLessonsWithContent = vi.fn();

vi.mock("./storage", () => ({
  storage: {
    getPublicLessonSummaries: (...args: unknown[]) => getPublicLessonSummaries(...args),
    getPublicLessonContentsByIds: (...args: unknown[]) => getPublicLessonContentsByIds(...args),
    getPublicLessonsWithContent: (...args: unknown[]) => getPublicLessonsWithContent(...args),
  },
}));

import { injectLessonPrerender, lessonSnippet, clearLessonSnippetCache } from "./lesson-prerender";
import { getConversationQuestionsPage, clearConversationQuestionsCache } from "./conversation-questions";

const TEMPLATE = `<!DOCTYPE html><html><head><title>Site</title></head><body><div id="root"></div></body></html>`;

/** Words a crawler reads without running JavaScript: the body, minus scripts, styles and tags. */
function wordCount(html: string): number {
  const body = html.slice(html.indexOf("<body"));
  const text = body
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ");
  return text.split(/\s+/).filter(Boolean).length;
}

const SECRET_TOPIC = "SECRET-TOPIC-Maria-is-a-shy-nurse";
const SECRET_NOTES = "SECRET-NOTES-ask-about-her-sister";

const readings: Record<string, string> = {
  work: "Priya started her new job at a busy logistics company on Monday morning. She was nervous, but her manager welcomed her warmly and introduced the whole team. By lunchtime she had already learned how the shift schedule worked.",
  money: "Tom opened his first savings account when he turned sixteen. The clerk explained how interest works and why small deposits matter over time. He left the bank feeling proud and a little more grown up.",
  travel: "The night train from Vienna to Venice left exactly on time. Leila shared a compartment with a retired teacher who told her about hidden cafes. By sunrise they were crossing the lagoon.",
};

function lesson(id: number, level: string, tags: string[], title: string, reading: string, words: string[], question: string) {
  return {
    id,
    title,
    cefrLevel: level,
    tags,
    publicCategory: "general-english",
    createdAt: new Date("2026-01-01"),
    publicSlug: `l-${id}`,
    publicLevel: level.toLowerCase(),
    isPublic: true,
    topic: SECRET_TOPIC,
    notes: SECRET_NOTES,
    content: {
      sections: [
        { type: "warmup", questions: ["What do you do on a normal day?", "Which words come to mind first?"] },
        { type: "reading", paragraphs: [reading, "A second paragraph that must not be used."] },
        { type: "vocabulary", words: words.map((w) => ({ term: w, definition: `meaning of ${w}` })) },
        { type: "discussion", questions: [question, "A later question."] },
        { type: "quiz", questions: [{ question: "Quiz?", answer: "SECRET-ANSWER" }] },
      ],
    },
  };
}

const library = [
  lesson(1, "B1", ["work"], "First Week at a New Job", readings.work, ["onboarding", "shift", "colleague", "probation", "deadline"], "How would you prepare for your first day at a new workplace?"),
  lesson(2, "B1", ["work"], "Asking for a Raise", readings.money, ["negotiate", "salary", "bonus", "justify", "promotion"], "When is it right to ask your employer for more money?"),
  lesson(3, "B1", ["work"], "Working From Home", readings.travel, ["remote", "routine", "distraction", "focus", "balance"], "Could you stay productive if you never visited an office again?"),
  lesson(4, "B1", ["travel"], "Booking a Train Journey", readings.travel, ["ticket", "platform", "delay", "carriage", "route"], "Do you prefer trains or planes for a long trip, and why?"),
  lesson(5, "B1", ["travel"], "A Night in a Hostel", readings.work, ["dormitory", "locker", "reception", "curfew", "neighbour"], "What would make you choose a hostel over a hotel?"),
  lesson(6, "B1", ["travel"], "Lost Luggage", readings.money, ["baggage", "claim", "compensation", "claim form", "carousel"], "Tell us about a time when a journey did not go to plan."),
];

beforeEach(() => {
  clearLessonSnippetCache();
  clearConversationQuestionsCache();
  getPublicLessonSummaries.mockReset();
  getPublicLessonContentsByIds.mockReset();
  getPublicLessonsWithContent.mockReset();
  getPublicLessonSummaries.mockResolvedValue(library.map(({ content, ...summary }) => summary));
  getPublicLessonContentsByIds.mockImplementation(async (ids: number[]) =>
    library.filter((l) => ids.includes(l.id)).map((l) => ({ id: l.id, content: l.content })),
  );
});

const sentences = (text: string) => (text.match(/[^.!?]+[.!?]/g) ?? []).map((s) => s.trim());

function introOf(html: string): string {
  const m = html.match(/data-hub-intro="([^"]*)"/);
  return m ? m[1] : "";
}

describe("level-by-theme pages have real, unique server text", () => {
  it("renders each lesson's own excerpt, with at least 450 words and no private fields", async () => {
    const html = (await injectLessonPrerender(TEMPLATE, "/esl-lessons/b1/topics/work"))!;
    expect(html).toContain("First Week at a New Job");
    expect(html).toContain("Priya started her new job at a busy logistics company on Monday morning.");
    expect(html).toContain("<strong>Key words:</strong> onboarding, shift, colleague, probation, deadline");
    expect(html).toContain("How would you prepare for your first day at a new workplace?");
    expect(html).toContain("Together these 3 lessons teach 15 target words");
    expect(wordCount(html)).toBeGreaterThanOrEqual(450);
    for (const secret of [SECRET_TOPIC, SECRET_NOTES, "SECRET-ANSWER", "A second paragraph", "A later question"]) {
      expect(html).not.toContain(secret);
    }
    // Only this page's lessons are read.
    expect(getPublicLessonContentsByIds).toHaveBeenCalledWith([1, 2, 3]);
  });

  it("two level-by-theme pages share no intro text longer than one sentence", async () => {
    const work = introOf((await injectLessonPrerender(TEMPLATE, "/esl-lessons/b1/topics/work"))!);
    const travel = introOf((await injectLessonPrerender(TEMPLATE, "/esl-lessons/b1/topics/travel"))!);
    expect(work.length).toBeGreaterThan(0);
    expect(travel.length).toBeGreaterThan(0);
    expect(work).not.toEqual(travel);
    const shared = sentences(work).filter((s) => sentences(travel).includes(s));
    expect(shared.length).toBeLessThanOrEqual(1);
  });

  it("still renders the page with titles when the excerpts cannot be loaded", async () => {
    getPublicLessonContentsByIds.mockRejectedValue(new Error("db down"));
    const html = (await injectLessonPrerender(TEMPLATE, "/esl-lessons/b1/topics/work"))!;
    expect(html).toContain("First Week at a New Job");
    expect(html).not.toContain("Key words:");
  });

  it("escapes markup in titles and lesson content", async () => {
    const xss = `<script>alert(1)</script> "><img src=x onerror=y>`;
    const evil = lesson(1, "B1", ["work"], xss, xss, [xss, "shift", "colleague", "probation", "deadline"], xss);
    evil.content.sections[2] = { type: "vocabulary", words: [{ term: xss, definition: xss }] } as any;
    const all = [evil, library[1], library[2]];
    getPublicLessonSummaries.mockResolvedValue(all.map(({ content, ...summary }) => summary));
    getPublicLessonContentsByIds.mockImplementation(async (ids: number[]) =>
      all.filter((l) => ids.includes(l.id)).map((l) => ({ id: l.id, content: l.content })),
    );
    const html = (await injectLessonPrerender(TEMPLATE, "/esl-lessons/b1/topics/work"))!;
    const body = html.slice(html.indexOf("<body"));
    expect(body).not.toContain("<script>alert");
    expect(body).not.toContain("<img src=x");
    expect(body).toContain("&lt;script&gt;");
  });

  it("builds an excerpt from public content only", () => {
    const snippet = lessonSnippet(library[0].content);
    expect(snippet.words).toEqual(["onboarding", "shift", "colleague", "probation", "deadline"]);
    expect(snippet.opening.endsWith(".")).toBe(true);
    expect(snippet.questions).toEqual(["What do you do on a normal day?", "How would you prepare for your first day at a new workplace?"]);
    expect(snippet.meanings[0]).toBe("onboarding: meaning of onboarding");
    expect(JSON.stringify(snippet)).not.toContain("SECRET");
  });
});

describe("/conversation-questions hub has real server text", () => {
  const tags = Object.keys(PUBLIC_LESSON_TAGS).slice(0, 12);
  const hubLessons = tags.flatMap((tag, t) =>
    [0, 1, 2].map((n) => ({
      id: 1000 + t * 10 + n,
      title: `${tag} lesson ${n}`,
      cefrLevel: ["A2", "B1", "C1"][n],
      tags: [tag],
      isPublic: true,
      publicSlug: `${tag}-${n}`,
      publicLevel: ["a2", "b1", "c1"][n].toLowerCase(),
      createdAt: new Date("2026-01-01"),
      topic: SECRET_TOPIC,
      notes: SECRET_NOTES,
      content: {
        sections: [
          { type: "warmup", questions: [`Warm-up about ${tag} number ${n}: what do you already know?`] },
          { type: "discussion", questions: [`Discussion on ${tag} number ${n}: why does it matter to people in your country today?`, `Another ${tag} question ${n}: how has it changed in your lifetime?`] },
          { type: "quiz", questions: [{ question: "Quiz?", answer: "SECRET-ANSWER" }] },
        ],
      },
    })),
  );

  it("shows sample questions and level links per topic, at least 450 words, nothing private", async () => {
    getPublicLessonsWithContent.mockResolvedValue(hubLessons);
    const html = (await getConversationQuestionsPage())!;
    const first = tags[0];
    expect(html).toContain(`href="/conversation-questions/${first}"`);
    expect(html).toContain(`href="/conversation-questions/${first}#a2"`);
    expect(html).toContain("A few to start with:");
    expect(html).toMatch(new RegExp(`Discussion on ${first} number \\d: why does it matter`));
    expect(wordCount(html)).toBeGreaterThanOrEqual(450);
    for (const secret of [SECRET_TOPIC, SECRET_NOTES, "SECRET-ANSWER"]) {
      expect(html).not.toContain(secret);
    }
  });
});
