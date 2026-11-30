---
name: knowledge-lifecycle-email
description: Expert knowledge pack: lifecycle and email marketing for small SaaS - behaviour-triggered sequences, trial and deadline emails without fake urgency, win-back, habit emails, deliverability rules, PECR/GDPR, measuring small lists.
user-invocable: false
---

> Researched 30 Nov 2026 by the team's research agents (sources and dates inline). Refresh quarterly (next: early March 2027); the owning specialist updates it when facts change. Claims tagged as verified, industry evidence or judgement as marked.

# Lifecycle and email marketing for small prosumer SaaS (2026): expert knowledge pack

Checked 30 Nov 2026. Labels: **[Fact]** = primary or official source; **[Industry]** = vendor or agency data, often self-interested; **[Judgement]** = practitioner opinion, mine included. Method: page fetching was blocked for most hosts in this session (gov.uk, ICO, ASA, Google, Mailchimp), so facts come from search summaries of the primary pages. Re-read the live pages before anything legal ships.

---

## 1. Core mechanics: what a top lifecycle marketer knows

1. **Email is the notification layer on top of a product loop. It is not the loop.** An email works when it sends someone back to do the one product action that creates value. For PlanWise that means: make a lesson for a named student, teach it, have the student page remember the words, then make the next lesson. Each email gets one call to action, linked straight to the screen where that action happens. If a lifecycle email has three links of equal weight, nobody planned it. [Judgement]
2. **Trigger on state and send on schedule.** The best programmes mix the two. A behaviour (or the lack of one) decides *whether* a message goes and *which* message it is. A clock decides *when*: a sensible hour in the user's timezone, a delay, a quiet window. Pure time-based drips send "add your first student!" to someone who added three yesterday. That is the commonest way a small SaaS looks careless. Vendor data says triggered email beats scheduled email on opens, clicks and conversion (often quoted at 2–4x). Those figures are mostly self-interested and usually compare triggered emails with newsletters rather than with matched drips, so the direction is credible and the size is not ([search summary of Klaviyo, Campaign Monitor and Intercom claims, checked 30 Nov 2026](https://valasys.com/behavior-based-email-vs-time-based-drip/)). [Industry]
3. **Exit conditions matter more than entry conditions.** Each sequence needs a rule that removes the person once they have done the thing. PlanWise already does this once: the welcome flow removes anyone tagged `Unlimited`. The same pattern should cover "made a lesson", "added a student" and "taught a class". [Fact, repo memory `.agents/memory/mailchimp-plan-tags.md`]
4. **Deliverability is a reputation system, and small senders still have a reputation.** Gmail, Yahoo and Microsoft judge the From domain (planwiseesl.com), not just Mailchimp's IPs. Below the 5,000-a-day "bulk" line the formal penalties do not apply. The filters still learn from complaints, deletes without reading, and replies.
5. **Opens are no longer a reliable measure.** Apple Mail Privacy Protection loads the tracking pixel whether or not anyone reads the email. Mailchimp itself says opens are unreliable for MPP contacts and tells you to use clicks, and to resend to "did not click" rather than "did not open" ([Mailchimp MPP FAQ](https://mailchimp.com/help/apple-privacy-faq/)). [Fact]
6. **Transactional and marketing email are different legal and technical objects.** Under PECR, an email that "only provides administrative information and does not promote anything" falls outside the direct-marketing rules. Add any promotional element and it becomes marketing ([ICO key concepts](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-direct-marketing-using-electronic-mail/key-concepts-for-direct-marketing-using-electronic-mail/); [Halfords penalty, 2022](https://www.lewissilkin.com/insights/2022/09/27/direct-marketing-emails-v-service-messages-102hxwf)). A next-class reminder that also says "Upgrade to Unlimited" is a marketing email. [Fact]
7. **Under UK law, most tutors count as consumers.** Sole traders and most partnerships are "individual subscribers", so the consumer rules for email marketing (consent or soft opt-in) apply to them. PlanWise's audience of freelance tutors does not get the lighter B2B treatment ([ICO B2B marketing](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/business-to-business-marketing/)). [Fact]

---

## 2. Current facts and numbers (dated, sourced)

### Mailbox-provider sender rules

| Provider | What applies | Source |
|---|---|---|
| **Gmail** (since Feb 2024; enforcement stepped up Nov 2025) | All senders: SPF or DKIM, valid forward and reverse DNS, TLS, user-reported spam rate kept low. Bulk senders (about 5,000+ a day to personal Gmail): SPF **and** DKIM, a DMARC record (p=none is acceptable), the From domain aligned with SPF or DKIM, RFC 8058 one-click List-Unsubscribe on marketing mail (a body link or mailto alone does not count), unsubscribes processed within 2 days, spam rate aimed below 0.1% and never reaching 0.3%. At 0.3% or above you lose mitigation until you have spent 7 consecutive days below it. Transactional mail is exempt from one-click. | [Gmail sender guidelines FAQ](https://support.google.com/mail/answer/14229414?hl=en), [Google blog Oct 2023](https://blog.google/products/gmail/gmail-security-authentication-spam-protection/), checked 30 Nov 2026 |
| **Yahoo/AOL** | Bulk: SPF + DKIM, DMARC p=none or stronger that passes with relaxed alignment, one-click List-Unsubscribe (RFC 8058 POST strongly recommended), honoured within 2 days, complaints below 0.3% (counted on mail delivered to the inbox). Transactional exempt. | [Yahoo Sender Best Practices](https://senders.yahooinc.com/best-practices/), [FAQs](https://senders.yahooinc.com/faqs/) |
| **Microsoft (Outlook.com/Hotmail/Live)** from 5 May 2025 | Over 5,000 a day: SPF and DKIM pass, DMARC p=none or stronger, alignment with SPF or DKIM. Non-compliant mail goes to Junk first, then is rejected with `550 5.7.515`. | [Microsoft Tech Community](https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730), [Microsoft support](https://support.microsoft.com/en-gb/outlook/fix-ndr-error-550-5-7-515-in-outlook-com) |
| **Gmail "Manage subscriptions"** (announced 8 Jul 2025) | Lists senders by how often they send, each with one-click unsubscribe. | [Klaviyo summary](https://www.klaviyo.com/blog/gmail-updates-manage-subscription-view-and-purchases-view), [eMarketer](https://www.emarketer.com/content/email-marketers-on-notice-gmail-eases-unsubscribing) [Industry] |

**Mailchimp specifics.** When the automatic unsubscribe link is present, Mailchimp adds the List-Unsubscribe header itself. The body unsubscribe link has moved to two clicks to reduce bot opt-outs, which Mailchimp says does not affect Gmail or Yahoo compliance ([About unsubscribes](https://mailchimp.com/help/about-unsubscribes/)). To get DMARC alignment you need Mailchimp's domain authentication (DKIM CNAMEs) on planwiseesl.com plus a published DMARC record ([Mailchimp newsroom](https://mailchimp.com/newsroom/google-changes-bulk-senders/)). Mailchimp warns first and then suspends accounts whose abuse complaints or bounces are too high, and it does not publish the thresholds. Its own Transactional documentation gives complaints under 0.1% and bounces under 5% as rules of thumb ([About abuse complaints](https://mailchimp.com/help/about-abuse-complaints/), [Transactional reputation](https://mailchimp.com/developer/transactional/docs/reputation-rejections/)). [Fact]

**Mailchimp automation tiers.** An Event API trigger (a custom event the app posts, such as `lesson_created`) can start a *single-step* flow on Essentials. Multi-step flows need Standard or higher, and the Free plan has no event-based flows ([All starting points](https://mailchimp.com/help/all-the-starting-points/), [Events guide](https://mailchimp.com/developer/guides/create-custom-events/)). [Fact; plan names change, so check in-app]

**Open-rate distortion.** Litmus-based figures for Apple Mail/MPP's share of opens range from about 49% to over 50% for 2025–26 ([Benchmark Email citing Litmus, May 2025](https://www.benchmarkemail.com/blog/mail-privacy-protection); [Litmus market share](https://www.litmus.com/email-client-market-share)). [Industry]

### UK law

- **DMCC Act 2024: the CMA can fine directly.** Since 6 April 2025 the CMA can fine up to the higher of £300,000 or 10% of worldwide turnover for unfair commercial practices. Schedule 20 lists 32 practices that are banned outright. They include falsely stating that a product will be available only for a very limited time, and the enforcer no longer has to show the effect on the average consumer ([CMA207 guidance, 18 Nov 2025](https://assets.publishing.service.gov.uk/media/691b9bd821ef5aaa6543ee6f/Unfair_commercial_practices_CMA207_18_Nov_2025__2_.pdf); [Ashurst commentary](https://www.ashurst.com/en/insights/mind-the-nudge-the-dmccs-crackdown-on-manipulative-online-design/)). [Fact]
- **The CMA's line on urgency.** If an end date is stated truthfully and is not otherwise misleading, it is unlikely to be a problem. A timer that restarts when it hits zero, an offer whose price does not change afterwards, or a near-identical promotion that starts shortly after are all treated as misleading. The CMA took action against Emma Sleep and Wowcher, and in Nov 2025 opened investigations into Wayfair and Appliances Direct ([CMA207](https://assets.publishing.service.gov.uk/media/691b9bd821ef5aaa6543ee6f/Unfair_commercial_practices_CMA207_18_Nov_2025__2_.pdf); [CMA Wowcher](https://www.gov.uk/government/news/cma-secures-over-4-million-in-refunds-for-wowcher-customers)). [Fact]
- **DMCC subscription-contracts regime: not in force yet.** A government response in April 2026 moved expected commencement to **spring 2027**, from autumn 2026. Once it starts it brings pre-contract information duties, reminder notices (including before a free or discounted trial rolls into paid), easy exit and cooling-off rights ([Taylor Wessing, Apr 2026](https://www.taylorwessing.com/en/insights-and-events/insights/2026/04/subscription-contracts); [Ashurst Perkins Coie](https://www.ashurstperkinscoie.com/en/insights/click-subscribe-comply-preparing-for-the-uks-new-subscription-contract-regime/)). Exact reminder timings depend on the secondary legislation. [Fact; timing uncertain]
- **CAP Code on "free".** Rule 3.23: a product may not be called "free" if the consumer has to pay anything beyond the unavoidable cost of responding, and the ad must make the extent of the commitment clear. Rule 3.26: "free trial" may not describe money-back offers or offers that need a non-refundable purchase. For subscription trials the ad must say whether a paid subscription starts automatically and what it costs. "T&Cs apply" on its own is not enough ([ASA: use of "free"](https://asa.org.uk/advice-online/use-of-free.html); [ASA subscription traps](https://www.asa.org.uk/advice-online/promotional-marketing-subscription-traps.html)). CAP covers marketing emails because they are marketing communications. [Fact; rule numbers taken from ASA summaries]
- **PECR as amended by the Data (Use and Access) Act 2025.** The main PECR amendments took effect on **5 Feb 2026** (SI 2026/82). Maximum PECR fines rose from £500,000 to **£17.5m or 4% of global turnover**, matching UK GDPR. A charity soft opt-in was added, and the DPA 2018 definition of direct marketing now applies ([ICO DUAA summary](https://ico.org.uk/about-the-ico/what-we-do/legislation-we-cover/data-use-and-access-act-2025/the-data-use-and-access-act-2025-duaa-summary-of-the-changes/privacy-and-electronic-communications); [Bratby Law](https://bratby.law/duaa-takes-effect-ico-enforcement/)). [Fact; verify the date on legislation.gov.uk]
- **Soft opt-in (PECR reg 22(3)).** It needs all of these: (a) you got the details yourself while selling, or "negotiating" a sale, to the person; (b) you market only your own similar products or services; (c) you gave a simple opt-out when you collected the details and (d) in every message. The ICO gives **signing up for a free trial** as an example of negotiation. Browsing a website is not negotiation ([ICO e-mail rules](https://ico.org.uk/for-organisations/guide-to-pecr/guidance-on-direct-marketing-using-electronic-mail/what-are-the-rules-on-direct-marketing-using-electronic-mail)). [Fact]
- **How long permission lasts.** No fixed expiry. It depends on context and what the person would reasonably expect, judged against how recent the relationship is ([ICO Plan direct marketing](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/direct-marketing-guidance/plan-direct-marketing/); [Osborne Clarke](https://marketinglaw.osborneclarke.com/advertising-regulation/new-ico-guidance-on-direct-marketing/)). [Fact]
- **Asking for consent is itself marketing.** In March 2017 the ICO fined Flybe (£70k) and Honda (£13k) for "update your preferences" or re-permission emails sent to people without valid marketing permission ([Lewis Silkin](https://lewissilkin.com/en/insights/ico-fines-flybe-and-honda); [RPC](https://rpclegal.com/snapshots/data-protection/ico-issues-fines-for-emails-seeking-consent-to-marketing)). [Fact]

---

## 3. Frameworks and mental models

1. **State machine, not calendar.** List the user's states, for example: signed up → made a lesson → added a student → taught (marked "We did this") → made a second lesson for the same student → weekly habit → paid. Each move between states gets *at most one* email, sent only if the user stalls there for X hours. Use this framework for onboarding and activation.
2. **"Job of this email" test.** In one sentence: what will the reader do in the product within 10 minutes of reading? If you cannot say, do not send it. Use it for every email.
3. **Three streams, three rulebooks.**
   - Transactional: receipts, password resets, the class reminder the tutor set up. Sent from the app, no promotion, no marketing unsubscribe needed. Still offer a setting to turn off optional reminders.
   - Lifecycle/behavioural marketing: Mailchimp flows, soft opt-in, one-click unsubscribe.
   - Broadcast campaigns: win-back, deadlines, news.

   Suppression rules apply across all three. Use this whenever a new email type is proposed.
4. **Frequency budget per person.** Set a cap, for example no more than 1 marketing email in 72 hours and 3 in 14 days. Add a priority order: transactional > deadline that is truly time-bound > behavioural > win-back > news. When two are due, the lower one waits or is dropped. Use it whenever flows overlap, which they do in December.
5. **Honest deadline formula.** A deadline email that converts without fake urgency has four parts: a real date with a timezone, what changes, what *does not* change, and the exact cost. "On 10 Dec at 23:59 UK time, new custom lessons need a plan ($19.99/month). Your library lessons, student pages and flashcards keep working." The "what does not change" line builds trust and keeps teachers using the product who will not buy now. Use it for trial-end, free-period-end and coupon-expiry emails.
6. **Ladder of evidence for tiny lists.** Most trustworthy first: payment, then a real product action, then a reply, then a click, then an open. Below a few thousand recipients, choose by the top two rungs and use the bottom one only to detect breakage.
7. **Sunset policy.** Engaged → at risk → re-engage (2–3 emails) → suppress. Use it for any list older than about 6 months, and before every win-back.

---

## 4. Benchmarks (realistic for a list of about 200)

| Metric | Realistic range | Basis |
|---|---|---|
| Opens reported by Mailchimp | 35–55% (inflated by MPP) | Mailchimp Education & Training 35.6% open, 3.0% click, 0.18% unsub (data last updated Dec 2023) ([Mailchimp benchmarks](https://mailchimp.com/resources/email-marketing-benchmarks/)); MailerLite 2025 software/web apps 39.3% open, 1.15% click ([MailerLite](https://www.mailerlite.com/blog/email-marketing-benchmarks)) [Industry] |
| Click rate, warm onboarding email with one CTA | 5–15% of recipients | [Judgement]; triggered email usually clears broadcast click rates of 1–3% |
| Click rate, cold win-back email | 1–4% | [Judgement] informed by the vendor ranges below |
| Programme reactivation of lapsed contacts | Vendors quote 5–20%, but measured on large ecommerce lists that lapsed recently (30–90 days). A cold SaaS list that lapsed long ago will do worse. | [eightx](https://eightx.co/blog/average-win-back-reactivation-rate-benchmarks), [adwave](https://adwave.com/resources/email-reactivation-sequence) [Industry, weak] |
| Expected outcome for PlanWise's ~200 older sign-ups | Roughly 5–15% hard bounce or invalid if the addresses are 1–3 years old; 5–15 clickers; 2–6 people make a lesson; 0–2 pay | [Judgement]; treat as a prior, not a forecast |
| Unsubscribes on a cold-list send | 1–3% per email (2–6 people) | [Judgement] |
| Spam complaints | **1 complaint on a 200-person send = 0.5%**, above Gmail's 0.3% line on paper | Arithmetic. Gmail's formal 0.3% rule applies to bulk senders, and Postmaster Tools may show no data at this volume, but filters and Mailchimp still count complaints ([Suped](https://www.suped.com/knowledge/email-deliverability/sender-reputation/how-strictly-does-gmail-enforce-the-03percent-spam-rate-policy)) |
| Reply rate, plain personal founder email to active users | 10–30% | [Judgement]; strongly affected by whether the email asks one real question |
| Free-trial reminder effect | ShareFile A/B test: a sign-up form offering a trial-end reminder converted **62% vs 53%** to paid (single company, MarketingSherpa) | [MarketingSherpa](https://marketingsherpa.com/article/case-study/simple-email-cancellation-reminder-lifts) [Industry] |
| Reminder lead time | RCT (Kaiser Permanente, 2018): two reminders, 3 days and 1 day before, beat either one alone (no-show 4.4% vs 5.8% / 5.3%). A UK review found 1–7 days of lead time made no difference to attendance. | [AJMC 2018 RCT](https://www.ajmc.com/view/optimizing-number-and-timing-of-appointment-reminders-a-randomized-trial); [NCBI review](https://ncbi.nlm.nih.gov/books/n/ukhsdr0234/app7) [Fact, health context] |

**Small-sample maths.** If 3 of 200 people convert, the 95% interval runs from about 0.5% to 4.3%. If 0 of 200 convert, the upper bound is about 1.5% (the "rule of three": 3/n). An A/B test of subject lines on 200 people cannot tell apart anything smaller than a doubling of the rate. Do not run one. Pick the better version by judgement, send it, and read the replies. [Fact, standard statistics]

---

## 5. Contrarian insights

1. **On a tiny list the biggest deliverability risk is one annoyed person, not authentication.** One spam complaint or one recycled spam trap on a 200-address send outweighs everything else. Cutting the list hard (sending to fewer, better addresses) beats writing better copy. Some mailbox providers turn accounts abandoned for about 2 years into recycled spam traps ([CMSWire](https://www.cmswire.com/digital-marketing/5-truths-about-inactive-email-subscribers/); [Spamhaus on sunset policies](https://www.spamhaus.org/resource-hub/deliverability/what-is-an-email-sunset-policy-and-why-do-you-need-one)).
2. **Ten win-back campaigns is too many for a cold list.** People who have not clicked after the first 2–3 emails should stop getting them. The rest of the series goes only to people who clicked or logged in. Win-back is a filter that finds the few who care, not a funnel you push everyone through.
3. **"Re-confirm your subscription" emails are not a free hygiene step.** If someone had no valid permission, the email asking for it breaks PECR as well (Flybe/Honda). They are only lawful for people you may already market to. Where permission is doubtful, the safe option is to *not send* and suppress the address.
4. **Plain text usually wins for founder-led SaaS, but not because of the format.** HubSpot's own tests found image-heavy HTML got about 51% fewer clicks than plain text ([HubSpot](https://blog.hubspot.com/marketing/plain-text-vs-html-emails-data)). Litmus found its first test was confounded because the copy differed between versions ([Litmus](https://www.litmus.com/blog/the-results-are-in-a-b-testing-html-vs-plain-text-emails)). What wins is a short email that reads like it came from one person and has one link. In Mailchimp, use a minimal "plain" template with a real logo-free header, because pure text cannot track clicks.
5. **A truthful deadline converts better than a fabricated one, and in the UK it is the only legal kind.** People pay at real deadlines because a real thing changes. Repeating a deadline you have already used (a "last chance" coupon that comes back in January) teaches the list to ignore you and is now a banned-practice risk.
6. **The best "habit email" is not marketing at all.** It is a service the tutor asked for: "Maria's class is tomorrow at 15:00. Her lesson is ready, and here are the 6 words she's reviewing." Tutors would lose something by unsubscribing, and it brings them back weekly with no sales line. Put a pitch in it and it becomes marketing, and it loses that position.
---

## 6. Failure modes and traps

- **Wrong trial-length copy.** "Your trial ends tomorrow" on day 4 of a 14-day trial is a false statement (CAP 3.1; DMCC misleading action). It is the most damaging bug a lifecycle programme can have.
- **Paying users told their trial is ending.** The `Unlimited` tag prevents this today. Every new way of granting a plan (coupon, manual comp, legacy Stripe) must set it (repo memory: /home/user/fullplanwise/.agents/memory/mailchimp-plan-tags.md).
- **Fake urgency:** countdown GIFs, "only 3 spots left" for software, "last chance" followed by an extension, fake "Re:" or "Fwd:" subjects.
- **Conditional "free":** after 10 Dec, say "free library lessons", never "free AI lessons".
- **A pitch inside a service email** (the Halfords pattern).
- **December pile-up:** win-back, welcome, FOUNDER, personal founder emails and next-class emails can all reach one person in the same week. Gmail's subscription manager now shows that frequency right beside one-click unsubscribe.
- **Time zones and holidays:** "ends tonight" is wrong in Tokyo. Avoid sending on 24–26 Dec and 31 Dec–1 Jan. [Judgement]
- **Judging engagement by opens:** MPP makes every Apple user look engaged, so they are never pruned.

---

## 7. Signature questions before recommending anything

1. What product action should this email cause, and how will we see it in the app's data within 48 hours?
2. What is the exit condition, and is it wired up (tag or event)?
3. On what lawful basis is each recipient on this list? For soft opt-in: was an opt-out offered at sign-up, is the product similar, and is the relationship recent enough that they would expect this?
4. Is this transactional or marketing? Would one promotional sentence change that?
5. What is the most email this person could get this week from all streams combined?
6. Is every date, price and "free" claim literally true for the recipient at the moment they read it, including paying users, library-only users and other time zones?
7. Does the in-app screen say exactly the same thing (date, price, what still works)?
8. What do we do if nobody clicks? (Stop rule decided before sending.)
9. Who is excluded: paying users, recent sign-ups already in the welcome flow, people Dave emails personally, bounces, unsubscribes?
---

## 8. Application to Dave (PlanWise ESL), ranked

Context from the repo, 30 Nov 2026: about 215–217 accounts, 191 Mailchimp contacts (win-back list ~200), a handful paying. Free period ends 10 Dec 23:59 UK. After that there are no new custom lessons without a plan, and library lessons stay teachable. FOUNDER emails go on 11 and 13 Dec, and the code expires 13 Dec. Next-class emails start 14 Dec (`NEXT_CLASS_EMAILS` flag, app-sent). Win-back runs 1 Dec–4 Jan (10 campaigns). Sources: `team/STATUS.md`, `team/history/2026-11-30-earlier-chats.md`.

**1. Fix the live welcome-flow copy before 1 Dec. Effort S. Highest priority.**
STATUS lists the problems. Email 1 still has a Cambly line, which Dave asked to remove everywhere. Emails 4 and 5 are timed for a 5-day trial ("ends tomorrow" on day 4, "has ended" on day 6), but the product states a 14-day trial, and the 10 Dec free-period end has to fit with both. Mis-stating when a trial ends is the most likely CAP or CMA problem in the programme. Decide one rule (14 days from sign-up, or 10 Dec for everyone, or both with a stated priority), then rewrite emails 4 and 5 and the banner to match it. This is hygiene rather than a moat, but nothing else works without it.

**2. Authenticate and protect the domain this week. Effort S.**
In Mailchimp, authenticate planwiseesl.com (DKIM CNAMEs) and publish `_dmarc` `v=DMARC1; p=none; rua=mailto:…`. Check that SPF includes Fasthosts for Dave's personal mail, and that the app's mailer for next-class emails signs DKIM on the same or a sub-domain. The rules for under-5,000-a-day senders are lighter, but alignment is what keeps a tiny sender out of spam. *Not a moat, just table stakes.*

**3. Cut the win-back list hard before 1 Dec, and change "10 campaigns" into "3 for everyone, the rest for responders". Effort S.**
- Remove: hard bounces, role addresses, obvious typos, anyone who unsubscribed before, current active users (they are in other flows), paying users, and anyone whose sign-up did not offer a marketing opt-out (PECR soft-opt-in condition (c)). Dave needs to confirm how the older product's sign-up form worked. If it is unknown, the cautious course is to email only addresses that were active in the last ~2 years, or to treat the first email as clearly service-adjacent product news with a prominent opt-out. That is a judgement call; record it.
- Send in two or three batches over several days, not all at once (Spamhaus advice on staggering re-engagement).
- Email 1 (1 Dec): plain, from "Dave Jackson", one link to *teach a free library lesson* or *make a lesson for one named student*. Email 2: proof of the memory ("the second lesson skipped the words Maria already knew"). Email 3: the honest 10 Dec change.
- Stop rule: anyone with no click and no login after email 3 is suppressed. Emails 4–10 (mid-Dec to 4 Jan) go only to clickers and logged-in users, and skip 24–26 Dec and 31 Dec–1 Jan.
- Expect single-digit numbers of returning tutors. Judge success by lessons made and students added, not opens.
- *Why a big competitor can't copy it:* the email is a real teacher, with 10 years and about 2,000 students, writing personally. Twee or ChatGPT can't send that.

**4. Write the 10 Dec / FOUNDER emails with the honest deadline formula. Effort S.**
- Pre-announce in in-app banner + one email around 7–8 Dec; 11 Dec "free period has ended: what still works"; 13 Dec "FOUNDER code ends today, 23:59 UK" (only if the code truly dies then and is not brought back in January; if a January offer is planned, make it different and say so honestly).
- Each email: the date with a timezone, the price ($19.99/month; the FOUNDER discount and its exact terms, including how long it lasts), what does *not* change (library lessons, student pages, flashcards, and the 2 free starting lessons *if* Dave says yes to keeping them), and how to cancel.
- Do not send the 11 and 13 Dec emails to people who already paid (exclude the `Unlimited` tag) or to win-back non-responders (already suppressed). The 4 Jan email must say "upgrade to make *new custom* lessons", not "to make lessons", because library lessons stay teachable (flagged in STATUS).
- The DMCC reminder-notice rules are expected in spring 2027, and building reminders now costs nothing. *Moat:* small. A founder who says plainly what stays free earns more trust than an upsell wall.

**5. Make the onboarding flow respond to behaviour using tags or events from the app. Effort M.**
Reuse the pattern in `server/mailchimp-plan-tags.ts`: have the app set Mailchimp tags or post Events at key moments, then let the flows branch and exit on them. Suggested map (one email per stall, 24–48 h delay, sent at 08:00 in the user's time zone if known):

| Event / stall | Message (single CTA) |
|---|---|
| Signed up, no lesson after 24 h | "Make a lesson for one real student you teach this week" → lesson maker with the student-name field |
| Lesson made, **no student added after 24 h** (the known drop) | "Add Maria so her next lesson skips the words she knows" → add-student screen with this lesson attached |
| Student added, no class marked taught after 7 days | "How did it go? Tap 'We did this' so the next lesson builds on it" |
| Taught once, no 2nd lesson for that student in 7 days | "Ready for Maria's lesson 2? It will reuse 6 of her words" (show the real number) |
| Active, then 14 days of nothing | One plain founder check-in that asks a question ("What got in the way?"), then stop |

Multi-step event flows need Mailchimp Standard. On Essentials, use single-step event flows (one email per event) or tag-triggered flows. *Moat:* the emails can quote the student's own known words and lesson count, which ChatGPT-by-hand and library competitors do not have.

**6. Next-class emails (from 14 Dec): keep them a pure service and batch them. Effort S–M.**
- Content: the class time, the student, "lesson ready / not yet made", the words being reviewed, one link to open or make the lesson. No upgrade pitch, so it stays transactional. Put the plan status in the app instead.
- Timing: the evening before, or about 24 h before, in the tutor's time zone. Optionally a second nudge the morning of the class *only if no lesson is ready*, following the two-reminder RCT finding.
- Frequency cap: **one digest per tutor per day** ("Tomorrow: 3 classes, 2 lessons ready"), never one email per student. Add an on/off setting and a weekly-digest option.
- Do not send marketing campaigns on the same day as a next-class digest. *Moat:* it is tied to a tutor's real teaching rhythm and per-student memory. Library sites (ESL Brains, Linguahouse) have no idea when a tutor's next class is.

**7. Keep personal founder emails personal. Effort S.**
For the 17 personal emails on 2 Dec and any later ones: plain text from Dave's real mailbox, about 80–150 words, one specific observation about *their* account, one question, no links or one. Do not also send them that day's Mailchimp campaign (exclude them by tag). Measure by replies and by whether they make a second lesson within 7 days. *Moat:* Dave is a working teacher with real credentials. Funded rivals cannot fake that at scale.

**8. One source of truth for dates and wording. Effort S.**
Put "10 Dec 23:59 UK", "$19.99/month", "library stays free", the FOUNDER terms and the trial length in `shared/site-facts.ts` (or alongside it) and copy them word for word into the Mailchimp emails, the banner and the pricing page. A mismatch between the app and an email makes a true deadline look fake.

**9. Measure like a tiny company. Effort S.**
Weekly, read from the scoreboard rather than from Mailchimp:
- Who received each flow email.
- How many did the target action within 48 h, compared with the previous week's stalled users.
- Replies.
- Payers.

Turn on Mailchimp bot filtering, segment on "did not click", and ignore opens. Do not run A/B tests below about 1,000 recipients per arm.

**Warnings (ranked):**
1. Wrong trial-length copy.
2. Pitches inside service emails.
3. Re-permission emails to people without valid permission.
4. December pile-up of emails.
5. Reusing the FOUNDER deadline.
6. Unauthenticated second sending stream.

---

## 9. Sources (all checked 30 Nov 2026 via search summaries; WebFetch to these hosts was blocked in this session)

- Gmail sender guidelines FAQ: https://support.google.com/mail/answer/14229414?hl=en
- Gmail sender guidelines: https://support.google.com/a/answer/81126?hl=en
- Google blog, new sender requirements (Oct 2023): https://blog.google/products/gmail/gmail-security-authentication-spam-protection/
- Yahoo Sender Best Practices / FAQs: https://senders.yahooinc.com/best-practices/ , https://senders.yahooinc.com/faqs/
- Microsoft high-volume sender requirements (May 2025): https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730 ; https://support.microsoft.com/en-gb/outlook/fix-ndr-error-550-5-7-515-in-outlook-com
- Mailchimp: unsubscribes https://mailchimp.com/help/about-unsubscribes/ ; sender changes https://mailchimp.com/newsroom/google-changes-bulk-senders/ ; MPP FAQ https://mailchimp.com/help/apple-privacy-faq/ ; bot filtering https://mailchimp.com/help/about-bot-activity/ ; starting points https://mailchimp.com/help/all-the-starting-points/ ; events guide https://mailchimp.com/developer/guides/create-custom-events/ ; abuse complaints https://mailchimp.com/help/about-abuse-complaints/ ; transactional reputation https://mailchimp.com/developer/transactional/docs/reputation-rejections/ ; benchmarks https://mailchimp.com/resources/email-marketing-benchmarks/
- Suped on Gmail 0.3% enforcement: https://www.suped.com/knowledge/email-deliverability/sender-reputation/how-strictly-does-gmail-enforce-the-03percent-spam-rate-policy
- Gmail Manage subscriptions: https://www.klaviyo.com/blog/gmail-updates-manage-subscription-view-and-purchases-view ; https://www.emarketer.com/content/email-marketers-on-notice-gmail-eases-unsubscribing
- Litmus email client market share: https://www.litmus.com/email-client-market-share ; Benchmark Email on MPP: https://www.benchmarkemail.com/blog/mail-privacy-protection
- CMA207 Unfair commercial practices (18 Nov 2025): https://assets.publishing.service.gov.uk/media/691b9bd821ef5aaa6543ee6f/Unfair_commercial_practices_CMA207_18_Nov_2025__2_.pdf
- CMA Wowcher: https://www.gov.uk/government/news/cma-secures-over-4-million-in-refunds-for-wowcher-customers ; CMA urgency claims: https://www.gov.uk/government/publications/using-urgency-and-price-reduction-claims-online
- Ashurst on DMCC nudges: https://www.ashurst.com/en/insights/mind-the-nudge-the-dmccs-crackdown-on-manipulative-online-design/
- DMCC subscriptions delay: https://www.taylorwessing.com/en/insights-and-events/insights/2026/04/subscription-contracts ; https://www.ashurstperkinscoie.com/en/insights/click-subscribe-comply-preparing-for-the-uks-new-subscription-contract-regime/
- ASA/CAP: https://asa.org.uk/advice-online/use-of-free.html ; https://www.asa.org.uk/advice-online/promotional-marketing-subscription-traps.html ; https://www.asa.org.uk/type/non_broadcast/code_section/03.html
- ICO DUAA PECR summary: https://ico.org.uk/about-the-ico/what-we-do/legislation-we-cover/data-use-and-access-act-2025/the-data-use-and-access-act-2025-duaa-summary-of-the-changes/privacy-and-electronic-communications ; https://bratby.law/duaa-takes-effect-ico-enforcement/
- ICO electronic mail rules / soft opt-in: https://ico.org.uk/for-organisations/guide-to-pecr/guidance-on-direct-marketing-using-electronic-mail/what-are-the-rules-on-direct-marketing-using-electronic-mail
- ICO key concepts (service messages): https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-direct-marketing-using-electronic-mail/key-concepts-for-direct-marketing-using-electronic-mail/
- ICO B2B marketing (sole traders): https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/business-to-business-marketing/
- ICO plan direct marketing / consent duration: https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/direct-marketing-guidance/plan-direct-marketing/ ; https://marketinglaw.osborneclarke.com/advertising-regulation/new-ico-guidance-on-direct-marketing/
- Halfords (2022): https://www.lewissilkin.com/insights/2022/09/27/direct-marketing-emails-v-service-messages-102hxwf
- Flybe/Honda (2017): https://lewissilkin.com/en/insights/ico-fines-flybe-and-honda ; https://rpclegal.com/snapshots/data-protection/ico-issues-fines-for-emails-seeking-consent-to-marketing
- HubSpot plain text vs HTML: https://blog.hubspot.com/marketing/plain-text-vs-html-emails-data ; Litmus: https://www.litmus.com/blog/the-results-are-in-a-b-testing-html-vs-plain-text-emails
- Triggered vs drip (vendor): https://valasys.com/behavior-based-email-vs-time-based-drip/
- Win-back benchmarks (vendor): https://eightx.co/blog/average-win-back-reactivation-rate-benchmarks ; https://adwave.com/resources/email-reactivation-sequence
- Sunset/spam traps: https://www.spamhaus.org/resource-hub/deliverability/what-is-an-email-sunset-policy-and-why-do-you-need-one ; https://www.cmswire.com/digital-marketing/5-truths-about-inactive-email-subscribers/
- Trial reminder A/B (ShareFile): https://marketingsherpa.com/article/case-study/simple-email-cancellation-reminder-lifts
- Reminder timing RCT (2018): https://www.ajmc.com/view/optimizing-number-and-timing-of-appointment-reminders-a-randomized-trial
- MailerLite 2025 benchmarks: https://www.mailerlite.com/blog/email-marketing-benchmarks
- Internal: /home/user/fullplanwise/team/STATUS.md ; /home/user/fullplanwise/team/history/2026-11-30-earlier-chats.md ; /home/user/fullplanwise/.agents/memory/mailchimp-plan-tags.md
