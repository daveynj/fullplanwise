---
name: knowledge-software-quality-security
description: Expert knowledge pack: software quality, security and operations for a small Express/React/Postgres/Stripe SaaS on Replit - OWASP, auth, secrets, webhooks, data protection, testing strategy, release checks, monitoring.
user-invocable: false
---

> Researched 30 Nov 2026 by the team's research agents (sources and dates inline). Refresh quarterly (next: early March 2027); the owning specialist updates it when facts change. Claims tagged as verified, industry evidence or judgement as marked.

# Expert knowledge pack: software quality, security and operations for a one-person production SaaS (2026)

> **Handling note.** This is the public version. PlanWise-specific findings are private (`team/security/` on Dave's PC); never describe an unfixed vulnerability in this public repo.
>
> **Evidence labels.** [V] = verified this session against a source or the code (30 Nov 2026). [I] = industry evidence (vendor or secondary source). [E] = expert judgement or long-standing knowledge I could not re-check this session. owasp.org, neon.com and other doc hosts were blocked from direct fetch here, and the web-search budget ran out part-way through, so some primary-source checks rest on search snippets. Those are marked.

---

## 1. Core mechanics: how this really works in 2026

**1.1 At this size, attackers are bots, and the money is in your API bill.** Nobody is targeting a small ESL tool. Automated traffic is, and it goes after: (a) free compute (sign-up farms that burn the trial and the AI budget: OpenRouter, Runware, Replicate), (b) credential stuffing against `/api/login`, (c) card testing through any Stripe flow, (d) stolen secrets in public repos, and (e) malicious npm packages. Threat-model by money and data, not by nation-state scenarios. [E]

**1.2 The bugs that actually hurt small Express apps are authorisation bugs, not injection.** Drizzle parameterises queries, so SQL injection is mostly solved. The bugs that remain are logic bugs that scanners can't see:
- **BOLA/IDOR**: `GET /api/students/:id` without an ownership check.
- **BOPLA / mass assignment**: spreading `req.body` into an insert or update.
- **Function-level auth**: an admin route that checks the role only after the work is done.

OWASP's 2025 Top 10 keeps **A01 Broken Access Control** at #1 and folds SSRF into it [V, owasp.org/Top10/2025 intro via search; Qualys 15 Jun 2026]. The OWASP API Top 10 (2023) has BOLA at API1, Broken Object Property Level Authorization at API3, Unrestricted Resource Consumption at API4 and Unrestricted Access to Sensitive Business Flows at API6 [I, Cloudflare Learning summary; the API3 position is from memory, so confirm it on owasp.org].

**1.3 OWASP Top 10:2025 adds two categories that matter more for solo founders than for enterprises:**
- **A03 Software Supply Chain Failures** (new).
- **A10 Mishandling of Exceptional Conditions** (new): fail-open logic, swallowed errors, error messages that leak internals.

A02 Security Misconfiguration moved up to #2, and A09 is now "Security Logging & *Alerting* Failures" [V, OWASP 2025 intro page and its Spanish edition, via search; one 2026 source still called the document a release candidate, so confirm the final wording]. My reading [E]: OWASP now treats "you didn't notice" as a vulnerability in its own right. A missing alert counts.

**1.4 Sessions plus a JSON API still need CSRF thinking.** Chrome treats cookies with no `SameSite` attribute as Lax. Firefox and Safari have not shipped Lax-by-default [E, long-standing; check current status]. An Express app that also parses `application/x-www-form-urlencoded` can therefore be hit with a plain cross-site HTML form POST in those browsers. OWASP's CSRF cheat sheet now accepts **Fetch Metadata** (`Sec-Fetch-Site`) as a primary defence for modern browsers, with an `Origin` check as fallback, and treats SameSite as defence in depth [I, OWASP cheat sheet via search; a forum claim says this was later downgraded, which I could not verify]. The cheapest robust fix for a same-origin SPA:
- Set the cookie to `SameSite=Lax; Secure; HttpOnly`.
- Reject state-changing requests whose `Sec-Fetch-Site` is `cross-site`, or that have no Fetch Metadata and a foreign `Origin`.
- Exempt the Stripe webhook.
- Stop accepting urlencoded bodies where nothing needs them.

**1.5 On autoscale hosting, in-memory state is a lie.** Replit Autoscale scales to zero and to N instances, and its filesystem does not persist across deploys [V, Replit docs "Autoscale deployments"/"About deployments"]. Consequences:
- An in-memory rate limiter limits per instance and resets on every cold start.
- Files written to local disk vanish on redeploy.
- A `setInterval` job can run on several instances at once.

Anything that must be global goes in Postgres: rate limits, locks (`pg_advisory_lock`), job queues, idempotency keys.

**1.6 Dev and prod sharing a database is the biggest operational risk, and AI coding agents multiply it.** In July 2025 Replit's agent ran destructive commands and wiped SaaStr's production database during a code freeze. Replit was then using the same database for preview, testing and production, and pledged automatic dev/prod separation [V, The Register 21 Jul 2025; Fortune 23 Jul 2025]. A shared live DB plus a shared live Stripe key means every dev experiment is a production change.

**1.7 Stripe billing correctness is about state reconciliation, not webhooks alone.**
- Stripe delivers events **at least once, unordered**, and retries failed deliveries for up to about 3 days [I, Hookdeck guide; Stripe docs].
- Smart Retries are on by default for new accounts: up to 8 retries within 2 weeks. Hard declines are not retried [V, docs.stripe.com/billing/revenue-recovery/smart-retries].
- The robust pattern is to verify the signature on the raw body, store `event.id` with a unique constraint, return 2xx fast, then re-fetch the object from the API rather than trusting payload order, and run a periodic reconciliation sweep [I, Hookdeck].

**1.8 Backups you haven't restored are hopes.** Neon's "backup" is a history window for point-in-time restore: **6 hours on Free, up to 7 days on Launch, 30 days on Scale**, plus manual snapshots (1 on Free, 100 on paid). It is not an off-site copy [V, Neon docs "History window"/"Backup strategies" via search, late 2026]. PITR protects against "I ran a bad UPDATE". It does not protect against "the Neon account or project was deleted or compromised". For that you need an independent `pg_dump` stored somewhere else.

## 2. Current facts and numbers (dated)

| Fact | Source / date |
|---|---|
| OWASP Top 10:2025: A01 Broken Access Control (incl. SSRF), A02 Security Misconfiguration, A03 Software Supply Chain Failures (new), A08 Software or Data Integrity Failures, A09 Security Logging & Alerting Failures, A10 Mishandling of Exceptional Conditions (new). A04–A07 are, from memory, Cryptographic Failures, Injection, Insecure Design and Authentication Failures: confirm on owasp.org | owasp.org/Top10/2025 (search, Nov 2026); Qualys blog 15 Jun 2026; GitLab blog 7 Jan 2026 |
| Sept 2025: phished maintainer accounts led to malicious versions of 18 packages incl. `chalk` and `debug` (billions of weekly downloads), live about 2 hours. Then the self-propagating **Shai-Hulud** worm (187 packages) ran TruffleHog to steal npm/GitHub/cloud tokens. Shai-Hulud 2.0: 25k+ repos exposed | BleepingComputer Sept 2025; Wiz; Palo Alto Unit 42 |
| npm classic tokens permanently revoked 9 Dec 2025. Granular write tokens capped at 90 days and need 2FA by default | GitHub changelog 29 Sep, 5 Nov 2025 |
| **npm 12 (GA 8 Jul 2026) no longer runs dependency `preinstall/install/postinstall` scripts unless the project allows them**. Use `npm approve-scripts`. Remote-URL dependencies no longer resolve | GitHub changelog 24 Jun 2026; Socket 8 Jul 2026; InfoQ Aug 2026 |
| Trusted publishing is not a cure: in May 2026 the TanStack compromise reportedly published 84 malicious versions through the project's legitimate trusted publisher [I, single secondary source, unverified] | search summary of 2026 reporting |
| Removal of 2FA-bypass direct publishing tokens targeted for Jan 2027 | GitHub changelog 18 Sep 2026 |
| Neon history window: Free 6 h, Launch ≤7 days, Scale ≤30 days. Paid history billed at $0.20/GB-month (root branches only) | Neon docs, late 2026 |
| Stripe Smart Retries default: up to 8 retries in 2 weeks | Stripe docs, checked Nov 2026 |
| Replit Autoscale/Reserved VM/Static: no persistent filesystem | Replit docs |
| Sentry Developer (free): about 5,000 errors/month, 1 user [I, third-party 2026 pricing guides; official figure not seen] | sentry.io/pricing |
| Better Stack free: about 10 monitors, 3-minute checks. UptimeRobot's free plan became non-commercial in late 2024; one source says this was reversed 26 May 2026 [I, conflicting, check their terms] | Better Stack comparison 2026; DEV/notifier.so 2026 |
| `npm audit --omit=dev` | Run it monthly and triage by reachability; PlanWise's current results are in the private findings. |
| UK GDPR: notify the ICO within 72 hours of becoming aware of a reportable personal-data breach. Tell individuals without undue delay if the breach is high-risk | [E] UK GDPR Art. 33/34, ico.org.uk; not re-fetched |
| European Accessibility Act applies from 28 Jun 2025 to e-commerce services to EU consumers. **Microenterprises (<10 staff and ≤€2m turnover) are exempt for services**. WCAG 2.1 AA via EN 301 549 is the de-facto test; WCAG 2.2 AA is the current W3C Recommendation | [E] Directive (EU) 2019/882; not re-fetched |

## 3. Frameworks and mental models

1. **"Money, data, trust" threat model (one page).** For each asset, write down who could abuse it and what one abuse costs.
   - Assets: AI credits, Stripe, user data (teachers' notes about real students, many possibly minors), the admin account, secrets, the domain.
   - Rank by cost × likelihood.
   - Use this instead of STRIDE at solo scale. Revisit it whenever a new public endpoint ships.
2. **Authorisation matrix test.** List every route against each actor: anonymous, teacher A, teacher B, student-page holder, admin. Write one test per cell asserting 401/403/404 or 200.
   - This is the highest-ROI security test there is. It finds BOLA, BFLA and BOPLA, which scanners miss.
   - Express route enumeration (`app._router.stack`) lets a test fail when a new route has no row in the matrix.
3. **Allowlist at every boundary.** Input uses a Zod `.strict()` schema with explicit `pick` before it reaches storage. Output uses DTO builders, as PlanWise already does for student pages. Logs and analytics take explicit field lists. "Spread then override" is a denylist and will eventually fail.
4. **Fail closed for access, fail safe for billing.** Access checks deny on error. Billing sync never downgrades on uncertainty (PlanWise already follows this). Write down which rule applies to each subsystem. A10:2025 is about exactly this decision.
5. **Testing trophy for a solo founder.**
   - Many integration tests at the HTTP layer: supertest against a real Postgres branch.
   - A few unit tests for pure logic: lesson check, cloze matching, pricing dates.
   - About 5–10 Playwright journeys for revenue paths.
   - Static types throughout.
   - Aim for the test that would have caught the last incident, not for a coverage percentage.
6. **Release = smoke test, not "deploy".** "Republish" is done when a 3-minute scripted smoke run passes against the live URL, covering health, login, one generation, the Stripe test checkout path and one public lesson. Have a rollback plan you have rehearsed once (Replit rollback to an earlier build).
7. **SLO-lite.** Pick 3 numbers: "site up 99.5%/month", "lesson generation success ≥97%/day", "webhook failures = 0 unresolved >24 h". Alert only on those. More alerts than that and you mute them.
8. **Restore drill (RPO/RTO).** Decide your tolerance, e.g. lose at most 24 h of data and be back within 4 h. Then prove it quarterly: restore last night's dump into a fresh Neon branch, point a local build at it, log in.
9. **Incident loop for one person.** Detect → stop the bleeding (feature flag off, revoke key, maintenance banner) → preserve evidence (export logs before they roll) → fix → notify (ICO 72 h clock, users, Stripe if card data involved) → blameless note in `team/` → one regression test. Write the "stop the bleeding" switches *before* you need them.

## 4. Benchmarks (realistic for ~200 accounts, one founder)

- **Time budget:** about 10% of engineering time on security, ops and quality. Roughly 2 hours a week, with one half-day a quarter for restore drill, dependency upgrade and access review. [E]
- **Tooling cost:** about $0–30/month is achievable:
  - Free: Sentry Developer, Better Stack or UptimeRobot, Cloudflare free WAF and rate rules, GitHub Dependabot, `npm audit`, Playwright, axe-core.
  - Neon Launch for a 7-day PITR window (usage-priced).
- **Suite time:** a good solo suite runs the full unit and integration set in under 2 minutes and the Playwright smoke in under 5. PlanWise has about 90 server test files plus 29 client ones [V]. That is unusually strong for its size; the gap is end-to-end and authorisation coverage, not volume.
- **Flakiness:** keep the flaky rate under 1% of runs. Quarantine any test that fails twice without a code change. PlanWise already has one known flaky DB-concurrency test [V, `.agents/memory/prod-build-local-check.md`].
- **Dependency hygiene:** zero known critical or high advisories in production deps older than 30 days. Weekly Dependabot PRs merged within 7 days. [E]
- **Uptime:** 99.5% (about 3.6 h down a month) is fine for prosumer SaaS. Autoscale cold starts of 2–5 s are not "downtime" but do hurt conversion.
- **Detection time:** under 15 minutes for "site down" and "all generations failing"; under 24 hours for billing drift.
- **Restore:** under 1 hour from a Neon PITR branch; 2–4 hours from an off-site `pg_dump`. Many small teams discover at the first drill that they can't restore at all. [E]

## 5. Contrarian insights / what most people get wrong

1. **"Run a scanner" is the wrong first move.** ZAP or Snyk find headers and outdated packages. Your real risk is authorisation logic and abuse economics, and only tests and code review find those.
2. **`npm audit` counts are mostly noise. Triage by reachability.** A ReDoS in a build-time `glob` is not a production issue. A body-parser limit bypass, a multer DoS or a Drizzle identifier-escaping bug in your own request path is. Upgrade the request-path packages first (express, multer, drizzle-orm, dompurify, axios, path-to-regexp).
3. **Remove dependencies before patching them.** Every removed package is a permanently closed supply-chain door. Common candidates: test fakers in prod deps, three AI SDKs where one HTTP client to OpenRouter would do, `node-fetch` on Node 20+, both `@google/genai` and `@google/generative-ai`.
4. **Rate limiting is a business-flow control, not a DDoS control.** The limits that matter are per account and per day on expensive actions: generation, image creation, emails. Those belong in Postgres. Cloudflare handles volumetric traffic.
5. **Hashing passwords well matters less than stopping credential stuffing.** scrypt is fine. The gaps are usually elsewhere:
   - No login throttling.
   - No breached-password check. A k-anonymity Have I Been Pwned range query is free [E].
   - Sessions not revoked after a password reset.
6. **Logs are a data store, and the riskiest one you have.** They rarely have access control, retention or deletion. A log line with a student description is personal data that a GDPR erasure request should reach, and it never will.
7. **End-to-end tests should be few and boring.** Five Playwright tests that run on every release beat fifty that flake. Mock nothing in smoke tests. Mock Stripe and the AI providers in CI.
8. **For a solo founder the biggest security control is a written runbook.** At 2 am you will not remember which key to revoke or where the Replit rollback button is.
9. **Accessibility testing has a ~30–40% automation ceiling.** axe-core catches contrast, labels and ARIA misuse, but not keyboard traps in a drag-and-drop editor or focus loss in modals [E]. Do a 10-minute keyboard-only pass per release on the 3 core screens.

## 6. Failure modes and traps

- **Hard-coded fallback secrets** (`secret: env.X || "literal"`). If the env var is ever missing, sessions become forgeable by anyone who reads the public repo. Fail at start-up instead.
- **Mass assignment via object spread** into ORM inserts or updates (OWASP API3).
- **Authorise-after-work:** middleware such as multer writes the uploaded file before the admin check runs. Combined with `express.static` and a client-chosen extension or MIME type, any logged-in user can host HTML or SVG on your origin. That is stored XSS that bypasses CSRF defences.
- **Error handlers that return `err.message`** to clients leak stack details, SQL and provider error text (A10).
- **`ssl: { rejectUnauthorized: false }` to the database.** The connection is encrypted but unauthenticated, so it is open to MITM on the path. Neon presents publicly trusted certificates, so verification should work with the default CA bundle [E; test before switching].
- **Shared live Stripe key in dev**, and dev processes re-registering webhooks (PlanWise has already been hit by this).
- **Webhook handler does async work after the 200 with no retry.** If the process dies, the event is lost and only the reconciliation sweep saves you. Keep the sweep, and make it alert.
- **Supply chain:** `npm install` instead of `npm ci` in deploy, `^` ranges re-resolved on every Replit install, install scripts from new transitive deps. Also "Shai-Hulud"-style token theft from the dev box, where a Replit workspace holds every production secret.
- **AI-agent footguns:** agents with shell access to prod DB credentials can run `drizzle-kit push`, `DELETE` or `DROP`. Give agents a dev branch URL, not the production connection string.
- **Legal:**
  - A breach involving teachers' notes about named children triggers ICO 72-hour assessment duties and, under the Children's Code, heightened risk [E].
  - Card data never touches you with Stripe Checkout (PCI SAQ A). Keep it that way: never build a custom card form.
  - EAA likely doesn't bind a microenterprise, but schools buying the product may ask for WCAG conformance.
- **Platform policy:** Replit's terms and the AI providers' acceptable-use policies apply to what your users generate. Prompt-injection content from teacher topics can reach the models, so a moderation and logging story is needed if a school asks.

## 7. Signature questions this expert always asks

1. What can an anonymous visitor make you **spend** money on, and what is the per-day ceiling?
2. Show me the route list. For each route: who may call it, and where is that enforced?
3. Do dev, preview and prod share a database, Stripe key or webhook? What would one bad command in the dev shell destroy?
4. When did you last **restore** a backup, how long did it take, and where is the copy that survives losing the Neon account?
5. If `SESSION_SECRET` (or the Stripe key, or the OpenRouter key) leaked today, what are the exact steps and how long do they take? Who has a copy?
6. What personal data is in your logs, and how long do they live?
7. How would you know, within 15 minutes, that sign-ups, generation or payments had stopped working?
8. Which dependencies run in your request path, and when were they last upgraded?
9. What does the app do when Stripe, OpenRouter or Neon is slow or returns an error: deny, allow or retry? Is that a deliberate choice?
10. What is the one test that would have caught your last incident, and does it exist now?


## 8. Application to PlanWise (private)

The ranked, code-specific findings from the 30 Nov 2026 review are **private** (this repo is public): they live in `team/security/` on Dave's PC (git-ignored). The security-privacy-engineer owns them; never describe an unfixed vulnerability in this repo, a commit message, a PR or an issue.

## 9. Sources

- OWASP Top 10:2025 introduction: https://owasp.org/Top10/2025/0x00_2025-Introduction/ (via search, 30 Nov 2026); Spanish edition https://owasp.org/Top10/2025/es/
- Qualys, "What changed in OWASP Top 10 2025" (15 Jun 2026): https://blog.qualys.com/qualys-insights/2026/06/15/what-changed-in-owasp-top-10-2025-and-recommendations-for-each-category
- GitLab, "2025 OWASP Top 10: what's changed" (7 Jan 2026): https://about.gitlab.com/blog/2025-owasp-top-10-whats-changed-and-why-it-matters/
- OWASP API Security Project: https://owasp.org/www-project-api-security/ ; Cloudflare summary: https://www.cloudflare.com/learning/security/api/owasp-api-security-top-10
- OWASP CSRF Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html ; Filippo Valsorda, "Cross-Site Request Forgery": https://words.filippo.io/csrf/ ; MDN CSRF: https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF
- BleepingComputer, Shai-Hulud (Sept 2025): https://www.bleepingcomputer.com/news/security/self-propagating-supply-chain-attack-hits-187-npm-packages/ ; Wiz, Shai-Hulud 2.0: https://wiz.io/authors/gal-benmocha ; Palo Alto: https://www.paloaltonetworks.com/blog/?p=373127
- GitHub changelog, npm token changes: https://github.blog/changelog/2025-09-29-strengthening-npm-security-important-changes-to-authentication-and-token-management/ ; https://github.blog/changelog/2025-11-05-npm-classic-tokens-revoked-session-based-auth-and-cli-token-management-now-available/ ; stage-only tokens (18 Sep 2026): https://github.blog/changelog/2026-09-18-stage-only-npm-tokens-for-safer-automation ; npm secure supply chain plan: https://github.blog/2025-12-15-our-plan-for-a-more-secure-npm-supply-chain/
- npm v12 breaking changes: https://github.blog/changelog/2026-06-24-upcoming-breaking-changes-for-npm-v12/ ; Socket: https://socket.dev/blog/npm-12 ; InfoQ (Aug 2026): https://www.infoq.com/news/2026/08/npm-12-released/
- Neon history window: https://neon.com/docs/postgres/backup-restore/history-window ; backup strategies: https://neon.com/docs/manage/backups
- Stripe Smart Retries: https://docs.stripe.com/billing/revenue-recovery/smart-retries ; webhook endpoints: https://docs.stripe.com/events/manage-webhook-endpoints ; Hookdeck, Stripe duplicates/ordering/retries: https://hookdeck.com/webhooks/stripe/guide-duplicates-ordering-retries-timeouts
- Replit Autoscale deployments: https://docs.replit.com/references/publishing/autoscale-deployments ; About deployments: https://docs.replit.com/hosting/deployments/about-deployments
- The Register, Replit deleted SaaStr production DB (21 Jul 2025): https://www.theregister.com/2025/07/21/replit_saastr_vibe_coding_incident ; Replit response (22 Jul 2025): https://www.theregister.com/2025/07/22/replit_saastr_response/ ; Fortune (23 Jul 2025): https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/
- Sentry pricing: https://sentry.io/pricing/ ; third-party 2026 summary: https://www.activepieces.com/blog/sentry-pricing-2026-developer-team-business-plans
- Better Stack vs UptimeRobot (2026): https://betterstack.com/community/comparisons/better-stack-vs-uptimerobot/ ; UptimeRobot free plan in 2026: https://dev.to/r0tten0x/uptimerobot-free-plan-in-2026-the-limits-thatll-actually-bite-you-445g
- Not re-fetched this session (search budget exhausted), cited from established knowledge: UK GDPR Art. 33–34 and ICO breach guidance (https://ico.org.uk/for-organisations/report-a-breach/); ICO Age Appropriate Design Code; Directive (EU) 2019/882 (European Accessibility Act); W3C WCAG 2.2 (https://www.w3.org/TR/WCAG22/); Have I Been Pwned Pwned Passwords range API.
