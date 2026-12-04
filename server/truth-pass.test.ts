// The truth pass (29 Nov 2026): the homepage leads with student memory, and the
// public copy no longer makes claims the product can't back up. These tests pin
// the new wording and keep the old claims from coming back.
import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { hero, faq, finalCta, verifiableProof } from "../shared/homepage-content";
import { siteFacts } from "../shared/site-facts";
import { comparisonPages } from "../shared/comparison-pages";
import { marketingPageByPath, ctaHref } from "../shared/marketing-pages";
import { publicLessonRemixHref } from "../shared/lesson-public-metadata";
import { injectLandingPrerender } from "./landing-prerender";

vi.mock("./storage", () => ({ storage: {} }));

const template = readFileSync("client/index.html", "utf8");

const publicCopy = [
  "public/llms.txt",
  "shared/homepage-content.ts",
  "shared/marketing-pages.ts",
  "shared/icp-pages.ts",
  "shared/comparison-pages.ts",
  "shared/guides.ts",
  "shared/student-experience-page.ts",
  "shared/try-a-lesson-page.ts",
  "client/src/components/try-a-lesson-door.tsx",
  "server/try-a-lesson.ts",
  "shared/lesson-pedagogy.ts",
  "server/landing-prerender.ts",
  "server/lesson-prerender.ts",
  "server/llms-full.ts",
  "client/src/pages/auth-page.tsx",
  "client/src/pages/buy-credits-page.tsx",
  "client/src/pages/full-screen-lesson-page.tsx",
  "client/src/pages/public-lessons-index-page.tsx",
  "client/src/pages/landing-page.tsx",
  "client/src/components/public-lesson-ctas.tsx",
].filter((file) => existsSync(file));

// Wording the site must not use (copy rules, 29 Nov 2026).
const banned: [string, RegExp][] = [
  ["11 years of teaching", /\b11[- ]?(years?|yrs)\b/i],
  ["a counted reuse promise", /each met \d|met 5.6 times|5.6 times/i],
  ["an 8-stage lesson (it lists nine stages)", /\b8-stage\b|\beight-stage\b/i],
  ["a 'scientific' lesson formula", /scientific (pedagog|8|sequence|formula)/i],
  ["recycling words", /\brecycl(e|es|ed|ing)\b/i],
  ["automatic vocabulary tracking", /automatic(ally)?[^.\n]{0,40}(vocab|word|track)|(vocab|word|track)[^.\n]{0,40}automatic(ally)?/i],
  ["a never-repeat guarantee", /never repeat words|you never repeat/i],
  ["a price-led question", /cheaper alternative|cost more per month/i],
  ["the 96% familiarity claim", /96%/],
  ["an enforced CEFR rule", /enforces (fixed |strict |explicit )?CEFR|fixed CEFR rules|strict CEFR/i],
  ["a lesson count of 200", /\b200\+|over 200\b/],
];

describe("the memory-first homepage", () => {
  it("opens with the new audience line, headline and button", () => {
    expect(hero.badge).toBe("For Preply, italki and Cambly tutors, and freelance teachers");
    expect(hero.heading).toBe("Your student's next lesson, ready in 2 minutes, built on the words they already know.");
    expect(hero.subheading).toContain("Type your student's first name, pick their level and a topic.");
    expect(hero.subheading).toContain("Next week's lesson avoids re-teaching them, and can bring earlier ones back where they fit naturally.");
    expect(hero.primaryCta).toBe("Make my first student's lesson free");
    expect(hero.buttonNote).toBe("14-day free trial · No card · You keep every lesson you make");
  });

  it("has the three proof points, with the student page linked", () => {
    expect(hero.proofs).toHaveLength(3);
    expect(hero.proofs[0].text).toBe("Open a real B2 lesson first: no sign-up, nothing hidden.");
    expect(hero.proofs[1].text).toContain("printable word sheet");
    expect(hero.proofs[1].href).toBe("/student-experience");
    expect(hero.proofs[2].text).toBe("Built by Dave Jackson, teaching English since 2015, who uses it with his own students.");
  });

  it("answers 'ChatGPT does this free' in one line", () => {
    expect(hero.chatgptLine).toBe(
      "Already use ChatGPT? It starts from nothing every Monday. PlanWise remembers Maria's words, so you don't have to paste them back in.",
    );
  });

  it("does not use the held-back quote or the '36 words, none repeated' line", () => {
    const copy = JSON.stringify({ hero, faq, finalCta, verifiableProof });
    expect(copy).not.toMatch(/Catherine|Soares|awesome feature/i);
    expect(copy).not.toMatch(/36 words|none repeated|0 duplicates|36 items/i);
  });

  it("the crawler-visible homepage carries the same words and no banned phrases", () => {
    const html = injectLandingPrerender(template);
    expect(html).toContain("Your student&#39;s next lesson, ready in 2 minutes, built on the words they already know.");
    expect(html).toContain("For Preply, italki and Cambly tutors, and freelance teachers");
    expect(html).toContain("Make my first student&#39;s lesson free");
    expect(html).toContain('href="/student-experience"');
    expect(html).toContain("Already use ChatGPT?");
    for (const [name, pattern] of banned) expect(html, name).not.toMatch(pattern);
  });

  it("states Dave's experience as 'since 2015' and never '11 years'", () => {
    const copy = JSON.stringify({ hero, faq, finalCta });
    expect(copy).toContain("since 2015");
    expect(copy).not.toMatch(/11[- ]?(years?|yrs)/i);
  });
});

