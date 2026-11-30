---
name: knowledge-founder-video
description: Expert knowledge pack: founder-led YouTube and Shorts as a source for AI answers and search - what gets cited, low-effort solo workflow, YouTube policies, embedding, videos for East Asian learners and tutor demos, 1-hour-a-month plans.
user-invocable: false
---

> Researched 30 Nov 2026 by the team's research agents (sources and dates inline). Refresh quarterly (next: early March 2027); the owning specialist updates it when facts change. Claims tagged as verified, industry evidence or judgement as marked.

# Founder-led video as a source for AI answers and search: expert knowledge pack

Researched 30 Nov 2026 for Dave Jackson (speakwithdave.com and PlanWise ESL). Evidence labels: **[V]** verified from a primary or official source (via its search excerpt), **[I]** industry evidence (vendor or agency data, usually self-published and not peer-reviewed), **[J]** expert judgement.

**Access caveat:** direct page fetches were blocked in this session (otterly.ai, brightedge.com, promptwatch.com did not resolve), so all figures come from search excerpts of the named sources, including YouTube and Google help pages. Re-check headline numbers on the live pages before quoting them publicly. Refresh quarterly (next: March 2027).

Context: @EnglishteacherDave has about 44 videos and a small audience; budget is about 1 hour a month of Dave's recording time for both businesses. The site has `IntroVideo.astro` with video schema; `team/STATUS.md` flags an erroring Short (`Z-Gpuuwd7Lg`) that may carry a Fiverr link.

---

## 1. Core mechanics: how founder video earns AI and search visibility in 2026

1. **A YouTube video does two different jobs for two different families of engine.** Google's AI Overviews and AI Mode cite YouTube URLs directly, often a specific moment. Perplexity also cites YouTube heavily. ChatGPT, Copilot and Gemini almost never cite a YouTube URL. For them a video only helps indirectly: through the text it produces (a transcript on your own site, a written answer page) and through the brand and entity mentions it creates. A generalist says "YouTube helps AI visibility". A practitioner asks which engine the query lives on. [V/I, see section 2]

2. **Small channels compete on equal terms in AI citation.** Subscribers barely correlate with being cited, and many cited videos have under 1,000 views (section 2). The recommendation feed rewards audience size; AI citation and long-tail search reward the best match to a specific question. That suits a 44-video channel. [I]

3. **Google cites the moment, not the video.** About half of Google's YouTube citations carry a timestamp, mostly in the first five minutes. Chapters, an early spoken answer and sections that open with a clear sentence make a moment citable. [I]

4. **Long-form is the citation format; Shorts are distribution.** A Short is a trailer pointing to a long video via the "related video" link, not the asset that gets cited. [I]

5. **YouTube search ranks on relevance, engagement and quality, not views.** Relevance means how well the title, tags, description and video content match the query. Engagement means watch time for that query. YouTube states that search results are not a list of the most-viewed videos. "Video content" in that list means the spoken words, so a script that says the exact question out loud is itself an optimisation. [V]

6. **Text is still the bridge to ChatGPT and Copilot.** Copilot draws on Bing, which indexes about one page of speakwithdave.com. A video does nothing for Copilot until a crawlable summary plus transcript sits on an indexed page. The value is in the derivatives (section 3). [J]

7. **For Dave's Chinese market, YouTube is invisible.** YouTube has been blocked in mainland China since 2009 (widely documented). The new international Bilibili app (relaunched August 2026) targets viewers outside China. Douyin requires mainland-recognised identity for real-name verification. Mainland Chinese learners therefore find Dave through text (site, AI answers that read his site, and possibly Xiaohongshu or WeChat), not through his videos. Taiwan, Korea, Japan and Turkey all use YouTube heavily. [V/I]

---

## 2. Current facts and numbers (dated, sourced)

### Which engines cite YouTube

