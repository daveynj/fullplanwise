---
name: knowledge-measurement-economics-risk
description: Expert knowledge pack: deciding with tiny samples, attribution, unit economics and founder time, prioritisation, and risk/compliance (UK CAP Code, GDPR, consumer law, platform terms). Preloaded for the commercial analyst and tech lead.
user-invocable: false
---

> Researched 30 Nov 2026 by the team's research agents (sources and dates inline). Refresh quarterly (next: early March 2027); the owning specialist updates it when facts change. Claims tagged as verified, industry evidence or judgement as marked.

# Measurement, Unit Economics and Risk for Tiny Businesses: Expert Knowledge Pack

Written from the point of view of a CFO and analytics lead who advises bootstrapped founders. Checked 30 Nov 2026. Each claim is tagged as **[V]** verified against a primary or near-primary source, **[I]** industry evidence from secondary or vendor sources, or **[J]** expert judgement. I am not a lawyer. The legal points are a risk map, not legal advice.

---

## 1. Core mechanics: what a top practitioner knows that a generalist gets wrong

**1.1 At tiny volume you are measuring people, not rates.** Example: a product with a handful of paying accounts out of ~200 sign-ups has, with a flat prior, a Beta(4, 198) posterior with a mean of about 2% and a 95% credible interval of roughly **0.5%–4%** (my calculation). PlanWise's real numbers are in `team/STATUS.md` (private). The true conversion rate could therefore be eight times higher than its lower bound. A generalist optimises a rate, while an expert reads each of the a few hundred accounts as a case file: what they did, where they stopped, and what they said.

**1.2 A/B tests need volume that neither business has.** Lehr's rule of thumb for 80% power at α=0.05 is n per arm ≈ 16·p(1−p)/δ². Some worked examples [J, arithmetic]:
- Signup→paid at about 1.5%, detecting a lift to 2.1% (+50% relative): about **4,400 signups per arm**. PlanWise would need years.
- Trial→paid at 20%, detecting a lift to 30%: about **256 trials per arm**.
- speakwithdave diagnostic→purchase is already near 100%. There is nothing left to test.
Below roughly 1,000 conversions per month per variant, standard A/B testing of small UI changes is noise. Use the instruments in 3.1 instead.

**1.3 Your binding constraint decides what to measure.** For speakwithdave the constraint is getting found, because conversion after the diagnostic is near 100%. Every metric should therefore sit upstream of the diagnostic: AI mentions, branded searches, diagnostic bookings and their source. For PlanWise the constraint is activation (made a lesson → added a student), so the metrics are time-to-first-student and the share of tutors who reach a second, memory-built lesson.

**1.4 For a solo founder, CAC is founder time, not ad spend.** "Near-zero CAC" is an accounting illusion. Dave's hour has a market price of at least his teaching rate (~$34/h) and arguably his old lending-manager rate. If 40 hours of content work produce 2 students, CAC is 20 hours, about **$680**, before any cash is spent. A 25-hour package then pays back the acquisition time in roughly 20 of its 25 hours.

**1.5 Attribution is structurally broken for this audience.** Mainland China: GreatFire showed GA's `/collect` endpoint "100% disrupted" on 2026-09-28 [I], and VPN users show up as other countries. AI answers: users read a recommendation and type the URL, so it lands as "direct"; AI referrals were ~0.32% of visits in Jan–Apr 2026 (SE Ranking, 101k sites) [I]. Dark social: WeChat, LINE and KakaoTalk forwards strip referrers. So ask people, and treat analytics as a sanity check.

**1.6 Inference cost grows with usage, while price stays flat.** A $19.99 flat subscription with unlimited AI generation has a margin that depends on your heaviest 5% of users and on your provider's price list, and you control neither. Model margin per user percentile, not per average.

**1.7 Compliance risk at this size is asymmetric.** Regulator fines are unlikely. Real damage comes from Stripe reserves or termination after disputes, platform or community bans, and one screenshotted complaint (an unsupported "best" claim, an AI-polished testimonial). All are cheap to prevent and expensive to recover from.

---

