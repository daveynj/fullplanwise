---
name: knowledge-ai-search-geo
description: Expert knowledge pack: how Google, Bing, ChatGPT, Copilot, Perplexity, Gemini and Claude find, rank and cite sources in 2026, and what earns a small site or SaaS a mention. Preloaded for the search and web roles; the lead can load it for any visibility question.
user-invocable: false
---

> Researched 30 Nov 2026 by the team's research agents (sources and dates inline). Refresh quarterly (next: early March 2027); the owning specialist updates it when facts change. Claims tagged as verified, industry evidence or judgement as marked.

# Expert knowledge pack: search and AI-answer visibility (SEO + GEO), late 2026

Checked 30 Nov 2026. Labels: **[F]** verified fact (primary or multiple consistent sources), **[E]** industry evidence (vendor or single study, directional), **[J]** expert judgement. A note on method: developers.google.com and searchenginejournal.com could not be fetched from this session, so Google's own pages are cited through search-result excerpts and secondary coverage. Re-read the primary pages before quoting them to anyone.

---

## 1. Core mechanics: what a top practitioner knows that a generalist gets wrong

**1.1 AI answers are retrieval on top of search indexes. Being indexed comes first.** Every assistant that cites sources runs a search, pulls candidate pages, and lets the model write from passages of those pages. If a page is not in the index an engine retrieves from, no "GEO" will help it. The index map in late 2026:

