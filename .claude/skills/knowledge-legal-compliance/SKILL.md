---
name: knowledge-legal-compliance
description: Expert knowledge pack (not legal advice): consumer law, subscriptions, CAP Code and DMCC, reviews, UK/EU GDPR, PECR and cookies, children's data, terms and privacy pages, VAT questions, platform terms - for a cross-border sole trader and a small SaaS.
user-invocable: false
---

> Researched 30 Nov 2026 by the team's research agents (public version: section 8 is private). Refresh quarterly. Not legal advice.

# Legal and Regulatory Compliance for a UK Sole Trader in Cambodia and a Small Global SaaS: Expert Knowledge Pack

*Written as a senior in-house counsel's working notes, 30 Nov 2026. This is not legal or tax advice. Items marked **[LAWYER]** or **[ACCOUNTANT]** need a qualified professional before Dave acts on them.*

Evidence tags: **[V]** checked against a primary or official source in this session; **[I]** law-firm or industry commentary; **[J]** expert judgement; **[U]** from prior knowledge, not re-checked this session. The web-search budget ran out partway through the research, so some items are [U]. Those need a quick check before anyone relies on them.

This pack goes deeper than the risk section of `knowledge-measurement-economics-risk` and reads Dave's live legal pages in both repos.

---

## 1. Core mechanics: what a top practitioner knows that a generalist gets wrong

1. **Jurisdiction follows the customer, not the founder.** Under Rome I Art 6 (retained in UK law), a trader who "directs activities" to a consumer's country cannot contract out of that country's mandatory consumer protections. A governing-law clause naming England does not remove a German buyer's EU rights. Both sites direct activity at many countries [U, CJEU *Pammer/Alpenhof*].

