---
name: knowledge-analytics-engineering
description: Expert knowledge pack: analytics engineering for tiny businesses - GA4/GTM and consent mode, privacy-friendly analytics, AI-referral tracking, first-touch attribution, Calendly/Stripe as sources, product analytics and scoreboards, data quality.
user-invocable: false
---

> Researched 30 Nov 2026 by the team's research agents (sources and dates inline). Refresh quarterly (next: early March 2027); the owning specialist updates it when facts change. Claims tagged as verified, industry evidence or judgement as marked.

# Analytics Engineering and Measurement Plumbing for Two Tiny Businesses: Expert Knowledge Pack

Checked 30 Nov 2026. Evidence tags: **[V]** confirmed by a primary or official source (or several sources quoting it the same way), **[I]** industry or secondary evidence, **[J]** expert judgement. **Research limits:** WebFetch could not reach most hosts from this session, including support.google.com, plausible.io and the vendor blogs. The search budget also ran out before Stripe Payment Links and in-app AI referrer behaviour were checked. So many facts come from search-engine summaries of primary pages, not from the pages themselves. Check anything you will act on against the primary URL. The sibling packs `measurement-economics-risk.md` (small-sample decisions, unit economics) and `saas-activation.md` (activation benchmarks) are not repeated here.

---

## 1. Core mechanics: what a top practitioner knows that a generalist gets wrong

1. **At this scale, your own database and your booking tool are the measurement system. GA4 is a supporting signal.** With roughly 1 booking a month (speakwithdave) and a handful of paying accounts out of ~215 (PlanWise), every conversion is a named event that you can count by hand in Calendly, Stripe or Postgres. GA4 is good at one thing here: describing the browsing that came before a conversion. It is bad at counting conversions, because of consent, ad blockers, the Chinese firewall, bot filtering and cross-device journeys. The expert rule is that **every conversion number comes from the system of record**, and analytics tools only explain the path to it [J].

