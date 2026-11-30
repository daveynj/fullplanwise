---
name: knowledge-saas-activation
description: Expert knowledge pack: product-led growth, activation, habit loops, trials vs freemium, retention benchmarks and pricing for small prosumer SaaS, applied to PlanWise. Preloaded for product, UX and analyst roles.
user-invocable: false
---

> Researched 30 Nov 2026 by the team's research agents (sources and dates inline). Refresh quarterly (next: early March 2027); the owning specialist updates it when facts change. Claims tagged as verified, industry evidence or judgement as marked.

# Expert knowledge pack: PLG activation, habit and retention for a solo-founder prosumer SaaS (applied to PlanWise ESL)

Prepared 30 Nov 2026. Evidence levels: **[V]** verified from a primary source or its official page (via search results; see note), **[I]** industry/vendor data or secondary reporting, **[J]** expert judgement. Research note: direct fetches of chartmogul.com and lennysnewsletter.com were blocked from this session's network, so figures from those sources come from search-engine extracts of their pages (dates given) and should be spot-checked against the originals before quoting publicly.

PlanWise's current numbers are private: read them in `team/STATUS.md` (git-ignored; this repo is public). Figures below that describe PlanWise are written as placeholders.

---

## 1. Core mechanics: how this really works in 2026

1. **Activation is a prediction, not a milestone.** Practitioners define activation as the earliest action that *predicts* long-term retention or payment, not "did something in the app." Reforge's model splits it into three moments: **setup** (the prerequisites are done), **aha** (the user first experiences the core value), and **habit** (the core action is repeated enough that it sticks) [I, Reforge summaries: https://hq-raydata-co.pages.dev/vault/06-reference/2026-04-03-activations-three-moments/ , retrieved 30 Nov 2026]. Classic examples: Facebook's "7 friends in 10 days", Slack's "2,000 messages per team" (widely cited; I could not re-verify the originals in this session) [I]. Most onboarding designs only for setup and stops [I, same source].

2. **For PlanWise the "made a lesson" event is a false activation.** Any AI tool, including ChatGPT, can make a decent one-off lesson. PlanWise's differentiated value is the *second* lesson for the same student that builds on that student's words. So:
   - Setup = a student exists, with a level (and ideally a next-class day).
   - Aha = the teacher sees lesson 2 for that student re-using/recycling lesson 1's words, and knows it would have taken them an hour to do by hand.
   - Habit = a memory lesson for the same student(s) in at least 3 of 4 consecutive weeks, aligned to their class schedule. [J]
   The funnel in `server/activation-funnel.ts` already has the right steps (`second_same_student`, `memory_lesson`). Treat `memory_lesson` as the activation metric and "made any lesson" as a vanity metric.

3. **Time-to-value is measured in the user's calendar, not in minutes.** PlanWise generates a lesson in 1–2 minutes, but the aha needs a *real class* to happen in between (the words only join the list when the teacher presses "We did this"). A tutor who sees a student weekly cannot reach the aha in under ~7 days, whatever the UI does. This is the single most important design constraint: trial length, emails and pricing deadlines all have to be built around the teacher's weekly class rhythm. [J]

