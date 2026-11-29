import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  CROSS_DOMAIN_CANONICALS,
  crossDomainCanonicalFor,
  isSelfCanonicalLesson,
} from "@shared/cross-domain-canonical";
import { lessonPublicMetadata } from "@shared/lesson-public-metadata";

const getLesson = vi.fn();
const getLessonByPublicSlug = vi.fn();
const getPublicLessonSummaries = vi.fn();

vi.mock("./storage", () => ({
  storage: {
    getLesson: (...args: unknown[]) => getLesson(...args),
    getLessonByPublicSlug: (...args: unknown[]) => getLessonByPublicSlug(...args),
    getPublicLessonSummaries: (...args: unknown[]) => getPublicLessonSummaries(...args),
  },
}));

import { injectLessonPrerender, buildLessonQuestionsHtml } from "./lesson-prerender";

const TEMPLATE = `<!DOCTYPE html><html><head>
<title>PLAN WISE ESL</title>
<link rel="canonical" href="https://planwiseesl.com/" />
<meta property="og:url" content="https://planwiseesl.com" />
<meta name="twitter:url" content="https://planwiseesl.com" />
</head><body><div id="root"></div></body></html>`;

// Dave's decision, 29 Nov 2026: these 13 lessons' originals are on speakwithdave.com.
const EXPECTED: Record<number, string> = {
  1935: "business-small-talk-in-english",
  1900: "explaining-a-technical-problem-in-english",
  1899: "handling-price-objections-in-english",
  1932: "how-to-disagree-diplomatically",
  1902: "keep-a-conversation-going-in-english",
  1897: "patient-handover-english",
  1898: "presenting-monthly-results-in-english",
  1934: "pros-and-cons-of-international-aid",
  1936: "stop-translating-in-your-head",
  1901: "understanding-contracts-in-plain-english",
  1921: "vocabulary-to-talk-about-films",
  1920: "words-to-describe-a-leader",
  1933: "words-to-describe-inequality",
};

const lessonWith = (id: number, slug: string) => ({
  id,
  title: "Talking Money: Presenting Monthly Results",
  cefrLevel: "B2",
  category: "finance",
  publicCategory: "business-english",
  isPublic: true,
  isShared: false,
  publicSlug: slug,
  publicLevel: "b2",
  createdAt: new Date("2026-11-14T10:00:00Z"),
  content: {
    sections: [
      { type: "warmup", title: "Warm-up", questions: ["How do you report numbers at work?"] },
      { type: "reading", title: "Reading", paragraphs: ["Revenue rose by four per cent this month."] },
      { type: "discussion", questions: [{ question: "How do you explain a bad month?" }] },
    ],
  },
});

beforeEach(() => {
  getLesson.mockReset();
  getLessonByPublicSlug.mockReset();
  getPublicLessonSummaries.mockReset();
  getPublicLessonSummaries.mockResolvedValue([]);
});

describe("cross-domain canonical map", () => {
  it("maps exactly the 13 lesson ids to their speakwithdave.com sample-lesson pages", () => {
    expect(Object.keys(CROSS_DOMAIN_CANONICALS).map(Number).sort()).toEqual(Object.keys(EXPECTED).map(Number).sort());
    for (const [id, slug] of Object.entries(EXPECTED)) {
      expect(crossDomainCanonicalFor(Number(id))).toBe(`https://speakwithdave.com/free-lessons/${slug}`);
      expect(isSelfCanonicalLesson({ id: Number(id) })).toBe(false);
    }
  });

  it("leaves every other lesson self-canonical", () => {
    expect(crossDomainCanonicalFor(42)).toBeNull();
    expect(crossDomainCanonicalFor(undefined)).toBeNull();
    expect(isSelfCanonicalLesson({ id: 42 })).toBe(true);
    expect(lessonPublicMetadata({ ...lessonWith(42, "travel-plans"), publicLevel: "b1" }).canonicalUrl)
      .toBe("https://planwiseesl.com/esl-lessons/b1/travel-plans");
  });
});

describe("prerendered lesson pages", () => {
  const render = async (lesson: ReturnType<typeof lessonWith>) => {
    getLessonByPublicSlug.mockResolvedValue(lesson);
    getPublicLessonSummaries.mockResolvedValue([lesson]);
    const html = (await injectLessonPrerender(TEMPLATE, `/esl-lessons/b2/${lesson.publicSlug}`))!;
    return { html, doc: new DOMParser().parseFromString(html, "text/html") };
  };

  it("points canonical, og:url, twitter:url and LearningResource url at speakwithdave.com, and stays indexable", async () => {
    const { doc } = await render(lessonWith(1898, "talking-money-presenting-monthly-results"));
    const target = "https://speakwithdave.com/free-lessons/presenting-monthly-results-in-english";
    const canonicals = doc.querySelectorAll('link[rel="canonical"]');
    expect(canonicals).toHaveLength(1);
    expect(canonicals[0].getAttribute("href")).toBe(target);
    expect(doc.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe(target);
    expect(doc.querySelector('meta[name="twitter:url"]')?.getAttribute("content")).toBe(target);
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toMatch(/^index, follow/);
    const data = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((el) => JSON.parse(el.textContent!));
    expect(data.find((d) => d["@type"] === "LearningResource").url).toBe(target);
  });

  it("keeps a self-canonical for lessons not in the map", async () => {
    const { doc } = await render(lessonWith(42, "some-other-lesson"));
    const self = "https://planwiseesl.com/esl-lessons/b2/some-other-lesson";
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(self);
    expect(doc.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe(self);
  });

  it("points the printable questions page straight at the final canonical", () => {
    const lesson = lessonWith(1898, "talking-money-presenting-monthly-results");
    const html = buildLessonQuestionsHtml(lesson as any, lesson.content.sections);
    expect(html).toContain('<link rel="canonical" href="https://speakwithdave.com/free-lessons/presenting-monthly-results-in-english" />');
  });
});
