// @vitest-environment node
// The answer guides (shared/answer-pages.ts): static, teacher-facing pages that
// go live together. These checks keep their wording, links, structured data,
// sitemap entries and server-rendered HTML honest. No database needed.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { answerPages, ANSWER_PAGES_DATE } from "../shared/answer-pages";
import { validateTeacherNote, teacherNoteAttribution } from "../shared/marketing-pages";
import { guidePages, marketingPages, marketingPageByPath, plainInline, staticSitemapEntries, type MarketingPage } from "../shared/marketing-pages";
import { validClientRoutes } from "../shared/client-routes";
import { buildMarketingPageHtml, injectMarketingPrerender, marketingStructuredData } from "./marketing-prerender";
import { recentlyChangedPagePaths } from "./indexnow";

const SLUGS = [
  "/guides/ai-tools-and-prompts-for-esl-tutors",
  "/guides/running-out-of-conversation-topics-regular-student",
  "/guides/speaking-warm-up-using-last-weeks-words",
  "/guides/structure-free-talk-lessons",
  "/guides/track-topics-and-vocabulary-for-each-esl-student",
  "/guides/ai-esl-lesson-generator-for-one-to-one-tutors",
  "/guides/track-esl-student-progress-and-vocabulary-tools",
  "/guides/business-english-role-play-scenarios-b2-c1",
  "/guides/five-conversation-questions-for-adult-b1-students",
  "/guides/last-five-minutes-of-a-conversation-lesson",
  "/guides/prepare-trial-lesson-in-10-minutes",
  "/guides/reuse-one-esl-lesson-with-several-students",
  "/guides/show-conversation-student-progress-three-months",
  "/guides/tutor-notes-after-preply-cambly-italki-lessons",
  "/guides/vocabulary-tracker-for-online-english-tutors",
  "/guides/zero-prep-activities-for-online-tutors",
  "/guides/simplify-news-article-to-b1-for-conversation-lesson",
  "/guides/teach-job-interview-english-online-b1-c1",
  "/guides/teach-meetings-english-one-to-one",
  "/guides/teach-negotiation-language-b2-c1",
  "/guides/teach-idioms-and-phrasal-verbs-in-conversation-lessons",
  "/guides/british-vs-american-english-what-to-teach-adult-students",
  "/guides/find-a-new-students-level-in-the-first-lesson",
  "/guides/free-conversation-lesson-resources-for-one-to-one-tutors",
];

/** Every string shown on a page (headings, text, list items, table cells, FAQ). */
function pageStrings(page: MarketingPage): string[] {
  const out: string[] = [page.title, page.description, page.h1, ...page.intro];
  for (const s of page.sections) {
    out.push(s.heading, ...(s.paragraphs ?? []), ...(s.bullets ?? []), ...(s.steps ?? []), ...(s.after ?? []));
    if (s.table) out.push(...s.table.headers, ...s.table.rows.flat());
  }
  for (const f of page.faq ?? []) out.push(f.question, f.answer);
  return out.filter(Boolean);
}

// The AI lesson-generator guide quotes the phrase "lesson plan generator" as something tutors type into a search box,
// so shared/answer-pages-data.ts is kept out of server/no-lesson-planner.test.ts's file list. This file checks
// instead that no page calls PlanWise a lesson planner or says it plans lessons (banned words below), and that the
// only "lesson plan" wording is that one quoted search term.
const answerOnly = new Set(SLUGS);
const existingGuides = guidePages.filter((p) => !answerOnly.has(p.path));
const template = readFileSync("client/index.html", "utf8");