2. **Each regime asks first whether the customer is a "consumer" or a "trader".** UK consumer law protects individuals acting "wholly or mainly" outside their trade (CRA 2015 s.2). Most PlanWise buyers are tutors buying a tool for their business, so they are *traders*. B2B sales fall outside the CCR 14-day right, the UK subscription regime (B2B excluded [I, Lewis Silkin Sep 2026]) and the EU withdrawal button. Hobby tutors, volunteers and parents teaching their own child are consumers. Build to the consumer standard anyway (cheap, and signups can't be sorted), but know the exposure is smaller than it looks. Speak with Dave is the opposite case: almost every buyer is a consumer, including professionals whose employer does not pay.

3. **Live human teaching and automated SaaS are different products for VAT.** HMRC's e-services test is "automatically delivered... with minimal or no human intervention". HMRC's own table treats a course with live tutor support, and a live webinar, as *not* electronically supplied [V, HMRC VATPOSS13550; gov.uk "VAT rules for supplies of digital services to consumers"]. So PlanWise (AI-generated lessons) is an electronically supplied service, taxed where the customer is. Dave's one-to-one Zoom lessons are probably not. They fall under the general B2C rule, which taxes where the supplier belongs [I, Crowe]. That supplier is in Cambodia. The EU changed this for B2C from 1 Jan 2025: streamed or virtually available educational activities are taxed where the customer lives [V, European Commission place-of-taxation page; PwC NL; Deloitte BE].

4. **A non-UK-established seller has no UK VAT threshold.** The £90k threshold is for UK-established businesses. A non-established taxable person (NETP) must register for UK VAT on *any* UK taxable supply, "regardless of their value and including supplies of digital services" [V, VAT Notice 700/1; HMRC VATREG37050/37150]. If Dave is not UK-established, every B2C PlanWise sale to a UK consumer is technically a registration trigger.

5. **In GDPR the facts decide controller or processor, not the label.** The ICO says the contract label does not decide controller versus processor; actual control does [V, ICO edtech guidance, cited in the existing skill]. PlanWise's live privacy page says "Dave is the controller of the data described here", and that includes student data. The page later says "You are responsible for having the right to enter your students' information", which is processor-style language. The two statements conflict (fix in 8C1).

6. **Payment providers act as regulators.** A business account needs a legal entity, a tax ID, a physical location and a physical (non-virtual) bank account *in the account's country* [V, Stripe support "Requirements to open a Stripe account in another country"]. Stripe lists Cambodia as an unsupported business location [V, docs.stripe.com Tax/Cambodia]. A UK Stripe account held by someone living in Cambodia is only safe if the UK details Dave gave Stripe are true: a real UK address, a UK bank account and, ideally, a UK entity. Stripe can freeze balances, and that is the most likely way Dave loses money fast.

7. **Cancellation information is a condition, not a formality.** If a UK trader does not give the required cancellation information, the consumer's cancellation period stretches to 12 months plus 14 days (CCR reg 31). The consumer then owes **nothing** for services already supplied (reg 36(6)). Dave has no formal booking terms, only an FAQ that says refunds are not given for a change of mind. So every UK or EU package buyer may currently hold a 12-month right to cancel, with no deduction for the hours already taught [U for reg numbers; mechanism well established].

---

## 2. Current facts and numbers (dated and sourced)

**UK consumer law**
- **Subscription contracts regime (DMCC Act Part 4 Ch 2).** The draft Consumer Subscription Contracts (Cancellation and Information) Regulations 2026 were laid on 19 Oct 2026 with 77 pages of draft guidance. They are targeted to apply to contracts made on or after **1 Jan 2027**, subject to Parliament. [I, Lexology; Bratby Law; TLT; legislation.gov.uk/ukdsi/2026/9780348287912]. Core duties: pre-contract key information; reminders on a durable medium (email, not just in-app) after a free or discounted trial, before a renewal of 12 months or more, and every 6 months for rolling subscriptions; a 14-day initial cooling-off period and a 14-day renewal cooling-off after a trial or after a renewal of 12 months or more; easy online exit; and an end-of-contract notice within 24 hours of an online exit. B2B and existing contracts are out of scope, though the guidance treats it as best practice to give the same protection at renewal [I]. The final text may change.
- **Drip pricing.** Final CMA price-transparency guidance (CMA209) came out on 18 Nov 2025. Mandatory charges, including VAT and admin fees, must be in the headline total. The CMA opened 8 investigations and sent 100 advisory letters that day. In April 2026 it took an infringement decision against the AA/BSM driving schools over a mandatory booking fee, and it fined StubHub about £0.9m. On 19 Aug 2026 it opened three more cases, including driving lessons [I, CMS; Osborne Clarke; HSF Kramer Jul 2026]. Driving lessons are the nearest regulated analogue to paid lessons.

**EU consumer law**
- **Withdrawal function (CRD Art 11a, Directive 2023/2673).** Transposition was due 19 Dec 2025, and the rules apply from **19 Jun 2026**. Transposition is uneven. Italy prescribes the exact labels "recedi dal contratto qui" / "Conferma recesso". Ireland was put on formal notice. Belgium transposed by an Act of 19 Jul 2026. Estonia's rules are operational by 1 Sep 2026 [I, Hogan Lovells; Taylor Wessing Feb 2026; Osborne Clarke; Sorainen]. Non-EU sellers directing activity at EU consumers are covered [I, K&L Gates 8 Jul 2026].
- **EU AI Act Art 50** (transparency). The Digital Omnibus (Reg (EU) 2026/1744, reported in force 27 Jul 2026) postponed the high-risk rules to 2 Dec 2027 and 2 Aug 2028. Art 50 still applied from **2 Aug 2026**. Only the Art 50(2) machine-readable marking duty for generative systems already on the market got a grace period, reportedly to **2 Dec 2026** [I, Jones Walker; Gibson Dunn; secondary sources disagree, so check the Official Journal text].

**Tax**
- **UK NETP rule**: no registration threshold (above, [V]).
- **EU live-streamed education**: B2C taxed where the customer is from 1 Jan 2025 [V/I]. A non-EU supplier can account through the **non-Union OSS** scheme. The €10k EU-wide threshold applies only to EU-established suppliers, so it does not help Dave [U, Council Implementing Reg / OSS guide; confirm]. Education exemptions (VAT Directive Art 132(1)(i)/(j)) cover private tuition by teachers in some member states but are narrow and differ by state [I, Commenda].
- **Other digital-VAT regimes** (secondary, verify): Taiwan 5% with a TWD 480,000/yr B2C threshold for foreign e-service suppliers; Korea 10% with no threshold for non-resident e-services; [I/U, dodopayments and determinedai 2026 tables; quality mixed]. Turkey and China were not checked.
- **Cambodia**: Stripe Tax supports collecting Cambodian VAT for *remote* digital sellers but not for businesses located there [V, docs.stripe.com]. A non-resident e-commerce seller registers for simplified VAT through the GDT portal, with a reported threshold of KHR 250m/yr. Local businesses get a TIN, a patent (business-licence) tax renewed by 31 March, and possibly a Ministry of Commerce e-commerce licence under the 2019 E-Commerce Law [I, DFDL; Acclime; Emerhub; TaxDo]. Whether a resident individual needs the licence is unclear [I/U].

**Data protection**
- **UK ICO data-protection fee**: overseas controllers inside UK GDPR's territorial scope are expected to register and pay, and the ICO decides "case by case" whether to pursue non-payers [V, ICO dpfee FAQ]. The tier-1 fee is about £52/yr (raised in 2025 [U]).
- **US COPPA amended rule**: effective 23 Jun 2025, compliance date **22 Apr 2026**. The FTC did *not* codify school authorisation, so the old guidance still governs. The rule adds a written children's-data security programme and duties to oversee third parties [V, Federal Register 90 FR 16918, 22 Apr 2025; Hunton 23 Apr 2026].

---

## 3. Frameworks and mental models

1. **Customer-location × product-type matrix.** For each sale, ask whether the buyer is a consumer or a business, and whether the product is live human service or automated digital. That gives four cells, and each has a different set of VAT, cancellation and consumer rules. Use it before setting any price, refund or checkout design.
2. **Probability × severity × detectability.** Rank by: who enforces against foreign micro-sellers *in practice* (UK CMA and ICO through complaints, EU national VAT authorities through data matching, Stripe and marketplaces through automated rules); how bad the loss is (frozen balances, platform bans, a 12-month refund right); and how detectable a breach is. On that ranking, platform and payment risk comes first, consumer refunds second, tax third and privacy paperwork fourth for Dave today [J].
3. **"Comply at the chokepoint."** Put compliance where every transaction passes: the checkout (Calendly/Stripe), the signup form, the cancel button and the transactional email. One express-request checkbox in Calendly fixes more law than ten pages of policy [J].
4. **Merchant-of-record (MoR) outsourcing.** Paddle, Lemon Squeezy (owned by Stripe) or Polar become the legal seller, handle global VAT/GST and consumer-law mechanics, and pay the founder out. Polar pays out to Cambodia through Stripe Connect Express [I, Polar docs]. It costs about 5% plus a fee against Stripe's ~1.5–3% [U]. It fits a SaaS selling small tickets to many countries. It does not fit $850 human-service packages, whose MoR acceptance and fees vary.

---

## 4. Benchmarks (realistic for businesses this size)

- **Enforcement odds:** UK regulators act on volume and complaints. The CMA's first DMCC cases targeted large or sector-wide practices: ticketing, driving schools, gyms [I]. A solo tutor is very unlikely to be a CMA target. The realistic enforcement path is a **chargeback or Stripe dispute** that cites missing cancellation terms, or a complaint passed on by the ICO [J].
- **Chargebacks:** Stripe UK charges about £20 per dispute, plus a £20 counter fee since Jun 2025 that is refunded on a win [I, existing skill]. Ratios above about 0.75–1% attract card-scheme monitoring [U].
- **Compliance cost floor** for a micro SaaS [J/U]: ICO fee about £52/yr; a UK/EU Art 27 representative service about £100–£600/yr; a DPA template plus sub-processor page, one afternoon; an MoR at about 5% of revenue; VAT software or Stripe Tax at 0.5% per transaction; accountant review of a cross-border structure, roughly £500–£2,000 one-off.

---

## 5. Contrarian insights / what most people get wrong

1. **PlanWise's no-card trial is a compliance asset.** No card means no automatic conversion. That removes most subscription-trap exposure (UK, EU, US state auto-renewal laws). Keep it no-card even if a card-required trial would convert better, or budget for full trial-reminder compliance [J].
2. **The B2B nature of PlanWise lowers consumer-law exposure more than founders assume.** Most of the scary 2026–27 rules (UK subscriptions, EU withdrawal button, CCR) protect consumers. Tutors buying a business tool are mostly not consumers. The bigger PlanWise exposures are **data protection** (student data about minors) and **VAT** [J].
3. **A truthful address is a legal duty.** The E-Commerce Regulations 2002 reg 6 and CCR Sch 2 require the trader's identity and *geographic* address [U]. A wrong or out-of-date address can be a misleading action (DMCC Sch 20) and also feeds payment-provider identity checks and tax residence. (PlanWise-specific findings: private, see section 8.)
4. **Copyright is not PlanWise's moat.** In the US, purely AI-generated material is not copyrightable without human authorship (US Copyright Office Part 2 report, Jan 2025 [U]). The UK's s.9(3) CDPA protection for computer-generated works is contested, and the government consulted on removing it in 2024–25 [U; outcome not checked]. Assume competitors can legally copy the free library's text. The defensible assets are the student-memory data model, trust and distribution [J].

---

## 6. Failure modes and traps

**Consumer contracts (Speak with Dave)**
- *No pre-contract information* (identity, geographic address, total price, cancellation right, model cancellation form, complaint route). The consequence is the extended cancellation period and no right to charge for hours used (reg 31, reg 36(6)) [U].
- *Express request not captured.* The fix is a required Calendly or invoice checkbox: "I ask for lessons to start within 14 days and understand that if I cancel I pay for the hours I have had." Send confirmation by email (durable medium) [U, reg 36].
- *A no-refund rule after 14 days could be an unfair term.* The CMA's unfair-terms guidance (CMA37) treats forfeiture of large prepayments without regard to the trader's actual loss as potentially unfair (CRA Sch 2 paras 4–5) [U]. Hours that never expire help a great deal, because the student still gets the value. "We keep all $850 if you stop after 3 hours" is still the kind of term a court reviews. **[LAWYER]**; options in 8B2. This is Dave's business call, not a compliance requirement in most of his markets (China, Taiwan, Korea, Japan, Turkey have their own consumer laws, rarely enforced against foreign tutors [J]).
- *Drip pricing.* If Dave registers for VAT anywhere, consumer prices must include it. "$850 + VAT" shown to UK or EU consumers would be drip or partitioned pricing [I, CMA209].

**Subscriptions (PlanWise)**
- *Cancel flow harder than signup.* The UK regime and EU Art 11a both require easy online exit. EU consumers need a clearly labelled "withdraw from contract here" function during the withdrawal period. Stripe's Customer Portal plus a visible link meets most of this [I/J].
- *EU 14-day withdrawal for digital content and services.* The consumer loses the right only after expressly consenting to immediate supply and acknowledging the loss. If they withdraw, they pay a proportionate amount (CJEU C-641/19 *PE Digital*, 2020, set out how to calculate it [U]). Add the consent and acknowledgement wording at checkout.

**Data protection**
- *Missing Art 13 content* is common on small sites: controller identity and address, lawful basis for each purpose, retention periods, transfers and rights. (Site-specific gaps: private.)
- *Recording lessons and sending them to AI.* Recording is personal data, voice may count as biometric only if used for identification (it is not here [J]), and the transcript goes to Gemini. Two traps follow. (1) **Consumer Gemini app terms** can allow human review or training use of inputs unless settings or a paid Workspace/API plan exclude it [U, Google Gemini Apps privacy hub]. Dave should use a paid or API tier with no training, and name the processor accurately. (2) **Teenagers 13–17.** UK GDPR's Art 8 age of 13 applies only to consent for information-society services. For recording a 14-year-old in a private lesson, get the parent's written consent as a safeguarding norm, and keep the recording for less time [J]. The privacy page names Gemini only for interview recordings, while regular-lesson recordings use "an AI tool". Name the actual tool for both.
- *PlanWise controller/processor confusion* (see §1.5 and §8).
- *Shared student pages* about minors are "likely to be accessed by children", so the ICO Children's Code applies (high-privacy defaults, no profiling, minimum data). See 8C2 for fixes.
- *Sub-processor drift.* The privacy page lists Replicate for images, but the codebase also contains `server/services/runware.service.ts`. The existing skill listed Runware. Check which one is live and name it. A privacy page that leaves out a recipient breaks Art 13(1)(e) [V, code read 30 Nov 2026].
- *International transfers.* Dave in Cambodia accessing UK/EU personal data is itself a transfer to a country with no adequacy decision. UK data going to US vendors relies on the UK–US Data Bridge, for vendors certified under the DPF, or IDTA/SCCs. [U].
- *PECR marketing.* PlanWise's signup line ("We'll email you about your account and PlanWise ESL news; unsubscribe any time") relies on the soft opt-in. That covers similar products marketed to people whose details were collected "in the course of a sale or negotiations for a sale". The ICO has treated free-account signups as capable of qualifying [U]. For EU users, national ePrivacy rules are stricter. Consider an unticked opt-in box for news while keeping account emails transactional [J].

**Advertising and reviews** (beyond the existing skill)
- *Comparison pages* (`fullplanwise/shared/comparison-pages.ts`; speakwithdave `preply-cambly-italki-*` pages) must name competitors fairly, compare like with like on a stated date, keep evidence (screenshots of competitor prices) and avoid discrediting them (CAP 3.33–3.44; and the Business Protection from Misleading Marketing Regulations 2008 for B2B claims [U]).
- *Parent testimonials* (e.g. "Gloria", a parent in Beijing). Keep the original message, written permission and the date. Do not imply a typical result: "her daughter passed a competitive entrance exam" needs "results vary" framing under CAP 3.45+ [J].

**Platform terms**
- *Marketplace anti-circumvention.* Preply's rules treat sharing contact details (emails, Skype, phone) as violations, and repeated or severe breaches lead to blacklisting and removal. Preply does not accept off-platform payment [V, Preply student rules; help centre]. Never take a marketplace-sourced student private. Never let PlanWise marketing suggest that its student pages or class links help tutors move students off Preply or italki, because PlanWise would then be inviting its users to breach their contracts [J].

**AI and IP**
- *Uploading copyrighted textbooks* (Dave analyses teenagers' school books with AI). UK exceptions such as s.32 (illustration for instruction, fair dealing) and s.29A (TDM, non-commercial research only) are narrow. Sending whole textbooks to a commercial AI for paid lessons is outside s.29A. Use short extracts and topic lists, not whole scans [J/U]. Also check that the AI tool's terms let you upload third-party copyrighted content.

---

## 7. Signature questions this expert always asks

1. Where is the seller legally established: Cambodia, the UK, or neither on paper? Do the Stripe account, the bank, the policies and the tax filings all tell the same story?
2. Who are the customers, by country *and* by consumer or business status? What share are UK/EU consumers?
3. What does the checkout actually show and capture before payment: total price, cancellation information, express request, a durable-medium confirmation?
4. What data flows to which vendor in which country, as the code shows it (not as the policy says)? Which vendors train on inputs?
5. Are any data subjects children? Who decided to enter their data, and can the child reach a page about themselves?
6. What is the worst realistic loss event: frozen balance, platform ban, chargeback wave, tax demand with interest? What single control prevents each?
7. What claims on the site can we prove with evidence held today?
8. Which rules have a date in the next 6 months? (UK subscriptions 1 Jan 2027; AI Act 50(2) grace about 2 Dec 2026.)
9. What can a merchant of record, a template or a setting fix without a lawyer, and what genuinely needs one?

---

## 8. Application to Dave (private)

The business-specific application (address, payment-provider and tax set-up, current gaps in the terms and privacy pages) is private because this repo is public. The full pack is in the speakwithdave repo (`.claude/skills/knowledge-legal-compliance/SKILL.md`) and in `team/` on Dave's PC. Never describe unresolved legal or tax exposure in this repo, a commit, a PR or an issue.

## 9. Sources (checked 30 Nov 2026 unless noted)

- legislation.gov.uk: https://www.legislation.gov.uk/ukdsi/2026/9780348287912/contents
- DBT draft guidance on consumer subscription contracts (Oct 2026): https://assets.publishing.service.gov.uk/media/6acf97da2de3184ccf8b814e/subscription-contracts-rules-guidance.pdf
- Lewis Silkin: https://www.lewissilkin.com/insights/2026/09/15/key-takeaways-the-subscription-shake-up-are-you-ready-for-january-2027-102o14n
- Bratby Law: https://bratby.law/subscription-contracts-rules/
- TLT: https://www.tlt.com/insights-and-events/insight/dmcca-subscription-contracts-rules---whats-the-latest
- Taylor Wessing: https://www.taylorwessing.com/en/insights-and-events/insights/2026/04/subscription-contracts
- CMA209 Price transparency guidance (18 Nov 2025): https://assets.publishing.service.gov.uk/media/691b10065a253e2c40d705d9/Price_transparency_-_CMA209_.pdf
- CMS: https://cms.law/en/int/legal-updates/price-transparency-guidance-lands-as-cma-launches-first-consumer-law-investigations-using-its-new-dmcc-act-powers
- HSF Kramer: https://www.hsfkramer.com/th/notes/crt/2026-07/cma-launches-three-further-drip-pricing-investigations-under-the-dmcc-act-consumer-protection-regime
- Hogan Lovells: https://www.hoganlovells.com/en/publications/eu-consumer-protection-law-update-new-mandatory-withdrawal-button-what-online-traders-need-to-know
- Taylor Wessing: https://www.taylorwessing.com/en/insights-and-events/insights/2026/02/withdrawal-button-as-compliance-risk-for-eu-and-non-eu-businesses
- K&L Gates: https://www.klgates.com/thought-leadership/New-EU-Withdrawal-Button-Requirement-Practical-Implications-and-Recommendations-for-US-and-Global-Online-Sellers-7-8-2026
- Osborne Clarke: https://www.osborneclarke.com/insights/new-eu-rules-bring-mandatory-withdrawal-button-online-trade
- HMRC VAT Notice 700/1: https://www.gov.uk/government/publications/vat-notice-7001-should-i-be-registered-for-vat/vat-notice-7001-should-i-be-registered-for-vat
- HMRC VATREG37050 / 37150 (NETPs): https://www.gov.uk/hmrc-internal-manuals/vat-registration-manual/vatreg37050
- HMRC: https://www.gov.uk/guidance/the-vat-rules-if-you-supply-digital-services-to-private-consumers
- HMRC VATPOSS13550: https://gov.uk/hmrc-internal-manuals/vat-place-of-supply-services/vatposs13550
- Crowe UK: https://www.crowe.com/uk/insights/electronically-supplied-services
- European Commission: https://taxation-customs.ec.europa.eu/taxation/vat/vat-directive/place-taxation_en
- PwC NL: https://www.pwc.nl/en/insights-and-publications/tax-news/vat/new-vat-place-of-supply-rules-on-virtual-events-for-non-taxable-.html
- Deloitte BE: https://www.deloitte.com/be/en/services/tax/blogs/change-in-place-of-supply-rules-for-live-virtual-events.html
- Commenda: https://www.commenda.io/blog/europe-vat-guide-for-digital-content-creators
- Dodo Payments: https://dodopayments.com/blogs/vat-gst-registration-thresholds ; https://determinedai.co/blog/nonresident-saas-vat-gst-registration-thresholds-2026
- Stripe: https://support.stripe.com/questions/requirements-to-open-a-stripe-account-in-another-country
- Stripe Tax: https://docs.stripe.com/tax/supported-countries/asia-pacific/cambodia
- Polar: https://polar.sh/docs/merchant-of-record/supported-countries
- DFDL: https://www.dfdl.com/insights/legal-and-tax-updates/e-commerce-law-the-impact-on-cambodias-online-business/ ; https://cambodia.acclime.com/content/e-commerce-in-cambodia-regulations-and-business-setup-guide ; https://emerhub.com/cambodia/company-registration-cambodia/ ; https://taxdo.com/resources/countries/ap/cambodia
- ICO data protection fee FAQ: https://ico.org.uk/dpfee-faq ; https://ico.org.uk/for-organisations/data-protection-fee/paying-a-data-protection-fee-what-do-you-need-to-know/extraterritorial-organisations/
- ICO Children's Code and edtech: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/the-children-s-code-and-education-technologies-edtech/
- FTC COPPA amended rule: https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule ; https://www.hunton.com/privacy-and-cybersecurity-law-blog/coppa-rule-amendment-compliance-deadline-approaches
- Jones Walker: https://www.joneswalker.com/en/insights/blogs/ai-law-blog/yes-august-2-still-matters-the-eu-approved-a-high-risk-ai-delay-but-most-trans.html ; https://www.gibsondunn.com/eu-ai-act-omnibus-agreement-postponed-high-risk-deadlines-and-other-key-changes/
- Preply rules for students: https://intercom.help/preply/en/articles/4179289-rules-for-students ; https://help.preply.com/en/articles/4182730-accepted-payment-methods-on-preply
- Dave's repos (read 30 Nov 2026): /home/user/speakwithdave/src/pages/privacy.astro; /home/user/speakwithdave/src/config/terms.ts; /home/user/speakwithdave/src/pages/english-lessons-for-teenagers.astro; /home/user/fullplanwise/shared/legal-pages.ts; /home/user/fullplanwise/client/src/pages/auth-page.tsx; /home/user/fullplanwise/server/services/runware.service.ts
- Not re-verified this session ([U]): CCR 2013 regs 31/36 wording; CMA37 unfair terms guidance; Rome I Art 6; US Copyright Office AI report Part 2 (Jan 2025); UK CDPA s.9(3) consultation outcome; NI voluntary contribution changes April 2026; Cambodian personal income tax on worldwide income; Turkey VERBIS; OSS non-Union threshold.
