// Cambly and Dave's own story (decided 26 Nov 2026, narrowed 29 Nov 2026).
//
// Dave is moving from platforms to private students, so Cambly stays out of
// his own story and credentials: no Cambly chat counts, no "Super Tutor"
// claims, no "Cambly founder" lines, and no line that puts Dave and Cambly
// together. Since 28 Nov Cambly tutors are an audience again, next to Preply
// and italki tutors, so "For Preply, italki and Cambly tutors" is allowed.
// The old guide address is the one other allowed mention: it 301-redirects to /guides.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "fs";
import { marketingPages } from "@shared/marketing-pages";
import { onlineTutorsPage } from "@shared/icp-pages";
import { hero } from "@shared/homepage-content";

const RETIRED_GUIDE = "/guides/cambly-feedback-score-super-tutor";

const publicCopy = [
  "public/llms.txt",
  "public/llms-full.txt",
  "shared/homepage-content.ts",
  "shared/marketing-pages.ts",
  "shared/icp-pages.ts",
  "shared/comparison-pages.ts",
  "shared/student-experience-page.ts",
  "shared/try-a-lesson-page.ts",
  "client/src/components/try-a-lesson-door.tsx",
  "server/try-a-lesson.ts",
  "shared/guides.ts",
  "shared/site-facts.ts",
  "server/landing-prerender.ts",
  "client/src/pages/buy-credits-page.tsx",
  "client/index.html",
].filter((file) => existsSync(file));

// Claims about Dave's own history with Cambly, which stay out.
const storyClaims = [
  /super tutor/i,
  /cambly founder/i,
  /founder of cambly/i,
  /cambly[^.\n]{0,40}\b(chats?|conversations?|hours|rating|reviews?)\b/i,
  /\b(chats?|hours|conversations?)\b[^.\n]{0,40}\bon cambly/i,
  /\b(taught|teaching|worked|tutored)\b[^.\n]{0,30}\b(on|for|at|with) cambly/i,
];
// The strongest story claims are checked over the WHOLE file, with no Dave word needed on the same line.
const wholeFileClaims = [
  /super tutor/i,
  /\b(taught|teaching|worked|tutored)\b[^.\n]{0,30}\b(on|for|at|with) cambly/i,
];
// A line that mentions Cambly must not also be about Dave himself (first-person forms included).
const aboutDave = /\b(Dave|Jackson|founder|I built|I have taught|I['’]ve taught|my own|my story|my students)\b|\bI\b|\bI['’](ve|m|d)\b|\bmy\b/;

describe("Cambly is an audience, not part of Dave's story", () => {
  it.each(publicCopy)("%s makes no Cambly claims about Dave", (file) => {
    const text = readFileSync(file, "utf8").split(RETIRED_GUIDE).join("");
    const lines = text.split("\n");
    for (const claim of wholeFileClaims) expect(text, `${file}: ${claim} anywhere in the file`).not.toMatch(claim);
    const daveReferences = lines.filter((line) => aboutDave.test(line)).join("\n");
    for (const claim of storyClaims) expect(daveReferences, `${file}: ${claim}`).not.toMatch(claim);
    for (const line of lines) {
      if (/cambly/i.test(line)) expect(line, `${file}: a Cambly line that is about Dave`).not.toMatch(aboutDave);
    }
  });

  it("names Cambly tutors in the homepage audience line", () => {
    expect(hero.badge).toBe("For Preply, italki and Cambly tutors, and freelance teachers");
    expect(hero.audience.join(" ")).toMatch(/Cambly/);
  });

  it("names Cambly on the general online-tutors page", () => {
    expect(onlineTutorsPage.title).toMatch(/Cambly/i);
    expect(onlineTutorsPage.description).toMatch(/Cambly/i);
    expect(onlineTutorsPage.h1).toMatch(/Cambly/i);
    expect(JSON.stringify(onlineTutorsPage)).toMatch(/Cambly/i);
  });

  it("the old Cambly guide is no longer a page", () => {
    expect(marketingPages.map((page) => page.path)).not.toContain(RETIRED_GUIDE);
  });
});
