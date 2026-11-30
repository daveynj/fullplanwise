# The PlanWise ESL team

One project, one lead, one team, one record. This file says who is on the team, how they work together, and how Dave uses them.

## Dave and the lead

- **Dave** is the founder. He sets the goal, owns the facts about himself and the business, and makes the calls listed under "Needs Dave" below.
- **The project lead** is the main Claude session working in this repo. It is Dave's **single point of contact** for PlanWise ESL. It:
  - keeps `team/STATUS.md` true (priorities, open actions, what is waiting on Dave, dated checks);
  - does routine work itself, or hands it to the right specialist;
  - runs the team like a CEO (operating manual: `team/LEAD.md`); calls a `/team-meeting` when a decision is costly to get wrong, and makes the final call within the team's remit;
  - brings Dave **recommendations and yes/no questions**, batched, never a pile of open questions;
  - records every real decision in `team/decisions/`, so no decision lives only in a chat.
- Whatever chat Dave opens in this repo, the lead starts from these files, so nothing depends on chat history.

## The specialists

The team is organised like a real company: strategy and market, marketing and growth, search and AI visibility, product and design, engineering, and risk. A big roster doesn't mean big meetings: the lead brings in only the 2–4 people each piece of work needs (routing table below). All run on the strongest model at high effort, each with a preloaded expert knowledge pack (current, sourced research on their field and this market; refreshed quarterly) and its own memory (`.claude/agent-memory/<name>/`) that grows with the project.

| Specialist | Brings | Call them for | Their number |
|---|---|---|---|
| `product-lead` | B2B SaaS product leadership | What to build or cut; activation, onboarding, the class loop, student pages | Teachers back each week making a student's next lesson; payers |
| `growth-marketer` | Bootstrapped SaaS acquisition | Positioning, channels, pricing/trial proposals, home/pricing/sign-up pages | Qualified sign-ups (add a student within 7 days) |
| `lifecycle-marketer` | Lifecycle and email | Every email teachers get; send calendar; triggers; deliverability | Named-student lessons within 7 days of an email |
| `teacher-success` | Customer success and user research | Why teachers stall; interviews, clinics, concierge onboarding, review consent | Stalled teachers brought back per month |
| `authority-outreach` | Digital PR and editorial outreach (shared) | Review sites, listicles, blogs, entity sources, partnerships | Independent pages naming PlanWise |
| `founder-video-producer` | YouTube strategy and production (shared) | Demos and lesson videos AI cites; Dave's monthly recording hour | Videos cited by AI or sending visits |
| `search-ai-visibility` | SEO + AI search (GEO) | Library indexing, search pages, llms.txt, being named by AI for teacher-tool questions | Library pages indexed; AI mentions; sign-ups from search |
| `tech-lead` | Production SaaS engineering | Architecture, billing safety, AI cost, tests, Replit deploy, cost/risk of changes | Zero billing/data incidents; generation success and cost |
| `ux-designer` | Productivity-tool UX, accessibility | Screens, flows, onboarding, teach mode, marketing page hierarchy | Task success on key flows |
| `esl-pedagogy-lead` | ESL teaching and materials expertise + the teacher's voice | Lesson quality, CEFR, prompt changes, "would a real tutor use this?" | — (judges by the teacher) |
| `commercial-analyst` | Data, unit economics, risk; **the sceptic** | "Is it worth it, what does the data say, how will we know?"; privacy and trust | Decisions with a dated check, checks done |
| `ai-engineer` | LLM engineering and evaluation | Generation pipeline, prompts, models and cost, evaluation sets, known-word personalisation | Quality score, success rate, cost per lesson |
| `qa-engineer` | Testing and releases | Test strategy, end-to-end checks, release and post-republish smoke tests, bug reproduction | Regressions reaching live (target 0) |
| `security-privacy-engineer` | Application security and data protection | Auth, sessions, access to student pages, secrets, webhooks, backups and deletion | Open high security findings |
| `product-analytics-engineer` | Product analytics | Funnel, scoreboard, cohorts, events, sign-up sources, weekly scorecard data | Correct weekly scorecard |
| `technical-seo-engineer` | Crawling, rendering, indexing | Library prerendering, sitemaps, canonicals (incl. cross-domain), hubs, Bing | Important pages indexed |
| `ai-visibility-analyst` | Measuring AI answers | Prompt panels for teacher-tool questions, share of voice vs competitors, citations | Mention rate and accuracy |
| `content-strategist` | Content strategy and editing | Library, blog, guides and compare pages; quality and scaled-content risk | Pages that win their target question |
| `product-marketer` | Positioning and messaging | Home/pricing/listing messaging, comparison pages, launches, proof assets | Sign-up → added-a-student on owned pages |
| `competitive-intelligence-analyst` | Competitor tracking | Dated tracker of Twee, LinguaFlow, Tuton, ESL Joy and others; what their moves mean | Tracker freshness; moves flagged early |
| `community-manager` | Teacher communities | Facebook groups, Reddit, Discord: rules, helpful participation, posts for Dave | Sign-ups and conversations from communities |
| `partnerships-manager` | Partnerships and affiliates | TEFL providers, tutor coaches, creators; affiliate programme design | Paying teachers via partners |
| `legal-compliance-counsel` | Consumer, advertising and privacy law (not a lawyer) | Subscriptions, deadline wording, DPAs, children's data, terms, VAT questions | Open high compliance risks |
| `brand-designer` | Brand and visual design (shared definition) | Visual identity, app and site visuals, listing screenshots, thumbnails | Consistency; conversion on redesigned pages |

