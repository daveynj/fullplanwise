// Public wording leads with one-to-one tutors. Language schools may be named
// once, lower down, never in a title, meta description, heading or first sentence.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { homepageMeta, hero } from "../shared/homepage-content";
import { marketingPageByPath, marketingPages } from "../shared/marketing-pages";
import { comparisonPages } from "../shared/comparison-pages";
import { injectLandingPrerender } from "./landing-prerender";

const template = readFileSync("client/index.html", "utf8");
const llms = readFileSync("public/llms.txt", "utf8");

describe("tutor-led public wording", () => {
  it("llms.txt first paragraph leads with tutors and does not mention schools", () => {
    const firstParagraph = llms.split(/\r?\n/).find((l) => l.startsWith("> "))!;
    expect(firstParagraph.toLowerCase()).toContain("tutor");
    expect(firstParagraph.toLowerCase()).not.toContain("school");
    expect(firstParagraph.toLowerCase()).not.toContain("small group");
  });

  it("the first line of the llms.txt 'Who it is for' section has no school", () => {
    const section = llms.split(/\r?\n## Who it is for\r?\n/)[1];
    const first = section.split(/\r?\n/).find((l) => l.trim())!;
    expect(first.toLowerCase()).toContain("tutor");
    expect(first.toLowerCase()).not.toContain("school");
  });

  it("the marketing 'Who it is for' first sentence has no school", () => {
    const all = JSON.stringify(marketingPages);
    const m = all.match(/PlanWise ESL is built for \[Cambly[^"]*?\.(?= |")/);
    expect(m).toBeTruthy();
    expect(m![0].toLowerCase()).not.toContain("school");
  });

  it("home title, meta description, badge and schema description lead with tutors", () => {
    expect(homepageMeta.title.toLowerCase()).not.toContain("school");
    expect(homepageMeta.description.toLowerCase()).not.toContain("school");
    expect(hero.heading.toLowerCase()).not.toContain("school");
    expect(hero.badge.toLowerCase()).toContain("tutor");
    const blocks = [...injectLandingPrerender(template).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((m) => JSON.parse(m[1]));
    const software = blocks.find((b) => b["@type"] === "SoftwareApplication")!;
    expect(software.description.toLowerCase()).toContain("tutor");
    expect(software.description.toLowerCase()).not.toContain("school");
    expect(software.audience.audienceType.toLowerCase()).toContain("tutor");
    expect(software.audience.audienceType.toLowerCase()).not.toContain("school");
  });

  it("the pricing heading is tutor-led", () => {
    const h1 = marketingPageByPath("/pricing")!.h1.toLowerCase();
    expect(h1).toContain("tutor");
    expect(h1).not.toContain("school");
  });

  it("comparison page titles and headings do not lead with schools", () => {
    for (const p of comparisonPages) {
      if (!/linguahouse|off2class|edio/.test(p.path)) continue;
      expect(`${p.title} ${p.h1}`.toLowerCase(), p.path).not.toContain("school");
    }
  });
});