function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ")
    .replace(/<\/(p|li|h[1-6]|th|td|tr|section|div|ol|ul|table|thead|tbody|header|nav|aside|article|main)>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

describe("answer guides: set and wording", () => {
  it("are the 24 planned pages, as guides in the guides list", () => {
    expect(answerPages.map((p) => p.path)).toEqual(SLUGS);
    for (const slug of SLUGS) {
      expect(guidePages.map((p) => p.path)).toContain(slug);
      expect(marketingPageByPath(slug)).toBeDefined();
      expect(validClientRoutes.some((re) => re.test(slug)), slug).toBe(true);
    }
    // All slugs are unique across the whole site.
    const all = marketingPages.map((p) => p.path);
    expect(new Set(all).size).toBe(all.length);
  });

  it.each(SLUGS)("%s has none of the banned words", (slug) => {
    const text = pageStrings(marketingPageByPath(slug)!).join("\n");
    for (const pattern of [/lesson planner/i, /plan lessons/i, /automatically/i, /forever/i, /without ever repeating/i, /recycl/i, /lesson[- ]planning tool/i,
      // Copy rules from server/truth-pass.test.ts, and no price comparison or private notes.
      /billed annually/i, /cheaper|lowest-priced|Paid from/i, /\b96%/, /\b200\+|over 200\b/, /never repeat words|you never repeat/i,
      /review notes|never published|status:\s*draft|checker and dave|gemini|F-2026\d{4}-\d+/i]) {
      expect(text, `${slug}: ${pattern}`).not.toMatch(pattern);
    }
    expect(text).not.toMatch(/claims\s+to\s+check/i);
    expect(text).not.toContain("{{");
  });

  it.each(SLUGS)("%s is written for teachers, not learners", (slug) => {
    const page = marketingPageByPath(slug)!;
    const head = `${page.title} ${page.h1} ${page.description}`;
    expect(head).not.toMatch(/learn english|for learners|for students of english/i);
    expect(page.description.length).toBeLessThanOrEqual(155);
    expect(page.title.length).toBeLessThanOrEqual(65);
    expect(slug).not.toMatch(/recycl/i);
  });

  it("the only lesson-plan wording is the quoted search term and the British Council's own resources", () => {
    const generator = "/guides/ai-esl-lesson-generator-for-one-to-one-tutors";
    const freeList = "/guides/free-conversation-lesson-resources-for-one-to-one-tutors";
    const hits = answerPages.flatMap((p) => pageStrings(p).filter((t) => /lesson[- ]plan/i.test(t)).map((t) => [p.path, t]));
    expect(hits.length).toBeGreaterThan(0);
    for (const [path, text] of hits) {
      expect([generator, freeList], path).toContain(path);
      if (path === generator) expect(text).toContain("search");
    }
    // Intro and FAQ never use the wording, except the generator guide's quoted search term.
    for (const p of answerPages) {
      const introAndFaq = [...p.intro, ...(p.faq ?? []).flatMap((f) => [f.question, f.answer])];
      for (const t of introAndFaq.filter((x) => /lesson[- ]plan/i.test(x))) {
        expect(p.path, `lesson-plan wording in intro or FAQ: ${t.slice(0, 60)}`).toBe(generator);
        expect(t).toContain("search");
      }
    }
    // On the free-resources page, "lesson plans" only describes the British Council's site, never PlanWise.
    const freePage = answerPages.find((p) => p.path === freeList)!;
    for (const s of freePage.sections) {
      const text = [...(s.paragraphs ?? []), ...(s.bullets ?? []), ...(s.after ?? [])].join(" ");
      if (/lesson[- ]plan/i.test(text)) expect(s.heading).toMatch(/British Council/);
    }
  });

  it("every page opens with a direct answer, an example labelled as an illustration, and a FAQ", () => {
    for (const page of answerPages) {
      expect(page.intro.length, page.path).toBeGreaterThanOrEqual(1);
      expect(page.faq!.length, page.path).toBeGreaterThanOrEqual(3);
      const example = page.sections.find((s) => /^worked example/i.test(s.heading));
      expect(example, page.path).toBeDefined();
      if (/^worked example$/i.test(example!.heading)) {
        expect([...(example!.paragraphs ?? []), ...(example!.after ?? [])].join(" "), page.path).toMatch(/not (a )?real/i);
      } else {
        expect(example!.heading, page.path).toMatch(/not (a )?real|illustration|^worked example:/i);
      }
    }
  });
});

describe("answer guides: links", () => {
  it("every internal link goes to a real route or one of the other new guides", () => {
    const guideSlugs = new Set(marketingPages.map((p) => p.path));
    for (const page of answerPages) {
      const text = pageStrings(page).join("\n");
      expect(text, page.path).not.toMatch(/https?:\/\/(www\.)?planwiseesl\.com/);
      for (const m of text.matchAll(/\]\((\/[^)\s]*)\)/g)) {
        const path = m[1].replace(/[?#].*$/, "");
        // /conversation-questions pages are served by the server, not the app router.
        const ok = path.startsWith("/conversation-questions") || validClientRoutes.some((re) => re.test(path));
        expect(ok, `${page.path} links to ${path}`).toBe(true);
        if (path.startsWith("/guides/")) expect(guideSlugs.has(path), `${page.path} links to missing guide ${path}`).toBe(true);
      }
    }
  });
});

describe("answer guides: pages that go live together link to each other", () => {
  it("the British/American, first-lesson level and idioms guides link to their siblings", () => {
    const siblings = [
      "/guides/british-vs-american-english-what-to-teach-adult-students",
      "/guides/find-a-new-students-level-in-the-first-lesson",
      "/guides/teach-idioms-and-phrasal-verbs-in-conversation-lessons",
    ];
    const linked = (path: string) => new Set([...pageStrings(marketingPageByPath(path)!).join("\n").matchAll(/\]\((\/guides\/[^)\s#?]*)/g)].map((m) => m[1]));
    const links = Object.fromEntries(siblings.map((s) => [s, linked(s)]));
    // Each of the three links to at least one of the other two, and every such link resolves.
    for (const slug of siblings) {
      const others = siblings.filter((s) => s !== slug);
      expect(others.some((o) => links[slug].has(o)), `${slug} links to a sibling`).toBe(true);
    }
    for (const slug of siblings) for (const l of links[slug]) expect(marketingPageByPath(l), `${slug} -> ${l}`).toBeDefined();
  });
});

describe("answer guides: structured data", () => {
  it.each(SLUGS)("%s has Article and FAQPage (questions shown word for word), HowTo only with numbered steps, no review markup", (slug) => {
    const page = marketingPageByPath(slug)!;
    const data = marketingStructuredData(page) as any[];
    const types = data.map((d) => d["@type"]);
    expect(types).toContain("Article");
    expect(types).toContain("FAQPage");
    expect(types).not.toContain("Review");
    expect(types).not.toContain("AggregateRating");
    expect(JSON.stringify(data)).not.toMatch(/aggregateRating|reviewRating/);

    const article = data.find((d) => d["@type"] === "Article");
    expect(article.url).toBe(`https://planwiseesl.com${slug}`);
    expect(article.datePublished).toBe(ANSWER_PAGES_DATE);
    expect(article.dateModified).toBe(ANSWER_PAGES_DATE);

    const shown = visibleText(buildMarketingPageHtml(page));
    const faq = data.find((d) => d["@type"] === "FAQPage");
    expect(faq.mainEntity.length).toBe(page.faq!.length);
    for (const q of faq.mainEntity) {
      expect(shown, `${slug}: ${q.name}`).toContain(q.name);
      expect(shown, `${slug}: answer to ${q.name}`).toContain(q.acceptedAnswer.text);
    }

    const howTo = data.find((d) => d["@type"] === "HowTo");
    const flagged = page.sections.filter((s) => s.howTo);
    if (howTo) {
      expect(flagged.length).toBe(1);
      expect(flagged[0].steps!.length).toBeGreaterThanOrEqual(3);
      expect(howTo.step.length).toBe(flagged[0].steps!.length);
      for (const step of howTo.step) expect(shown, `${slug}: ${step.text}`).toContain(step.text);
      expect(buildMarketingPageHtml(page)).toContain("<ol>");
    } else {
      expect(flagged.length).toBe(0);
    }
  });

  it("at least some pages carry HowTo (the ones with a numbered how-to section)", () => {
    expect(answerPages.filter((p) => p.sections.some((s) => s.howTo)).length).toBeGreaterThanOrEqual(5);
  });
});

describe("answer guides: server-rendered HTML", () => {
  it.each(SLUGS)("%s renders all its text, links and JSON-LD in the server HTML, with nothing hidden", (slug) => {
    const page = marketingPageByPath(slug)!;
    const html = injectMarketingPrerender(template, slug);
    expect(html).not.toBeNull();
    const rendered = html!;
    expect(rendered).toContain(`<link rel="canonical" href="https://planwiseesl.com${slug}" />`);
    expect(rendered).toContain(`<title>${page.title.replace(/&/g, "&amp;").replace(/'/g, "&#39;")}</title>`);
    expect(rendered).toContain("<h1>");

    const shown = visibleText(rendered.slice(rendered.indexOf('<div id="root">')));
    for (const text of pageStrings(page).filter((s) => s !== page.title && s !== page.description)) {
      expect(shown, `${slug}: ${text.slice(0, 60)}`).toContain(norm(plainInline(text)));
    }
    // Every link in the text is a real <a href> in the HTML.
    for (const m of pageStrings(page).join("\n").matchAll(/\]\((\/[^)\s]*)\)/g)) {
      expect(rendered, `${slug}: link ${m[1]}`).toContain(`<a href="${m[1]}">`);
    }
    // Answers are plain text, not behind tabs or accordions.
    expect(buildMarketingPageHtml(page)).not.toMatch(/<details|<summary|role="tab"|aria-expanded|display:\s*none/);
    // JSON-LD is in the head of the server HTML.
    const ld = [...rendered.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])["@type"]);
    expect(ld).toEqual(expect.arrayContaining(["Article", "BreadcrumbList", "FAQPage"]));
  });
});

describe("answer guides: sitemap, llms.txt and IndexNow", () => {
  const entries = staticSitemapEntries();
  const llms = readFileSync("public/llms.txt", "utf8");

  it("the sitemap lists the 24 pages with the publish date, and the home page has a real lastmod", () => {
    for (const slug of SLUGS) expect(entries.find((e) => e.url === slug)?.lastmod, slug).toBe(ANSWER_PAGES_DATE);
    const home = entries.find((e) => e.url === "/");
    expect(home?.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(home!.lastmod).toBe(entries.map((e) => e.lastmod).sort().pop());
    // A fixed date, not "now".
    expect(staticSitemapEntries()).toEqual(entries);
  });

  it("llms.txt lists the 24 pages", () => {
    for (const slug of SLUGS) expect(llms, slug).toContain(`https://planwiseesl.com${slug})`);
  });

  it("a deploy pings pages changed in the last week, and the new pages on the publish date", () => {
    const paths = recentlyChangedPagePaths(new Date(`${ANSWER_PAGES_DATE}T12:00:00Z`));
    for (const slug of SLUGS) expect(paths).toContain(slug);
    expect(paths).toContain("/");
    expect(paths).toContain("/guides");
    // Long after, the old pages are no longer re-sent.
    expect(recentlyChangedPagePaths(new Date("2027-06-01T00:00:00Z"))).toEqual([]);
  });
});

// Duplicate-text check: the 24 pages must not repeat each other, or an
// existing guide. Only content-specific text is compared. The shared template
// is removed first: headings, bold step labels, the call to action, and the
// standard tool/price/trial wording (sentences about pricing, the free trial,
// the "We did this" button and laptop/screen-sharing). A consistent structure
// across pages therefore never fails this test. Library lessons are not read.
const TEMPLATE_SENTENCE =
  /\$\d|free trial|\b10 december\b|pricing|we did this|stays free|free library|screen-sharing|ready-to-teach lesson|platform'?s? (own )?(current )?rules|an example \(not|an illustration|not a real student|not real students/i;

function contentSentences(page: MarketingPage): string[] {
  const blocks: string[] = [...page.intro];
  for (const s of page.sections) {
    blocks.push(...(s.paragraphs ?? []), ...(s.bullets ?? []), ...(s.steps ?? []), ...(s.after ?? []));
    if (s.table) blocks.push(...s.table.rows.map((r) => r.join(" ")));
  }
  for (const f of page.faq ?? []) blocks.push(f.question, f.answer);
  return blocks
    .map((b) => plainInline(b.replace(/^\*\*[^*]+\*\*\s*/, "")))
    .flatMap((b) => b.split(/(?<=[.!?])\s+/))
    .filter((sentence) => !TEMPLATE_SENTENCE.test(sentence))
    .map((sentence) => sentence.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim())
    .filter((sentence) => sentence.split(" ").length >= 5);
}

function shingles(sentences: string[], size = 6): Set<string> {
  const out = new Set<string>();
  for (const sentence of sentences) {
    const words = sentence.split(" ");
    for (let i = 0; i + size <= words.length; i++) out.add(words.slice(i, i + size).join(" "));
  }
  return out;
}

function sharedShare(a: Set<string>, b: Set<string>): number {
  let shared = 0;
  for (const x of a) if (b.has(x)) shared++;
  return shared / Math.max(1, Math.min(a.size, b.size));
}

describe("answer guides: no duplicate text", () => {
  const MAX_SHARED = 0.6;
  const mine = answerPages.map((p) => ({ path: p.path, grams: shingles(contentSentences(p)) }));

  it("each page has real content of its own to compare", () => {
    for (const m of mine) expect(m.grams.size, m.path).toBeGreaterThan(80);
  });

  it("no two of the 24 pages share more than 60 percent of their content text", () => {
    for (let i = 0; i < mine.length; i++) {
      for (let j = i + 1; j < mine.length; j++) {
        expect(sharedShare(mine[i].grams, mine[j].grams), `${mine[i].path} vs ${mine[j].path}`).toBeLessThanOrEqual(MAX_SHARED);
      }
    }
  });

  it("none is a near-copy of an existing guide", () => {
    for (const guide of existingGuides) {
      const grams = shingles(contentSentences(guide));
      for (const m of mine) expect(sharedShare(m.grams, grams), `${m.path} vs ${guide.path}`).toBeLessThanOrEqual(MAX_SHARED);
    }
  });

  it("the check catches a copy (a page compared with itself)", () => {
    expect(sharedShare(mine[0].grams, mine[0].grams)).toBe(1);
  });
});

// Dave's rule: until a guide carries a real teacherNote, it makes no first-hand or "tutor-written" claim.
// "I teach" is a claim only as a statement: "Should I teach a script?" (a question the reader asks) is fine.
const FIRST_HAND = /tutor-written|written by (a|an experienced|tutors|teachers|Dave)\b|Dave['’]s own lessons|from (my|our) (own )?(lessons|classes)|in my (own )?(lessons|classes)|(classroom|tutor|teacher|field)-tested|tried and tested|tested (it |this |them )?with (real |my )?students|(I|we) (have )?(tested|tried) (this|it) (with|in)|in my experience|(?<!\b(?:do|should|can|could|would|shall|must|will|to|when|if) )\bI teach\b|\bI['’]ve (used|taught|tested)\b/i;

/** Text without SHORT quoted example phrases (straight or curly double quotes, up to 60 characters), which may be a student's words. Long quoted passages stay in. */
function withoutQuotes(s: string): string {
  return s.replace(/"[^"]{1,60}"|“[^”]{1,60}”/g, " ");
}

describe("answer guides: optional teacher note", () => {
  it("pages without a teacherNote make no first-hand or tutor-written claim", () => {
    for (const p of answerPages.filter((x) => !x.teacherNote)) {
      for (const t of pageStrings(p)) {
        expect(withoutQuotes(t), `${p.path}: ${t.slice(0, 60)}`).not.toMatch(FIRST_HAND);
      }
    }
  });

  it("the first-hand check catches claims and ignores quoted student phrases", () => {
    for (const bad of ["Tutor-written advice.", "From my own lessons.", "We have tested this with real students.", "It is classroom-tested.",
      "Written by tutors.", "Written by Dave.", "From Dave's own lessons.", "It is field-tested.", "In my experience it works.", "I teach adults every day.", "I've used this a lot.", "I've taught this."]) {
      expect(withoutQuotes(bad), bad).toMatch(FIRST_HAND);
    }
    expect(withoutQuotes('A student says "in my lessons I am blocked because".')).not.toMatch(FIRST_HAND);
    expect(withoutQuotes("Should I teach a script?")).not.toMatch(FIRST_HAND);
  });

  it("a long quoted narrative claim is still caught", () => {
    const claim = '"In my lessons this works every time with nervous adult beginners who freeze when asked to speak", says Dave.';
    expect(claim.match(/"([^"]*)"/)![1].length).toBeGreaterThan(60);
    expect(withoutQuotes(claim)).toMatch(FIRST_HAND);
  });

  it("validateTeacherNote accepts a good note and rejects bad ones", () => {
    const today = "2026-12-05";
    expect(validateTeacherNote({ text: "A short note.", date: "2026-12-05" }, today)).toEqual([]);
    expect(validateTeacherNote({ text: "x", date: "2026-02-30" }, today).length).toBeGreaterThan(0);
    expect(validateTeacherNote({ text: "x", date: "not a date" }, today).length).toBeGreaterThan(0);
    expect(validateTeacherNote({ text: "x", date: "2026-12-06" }, today).length).toBeGreaterThan(0);
    expect(validateTeacherNote({ text: "x".repeat(401), date: "2026-12-01" }, today).length).toBeGreaterThan(0);
    expect(validateTeacherNote({ text: "x".repeat(400), date: "2026-12-01" }, today)).toEqual([]);
    expect(validateTeacherNote({ text: "", date: "2026-12-01" }, today).length).toBeGreaterThan(0);
    expect(() => teacherNoteAttribution("2026-13-40")).toThrow();
  });

  it("any teacherNote has a real past-or-today date and at most 400 characters", () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const p of answerPages.filter((x) => x.teacherNote)) {
      expect(validateTeacherNote(p.teacherNote!, today), p.path).toEqual([]);
      expect(p.updated >= p.teacherNote!.date, p.path).toBe(true);
    }
  });

  it("a note's date moves the page's updated date forward, never back", () => {
    expect(answerPages.every((p) => p.updated >= ANSWER_PAGES_DATE)).toBe(true);
  });

  it("the Article author stays the organisation on every page", () => {
    for (const p of answerPages) {
      const article = marketingStructuredData(p).find((x: any) => x["@type"] === "Article") as any;
      expect(article.author["@type"], p.path).toBe("Organization");
    }
  });

  it("renders a note server-side with its heading and dated attribution, and nothing without one", () => {
    const base = answerPages[0];
    const withNote: MarketingPage = { ...base, teacherNote: { text: "A short <b>plain</b> note.", date: "2026-12-05" } };
    const html = buildMarketingPageHtml(withNote);
    expect(html).toContain('class="mp-note"');
    expect(html).toContain("Dave Jackson, British English teacher, 5 December 2026");
    expect(html).toContain("A short &lt;b&gt;plain&lt;/b&gt; note.");
    expect(html.indexOf("mp-note")).toBeGreaterThan(html.indexOf("</header>"));
    expect(buildMarketingPageHtml(base)).not.toContain("mp-note");
    const article = marketingStructuredData(withNote).find((x: any) => x["@type"] === "Article") as any;
    expect(article.author["@type"]).toBe("Organization");
  });
});
