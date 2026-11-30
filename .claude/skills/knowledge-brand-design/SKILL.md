---
name: knowledge-brand-design
description: Expert knowledge pack: brand and visual design for a founder-led service and a small SaaS - the founder as brand, trust signals, accessible type and colour, designing for East Asian audiences, thumbnails, social cards and listing images.
user-invocable: false
---

> Researched 30 Nov 2026 by the team's research agents (sources and dates inline). Refresh quarterly (next: early March 2027); the owning specialist updates it when facts change. Claims tagged as verified, industry evidence or judgement as marked.

# Expert knowledge pack: brand and visual design for a founder-led expert service and a small SaaS (2026)

Written 30 Nov 2026 for Speak with Dave (speakwithdave.com) and PlanWise ESL (planwiseesl.com). Based on both repos as they stand today: `speakwithdave/src/styles/global.css`, `Logo.astro`, `Badges.astro`, `scripts/make-images.mjs`, `public/og-default.jpg`; `fullplanwise/tailwind.config.ts`, `theme.json`, `client/src/index.css`, `client/index.html`, `client/src/pages/landing-page.tsx`, `client/src/components/ui/*` (shadcn), `public/images/homepage-share-2026-10.png|svg`, `screenshots/homepage-redesigned.jpg`. The live sites could not be fetched from this session: speakwithdave.com and planwiseesl.com are outside the session's network allowlist, and so is support.google.com. Everything about the live pages below is therefore inferred from the repos, which deploy them.

Labels: **[F]** verified fact (source given), **[E]** industry evidence (practitioner data, vendor docs, older studies), **[J]** expert judgement.

---

## 1. Core mechanics: how this really works in 2026

