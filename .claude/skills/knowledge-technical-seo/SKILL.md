---
name: knowledge-technical-seo
description: Expert knowledge pack: technical SEO in 2026 - crawling, rendering and indexing (Google, Bing, AI crawlers), sitemaps, canonicals, redirects, internal linking for libraries, Core Web Vitals, Cloudflare bot settings, log analysis.
user-invocable: false
---

> Researched 30 Nov 2026 by the team's research agents (sources and dates inline). Refresh quarterly (next: early March 2027); the owning specialist updates it when facts change. Claims tagged as verified, industry evidence or judgement as marked.

# Expert knowledge pack: technical SEO for two small sites (late 2026)

Scope: (a) speakwithdave.com, an Astro static site of about 57 pages served by Cloudflare Workers static assets, with a Worker that runs first on every HTML path; (b) planwiseesl.com, an Express + React SPA on Replit that prerenders public pages on the server and has a library of about 190 lessons plus hubs. This pack complements `knowledge-ai-search-geo` and does not repeat it: it covers the plumbing underneath, not the GEO strategy.

Evidence tags: **[F]** verified fact from a primary or near-primary source; **[E]** industry evidence (studies, consistent trade reporting); **[J]** expert judgement; **[K]** well-established knowledge from before this session that I could not re-verify today. Checked 30 Nov 2026.

Research limits: Google, Cloudflare and SEJ pages and both live sites were unreachable from this session, and the shared search budget ran out. Facts from those vendors come from search snippets or trade coverage and are marked. No live header or status checks were run; section 8 lists checks to run.

---

## 1. Core mechanics: what a top practitioner knows that a generalist gets wrong

