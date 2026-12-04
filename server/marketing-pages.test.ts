import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingPages, publicNav, renderInline, marketingPageByPath } from "../shared/marketing-pages";
import { validClientRoutes } from "../shared/client-routes";
import { injectMarketingPrerender } from "./marketing-prerender";
import { cancellingHeading, cancellingText } from "../shared/site-facts";

const template = readFileSync("client/index.html", "utf8");
const isPage = (href: string) => validClientRoutes.some((re) => re.test(href.replace(/[?#].*$/, "")));

describe("public information pages", () => {
  it("are all real client routes, and so is every navigation link", () => {
    for (const page of marketingPages) expect(isPage(page.path), page.path).toBe(true);
    for (const link of publicNav.filter((l) => !l.serverPage)) expect(isPage(link.href), link.href).toBe(true);
    // Server-rendered pages are not app routes, so the headers must not route to them in the app.
    for (const link of publicNav.filter((l) => l.serverPage)) expect(isPage(link.href), link.href).toBe(false);
    expect(publicNav.some((l) => l.href === "/conversation-questions" && l.serverPage)).toBe(true);
    expect(publicNav.some((l) => l.href === "/compare")).toBe(true);
  });

  for (const page of marketingPages) {
    describe(page.path, () => {
      const html = injectMarketingPrerender(template, page.path)!;
      const doc = new DOMParser().parseFromString(html, "text/html");

      it("serves its own title, description, canonical URL and one H1 to crawlers", () => {
        expect(doc.title).toBe(page.title);
        expect(page.description.length).toBeLessThanOrEqual(160);
        expect(doc.querySelectorAll('meta[name="description"]')).toHaveLength(1);
        expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(`https://planwiseesl.com${page.path}`);
        expect(doc.querySelectorAll("h1")).toHaveLength(1);
        expect(doc.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe(`https://planwiseesl.com${page.path}`);
      });

      it("has valid structured data, including its FAQ", () => {
        const blocks = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent!));
        const types = blocks.flatMap((b) => (b["@graph"] ? b["@graph"].map((g: any) => g["@type"]) : [b["@type"]]));
        expect(types).toContain(page.schemaType);
        expect(types).toContain("BreadcrumbList");
        if (page.faq) expect(types).toContain("FAQPage");
      });

      it("only links to pages that exist", () => {
        const text = JSON.stringify(page);
        for (const [, href] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
          if (/^(https?:|mailto:)/.test(href)) continue;
          // /conversation-questions and its topic pages are served by the server, not the app router (routes.ts).
          expect(href.startsWith("/conversation-questions") || isPage(href), href).toBe(true);
        }
        expect(isPage(page.cta.href)).toBe(true);
      });
    });
  }

  it("describes the founder with his tutoring site, so search engines connect the two", () => {
    const html = injectMarketingPrerender(template, "/about")!;
    const blocks = [...new DOMParser().parseFromString(html, "text/html").querySelectorAll('script[type="application/ld+json"]')]
      .map((s) => JSON.parse(s.textContent!));
    const aboutPage = blocks.find((b) => b["@type"] === "AboutPage");
    expect(aboutPage.mainEntity.name).toBe("Dave Jackson");
    expect(aboutPage.mainEntity.sameAs).toContain("https://speakwithdave.com");
    expect(html).toContain('href="https://speakwithdave.com"');
  });

  it("renders answer-first verdicts, workflow proofs, and subtle founder attribution in comparison SSR HTML", () => {
    const compareHtml = injectMarketingPrerender(template, "/compare")!;
    const compareDoc = new DOMParser().parseFromString(compareHtml, "text/html");
    expect(compareDoc.querySelector(".mp-verdict h2")?.textContent?.length).toBeGreaterThan(10);

    for (const path of [
      "/compare/engoo",
      "/compare/esl-pals",
      "/compare/breaking-news-english",
      "/compare/printdiscuss",
      "/compare/edio",
      "/compare/immerly",
      "/compare/twee",
      "/compare/esl-joy",
      "/compare/magicschool-diffit",
      "/compare/student-memory-proof",
      "/compare/fluentize",
      "/compare/esl-brains",
      "/compare/linguahouse",
      "/compare/off2class",
      "/compare/chatgpt",
    ]) {
      const html = injectMarketingPrerender(template, path)!;
      const doc = new DOMParser().parseFromString(html, "text/html");
      expect(doc.querySelector(".mp-verdict h2")?.textContent?.length).toBeGreaterThan(10);
      expect(doc.querySelectorAll("ol").length).toBeGreaterThanOrEqual(2);
      expect(html).toContain('href="https://speakwithdave.com"');
    }
  });

  it("prerenders experience-level ICP hubs (/for/new-esl-teachers and /for/experienced-esl-teachers) with verdicts and valid JSON-LD", () => {
    const publicFooter = readFileSync("client/src/components/layout/public-footer.tsx", "utf8");
    const homepageContent = readFileSync("shared/homepage-content.ts", "utf8");
    for (const path of ["/for/new-esl-teachers", "/for/experienced-esl-teachers"]) {
      const html = injectMarketingPrerender(template, path);
      expect(html, path).toBeTruthy();
      const doc = new DOMParser().parseFromString(html!, "text/html");
      expect(doc.querySelector(".mp-verdict h2")?.textContent?.length).toBeGreaterThan(10);
      expect(html).toContain('href="https://speakwithdave.com"');
      const blocks = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent!));
      expect(blocks.length).toBeGreaterThanOrEqual(1);
      expect(publicFooter).toContain(`'${path}'`);
      expect(homepageContent).toContain(`'${path}'`);
    }
  });

  it("/pricing has a short Cancelling block in the prerender, and no heading promises a refund", () => {
    const html = injectMarketingPrerender(template, "/pricing")!;
    const doc = new DOMParser().parseFromString(html, "text/html");
    const heading = [...doc.querySelectorAll("h2")].find((h) => h.textContent === cancellingHeading);
    expect(heading).toBeDefined();
    expect(html).toContain(cancellingText);
    expect(cancellingText).toBe("Cancel anytime from your account; you keep access until the end of the period you paid for. The 14-day trial needs no card, so nothing is charged unless you subscribe. We do not refund past periods.");
    for (const h of doc.querySelectorAll("h1, h2, h3")) expect(h.textContent, "heading").not.toMatch(/refund/i);
  });

  it("ignores other paths", () => {
    expect(injectMarketingPrerender(template, "/blog")).toBeNull();
    expect(marketingPageByPath("/about/")).toBeDefined();
  });

  it("escapes text before applying bold and links", () => {
    expect(renderInline('**a** <b> [x](/about) "q"')).toBe('<strong>a</strong> &lt;b&gt; <a href="/about">x</a> &quot;q&quot;');
    expect(renderInline("[x](https://example.com)")).toContain('rel="noopener noreferrer"');
  });
});