| Finding | Source and date | Label |
|---|---|---|
| Share of YouTube citations by engine: Perplexity 38.7%, Google AI Overviews 36.6%, Google AI Mode 19.6%, ChatGPT 4.4%, Copilot 0.5%, Gemini 0.2%. Based on 100M+ citations over 30 days. No timestamped YouTube citations were seen in ChatGPT, Gemini, Copilot or Perplexity. | OtterlyAI YouTube Citation Study, press release 2 Mar 2026: https://www.globenewswire.com/news-release/2026/03/02/3247558/0/en/ | I |
| Of cited videos, 94% are long-form and 5.7% are Shorts. 40.83% have under 1,000 views and 36% have under 15 likes. Subscriber count correlates with citation at r = −0.03. Only 31% have chapters or timestamps. | OtterlyAI 2026, as reported by VEED: https://www.veed.io/learn/otterly-ai-citation-research-2026 and DEV: https://dev.to/watsonfoglift/41-of-youtube-videos-cited-by-ai-search-have-under-1000-views-14bd | I |
| Foundation B2B Citation Index: 5,000 B2B software prompts, 13 weekly runs from late Jun to late Sep 2026, 182,631 answers. Google AI Mode and AI Overviews produced 98.2% of YouTube citations. ChatGPT cited YouTube in about 2.1% of answers. 48.4% of Google's video citations carried a timestamp (median 2:28, about 71% within the first 5 minutes). Most-cited video: 3,671 views. Independent reviewers held 51% of top-channel citations and vendor channels 23%. AI Mode's weekly YouTube rate swung between 17% and 56%. | https://foundationinc.co/lab/youtube-ai-citations , https://foundationinc.co/lab/vol-315 (Sep–Oct 2026) | I |
| In one client category, videos of 4–12 minutes earned 70% of citations and videos from 2025–26 earned 81%. | https://foundationinc.co/lab/project-management-youtube-citations/ (2026) | I, one category |
| Google AI Overviews cite a specific span of a video, while ChatGPT retrieves the whole video. About half of AIO queries citing YouTube point to a timestamp. ChatGPT's YouTube-citing prompts sit closer to purchase. | BrightEdge, "The Moment or the Whole Video", via MediaPost 2026: https://www.mediapost.com/publications/article/417417/ ; https://help.brightedge.com/resources/weekly-ai-search-insights/google-ai-overviews-chatgpt-youtube-citations | I |
| 60% of ChatGPT's YouTube-cited queries are instructional, compared with 22% for AIO. In AIO, instructional videos make up about 35.6% of YouTube citations and visual demos about 32.5%. YouTube citations in AIO rose about 25% during 2025. | BrightEdge (May 2024–Sep 2025): https://searchengineland.com/youtube-citations-google-ai-overviews-surge-2025-451852 ; https://www.brightedge.com/resources/weekly-ai-search-insights/google-ai-overviews-vs-chatgpt-youtube-usage | I |
| YouTube citations decay: one analysis found them about 43% lower within a month. | Scrunch, via SEL coverage | I, weak |
| YouTube's share of all AIO citations varies with method: Ahrefs puts it at 5.6%, others at 14.6–29.5%. | SEJ/Ahrefs, BrightEdge | I |