| Assistant | Main retrieval layer | Notes |
|---|---|---|
| Microsoft Copilot, Bing AI summaries | Bing index [F] | Bing Webmaster Tools' AI Performance report shows Copilot citations and the "grounding queries" behind them (https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview, Feb 2026). |
| ChatGPT search | Bing-class third-party results plus OpenAI's own index, fed by OAI-SearchBot. The weighting is not disclosed [E] | If you block OAI-SearchBot, your pages are not shown in ChatGPT search answers (OpenAI docs as summarised at https://www.airanklab.com/blog/how-chatgpt-search-works, 2026). Some analysts saw a fallback to Google results when Bing lacked a page; this is unconfirmed (https://nagent.ai/resources/blog/does-chatgpt-use-google-or-bing-for-search). |
| Google AI Overviews, AI Mode, Gemini | Google index and Google's core ranking systems [F] | Google's May 2026 guide says the features "are rooted in our core Search ranking and quality systems". A page must be indexed and eligible for a snippet (https://developers.google.com/search/docs/fundamentals/ai-optimization-guide, via https://www.semrush.com/blog/google-publishes-generative-ai-search-guide/ and https://www.demandsphere.com/blog/google-ai-optimization-guide-ai-search-is-still-search/). |
| Perplexity | Its own index (PerplexityBot), plus live fetches by Perplexity-User. Possibly hybrid with external results [E] | It weights freshness heavily (vendor observations: https://llmpulse.ai/blog/how-perplexity-works/). |
| Claude (claude.ai web search) | Brave Search [E] | The cited results matched Brave exactly in 2025 testing (https://techcrunch.com/2025/03/21/anthropic-appears-to-be-using-brave-to-power-web-searches-for-its-claude-chatbot/; https://simonwillison.net/2025/Mar/21/anthropic-used-brave). There is no 2026 consumer-side confirmation, but Anthropic's government web-search connector does call the Brave API (https://support.claude.com/en/articles/14503775-mcp-web-search). |
| DeepSeek, Doubao, Kimi, Yuanbao, Qwen | Chinese web ecosystems. Doubao leans on ByteDance properties (25.9% of its citations) and Wenxin on Baidu (24.4%) [E] | Source: arXiv 2610.11932 (Mar 2026 data). DeepSeek has the broadest source mix (arXiv 2607.15771). |

The consequence most people miss: **a site that only Google indexes is visible only to the Google family of products.** Getting into Bing unlocks Copilot and most of ChatGPT search. Getting into Brave unlocks Claude. Getting crawled by PerplexityBot unlocks Perplexity. Speakwithdave.com has about one page in Bing, so it is effectively absent from Copilot and probably from much of ChatGPT search. That is the single largest lever available to it [J].

**1.2 "Query fan-out": the engine searches for something different from what the user typed.** AI Mode, ChatGPT and Copilot rewrite a long user question into several shorter sub-queries. Bing calls these "grounding queries", and its report shows them, though one analysis warns they are Bing's interpretation of the prompt, not the prompt itself (https://searchengineland.com/bing-webmaster-tools-ai-performance-report-468751, 2026). You therefore win long prompts by ranking for the short sub-queries they break into: "British English interview practice online", "English for finance professionals tutor". You do not need a page that repeats the long prompt [J].

**1.3 Citations and recommendations are separate outputs.** A page can be cited as evidence while the answer recommends a competitor. Wix's study found that, among listicle citations in professional services, self-promotional lists got 19.1% and third-party lists got 80.9% (https://www.ranketai.com/en/blog/deep-dive-self-promotion-listicle-ai-citation-2026-07-06, summarising Wix Studio AI Search Lab, 2026) [E]. Recommendations come from consensus across sources: the brand names that appear repeatedly in third-party lists, reviews and discussions. Your own pages mainly earn citations for facts and definitions.

**1.4 Answers are probabilistic.** SparkToro and Gumshoe ran 2,961 runs of 12 prompts across ChatGPT, Claude and Google AI. The same brand list appeared less than 1% of the time, and the same list in the same order less than 0.1% of the time. The *set* of brands was fairly stable for a given intent (https://searchengineland.com/ai-recommendation-lists-rarely-repeat-study-468076, Jan–Feb 2026) [E]. Measure the share of runs in which you are mentioned. Never measure rank.

**1.5 The language of the query changes the source pool.** Models prefer evidence written in the query's language ("linguistic nepotism", https://arxiv.org/html/2509.13930v2) [E, academic]. Weglot found that 26% of sources cited for Japanese-language questions were .jp domains, against about 1% for the same questions asked in English (https://www.weglot.com/blog/ai-search-citations-language-country, 2026) [E]. A Japanese learner asking in Japanese is drawn from a different pool than one asking in English.

---

## 2. Current facts and numbers (dated)

- **Google, May 2026.** "Optimizing your website for generative AI features on Google Search" was published 15 May 2026. Its myth-busting section says you do not need llms.txt, content "chunking", AI-specific rewriting or special schema. A direct quote: "You don't need to create new machine readable files, AI text files, markup, or Markdown to appear in generative AI search." Search Console now has a generative-AI performance report (https://developers.google.com/search/docs/fundamentals/ai-optimization-guide; https://www.searchenginejournal.com/googles-new-ai-search-guide-calls-aeo-and-geo-still-seo/575026/; https://gigazine.net/gsc_news/en/20260518-google-guide-optimizing-generative-ai/) [F via secondary coverage].
- **Bing Webmaster Guidelines, rewritten 26–27 Feb 2026.** The rewrite covers Copilot answers and explains how NOARCHIVE, NOCACHE and NOSNIPPET affect AI answers. It dropped the blunt "machine-generated content" warning in favour of a value-based standard and expanded its definitions of AI abuse (https://www.seroundtable.com/bing-webmaster-guidelines-updated-41002.html; https://www.searchenginejournal.com/bing-adds-geo-to-official-guidelines-expands-ai-abuse-definitions/568442/) [F]. Dave's own repo quotes the current text (read 29 Nov 2026): "Publishing the same or substantially similar content across multiple URLs reduces confidence", and sitemaps should "List only canonical URLs" (/home/user/fullplanwise/shared/cross-domain-canonical.ts).
- **Bing AI Performance report.** It entered public preview in Feb 2026 and covers Copilot, Bing AI summaries and some partners, but not ChatGPT. Intents, topics, citation share and competitor compare were added in Jun 2026, and query-to-page mapping is available for verified sites. It shows citations only, with no clicks (https://blogs.bing.com/search/June-2026/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare) [F].
- **Bing grounding controls.** Controls reportedly become available on 15 Dec 2026 for sites that use NoArchive/NoCache (https://seroundtable.com/microsoft-bing-ai-controls-42429.html, Oct 2026) [E, check before relying on it].
- **Google spam policies.** Scaled content abuse, site reputation abuse and expired domain abuse were introduced 5 Mar 2024 (https://developers.google.com/search/docs/essentials/spam-policies). Google posted "Update to the Site Reputation Policy" in Aug 2026 (https://developers.google.com/search/blog/2026/08/update-site-reputation-policy; I could not read the content). Manual actions for site reputation abuse are reportedly not applied for EEA users from 30 Aug 2026 (https://seroundtable.com/google-site-reputation-policy-eea-41968.html). A spam update began 24 Sep 2026 with scaled content abuse in scope (https://ppc.land/scaled-content-abuse/) [E]. Reportedly, spam policies explicitly apply to AI Overviews and AI Mode [E, no primary source found].
- **llms.txt.** Ahrefs looked at 137,210 domains (May 2026): 97% of llms.txt files received zero requests, and most requests that did arrive came from coding agents and training crawlers (https://ahrefs.com/blog/llmstxt-study/). Otterly's server logs showed 84 of 62,100+ AI-bot visits touching the file. SE Ranking (about 300k domains) found no link between having the file and being cited (via https://www.optimizely.com/field-notes/articles/does-llms-txt-work/) [E, consistent].
- **Schema.** In Ahrefs' 6M-URL analysis, cited pages were about 3 times more likely to have JSON-LD (a correlation). In its controlled test (1,885 pages that added schema between Aug 2025 and Mar 2026, against 4,000 controls), there was no citation uplift on any platform, and AI Overview citations fell 4.6% relative to controls (https://ahrefs.com/blog/schema-ai-citations/, May 2026) [E, good design]. Limitation: every page in the test was already being cited.
- **Brand mentions.** Across 75k brands, branded web mentions were the strongest correlate of AI Overview visibility (Spearman 0.664), ahead of branded anchors (0.527), branded search volume (0.392), DR (0.326), referring domains (0.295) and backlinks (0.218). About 26% of brands had zero mentions (https://ahrefs.com/blog/ai-overview-brand-correlation/) [E, correlation only].
- **Listicles.** "Best X" lists were 43.8% of pages ChatGPT cited for recommendation prompts (Ahrefs, Dec 2025, 26,283 URLs). In Wix's 1.06M citations they were 21.9% of all citations and about 40% of commercial-intent citations (Mar 2026). Evertune put them at 16.6% of more than 2M ChatGPT citations (Nov 2025–Feb 2026). Sources: https://gist.ai/blog/best-of-lists-ai-search, https://unitedpress.uk/listicle-placement-best-of-lists/ [E, definitions differ].
- **Reddit is volatile.** Promptwatch saw Reddit's share of ChatGPT Search citations fall from about 3.83% to about 0.52% between 7 and 14 Aug 2026 (−86%). Citation share moved to owned sites and review sites. Google AI Overviews declined only slowly, from about 2.5% to 2.1% (https://www.searchengineland.com/reddit-chatgpt-search-citations-fall-report-485473; https://axios.com/2026/08/20/chatgpt-reddit-citations-geo-strategy) [E].
- **Citations per answer.** One tally gives ChatGPT about 3.7, Perplexity about 20, AI Overviews 7.3 and AI Mode 6.7 (https://www.suffdigital.com/resources/data-studies/ai-citations-per-answer, Sep 2026). Another gives ChatGPT 7.9 and Perplexity 22. Overlap between engines is low, with about 11% of domains shared between ChatGPT and Perplexity [E, conflicting].
- **AI traffic is still small.** AI platforms account for 0.32% of all website traffic in 2026 against 42.75% for organic search (https://seranking.com/blog/ai-traffic-research-study/). All chatbots combined were 0.28% in Mar 2026 across 74,752 sites (https://ahrefs.com/benchmarks/ai-vs-search). ChatGPT sends about 76% of AI referrals [E].
- **Clicks under AI Overviews.** The top result's CTR is 58% lower when an AI Overview is present (Ahrefs, Dec 2025 data, published Feb 2026). Seer found −49% to −65% and Authoritas −47.5% (https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/) [E, consistent].
- **Local.** 45% of consumers now use AI tools for local recommendations (BrightLocal, https://www.brightlocal.com/research/local-ai-visibility-study/). Google Business Profile is about 28.5% of local AI citations in one BrightLocal study. Yelp has licensed its data to OpenAI (https://axios.com/2026/07/23/yelp-reviews-chatgpt-geo-partnership, Jul 2026) [E].
- **China.** A $14 vendor posting package got a planted claim cited by Doubao within one hour. DeepSeek cited none of the 10 replication topics (arXiv 2610.11932, 2026) [E, academic].
- **The GEO paper.** Aggarwal et al. (KDD 2024) reported visibility gains of "up to 40%" from adding citations, quotations and statistics, varying by domain, and up to 37% on Perplexity (https://arxiv.org/abs/2311.09735) [F]. I found no independent replication. 2026 critiques say generic rules can *harm* long-tail content, and that a single run of a stochastic engine is fragile evidence (arXiv 2607.14035 survey; https://arxiv.org/pdf/2603.09296) [E].

---

## 3. Frameworks and mental models

**3.1 The visibility funnel: Crawled → Indexed (per engine) → Retrieved for a sub-query → Passage extracted → Cited → Recommended → Clicked/remembered.** Diagnose which stage fails before choosing tactics. Speakwithdave fails at "Indexed" in Bing and Brave, so content tactics are wasted on those engines until that is fixed. PlanWise most likely fails at "Recommended", because its brand appears too rarely on third-party sites [J]. A 2026 arXiv paper fits a stage model of this kind to brand visibility (https://arxiv.org/pdf/2609.23162).

**3.2 Owned, earned, consensus.**
- Owned pages win *citations* for specific facts.
- Earned mentions (lists, reviews, forums, YouTube, directories) win *recommendations*.
- Consensus means the same claim about you in several independent places, such as "British ex-banker who teaches finance English". That consensus is what models repeat.

Use owned pages when the query is informational. Use earned mentions when it is "best X for Y" [J, supported by the Wix and Ahrefs mention data].

**3.3 The specificity ladder.** Generic head prompts like "best online English tutor" are owned by Preply, italki and Cambly lists. Each extra qualifier (British, for nurses, for UK NHS interviews, from Korea, at B2) shrinks the candidate pool. At four or five qualifiers, a page that answers exactly that question often has no competitor. Choose the rung where you can be the only exact match [J].

**3.4 Per-engine portfolio.** Treat each engine as its own channel with its own index:
- Bing: Copilot and ChatGPT.
- Google: AI Overviews, AI Mode, Gemini.
- Brave: Claude.
- Perplexity: its own index.
- Chinese engines: Zhihu, Xiaohongshu, Bilibili, Toutiao/Douyin.

Low overlap between engines means wins do not transfer automatically [E].

**3.5 Evidence grading.** Weight claims as follows: controlled experiment (the Ahrefs schema test) > large correlation study (Ahrefs 75k brands) > single-site anecdote > vendor "playbook". Most GEO advice sits at the bottom of that list [J].

---

## 4. Benchmarks for businesses of this size (realistic)

- **Traffic.** AI referrals are typically 0.3–1% of a site's visits (section 2). For a niche service site, a few AI-referred sessions a week is normal. The value is in conversion and brand recall, because people who ask a long question and get your name arrive pre-qualified [E/J].
- **Bing indexing of a new, unlinked domain.** Days to weeks once there are external links and Bing judges the site worth crawling. It can stay stuck indefinitely with zero links. A successful IndexNow submission "does not guarantee instant indexing" (Microsoft Q&A, https://learn.microsoft.com/en-us/answers/questions/5783963/bing-indexing-tools-show-conflicting-results-suppo) [E].
- **Measurement noise.** With 15 tracked prompts, one changed answer moves the mention rate by 6.7 points. With 50 prompts it moves 2 points, and with 200 prompts 0.5 points (https://gracker.ai/blog/ai-visibility-tools-pricing-compared-2026) [E]. Citations drift reportedly 40–60% per month [E]. For a binary "mentioned?" metric, the 95% margin is about ±1.96·√(p(1−p)/n). At p=0.2 and n=50 runs that is ±11 points, so 10 runs per prompt is not enough to detect anything smaller than a doubling [J, statistics].
- **Tool costs.** Otterly starts at about $29/mo for 15 prompts. Peec is about €85–95/mo for 50 prompts. Profound is mostly sales-led (sources above) [E]. Bing's AI Performance report and Google Search Console are free and use first-party data.
- **Conversion.** Dave's free diagnostic converts "almost every time" (context). A small number of AI-referred diagnostics per month would therefore be material revenue: 2 conversions at $850 is $1,700/month. That is a reasonable first target for speakwithdave [J].

---

## 5. Contrarian insights

1. **"GEO" is mostly SEO plus PR.** Google says so outright, and Bing's guidelines frame Copilot visibility as standard webmaster quality. The genuinely new parts are: multiple indexes, query fan-out, measuring brand mentions, and the outsized weight of third-party lists [F/J].
2. **llms.txt is close to irrelevant for citations.** Keep one if it costs nothing; speakwithdave already ships one in /home/user/speakwithdave/public/llms.txt. Never expect it to drive anything, and never prioritise it over Bing indexing [E, consistent].
3. **Schema does not create citations.** It still helps with eligibility for rich results, entity disambiguation (Person, Organization, `sameAs`), and pricing and FAQ clarity in the classic index. Add it for correctness, not as a GEO lever [E].
4. **Writing your own "best tutors" listicle mostly helps competitors.** In AI Overviews, self-promotional lists are often cited while the answer names someone else (about 7 in 10 cases in one unverified report). Honest comparison pages with clear criteria are fine. Ranking yourself #1 is not [E].
5. **Reddit is not a dependable lever.** Its ChatGPT share collapsed in four days in Aug 2026. Planted brand posts violate Reddit's rules and get removed. Contribute only genuine, helpful answers [E/J].
6. **Rank tracking in AI answers is noise.** Track mention share across many runs [E].
7. **Being small helps on long, specific queries.** Big platforms' pages are generic. A one-teacher site with a page on "English for Korean nurses preparing for NHS interviews" is often the only exact match [J].
8. **Freshness means real updates, not date-stamp changes.** Changing dates without changing content is a known manipulation pattern. Make substantive updates, such as a new example, a 2026 change or a new FAQ, and reflect them in `dateModified` [J].

---

## 6. Failure modes and traps

- **Scaled content abuse (Google).** This covers pages generated mainly to rank, AI-written or not, at scale with little added value. A library of about 190 AI-generated lessons is exactly the profile the policy examines. The defence is genuine use value (a lesson people can actually teach from), editorial review, unique teacher notes, and keeping thin or near-duplicate pages out of the index. A large number of pages that rank for nothing is a warning sign [F policy / J application].
- **Site reputation abuse.** Do not publish third-party or partner content on a trusted domain to borrow its ranking. Mutual guest posts between Dave's two sites, done to pump links, are a borderline pattern. Keep cross-links editorial and disclosed (the "made by the same teacher" relationship should be stated) [F/J].
- **Cross-domain duplication.** The same lesson on speakwithdave.com and planwiseesl.com splits signals, and Bing's guidelines say duplication "reduces confidence". Dave's repo already handles this: PlanWise points `rel=canonical` to speakwithdave for 13 lessons, keeps those pages indexable, and leaves them out of its sitemap and IndexNow (/home/user/fullplanwise/shared/cross-domain-canonical.ts). Canonicals are hints, not commands. Engines may still pick the stronger domain, and a canonical pointing at a page Bing has *not indexed* (speakwithdave's Bing problem) can leave neither copy in Bing. **Watch for this specifically** [J].
- **Fake reviews, sockpuppets and paid placements.** The FTC rule on fake reviews and testimonials has been in force since Oct 2024 (16 CFR Part 465). Platforms ban undisclosed self-promotion. Paid listicle placement must be disclosed. Chinese "GEO posting packages" are cheap and work on Doubao, but they are manipulation and fragile [F/E].
- **Prompt injection or hidden text aimed at LLMs.** Bing's 2026 guidelines expanded their abuse definitions to cover AI manipulation (SEJ headline). This risks demotion everywhere [E].
- **Blocking AI crawlers by accident.** Cloudflare's bot-blocking settings, including the default AI-crawler blocking on new zones, can block OAI-SearchBot, PerplexityBot or Bingbot. Check the Cloudflare dashboard as well as robots.txt. Speakwithdave's robots.txt allows everyone, but Cloudflare's managed rules operate separately [J, verify in dashboard].
- **Misreading tool output.** Vendor dashboards built on 15 prompts with one run each are mostly noise [E].
- **Engine-specific grounding opt-outs.** NOSNIPPET or NOCACHE can remove a page from AI answers. Do not set them on pages you want cited [F].

---

## 7. Signature questions this expert asks first

1. Which engines index each key URL today? Check Bing URL Inspection, Google Search Console, a `site:` search in Brave, and a live Perplexity test.
2. What are the 20–50 real prompts buyers type, in which languages, and what sub-queries do they fan out to? Bing's grounding-query report shows the second part.
3. For each prompt, who is currently recommended, and which sources are cited for them?
4. Is the brand named on any third-party page that AI cites for this category? If not, what is the cheapest legitimate way to get named?
5. Is there one page that answers each specific question better than anything else, with first-hand evidence?
6. What is the duplication map across our domains, and which URL is canonical?
7. Are any of our pages thin, near-duplicate or templated at scale?
8. How will we measure change, with how many runs per prompt, and what effect size can we actually detect?
9. Do crawler access settings (robots.txt, CDN bot rules, meta directives) match our intent per engine?
10. What does a conversion from an AI-referred visitor look like, and are we tracking it (UTMs, "how did you hear about us" on booking, referrer data)?

---

## 8. Application to Dave

### (a) speakwithdave.com: one-teacher service site (ranked)

1. **Fix Bing and Brave indexing first. [Effort M]** This is the gateway to Copilot and most of ChatGPT search, and to Claude through Brave. "Discovered but not crawled" on a new domain with 0 external links usually means Bing has the URL but judges it not worth crawling yet. Community and Microsoft answers name links, crawl history, uniqueness and internal linking as the factors. A successful IndexNow submission does not guarantee indexing (Microsoft Q&A threads, 2026; Canel 2023: "links do help big time with discovery", https://www.seroundtable.com/vlog-232-35689.html). Steps:
   - Verify the site in Bing Webmaster Tools and submit the sitemap.
   - Run URL Inspection on the 10 most important URLs and request indexing for each (there is a daily quota).
   - Confirm in Cloudflare that Bingbot is not challenged or rate-limited.
   - Get 5–15 genuine external links: the PlanWise "made by" link, a LinkedIn profile and posts, directory profiles (Preply/italki tutor profiles if he has any, the Google Business Profile, Trustpilot), guest answers on teacher and learner sites, and the alumni page of Southampton or his TEFL provider if they offer one.
   - Prune or merge any thin pages so the crawl budget goes to strong pages.

   *Moat:* none needed. This is hygiene, but it determines everything else.
2. **Own the long-tail "exact match" pages, proven with first-hand evidence. [M]** The existing role pages (finance, medical, sales, Chevening, UN competency interviews, English for working in the UK) are the right shape. Make each one the definitive answer for its sub-queries:
   - real example phrases and "mistakes my Korean/Turkish/Chinese students make";
   - a sample 25-hour plan;
   - an anonymised before-and-after;
   - a 13-year HSBC lending background stated on finance pages, as specific facts with numbers.

   This matches the GEO paper's lift from statistics and quotations, applied here to *real* content rather than generic rules. *Moat:* Preply and italki cannot write first-person banking or UK-workplace expertise. Their pages are marketplace templates.
3. **Get named on third-party lists and in reviews. [M–L, ongoing]** Recommendations follow consensus. Targets:
   - legitimate "best British English tutors", "best business English coaches" and "Chevening interview prep" roundups;
   - podcasts and blogs for international students;
   - reviews on a neutral platform (Google Business Profile, Trustpilot) from his roughly 2,000 past students, asked honestly with no incentives that need disclosure under the FTC rule;
   - YouTube: short, genuine lesson clips. YouTube dominates AI Overview citations (in 76% of AIOs in one industry study, https://babel42.io/research/ai-assistants-citations-2026) [E].

   *Moat:* incumbents have more mentions but generic ones. Dave can own mentions tied to specific niches.
4. **Native-language pages and presence for CJK and Turkish learners. [M]** Models prefer evidence in the query's language. Add carefully human-checked pages in Chinese, Japanese, Korean and Turkish explaining what lessons are and who they are for (hreflang, not machine-translated thin copies). For Chinese engines, one authentic Zhihu or Xiaohongshu presence beats paid "GEO packages". For Korea, Naver Blog matters to Korean users (expert judgement; no data was found in this research). *Moat:* marketplaces localise their UI, not niche expertise content.
5. **Entity consistency. [S]** Use one identical description everywhere: "Dave Jackson, British English teacher since 2015, former UK business-lending manager (HSBC), online conversation lessons B1+". Add Person/Organization schema with `sameAs` links to LinkedIn, YouTube and the PlanWise "about" page. This helps disambiguation, but schema alone will not create citations [E].
6. **Measure cheaply and honestly. [S]**
   - Use Bing's AI Performance report once indexed (free; shows grounding queries).
   - Use Search Console's generative-AI report.
   - Build a manual panel of 20 prompts × 4 engines × 5 runs, monthly, in English plus one CJK language, logging mentioned/cited.
   - Add a "How did you find me?" field on the booking form with an "AI assistant (which?)" option. This is the truest metric.
7. **Warnings.** Do not write a self-ranked "best tutors" list. Do not post as fake students on Reddit, Zhihu or Quora. Do not change dates for fake freshness. Local queries ("English tutor in Phnom Penh") are a different game, decided by Google Business Profile and Yelp-type sources. Only pursue them if Dave wants local students; his market is global and online [J].

### (b) planwiseesl.com: SaaS with a ~190-lesson free library

1. **Treat the library as a product, not an SEO farm. [M]** About 190 AI-generated lessons is exactly what scaled-content-abuse review targets. Steps:
   - Audit which lesson pages get impressions and clicks (Search Console and Bing).
   - Add unique human value per page: a "teacher's note" from Dave on how he ran it, timing, likely student errors, and a variation for one-to-one versus group.
   - `noindex` or consolidate near-duplicates (same topic at adjacent levels).
   - Hold back mass expansion until the existing pages show demand. A slow, curated library beats a fast, generated one.

   *Moat:* lessons that a real 2,000-student teacher has taught and annotated are hard to replicate for Twee or ChatGPT-by-hand competitors.
2. **Win the comparison and recommendation layer. [M–L]** Tutors ask "best AI lesson planner for ESL tutors", "Twee vs ESL Brains" and "AI tool that remembers student vocabulary". Steps:
   - Get listed on third-party roundups (teacher blogs, edtech directories, Product Hunt, G2/Capterra-type review sites, now that review sites gained ChatGPT share after Aug 2026).
   - Keep the honest comparison pages already in the repo (shared/comparison-pages.ts). Make them fair, with criteria, and admit where competitors are better.
   - Encourage genuine reviews from active users.

   *Moat:* the student-memory and vocabulary-continuity feature is a specific, checkable differentiator. Make it the consistent line repeated everywhere ("the lesson planner that remembers each student's vocabulary").
3. **Cross-domain duplication discipline. [S, ongoing]** The current setup (canonical to speakwithdave, excluded from the sitemap) is correct by the guidelines. Two warnings:
   - Until speakwithdave is in Bing, Bing may index *neither* copy, or ignore the hint. Check the 13 pairs in Bing URL Inspection monthly.
   - Never let the overlap grow into a mirrored library. Each site should publish distinct material.
4. **Sub-query pages for the activation drop. [S–M]** Pages answering "how to plan a 1:1 lesson that reuses last week's vocabulary" and "spaced repetition for ESL students" match tutor fan-out queries and lead naturally into the "add a student" step. That serves SEO and activation at once.
5. **Multilingual teachers. [M, later]** Many Preply and italki tutors teach from Turkey, Latin America, the Philippines and elsewhere and search in their own language. Translated landing pages for the tool, not for the library, are lower risk than translated lesson pages [J].
6. **Warnings.**
   - Do not auto-generate hundreds more public lessons for traffic.
   - Do not publish fake user reviews or seeded Reddit posts in r/ESL or r/TEFL; those communities spot and punish it.
   - Do not block OAI-SearchBot, PerplexityBot or Bingbot in Cloudflare.
   - Expect AI traffic to be under 1% of visits. Measure sign-ups by referrer and "how did you hear".

### Shared priority order (both sites)
1. Bing and Brave indexing (S–M).
2. Third-party mentions and reviews (L, compounding).
3. Specific first-hand pages (M).
4. Library quality pruning (M).
5. Native-language presence (M).
6. A measurement panel (S).
7. Schema and llms.txt hygiene (S, low impact).

---

## 9. Sources (checked 30 Nov 2026 unless dated)

- Google, Optimizing for generative AI features (15 May 2026): https://developers.google.com/search/docs/fundamentals/ai-optimization-guide; coverage: https://www.semrush.com/blog/google-publishes-generative-ai-search-guide/ ; https://www.demandsphere.com/blog/google-ai-optimization-guide-ai-search-is-still-search/ ; https://www.searchenginejournal.com/googles-new-ai-search-guide-calls-aeo-and-geo-still-seo/575026/ ; https://gigazine.net/gsc_news/en/20260518-google-guide-optimizing-generative-ai/
- Google spam policies: https://developers.google.com/search/docs/essentials/spam-policies ; site reputation update (Aug 2026): https://developers.google.com/search/blog/2026/08/update-site-reputation-policy ; EEA: https://seroundtable.com/google-site-reputation-policy-eea-41968.html ; https://ppc.land/scaled-content-abuse/
- Bing guidelines rewrite (Feb 2026): https://www.seroundtable.com/bing-webmaster-guidelines-updated-41002.html ; https://www.searchenginejournal.com/bing-adds-geo-to-official-guidelines-expands-ai-abuse-definitions/568442/
- Bing AI Performance: https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview ; https://blogs.bing.com/search/June-2026/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare ; https://searchengineland.com/bing-webmaster-tools-ai-performance-report-468751 ; grounding controls: https://seroundtable.com/microsoft-bing-ai-controls-42429.html
- Bing indexing threads: https://learn.microsoft.com/en-us/answers/questions/5783963/bing-indexing-tools-show-conflicting-results-suppo ; https://techcommunity.microsoft.com/discussions/bing/rank-math-indexnow-returns-success-but-bing-doesnt-reflect-url-submissions/4532990 ; Canel: https://www.seroundtable.com/vlog-232-35689.html ; retirement: https://www.seo-day.de/news/article/fabrice-canel-retires-from-microsoft-bing-after-legendary?lang=en
- ChatGPT search index: https://www.airanklab.com/blog/how-chatgpt-search-works ; https://nagent.ai/resources/blog/does-chatgpt-use-google-or-bing-for-search
- Claude/Brave: https://techcrunch.com/2025/03/21/anthropic-appears-to-be-using-brave-to-power-web-searches-for-its-claude-chatbot/ ; https://simonwillison.net/2025/Mar/21/anthropic-used-brave ; https://support.claude.com/en/articles/14503775-mcp-web-search
- Perplexity: https://llmpulse.ai/blog/how-perplexity-works/
- GEO paper: https://arxiv.org/abs/2311.09735 ; critiques: https://www.alphaxiv.org/abs/2607.14035 ; https://arxiv.org/pdf/2603.09296 ; stage model: https://arxiv.org/pdf/2609.23162
- llms.txt: https://ahrefs.com/blog/llmstxt-study/ ; https://www.optimizely.com/field-notes/articles/does-llms-txt-work/
- Schema: https://ahrefs.com/blog/schema-ai-citations/ ; brand mentions: https://ahrefs.com/blog/ai-overview-brand-correlation/
- Listicles: https://gist.ai/blog/best-of-lists-ai-search ; https://www.ranketai.com/en/blog/deep-dive-self-promotion-listicle-ai-citation-2026-07-06 ; https://unitedpress.uk/listicle-placement-best-of-lists/
- Variance: https://searchengineland.com/ai-recommendation-lists-rarely-repeat-study-468076 ; https://www.conductor.com/academy/ai-recommendation-consistency-analysis/
- Reddit: https://www.searchengineland.com/reddit-chatgpt-search-citations-fall-report-485473 ; https://axios.com/2026/08/20/chatgpt-reddit-citations-geo-strategy ; https://www.conductor.com/academy/reddit-ai-citation-decline/
- Citations per answer and domains: https://www.suffdigital.com/resources/data-studies/ai-citations-per-answer ; https://babel42.io/research/ai-assistants-citations-2026 ; https://www.agenzy.lt/blog/which-sources-ai-engines-cite-2026
- Traffic and CTR: https://seranking.com/blog/ai-traffic-research-study/ ; https://ahrefs.com/benchmarks/ai-vs-search ; https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/ ; https://www.seroundtable.com/google-ai-mode-ctr-42421.html
- Tools and pricing: https://gracker.ai/blog/ai-visibility-tools-pricing-compared-2026 ; https://visible.seranking.com/blog/peec-ai-alternatives/
- Local: https://www.brightlocal.com/research/local-ai-visibility-study/ ; https://brightlocal.com/research/uncovering-chatgpt-search-sources/ ; https://axios.com/2026/07/23/yelp-reviews-chatgpt-geo-partnership
- Multilingual: https://arxiv.org/html/2509.13930v2 ; https://www.weglot.com/blog/ai-search-citations-language-country ; https://www.tryprofound.com/blog/how-query-language-reshapes-ai-citations
- China: https://arxiv.org/pdf/2610.11932 ; https://arxiv.org/pdf/2607.15771 ; https://www.jademond.com/guides/chinese-geo/
- Dave's repos (local): /home/user/fullplanwise/shared/cross-domain-canonical.ts ; /home/user/speakwithdave/public/robots.txt ; /home/user/speakwithdave/public/llms.txt
