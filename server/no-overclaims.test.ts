// Public wording (1 Dec 2026): say only what the product does. Lessons are
// asked to avoid a student's known words, and the result is measured, not
// enforced, so the copy says "avoids re-teaching" or "uses that student's
// word list", never "never re-teaches". Trial and free accounts can make up to
// 25 lessons a day, so the trial is never called "unlimited". These tests stop
// the old wording coming back, in the public pages and in the signed-in copy.
import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { siteFacts, trialLessonsText } from "../shared/site-facts";
import { DEFAULT_FREE_DAILY_LIMIT } from "./daily-generation-limit";
import { steps, pricing as homePricing, finalCta, faq } from "../shared/homepage-content";
import { marketingPages, marketingPageByPath, renderInline } from "../shared/marketing-pages";
import { injectLandingPrerender } from "./landing-prerender";

vi.mock("./storage", () => ({ storage: {} }));

const copyFiles = [
  "README.md",
  "public/llms.txt",
  "shared/homepage-content.ts",
  "shared/marketing-pages.ts",
  "shared/icp-pages.ts",
  "shared/comparison-pages.ts",
  "shared/student-experience-page.ts",
  "shared/guides.ts",
  "shared/lesson-pedagogy.ts",
  "shared/site-facts.ts",
  "server/landing-prerender.ts",
  "server/lesson-prerender.ts",
  "server/llms-full.ts",
  "server/mcp-server.ts",
  "server/next-class-email.ts",
  "client/src/pages/auth-page.tsx",
  "client/src/pages/landing-page.tsx",
  "client/src/pages/students-page.tsx",
  "client/src/components/home/student-home.tsx",
  "client/src/components/lesson/student-lesson-finish.tsx",
  "client/src/components/lesson/public-lesson-start.tsx",
  "client/src/components/lesson/teach-free-lesson.tsx",
  "client/src/components/student/student-form.tsx",
  "client/src/components/public-lesson-ctas.tsx",
  "client/src/components/home/taught-it-row.tsx",
  "client/src/components/lesson/lesson-ready.tsx",
  "client/src/components/lesson/taught-prompt.tsx",
  "client/src/components/shared/loading-overlay.tsx",
  "client/src/components/getting-started-checklist.tsx",
  "client/src/components/home/activation-checklist.tsx",
  "client/src/components/lesson/add-next-student-panel.tsx",
  "client/src/pages/student-detail-page.tsx",
  "shared/library-teach.ts",
  "shared/try-a-lesson-page.ts",
  "client/src/components/try-a-lesson-door.tsx",
  "server/try-a-lesson.ts",
].filter((file) => existsSync(file));