## 2. Current facts and numbers (dated, sourced)

**Advertising and reviews (UK)**
- **DMCC Act 2024, Sch. 20 para 13:** fake reviews and concealed incentivised reviews have been banned outright since 6 April 2025. No harm needs to be shown, and review publishers must take "reasonable and proportionate steps" to prevent them. CMA fines go up to 10% of global turnover. Source: CMA208 guidance, 4 Apr 2025, https://assets.publishing.service.gov.uk/media/67eeb64fe9c76fa33048c790/CMA208_-_Fake_reviews_guidance.pdf [V]. The CMA ran review sweeps in 2025–26 and found firms with no review policy (Taylor Wessing, Mar 2026, https://www.taylorwessing.com/de/insights-and-events/insights/2026/03/the-cma-steps-up-its-fight-against-fake-reviews) [I].
- **CAP/ASA on AI:** there are no AI-specific CAP rules. The existing rules apply however the content was made, and the advertiser stays responsible for AI output. Implying an endorsement that does not exist is "especially problematic". Sources: ASA, https://www.asa.org.uk/news/ai-and-deepfakes-four-things-advertisers-need-to-know-before-they-hit-run.html, and Lewis Silkin, 18 Jun 2026, https://www.lewissilkin.com/insights/2026/06/18/asa-warns-on-ai-generated-content-and-deepfakes-102n4o1 [V/I].
- **CAP Code rules that matter** [V; check current text at asa.org.uk]: 3.7 substantiation held before publishing; 3.33–3.38 comparisons like-for-like and verifiable; 3.45–3.52 testimonials genuine and on file; 3.23–3.26 "free" means nothing to pay beyond unavoidable costs; material trial and auto-renewal terms must not be hidden.

**Consumer contracts**
- **UK Consumer Contracts Regulations 2013:** 14-day cancellation from contract date for services and online digital content. Services start inside it only on express request; a consumer who then cancels pays proportionately for what was supplied (reg 36). The right is lost once the service is fully performed, if acknowledged in advance. Digital content needs express consent plus acknowledgement (reg 37). https://www.legislation.gov.uk/uksi/2013/3134/regulation/37 [V].
- **DMCC subscription-contracts regime:** not yet in force. The government's response of 2 April 2026 now targets **spring 2027**, after spring 2026 and then autumn 2026. It will bring renewal reminders, easy exit and a 14-day cooling-off period at renewal. Source: Taylor Wessing, Apr 2026, https://www.taylorwessing.com/en/insights-and-events/insights/2026/04/subscription-contracts [I]. Draft regulations may already be laid; confirm on gov.uk.
- **EU "withdrawal button"** (Directive 2023/2673, new CRD Art. 11a): applies from **19 June 2026** to online distance contracts that carry a withdrawal right. Transposition is uneven across member states. Source: Hogan Lovells, https://www.hoganlovells.com/en/publications/eu-consumer-protection-law-update-new-mandatory-withdrawal-button-what-online-traders-need-to-know, and K&L Gates, Jul 2026 [I].

**Data protection and cookies**
- **UK cookies:** the Data (Use and Access) Act 2025, s.112, amends PECR reg 6 to exempt statistical analytics from consent. The visitor must get clear information and an easy way to object, and the data must not go to a third party for its own purposes. Reported commencement is **5 Feb 2026** (SI 2026/82), from secondary sources; confirm on legislation.gov.uk. Sources: Bratby Law, https://bratby.law/data-use-and-access-act-2025-commencement/, and Cookiebot [I]. The EU ePrivacy Directive has **no** such exemption, so EU visitors still need consent for non-essential storage [J, well established].
- **UK GDPR Art 8:** when an online service is offered directly to children and relies on consent, the age threshold is **13** in the UK. In the EU it is 13–16 depending on the member state. Source: ICO, https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/children-and-the-uk-gdpr/what-are-the-rules-about-an-iss-and-consent [V].
- **ICO on edtech:** whether a provider is a processor or a controller depends on actual control, not on the contract's label. In ICO audits, about 70% of edtech contracts lacked full Art 28 terms. Source: ICO, https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/the-children-s-code-and-education-technologies-edtech/ [V].