**Reading the table:** magnitudes conflict, direction agrees: Google surfaces plus Perplexity dominate; ChatGPT, Copilot and Gemini rarely cite video; long-form beats Shorts; views barely matter; timestamps matter in Google. Gemini is contested (Rank Prompt: 66% of tracked brands had a Gemini YouTube citation, https://rankprompt.com/youtube-citations-ai-answers-study/; Otterly: 0.2% share).

### YouTube's own documentation

- **Search ranking:** relevance (title, tags, description, video content), engagement (watch time for the query) and quality. Results are personalised by watch history. YouTube advises titles and thumbnails that "accurately represent" the content. Source: https://support.google.com/youtube/answer/16090438 and https://www.youtube.com/howyoutubeworks/product-features/search (checked 30 Nov 2026). [V]
- **Chapters:** at least 3 timestamps in ascending order, the first at 00:00, and each chapter at least 10 seconds long. Chapters are unavailable while a channel has active strikes or content may be inappropriate for some viewers. Source: https://support.google.com/youtube/answer/9884579 [V]
- **Automatic captions:** creators can edit them in Studio > Subtitles. Accuracy drops when speakers overlap or languages mix. Source: https://support.google.com/youtube/answer/6373554 [V]. Auto-translated captions are built from the existing caption track, so fixing the English track first improves every translation [I]. Treat third-party accuracy claims (such as "70–90%") as unverified.
- **Auto-dubbing:** open to all creators from about 4 Feb 2026, in 27 languages. "Expressive Speech" covers 8 languages (English, French, German, Hindi, Indonesian, Italian, Portuguese, Spanish). Lip sync is still a limited test. Sources: https://www.ghacks.net/2026/02/05/youtube-makes-auto-dubbing-available-to-all-creators-worldwide/ ; https://blog.youtube/creator-and-artist-stories/youtube-auto-dubbing-explained/ [V/I]
- **Shorts:** up to 3 minutes for square or vertical uploads since 15 Oct 2024 (https://support.google.com/youtube/answer/15424877). Help-page versions disagree on the classification cut-off date (15 Oct 2024 or 8 Dec 2025), so check the live page. A Short over 1 minute with any active copyright claim is blocked globally. [V]
- **Links:** since 31 Aug 2023, links in Shorts descriptions and comments are not clickable. Channel-profile links and a "related video" link from a Short to any video on the same channel replaced them. The related video is added in Studio after upload, and reportedly cannot be set through the API. Long-form descriptions keep clickable links. Sources: https://techcrunch.com/2023/08/10/youtube-is-disabling-links-on-shorts-to-cut-down-on-spam ; https://support.google.com/youtube/answer/14075157 [V]
- **Studio "Clips and Shorts" tool** cuts your long-form segments into Shorts: https://support.google.com/youtube/answer/15824265 [V]. Gemini chat editing for Shorts is due early 2027 [I].

### Policies that touch Dave

- **Altered or synthetic content:** disclosure is required for realistic content that viewers could mistake for real. YouTube lists "cloning someone else's voice for voiceovers or dubs" as needing disclosure. It explicitly exempts "cloning one's own voice to create voiceovers or dubs", voice or audio repair, and beauty filters or colour correction. YouTube may add a label itself. Source: https://support.google.com/youtube/answer/14328491 (checked 30 Nov 2026) [V]. Third-party guides report automatic labelling of photorealistic AI video from about May 2026 [I, unverified]. Descript's "Eye Contact" redraws the pupils. That is arguably a minor edit, but it is undocumented as an exempt example [J: leave it off or keep it subtle].
- **Inauthentic content (YPP):** on 15 Jul 2025 "repetitious content" was renamed "inauthentic content". It targets mass-produced or repetitive videos such as near-identical narrated slideshows. YouTube says there is no blanket ban on AI. Sources: https://www.searchenginejournal.com/youtube-clarifies-monetization-update-targeting-spam-not-reaction-channels/550755/ ; https://www.socialmediatoday.com/news/youtube-clarifies-monetization-update-inauthentic-repeated-content/752892/ [V]. This only bites on monetisation, which Dave doesn't need. The underlying signal (templated, low-variation uploads) still makes 50 AI-voiced PlanWise slideshow videos a bad idea.
- **Spam and deceptive practices:** asking viewers to subscribe, like or comment is allowed. Content whose main purpose is to push viewers off YouTube, misleading metadata, and links YouTube cannot verify as safe are not. Source: https://support.google.com/youtube/answer/2801973 [V]. A clear "book a free diagnostic" line and a description link is fine. A video that is a thin pretext for the link is not.

### Embedding video on your own site

- Google shows a page in Video mode or with a video thumbnail only when the video is the page's main content: above the fold, prominent, and the page's purpose is watching it. A blog post with a supporting video does not qualify, and Search Console reports "Video is not the main content of the page". Sources: https://developers.google.com/search/blog/2023/12/video-is-the-main-content (4 Dec 2023) and the April 2023 thumbnail change [V].
- For a YouTube-hosted video, key moments can come from YouTube description timestamps or from `Clip` markup on your page. `SeekToAction` (automatic key moments) works only for video embedded on your own site. `nosnippet` opts out. Source: https://developers.google.com/search/docs/appearance/structured-data/video [V].
- No primary evidence shows that embedding raises a text page's rankings. Google has not said it does, and the evidence is correlational. Source: https://www.ranktracker.com/blog/video-first-seo-embedding-youtube-boosts-rankings-2026 [I]. The defensible benefit is the **transcript and summary text** on the page, which every engine can read, plus the `VideoObject` entity link between site, person and channel [J].

### Platforms beyond YouTube

- **Naver TV** closed on 30 Sep 2026. Channels move to **Clip** (short-form), with migration open until 30 Sep 2027, and Naver plans to fold long-form into Clip. Source: https://www.koreatimes.co.kr/business/tech-science/20260907/naver-winds-down-services-to-bolster-ai-commerce-businesses [V]. Any Naver item on the to-do list should now mean the Naver Blog, Clip or Naver search presence, not Naver TV.
- **Bilibili** relaunched its international app in August 2026, dropping the ID checks that blocked foreign sign-ups (email works); reported pay is about $0.70 per 1,000 views. https://thenextweb.com/news/bilibili-global-expansion-english-site-dsa ; https://semafor.com/article/08/19/2026/chinas-youtube-bilibili-plans-global-expansion-english-language-site [I]. Reach into mainland feeds is unverified; the mainland site historically required real-name verification.
- **Douyin** real-name verification needs a Chinese ID, HK/Macau permit or foreign permanent-residence permit; passports reportedly not reliably accepted; over 10,000 fake "foreign" accounts removed Jan 2025. https://technode.com/2025/01/17/douyin-international-registration-claim-debunked-over-10000-fake-foreign-user-accounts-removed/ [I]. Treat as out of reach.
- **Usage:** YouTube carried 40.6% of Türkiye's internet traffic in Q1 2026 (Daily Sabah) and 42.69% of Taiwan's social page-view share in June 2026 (StatCounter) [I]. No 2026 LINE VOOM data found.

### Learning-science evidence relevant to teacher videos

- Intralingual captions (English audio with English captions) had the largest effect on vocabulary learning among caption and subtitle types: https://mdpi.com/2079-8954/10/5/133 (2022 meta-analysis) [V]. Montero Pérez et al. (System 41, 2013, pp. 720–739) found that captions benefit L2 listening and vocabulary; effect sizes not retrieved [V, citation only]. A combined model with L1 and L2 subtitles also helped listening comprehension (MDPI Education Sciences 2023) [V].
- In 6.9M edX sessions, short, talking-head, informal videos were more engaging than polished lectures (Guo, Kim and Rubin, L@S 2014) [V, via summary].
- Wistia 2026: videos under 1 minute average 52% engagement, and longer videos earn more total watch time. In Wistia's 2024 data, 3–5 minute videos averaged 43% engagement, but instructional videos of that length averaged 74%. Sources: https://www.wistia.com/state-of-video ; https://wistia.com/blog/insights-state-of-video-report [I].

### Tools (2026, check prices before buying)

- **Descript** (Underlord AI co-editor): removes filler and retakes, picks takes, generates clips, offers Studio Sound and Eye Contact. Creator plan about $24/month billed annually. AI actions consume credits. https://www.descript.com [I]
- **OpusClip:** free plan with 60 credits a month, watermarked, exports expire after 3 days. Starter $15/month, Pro $29/month. https://www.castmagic.io/blog/opus-clip-pricing [I]
- **YouTube Studio:** free auto-captions, Clips and Shorts tool, and auto-dubbing (which Dave should leave off; see section 5).
- **Teleprompter:** the existing claude.ai teleprompter artifact (`marketing/intro-video-script.md`), text window right under the lens.

---

## 3. Frameworks and mental models

1. **Engine routing (use before choosing a format).** Ask which engine serves the target question.
   - Google AIO/AI Mode or Perplexity: a long-form YouTube video with chapters is a direct citation candidate.
   - ChatGPT, Copilot or Claude: the video matters only through an indexed text page (transcript plus a summary answer) and Bing indexing.
   - Run the wedge prompts in each engine first. If the AI Overview already shows video results, a video can win the slot.

2. **The "answer in the first 90 seconds" script (one take, no editing needed).**
   - 0:00–0:15: say the exact question out loud, as a learner would type it.
   - 0:15–1:30: the direct answer in 3 bullet points.
   - Then one chapter per point: an example, a common mistake from a Chinese, Japanese, Korean or Turkish speaker, and a better phrase.
   - End with one line: "If you want to practise this with me, there's a free 30-minute diagnostic. The link is in the description."

   This lines up with Google's median cited moment (2:28), YouTube's relevance signal (spoken words), and AI extraction. [J, backed by section 2 data]

3. **One recording becomes eight assets.** From one 7–9 minute take: (1) the long-form video with chapters and a corrected English caption track; (2) caption tracks in zh-Hans, zh-Hant, ja, ko and tr; (3) translated title and description (YouTube's translations feature; not re-verified this session); (4) 2–3 Shorts via the Studio Clips tool or OpusClip, each with a related-video link; (5) a site section with embed, `VideoObject` + `Clip` markup, a 120-word answer summary and the cleaned transcript; (6) one LinkedIn post; (7) a written forum or Reddit answer where rules allow; (8) a matching PlanWise library lesson. An agent does 2–8; Dave only records. [J]

4. **Teaching proof over talking-head claims.** The Guo, Kim and Rubin result is that informal and personal beats polished. For a high-ticket tutor the most persuasive frame is a *demonstrated correction*, such as "this sentence → this better sentence → why". Credentials alone persuade less. One specific correction a viewer recognises from their own meetings builds more trust than "I have taught 2,000 students". [J]

5. **Demo = the activation step (PlanWise).** A product demo for tutors should show the job the tutor hires the tool for, start to finish, in real time: "I have a B1 student who sells insurance, and her lesson is in 10 minutes." It should end on the step where users drop off, "add the student", and show the payoff: the next lesson reuses her words. Most SaaS demos tour features. The best ones show one workflow and one result. [J]

6. **Batch recording (monthly).** One fixed setup (room, light, framing, mic, shirt); 3 scripts × (2 warm-ups + 1 good take); PlanWise screen recordings in the same sitting. [J]

---

## 4. Benchmarks for a channel of this size

- **Realistic time per video** [J]: a one-take 7–9 minute teleprompter answer takes about 12–18 minutes of Dave's time with retakes; a 4–6 minute PlanWise screen demo about 15. Claude drafts scripts; Dave reads each once beforehand (5 minutes). **One hour gives about 3 answer videos + 1 demo, or 2 + 2.** Editing, captions, translation, Shorts and pages take 1–2 agent-hours per video and only a 5-minute Dave review.
- **Views** [J]: niche long-tail how-to videos from a channel under 1,000 subscribers typically get tens to a few hundred views in the first 90 days, and keep accruing for years. Judge success by AI citations and booked diagnostics, not views.
- **Citations** [I/J]: Foundation's top video had 3,671 views and 291 AI answers, so one well-matched video can be cited across many prompts. Expect volatility: AI Mode swung 17–56% week to week, and citations decay about 43% within a month in one dataset. Measure over 4–6 weeks, never one run.
- **Subscribers** (bootstrapped-growth pack): 0–500 in 90 days at one video a week; expect fewer at 3 a month, which is fine.
- **Engagement**: instructional 3–5 minute videos average about 74% engagement in Wistia's 2024 data, so watch-through above 50% on a 7-minute YouTube answer video is good [I/J].
- **Conversion** [J]: for a service with a near-100% diagnostic close rate, 1–2 diagnostics a month that cite "saw your video" would make video the best-returning hour Dave spends.

---

## 5. Contrarian insights

1. **For ChatGPT and Copilot, the transcript page matters more than the video.** ChatGPT cites YouTube in 0.05–4.4% of cases depending on the study, and Copilot in 0.5%. Dave's main AI target is ChatGPT and Copilot, so each video is mostly a *source text generator* whose real home is a speakwithdave.com page. [I/J]
2. **Turn auto-dubbing OFF** (check Studio's language settings; whether it is on by default for a channel was not verified). A learner wants Dave's British voice with captions in their own language; a Mandarin or Japanese dub destroys the lesson. Use translated *caption* tracks instead. [J]
3. **Upload frequency and Shorts volume barely matter for this goal.** "Post daily" optimises the recommendation feed, which is not the target. Three precise videos a month beat 30 Shorts. [I/J]
4. **Don't give a video its own thin page if the text page is the asset.** Google's main-content rule means a video embedded on a strong text page will not get a video rich result. A dedicated watch page with a video and transcript can rank in video mode, but it splits relevance with the text page. Decide per question (section 8). [V/J]
5. **Don't chase Bilibili or Douyin for mainland China.** ID barriers are high, mainland reach from the international app is uncertain, and Dave's China leads arrive through text and AI answers. Taiwan, Korea, Japan and Turkey already watch YouTube; caption tracks are the localisation. [I/J]
6. **Chapters are a 3-minute task that about 69% of cited videos skip**: the cheapest gap in the field. [I]
7. **Avoid polished production.** Talking-head, informal, specific and slightly imperfect video is more engaging (Guo et al.) and more credible for a one-to-one teacher, whose product *is* how he sounds in a live conversation. [V/J]

---

## 6. Failure modes and traps

- **Student footage without consent.** Showing a real student's voice, face or mistakes needs explicit, written, revocable consent. That consent must be specific to public posting and separate from lesson-recording consent. Under UK GDPR a voice can be personal data. East Asian adult professionals are especially sensitive to loss of face. **Default: Dave plays both roles, or uses anonymised, rewritten sentences.** [J; see the measurement-economics-risk pack for GDPR]
- **AI-cloned voice or avatar of Dave for teaching content.** Self-cloning is policy-exempt, but it undermines the core claim ("listen to how I really speak"). It also risks the "inauthentic content" signal if scaled, and buyers who later meet the real voice may feel misled. Use AI voice only for UI narration in PlanWise screencasts, if at all. [V/J]
- **Using someone else's voice, a celebrity clip, or copyrighted music in a Short over 1 minute.** This needs disclosure, or the Short is blocked globally. [V]
- **Outcome claims in the video** ("fluent in 30 days", "pass any interview"). The UK CAP Code requires substantiation, and YouTube metadata must "accurately represent" the content. [V/J]
- **Fiverr or old-business links** left on legacy uploads (the STATUS note about `Z-Gpuuwd7Lg`). Old prices or claims that contradict the site confuse AI entity resolution. Audit all 44 videos' descriptions once. [J]
- **Off-site-purpose videos.** A video that exists only to send viewers to a booking page can fall under the spam policy. Keep the call to action to one line at the end. [V]
- **Mistranslated key terms** in captions: fix the English track first; have a past student spot-check one language a quarter. [J]
- **Measuring with single AI runs.** Weekly variance is huge. Use 3 runs per prompt across 4–6 weeks, which matches the team's `ai-visibility.mjs --runs 3`. [I]
- **Old intro video** ("five years of experience", "affordable rates") contradicts the site: unlist it once the new one is up. [J]

---

## 7. Signature questions this expert always asks

1. Which exact question does this video answer, and does that query's AI Overview already show videos?
2. Which engine matters for it, Google/Perplexity or ChatGPT/Copilot, so is the video or its transcript page the real asset?
3. Is the answer spoken in the first 90 seconds, with chapter titles that restate the sub-questions?
4. Where will the text version live, and is that page indexed in Bing?
5. What can this video show that a big competitor cannot: a real correction, a real UK-workplace phrase, a lesson built live?
6. Is every person, voice and sentence consented, owned or anonymised, and how will we measure it (citation runs, "how did you hear", UTMs)?

---

## 8. Application to Dave (ranked)

Effort tags: S = under 1 hour of agent work and no extra Dave time; M = part of the monthly recording hour plus agent work; L = repeated monthly effort.

### speakwithdave.com

1. **Wedge "answer videos", 2 a month (M).** Titles are the literal long questions. Examples:
   - "How do I explain a loan rejection politely in English? (UK banking phrases)"
   - "Answering 'Tell me about yourself' in a UK job interview: B2 example"
   - "UK workplace English: how to disagree with your manager without sounding rude"

   Use the section 3 script with chapters. Each video ends with Dave's credential: "13 years in UK business lending, including HSBC".
   *Moat:* Preply and italki can't put an ex-HSBC loan manager on camera; their tutor videos are generic intros. Specific, authentic small-channel answers are what citation data rewards.

2. **Put each video's text on the matching wedge page (S, agent only).**
   - Add the embed below the existing answer text (not as the main content), `VideoObject` with `Clip` entries from the chapters, a "Watch Dave explain this" summary and a collapsible full transcript.
   - Reuse `IntroVideo.astro`'s schema pattern.
   - Submit to Bing Webmaster Tools and IndexNow.
   - Don't create separate thin video pages yet; revisit if a question's SERP is video-led.

   *Moat:* incumbents' tutor marketplaces don't publish expert transcripts per question.

3. **Caption tracks in zh-Hans, zh-Hant, ja, ko and tr, plus translated titles (S).** Turn auto-dubbing off channel-wide. A "subtitles in your language" line in the description and on the site signals care to exactly the buyers Dave serves.
   *Moat:* cheap, but rarely done by single tutors; marketplaces don't do it per tutor.

4. **Clean up the channel (S, one-time).**
   - Fix or delete the erroring Short.
   - Strip Fiverr links and old prices from all 44 descriptions.
   - Set a channel description identical to the site entity line.
   - Add channel links to speakwithdave.com and planwiseesl.com.
   - Add `sameAs` to the YouTube channel in site Person schema.
   - Unlist the old intro once the new one is live.

5. **Shorts as trailers only (S).** Cut 2 Shorts per long video (Studio Clips tool, free) and set the related-video link in Studio by hand. Don't record Shorts separately.

6. **Re-record the new home-page intro video (M, already scripted).** About 10 minutes of the month 1 hour.

**Warnings:**
- No student footage without the written public-use consent described above.
- No outcome promises in titles.
- Skip Douyin and Bilibili for now.
- Naver TV is closed; any Korean effort means the Naver Blog, not video.

### PlanWise ESL

1. **"How I teach with it" demos, 1 a month (M).**
   - Screen recording plus a small face-cam, 4–6 minutes, one real scenario, for example: "Planning a B1 lesson for a nurse in 2 minutes, then adding her as a student so the next lesson remembers her words."
   - Always end on **add student → next lesson reuses vocabulary**, because that is the activation drop.
   - Title it as the tutor's question: "How to plan an ESL conversation lesson for a specific student's job".

   *Moat:* competitors show marketer-made tours; a working tutor with 2,000 students demoing per-student memory, which they lack, is more credible.

2. **Library-lesson walk-throughs (M, alternate months).** "Teaching the free B2 'Negotiating a salary' lesson: how I run it in 45 minutes." Link the public library lesson. This doubles as speakwithdave proof, because it is the same topic as a wedge question.

3. **Embed demos on the PlanWise landing, "how it works" and comparison pages (S).** Add a transcript and `VideoObject`. Reuse each demo as affiliate collateral for the teacher-creator programme in the growth pack.

4. **Comparison-query videos only if the SERPs show video (S to check).** For example "Twee vs PlanWise for one-to-one tutors". Show both honestly, with no disparagement and with checked claims. Independent reviewers earn about 51% of top citations, so a vendor-made comparison will be discounted. A better route is giving creators demo access so they make the comparison. [I/J]

**Warnings:**
- Don't mass-produce AI-voiced lesson slideshows: inauthentic-content risk, and they read as spam.
- No fake usage numbers on screen. Use a demo account with realistic but fictional student names.

### 3-month plan at 1 hour a month (Dave's time only)

| Month | Dave's 60 minutes | Agent work afterwards |
|---|---|---|
| **Dec 2026** | New home intro (10 min). Answer video: UK job interview "Tell me about yourself" (15). Answer video: finance/sales "explaining a loan decision" (15). PlanWise demo: "lesson for a specific student + add student" (15). Spare 5. | Channel clean-up; captions in 5 languages; chapters; 4 Shorts with related links; transcripts and schema on the interview and finance wedge pages and the PlanWise landing; Bing submit; record baseline AI-visibility runs for the 6 target prompts. |
| **Jan 2027** | Answer video: UK workplace "disagreeing politely" (15). Answer video: sales English "handling price objections" (15). PlanWise library walk-through on the same sales topic (15). Re-takes or a pick-up of anything weak (15). | The same derivative ladder. Add "how did you hear about me?" to the diagnostic booking form if it is missing. Compare 4-week citation runs. |
| **Feb 2027** | The top 2 performing question types from Dec–Jan, re-cut as follow-ups (30). PlanWise demo: "reusing a student's vocabulary across 3 lessons" (15). A spare slot for a question a real student asked that month (15). | Review: citations by engine (AIO, Perplexity and ChatGPT tested separately), wedge-page impressions, diagnostics citing video, PlanWise trial sign-ups by UTM. Keep, change or drop video in the March review. |

**Decision rule for March:** keep video if any of these happen across 6 target prompts and 3 runs each:
- at least 2 videos are cited in AIO or Perplexity;
- at least 1 diagnostic mentions a video;
- PlanWise "add student" activation rises for users who arrived from a demo.

Otherwise cut video to the demo only and move the hour to text answers. [J]

---

## 9. Sources (searched 30 Nov 2026; direct page fetch was blocked, so content came from search excerpts)

- OtterlyAI YouTube Citation Study (press release 2 Mar 2026): https://www.globenewswire.com/news-release/2026/03/02/3247558/0/en/First-Large-Scale-Study-by-AI-Search-Monitoring-Platform-OtterlyAI-Shows-YouTube-is-2-Social-Platform-for-AI-Citations.html ; https://otterly.ai/blog/youtube-ai-citation-study-2026/
- VEED summary of Otterly: https://www.veed.io/learn/otterly-ai-citation-research-2026
- DEV summary (41% under 1,000 views): https://dev.to/watsonfoglift/41-of-youtube-videos-cited-by-ai-search-have-under-1000-views-14bd
- Foundation B2B Citation Index: https://foundationinc.co/lab/youtube-ai-citations ; https://foundationinc.co/lab/vol-315 ; https://foundationinc.co/lab/project-management-youtube-citations/
- BrightEdge: https://help.brightedge.com/resources/weekly-ai-search-insights/google-ai-overviews-chatgpt-youtube-citations ; https://www.brightedge.com/resources/weekly-ai-search-insights/google-ai-overviews-vs-chatgpt-youtube-usage ; https://www.mediapost.com/publications/article/417417/
- Search Engine Land: https://searchengineland.com/youtube-citations-google-ai-overviews-surge-2025-451852 ; https://searchengineland.com/youtube-ai-search-citations-data-462830
- Rank Prompt: https://rankprompt.com/youtube-citations-ai-answers-study/
- YouTube Help: search https://support.google.com/youtube/answer/16090438 ; chapters https://support.google.com/youtube/answer/9884579 ; captions https://support.google.com/youtube/answer/6373554 ; 3-minute Shorts https://support.google.com/youtube/answer/15424877 ; related video https://support.google.com/youtube/answer/14075157 ; Clips and Shorts https://support.google.com/youtube/answer/15824265 ; altered/synthetic disclosure https://support.google.com/youtube/answer/14328491 ; spam policy https://support.google.com/youtube/answer/2801973
- YouTube auto dubbing: https://blog.youtube/creator-and-artist-stories/youtube-auto-dubbing-explained/ ; https://www.ghacks.net/2026/02/05/youtube-makes-auto-dubbing-available-to-all-creators-worldwide/
- Shorts links change (Aug 2023): https://techcrunch.com/2023/08/10/youtube-is-disabling-links-on-shorts-to-cut-down-on-spam
- Inauthentic content (Jul 2025): https://www.searchenginejournal.com/youtube-clarifies-monetization-update-targeting-spam-not-reaction-channels/550755/ ; https://www.socialmediatoday.com/news/youtube-clarifies-monetization-update-inauthentic-repeated-content/752892/
- Gemini Shorts editing (early 2027): https://ppc.land/youtube-will-let-creators-edit-shorts-by-chatting-with-gemini-in-early-2027/
- Google video main-content rule: https://developers.google.com/search/blog/2023/12/video-is-the-main-content ; structured data https://developers.google.com/search/docs/appearance/structured-data/video
- Embedding and rankings (correlational): https://www.ranktracker.com/blog/video-first-seo-embedding-youtube-boosts-rankings-2026
- Naver TV closure: https://www.koreatimes.co.kr/business/tech-science/20260907/naver-winds-down-services-to-bolster-ai-commerce-businesses ; https://biz.heraldcorp.com/article/10826754
- Bilibili global: https://thenextweb.com/news/bilibili-global-expansion-english-site-dsa ; https://semafor.com/article/08/19/2026/chinas-youtube-bilibili-plans-global-expansion-english-language-site
- Douyin verification: https://technode.com/2025/01/17/douyin-international-registration-claim-debunked-over-10000-fake-foreign-user-accounts-removed/ ; https://www.scmp.com/tech/tech-trends/article/3295070/douyin-cracks-down-fake-foreign-accounts-amid-wave-tiktok-refugees
- Türkiye traffic: https://www.dailysabah.com/turkiye/youtube-accounts-for-40-of-turkiyes-internet-traffic/news ; Taiwan StatCounter: https://gs.statcounter.com/social-media-stats/platform/taiwan
- Captions research: https://mdpi.com/2079-8954/10/5/133 ; https://mdpi.com/2227-7102/13/3/274 ; Montero Pérez, Van den Noortgate & Desmet (2013), System 41:720–739
- Guo, Kim & Rubin (2014): https://up.csail.mit.edu/other-pubs/las2014-pguo-engagement.pdf
- Wistia: https://www.wistia.com/state-of-video ; https://wistia.com/blog/insights-state-of-video-report
- Tools: https://www.descript.com ; https://www.castmagic.io/blog/opus-clip-pricing
- Internal: /home/user/speakwithdave/marketing/intro-video-script.md ; /home/user/speakwithdave/team/STATUS.md ; /home/user/speakwithdave/src/components/IntroVideo.astro
