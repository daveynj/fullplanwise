import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingPages } from "../shared/marketing-pages";
import { legalPages } from "../shared/legal-pages";
import { validClientRoutes } from "../shared/client-routes";
import { footer } from "../shared/homepage-content";
import { injectMarketingPrerender } from "./marketing-prerender";

const template = readFileSync("client/index.html", "utf8");

describe("privacy policy and terms", () => {
  it.each([
    ["/privacy", "Privacy policy"],
    ["/terms", "Terms of use"],
  ])("%s is prerendered for crawlers with its heading", (path, h1) => {
    const html = injectMarketingPrerender(template, path);
    expect(html).toBeTruthy();
    const doc = new DOMParser().parseFromString(html!, "text/html");
    expect(doc.querySelector("h1")?.textContent).toBe(h1);
    expect(html).toContain("Last updated 30 November 2026");
    expect(html).toContain("dave@planwiseesl.com");
  });

  it("are listed with the other public pages (sitemap) and are real client routes", () => {
    for (const page of legalPages) {
      expect(marketingPages).toContain(page);
      expect(validClientRoutes.some((re) => re.test(page.path)), page.path).toBe(true);
    }
  });

  it("are linked from the homepage footer and the public footer", () => {
    const hrefs = footer.quickLinks.map((l) => l.href);
    expect(hrefs).toContain("/privacy");
    expect(hrefs).toContain("/terms");
    const publicFooter = readFileSync("client/src/components/layout/public-footer.tsx", "utf8");
    expect(publicFooter).toContain("'/privacy'");
    expect(publicFooter).toContain("'/terms'");
  });

  it("name the real processors and the deletion route, and stay inside the copy rules", () => {
    const text = JSON.stringify(legalPages);
    for (const name of ["OpenRouter", "Replicate", "Neon", "Replit", "Stripe", "Mailchimp", "Google Analytics", "Fasthosts", "ICO", "30 days"]) {
      expect(text, name).toContain(name);
    }
    expect(text).toContain("Delete my account");
    expect(text).toContain("Cookie settings");
    expect(text).not.toMatch(/cambly/i);
    expect(text).not.toMatch(/lesson[- ]planner|lesson[- ]plan generator|lesson[- ]planning tool/i);
  });
});
