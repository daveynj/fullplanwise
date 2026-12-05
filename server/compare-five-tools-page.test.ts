// The five-tool comparison page for one-to-one tutors: it renders in the server
// HTML with its table and a visible "Last checked" line, is listed in the hub,
// sitemap, llms.txt and the four per-tool compare pages, and keeps to the fair
// comparison rules (no price arguments, no internal notes, no stale facts).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingPages, marketingPageByPath, staticSitemapEntries } from "../shared/marketing-pages";
import { comparisonPages } from "../shared/comparison-pages";
import { validClientRoutes } from "../shared/client-routes";
import { platformDisclaimer } from "../shared/site-facts";
import { injectMarketingPrerender } from "./marketing-prerender";

const PATH = "/compare/esl-tools-for-one-to-one-tutors-2026";
const template = readFileSync("client/index.html", "utf8");
const page = marketingPageByPath(PATH)!;

describe("five-tool comparison page", () => {
  it("exists, is a real client route and has a meta description within 160 characters", () => {
    expect(page).toBeDefined();
    expect(validClientRoutes.some((re) => re.test(PATH))).toBe(true);
    expect(page.description.length).toBeLessThanOrEqual(160);
    expect(page.title).toContain("one-to-one tutors");
    expect(page.updated).toBe("2026-12-05");
  });

  it("renders its table and the visible Last checked line in the server HTML", () => {
    const html = injectMarketingPrerender(template, PATH)!;
    const doc = new DOMParser().parseFromString(html, "text/html");
    const table = doc.querySelector("table")!;
    expect(table).toBeTruthy();
    const rowNames = [...table.querySelectorAll("tbody th")].map((th) => th.textContent);
    expect(rowNames).toEqual(["PlanWise ESL", "ChatGPT", "ESL Brains", "Off2Class", "Twee"]);
    expect(doc.body.textContent).toContain("Last checked: 5 December 2026");
    expect(doc.querySelector(".mp-verdict h2")?.textContent?.length).toBeGreaterThan(10);
  });

  it("is in the sitemap with an accurate date, the hub, llms.txt and the four per-tool pages", () => {
    expect(staticSitemapEntries()).toContainEqual({ url: PATH, lastmod: "2026-12-05" });
    expect(JSON.stringify(marketingPageByPath("/compare"))).toContain(PATH);
    expect(readFileSync("public/llms.txt", "utf8")).toContain(`https://planwiseesl.com${PATH}`);
    for (const path of ["/compare/chatgpt", "/compare/esl-brains", "/compare/off2class", "/compare/twee"]) {
      expect(JSON.stringify(marketingPageByPath(path)), path).toContain(`](${PATH})`);
    }
  });

  it("carries no internal notes, price arguments or lesson-planner wording", () => {
    const text = JSON.stringify(page);
    expect(text).not.toMatch(/Review notes/i);
    expect(text).not.toMatch(/cheaper|low-cost|save money|billed annually|Paid from/i);
    expect(text).not.toMatch(/lesson[- ]planner|lesson[- ]plan generator|lesson[- ]planning tool/i);
  });

  it("carries the not-affiliated line where Cambly, Preply and italki are named", () => {
    expect(JSON.stringify(page.sections)).toMatch(/Cambly, Preply, italki/);
    expect(page.disclaimer).toContain(platformDisclaimer);
    const html = injectMarketingPrerender(template, PATH)!;
    expect(html.split(platformDisclaimer).length - 1).toBe(1);
  });
});

describe("refreshed Off2Class and Twee facts", () => {
  const text = JSON.stringify(comparisonPages);

  it("no longer carries the stale claims", () => {
    for (const stale of ["1,000+ lessons", "1,000+ browser", "WIDA", "about 45", "about 760", "adaptive CEFR", "Adaptive Placement"]) {
      expect(text, stale).not.toContain(stale);
    }
  });

  it("uses the re-checked figures, dated 5 December 2026", () => {
    const off2class = JSON.stringify(marketingPageByPath("/compare/off2class"));
    expect(off2class).toContain("1,500+");
    expect(off2class).toContain("up to 5 students");
    expect(off2class).toContain("5 December 2026");
    const twee = JSON.stringify(marketingPageByPath("/compare/twee"));
    expect(twee).toContain("over 40 individual AI tools");
    expect(twee).not.toMatch(/\b760\b/);
    expect(twee).toContain("5 Dec 2026");
  });

  it("keeps every compare page in the sitemap", () => {
    const urls = staticSitemapEntries().map((e) => e.url);
    for (const p of comparisonPages) expect(urls).toContain(p.path);
    expect(marketingPages.some((p) => p.path === PATH)).toBe(true);
  });
});