4. **Conversion is decided early, and inactivity kills it.** ChartMogul data covering 2,500+ SaaS companies (reported by Kyle Poyar) shows ~90% of trial-to-paid conversions happen in the first month and only ~3% in months 3–6 [I, https://substack.com/@kylepoyar/note/c-126702743 , retrieved 30 Nov 2026]. The largest randomized trial-length field experiment (Yoganarasimhan, Barzegary, Pani, *Management Science* 69(6), 2023) found long stretches of inactivity at the end of a trial are associated with lower conversion, and that shorter trials maximised acquisition, retention and profit for that product [V, https://econpapers.repec.org/RePEc:inm:ormnsc:v:69:y:2023:i:6:p:3220-3240 ; working paper https://pdf.arxiv.org/pdf/2006.13420].

5. **Low price points retain terribly by default.** ChartMogul's "AI churn wave" retention report (≈3,500 companies, data to Sept 2025): products under $50/month had ~23% gross revenue retention and 32% NRR; AI-native companies had a median GRR of ~40% (up from 27% in Jan 2025 as "tourists" left) [I, https://chartmogul.com/reports/saas-retention-the-ai-churn-wave/ , retrieved 30 Nov 2026]. A $19.99 AI tool sits in the worst-retaining band of the market. Retention is the business; acquisition only fills a leaky bucket.

6. **Habit forms around an existing cue, not around the app.** Lally et al. (2010, *Eur J Soc Psych* 40:998–1009) found automaticity took a mean of 66 days (range 18 to a projected 254) for a daily behaviour tied to a cue; missing one occasion did not hurt, but very inconsistent performers did not form habits [V, https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit ; https://bps.org.uk/research-digest/how-form-habit]. A weekly behaviour gets far fewer repetitions per month, so habit takes many weeks. The teacher's weekly class is a ready-made, stable cue. PlanWise should attach itself to it ("after class → We did this → next lesson ready") rather than invent its own rhythm. [J]

7. **Free users are not "almost customers"; they are a distribution and learning channel.** OpenView's benchmark series consistently found freemium gets more sign-ups but converts roughly half as well as trials (2022: ~5% vs ~17% of sign-ups; 2020: ~7% vs ~14%) [I, https://openviewpartners.com/blog/product-benchmarks-2022/ ; https://openviewpartners.com/2022-product-benchmarks/]. ChartMogul's March 2026 follow-up says trials convert slightly better than freemium but the gap disappears once sign-up rates are counted [I, https://chartmogul.com/reports/saas-conversion-report-2/ , 18 Mar 2026]. So the choice of model is about where you want volume vs where you want intent. It is not a magic conversion lever.

---

## 2. Current facts and numbers (dated, sourced)

**Free-to-paid and trial conversion**
- ChartMogul SaaS Conversion Report (Kyle Poyar, 4 Feb 2026, ~200 B2B products): median free-to-paid conversion across all models is **8%**. Trials that require a card convert at **~30%**, more than 5x those that don't. Only **20%** of trial products require a card [I, https://chartmogul.com/reports/saas-conversion-report/ , via search extract]. Secondary sites quote 3a very low rate vs 8.9% for card vs no-card trials. Unverified.
- ChartMogul follow-up (18 Mar 2026): the most common trial length is **14 days (62% of products)** [I, https://chartmogul.com/reports/saas-conversion-report-2/].
- Lenny Rachitsky and Kyle Poyar free-to-paid survey (1,000+ products, 2022–23): free trials **8–12% good, 15–25% great**. Freemium self-serve ~3–5% good, 6–8% great. Freemium with sales assist **5–7% good, 10–15% great**. Visitor-to-sign-up rate is 5% for trials vs 9% for freemium [I, https://www.lennysnewsletter.com/p/what-is-a-good-free-to-paid-conversion , paywalled, figures from search extracts. The freemium self-serve range is from my memory of the article, so treat it as uncertain].
- Opt-out (card-first) trials: commonly quoted around 48–50% vs 18–25% for opt-in [I, vendor roundups such as Amplitude https://www.amplitude.com/blog/increasing-free-trial-conversion ; methodology unclear].

**Trial length**
- Yoganarasimhan et al. 2023 (randomised 7/14/30-day trials, a large software firm): a 7-day trial for all was the best uniform policy (+5.59% subscriptions in the working paper). Beginners respond better to short trials, experienced users to longer ones [V, https://pdf.arxiv.org/pdf/2006.13420 ; https://pubsonline.informs.org/doi/10.1287/mnsc.2022.4507].
- RevenueCat 7 vs 14-day test (apps): longer trials brought slightly more starts but fewer conversions [I, https://www.revenuecat.com/blog/growth/7-day-trial-subscription-app].
- Rule that reconciles these [J]: the trial should be as short as possible, but long enough to contain the aha. For a weekly-class product, that is **two class cycles (~14 days)**.

**Reverse trial**
- A reverse trial gives full premium at sign-up, then downgrades to a free tier (not to nothing) at the end. Elena Verna reports a +10–40% lift in free-to-premium conversion from her experience. This is anecdotal, with no published method [I, https://www.amplitude.com/blog/reverse-trial ; https://kylepoyar.substack.com/p/your-guide-to-reverse-trials].

**Activation and onboarding**
- Lenny's activation survey (500+ products, Nov 2022): average activation **34%**, median **25%**. SaaS only: average **36%**, median **30%**. "Good" = 60th percentile, "great" = 80th [I, https://www.lennysnewsletter.com/p/what-is-a-good-activation-rate].
- Userpilot (547 SaaS companies, 2024): average activation 37.5% [I, vendor data, https://userpilot.com/blog/saas-product-benchmarks/].
- Userpilot onboarding-checklist study (188 customers, 2024): average checklist completion **19.2%**, median **10.1%** [I, https://userpilot.com/blog/saas-onboarding-benchmarks/]. Checklists are completed by a minority. Do not count on one alone.

**Retention and churn**
- Mixpanel 2024 Benchmarks (7,700 customers): average week-1 retention across industries fell from 50% to **28%** in 2023 [I, https://mixpanel.com/blog/2024-mixpanel-benchmarks-report]. An older Mixpanel SaaS figure: median **37% return in week 1, 15% by week 8** [I, undated, https://mixpanel.com/blog/insights-from-saas-product-experts].
- ChartMogul Billing Report 2025: for ARPA under $25, median customer retention is **62% on annual plans vs 41% on monthly plans**. The gap narrows to ~10 points above $100 ARPA [I, https://chartmogul.com/reports/saas-billing-report/]. The period is probably 12 months; I could not confirm it.
- ChartMogul churn cheat sheet: target monthly gross MRR churn under **3.5%** for ARPA under $100 [I, https://chartmogul.com/resources/churn-cheat-sheet].
- ChartMogul Retention Report 2023: under $10 ARPA, only ~2.7% of businesses had NRR over 100%. Top-quartile NRR was 65.1% [I, https://chartmogul.com/reports/saas-retention-report/].
- Paddle Q1 2025: AI products see heavy early use, then churn when users try other tools or lose interest [I, https://www.paddle.com/blog/saas-market-report-q1-2025].

**Founder-led and concierge onboarding**
- Superhuman: Rahul Vohra did the first ~200 onboardings himself, many up to two hours long. Later, every customer got a ~30-minute 1:1 video call, with ~20 full-time onboarders at peak [I, https://review.firstround.com/superhuman-onboarding-playbook/ ; https://nfx.com/post/superhuman-product-frameworks ; https://www.lennysnewsletter.com/p/superhumans-secret-to-success-rahul-vohra].
- Customer.io test: users offered a concierge onboarding converted at **4.2% vs 2.2%** for the control group. One company, small sample, early results [I, https://customer.io/blog/concierge-onboarding-doubled-conversions].

**Pricing context (competitors, 2026, third-party listings; check vendor pages)**
- Twee: Pro around $10.50–11.95/month, cheaper billed annually, with a limited free plan [I, https://toolchase.com/tool/twee/ ; https://www.getapp.com/all-software/a/twee/].
- MagicSchool: "Forever Free" tier; Plus at $12.99/month or $99.96/year [I, https://www.magicschool.ai/pricing].
- Canva offers free AI lesson-plan and worksheet tools for teachers [V, https://www.canva.com/ai-for-teachers/].
- PlanWise at $19.99 is the most expensive in its category. That is fine only if the memory value is visible.

**Price localisation**
- A ProfitWell study of 457 SaaS companies (reported second-hand) found ~11% month-on-month growth with true market-based price localisation vs ~9% with currency display only [I, https://fastspring.com/?p=13539 ; Paddle: https://www.paddle.com/blog/saas-localized-pricing]. Stripe Adaptive Pricing (1.5M sessions) raised paid subscriptions per checkout session [I, https://stripe.com/en-br/blog/adaptive-pricing-for-subscriptions].

**Market size signals**
- italki: 20,000+ active tutors (self-reported). Preply: bookable tutors up 149% from 2022 to 2025. One reviewer counted ~25,600 English tutors on Preply in May 2025 [I, https://www.italki.com/en/blog/italki-vs-preply ; https://preply.com/en/blog/reflecting-on-preply-s-4th-global-online-teaching-conference ; https://www.leonardoenglish.com/blog/preply-review].

---

## 3. Frameworks and mental models (and when to use each)

1. **Setup → Aha → Habit (Reforge).** Use it to decide *which* event to optimise. Work backwards from habit. For each step, ask: what is the minimum the user must do, and what can the product do for them? Applies to every PlanWise onboarding decision.

2. **Correlation-to-retention activation search.** Pick candidate actions in week 1 and compare how retention or payment differs for users who did each one vs those who didn't. The best metric is high in both *sensitivity* (most retained users did it) and *specificity* (users who did it mostly retained). With PlanWise's current numbers (a few hundred accounts, a handful of payers) this is statistically weak. Use it to sense-check, not to prove. [J]

3. **Hook model (Nir Eyal): trigger → action → variable reward → investment.** The *investment* step is the one that matters for PlanWise. Every "We did this" stores value (the student's word list), which makes the next lesson better and leaving costlier. The external trigger is the class itself. The variable reward is the student's reaction and the "look what she remembered" moment.

4. **Jobs-to-be-done for the tutor.** The job is not "make a lesson". It is "turn up to Maria's Thursday class prepared, look professional, and keep Maria paying me." Students who see progress renew with the tutor. That is the tutor's own retention problem, and PlanWise can solve it. Use this lens for copy and for the student page.

5. **Value ladder for trial/free design.** Free should deliver the first aha. Paid should deliver the *repeating* value. If free gives repeating value, nobody pays; if it gives no aha, nobody stays. For PlanWise: the library and one student's memory make a good free experience; unlimited students and lessons are paid.

6. **Loops over funnels (Balfour).** A loop is any process where the output feeds new input (student page → parent or other teacher sees it → sign-up). Score each loop by the share of users who trigger it, how many people each one reaches, conversion of those viewers, and cycle time. At PlanWise's size, a loop's main value is **retention** (students expect their page), with acquisition a side effect. [J]

7. **Small-numbers discipline.** Below about 30 events per arm, percentages lie. Use counts ("4 of 11 teachers who added a student made lesson 2"). Look at individual users' timelines. Change one thing at a time, with dated before/after cohorts (already in `ACTIVATION_COHORTS`: "since 25 Nov checklist"). Talk to every user who drops at the key step. For a rough uncertainty check, use a Wilson interval: 3/20 = 15% has a 95% interval of about 5–36%. [J]

---

## 4. Benchmarks: realistic numbers for a ~$20/month solo-founder tool

| Metric | Weak | Realistic target | Strong | Basis |
|---|---|---|---|---|
| Sign-up → made first lesson | <40% | 60–70% | 80%+ | PlanWise: see STATUS.md |
| Sign-up → activation (2nd lesson for same student) | <5% | 15–25% | 30%+ | Lenny SaaS median 30% for *any* activation [I]; deeper events run lower [J] |
| Week-1 return (teacher returns for any lesson) | <20% | 30–40% | 50%+ | Mixpanel 28% average, SaaS median 37% [I] |
| Week-4 active (teacher made a lesson in week 4) | <10% | 15–25% | 30%+ | Mixpanel SaaS 15% at week 8 [I] |
| Opt-in trial → paid | <4% | 8–12% | 15–25% | Lenny/Poyar [I]; ChartMogul median 8% [I] |
| Card-required trial → paid | <25% | 30–50% | 60%+ | ChartMogul ~30%, vendors ~48% [I] |
| Activated user → paid | <20% | 30–50% | 60%+ | [J] |
| Monthly logo churn, monthly plan | >10% | 5–8% | <3.5% | ChartMogul target <3.5% for ARPA <$100 [I]; sub-$25 consumer-like tools often 6–8% [I, unverified secondary] |
| 12-month customer retention, <$25 ARPA | — | ~41% monthly / ~62% annual | — | ChartMogul Billing 2025 [I] |

What this means for PlanWise today: only a tiny share of accounts reached the aha (see STATUS.md), against a realistic 15–25%. The funnel is not broken at payment (almost everyone who activated pays). **It is broken at setup (adding a student).** Fixing that step is worth roughly 10x more than any pricing change. [J]

Revenue arithmetic [J]: at $19.99 and ~6% monthly churn, a customer lasts about 16 months, worth ~$330 of lifetime revenue at high gross margin. 50 payers gives about $1k MRR. The near-term payer targets in STATUS.md are worth very little MRR. The point of the next 90 days is to prove the habit loop, not to make money.

---

## 5. Contrarian insights / what most people get wrong

1. **"Shorten time-to-value" is wrong when value depends on an external event.** You cannot make Maria's class happen sooner. Shorten *time-to-setup* to zero, and *pre-show* the aha (with sample data) before the real one arrives. [J]
2. **Sample data beats empty states, but only if the sample shows the differentiator.** A sample *lesson* proves nothing. ChatGPT does that. A sample *student* with two lessons, where lesson 2 visibly recycles lesson 1's words, shows the memory in 10 seconds. [J]
3. **"Add a student" should not be a separate step.** Make the student an input to the first lesson ("Who is this lesson for? First name + level"). A step few teachers take becomes part of an action most already take. This is the highest-value change available. [J; the standard PLG principle is to remove prerequisite setup by folding it into the core action]
4. **Hard paywalls on deadlines convert the activated and lose everyone else.** Yoganarasimhan's inactivity finding and the 90%-in-month-1 data mean 10 Dec will convert almost only the teachers who already have a weekly habit. Everyone else needs a reason to stay around: library teaching plus a small memory allowance. The worst outcome is the account going dark. A reverse-trial-style downgrade to a useful free tier keeps them reachable. [I+J]
5. **Annual plans are a retention product, not just a cash product.** At under $25 ARPA, annual customers retain about 21 points better (62% vs 41%) [I]. Part of this is selection: committed users choose annual. Even so, the end of the free period is the best moment of the year to offer annual. [J]
6. **Card-required trials look great on conversion rate and terrible on volume.** At 1 sign-up a week, PlanWise cannot afford to cut sign-ups by roughly half. Adopt card-required only once inbound volume is steady (perhaps 30+ sign-ups a week). [J]
7. **Founder calls are product research first, sales second.** At this scale, a 15-minute call where Dave *makes the student's next lesson with the teacher* is the concierge equivalent of Superhuman's onboarding. It also shows where the UI fails. Dave's framing ("not a sales call") is right. [J, supported by Customer.io 4.2% vs 2.2% (I)]
8. **Virality via end users is mostly a retention mechanism.** Students rarely recruit teachers. But a student who checks their page and flashcards between classes makes the teacher look good, and leaving PlanWise would mean taking that away from the student. Optimise the student page for students first; acquisition is a bonus. [J]
9. **AI quality is not a moat; accumulated per-student state is.** Any model upgrade benefits Twee, MagicSchool and ChatGPT equally. A year of "what Maria knows, struggled with and wants next", plus the page Maria uses, cannot be re-created elsewhere in a minute. [J]

---

## 6. Failure modes and traps

- **Optimising the vanity event.** Celebrating "lessons generated" while the "second lesson for the same student" count stays flat. [J]
- **The deadline cliff.** On 10 Dec, the 200+ inactive teachers hear "you can no longer make lessons", see no reason to return, and the win-back emails are ignored. Mitigation: lead with what they keep (library, student pages, their words) and with what the student loses if they stop. [J]
- **Pressure tactics and false urgency.** Countdown timers or "last chance" claims that are not true break UK Consumer Protection from Unfair Trading Regulations and the new DMCC Act 2024 unfair-practice regime (in force April 2025). The CMA has enforced against fake urgency [I, gov.uk/CMA guidance; not re-verified this session]. The 10 Dec and 13 Dec deadlines are real, so they are fine to state. Do not extend them quietly and then call the next date "final".
- **Subscription traps.** The DMCC subscription-contract rules (reminder notices, easy cancellation; commencement expected 2026, check status) and the FTC "click-to-cancel" history in the US: make cancellation one click, and send renewal reminders for annual plans. [I, verify commencement dates]
- **Student data and minors.** Student pages hold names, vocabulary and lesson history. Under UK and EU GDPR, the teacher is generally the controller and PlanWise the processor, so a DPA in the terms is needed. Children's data is higher-risk (ICO Children's Code). The open decision "under-16s: adults only?" should default to adults only, or teacher-held accounts with no student email, until consent flows exist. [J; ICO guidance]
- **Spammy loops.** Emailing students' contacts, or putting "Sign up!" banners on a learner's private page, undermines the teacher's trust. Keep any attribution small and teacher-controlled: "Made by your teacher with PlanWise". [J]
- **Platform rules.** Preply and italki forbid taking students off-platform. Student-page messaging must not invite students to pay tutors directly or contact them outside the platform. Frame the page as homework and revision, not a contact channel. [J; check each platform's tutor terms]
- **Lifetime discounts that cap revenue.** FOUNDER (50% for life, 20 seats) is fine as a one-off. Repeating it teaches the market that the real price is $10. [J]
- **Reading noise as signal.** A move from 2 to 4 payers is not a 100% improvement in anything. [J]
- **AI cost creep.** At ~4–5 cents a lesson, free generation is cheap, so the cost of a small free allowance is a pricing-power question, not a COGS question. [repo + J]

---

## 7. Signature questions a top PLG leader asks first

1. What is the one action in week 1 that best separates teachers who pay from those who don't, and how many teachers is that based on?
2. When is the user's *next real-world occasion* to get value (the next class), and does the product know it?
3. What does a new user see in the first 60 seconds, and does it show what we do that ChatGPT can't?
4. Which prerequisite steps can the product do for the user, or fold into the core action?
5. When the free period ends, what does a non-payer still get, and why would they come back?
6. What builds up in the product that a user would lose by leaving? Is it visible to them?
7. Who else sees the output (students, parents, other teachers), and what do we want them to do?
8. What share of paying users came through a call, email or personal contact vs self-serve?
9. What is the annual uptake, and churn by plan length?
10. What did the last 10 users who dropped at the key step say when asked?

---

## 8. Application to Dave / PlanWise: ranked opportunities and warnings

Effort: S = under a day, M = 2–5 days, L = 1–3 weeks.

**1. Make "who is this lesson for?" part of creating a lesson (S–M).** Add an optional "For which student? (first name, level)" field on the lesson form, pre-focused, with "Just exploring" as a secondary choice. Create the student record silently. Afterwards: "Saved to Maria's list: 14 words. Next time you make Maria a lesson, PlanWise will build on them." This targets the made-a-lesson → added-a-student drop directly. *Why big players can't easily copy it:* Twee, MagicSchool and Canva are built around one-off generation for classrooms. Per-student continuity means rebuilding their data model and their whole value message. [J]

**2. A sample student that shows the memory (S).** Every new account gets a demo student (e.g. "Sample: Ana, B1, Thursdays") with two finished lessons. Lesson 2 visibly highlights words recycled from lesson 1, and her student page and flashcards are live. The empty state becomes "This is what Ana's teacher sees after 2 weeks. Make your first student's lesson →". *Moat:* the differentiator is shown, not described. [J]

**3. Founder-run 15-minute "first student" calls for every teacher who made a lesson in the last 60 days (S per call, ongoing).** On the call, make the teacher's real student's next lesson together, turn on the student page, and set the next-class day. Measure: of teachers called, how many reach `memory_lesson` within 14 days, vs those not called. The 17 personal emails on 2 Dec are the entry point. *Moat:* a funded competitor will not have its founder, a teacher with 2,000 students' experience, coach tutors one-to-one. [I Customer.io; J]

**4. Tie the loop to the class calendar (M).** Capture "When do you next see Maria?" (day/time, repeating weekly) when the student is created or after "We did this". Use it for:
   - an in-app prompt at the end of class ("We did this?", already built);
   - a next-class email about 24 hours before the following class: "Maria's Thursday lesson is ready to generate: it will build on 14 words from last week" (starts 14 Dec);
   - a "Taught it?" nudge for lessons planned 12+ hours earlier (built).
   Habit research says a stable cue plus repetition is what builds a habit, and missing one week is fine, so no "streak lost" guilt messages. *Moat:* generic generators have no idea when the user's class is. [V Lally; J]

**5. Redefine the scoreboard around the habit (S).** Primary metric: **teachers with a memory lesson in 2 of the last 3 weeks**. Secondary: students with 2+ lessons; student pages opened by the student (not just switched on). Report counts by sign-up cohort, never percentages under n=30. The current weekly-teaching count in STATUS.md is the number to watch. [J]

**6. Design the 10 Dec transition as a reverse-trial downgrade, not a shutdown (S–M; needs Dave's decision).** Evidence: conversions cluster early, inactivity predicts non-conversion, and reverse trials lift conversion according to practitioners (anecdotal). Recommendation:
   - (a) Library lessons stay teachable, as decided.
   - (b) Keep the 2 free starting lessons: the open question in STATUS, recommended yes.
   - (c) Consider one free student's memory continuing, with a small monthly allowance. The cost is cents; the value is that the switching cost keeps building and the teacher stays reachable. The counter-argument: Dave decided "library only" to protect the plan's value. That holds if free memory lessons satisfy most of what a one-student tutor needs. Most tutors have 5–20 students, so a one-student cap still leaves a strong reason to pay. [J]
   - (d) Message what they keep plus a real deadline: "From 11 Dec, new lessons need Unlimited. Maria's words and page stay. FOUNDER: 50% for life, ends 13 Dec, first 20 teachers."
   *Warning:* do not extend the deadline after announcing it.

**7. Add an annual plan at the conversion moment (S in Stripe).** For example, $149/year (about 38% off monthly; Twee and MagicSchool both discount annual). Offer it on the post-10 Dec paywall and to monthly payers after their 2nd renewal. At under $25 ARPA, annual customers retain ~62% vs ~41% [I ChartMogul 2025]. Keep FOUNDER monthly-only to avoid stacking discounts. [J]

**8. Keep the 14-day trial for new sign-ups, framed as "two classes" (S).** The rigorous evidence favours shorter trials, but PlanWise's aha needs two real classes. Say so: "14 days = two classes with your student, enough to see lesson 2 build on lesson 1." Start the trial clock at the first *student* lesson, not at sign-up (M), so slow starters are not penalised. Do not require a card yet: inbound volume (about 1 sign-up a week) is too low. [V Yoganarasimhan; I ChartMogul; J]

**9. Student page as a retention loop first, referral loop second (M).** Get pages switched on: add a one-click "Send Maria her page" after "We did this" (built). Measure *student opens*. Add a weekly "Your words this week" view for students. Only then add a small footer: "Your teacher makes these with PlanWise. Are you a teacher?" Track sign-ups from `/s/` referrers. Expect a viral coefficient well under 0.1. That is fine, because the value is that students expect the page, which ties the teacher to the tool. *Moat:* Twee and MagicSchool are teacher-only generators. A learner-facing page with memory is a different product shape. Note: no published share-of-sign-ups figure exists for Calendly or Loom-style invitee loops [I, https://www.growthunhinged.com/p/your-guide-to-product-virality]. [J]

**10. Make the switching cost visible, and portable (S–M).** Show "Maria: 6 lessons, 84 words, 12 she still struggles with" on the teacher home. Offer a word-list export (CSV/PDF; the word sheet PDF exists). Export builds trust and lowers the fear of lock-in. The moat is the *ongoing* memory plus the student's page and habit, not data held hostage. [J]

**11. Consider price localisation later (M, after 10 payers).** Many Preply and italki tutors live in lower-income markets where $19.99 is a lot. Stripe supports per-country prices. It is worth testing a lower price in a few markets once activation is fixed. Before then it just lowers revenue on a broken funnel. [I ProfitWell/Stripe; J]

**Warnings ranked**
1. Do not run paid acquisition or a big content push into a funnel where so few reach the aha. Fix steps 1–3 first.
2. Do not read week-to-week movement among 3–6 payers as evidence. Use named-teacher timelines.
3. AI-wrapper churn risk is real: under-$50 AI products show 23–40% GRR [I]. Treat per-student memory, the class loop and the student page as the product. The lesson generator is now table stakes.
4. Keep student privacy conservative (adults only by default; DPA; no contact harvesting), and avoid anything that looks like taking Preply or italki students off-platform.
5. State deadlines truthfully, and make cancellation easy (UK DMCC, CMA).

---

## 9. Sources (retrieved 30 Nov 2026 unless stated)

- ChartMogul, SaaS Conversion Report (Feb 2026): https://chartmogul.com/reports/saas-conversion-report/
- ChartMogul, Conversion Report part 2 (Mar 2026): https://chartmogul.com/reports/saas-conversion-report-2/
- ChartMogul, Retention: The AI churn wave (data to Sep 2025): https://chartmogul.com/reports/saas-retention-the-ai-churn-wave/
- ChartMogul, SaaS Billing Report 2025: https://chartmogul.com/reports/saas-billing-report/
- ChartMogul, SaaS Retention Report 2023: https://chartmogul.com/reports/saas-retention-report/
- ChartMogul, churn cheat sheet: https://chartmogul.com/resources/churn-cheat-sheet
- Kyle Poyar note on 2,500-company conversion timing: https://substack.com/@kylepoyar/note/c-126702743
- Kyle Poyar, Guide to reverse trials: https://kylepoyar.substack.com/p/your-guide-to-reverse-trials
- Growth Unhinged, Guide to product virality: https://www.growthunhinged.com/p/your-guide-to-product-virality
- Lenny's Newsletter, What is a good free-to-paid conversion rate: https://www.lennysnewsletter.com/p/what-is-a-good-free-to-paid-conversion
- Lenny's Newsletter, What is a good activation rate (Nov 2022): https://www.lennysnewsletter.com/p/what-is-a-good-activation-rate
- OpenView, Product Benchmarks 2022: https://openviewpartners.com/blog/product-benchmarks-2022/ ; https://openviewpartners.com/2022-product-benchmarks/
- Amplitude (Elena Verna), Reverse trial: https://www.amplitude.com/blog/reverse-trial ; Free trial conversion guide: https://www.amplitude.com/blog/increasing-free-trial-conversion
- Yoganarasimhan, Barzegary, Pani (2023), Management Science 69(6): https://econpapers.repec.org/RePEc:inm:ormnsc:v:69:y:2023:i:6:p:3220-3240 ; https://pdf.arxiv.org/pdf/2006.13420
- RevenueCat, 7-day trial: https://www.revenuecat.com/blog/growth/7-day-trial-subscription-app
- Mixpanel 2024 Benchmarks: https://mixpanel.com/blog/2024-mixpanel-benchmarks-report ; SaaS experts: https://mixpanel.com/blog/insights-from-saas-product-experts
- Userpilot benchmarks: https://userpilot.com/blog/saas-product-benchmarks/ ; https://userpilot.com/blog/saas-onboarding-benchmarks/
- Reforge three moments (secondary summary): https://hq-raydata-co.pages.dev/vault/06-reference/2026-04-03-activations-three-moments/
- Lally et al. 2010 summaries: https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit ; https://bps.org.uk/research-digest/how-form-habit
- Superhuman onboarding: https://review.firstround.com/superhuman-onboarding-playbook/ ; https://nfx.com/post/superhuman-product-frameworks
- Brian Balfour, Concierge onboarding: https://brianbalfour.com/quick-takes/concierge-onboarding-is-it-scalable
- Customer.io concierge test: https://customer.io/blog/concierge-onboarding-doubled-conversions
- Paddle Q1 2025 SaaS market report: https://www.paddle.com/blog/saas-market-report-q1-2025
- Paddle localised pricing: https://www.paddle.com/blog/saas-localized-pricing ; FastSpring summary: https://fastspring.com/?p=13539 ; Stripe Adaptive Pricing: https://stripe.com/en-br/blog/adaptive-pricing-for-subscriptions
- ProfitWell annual plans: https://www.profitwell.com/resources/annual-plans
- Competitor pricing: https://www.magicschool.ai/pricing ; https://toolchase.com/tool/twee/ ; https://www.getapp.com/all-software/a/twee/ ; https://www.canva.com/ai-for-teachers/
- Tutor market: https://www.italki.com/en/blog/italki-vs-preply ; https://preply.com/en/blog/reflecting-on-preply-s-4th-global-online-teaching-conference ; https://www.leonardoenglish.com/blog/preply-review
- PlanWise repo (read 30 Nov 2026): team/STATUS.md, server/activation-funnel.ts, shared/class-loop.ts, shared/student-page.ts, shared/founder-offer.ts, shared/free-trial-date.ts
- Not re-verified this session (from general knowledge; check before relying on it): UK DMCC Act 2024 unfair-practice and subscription rules, CMA urgency enforcement, ICO Children's Code, and the Slack/Facebook activation examples.
