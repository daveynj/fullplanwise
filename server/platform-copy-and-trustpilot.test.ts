// Outcome claims stay soft, pages that name Cambly, Preply or italki carry one
// "not affiliated" line, and the Trustpilot link is in the server-rendered HTML.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "fs";
import { marketingPages } from "@shared/marketing-pages";
import { platformDisclaimer, trustpilotProfileUrl, trustpilotLinkLabel, trustpilotQuotes, trustpilotSummaryText } from "@shared/site-facts";

vi.mock("./storage", () => ({ storage: {} }));

import { buildLandingPrerenderHtml } from "./landing-prerender";
import { buildMarketingPageHtml } from "./marketing-prerender";
import { buildLessonPageHtml, buildLessonQuestionsHtml, buildLessonIndexHtml } from "./lesson-prerender";
import { buildBlogIndexHtml, buildBlogPostHtml } from "./blog-prerender";
import { buildConversationQuestionPages } from "./conversation-questions";

const platforms = /cambly|preply|italki/i;

describe("softened outcome claims", () => {
  const copy = ["shared/icp-pages.ts", "shared/comparison-pages.ts", "shared/guides.ts"].map((f) => readFileSync(f, "utf8")).join("\n");
  it.each([
    "students stay when they can see progress",
    "is the most complete option",
    "who sees the same students every week",
    "Online tutors usually see the same students every week",
    "Built for tutors who see the same students every week",
  ])("no longer says: %s", (phrase) => {
    expect(copy).not.toContain(phrase);
  });
});

describe("platform disclaimer", () => {
  it("is on every page that names a platform in its title, description, H1 or FAQ", () => {
    const naming = marketingPages.filter((p) =>
      platforms.test([p.title, p.description, p.h1, ...(p.faq ?? []).flatMap((f) => [f.question, f.answer])].join(" ")),
    );
    expect(naming.length).toBeGreaterThan(5);
    for (const page of naming) {
      const names = ["Cambly", "Preply", "italki"].filter((n) =>
        new RegExp(n, "i").test([page.title, page.description, page.h1, ...(page.faq ?? []).flatMap((f) => [f.question, f.answer])].join(" ")),
      );
      for (const n of names) expect(page.disclaimer ?? "", `${page.path} names ${n}`).toMatch(new RegExp(`not affiliated with[^.]*${n}`, "i"));
    }
  });

  it("appears once, not twice, on the page HTML", () => {
    for (const path of ["/for/online-tutors", "/guides", "/compare"]) {
      const page = marketingPages.find((p) => p.path === path);
      expect(page, path).toBeDefined();
      const html = buildMarketingPageHtml(page!);
      expect(html.split(platformDisclaimer).length - 1, path).toBeLessThanOrEqual(1);
    }
  });

  it("is on the homepage footer", () => {
    expect(buildLandingPrerenderHtml()).toContain(platformDisclaimer);
  });
});

describe("Trustpilot link in server HTML", () => {
  const link = `<a href="${trustpilotProfileUrl}" rel="noopener">${trustpilotLinkLabel}</a>`;
  const lesson = {
    id: 1,
    title: "Travel plans",
    cefrLevel: "B1",
    isPublic: true,
    category: null,
    publicCategory: null,
    content: {},
    createdAt: new Date("2026-01-01"),
  };

  it("is in the homepage footer", () => {
    expect(buildLandingPrerenderHtml()).toContain(link);
  });
  it("is in marketing, guide and compare page footers", () => {
    for (const path of ["/how-it-works", "/guides", "/compare"]) {
      const page = marketingPages.find((p) => p.path === path) ?? marketingPages.find((p) => p.path.startsWith(path));
      expect(page, path).toBeDefined();
      expect(buildMarketingPageHtml(page!), path).toContain(link);
    }
  });
  it("is in public lesson pages and the questions page", () => {
    expect(buildLessonPageHtml(lesson as any, [])).toContain(link);
    expect(buildLessonQuestionsHtml(lesson as any, [])).toContain(link);
  });
});

describe("homepage 'What tutors say' block", () => {
  const html = buildLandingPrerenderHtml();
  it("quotes both reviews, the summary line and the profile link", () => {
    expect(trustpilotQuotes).toHaveLength(2);
    for (const q of trustpilotQuotes) {
      expect(html).toContain(q.text);
      expect(html).toContain(q.attribution);
    }
    expect(html).toContain(`<a href="${trustpilotProfileUrl}" rel="noopener">${trustpilotSummaryText}</a>`);
    expect(trustpilotSummaryText).toBe("2 reviews on Trustpilot, both 5 stars");
  });
  it("shows no score and no Review or AggregateRating schema", () => {
    expect(html).not.toMatch(/5\.0|TrustScore/i);
    expect(html).not.toContain("AggregateRating");
    expect(html).not.toMatch(/"@type"\s*:\s*"Review"/);
  });
});

describe("Trustpilot anchor on every public prerender type", () => {
  const link = `<a href="${trustpilotProfileUrl}" rel="noopener">${trustpilotLinkLabel}</a>`;
  const post = {
    id: 1, title: "Tips", slug: "tips", excerpt: "x", content: "<p>Hello</p>", author: "T",
    publishDate: "2026-10-01", category: "Teaching", tags: [], readTime: "5 min", featured: false,
    featuredImageUrl: null, featuredImageAlt: null,
  } as any;
  const summaries = [{ id: 1, title: "Trip", cefrLevel: "B1", publicSlug: "trip", publicLevel: "b1", publicCategory: null, tags: ["travel"], createdAt: new Date() }] as any;
  const qLesson = {
    id: 1, title: "Trip", cefrLevel: "B1", publicSlug: "trip", publicLevel: "b1", isPublic: true,
    tags: ["travel"], createdAt: new Date("2026-03-01"),
    content: { sections: [{ type: "warmup", questions: ["Where do you travel?"] }, { type: "discussion", questions: [{ question: "What makes a good holiday?" }] }] },
  } as any;

  it("covers each page type", async () => {
    const pages = buildConversationQuestionPages([qLesson]);
    expect(pages.topics.size).toBeGreaterThan(0);
    const samples: Record<string, string> = {
      homepage: buildLandingPrerenderHtml(),
      "blog index": buildBlogIndexHtml([post]),
      "blog post": await buildBlogPostHtml(post),
      "library hub": buildLessonIndexHtml(summaries),
      "library level hub": buildLessonIndexHtml(summaries, "b1"),
      "library topic hub": buildLessonIndexHtml(summaries, undefined, "travel"),
      "conversation questions hub": pages.hub,
      ...Object.fromEntries([...pages.topics].map(([tag, html]) => [`conversation questions ${tag}`, html])),
    };
    for (const page of marketingPages) samples[`marketing ${page.path}`] = buildMarketingPageHtml(page);
    expect(Object.keys(samples).length).toBeGreaterThan(10);
    expect(marketingPages.some((p) => p.path === "/try-a-lesson")).toBe(true);
    for (const [name, html] of Object.entries(samples)) expect(html, name).toContain(link);
  });
});
