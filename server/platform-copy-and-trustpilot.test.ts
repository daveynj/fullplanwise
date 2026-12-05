// Outcome claims stay soft, pages that name Cambly, Preply or italki carry one
// "not affiliated" line, and the Trustpilot link is in the server-rendered HTML.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "fs";
import { marketingPages } from "@shared/marketing-pages";
import { platformDisclaimer, trustpilotProfileUrl, trustpilotLinkLabel, trustpilotQuotes, trustpilotSummaryText } from "@shared/site-facts";

vi.mock("./storage", () => ({ storage: {} }));

import { buildLandingPrerenderHtml } from "./landing-prerender";
import { buildMarketingPageHtml } from "./marketing-prerender";
import { buildLessonPageHtml, buildLessonQuestionsHtml } from "./lesson-prerender";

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
      if (!page) continue;
      const html = buildMarketingPageHtml(page);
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