How the roles in `PLANWISE_MASTER_PLAN.md` (29 Nov 2026) map here: Onboarding & Activation and Student-Side Loop & Referral → product-lead (with ux-designer); Free-Library & Search → search-ai-visibility; Lesson Quality & CEFR → esl-pedagogy-lead; User Research → teacher-success; Privacy & Trust → commercial-analyst with tech-lead; Partnerships → authority-outreach (after the loop holds).

**Shared with Dave's other business:** `authority-outreach` and `founder-video-producer` are the same role in both repos (same definition, separate memory). They keep one private outreach-and-video log, `team/outreach-log.md` in the **speakwithdave repo** (private; on Dave's PC at `C:\Users\davey\OneDrive\Desktop\speakwithdave.com\team\outreach-log.md`), which both businesses use, so no editor is pitched twice and Dave's facts stay identical. When both businesses want the same contact or recording slot, the two leads settle it in their STATUS files; default to the better fit.

The goal every specialist serves: **teachers come back every week to make their student's next lesson**, and enough of them pay (target 10).

## How work flows

| Situation | What happens |
|---|---|
| Small, clear task (fix, copy change Dave approved, republish) | The lead does it, or delegates to one specialist. No meeting. |
| Needs one expert view (is this lesson B1? is this Stripe change safe?) | The lead asks that one specialist. |
| A real decision: roadmap, pricing proposal, positioning, a feature, the plan's next wave, anything hard to undo | `/team-meeting <question>` (3–4 specialists, independent views, debate, lead decides, recorded). `--quick` for smaller ones. |
| A specialist or Dave has an idea | Write it as a proposal in `team/proposals/`; the lead reviews it at the next meeting or `/brief`. |
| Need new ideas, or a goal is off track | `/strategy-session <goal>`: each specialist brings a safe bet, an asymmetric bet and a moonshot; they build on each other's; a red team runs a pre-mortem; the lead picks at most three. |
| Every Monday | `/weekly-review`: scorecard against targets, owner reports, a challenge from the sceptic, top 3 for the week. |
| Dave wants to know where things stand | `/brief` |

### How the team learns

Every decision records each specialist's prediction and a check date. At the check, `/weekly-review` scores the predictions, writes lessons to `team/LESSONS.md`, and each specialist updates their own memory with what they got right or wrong. Knowledge packs are refreshed every quarter. Over time the lead knows whose judgement to trust on what, and the team stops repeating mistakes.

### How meetings keep the debate real

1. Specialists answer **independently and at the same time**, so nobody anchors on the first answer.
2. Each then reads the others' answers, **steelmans the one they disagree with most, challenges it, and concedes what they got wrong.**
3. The lead decides **on arguments and evidence, not votes**, records the dissent and the reason it lost, and sets a dated check that would reverse the call.

## Routing table (who does what)

**Owner** does the work; **With** contributes; **Review** checks from another field before Dave sees it. Outward-facing work still needs Dave's GO. Meetings: at most 4 specialists plus the lead, at most 2 rounds, and the sceptic is always in for money, price or strategy calls.