**1.1 For a solo expert, the brand is the evidence, not the logo.** A buyer choosing a private teacher (and the AI assistant shortlisting one for them) is judging one question: is this a real, competent person whose background fits my situation? Visual design carries trust only as far as it makes the evidence easy to see. The evidence is a real face, real credentials, real lesson material, real reviews with names and dates, a real price and a real booking path. The Stanford Web Credibility Project found design or look was the most-mentioned credibility factor (46.1% of comments; finance sites 54.6%). Its first guideline is to show "there's a real organization behind your site" [E, 2002 study; https://credibility.stanford.edu/guidelines, checked 30 Nov 2026; summary https://clickz.com/study-for-site-cred-looks-matter/56564/]. The 46.1% is a share of coded comments, not of people. Treat it as "people judge fast by looks", not as a conversion figure.

**1.2 People look at real people and skip decoration.** In Nielsen Norman Group's eyetracking, users paid attention to photos that carried information, including "real people who actually work at the company", and ignored stock photos and pictures that only "jazz up" a page [E, https://www.nngroup.com/articles/photos-as-web-content/, research c.2006–2010]. Applied here: one honest photo of Dave teaching beats any illustration, icon set or gradient.

**1.3 In SaaS, the product is the visual.** Tutors buy PlanWise because of what a lesson looks like when it is on their screen in front of a student. The strongest image is a real generated lesson at readable size. Capterra's own listing rules require screenshots of the "actual user interface" and ban stock images and marketing jargon [F, https://capterra.com/legal/listing-guidelines/, checked 30 Nov 2026].

**1.4 Accessibility and readability are conversion mechanics, not compliance.** Dave's learners read English as a second language at B1–B2, and many tutors look at PlanWise on a laptop while screen-sharing. Contrast, size and line length decide whether the page gets read at all. WCAG 2.2 (W3C Recommendation, Oct 2023) added 2.4.11 Focus Not Obscured (AA), 2.5.8 Target Size Minimum (AA: 24×24 CSS px or 24 px spacing, inline links exempt) and others [F, https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/]. The two rules that bite most are still 1.4.3 (text contrast 4.5:1, or 3:1 for large text) and 1.4.11 (non-text contrast 3:1 for control borders, icons that carry meaning and focus indicators).

**1.5 East Asian audiences: you deliver to the network first, then to the culture.** For mainland China the first design decision is technical. Anything loaded from Google (Fonts, YouTube embeds, reCAPTCHA, some analytics) can hang or fail [E, https://www.chinafy.com/blog/how-to-fix-font-loading-issues-in-china; https://help.alchemer.com/help/survey-load-time-in-china; the evidence is consistent but no official 2026 measurement exists]. Speak with Dave already self-hosts and uses a CJK system stack. PlanWise still calls fonts.googleapis.com from `client/index.html` (Nunito and Open Sans).

**1.6 Thumbnails and share cards are judged in about a second, at about 300 px wide.** YouTube now picks a thumbnail or title winner by **watch time share**, not click-through rate: "the… combination… with the highest watch time will be shown to all viewers". Up to 3 variants; title testing rolled out in 2025 [F, YouTube Help 16391400 via search snippet, https://support.google.com/youtube/answer/16391400; https://www.tubefilter.com/2025/07/16/youtube-feature-test-and-compare-titles-thumbnails/]. A thumbnail that over-promises loses even when it wins the click.

**1.7 Distinctiveness beats polish.** In 2026 the "default AI SaaS" look is a recognised genre: Inter, a purple-to-indigo gradient, a centred hero and three rounded feature cards. Buyers increasingly read it as "another wrapper" [E, practitioner commentary: https://www.creativebloq.com/ai/everything-looks-the-same-now-what; https://builtin.com/articles/ai-design-slop-era; no measured study found]. Both of Dave's brands already avoid the worst of it. PlanWise still has the soft amber blur blobs and gradient hero that are the warm version of the same template.

## 2. Current facts and numbers (dated, sourced)

| Fact | Value | Source / date |
|---|---|---|
| WCAG 2.2 target size (AA) | 24×24 CSS px, or 24 px spacing; AAA 44×44 | W3C, checked 30 Nov 2026 |
| WCAG text contrast (AA) | 4.5:1 body, 3:1 for large text (≥24 px, or ≥18.66 px bold) | WCAG 2.x 1.4.3 |
| Non-text contrast (AA) | 3:1 (control borders, meaningful icons, focus indicators) | WCAG 1.4.11 |
| European Accessibility Act | applies from 28 Jun 2025; **microenterprises (<10 staff and ≤€2m turnover) providing services are exempt** | https://www.ccpc.ie/business/enforcement/accessibility/european-accessibility-act-guidelines-for-microenterprises/; https://www.taylorwessing.com/en/interface/2025/accessibility/key-eu-accessibility-act-exemptions-and-the-challenges-they-pose |
| YouTube thumbnail | 1280×720 recommended, 640 px minimum width, under 2 MB | YouTube blog https://blog.youtube/news-and-events/thumbnails-your-videos-billboard-on |
| YouTube Test & Compare | up to 3 titles/thumbnails, winner by watch time share | YouTube Help 16391400 (2025) |
| OG image | 1200×630 is the common default; LinkedIn minimum 1200×627, ≤5 MB | https://dev.to/corbanware/og-image-sizes-the-complete-guide-for-2026-4l6d [E] |
| WhatsApp preview | image reportedly dropped if over ~300 KB (one source says 600 KB) | https://support.wix.com/en/article/recommended-social-share-image-size [E, conflicting] |
| WeChat link cards | ignore `og:image` for most sites; custom cards need the WeChat JS-SDK `updateAppMessageShareData` with a verified Official Account domain | https://developers.weixin.qq.com/doc/service/en/OA_Web_Apps/JS-SDK.html; https://meta.discourse.org/t/add-more-info-to-shared-link/342348 |
| Product Hunt gallery | 1270×760 commonly cited; thumbnail 240×240; file limit reported as 2–5 MB | https://screenhance.com/blog/product-hunt-gallery-size [E, third party] |
| G2 profile | banner 1260×240 (or 2500×476), <5 MB; logo ≥400 px; screenshots need a title and description; G2 sends media to Capterra/GetApp/Software Advice within 30 days | https://documentation.g2.com/docs/screenshots.md; https://documentation.g2.com/docs/product-information |
| shadcn/ui | moved to Tailwind v4, OKLCH tokens via `@theme inline`; `tailwindcss-animate` deprecated for `tw-animate-css` (19 Mar 2025) | https://ui.shadcn.com/docs/tailwind-v4 |
| Figma | Starter free; Professional Full seat about $16/month (annual) | https://www.figma.com/pricing/ (third-party summaries, Nov 2026) |
| Canva Pro | about $15/month ($180/year) per the most common reports; one report says $18 | https://piktochart.com/blog/canva-pricing-2026-costs-raised/ [unverified on Canva's own page] |
| Chinese density preference | Chinese users "are quick to reject too sparse designs" (NN/g, 6 Nov 2016) | https://www.nngroup.com/articles/china-website-complexity/ |
| Person-page test | Highrise's short "Person Page" (big customer photo) beat the long-form page by 47% in paid sign-ups. The often-quoted "102.5%" is secondary and unverified | https://signalvnoise.com/posts/2991-behind-the-scenes-ab-testing-part-3-final (2011–12) |

**Measured from the repos (30 Nov 2026), contrast ratios:**

| Pair | Ratio | Verdict |
|---|---|---|
| PlanWise yellow `#edc437` on its background `#fdfdfd` | **1.64:1** | fails text (4.5) and non-text (3.0) |
| Navy `#051d40` on yellow | 9.99:1 | passes |
| Yellow on navy | 9.99:1 | passes |
| Speak with Dave orange `#c2410c` on paper `#faf7f2` | 4.85:1 | passes AA text |
| White on orange button | 5.18:1 | passes |
| Muted `#5d6676` on paper | 5.42:1 | passes |
| Orange on SwD navy `#14325c` | 2.47:1 | fails (decorative use only) |

## 3. Frameworks and mental models (and when each applies)

**3.1 Brand architecture: "endorsed brand", not "branded house".** [J] Dave is the master brand as a *person*, and the two businesses are endorsed by him. "Speak with Dave" carries his name. "PlanWise ESL, built by Dave Jackson, teaching since 2015" carries his endorsement. This fits because the buyers differ (learners vs tutors), the prices differ, and the AI questions differ. One identity (Person `@id` `https://speakwithdave.com/#dave`, already live) links the two sites. One visual system would blur them, so don't merge them. Use the branded-house model only if Dave later launches learner-facing tech, which would sit under the Speak with Dave name.

**3.2 Proof stack (top to bottom of a page).** Face → claim in the buyer's words → hard proof (years, employer, students, university) → real artefact (lesson page, word card, personal plan) → named, dated reviews → price → one action. Each layer answers the doubt the one above it raises. Speak with Dave's Phase 2 home already follows this order.

**3.3 Distinctive brand assets (Romaniuk / Ehrenberg-Bass).** Pick 2–3 assets and repeat them everywhere for years: a colour pair, a typeface, a shape or mark, a face. A small brand cannot afford to change them. Speak with Dave's are navy + burnt orange, Fraunces headings, the speech-bubble mark and Dave's photo. PlanWise's are navy + yellow and the stopwatch "PlanWise" mark. [E, framework from Jenni Romaniuk, *Building Distinctive Brand Assets*, 2018]

**3.4 The three-second test for any image.** Shrink it to 320 px wide (phone feed, YouTube sidebar, WhatsApp preview) and ask three things. Can you read it? Can you tell who it's for? Can you see one concrete thing (a face, a lesson, a number)? If any answer is no, cut words.

**3.5 Token-first design system on a budget.** Define about 12 semantic tokens (ink, ink-soft, muted, paper, card, line, brand, brand-soft, accent, accent-dark, good, bad). Build every component from them and check contrast on the token pairs once. Speak with Dave already does this in plain CSS variables. PlanWise has shadcn's HSL tokens, but `--primary` (yellow) is also used as a text and border colour, which is where its contrast fails. When to use which: plain CSS variables suit a static Astro site; shadcn + Tailwind suits a React app. Don't introduce Tailwind to Speak with Dave.

**3.6 Density dial for East Asian readers.** [J, grounded in NN/g 2016 and Wang & Masuda 2012, https://www.ualberta.ca/~tmasuda/PublishedPapers/WangMasudaItoRashid2012.pdf] "Dense" here means more *visible facts per screen* (price, schedule, level, what you get), not more visual noise. A Western "one big headline plus whitespace" hero reads as empty or evasive to many Chinese, Japanese and Korean buyers. A compact key-facts card above the fold ("KeyFacts compact", already built) is the right local adaptation, and it also helps AI extraction.

**3.7 Colour meaning: use it as a veto, not a strategy.** [E, practitioner guides, not peer-reviewed: https://www.sherwin-williams.com/architects-specifiers-designers/education/sw-article-pro-coloracrosscult; https://en.wikipedia.org/wiki/Chinese_colors] Red means luck and celebration in China. White and black are linked with mourning in China and Korea, but that matters for funeral-like compositions (white flowers, black frames, white envelopes), not for white web backgrounds. Blue and navy read as safe and professional nearly everywhere. Don't redesign for colour symbolism. Just avoid all-white-with-black-border portrait framing and white chrysanthemum imagery.

## 4. Benchmarks for businesses this size

- **Design budget:** $0–$30/month is enough. Figma Starter (free) or Canva Pro (about $15) for social assets. Code-generated images (`sharp` + SVG, already in `make-images.mjs`) for OG cards. A solo founder needs no paid design system [J].
- **Time:** a full brand refresh for one site is 2–4 focused days. A new OG or thumbnail template takes 1–2 hours, then 10 minutes per variant [J].
- **Page weight:** Speak with Dave home is about 98.7 KB of HTML (CLAUDE.md, 28 Nov 2026). Under 300 KB of images above the fold on mobile in Asia is a sensible ceiling [J]. Share images now: Speak with Dave `og-default.jpg` 68 KB, PlanWise `homepage-share-2026-10.png` 113 KB. Both are under WhatsApp's 300 KB.
- **YouTube:** in practice, clicks depend far more on the topic and title than on fine design. A 21-subscriber channel (Dave's, 29 Nov 2026) will get too few impressions for Test & Compare to reach a result on most videos [J]. Expect "inconclusive" results until a video gets a few thousand impressions. YouTube does not publish the threshold.
- **Product Hunt / G2 for a 3-payer SaaS:** the realistic goal is a listing that looks credible and gets cited, not a launch spike. Expect a small, short-lived bump in traffic, mostly makers, not ESL tutors [J].
- **Accessibility:** zero AA contrast failures on token pairs and 44 px touch targets on primary buttons are achievable in one day for either site [J]. Speak with Dave buttons are already `min-height: 48px`.

## 5. Contrarian insights / what most people get wrong

1. **"Professional" photos often lower trust for a tutor.** A formal studio headshot in a suit says "corporate coach" or "sales". A clear photo of Dave at his teaching desk, headset on, a real lesson on screen, says "teacher who does this daily". The current `dave-jackson.jpg` (seated, tie, night city lights) is good for the finance and sales pages. For learners it may read as distant [J]. Keep it, and add a teaching-context photo only with Dave's OK (CLAUDE.md rule: ask Dave before adding photos).
2. **A logo is the least important asset.** Spend the effort on the face, the type and the lesson artefacts.
3. **Make the yellow louder by using less of it.** PlanWise's yellow is a strong asset, but on white it is invisible (1.64:1). Its job is to be a *fill* behind navy text, or an accent on navy. It should never be text, icon or border colour on light backgrounds.
4. **Whitespace minimalism is not a universal good** for East Asian buyers (section 3.6). Neither is clutter: aim for density of facts, not of decoration.
5. **Don't design for Product Hunt.** Tutors don't hang out there. Design for the places tutors and AI actually look: the free library pages, the G2/Capterra profile (syndicated to GetApp and Software Advice), YouTube and Facebook tutor groups.
6. **Share cards should show the product or the person, never an abstract metaphor.** PlanWise's current card (a mock lesson card with real words: "harvest, community, sustainable") is the right idea. Speak with Dave's card (Dave's face, the claim, the CTA) is also right.
7. **Consistency of facts is a design problem.** PlanWise's share image says "in just **45 seconds**" (`homepage-share-2026-10.svg`, line 24), while its meta tags and positioning say "1–2 minutes". AI tools and buyers notice mismatches like this, and Dave's own notes show AI quoting stale numbers. Images are content: put the numbers in them under the same "one source of truth" rule as `site-facts.ts`.
8. **Dark mode and animation are low value here.** Tutors teach on a shared laptop screen, and learners read on phones. Readable light themes with no motion beat polish.

## 6. Failure modes and traps (incl. ethical, legal, platform policy)

- **Fake or AI-generated people.** Never use AI-generated "students" or "teachers", stock "happy learner" photos presented as real, or AI-retouched photos of Dave that change how he looks. This breaks the UK CAP Code on misleading advertising (claims and images must not mislead; testimonials must be genuine). It breaks Capterra's listing rules, and it breaks both brands' "never invent" rule. AI illustrations of lesson topics (PlanWise vocabulary pictures) are fine because they are clearly illustrations.
- **Platform names in images.** The old PlanWise hero screenshot (`screenshots/homepage-redesigned.jpg`) says "For Preply, italki, Cambly & independent tutors". Cambly is banned in PlanWise copy (CLAUDE.md, 26 Nov 2026; enforced by `server/no-cambly.test.ts` for text, but **images are not tested**). Speak with Dave must not name platforms outside the comparison pages. Search every PNG, SVG and video thumbnail for platform names before reuse. YouTube thumbnails and old gallery images are where these slip through.
- **Trademark and look-alike risk.** Don't use Preply's, italki's or ChatGPT's logos in comparison graphics. Don't imitate a competitor's colours or layout (Twee, ESL Brains). Product Hunt and G2 can remove media that misuses other brands' marks [J].
- **Google Fonts in China (PlanWise).** Student pages (`/s/<code>`) are opened by learners, many of them in China. The current loader is non-blocking (`media="print"` swap), so text falls back to system fonts rather than hanging. Even so, the preconnect and preload requests to blocked hosts waste time, and the result changes from network to network. Self-host instead.
- **Contrast failures that look fine on a designer's monitor.** In PlanWise these are: `text-primary` (shadcn `link` button variant), `border-primary` checkboxes and radio buttons, and the `text-primary` "next step" circle in `getting-started-checklist.tsx`, all yellow on near-white. A yellow `--ring` focus indicator on white backgrounds may also fail 1.4.11. Fix at the token level.
- **Small tap targets.** The hero topic presets in `landing-page.tsx` (`text-[11px] px-2 py-0.5`) are about 20 px tall. They risk failing WCAG 2.5.8 unless spaced 24 px apart, and they are hard to tap on a phone.
- **Thumbnail bait.** Shocked faces and "FLUENT IN 7 DAYS" claims break CAP rules on unprovable claims and Dave's "never promise results" rule. Because YouTube now judges by watch time, they also lose on the metric.
- **WeChat sharing assumptions.** Don't expect a nice link card in WeChat from OG tags. Getting one needs a verified Official Account and the JS-SDK, which is out of scope. For WeChat, send a QR image or a designed poster image instead.
- **Over-matching the two brands.** If PlanWise and Speak with Dave look identical, tutors may see PlanWise as "Dave's personal tool", and learners may land on teacher marketing. Keep them related but separate (section 8, item 4).
- **Accessibility law.** The EAA microenterprise exemption almost certainly covers both businesses [F/E, section 2]. The UK has no equivalent private-sector web law beyond the Equality Act's general duty. Don't let that justify skipping AA: readability is the conversion lever.

## 7. Signature questions this expert always asks first

1. Who is looking, on what device, on what network, and in what language? (A B1 learner in Shanghai on a phone, or a tutor in Lisbon on a laptop while screen-sharing?)
2. What doubt does this screen or image need to remove, and what is the single piece of real evidence that removes it?
3. What do we already own that a competitor cannot fake: a face, a lesson, a credential, a review, a number?
4. Will this still read at 320 px wide and at 4.5:1 contrast?
5. Does every number and claim in this image match the source of truth (`site.ts` / `site-facts.ts`) today?
6. Which 2–3 assets are we repeating, and are we about to break one?
7. What happens on a network where Google is blocked?
8. Would this image still be honest if a journalist or the ASA looked at it?
9. Where will this asset actually be seen (YouTube sidebar, WhatsApp, G2, an AI answer with a link card), and what are that place's crop and size rules?
10. What is the cheapest version we can ship today and measure (Calendly bookings by UTM, PlanWise sign-ups from G2 or YouTube)?

## 8. Application to Dave: ranked opportunities and warnings

**1. Fix PlanWise's yellow contrast at the token level. Effort S.**
- *Change:* in `client/src/index.css`, add a darker "text-safe" accent (for example an ochre around `#8a6a00` to `#7a5c00`; check it reaches at least 4.5:1 on `#fdfdfd`). Point the `link` button variant, `text-primary` icons and form-control borders at navy or the new ochre. Keep yellow as a fill with navy text (9.99:1). Change `--ring` to navy, or put a navy outline around the yellow ring.
- *Why it matters:* tutors judge PlanWise while screen-sharing to students, so invisible links and checkboxes look broken.
- *Hard to copy?* It isn't a moat, just hygiene. But big competitors with large design systems rarely fix these quickly.

**2. Self-host PlanWise fonts and drop the Google Fonts calls. Effort S.**
- *Change:* `npm i @fontsource-variable/nunito @fontsource/open-sans`, import them in `main.tsx`, and remove lines 9–13 of `client/index.html`. Consider dropping Open Sans altogether: body text in a system stack with CJK fallbacks (copy Speak with Dave's `--sans`), Nunito for headings only. Fewer bytes, and Chinese, Japanese and Korean characters on student pages render in native fonts.
- *Why it matters:* student pages are opened in China.
- *Hard to copy?* Most US edtech competitors don't design for learners in China at all. PlanWise's student pages working well there is a quiet advantage with tutors whose students are Chinese.

**3. Make the real lesson the hero image everywhere PlanWise is listed. Effort M.**
- *Change:* build one set of 6 real screenshots at 1270×760 (for Product Hunt) that also crop to 16:9 for G2/Capterra and YouTube: (a) a whole generated lesson, (b) the 5-word vocabulary card, (c) the levelled reading with the 5 words highlighted, (d) sentence frames, (e) the **student word list with "We did this"**, (f) the next lesson reusing old words. Each gets a 6–9-word caption in navy on a yellow band. Order them by the activation story, since the drop-off is at "add a student": memory should be screenshots 2 and 3, not 6. Use real lessons from the public library, never a student's private page or `topic` field.
- *Why it matters:* Capterra requires real UI, and the student memory is PlanWise's one feature nobody else shows.
- *Hard to copy?* Twee and the others can't show vocabulary memory across lessons because they don't have it.

**4. Formalise the two-brand family. Effort S.** Write a one-page brand sheet in each repo.
- *Shared:* deep navy as the anchor colour (SwD `#14325c`, PW `#051d40`; keep both, they are close enough to read as family), Dave's photo, the line "British English teacher since 2015", and a small "by Dave Jackson" lockup on PlanWise.
- *Separate:* the accent (burnt orange = the person, warm and human; yellow = the tool, fast and bright), the headline font (Fraunces serif = the teacher; Nunito rounded sans = the software) and the logo.
- *Rule:* PlanWise never uses orange, and Speak with Dave never uses yellow.
- *Why it matters:* AI and humans see one trustworthy person behind two clearly different offers.
- *Hard to copy?* No big competitor has a founder who teaches with the product every day.

**5. Correct the fact drift in images. Effort S.**
- *Change:* regenerate `homepage-share-2026-10` with "1–2 minutes" instead of "45 seconds", and with "Personalised" if PlanWise copy is British. (`og:locale` is `en_US`: decide one spelling and keep it consistent.) Retire `screenshots/homepage-redesigned.jpg` and the dozens of `twitter-card-*.png` / `*.PNG` files in `public/` that may carry old claims or platform names, after checking which are referenced. Add an image check to CI: a list of the current numbers that SVG sources must match.
- *Why it matters:* AI quotes what it sees.
- *Hard to copy?* It isn't a moat, but it protects the "honest, sourced" positioning both brands depend on.

**6. One YouTube thumbnail system for Speak with Dave. Effort M.**
- *Template (1280×720):* navy left 55% holding 3–5 words of the learner's question in white Fraunces at 90–120 px ("Small talk before a meeting"); Dave's real face on the right, looking at the text, with a natural expression; a small orange tag with the level ("B2") or the job ("Finance"). Use PlanWise yellow only on PlanWise demo videos.
- *Rules:* no platform names, no result promises, check legibility at 320 px, under 2 MB.
- *Process:* use Test & Compare when a video gets enough impressions, and judge by watch time share, which suits honest thumbnails.
- *Why it matters:* the channel is in `sameAs` and AI reads it. A consistent look makes the 44 videos read as one expert's library.
- *Hard to copy?* Marketplace tutors' channels are rarely consistent, and big platforms can't put *one* teacher's face on everything.

**7. Per-page OG cards for Speak with Dave's top pages. Effort M.**
- *Change:* extend `make-images.mjs` so each AudiencePage and lesson gets its own 1200×630 card: navy panel, the page's H1 in Georgia/Fraunces, Dave's photo, and the price or "Free 30-minute diagnostic" pill. Keep each under 150 KB as JPEG.
- *Why it matters:* links shared in WhatsApp, Telegram and LinkedIn-like apps then show the exact situation ("English for working in the UK"), not the generic card. For WeChat, use a downloadable poster with a QR code instead.
- *Hard to copy?* It is cheap for Dave because the pipeline already exists. Marketplaces generate generic tutor-profile cards.

**8. A teaching-context photo set (ask Dave first). Effort M.**
- *Shots:* 3–5 photos on a phone with window light. Dave at his desk with headset, mid-sentence; a real PlanWise lesson visible on screen, with no student data on it; one relaxed portrait.
- *Where:* home hero, About, PlanWise About and founder line, the G2 profile, YouTube.
- *Rules:* no retouching beyond exposure and crop.
- *Why it matters:* NN/g's "real people" effect, and the endorsed-brand model needs one face used everywhere.
- *Hard to copy?* It is literally his face and his software. Nobody can copy it.

**9. Remove PlanWise's "AI template" residue. Effort S–M.**
- *Change:* drop the blurred amber blobs and the `from-amber-50 via-orange-50` hero gradient (`landing-page.tsx` lines 305–307). Use flat `#fdfdfd` or a single navy band, and let the live hero lesson-builder and a real lesson screenshot carry the page. Raise the 11 px preset chips to at least 14 px text with 32 px or taller targets. Move "Built by Dave Jackson · Teaching English since 2015 · 2,000+ students" up into the hero, with a small round photo.
- *Why it matters:* PlanWise should look like a teacher's tool, not one more AI wrapper.
- *Hard to copy?* Funded AI competitors are locked into the generic look by their own scale and by investor-style marketing.

**10. Keep Speak with Dave's system as it is. Effort: none.** It already does what the best practitioners do: tokens on `:root`, a CJK-aware system font stack, self-hosted Fraunces for headings only, 48 px buttons, a 3 px orange focus outline (4.85:1 on paper), and fact badges led by experience. Warnings:
- Never put orange text or orange buttons directly on the navy sections (2.47:1). Use `btn--light` there, as the CSS already does.
- Don't add Tailwind, shadcn or webfonts for body text.

**Warnings that apply to both businesses:**
- No AI-generated people.
- No platform logos in images.
- Scan images and video thumbnails for "Cambly" (PlanWise) and for platform names (Speak with Dave) before reuse.
- Every number in an image must come from `site.ts` / `site-facts.ts`.
- Check every new colour pair for contrast before shipping.

## 9. Sources

- W3C, What's New in WCAG 2.2: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/ (checked 30 Nov 2026)
- WebAIM, WCAG 2.2 overview: https://webaim.org/standards/wcag/wcag22
- Smashing Magazine, minimum target size (Jul 2024): https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/
- Irish CCPC, EAA microenterprise guidance: https://www.ccpc.ie/business/enforcement/accessibility/european-accessibility-act-guidelines-for-microenterprises/
- Taylor Wessing, EAA exemptions (2025): https://www.taylorwessing.com/en/interface/2025/accessibility/key-eu-accessibility-act-exemptions-and-the-challenges-they-pose
- Stanford Web Credibility Guidelines: https://credibility.stanford.edu/guidelines ; ClickZ summary of the 2002 study: https://clickz.com/study-for-site-cred-looks-matter/56564/
- Nielsen Norman Group, Photos as Web Content: https://www.nngroup.com/articles/photos-as-web-content/
- Nielsen Norman Group, Are Chinese Websites Too Complex? (6 Nov 2016): https://www.nngroup.com/articles/china-website-complexity/
- Wang, Masuda et al. 2012, culture and web information density: https://www.ualberta.ca/~tmasuda/PublishedPapers/WangMasudaItoRashid2012.pdf
- Signal v. Noise, Highrise A/B testing part 3: https://signalvnoise.com/posts/2991-behind-the-scenes-ab-testing-part-3-final
- YouTube Help, A/B test titles and thumbnails: https://support.google.com/youtube/answer/16391400 (via search snippet; host not reachable from this session)
- Tubefilter, Test & Compare expanded to titles (16 Jul 2025): https://www.tubefilter.com/2025/07/16/youtube-feature-test-and-compare-titles-thumbnails/
- YouTube Official Blog, thumbnails: https://blog.youtube/news-and-events/thumbnails-your-videos-billboard-on
- OG image sizes 2026 guide: https://dev.to/corbanware/og-image-sizes-the-complete-guide-for-2026-4l6d ; Wix share image size: https://support.wix.com/en/article/recommended-social-share-image-size
- WeChat JS-SDK docs: https://developers.weixin.qq.com/doc/service/en/OA_Web_Apps/JS-SDK.html ; Discourse thread on WeChat previews: https://meta.discourse.org/t/add-more-info-to-shared-link/342348
- Google Fonts in China: https://www.chinafy.com/blog/how-to-fix-font-loading-issues-in-china ; https://help.alchemer.com/help/survey-load-time-in-china ; https://www.hongkiat.com/blog/google-fonts-china/
- Product Hunt gallery sizes (third party): https://screenhance.com/blog/product-hunt-gallery-size
- G2 documentation, screenshots and product information: https://documentation.g2.com/docs/screenshots.md ; https://documentation.g2.com/docs/product-information
- Capterra listing guidelines: https://capterra.com/legal/listing-guidelines/
- shadcn/ui, Tailwind v4: https://ui.shadcn.com/docs/tailwind-v4
- Figma pricing: https://www.figma.com/pricing/ ; Canva pricing commentary: https://piktochart.com/blog/canva-pricing-2026-costs-raised/
- "AI look" commentary: https://www.creativebloq.com/ai/everything-looks-the-same-now-what ; https://builtin.com/articles/ai-design-slop-era
- Colour and culture (practitioner): https://www.sherwin-williams.com/architects-specifiers-designers/education/sw-article-pro-coloracrosscult ; https://en.wikipedia.org/wiki/Chinese_colors
- Romaniuk, J. (2018), *Building Distinctive Brand Assets*, Oxford University Press (framework reference)
- Repo files (read 30 Nov 2026): `speakwithdave/src/styles/global.css`, `speakwithdave/scripts/make-images.mjs`, `speakwithdave/src/components/{Logo,Badges}.astro`, `fullplanwise/tailwind.config.ts`, `fullplanwise/client/src/index.css`, `fullplanwise/client/index.html`, `fullplanwise/client/src/pages/landing-page.tsx`, `fullplanwise/public/images/homepage-share-2026-10.svg`