**1.1 There are four separate pipelines, and only one of them runs JavaScript well.**
- **Google** crawls the HTML and queues 200-status pages for rendering in an evergreen Chromium. It then indexes the *rendered DOM*, not the raw HTML [F/K].
- **Bing** renders with Edge but says publicly that "there are limitations to processing JavaScript at scale". A June 2026 Microsoft Q&A thread notes there is no documented way to change how Bingbot renders (https://prerender.io/blog/javascript-seo-for-bing-and-other-search-engines/; https://learn.microsoft.com/en-ca/answers/questions/5920646/bingbot-crawling-delay-and-xml-sitemap-processing) [E].
- **The AI crawlers** (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot) download JS files but do not run them. In Vercel/MERJ's crawl data, 11.5% of GPTBot's requests and 23.8% of ClaudeBot's were for JS files, and no JS was executed (https://vercel.com/blog/the-rise-of-the-ai-crawler). A Search Engine Land experiment confirmed it: content that needed JS was invisible to GPTBot and ClaudeBot (https://searchengineland.com/javascript-links-pages-invisible-ai-search-485228) [E].
- **Gemini and AI Overviews** use Google's renderer [E].

The rule that follows: **every fact, link, canonical and meta tag must be in the server HTML.** "Google renders it" covers one engine out of four.

**1.2 With a prerendered SPA, Google judges the page twice.** Google's JavaScript SEO docs were updated three times in mid-December 2025:
- Canonicalization happens "before and after rendering", so the canonical in the JS-rendered page must match the one in the raw HTML. If it can't, leave the canonical out of the raw HTML.
- A `noindex` in the raw HTML may stop rendering entirely.
- Pages with a non-200 status may skip rendering.

Sources: https://www.seroundtable.com/google-javascript-setting-canonical-40619.html ; https://www.seroundtable.com/google-render-non-200-code-40627.html ; https://searchengineland.com/google-explains-javascript-execution-on-non-200-http-status-codes-466428 [F via trade coverage of Google's changelog].

PlanWise mounts with `createRoot(...).render(<App/>)` (/home/user/fullplanwise/client/src/main.tsx). That *replaces* the prerendered markup instead of hydrating it. So what Google indexes is whatever the React tree shows when Google takes its render snapshot. If the client briefly shows a spinner, renders a different `<title>` or canonical, or fails an `/api/...` fetch during rendering, Google indexes that version while Bing and the AI bots index the server version. Parity between server HTML and client render is the single most important technical property of planwiseesl.com [J].

**1.3 Indexing is a selection step, not a backlog.** Google's official text for "Crawled – currently not indexed" is: "It may or may not be indexed in the future; no need to resubmit". John Mueller repeated on 11 Nov 2026 that both "Crawled" and "Discovered – currently not indexed" can mean Google has doubts about the site or the pages (https://www.seroundtable.com/google-crawled-discovered-currently-not-indexed-42507.html). The July 2026 Search Off the Record episode made the same point (https://seroundtable.com/google-crawled-not-indexed-quality-ai-content-41701.html) [E]. Gary Illyes said in 2024 that the overall quality of the site affects how many URLs land in that bucket (https://www.searchenginejournal.com/google-explains-crawled-not-indexed/521311/) [E].

What the two statuses mean:
- **"Discovered – not indexed" on a small, new domain** means Google has not judged the URL worth fetching yet. The inputs are link equity (internal and external), how strong the site looks overall, and server responsiveness (https://seroundtable.com/google-on-discovered-currently-not-indexed-37931.html) [E].
- **"Crawled – not indexed"** means Google fetched the page and declined it. Usually the page is too similar to something already indexed, on the site or elsewhere, or it is commodity content (Marie Haynes: https://www.mariehaynes.com/crawled-currently-not-indexed/) [E].

Neither is fixed by resubmitting.

**1.4 Crawl budget is a non-issue below roughly 10k URLs. Crawl demand is the real issue.** Google's crawl-budget guide is aimed at sites with more than about 1M pages, or more than about 10k pages that change daily [K]. Neither of Dave's sites is close. What limits a 57-page site is *demand*, meaning how much Google and Bing want the URLs, not *capacity*. Blocking `/api/` to "save crawl budget" protects nothing. Making a crawler wait 10–30 s on a Replit cold start does cost something: slow or failing responses lower a host's crawl rate [J/K].

**1.5 The CDN's decisions come before robots.txt.** Cloudflare's bot and AI-crawler controls act at the edge, before robots.txt is ever read. A robots.txt that says "Allow" proves nothing if the edge returns 403 or a challenge (https://crawlora.net/blog/cloudflare-ai-crawler-block-2026) [E]. Cloudflare's 2026 rule for mixed-purpose crawlers matters here. Googlebot, Bingbot and Applebot do both search and training, so they get the *most restrictive* rule that applies, which means a "block AI training" setting can catch them (https://arcalea.com/blog/cloudflares-new-ai-crawler ; https://webhosting.today/2026/09/11/cloudflare-changes-its-crawler-defaults-on-september-15-sites-blocking-ai-training-will-start-blocking-googlebot/) [E; sources disagree on the details, so verify in the dashboard].

**1.6 Bing behaves like a separate, more conservative engine.**
- It uses `lastmod` to decide what to recrawl, ignores `changefreq` and `priority`, and wants XML sitemaps that list only canonical URLs (Bing Webmaster blog, Jul 2025: https://blogs.bing.com/webmaster/2025/7/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search/) [F].
- It rewards accurate freshness signals, including ETags (Bing Webmaster Guidelines: https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) [F].
- IndexNow makes Bing aware of a URL, not willing to index it [E, see the GEO pack].
- Bing can stay stuck on a stale crawl record for a long time, as speakwithdave's 2006 DNS record shows (/home/user/speakwithdave/marketing/bing-support-request.md).

**1.7 Status codes and redirects carry meaning.**
- A 301 that sends many unrelated URLs to the home page or a generic hub is usually treated as a **soft 404**, so the old URL's signals are dropped, not passed on [K].
- Temporary redirects (302/307) for permanent moves leave Bing unsure which URL is canonical. Speakwithdave's Worker already fixes Cloudflare's default 307 on trailing slashes (/home/user/speakwithdave/worker/index.js).
- 503 with `Retry-After` is the right response for brief outages. A 503 that lasts days on the sitemap or the pages gets URLs dropped [K].

**1.8 Googlebot reads only the first 2 MB of each file.** Google's 31 Mar 2026 crawler post: up to 2 MB per URL, uncompressed, headers included; the rest is cut off (sources in section 2) [F via snippet]. This only matters for a big prerendered library index that inlines every lesson card plus JSON-LD.

---

## 2. Current facts and numbers (dated)

| Fact | Date | Source |
|---|---|---|
| Googlebot fetch limit is 2 MB uncompressed per URL (64 MB for PDF). It was documented as 15 MB earlier. | 31 Mar 2026 | https://developers.google.com/search/blog/2026/03/crawler-blog-post [F] |
| Google: canonical is checked before and after rendering. Raw-HTML noindex may skip rendering. Non-200 pages may not be rendered. | 15–19 Dec 2025 | seroundtable links above [F via coverage] |
| FAQ rich results stopped showing in Google from 7 May 2026. The Search Console report and Rich Results Test support were removed in June, and API support ends Aug 2026. Google says it still reads the markup for understanding. | May–Aug 2026 | https://www.seroundtable.com/google-drops-faq-rich-results-41298.html ; https://searchengineland.com/google-to-no-longer-support-faq-rich-results-476957 [E/F] |
| Removed in 2025: Course info, Estimated salary, Learning video, Special announcement, Vehicle listing (plus Book actions and Claim review). Practice Problem reporting was removed Jan 2026. | Jun 2025 – Jan 2026 | https://www.relevantaudience.com/seo/google-removes-structured-data-2025-guide-for-websites/ ; https://www.aischemagen.com/blog/google-structured-data-changes-2026 [E] |
| Core Web Vitals "good" thresholds: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, all at the 75th percentile of field data. | current | https://corewebvitals.io/core-web-vitals [E] |
| CrUX May 2026 dataset: 86.6% of origins have good INP; 55.9% pass all Core Web Vitals. | pub. 9 Jun 2026 | https://developer.chrome.com/docs/crux/release-notes [F via snippet] |
| About 88% of 42M URLs (Ahrefs) had too little CrUX data for the Core Web Vitals signal to apply. | 2025–26 | via https://www.digitalapplied.com/blog/core-web-vitals-2026 [E] |
| Cloudflare AI-crawler defaults for new zones from 15 Sep 2026: Search is allowed, Training and Agents are blocked on ad-bearing pages, and non-ad sites allow all three. "Block AI Bots" is being replaced by "Disallow AI Training". Mixed-purpose crawlers get the most restrictive rule. | announced ~1 Jul 2026, effective 15 Sep 2026 | https://arcalea.com/blog/cloudflares-new-ai-crawler ; https://scalevise.com/resources/cloudflare-ai-controls-affect-googlebot/ [E, conflicting details] |
| Cloudflare docs: verified bots are excluded by default when Bot Fight Mode blocks "definite bots". Practitioners still report search crawlers getting challenged. | 2026 | https://developers.cloudflare.com/bots/concepts/bot/verified-bots/ ; https://daily.dev/posts/how-cloudflare-bot-fight-mode-quietly-killed-our-google-rankings-lbdhmurms [F/E] |
| Bot Fight Mode on the Free plan cannot be bypassed by WAF custom rules ("skip" does not apply to it). | long-standing | [K, re-check in Cloudflare docs] |
| Cloudflare Crawler Hints is still offered (docs updated 26 Aug 2026). It sends IndexNow pings inferred from cache MISS events, with one toggle under Caching → Configuration. | Aug 2026 | https://developers.cloudflare.com/cache/about/crawler-hints/ [F via snippet] |
| Workers Logs on the Free plan: 200,000 log events per day, kept 7 days. `observability.head_sampling_rate` ranges 0–1 and defaults to 1. A newer pricing page describes 0.5 GB/day shared ingestion. | 2026 | https://developers.cloudflare.com/workers/observability/logs/workers-logs/ ; https://developers.cloudflare.com/observability/pricing/ [F via snippet, two models, check the dashboard] |
| Replit Autoscale scales to zero. The first request after idle "can take a few seconds" per the docs; third parties report 5–30 s. | 2026 | https://docs.replit.com/references/publishing/autoscale-deployments [F]; community figures [E, weak] |
| Bing: lastmod is a recrawl signal; changefreq and priority are ignored; XML is the preferred sitemap format; pair the sitemap with IndexNow. | Jul 2025 | https://blogs.bing.com/webmaster/2025/7/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search/ [F] |

---

## 3. Frameworks and mental models

**3.1 The per-URL state machine** (check per engine, per URL): *Reachable* (DNS, edge allows the bot, 200 within about 1 s) → *Discovered* (sitemap, link, IndexNow) → *Crawled* → *Rendered* (Google only) → *Canonical selected* (the engine may pick another URL) → *Indexed* → *Served*.
- Bing's "could not connect to the DNS" is a *Reachable* failure on Bing's side.
- Google's 14 lesson pages in "Discovered" are a *demand* failure.
- A PlanWise lesson indexed under the wrong canonical is a *Canonical selected* failure.

Each stage has a different fix, and fixing a later stage does nothing for an earlier one [J].

**3.2 Three views of every page.** For each template, compare (1) raw server HTML (`curl -A Googlebot`), (2) the rendered DOM (Search Console URL Inspection → View crawled page, or Bing's URL Inspection), and (3) what a non-JS AI bot sees, which is the same as (1). Any difference in title, canonical, robots, main text, internal links or JSON-LD is a bug [J]. Use this for planwiseesl.com. Astro output is static, so all three views match by construction, which is a real advantage.

**3.3 Hub economics.** A hub page earns its place when it has (a) a distinct query it can rank for, (b) enough unique content to stand alone (more than a list of cards), and (c) a job in the link graph, such as passing equity to leaf pages. Pages that fail (a) and (b) are thin and dilute site quality. Count the ratio of hub URLs to leaf URLs: when listing pages approach the number of content pages, a small site looks like a faceted-navigation crawl trap [J/K].

**3.4 Signal agreement for canonicals.** The canonical a search engine chooses comes from several signals: rel=canonical, redirects, sitemap inclusion, internal links, hreflang, HTTPS, and URL cleanliness. Point all of them at the same URL. Canonical is a hint. When the signals conflict, engines pick their own URL [K]. The cross-domain case adds one more signal: which domain is stronger. PlanWise is indexed in Bing; speakwithdave mostly is not.

**3.5 Freshness honesty.** Give `lastmod` only when the content itself changed. Send IndexNow only for URLs that changed. Show a visible "Last updated" date that matches `dateModified`. Both repos already follow this principle. Engines learn whether a site's lastmod can be trusted, and a site that cries wolf gets ignored (Bing 2023 post, above) [F].

---

## 4. Benchmarks for sites of this size (realistic)

- **Index coverage of a new domain with no links, months 1–3:** 30–60% of URLs indexed in Google is normal; one or two pages in Bing is common [J]. Speakwithdave is at 25 of 57 (44%) in Google and has only its home page in Bing as of 29 Nov (/home/user/speakwithdave/team/STATUS.md). PlanWise had about 19 pages in Google and 23 in Bing on 23–27 Nov (/home/user/fullplanwise/team/history/2026-11-30-earlier-chats.md).
- **Time to index once a page is linked from an indexed, crawled page:** Google takes days to two weeks. Bing takes one to six weeks for a domain it rates poorly [J].
- **Googlebot request volume** on a 50–300 URL site with no links: roughly 10–100 HTML fetches a day, plus a steady stream of re-fetches of robots.txt and the sitemap. Bingbot typically fetches less until the site earns links [J; measure it with logs].
- **TTFB targets:**
  - Cloudflare edge static (speakwithdave): under 100–200 ms from most of Asia, because Cloudflare has PoPs in Phnom Penh, Singapore, Tokyo, Seoul, Taipei and Hong Kong [K].
  - Replit origin (PlanWise), probably in the US: 250–400 ms of network round trip from East Asia before any server work, plus 5–30 s on a cold start [J/E].
  - Aim for under 800 ms TTFB for bots and under 2.5 s LCP on mid-range Android over 4G [K].

---

## 5. Contrarian insights / what most people get wrong

1. **"Request indexing" and resubmitting the sitemap do not fix "not indexed".** They move a URL up the crawl queue, not past the quality bar. Google's own wording says resubmitting is unnecessary. The levers are internal links from pages that are already indexed and crawled often, external links, merging near-duplicates, and making each page's main content different from everything already in the index [F/E].
2. **Prerendering is not enough if the client throws it away.** Teams prerender for SEO, then mount with `createRoot`, and Google indexes the client's version. Test the rendered DOM, not only `view-source` [J].
3. **More hub pages usually means fewer indexed pages on a small site.** Level × topic pages with three lessons each are mostly a different sort order of the same cards. Google sees many near-identical listing pages and lowers its view of the whole site. Fewer, richer hubs index better [J/K].
4. **Your robots.txt is not your crawler policy; your CDN is.** Cloudflare's settings decide what bots actually receive. Reading robots.txt alone gives a false all-clear [E].
5. **"Bing indexes Bing's way" is not a superstition.** Bing really does lean on lastmod, IndexNow, canonical-only sitemaps, charset correctness and permanent redirects more than Google does, and Dave's repo has already met real Bing bugs (the Latin-1 decoding of UTF-8 pages, the 307 trailing-slash redirects). Treat Bing as the engine that is less tolerant of mistakes [F/J].
6. **Structured data in 2026 is mainly about identity, not display.** FAQ, HowTo, Course info and Practice Problems no longer produce rich results. What still earns its place: BreadcrumbList; Organization or Person with `sameAs`; Article or WebPage `dateModified`; VideoObject only where the video is the main content; Product/Offer or SoftwareApplication with real prices. Do not chase display types that no longer exist. Do not strip valid markup either: Google says leftover markup does no harm [E].

---

## 6. Failure modes and traps

- **Cloudflare silently blocking or challenging Bingbot or Googlebot.** Causes include Bot Fight Mode (Free plan, cannot be bypassed by WAF skip rules [K]), a "Block AI training" setting that also catches mixed-purpose crawlers (2026 rule), and managed rules that flag impersonators but sometimes catch real bots (https://developers.cloudflare.com/waf/troubleshooting/fake-bot-managed-rules/) [E]. Check *Security → Events*, filtered by user agent, for any action other than allow on Googlebot or Bingbot.
- **Crawler Hints fighting the "changed pages only" IndexNow policy.** Crawler Hints pings IndexNow on cache MISS, not on content change. If it is switched on, it could resubmit pages that have not changed. Whether it fires for Workers static assets is unclear [J]. Keep it **off** while the hand-run `scripts/indexnow.mjs` is the source of truth.
- **A second copy of the site.** `*.workers.dev`, preview URLs, `www` versus apex, `http`, and the Replit default hostname (`*.replit.app`) can each be crawled. Speakwithdave has turned off workers_dev and preview_urls. Check PlanWise: whether the Replit hostname redirects to planwiseesl.com with a 301 or serves a full copy [J; not verified].
- **Redirect chains during the domain move.** A request for `talkwithdave.co.uk/esl-lessons-for-doctors/` goes Cloudflare 301 → speakwithdave.com/esl-lessons-for-doctors/ → Worker 301 (trailing slash) → _redirects 301 → /medical-professionals. That is up to three hops. Google follows up to about 10 [K], but every hop costs Bing time and trust. Map old URLs to their final destinations in one hop [J].
- **Mass redirects to the home page.** `/zh/*`, `/ja/*`, `/ko/*`, `/vi/*` → `/` and `/blog/*` → `/free-lessons` are likely to be treated as soft 404s. That is harmless, but don't expect them to pass anything. A 410 for language pages that have no equivalent is a cleaner signal [K/J].
- **lastmod tied to the wrong date.** PlanWise lesson lastmod uses `createdAt` (/home/user/fullplanwise/server/routes.ts, sitemap route). If lessons are edited, for example the planned teacher-notes rewrite, Bing never sees the change. If hub lastmod moves only because a lesson was added, that is accurate. Use `updatedAt` for lessons [F from repo / J].
- **Cold-start timeouts.** Bots that land on an idle Replit Autoscale instance can wait several seconds. Slow responses lower Google's crawl rate, and Bing's patience is lower still [J].
- **Ethics and policy:**
  - Never cloak, meaning showing bots content that users don't get. Prerendering the same content is fine. Showing bots extra text, hidden FAQs or keyword blocks is cloaking. Bing's 2026 guidelines explicitly extend abuse definitions to AI manipulation (see the GEO pack).
  - Review markup must reflect real reviews. Google does not show self-serving review stars for LocalBusiness or Organization [K].
  - Blocking AI training is a legitimate choice, but it is a business decision, and on Cloudflare in 2026 it can carry search side effects.
  - Bulk AI-generated lesson pages are allowed only if each one adds value. Google's "scaled content abuse" policy targets volume without value [K]. PlanWise's library is AI-generated, so editorial uniqueness is its legal and quality shield.

---

## 7. Signature questions this expert always asks first

1. For each engine, what do the inspection tools say about five representative URLs (home, money page, hub, leaf, a "not indexed" one), and which state-machine stage is each stuck at?
2. What does Cloudflare's *Security → Events* show for verified Googlebot and Bingbot over the last 7 days? What are Bot Fight Mode and AI Crawl Control set to?
3. Do the raw HTML and rendered DOM match on title, canonical, robots, main content, links and JSON-LD for every PlanWise template?
4. What fraction of indexable URLs are hubs or listings versus leaf content, and how many hubs have fewer than about 6 items or no unique copy?
5. Which pages are canonical, and do sitemap, internal links, redirects and canonical tags all agree, including across domains?
6. What is the bot-facing TTFB, cold and warm, from Asia and from the US?
7. Is lastmod driven by real content changes everywhere? What triggers IndexNow?
8. How many redirect hops does each legacy URL take, and does any old URL land on a 404 or on the home page?
9. What do the logs say: which URLs has Bingbot actually fetched this month?

---

## 8. Application to Dave (ranked)

### (a) speakwithdave.com

**1. Use the old domain's Bing standing to get Bing crawling the new site. [S]**
Bing had 9 talkwithdave.co.uk pages indexed (/home/user/speakwithdave/marketing/bing-support-request.md), and Bing Webmaster Tools no longer has a Site Move tool (/home/user/speakwithdave/marketing/old-site-redirect-plan.md).
- In the talkwithdave.co.uk Cloudflare zone, exempt one path, `/<key>.txt`, from the 301 rule (a Redirect Rule exception, or a tiny Worker) and serve an IndexNow key there.
- Submit the 9 indexed old URLs via IndexNow for host talkwithdave.co.uk. Bing recrawls them, sees one-hop 301s to the final speakwithdave URLs, and gains crawl paths into the new domain from URLs it already trusts.
- Also make each old URL redirect straight to its final destination, with no trailing-slash or _redirects second hop.

Why competitors can't copy it: it relies on Dave's 2015+ domain history. Preply has no equivalent move to make.

**2. Audit Cloudflare bot settings and add bot logging in the existing Worker. [S]**
- Dashboard: Bot Fight Mode **off**. AI Crawl Control: allow Search, allow OAI-SearchBot, PerplexityBot and Claude-SearchBot explicitly, and make a conscious decision about Training. On a non-ad site, allowing everything is the 2026 default [E]. Do not use any "block AI training" option until you have checked that it does not touch Bingbot or Googlebot.
- Code: the Worker already runs first on every HTML path (/home/user/speakwithdave/wrangler.jsonc). Add `"observability": {"enabled": true}` and one `console.log` line per request when the user agent matches bot patterns: path, status, UA, `request.cf.asn` (Microsoft is 8075, Google is 15169) [K]. That gives a free 7-day crawl log within the 200k/day Free quota. Verify bot identity by ASN or reverse DNS, not by UA string.

This answers "has Bingbot ever fetched /finance-professionals?" with first-party data. Big competitors already have this; for Dave it is cheap and decisive.

**3. Fix "Discovered – not indexed" with link topology, not resubmits. [S–M]**
14 lesson pages sit in Discovered, and 8 of them have only 2–3 internal links (/home/user/speakwithdave/marketing/site-audit-2026-11-28.md).
- Link each one from the indexed page with the most impressions that matches its job (finance, meetings and so on), in body copy, with descriptive anchor text.
- Make sure the PlanWise cross-links (/home/user/speakwithdave/marketing/planwise-link-brief.md) are server-rendered `<a href>` links, so Bing can follow them.
- Merge rather than add. The page freeze is correct [J].

Moat: these links come from real, topical pages about Dave's actual teaching.

**4. Keep structured data honest and identity-focused. [S]**
Keep Person, WebSite, WebPage `dateModified` and BreadcrumbList, which Base.astro already emits. Treat FAQ markup as understanding-only, since FAQ rich results ended in May 2026. Don't add Course markup expecting a rich result; that ended in 2025. Use VideoObject only if a page is mainly about the video. Rating stars on the site's own reviews won't display (self-serving rule) [K]. Effort is low and so is the impact.

**5. Mobile performance for Asian networks. [S]**
Static pages, inline CSS and a self-hosted font are already near-optimal.
- Check the intro video does not load eagerly: use `preload="none"` and a poster image.
- Keep GA from blocking rendering. It is blocked in mainland China, so treat any China bookings as coming from the Calendly links, not from GA.
- Use PageSpeed's lab data. CrUX will show "insufficient data", so don't chase scores [J].


### (b) planwiseesl.com

**1. Prove server/client parity on every public template. [M]**
Templates: lesson, level hub, topic hub, level×topic, conversation-questions, blog, marketing.
- Compare `curl` output with URL Inspection's rendered HTML for title, canonical (including the 13 cross-domain ones), robots, H1, main text and links.
- Best fix: switch to `hydrateRoot`, with initial data embedded in the HTML, so the client never shows a loading state.
- Minimum fix: the client must render identical head tags and must not show an empty or spinner state when an API call fails.

Why competitors can't copy it: this is not a moat, it is table stakes. Without it, the library's Google indexing stays at about 19 pages.

**2. Prune and enrich the hubs. [M]**
- Current hub URLs: 1 index, up to 6 level hubs, up to 32 topic hubs, every level×topic pair with 3 or more lessons (`LEVEL_TOPIC_MIN_LESSONS = 3`, /home/user/fullplanwise/shared/library-browse.ts), plus the conversation-questions pages. That is against about 190 lessons.
- Raise the level×topic minimum to about 6–8. Keep small combinations as on-page filters on the topic hub, not as URLs, or make them `noindex, follow` and leave them out of the sitemap.
- Give every surviving hub a unique intro of 100–200 words. The level-teaching notes are a start, but they repeat across topics.
- Keep the queries teachers actually search ("a1 english lesson plans for adults", per Search Console, cited in /home/user/fullplanwise/shared/library-seo.ts).

Moat: incumbents such as ESL Brains and Linguahouse have paywalled libraries. A free library with good hubs and lessons that are linked to each other, by vocabulary rather than only by topic, is hard for them to match without giving content away.

**3. Make every lesson page unique enough to clear "crawled – not indexed". [M–L]**
AI-generated lessons look alike. Add server-rendered elements that only PlanWise has:
- the vocabulary list with CEFR tags
- a "builds on / next lesson" link chain, which also strengthens the link graph
- teacher notes, which is Dave's pending rewrite
- example student questions

These have to be in the prerender, not only in the client. Moat: the memory and lesson-sequence data is PlanWise's actual product.

**4. Remove cold starts and long round trips from bot TTFB. [S–M]**
- Option 1: pay for a Reserved VM or minimum-instance deployment on Replit.
- Option 2: put planwiseesl.com behind Cloudflare and cache the public prerendered paths (`/esl-lessons*`, `/blog*`, `/conversation-questions*`, the marketing pages) at the edge with a short TTL (5–30 min) and stale-while-revalidate. Bypass cache for anything with a session cookie, plus `/api/` except the public endpoints, `/s/` and the app routes.

Cache only responses that are the same for every user. Check that no personalised HTML is cached [J]. The repo has a Cloudflare signup-gateway Worker staged but deliberately not routed (/home/user/fullplanwise/cloudflare/signup-gateway/wrangler.jsonc). Routing it needs Dave's approval.

**5. Use the right lastmod for lessons. [S]**
Use `updatedAt` for lessons, falling back to `createdAt`. Send IndexNow only when a lesson's visible content changes. Never send it for counts or reordering.

**6. Duplicate hosts and the 2 MB limit. [S]**
- Confirm the `*.replit.app` hostname 301s to planwiseesl.com or returns noindex.
- Check the size of `/esl-lessons` uncompressed. If it is heading towards about 1 MB, paginate with plain linked `?page=2` URLs that are self-canonical and crawlable, or split it by level. Never canonicalise page 2 to page 1 [K].

**7. Cross-domain canonical watch. [S, monthly]**
Covered in the GEO pack. The one technical addition: Bing's support for cross-domain canonicals is undocumented [E, weak]. Until speakwithdave's lesson pages are indexed in Bing, check monthly whether either copy is indexed.

**8. robots.txt. [S]**
The file is sensible: specific bots are named, the public API endpoints are allowed, and the app areas are disallowed. Two cautions:
- Disallowed URLs can still be indexed without content if they are linked. Use `X-Robots-Tag: noindex` on app pages, which `/s/` already does, rather than relying only on Disallow.
- Never Disallow an API path that a public page needs to render. Google cannot render content it is not allowed to fetch [K].

### Shared priority order
1. Cloudflare bot audit plus Worker bot logging (S).
2. talkwithdave IndexNow and one-hop redirects (S).
3. PlanWise parity test and hydration (M).
4. Internal links to Discovered pages (S–M).
5. Hub pruning and enrichment (M).
6. PlanWise TTFB and edge cache (S–M).
7. Lesson uniqueness (M–L).
8. lastmod and housekeeping (S).

---

## 9. Sources (checked 30 Nov 2026 unless dated)

- Google crawler limits (31 Mar 2026): https://developers.google.com/search/blog/2026/03/crawler-blog-post ; https://www.seobility.net/en/blog/google-reduces-crawl-limit-to-2-mb ; https://www.seroundtable.com/googlebot-file-limits-40876.html
- Google JS docs, Dec 2025: https://www.seroundtable.com/google-render-non-200-code-40627.html ; https://www.seroundtable.com/google-javascript-setting-canonical-40619.html ; https://searchengineland.com/google-explains-javascript-execution-on-non-200-http-status-codes-466428 ; https://developers.google.com/search/updates
- Not-indexed statuses: https://www.seroundtable.com/google-crawled-discovered-currently-not-indexed-42507.html (11 Nov 2026) ; https://seroundtable.com/google-crawled-not-indexed-quality-ai-content-41701.html (Jul 2026) ; https://www.searchenginejournal.com/google-explains-crawled-not-indexed/521311/ ; https://seroundtable.com/google-on-discovered-currently-not-indexed-37931.html ; https://www.mariehaynes.com/crawled-currently-not-indexed/
- Structured data: https://www.seroundtable.com/google-drops-faq-rich-results-41298.html ; https://searchengineland.com/google-to-no-longer-support-faq-rich-results-476957 ; https://www.relevantaudience.com/seo/google-removes-structured-data-2025-guide-for-websites/ ; https://www.aischemagen.com/blog/google-structured-data-changes-2026
- AI crawlers and JS: https://vercel.com/blog/the-rise-of-the-ai-crawler ; https://searchengineland.com/javascript-links-pages-invisible-ai-search-485228
- Bing: https://blogs.bing.com/webmaster/2025/7/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search/ ; https://blogs.bing.com/webmaster/february-2023/The-Importance-of-Setting-the-lastmod-Tag-in-Your-Sitemap ; https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a ; https://learn.microsoft.com/en-ca/answers/questions/5920646/bingbot-crawling-delay-and-xml-sitemap-processing ; https://prerender.io/blog/javascript-seo-for-bing-and-other-search-engines/ ; https://searchengineland.com/bing-still-working-on-canonical-tag-support-32163 ; https://en.wikipedia.org/wiki/IndexNow
- Cloudflare: https://arcalea.com/blog/cloudflares-new-ai-crawler ; https://webhosting.today/2026/09/11/cloudflare-changes-its-crawler-defaults-on-september-15-sites-blocking-ai-training-will-start-blocking-googlebot/ ; https://scalevise.com/resources/cloudflare-ai-controls-affect-googlebot/ ; https://crawlora.net/blog/cloudflare-ai-crawler-block-2026 ; https://developers.cloudflare.com/bots/concepts/bot/verified-bots/ ; https://developers.cloudflare.com/waf/troubleshooting/fake-bot-managed-rules/ ; https://daily.dev/posts/how-cloudflare-bot-fight-mode-quietly-killed-our-google-rankings-lbdhmurms ; https://developers.cloudflare.com/cache/about/crawler-hints/ ; https://developers.cloudflare.com/workers/observability/logs/workers-logs/ ; https://developers.cloudflare.com/observability/pricing/
- Core Web Vitals: https://corewebvitals.io/core-web-vitals ; https://developer.chrome.com/docs/crux/release-notes ; https://www.digitalapplied.com/blog/core-web-vitals-2026
- Replit: https://docs.replit.com/references/publishing/autoscale-deployments
- Dave's repos (read 30 Nov 2026): /home/user/speakwithdave/worker/index.js ; /home/user/speakwithdave/wrangler.jsonc ; /home/user/speakwithdave/astro.config.mjs ; /home/user/speakwithdave/public/_redirects ; /home/user/speakwithdave/scripts/indexnow.mjs ; /home/user/speakwithdave/scripts/sitemap-lastmod.mjs ; /home/user/speakwithdave/src/layouts/Base.astro ; /home/user/speakwithdave/team/STATUS.md ; /home/user/speakwithdave/marketing/bing-support-request.md ; /home/user/speakwithdave/marketing/old-site-redirect-plan.md ; /home/user/speakwithdave/marketing/site-audit-2026-11-28.md ; /home/user/fullplanwise/server/routes.ts ; /home/user/fullplanwise/server/lesson-prerender.ts ; /home/user/fullplanwise/client/src/main.tsx ; /home/user/fullplanwise/shared/library-browse.ts ; /home/user/fullplanwise/shared/library-seo.ts ; /home/user/fullplanwise/shared/cross-domain-canonical.ts ; /home/user/fullplanwise/public/robots.txt ; /home/user/fullplanwise/cloudflare/signup-gateway/wrangler.jsonc