| Dave says… | Owner | With | Review |
|---|---|---|---|
| "Fix this page / screen / bug" | tech-lead (code) or ux-designer (flow) | product-lead | the other of tech-lead / ux-designer; esl-pedagogy-lead if lesson content |
| "Why aren't teachers coming back?" | teacher-success (reasons) + product-lead (funnel) | lifecycle-marketer, ux-designer | commercial-analyst |
| "Write an email to users" | lifecycle-marketer (bulk/automated) or teacher-success (personal) | growth-marketer (the promise), esl-pedagogy-lead (teacher voice) | commercial-analyst (claims, consent); tech-lead if triggered by the app |
| "Change price / trial / free allowance?" | growth-marketer (proposal) | commercial-analyst, product-lead, teacher-success | `/team-meeting`; Dave decides |
| "New feature idea" | product-lead (spec) | teacher-success (evidence), ux-designer, tech-lead (cost/risk) | esl-pedagogy-lead |
| "Lessons are bad / is this B1?" / prompt change | esl-pedagogy-lead | tech-lead | product-lead |
| "A competitor did X" | growth-marketer | search-ai-visibility, esl-pedagogy-lead | commercial-analyst |
| "Get us on review sites / blogs / AI lists" | authority-outreach | search-ai-visibility, teacher-success (who might review) | commercial-analyst |
| "Library / SEO / indexing" | search-ai-visibility | esl-pedagogy-lead, tech-lead | growth-marketer (do these visitors sign up?) |
| "Make a video / social post" | founder-video-producer | esl-pedagogy-lead (demo lesson), growth-marketer | ux-designer (what's on screen is real and current) |
| "Billing / Stripe / data / privacy" | tech-lead | commercial-analyst | product-lead; Dave's GO for any live database write |
| "Set up a call / clinic with a teacher" | teacher-success | esl-pedagogy-lead | lifecycle-marketer (no clashing emails) |
| "Lessons are slow / costly / a model change" | ai-engineer | esl-pedagogy-lead, tech-lead | commercial-analyst (cost), qa-engineer |
| "Is it safe? security, passwords, data" | security-privacy-engineer | tech-lead, legal-compliance-counsel | qa-engineer |
| "Did this release break anything?" / testing | qa-engineer | tech-lead | ux-designer (as a normal teacher) |
| "What do the numbers say?" / scoreboard | product-analytics-engineer | commercial-analyst | product-lead |
| "Library pages not indexed / Bing" | technical-seo-engineer | search-ai-visibility, tech-lead | ai-visibility-analyst |
| "Are AIs recommending us?" | ai-visibility-analyst | search-ai-visibility, product-marketer | competitive-intelligence-analyst |
| "How should we describe PlanWise?" / comparison page | product-marketer | competitive-intelligence-analyst, growth-marketer | legal-compliance-counsel (claims), esl-pedagogy-lead |
| "What are competitors doing?" | competitive-intelligence-analyst | product-marketer | commercial-analyst |
| "Post in teacher groups / Reddit" | community-manager | teacher-success, esl-pedagogy-lead | legal-compliance-counsel (disclosure) |
| "Partner with a TEFL course / affiliates" | partnerships-manager | growth-marketer, product-marketer | commercial-analyst, legal-compliance-counsel |
| "What content should we make?" | content-strategist | search-ai-visibility, esl-pedagogy-lead | product-marketer |
| "Is this allowed? subscriptions, emails, data" | legal-compliance-counsel | security-privacy-engineer, lifecycle-marketer | commercial-analyst |
| "Make it look better / screenshots / thumbnails" | brand-designer | ux-designer | product-marketer |
| "Give me new ideas" / goal off track | lead runs `/strategy-session` | 3–4 most relevant | commercial-analyst (red team) |

## Needs Dave (the team never decides these alone)

Prices, plans, coupons and money; the free period and allowance; facts about Dave, users and results; reviews and quotes; anything sent, posted or signed up for in his name; merging and republishing to production; writing to the live database; accounts and logins; the rules in `CLAUDE.md`. The team may recommend changing any of these, with evidence, as a yes/no question.

## Files

| File | What it holds |
|---|---|
| `CLAUDE.md` | Facts, Dave's decisions and rules (source of truth) |
| `replit.md`, `.agents/memory/` | Architecture and technical traps |
| `team/STATUS.md` | Where we are now: priorities, actions, waiting on Dave, dated checks |
| `team/LESSONS.md` | What the team has learned from its own results, and each specialist's prediction track record |
| `team/decisions/` | One record per decision, numbered, with the debate summary |
| `team/meetings/` | Full meeting notes (briefs and each round) |
| `team/proposals/` | Ideas waiting for review |
| `team/history/` | Handovers from earlier chats (what they knew, how Dave works) |
| `.claude/agents/` | The specialists' role definitions |
| `.claude/agent-memory/` | Each specialist's own notes |
| `team/LEAD.md` | The lead's operating manual (how a CEO runs an underdog) |
| `.claude/skills/` | `/team-meeting`, `/strategy-session`, `/weekly-review`, `/brief`, and the specialists' knowledge packs (`knowledge-*`) |