2. **Consent Mode "modelling" will not fill your gaps.** GA4 only applies behavioural modelling to consent-denied users when the property has had **≥1,000 events/day with analytics_storage denied for at least 7 days** and **≥1,000 daily users with analytics_storage granted on at least 7 of the previous 28 days**. Google also says that meeting the thresholds does not guarantee modelling [V, Google help article 11161109 as quoted in search results: https://support.google.com/analytics/answer/11161109]. Both of Dave's sites are orders of magnitude below that. In practice, a visitor who denies consent (or never answers a banner) shows up only as cookieless pings that are **not added to your standard reports**. They are not "estimated" [I, consistent across CMP vendors, e.g. https://help.cookie-script.com/en/articles/31069-google-consent-mode-and-dropout-in-users-and-sessions]. The current `GoogleAnalytics.astro` comment says EU/UK visits are "estimated, not lost". At this traffic level they are effectively lost from GA4.

3. **Attribution is a capture problem before it is a modelling problem.** Most "dark" traffic is created at capture time. Examples: no referrer from an app's in-app browser, a session-scoped store that clears when the tab closes, or a return trip through Calendly or Stripe that starts a new session from the wrong source. Fix capture (persistence, unwanted referrals, passing the source into the booking or payment system) before you think about attribution models [J].

4. **AI-assistant traffic is under-attributed in a structural way.** ChatGPT adds `utm_source=chatgpt.com` to many cited links, but not all of them. Links without it, and clicks from app webviews, fall into **Direct** [I, Seer Interactive testing, June 2025: https://www.seerinteractive.com/insights/are-ai-sites-like-chatgpt-sending-your-website-traffic]. Google AI Overviews and AI Mode clicks are counted as **Google organic** and cannot be separated in GA4 [I, multiple sources on the GA4 AI Assistant channel]. Most AI influence leaves no click at all: the user reads your name, then searches for it or types the URL later. **So the best AI-attribution instrument for a service business is a free-text "How did you hear about me?" question**, together with branded-search trends [J].

5. **GA4 does not report event parameters until you register them.** Custom parameters such as `first_source`, `first_medium` and `landing_page` on `begin_booking` are collected, but they only appear in standard reports and explorations after you register them as **custom dimensions** (Admin → Custom definitions). Registration is not retroactive [V, long-standing GA4 behaviour; J on how often this is missed]. A generalist adds the parameter and assumes it is working.

6. **Returning from a third-party domain breaks the session's source.** When Calendly redirects to `/booked`, the referrer is `calendly.com`. Unless `calendly.com` (and `checkout.stripe.com` for PlanWise) is on GA4's **List unwanted referrals** setting (Data stream → Configure tag settings), GA4 can credit the conversion to the referral domain [V, standard GA4 configuration; J on its impact here].

7. **Privacy law now separates "analytics" from "advertising" more sharply. For the UK, that matters more than cookie banners do.** Since 5 Feb 2026 the UK Data (Use and Access) Act 2025 has added a PECR exception for storage and access used only for **statistical purposes** to improve a service. The exception requires a clear opt-out, and any third party involved must act only as your processor. The ICO finalised its guidance on 29 Apr 2026 [I, https://www.cookieyes.com/blog/uk-cookie-guidance-ico-pecr/ ; https://www.privado.ai/post/uk-ico-finalizes-tracking-technologies-guidance-to-focus-enforcement-on-advertising-related-cookies ; tracker https://www.stephensonharwood.com/media/bsepxrvs/enhanced-duaa-implementation-tracker.pdf]. Commentators mostly agree that **standard GA4 probably does not qualify**, because Google is not purely a processor for GA. A first-party, aggregate-only tool more plausibly does [I, https://clickport.io/blog/privacy-analytics-uk ; mark uncertain, because the ICO has not named any tool]. EU law is unchanged: EEA visitors still need consent for non-essential storage.

8. **Bot traffic is the main source of "visits" on a new small site.** 0-second sessions from the United States, headless Chrome and link-preview fetchers outnumber humans when you have tens of visits a week. The fix is (a) a client-side filter (already in the code), (b) looking at engaged sessions rather than sessions, and (c) never using raw page views to choose between pages [J].

---

## 2. Current facts and numbers (dated, sourced)

**GA4 and Google**
- **GA4 "AI Assistant" default channel.** Since about **13 May 2026**, with rollout to most properties by early June 2026, GA4 gives sessions from recognised AI-assistant referrers medium `ai-assistant` and campaign `(ai-assistant)`, grouped as the **AI Assistant** channel. Reported members are ChatGPT, Gemini, DeepSeek, Copilot and Grok, with Claude in some reports. Several analysts say **Perplexity still lands in Referral**. The channel is **not retroactive**, and default channel groups cannot be edited, so you need a custom channel group for anything Google omits [I, https://www.searchenginejournal.com/google-analytics-adds-ai-assistant-as-default-channel-group/574974/ ; https://www.lovesdata.com/blog/google-analytics-ai-traffic/ ; https://www.gaoptimizer.com/blog/ga4-ai-assistant-channel/]. AI Overviews and AI Mode stay in Organic Search.
- **Consent-mode modelling thresholds:** 1,000 denied events/day for 7 days, plus 1,000 granted daily users on 7 of 28 days [V, see §1.2].
- **Search Console and AI.** AI Mode clicks and impressions are counted in the normal Performance report ("Web") and cannot be filtered out of it [I, https://www.searchenginejournal.com/google-adds-ai-mode-traffic-to-search-console-reports/549089/]. On **3 Jun 2026** Google announced **Search generative AI performance reports**: impressions only (no clicks, CTR or position) from AI Overviews and AI Mode, data from 18 May 2026, rolling out **first to a subset of UK sites** [I, https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports ; https://searchenginejournal.com/google-reports-ai-search-impressions-how-to-read-them/582824].

**Bing / Microsoft**
- **Bing Webmaster Tools "AI Performance"** has been a public preview since **10 Feb 2026**. It shows citations in Copilot, Bing AI summaries and some partner integrations: total citations, cited pages and grounding queries. It has **no clicks** and does not cover ChatGPT [I, https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview ; https://searchengineland.com/bing-webmaster-tools-ai-performance-report-468751]. A **June 2026** update added intents, topics, citation share and compare views [I, https://blogs.bing.com/search/June-2026/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare]. This is the only first-party "you were cited" data any AI vendor gives publishers.
- **Microsoft Clarity** has enforced consent signals for EEA, UK and Swiss traffic since **31 Oct 2025**. It sets no cookies there without consent, and treats consent as valid for up to 9 months [V, https://learn.microsoft.com/en-us/clarity/setup-and-installation/consent-management ; https://clarity.microsoft.com/blog/clarity-cookie-consent-update/].

**AI referral scale**
- All AI chatbots together are put at about **0.28% of total web traffic (March 2026)**, cited by Ahrefs from chatgpt-vs-google.com [I, https://ahrefs.com/blog/ai-chatbot-traffic/]. ChatGPT referral traffic grew about **206% from Jan 2025 to Jan 2026**, per Search Engine Land [I, https://searchengineland.com/chatgpt-traffic-google-study-473811]. No reliable public figure exists for **what share of ChatGPT clicks lose their UTM** [I, uncertain].

**Calendly as a data source**
- Calendly stores the five standard UTM parameters (plus `salesforce_uuid`) passed on the booking-link URL **on the invitee**. You can see them in Meetings, in webhook payloads and through the v2 API. Custom parameters are not supported. Calendly's developer FAQ says **API and webhooks work on all plans, including Free**. One third-party integration page says otherwise, and Calendly's own documentation wins [V, https://developer.calendly.com/frequently-asked-questions ; https://calendly.com/help/how-to-track-conversions-with-utm-parameters]. Check this in Dave's account before building on it.

**China**
- GreatFire listed `www.google-analytics.com/collect` as **100% disrupted** in mainland China at its last test (7 Jul 2026) [V, https://en.greatfire.org/www.google-analytics.com/collect]. Students without a VPN send no GA hits. Students with a VPN appear in GA under the VPN exit country (often the US, Hong Kong, Japan or Singapore) [J]. No source quantifies the loss [I].

**Privacy-friendly tools (prices are secondary-source and unverified, so check before buying)**
- **Cloudflare Web Analytics** is free and cookieless, but its beacon is **blocked by common blockers such as Brave and DuckDuckGo** (Cloudflare FAQ) [V, https://developers.cloudflare.com/web-analytics/faq/]. Third-party reports say it lacks custom events, UTM reporting and funnels, and that it samples over longer ranges [I, conflicting and possibly outdated: https://www.simpleanalytics.com/blog/why-simple-analytics-is-a-great-alternative-to-cloudflare-web-analytics].
- **Plausible** from about $9/month (10k pageviews). **Fathom** from about $14–15/month (100k pageviews, no free plan). **Umami Cloud** has a free/hobby tier, with Pro reported at $9–20/month; sources disagree [I, https://seline.com/blog/plausible-analytics-pricing ; https://ripples.sh/blog/best-fathom-analytics-alternatives ; https://www.dreamhost.com/guides/umami/analytics-bill-vs-umami-server/ (checked 15 Oct 2026)].
- **PostHog Cloud** free each month: **1M product-analytics events, 5k session recordings**, no card required, with per-product billing caps [I, https://posthog.com/pricing ; https://dev.to/beton/posthog-pricing-teardown-2026-57oo].
- **Server-side GTM.** Google recommends at least 2 Cloud Run instances for production, about **$90/month** baseline by a third-party estimate. Stape has a free tier of about **10k requests/month**, with paid plans reported from about $20/month [I, https://developers.google.com/tag-platform/learn/sst-fundamentals/7-planning-infrastructure ; https://usehardal.com/blog/stape-pricing].

**UK law**
- PECR "statistical purposes" exception in force from **5 Feb 2026**. ICO final storage-and-access guidance published **29 Apr 2026**. PECR maximum fines raised to **£17.5m or 4% of turnover**. Advertising purposes are **never** exempt [I, sources in §1.7].

---

## 3. Frameworks and mental models, and when each applies

**3.1 The "system of record" ladder.** For every number, name the most authoritative source and use the lower rungs only to explain it:
1. Money: Stripe (or bank / Wise for speakwithdave).
2. Commitments: Calendly invitees; Postgres `users`, `lessons`, `student_lessons`.
3. Self-reported source: a booking-form or sign-up question.
4. Captured first touch (UTM, referrer, landing page) stored **with** the conversion record.
5. Web analytics (GA4, Cloudflare) for paths, pages and channels.
6. Visibility proxies: Search Console, Bing AI Performance, AI prompt panels.

Applies always. Arguments end when two sources disagree and the higher rung wins.

**3.2 Attribution triangulation for AI.** No single method sees AI influence, so use four and read them together: (a) **referrer/UTM** (GA4 AI Assistant channel plus a custom regex group); (b) **citation and impression telemetry** (Bing AI Performance, the GSC generative-AI report where available); (c) **prompt panels** (the repo's `ai-visibility.mjs`, run several times because answers vary); (d) **self-report** at conversion. Also watch (e) **branded demand**: GSC impressions for "speak with dave" or "planwise", and Direct visits to the home page. When (c) improves and (d) and (e) follow a few weeks later, that is real AI influence even if (a) stays near zero [J].

**3.3 First touch, last touch, both.** First touch tells you which channel to keep investing in to find people. Last touch tells you what closed them. With tens of conversions a year, **store both on the conversion record and read them as a list, not a model**. Multi-touch or data-driven models need hundreds of conversions [J].

**3.4 Event taxonomy: object_action, few events, rich properties.** Use names like `lesson_generated`, `student_added`, `lesson_marked_taught`, `subscription_started`, with properties such as level, source and is_first. Use the GA4 recommended names where GA's standard reports benefit (`sign_up`, `begin_checkout`, `purchase`). Keep a 10–20-event tracking plan in the repo. Applies to PlanWise. speakwithdave needs about 5 events [J].

**3.5 Funnel vs cohort vs state.** A **funnel** asks how many reached step k. A **cohort** asks, for the people who signed up in week W, how many reached step k by day N. A **state snapshot** asks how many are currently weekly-active teachers. PlanWise's `activation-funnel.ts` is a funnel with cohorts by sign-up window. It has no time-to-step, because it uses `EXISTS` without dates. The next level is "reached step k **within N days**", which the scoreboard already does for one step (named-student lesson within 24h) [J, grounded in the repo].

**3.6 Small-number honesty.** Show counts with the denominator ("2 of 9"), never a lone percentage. For 0 of n, the 95% upper bound is about 3/n (the "rule of three") [V, standard statistics]. For example, 0 conversions from 30 AI-referred visits is still consistent with a true rate of up to 10%. The sibling pack covers the decision rules.


---

## 4. Benchmarks: realistic numbers at this size (mostly judgement; label as such when used)

- **GA4 vs reality (speakwithdave).** Expect GA4 "users" to undercount real humans from China by most of their volume (firewall), and from the EU/UK almost completely (consent denied, no modelling). Expect it to over-count US "visits" from bots unless filtered. Cloudflare Web Analytics will usually show **more** visits than GA4 because it ignores consent and is reachable from more places. Server-side Cloudflare zone analytics will show far more again (it includes bots). A gap of 1.5–3× between the tools is normal at this size; do not try to reconcile them [J].
- **Consent acceptance (PlanWise banner, default-denied worldwide).** Opt-in rates for "Accept/Decline" bars vary widely, roughly 30–80% depending on design and region [J; no verified 2026 benchmark found]. So PlanWise GA4 probably sees only a fraction of visitors, which is another reason the Postgres scoreboard is the truth.
- **AI-assistant referrals.** For a ~57-page site with 9 Google clicks in 28 days, expect **0–5 AI-referred sessions a month** in GA4 at first. A single named booking from AI is more meaningful than any channel chart [J].
- **Booking-page conversion for a high-ticket service with a free diagnostic:** human visitors to a booking/landing page commonly convert in the low single-digit percent range [J]. At about 100 engaged visits a month, that is 1–3 bookings, which matches Dave's reality.
- **PostHog at PlanWise scale.** a few hundred accounts × about 20 events/session × a few sessions comes to a few tens of thousands of events a month, roughly 3–5% of the free 1M tier [J, arithmetic]. Cost is not the constraint; PII and maintenance are.

---

## 5. Contrarian insights / what most people get wrong

1. **"Install GA4 + GTM + server-side tagging" is wrong at this scale.** Server-side GTM costs about $90/month baseline on Cloud Run (§2). It is built to recover ad-platform conversions, and neither business buys ads. It does not legally change consent duties, and it cannot reach mainland China users any better unless the endpoint is itself reachable there. Skip GTM entirely. Hard-coded gtag events in the repo are versioned, reviewed and testable, while GTM is a second, unversioned deployment surface [J].
2. **The highest-value AI measurement costs nothing.** A required (or optional) booking question, "How did you find Dave? (e.g. ChatGPT, Google, a friend)", will identify more AI-sourced bookings than any referrer parsing, because most AI influence is clickless [J].
3. **The GA4 AI Assistant channel will make AI look smaller than it is.** It misses Perplexity (reportedly), Chinese assistants (Doubao, Kimi, Yuanbao, Qwen) and every untagged in-app click. Treat it as a floor [I/J].
4. **Session-scoped first-touch is usually worse than useless.** It is confidently wrong: anyone who returns in a new tab days later (the normal pattern for a $850 decision) is labelled "direct" [J].
5. **For PlanWise, a timestamped server-side events table beats any product-analytics SaaS.** The data that matters (lessons, students, marked taught, subscriptions) already lives in Postgres and cannot be blocked or consent-denied. PostHog adds value mainly through **session replay of onboarding**, and that can be done on a small sample with consent [J].

---

## 6. Failure modes and traps (incl. ethical, legal, platform policy)

- **PII leakage into analytics.** GA's terms prohibit sending personally identifiable information to GA [V, long-standing Google Analytics terms]. Common leaks are emails in URLs (`?email=`), student names in page titles or paths, and lesson titles that contain a student's name. PlanWise student pages (`/s/...`) correctly never load analytics. Check that page titles in the teacher app do not contain student names before you ever add PostHog or replay. Session replay must mask all inputs and student content: teachers' notes about students may concern minors [J].
- **Consent on PlanWise first-touch storage.** `pw_first_touch` is written to localStorage on the first page load, before any consent choice. PECR/ePrivacy covers *any* storage on the device, not only cookies. It is strictly first-party and used only to attribute sign-ups, so it may sit under the UK statistical-purposes exception (with opt-out) or arguably within "strictly necessary". For EEA visitors it is less clear. **Raise this with the legal-compliance review.** Do not decide it here [J, flag].
- **Time-zone geofencing is a heuristic.** speakwithdave skips session storage for `Europe/*` time zones. A UK student travelling in Asia, or a VPN user, is misclassified. That is acceptable as a cautious default but is not a legal control on its own. GA4's `region` consent defaults use Google's IP geolocation, which is a different classifier, so the two can disagree [J].
- **Outside the UK/EEA there are still rules** (Turkey's KVKK, Korea's PIPA, Japan's APPI, China's PIPL). Make sure `/privacy` names GA and Cloudflare and explains the opt-out [J; details in the legal pack].
- **Counting admin and test accounts.** Both codebases exclude admins and Dave's devices (`is_admin`, `?notrack=1`), which is good. Remaining risks: comped or manually upgraded `subscription_tier='unlimited'` accounts counted as "paying", and spam or bot registrations inflating the account denominator [J].
- **Survivorship in AI-panel tests.** A single run of `ai-visibility.mjs` (18/45) is noisy. Answers vary run to run, so compare only multi-run medians with the same prompts and models [J].

---

## 7. Signature questions this expert always asks

1. What decision will this number change, and at what threshold?
2. What is the system of record for this conversion, and does the source label travel *with* the record?
3. When was this tracking last tested end to end (DebugView, a real test booking or sign-up)?
4. What share of my real users can this tool see at all (consent, blockers, China, bots)?
5. Is this parameter registered as a custom dimension, and since when?
6. Which domains can a visitor bounce through (Calendly, Stripe, Google sign-in), and are they on the unwanted-referrals list?
7. What is n? Show me the names, not the percentage.
8. Is any personal data (email, student name, free text) reaching a third-party tool?
9. What do people *say* brought them, and does it match what the referrer says?

---

## 8. Application to Dave (ranked)

### 8A. speakwithdave.com: goal "free diagnostics booked, by source"

Grounding: `src/components/GoogleAnalytics.astro` (GA4 `G-4Q16Y5NNLT`, regional consent defaults, `begin_booking` with `first_source/first_medium/landing_page`, bot filter, `notrack`, content groups), `src/layouts/Base.astro` (sessionStorage first touch `swd-src`, its own AI and search regexes, UTMs appended to Calendly links), `src/pages/booked.astro` (`booking_complete`, Calendly redirect, "event details NOT passed"). Cloudflare Web Analytics runs through automatic injection.

1. **Add a "How did you hear about Dave?" question to the Calendly diagnostic form (optional free text, plus the hint "e.g. ChatGPT, Google, a friend"). Effort S.** This is the only instrument that captures clickless AI influence, and it lands in the system of record. *Why a big competitor can't copy it:* Preply and italki can ask too, but their answer is "the marketplace". Dave's question measures whether *he personally* is being named by AI, which is his strategy.
2. **Build a booking ledger from Calendly webhooks (`invitee.created`) to a small store (Cloudflare Worker → D1/KV or a Google Sheet), recording date, event type, utm_source/medium/campaign, country/time zone and the "heard about" answer, with no names. Effort M.** It is independent of GA, consent, ad blockers and the firewall. Check in the account that webhooks work on Dave's plan; Calendly's docs say all plans [§2]. If he doesn't want a webhook, a monthly CSV export of Meetings does the same job by hand. *Can't copy:* this is plumbing every business could build, but competitors don't need it. The advantage is that Dave can show, booking by booking, which questions and AI tools bring students.
3. **Switch first touch from sessionStorage to localStorage with a 90-day expiry (outside Europe time zones), and also record last touch. Effort S.** An $850 decision usually spans several visits, and today any return visit in a new tab becomes "direct / home". Keep the Europe exclusion. Update `/privacy`. Then `utm_source` on the Calendly link carries true first touch, and the booking ledger can store the last touch in `utm_content`.
4. **GA4 admin fixes (Dave clicks; about 10 minutes). Effort S.**
   (a) Register `first_source`, `first_medium`, `landing_page`, `from_page` and `booking_type` as event-scoped custom dimensions. Without this they cannot be reported.
   (b) Add `calendly.com` to List unwanted referrals.
   (c) Mark `booking_complete` (and `begin_booking`) as key events.
   (d) Create a custom channel group with an "AI" channel above Referral, using the same regex as `Base.astro` (chatgpt, perplexity, copilot, gemini, claude, deepseek, kimi, doubao, yuanbao, qwen and so on), so that Perplexity and the Chinese assistants are counted.
   (e) Set data retention to 14 months.
5. **Fix the misleading code comment and the mental model. Effort S.** GA4 will not "estimate" EU/UK visits at this scale, because modelling needs 1,000+ daily users [§1.2]. Use Cloudflare Web Analytics (cookieless) as the count of EU/UK and other visits that GA4 cannot see. Optional and legally lighter: since UK DUAA, a first-party cookieless counter is the clean UK option. Do not grant GA4 storage in the UK on the strength of the statistical exception, because GA4 probably fails its processor condition [§1.7].
6. **Phase 5 scorecard (mid-December): one screen, six lines, counts only. Effort S.** (1) Diagnostics booked this month, from Calendly or the ledger, with the list of sources. (2) The "heard about" answers. (3) Engaged sessions by content group, from GA4. (4) AI channel sessions, from GA4's custom group plus Cloudflare referrers. (5) Google clicks and impressions, plus branded-query impressions, from Search Console. (6) Bing indexed pages and **Bing AI Performance citations**, plus the `ai-visibility.mjs` median over 3 runs. A Google Sheet is enough; Looker Studio is optional.
7. **China visibility check. Effort S.** Compare Calendly bookings with a China time zone (`Asia/Shanghai`) against GA4 China users. A booking with no matching GA trace confirms the firewall gap. Keep Cloudflare Web Analytics on. Whether its beacon is reachable from the mainland is uncertain [J], so the booking ledger remains the truth.
8. **Warning: don't add GTM, server-side tagging, Clarity or PostHog to speakwithdave.** They add consent duties (Clarity has enforced consent since Oct 2025 [§2]) and cost, but no decision value at about 1 booking a month.

### 8B. PlanWise ESL: goal "activation from made a lesson to added a student, then paid"

Grounding: `client/index.html` (gtag `G-ZEF2MFWWF6`, all consent denied by default worldwide, `wait_for_update: 500`, accept stored in localStorage, student pages excluded), `client/src/lib/analytics.ts` (`trackEvent`, `trackEventThen` before the Stripe redirect, `select_promotion` CTAs), `client/src/lib/signup-source.ts` (localStorage first touch, UTMs, referrer, landing page) → `server/signup-source-schema.ts`, `server/scoreboard.ts` (bearer-token counts-only scoreboard), `server/activation-funnel.ts` (9-step funnel, 3 cohorts), `server/subscription-sync.ts` (handles `customer.subscription.*` webhooks).

1. **Record Stripe subscription events in an append-only `subscription_events` table (Stripe event id unique; type; status before and after; trialing/active; amount; created_at), written in `subscription-sync.ts`. Effort S–M.** This unblocks `paying.newSubscriptionsLast7Days` (currently `null` because no start date is stored), trial-to-paid by sign-up cohort, churn and MRR from Stripe events, and the true "paid" step. It also lets you exclude comped `unlimited` accounts, so "paying" means Stripe `active` with amount > 0. *Can't copy:* trivial for anyone, but it is the precondition for every pricing and activation decision Dave will make.
2. **Add a timestamped server-side `product_events` table (teacher_id, event, properties JSON, created_at) for about 8 activation events.** The events: `signed_up`, `lesson_generated` (is_first, level, from_library), `student_added`, `lesson_for_student`, `lesson_marked_taught`, `memory_lesson_generated`, `student_page_enabled`, `subscription_started`. Write them on the server at the same place the row is created. **Effort M.** Then the funnel gains **time-to-step** ("added a student within 3 days"), and you can see where the "made a lesson → added a student" drop happens in time. Many steps can be backfilled from existing `created_at` columns. *Can't copy:* competitors have this, but Dave's specific "memory used" step measures PlanWise's unique promise. No generic tool measures it.
3. **Capture the sign-up CTA, not just first touch. Effort S.** Library pages link to `/auth?register=true&source=library-topic|library-level|library-index`, but `captureFirstTouch` only reads `utm_*`, and first touch was saved on an earlier page anyway. Send `source` as a separate `signup_cta` field stored on the user. Then the scoreboard can answer which page or CTA converted, separately from which channel found them.
4. **Ask "Where did you hear about PlanWise?" on sign-up or the first dashboard visit (optional, one tap: ChatGPT/AI, Google, Facebook group, Reddit, YouTube, a colleague, Product Hunt, other). Store it in Postgres. Effort S.** This is the same logic as 8A-1, and it is essential for judging community and partner channels where links are often copied without UTMs.
5. **Accept that GA4 on PlanWise sees only consenting visitors, and use it only for public-page and library-path questions. Effort S.** Worldwide default-deny is the cautious choice for EU teachers. If Dave wants more coverage for non-EEA/UK visitors, he could mirror speakwithdave's regional default (granted outside UK/EEA/CH). That is a legal decision for the compliance review [J]. Admin fixes: add `checkout.stripe.com` and `billing.stripe.com` to unwanted referrals; mark `sign_up` and `purchase` (or `begin_checkout`) as key events; add the AI custom channel group; register `creative_slot` and `promotion_name` as custom dimensions.
6. **Data quality on the denominator. Effort S.** Add a "real account" definition to the scoreboard: email verified **or** at least 1 lesson generated, not admin, not a disposable domain. Report activation against real accounts as well as all sign-ups. At a few hundred accounts and a handful paying, a handful of spam registrations distorts every rate.
7. **Session replay only as a time-boxed research tool. Effort M; optional.** If the activation drop stays unexplained after items 1–4, run PostHog (free tier) on the teacher app for 2–4 weeks for **consented users only**. Mask all inputs and text and exclude `/s/*`. Watch 20–30 first sessions. Then switch it off. *Warning:* teachers' screens show student names and notes, possibly about minors, so masking is not optional.
8. **Keep the scoreboard endpoint the single source for weekly reviews. Effort S.** It is already well designed: counts only, constant-time token check, and tables that are optional until they exist. Add `real_accounts`, `subscription_events`-based `newSubscriptionsLast7Days`, `trialToPaid by cohort` and the "heard about" breakdown. Print a denominator next to every percentage (for example the `FastShare` object, which already carries `signups` and `madeLesson`), and never show a percentage when n < 20 [J].

### Cross-business
- **A single Monday scorecard for both businesses** (Sheet or markdown), filled from the Calendly ledger, the PlanWise scoreboard endpoint, GSC, Bing AI Performance and the AI panel. 15 minutes a week. **Effort S.**
- **A shared AI-referrer regex.** Keep one canonical list (it is currently in `Base.astro`) and reuse it in PlanWise's `scoreboard.ts` labelling (`signupSourceLabel` currently returns raw hosts) and in both GA4 custom channel groups, so "AI" means the same thing everywhere. **Effort S.**

---

## 9. Sources

- Google, Behavioral modeling for consent mode (thresholds), via search results: https://support.google.com/analytics/answer/11161109 (checked 30 Nov 2026; page not directly fetchable from this session)
- CookieScript, consent mode drop-out in users and sessions: https://help.cookie-script.com/en/articles/31069-google-consent-mode-and-dropout-in-users-and-sessions
- Search Engine Journal, GA adds AI Assistant default channel group: https://www.searchenginejournal.com/google-analytics-adds-ai-assistant-as-default-channel-group/574974/
- Loves Data, AI Assistant channel: https://www.lovesdata.com/blog/google-analytics-ai-traffic/
- GA Optimizer, GA4 AI Assistant channel: https://www.gaoptimizer.com/blog/ga4-ai-assistant-channel/
- Seer Interactive, tracking ChatGPT/Claude traffic (June 2025): https://www.seerinteractive.com/insights/are-ai-sites-like-chatgpt-sending-your-website-traffic
- Ahrefs, AI chatbot traffic (Mar 2026 share): https://ahrefs.com/blog/ai-chatbot-traffic/
- Search Engine Land, ChatGPT traffic study: https://searchengineland.com/chatgpt-traffic-google-study-473811
- Google Search Central, Search generative AI performance reports (3 Jun 2026): https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports
- Search Engine Journal, how to read AI search impressions: https://searchenginejournal.com/google-reports-ai-search-impressions-how-to-read-them/582824
- Search Engine Journal, AI Mode traffic in Search Console: https://www.searchenginejournal.com/google-adds-ai-mode-traffic-to-search-console-reports/549089/
- Bing Webmaster Blog, AI Performance public preview (Feb 2026): https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview
- Bing Search Blog, new AI visibility insights (Jun 2026): https://blogs.bing.com/search/June-2026/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare
- Search Engine Land, Bing AI Performance report: https://searchengineland.com/bing-webmaster-tools-ai-performance-report-468751
- Microsoft Learn, Clarity consent management: https://learn.microsoft.com/en-us/clarity/setup-and-installation/consent-management ; Clarity blog: https://clarity.microsoft.com/blog/clarity-cookie-consent-update/
- Calendly developer FAQ (API/webhooks on all plans): https://developer.calendly.com/frequently-asked-questions ; Calendly UTM conversion tracking: https://calendly.com/help/how-to-track-conversions-with-utm-parameters
- GreatFire, google-analytics.com/collect test (7 Jul 2026): https://en.greatfire.org/www.google-analytics.com/collect
- Cloudflare Web Analytics FAQ: https://developers.cloudflare.com/web-analytics/faq/
- Simple Analytics on Cloudflare Web Analytics limits (vendor, possibly outdated): https://www.simpleanalytics.com/blog/why-simple-analytics-is-a-great-alternative-to-cloudflare-web-analytics
- Plausible pricing summary: https://seline.com/blog/plausible-analytics-pricing ; Fathom: https://ripples.sh/blog/best-fathom-analytics-alternatives ; Umami/others: https://www.dreamhost.com/guides/umami/analytics-bill-vs-umami-server/
- PostHog pricing: https://posthog.com/pricing ; teardown: https://dev.to/beton/posthog-pricing-teardown-2026-57oo
- Google Tag Platform, server-side infrastructure costs: https://developers.google.com/tag-platform/learn/sst-fundamentals/7-planning-infrastructure ; Stape pricing summary: https://usehardal.com/blog/stape-pricing
- UK DUAA / PECR: CookieYes https://www.cookieyes.com/blog/uk-cookie-guidance-ico-pecr/ ; Privado https://www.privado.ai/post/uk-ico-finalizes-tracking-technologies-guidance-to-focus-enforcement-on-advertising-related-cookies ; Clickport https://clickport.io/blog/privacy-analytics-uk ; Stephenson Harwood DUAA tracker (27 Apr 2026) https://www.stephensonharwood.com/media/bsepxrvs/enhanced-duaa-implementation-tracker.pdf
- Repos read 30 Nov 2026: `/home/user/speakwithdave/src/components/GoogleAnalytics.astro`, `/home/user/speakwithdave/src/layouts/Base.astro`, `/home/user/speakwithdave/src/pages/booked.astro`, `/home/user/speakwithdave/team/STATUS.md`, `/home/user/fullplanwise/client/index.html`, `/home/user/fullplanwise/client/src/lib/analytics.ts`, `/home/user/fullplanwise/client/src/lib/analytics-consent.ts`, `/home/user/fullplanwise/client/src/lib/signup-source.ts`, `/home/user/fullplanwise/shared/signup-source.ts`, `/home/user/fullplanwise/server/scoreboard.ts`, `/home/user/fullplanwise/server/activation-funnel.ts`, `/home/user/fullplanwise/server/signup-source-schema.ts`, `/home/user/fullplanwise/server/subscription-sync.ts`