describe("the public copy keeps to the copy rules", () => {
  it.each(publicCopy)("%s has no banned claims", (file) => {
    // One guide's address (fixed in the content plan) contains "recycling"; only the address is exempt.
    const text = readFileSync(file, "utf8").split("/guides/speaking-warm-up-recycling-last-weeks-words").join("");
    for (const [name, pattern] of banned) expect(text, `${file}: ${name}`).not.toMatch(pattern);
  });

  it("calls PlanWise ESL vs ChatGPT a comparison for one-to-one tutors, not planning", () => {
    const page = marketingPageByPath("/compare/chatgpt")!;
    expect(page.title).toBe("PlanWise ESL vs ChatGPT for One-to-One Tutors");
    expect(page.h1).toBe("PlanWise ESL vs ChatGPT for one-to-one tutors");
    const text = JSON.stringify(page);
    expect(text).not.toMatch(/planner|planning/i);
    expect(text).not.toMatch(/20.60 minutes|routinely let|drift/i);
  });

  it("says CEFR levels are the AI's judgement, not a measured result", () => {
    const page = marketingPageByPath("/compare/cefr-benchmark")!;
    const text = JSON.stringify(page);
    expect(text).toContain("the AI’s judgement");
    expect(text).not.toMatch(/96%|enforces|fixed CEFR|audit|automatically verified|occasional broken answer keys/i);
    expect(JSON.stringify(marketingPageByPath("/how-it-works"))).toContain("not a measured word count");
  });

  it("has no price comparison on the compare pages", () => {
    const text = JSON.stringify(comparisonPages);
    expect(text).not.toMatch(/cheaper|lowest-priced|Paid from|\$79\/year|billed annually/i);
  });

  it("quotes one library size everywhere", () => {
    expect(siteFacts.freeLessonCount).toBe(190);
    expect(readFileSync("public/llms.txt", "utf8")).toContain("over 190");
  });
});

describe("sign-ups can be traced to the page that brought them", () => {
  it("labels library lesson links, and keeps the redirect", () => {
    const href = publicLessonRemixHref("Travel & culture", "B2", false);
    const auth = new URL(href, "https://planwiseesl.com");
    expect(auth.searchParams.get("source")).toBe("library-lesson");
    expect(new URL(auth.searchParams.get("redirect")!, "https://planwiseesl.com").pathname).toBe("/generate");
    expect(publicLessonRemixHref("Travel", "B1", true)).toBe("/generate?topic=Travel&level=B1");
  });

  it("labels comparison page calls to action with the page's slug", () => {
    const page = marketingPageByPath("/compare/chatgpt")!;
    expect(ctaHref(page)).toBe("/auth?register=true&source=compare-chatgpt");
    expect(ctaHref(marketingPageByPath("/how-it-works")!)).toBe("/auth?register=true");
  });

  it("labels the question pages and the library pages", () => {
    expect(readFileSync("server/conversation-questions.ts", "utf8")).toContain("source=questions");
    const index = readFileSync("client/src/pages/public-lessons-index-page.tsx", "utf8");
    expect(index).toContain('"library-topic"');
    expect(index).toContain('"library-level"');
    const prerender = readFileSync("server/lesson-prerender.ts", "utf8");
    expect(prerender).toContain("source=library-lesson");
    expect(prerender).toContain("library-topic");
  });

  it("asks for a first name, a level and a topic in the free-lesson prompts", () => {
    for (const file of ["server/lesson-prerender.ts", "client/src/components/public-lesson-ctas.tsx", "client/src/components/lesson/public-lesson-start.tsx", "client/src/pages/full-screen-lesson-page.tsx"]) {
      expect(readFileSync(file, "utf8"), file).toMatch(/type their first name, pick their level and a topic/);
    }
  });
});
