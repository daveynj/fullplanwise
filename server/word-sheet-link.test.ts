import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { freeLessonUseRights } from "@shared/site-facts";
import {
  wordSheetLinkText, wordSheetSentence, wordSheetHtmlSentence, wordSheetSummaryClause, wordSheetWordCount,
} from "@shared/word-sheet";

const getLesson = vi.fn();
vi.mock("./storage", () => ({
  storage: {
    getLesson: (...args: unknown[]) => getLesson(...args),
    getLessonByPublicSlug: vi.fn(),
    getPublicLessonSummaries: vi.fn().mockResolvedValue([]),
  },
}));

import { injectLessonPrerender } from "./lesson-prerender";
import { applyWordSheetHeaders } from "./word-sheet-headers";
import { PDFGeneratorService } from "./services/pdf-generator.service";

const word = (term: string) => ({ term, partOfSpeech: "noun", definition: `Meaning of ${term}.`, example: `A ${term} example.` });

const lesson = {
  id: 42,
  title: "Travel Plans",
  topic: "PRIVATE student request",
  notes: "PRIVATE teacher note",
  cefrLevel: "B1",
  category: "general",
  publicCategory: "general-english",
  isPublic: true,
  isShared: false,
  createdAt: new Date("2025-03-01T10:00:00Z"),
  content: {
    sections: [
      { type: "reading", title: "Reading", paragraphs: ["Maria booked a flight to Lisbon."] },
      { type: "vocabulary", title: "Key Vocabulary", words: [word("itinerary"), word("passport"), word("luggage")] },
    ],
  },
};

const template = readFileSync("client/index.html", "utf8");
const render = async (l: unknown) => {
  getLesson.mockResolvedValue(l);
  return (await injectLessonPrerender(template, "/lessons/42"))!;
};

beforeEach(() => getLesson.mockReset());

describe("word sheet link in the server HTML of a public lesson", () => {
  it("links the PDF and the HTML version with the real id, and describes the sheet", async () => {
    const html = await render(lesson);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const block = doc.querySelector(".lp-word-sheet")!;
    expect(block).toBeTruthy();
    expect(block.textContent).toContain(wordSheetLinkText);
    expect(wordSheetLinkText).toBe("Download the printable word sheet (PDF or HTML)");
    const hrefs = [...block.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(["/api/lessons/42/pdf", "/api/lessons/42/pdf?format=html"]);
    expect(block.textContent).toContain(wordSheetSentence(3));
    expect(block.textContent).toContain("the 3 target words");
    expect(block.textContent).toContain(wordSheetHtmlSentence);
    expect(block.textContent).toMatch(/free, needs no login and prints on A4/);
    expect(block.textContent).toMatch(/editable and works offline/);
  });

  it("computes the word count from the lesson", async () => {
    const five = { ...lesson, content: { sections: [{ type: "vocabulary", words: ["a", "b", "c", "d", "e"].map(word) }] } };
    expect(wordSheetWordCount(five.content)).toBe(5);
    expect(await render(five)).toContain("the 5 target words");
  });

  it("states the same summary clause in the lesson summary sentence", async () => {
    const html = await render(lesson);
    expect(wordSheetSummaryClause).toBe("a printable PDF word sheet is included");
    expect(html).toContain(`Free to open and teach with no login, and ${wordSheetSummaryClause}.`);
    expect(html).not.toContain("it prints as a PDF");
  });

  it("is not rendered for link-shared lessons or lessons without vocabulary", async () => {
    expect(await render({ ...lesson, isPublic: false, isShared: true })).not.toContain("lp-word-sheet");
    expect(await render({ ...lesson, content: { sections: [{ type: "reading", paragraphs: ["Text."] }] } })).not.toContain("lp-word-sheet");
  });

  it("never exposes the topic or teacher notes, and uses no banned words", async () => {
    const html = await render(lesson);
    const block = new DOMParser().parseFromString(html, "text/html").querySelector(".lp-word-sheet")!.textContent!;
    expect(html).not.toContain("PRIVATE");
    expect(block).not.toMatch(/automatically|forever|lesson planner/i);
  });
});

describe("word sheet download headers", () => {
  const headers = (l: unknown) => {
    const set: Record<string, string> = {};
    applyWordSheetHeaders({ setHeader: (k, v) => { set[k] = v; } }, l as never);
    return set;
  };

  it("marks a public lesson's download noindex and canonical to the lesson page", () => {
    expect(headers(lesson)).toEqual({
      "X-Robots-Tag": "noindex",
      Link: '<https://planwiseesl.com/lessons/42>; rel="canonical"',
    });
  });

  it("uses the lesson's readable public address when it has one", () => {
    const h = headers({ ...lesson, publicSlug: "travel-plans", publicLevel: "b1" });
    expect(h.Link).toBe('<https://planwiseesl.com/esl-lessons/b1/travel-plans>; rel="canonical"');
  });

  it("is noindex only, with no canonical link, for a link-shared lesson", () => {
    expect(headers({ ...lesson, isPublic: false, isShared: true })).toEqual({ "X-Robots-Tag": "noindex" });
  });

  it("is applied to both the PDF and the HTML response in the route", () => {
    const routes = readFileSync("server/routes.ts", "utf8");
    const start = routes.indexOf('app.get("/api/lessons/:id/pdf"');
    const route = routes.slice(start, routes.indexOf("// Assign a lesson to a student", start));
    expect(route.match(/applyWordSheetHeaders\(res, lesson\)/g)).toHaveLength(2);
    expect(route).toContain("useRights: freeLessonUseRights");
  });
});

describe("word sheet HTML version", () => {
  const data = { title: "Travel Plans", level: "B1", sections: [{ type: "vocabulary", words: [word("itinerary")] }] };

  it("carries the use-rights line and a PlanWise credit for public lessons", async () => {
    const html = await new PDFGeneratorService().generateVocabularyReviewHTML(data as never, { printButton: true, useRights: freeLessonUseRights });
    expect(html).toContain("Free to screen-share, print and teach with your paying one-to-one students");
    expect(html).toContain("Please don&#39;t resell or republish it.");
    expect(html).toContain("Made with PlanWise ESL");
  });

  it("leaves the line out when none is given", async () => {
    const html = await new PDFGeneratorService().generateVocabularyReviewHTML(data as never, { printButton: true });
    expect(html).not.toContain("use-rights");
    expect(html).toContain("Made with PlanWise ESL");
  });
});