const banned: [string, RegExp][] = [
  ["a never-re-teach promise", /never re-?teach|never re-?taught|never teach(es)? (it|them|these) again/i],
  ["a won't-teach promise", /won['’]?t (re-?)?teach/i],
  ["a skips-the-words promise", /\bskips? (the |those |these )?[^.]{0,40}words|\bskips? them\b/i],
  ["a plans-lessons line", /\bplans (every|lessons|[^.]{0,25}\blessons?\b)\b|\bplan lessons\b|\bplan your next\b/i],
  ["excluding known words", /\bexclud(e|es|ed|ing)\b[^.]{0,40}\b(words?|vocabulary|them)\b/i],
  ["excluding known words outright", /exclude[sd]? [^.]{0,40}from being (re-taught|pre-taught)/i],
  ["a no-repeated-words promise", /\bno repeated words\b/i],
  ["a counted reuse in the reading", /\b(uses?|appears?)\b[^.]{0,40}two or three times|2[–-]3 times/i],
  ["a never-repeat-vocabulary promise", /without ever repeating/i],
  ["word tracking driving fluency", /drives? fluency/i],
  ["a retention result", /stay longer/i],
  ["AI evaluators", /AI evaluators/i],
  ["'try everything' in the trial", /try everything/i],
  [
    "an unlimited trial",
    /unlimited (free )?trial|unlimited (custom )?lessons? (generations? )?(during|for \d|until)|(trial|free)[^.]{0,25}(with|includes) unlimited lesson|try unlimited lessons free|\(unlimited lessons,|unlimited lesson generations? for free/i,
  ],
];

describe("public and in-app copy keeps to what the product does", () => {
  it.each(copyFiles)("%s has none of the banned claims", (file) => {
    const text = readFileSync(file, "utf8");
    for (const [name, pattern] of banned) expect(text, `${file}: ${name}`).not.toMatch(pattern);
  });

  it("states the trial's daily limit from the same number the server enforces", () => {
    expect(siteFacts.freeDailyLessons).toBe(DEFAULT_FREE_DAILY_LIMIT);
    expect(trialLessonsText).toBe(`up to ${DEFAULT_FREE_DAILY_LIMIT} lessons a day`);
    expect(homePricing.plans[0].features[0]).toContain(`Up to ${DEFAULT_FREE_DAILY_LIMIT} lessons a day`);
    expect(finalCta.lead).toContain(trialLessonsText);
    expect(JSON.stringify(faq)).toContain(trialLessonsText);
  });

  it("fills in every template: no page shows a literal ${...}", () => {
    for (const page of marketingPages) expect(JSON.stringify(page), page.path).not.toContain("${");
  });
});

describe("the pricing page", () => {
  const page = marketingPageByPath("/pricing")!;
  const rows = page.sections[0].table!.rows;

  it("doesn't say word lists stop when the trial ends", () => {
    expect(rows.flat()).not.toContain("During the trial");
    const wordLists = rows.find((row) => /word list/i.test(row[0]))!;
    expect(wordLists[1]).toMatch(/every plan/i);
  });

  it("gives the trial's daily limit, not 'unlimited'", () => {
    const generation = rows.find((row) => /Lesson generation/.test(row[0]))!;
    expect(generation[1]).toContain(`Up to ${DEFAULT_FREE_DAILY_LIMIT} a day`);
  });
});

describe("the memory is shown early", () => {
  it("is one of the homepage's three steps, with the four-lesson example linked", () => {
    expect(steps.items).toHaveLength(3);
    expect(steps.items[1].title + steps.items[1].text).toMatch(/We did this/);
    expect(steps.items[2].text).toMatch(/word list/);
    expect(steps.items[2].text).toMatch(/their own page/);
    expect(steps.proofHref).toBe("/compare/student-memory-proof");
  });

  it("the crawler-visible homepage links the four-lesson example from the steps", () => {
    const html = injectLandingPrerender(readFileSync("client/index.html", "utf8"));
    expect(html).toContain(steps.heading);
    expect(html).toContain('href="/compare/student-memory-proof"');
  });

  it("How it works opens with what you click, the memory early, and the research below", () => {
    const page = marketingPageByPath("/how-it-works")!;
    const first = page.sections[0];
    expect(first.heading).toBe("What you click");
    expect(first.bullets!.slice(0, 3).join(" ")).toMatch(/We did this/);
    expect(JSON.stringify(first)).toContain("/compare/student-memory-proof");
    expect(page.sections.some((s) => /Warm-up/.test(s.heading))).toBe(true);
    expect(page.references!.length).toBeGreaterThan(5);
  });
});

describe("the four-lesson example page reads cleanly", () => {
  const strings = (v: unknown, out: string[] = []): string[] => {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
    else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
    return out;
  };

  it("shows no literal asterisks or backticks once rendered", () => {
    const page = marketingPageByPath("/compare/student-memory-proof")!;
    for (const text of strings(page)) expect(renderInline(text), text).not.toMatch(/[*`]/);
  });

  it("renders *italic* and `word` as emphasis", () => {
    expect(renderInline('marked *"We did this"*')).toBe("marked <em>&quot;We did this&quot;</em>");
    expect(renderInline("words like `scope`")).toBe("words like <em>scope</em>");
    expect(renderInline("5 * 3 and 2 * 4")).toBe("5 * 3 and 2 * 4");
  });
});

// The link-preview image shows under every shared planwiseesl.com link
// (Facebook, X, chat apps), so it must carry the same facts as the site.
describe("share image", () => {
  const svgPath = "public/images/homepage-share-2026-12.svg";

  it("exists, with the PNG the pages point at", () => {
    expect(existsSync(svgPath)).toBe(true);
    expect(existsSync("public/images/homepage-share-2026-12.png")).toBe(true);
    expect(readFileSync("client/index.html", "utf8")).toContain("/images/homepage-share-2026-12.png");
  });

  it("says 1–2 minutes and makes no old claims", () => {
    const svg = readFileSync(svgPath, "utf8");
    expect(svg).toContain("1–2 minutes");
    expect(svg).not.toMatch(/45 seconds|>45<|SECONDS|Editable|CEFR-aligned/i);
  });
});

// Only about a third of readings use each word two or three times (audit,
// 1 Dec 2026), so public copy says "uses each new word in context".
describe("reading wording", () => {
  it.each([
    "client/src/components/shared/loading-overlay.tsx",
    "shared/comparison-pages.ts",
    "shared/guides.ts",
    "public/llms.txt",
  ])("%s does not promise each word 2–3 times", (file) => {
    expect(readFileSync(file, "utf8")).not.toMatch(/2[–-]3 times|two or three times/);
  });
});