**Accessibility**
- **European Accessibility Act:** applies from 28 June 2025 and covers e-commerce services to EU consumers. Microenterprises providing services (under 10 staff and ≤€2m turnover) are exempt from service obligations. Source: Irish CCPC guidance, https://www.ccpc.ie/business/enforcement/accessibility/european-accessibility-act-guidelines-for-microenterprises/ [V]. Both businesses currently qualify for the exemption.

**Payments**
- **Stripe UK disputes:** the dispute fee is reportedly £20, plus a counter fee of £20 since June 2025 that is refunded on a win (secondary source, https://businessexpert.co.uk/payment-processing/how-chargebacks-work/) [I, verify on stripe.com/gb/pricing].
- **Card networks:** Visa VAMP adds per-dispute fees above its thresholds [I]; keep disputes under ~0.5% [J].

**AI economics**
- **Anthropic list prices** (platform.claude.com/docs/en/about-claude/pricing, checked 30 Nov 2026) [V]:

  | Model | Input / output per million tokens |
  |---|---|
  | Haiku 5.5 | $0.10 / $0.50 (prompts up to 100k tokens) |
  | Sonnet 5.5 | $2 / $10 |
  | Opus 5.5 | $4 / $20 |

  The Batch API gives 50% off. Cache hits on Sonnet/Opus 5.5 cost 0.05× the input price.
- **PlanWise's setup** (code read, `fullplanwise/server/services/openRouter.ts`) [V]: default model `z-ai/glm-5.3-flash` via OpenRouter, `max_tokens: 16384`, plus repair and expression passes per lesson and Flux/SDXL images (Runware, OpenRouter). openrouter.ai was blocked in this session, so I could not check the GLM price. **Pull the real cost per generation from the OpenRouter activity log.**

---

## 3. Frameworks and mental models, and when each applies

### 3.1 Deciding with tiny samples
- **Beta-binomial updating.** Start from a base-rate prior (tutor tools' signup→paid is typically low single digits [J]) and update it with each cohort. Report "P(new version better) = 88%", not "significant/not significant". Example: 2/20 against 5/20 converted gives P(B>A) ≈ 0.88 (my calculation): enough for a **reversible** change, too weak for an irreversible one.
- **Rule of three.** Zero events in n trials puts the 95% upper bound at about 3/n (https://en.wikipedia.org/wiki/Rule_of_three_(statistics)) [V]. Example: "0 refunds in 30 packages" means the refund rate is plausibly anywhere up to 10%.
- **Sequential testing.** Decide stopping rules in advance, for example "ship if 4 of the next 10 trial users add a student; kill if 0 of 10". This avoids peeking bias and saves months.
- **Before/after with a control.** Change one thing at a dated moment. Compare against a series that should not move: for example, PlanWise activation for signups from channel A, where the change applies, against channel B, where it does not, or this year's matching month. Log every change in a dated changelog, or the comparison is worthless.
- **Read cohorts one at a time.** Every Monday, open each new account from the week. Record its source, its first action, where it stopped, and one hypothesis. With 5–15 signups a week this takes 20 minutes and beats any funnel chart.
- **Qualitative evidence that counts:** unprompted willingness to pay; Sean Ellis's "very disappointed if it vanished?" question (directional only under 40 answers); 15-minute calls with stalled or churned users; recordings of real sessions.

### 3.2 Leading and lagging indicators
Lagging: revenue, paid hours, MRR. Leading (speakwithdave): prompt-panel mentions, long-tail impressions in Google Search Console and Bing Webmaster, diagnostic bookings, "how did you find me" answers. Leading (PlanWise): % adding a student within 7 days, % with a second same-student lesson within 14 days, weekly active tutors.

### 3.3 North-star metrics
- **speakwithdave (service): "qualified diagnostics booked per month that the founder did not initiate."** It sits upstream of the near-100% close rate, it is countable at real volumes, and it tests the AI-first thesis directly. Pair it with a guardrail: **paid hours booked in the next 30 days** (capacity and cash).
- **PlanWise (prosumer SaaS): "students who received a second memory-built lesson this week."** This is the moment the product differs from ChatGPT used by hand and from Twee. A tutor who never reaches it has not seen the product. Guardrail: inference cost per active tutor.

### 3.4 Prioritisation
- **ICE (Impact, Confidence, Ease):** fine for a solo founder ranking 10 ideas in 15 minutes. At this size, score Ease in founder-hours.
- **Cost of delay / CD3 (cost of delay divided by duration):** use it when the cost of waiting is real, for example an EU compliance date or seasonality in interview demand. Do the shortest high-value job first.
- **One-way vs two-way doors** (Bezos, 2015 shareholder letter): decide two-way doors (copy, page layout, a new lesson type) fast at ~70% confidence. Slow down with a pre-mortem for one-way doors (price cuts to existing users, free-to-paid changes, the core AI provider, data hosting, public competitor comparisons).
- **Pre-mortem** (Klein, HBR 2007): "It's December 2027 and this failed. Why?" Ten minutes, before any L-effort project.
- **Kill criteria** (Annie Duke, *Quit*, 2022): set a state and a date in advance. Example: "If, after 90 days and 12 published pages, the prompt panel shows 0 mentions and Search Console shows <50 impressions per page, stop this content cluster."

---

## 4. Benchmarks for businesses of this size

Most of these are [J] or [I]. Treat each as a range, not a target.

**PlanWise (prosumer SaaS)**

| Metric | Realistic range | Note |
|---|---|---|
| Signup→paid (opt-in trial, no card) | ~2–5% | PlanWise is below this (see STATUS.md), though the interval overlaps the range |
| Trial→paid when a card is required up front | ~30–50% of the (fewer) trial starts | |
| Monthly logo churn, solo-buyer tools at $10–30/month | 5–10% | Tutors are seasonal |
| Gross margin, AI SaaS | 70–85% | Below 60% means the pricing or the model choice is wrong |

**speakwithdave (one-to-one service)**
- Package renewal or repurchase above 40% is strong.
- Diagnostic show rate is typically 70–85%.

**Both**
- **Disputes:** under 0.3% is healthy. Above 0.75–1% starts card-network attention [I].
- **AI referral share:** 0.3% of traffic is average [I]. For a site built for AI answers, a few percent of tracked visits plus a larger "direct" share is plausible [J].

---

## 5. Contrarian insights / what most people get wrong

1. **"Data-driven" at n<100 usually means narrative-driven with a chart.** Name the decision first, then decide what evidence would change it. If nothing would, skip the measurement.
2. **Free signups are not an asset; they are a cost line.** 212 non-paying PlanWise accounts consume inference, support and possibly student-data liability. Set a generation cap on the trial and the free tier.
3. **The near-100% diagnostic close rate is a pricing signal.** If almost everyone who talks to Dave buys, demand is either very well pre-qualified or the price is below what the market will pay [J]. Test a higher price on new packages first (a two-way door, because existing students keep their current rate).
4. **Bayesian beats frequentist here because the decisions are reversible and cheap.** You need "probably better and cheap to undo", not p<0.05.
5. **"How did you find me?" outperforms GA for this audience.** A free-text, required field beats a dropdown, because dropdowns suggest answers and lose the useful detail, such as "ChatGPT said…".
6. **Compliance work reads as trust in a market of anonymous marketplace tutors.** A clear refund policy, a named UK teacher with credentials, and genuine dated reviews are marketing, not overhead.

---

## 6. Failure modes and traps (incl. ethical, legal and platform policy)

Fixes for each trap are in the risk registers in section 8.

**Advertising and claims**
- **Unsupported superlatives** ("best British tutor", "converts 100%"). CAP 3.7 needs the evidence on file before you publish.
- **Comparison pages** ("PlanWise vs Twee") need dated, like-for-like, verifiable prices and no disparagement (CAP 3.33+) [V].
- **Testimonials** must be genuine and traceable, with written permission. AI may fix typos or translate, with disclosure. It must not rewrite meaning: a review that AI "improved" and that is still shown as the customer's words is a banned fake review under the DMCC Act. Disclose any discount given for a review [V/J].
- **"Free" and trial claims** must say whether a card is needed and what happens on day 15.

**Consumer contracts**
- **14-day cancellation on packages.** A UK or EU buyer who takes 2 of 25 hours and cancels on day 10 gets a refund, minus a proportionate charge for those hours. The charge applies only if they expressly asked for lessons to start within the 14 days (reg 36) [V]. A term saying "non-refundable" does not override this.
- **Subscriptions.** Cancelling must be as easy as signing up. EU consumers have needed a withdrawal function since 19 June 2026. Sending renewal reminders now gets you ready for the DMCC regime.

**Data protection**
- **PlanWise is a processor for tutors' student data.** The tutor is the controller, so PlanWise needs an Art 28 DPA and a sub-processor list: Cloudflare, OpenRouter **and the model hosts behind it**, Runware, Stripe and email. If PlanWise reuses student data across tutors, it becomes a controller for that use [V, ICO principle].
- **Children.** Many tutors teach minors, so student pages are "likely to be accessed by children" and the ICO Children's Code applies: high-privacy defaults and no profiling [V].
- **Overseas controller.** UK GDPR Art 3(2) and EU GDPR apply to Dave from Cambodia. Art 27 may require a UK or EU representative, because systematic SaaS processing is probably not "occasional" [J].
- **China.** PIPL Art 3 claims reach as well. Enforcement against a solo tutor is improbable, so minimise the data you hold [J].
- **Cookies.** UK analytics can run without consent under the DUAA. EU visitors still need consent, or cookieless analytics. Never load ad pixels without consent.
- **Retention.** Set a period and publish it.

**Payments and platforms**
- **Stripe.** Disputes on $850 packages from foreign issuers can trigger reserves. The account entity and country must match the details you gave Stripe [J].
- **Marketplaces.** Preply can suspend or terminate tutors for taking payment or scheduling off-platform (https://preply.com/en/community-guidelines) [V]. Never solicit marketplace students, and never market PlanWise as a way off-platform. Tutor groups often ban self-promotion, and a ban loses the channel.

**AI provider dependency**
- PlanWise relies on one default model through one aggregator. The exposures are price changes, deprecations, quality drift, outages before Monday lessons, content-filter false positives, and schools asking where models are hosted.

**Accessibility and content**
- Both businesses are EAA-exempt microenterprises. WCAG 2.2 AA is still cheap, helps sell to schools, and fits the UK Equality Act duty [J].
- An AI lesson containing an error lands in front of a tutor's paying student. Disclose AI generation and keep a tutor-review step.

---

## 7. Signature questions this expert always asks

1. What decision will this number change, and what value would flip it?
2. What is the base rate for businesses like this, and how far are we from it?
3. How many *events* (not visits) do we have? Is the interval narrower than the decision threshold?
4. Is this a one-way or a two-way door? What is the cheapest reversible version?
5. What did the last 10 customers say, in their own words, about how they found us and why they paid?
6. What does one more unit cost us at the 95th-percentile user, not the average one?
7. What would make us stop, and by what date?
8. Who holds a kill switch on us (Stripe, a platform, an AI provider), and what would trigger it?

---

## 8. Application to Dave (ranked)

### 8A. speakwithdave.com

**Unit economics** [J, brief figures]: $34/h (25 h) or $40/h (10 h), minus ~3–5% card and FX fees (check Stripe UK pricing) and ~1.5–2 unpaid hours per new student (diagnostic, prep, admin): about **$31–32/h effective** on a first package. CAC = (content + outreach hours) ÷ new students, tracked monthly. LTV = price × P(repurchase) × packages, capped by calendar capacity, so pricing power matters more than volume.

**Ranked opportunities**

1. **Add "How did you find me?" (required, free text) plus first-touch capture to the diagnostic booking form.** (S) Read `document.referrer` and UTMs into hidden fields on landing. For UK visitors a first-party localStorage first-touch record is defensible under the DUAA analytics exemption, with notice and opt-out; for EU visitors pass it on the same page without storage, or ask consent. Log date, country, stated source, AI assistant named, landing page, booked, paid. Why competitors can't copy it: marketplaces own the customer, so independent tutors rarely know their sources; Dave's per-student source data compounds.
2. **Run a monthly AI-visibility prompt panel.** (S) 30 fixed long-tail questions (e.g. "British English tutor for finance job interview online") in ChatGPT, Copilot, Perplexity, Gemini and Claude, same day monthly; record named/cited and position. This is the leading indicator for the whole strategy. With ~1 page in Bing, also track Bing indexing, since Copilot and some ChatGPT search draw on it [J]. Why competitors can't copy it: Preply optimises head terms and won't track this niche.
3. **Test a price rise on new packages only.** (S, two-way door)
   - Near-100% diagnostic conversion suggests underpricing.
   - Sequential rule: raise to ~$38/h for the next 10 diagnostics. Keep the price if 7 or more buy; revert if 4 or fewer buy.
   - Why competitors can't copy it: Preply tutors compete on visible hourly price lists, while Dave's diagnostic sells on fit.
4. **Fix cancellations for UK and EU buyers.** (S) Express-request checkbox; published pro-rata formula (remaining hours × package hourly rate); a log of every lesson as dispute evidence. Marketplaces absorb disputes centrally; a solo Stripe account cannot.
5. **Clean up testimonials.** (S) Keep an evidence file (original message, date, permission); label translations; no AI rewording; publish a review policy; only provable claims ("since 2015, ~2,000 students"). Moat: a named, credentialed teacher with traceable reviews is what anonymous marketplace profiles lack.
6. **Add server-side analytics.** (S) Use Cloudflare's edge analytics (counts requests without relying on GA reaching China; Chinese reachability of Cloudflare is uncertain) and compare with Search Console. Stop treating GA as the source of truth.

**Measurement plan at real volumes (say 2–8 diagnostics a month)**
- **Weekly (15 min):** each new booking's source answer; Search Console's new queries.
- **Monthly:** prompt-panel score; Bing and Google indexed pages; diagnostics by source (AI / search / referral / unknown); paid hours booked for the next 30 days; founder hours on acquisition.
- **Quarterly:** CAC in hours; repurchase rate; apply-or-kill review of each content cluster (e.g. <50 impressions per page after 90 days and 0 panel mentions → stop).
- **Rule:** no conclusions from fewer than ~10 events; use Beta posteriors and write the number down.

**Risk register — speakwithdave**

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Chargeback or reserve on a large package | M | H | Express-request checkbox, pro-rata policy, lesson log, descriptor, refund-first |
| AI assistants stop citing small sites, or change sources | M | H | Diversify: referrals from past students, Bing indexing, a few external links/mentions, email list |
| Unsubstantiated or comparative claim complaint (ASA/CMA) | L | M | Evidence file per claim; no "best"/"cheapest" |
| Testimonial seen as fake or AI-altered (DMCC) | L | H | Original-source file, disclosure, review policy |
| GDPR (UK/EU) as an overseas controller | L | M | Privacy notice, retention schedule, minimal data, consider an Art 27 representative |
| Marketplace terms breach (if on Preply/italki) | L | H | Never solicit marketplace students off-platform |
| Single point of failure: Dave's health or capacity | M | H | Prepaid-hours liability ledger, a documented substitution and refund policy |

### 8B. PlanWise ESL

**Unit economics**
- **Revenue and payment fees:** $19.99/month; Stripe ~$0.60–1.00 per charge depending on card origin and FX [J].
- **Inference cost:** the cost per lesson is unknown to me. GLM-5.3 Flash pricing could not be fetched, so pull the actual figure from the OpenRouter logs. Each lesson involves a main call of up to 16k output tokens, plus repair and expression passes, plus any images.
- **Sensitivity at 30 lessons per paying tutor per month** [J, arithmetic]:

  | Cost per lesson (all-in) | Monthly cost per tutor | Gross margin |
  |---|---|---|
  | $0.01 | $0.30 | ~94% |
  | $0.05 (≈ Sonnet 5.5 for 4k in / 4k out ≈ $0.05) | $1.50 | ~88% |
  | $0.20 (frontier model + images + retries) | $6 | ~65% |
  | $0.50 | $15 | ~20% |

- **Trial users:** 212 non-paying accounts at, say, 5 lessons each cost the inference with no revenue against it.
- **CAC:** in founder hours, the same as speakwithdave.
- **LTV** ≈ ARPU × gross margin ÷ monthly churn. At $19 × 0.85 ÷ 0.08 ≈ **$200**.
- **Pricing power:** this comes only from the memory and continuity feature. Single-lesson generation is a commodity next to ChatGPT.

**Ranked opportunities**

1. **Make "added a student" the activation event and instrument it per account.** (S)
   - Log server-side: signup, first lesson, first student, second same-student lesson, student page opened, trial day 10, paid.
   - Every Monday, read each new cohort one account at a time and email stalled tutors a personal question.
   - Run sequential tests on onboarding changes. Example: "add your first student" becomes a required step before the first lesson. Ship if ≥4 of the next 10 signups add a student, against the current baseline.
   - Why competitors can't copy it: funded competitors run aggregate funnels; Dave, a tutor himself, can hand-hold each user.
2. **Make the north star "students receiving a second memory-built lesson per week".** (S)
   - Market it with proof: show the vocabulary carry-over.
   - Why competitors can't copy it: per-student memory is structural. Twee, ESL Brains and ChatGPT-by-hand don't own the longitudinal student record.
3. **Put a margin guardrail in place.** (S/M) Log cost per generation including retries; fair-use cap (e.g. 60 lessons/month) and trial cap (e.g. 10); a 20-lesson eval set to re-score any model switch; a tested fallback model on another provider; caching or batch for the free library. Funded rivals can subsidise usage; Dave cannot, so margin discipline is survival.
4. **Build the GDPR processor pack.** (M) DPA and sub-processor page; nickname fields and "don't enter full names" guidance; strip names before LLM calls; student pages with no trackers, unguessable links and expiry; auto-delete inactive free accounts after 12 months, with warning; export and delete buttons; pin EU/US-hosted providers on OpenRouter for UK/EU customers, or disclose where GLM is hosted. This unlocks small schools, which ask for exactly this; most AI-tutor tools are sloppy here.
5. **Get trial and cancellation compliance right.** (S) State card/no-card and the day-15 consequence on the pricing page; trial-end reminder on day 11–12; one-click cancel (Stripe Customer Portal); EU withdrawal button; pro-rata refunds within 14 days of the first charge for UK/EU consumers who did not expressly waive. Treat sole-trader tutors as consumers for safety [J]. Copyable, but it prevents chargebacks a 3-customer business cannot absorb.

**Measurement plan at real volumes (~5–20 signups a week)**
- **Weekly:** one-by-one cohort read; signup→first student (7-day) and second same-student lesson (14-day); cost per lesson; failed generations.
- **Monthly:** paying tutors; churned tutors, each interviewed; gross margin per paying tutor and at the 95th-percentile user; answers to a required "Where did you hear about PlanWise?" field.
- **Thresholds:** at a handful of paying accounts, report Beta intervals, never bare percentages. Pre-register kill criteria, e.g. "If, after onboarding v2 and 60 more signups, fewer than 15% add a student, the problem is positioning or audience, not UX."

**Risk register — PlanWise**

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| AI model price, deprecation or quality change | H | H | Eval set, fallback provider, cost logging, fair-use cap |
| Inference margin erosion from heavy or free users | M | M | Caps, cheaper model for repair passes, caching |
| Student (incl. child) data held as processor without a DPA | M | H | DPA, sub-processor list, minimisation, no names to the LLM, retention |
| Data routed to model hosts in unexpected jurisdictions | M | M | Pin providers; disclose |
| Subscription and trial complaints or chargebacks | M | M | Reminders, easy cancel, clear trial terms, EU withdrawal button |
| Harmful or wrong AI lesson content in front of students | M | M | Tutor review step, content check pass, report button, disclosure |
| Comparative-advertising complaint by a competitor | L | M | Dated, verifiable comparisons; no denigration |
| Community or platform bans for self-promotion | M | L | Value-first posts; follow group rules; never off-platform solicitation |
| Founder bandwidth split across two businesses | H | H | Shared measurement calendar; kill criteria per initiative |

---

## 9. Sources

- CMA, Fake reviews guidance CMA208 (4 Apr 2025): https://assets.publishing.service.gov.uk/media/67eeb64fe9c76fa33048c790/CMA208_-_Fake_reviews_guidance.pdf
- Taylor Wessing, CMA fake reviews enforcement (Mar 2026): https://www.taylorwessing.com/de/insights-and-events/insights/2026/03/the-cma-steps-up-its-fight-against-fake-reviews
- Taylor Wessing, Subscription regime delayed to spring 2027 (Apr 2026): https://www.taylorwessing.com/en/insights-and-events/insights/2026/04/subscription-contracts
- UK Consumer Contracts Regulations 2013, reg 37 and Part 3: https://www.legislation.gov.uk/uksi/2013/3134/regulation/37 ; https://www.legislation.gov.uk/uksi/2013/3134/part/3
- Hogan Lovells, EU withdrawal button: https://www.hoganlovells.com/en/publications/eu-consumer-protection-law-update-new-mandatory-withdrawal-button-what-online-traders-need-to-know
- K&L Gates, EU withdrawal button (Jul 2026): https://www.klgates.com/thought-leadership/New-EU-Withdrawal-Button-Requirement-Practical-Implications-and-Recommendations-for-US-and-Global-Online-Sellers-7-8-2026
- ASA, AI and deepfakes: https://www.asa.org.uk/news/ai-and-deepfakes-four-things-advertisers-need-to-know-before-they-hit-run.html ; ASA fake consumer reviews: https://www.asa.org.uk/advice-online/fake-consumer-reviews.html
- Lewis Silkin, ASA warns on AI content (18 Jun 2026): https://www.lewissilkin.com/insights/2026/06/18/asa-warns-on-ai-generated-content-and-deepfakes-102n4o1
- Bratby Law, DUAA commencement: https://bratby.law/data-use-and-access-act-2025-commencement/ ; Cookiebot DUAA guide: https://www.cookiebot.com/en/uk-data-use-and-access-act-duaa/
- ICO, ISS and consent (age 13): https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/children-and-the-uk-gdpr/what-are-the-rules-about-an-iss-and-consent
- ICO, Children's code and edtech: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/the-children-s-code-and-education-technologies-edtech/
- CCPC Ireland, EAA microenterprise guidelines: https://www.ccpc.ie/business/enforcement/accessibility/european-accessibility-act-guidelines-for-microenterprises/
- Preply community guidelines: https://preply.com/en/community-guidelines
- Business Expert, UK chargebacks 2026 (Stripe fees, secondary): https://businessexpert.co.uk/payment-processing/how-chargebacks-work/
- Anthropic pricing (checked 30 Nov 2026): https://platform.claude.com/docs/en/about-claude/pricing
- GreatFire, google-analytics.com/collect in China: https://en.greatfire.org/www.google-analytics.com/collect ; Chinafy on GA in China: https://www.chinafy.com/technology/google-analytics-china
- Paradigm Media Networks, AI search statistics 2026 (aggregates SE Ranking, Pew, Ahrefs): https://paradigmmedianetworks.com/ai-search-statistics-2026/
- Rule of three (statistics): https://en.wikipedia.org/wiki/Rule_of_three_(statistics)
- Frameworks: Bezos 2015 Amazon shareholder letter (one/two-way doors); Klein, "Performing a Project Premortem", HBR Sept 2007; Duke, *Quit* (2022); Reinertsen, *Principles of Product Development Flow* (cost of delay / CD3); Lehr's sample-size rule (16σ²/δ²).
- Code read: `/home/user/fullplanwise/server/services/openRouter.ts` (default model `z-ai/glm-5.3-flash`, max_tokens 16384), `server/services/runware.service.ts` (Flux Schnell images).
