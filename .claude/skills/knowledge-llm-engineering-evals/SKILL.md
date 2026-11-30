---
name: knowledge-llm-engineering-evals
description: Expert knowledge pack: LLM engineering for an AI content-generation SaaS - structured output and repair, evaluation sets and graders, model routing and cost, personalisation with known words, safety and observability.
user-invocable: false
---

> Researched 30 Nov 2026 by the team's research agents (sources and dates inline). Refresh quarterly (next: early March 2027); the owning specialist updates it when facts change. Claims tagged as verified, industry evidence or judgement as marked.

# Expert knowledge pack: LLM engineering and evals for an AI lesson-generation SaaS (PlanWise ESL)

Checked 30 Nov 2026. Labels: **[fact]** is verified against a source or the PlanWise code. **[evidence]** is industry or research evidence. **[judgement]** is expert opinion. Note on method: openrouter.ai, artificialanalysis.ai and some other hosts could not be fetched from this session, so OpenRouter facts come from the indexed text of OpenRouter's own docs and blog in search results. Prices are the least reliable numbers here (see section 2). Check the live model page before acting on any price.

---

## 1. Core mechanics: how this really works in 2026

**1.1 A generation is a pipeline, not one prompt.** Quality comes from four layers stacked on each other: (a) the generator prompt, (b) structural guarantees (schema and parsing), (c) deterministic checks and targeted repair, (d) evaluation outside the request path (offline eval sets, sampled judging, human review). Generalists spend all their effort on (a). Practitioners spend most of it on (c) and (d), because those layers catch failures no prompt wording removes. Hamel Husain and Shreya Shankar report spending "60-80% of development time on error analysis and evaluation" ([hamel.dev evals FAQ](https://hamel.dev/blog/posts/evals-faq/), 2025-07-31) **[evidence]**.

**1.2 Valid syntax, valid schema and a usable lesson are three different properties.**
- *Syntax* means the reply parses as JSON. Constrained decoding (`response_format: json_schema`) plus OpenRouter's Response Healing plugin solves this almost completely. Healing "fixes JSON syntax errors, not schema adherence" and runs only on non-streaming requests ([OpenRouter docs](https://openrouter.ai/docs/guides/features/plugins/response-healing.md); [announcement, "reduce JSON defects by 80%+"](https://openrouter.ai/blog/announcements/response-healing-reduce-json-defects-by-80percent/)) **[fact]**.
- *Schema* means the right fields and types. Strict schemas get you most of the way, but OpenRouter's own tutorial says to validate every reply yourself "since some endpoints accept a strict schema and still break it" ([OpenRouter blog](https://openrouter.ai/blog/tutorials/structured-output-llm/)) **[fact]**.
- *Usable* means things like: the quiz answer is one of the options, the cloze gap has its own word-bank word, there are 3 frames rather than 1, the level is right, and no known words are re-taught. Only domain code can check this. PlanWise's `lesson-check.ts` already does it, which is rare among competitors **[fact, code]**.

**1.3 With reasoning models, `max_tokens` covers the hidden reasoning too.** OpenRouter bills reasoning tokens as output tokens. `exclude: true` only hides them from the response; they are still billed and still count against `max_tokens`. If the model spends its whole budget on reasoning, the response comes back incomplete and is still billed ([OpenRouter reasoning-tokens docs](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens)) **[fact]**. This is the root cause of the GLM-5 "truncated mid-string" bug that PlanWise's `needsReasoningEffort()` works around **[fact, code]**. Zero Completion Insurance refunds only responses with *zero* output tokens and a blank finish reason or an error ([OpenRouter docs](https://openrouter.ai/docs/guides/features/zero-completion-insurance)). A truncated 14k-token JSON is billed in full **[fact]**.

**1.4 Format constraints can tax reasoning, but the effect depends on the task.** Tam et al. (EMNLP 2024 Industry) found that strict format restrictions, JSON mode especially, degrade reasoning tasks while *improving* classification accuracy. Their looser "answer in natural language, then convert to the format" approach did better on reasoning ([arXiv 2408.02442](https://arxiv.org/abs/2408.02442)) **[evidence; one study, simple outputs]**. Lesson writing is creative composition, not multi-step maths, and a reasoning model does its thinking *before* the constrained answer starts. So the tax is probably small for PlanWise **[judgement]**. Still, test it with an A/B on the eval set rather than assuming either way.

**1.5 Negative constraints prime the very thing they forbid.** "Do not use these 400 words" places 400 words into the model's context, and naming a word in the instruction raises the chance the model uses it. One 2026 preprint attributes 87.5% of violations to the forbidden word being named in the instruction ([Semantic Gravity Wells, arXiv 2601.08070](https://arxiv.org/html/2601.08070v1)). A related paper describes "ironic rebound" under cognitive load ([arXiv 2511.12381](https://arxiv.org/html/2511.12381v1)) **[evidence; preliminary, single-model mechanistic work]**. The practitioner's answer is to *propose, check deterministically, then replace*: generate candidates, filter them in code, and ask only for replacements. Relying on a long avoid list in the prompt is the weak option.

**1.6 LLM judges are classifiers, so measure them like classifiers.** A judge is only useful once you know its true-positive and true-negative rates against human labels. The standard method is to label about 100 outputs pass/fail, split them, and report precision and recall on the held-out part. Do not report plain accuracy ([Husain, "Revenge of the Data Scientist"](https://hamel.dev/blog/posts/revenge/images/The_Revenge_of_the_Data_Scientist.pdf); [Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/evals)) **[evidence]**. Known biases are position, verbosity and self-preference ([Gu et al. survey, arXiv 2411.15594](https://arxiv.org/pdf/2411.15594); [Ye et al. "Justice or Prejudice?", arXiv 2410.02736](https://arxiv.org/abs/2410.02736); [Panickssery et al. self-preference, arXiv 2410.21819](https://arxiv.org/pdf/2410.21819)) **[evidence]**.

**1.7 CEFR level is the hardest thing to judge automatically.** Studies find LLM CEFR classification is very sensitive to prompt wording. Adding CEFR descriptors to the prompt "did not reliably improve classification" ([ANLP 2026 Q4-9](https://www.anlp.jp/proceedings/annual_meeting/2026/pdf_dir/Q4-9.pdf)), and the advanced levels are the hardest to classify ([Springer summary](https://link.springer.com/article/10.1007/s44163-025-00762-3)). A Spanish tutoring study found that level drifts away from the CEFR level set in the prompt over a conversation ([arXiv 2505.08351](https://arxiv.org/html/2505.08351v1)) **[evidence]**. Practitioners therefore combine an LLM judge with deterministic lexical profiling (the share of tokens above the target level in a CEFR wordlist, sentence length, clause density). They do not trust "is this B1?" asked of a model.

**1.8 With an aggregator, the model is not the unit; the endpoint is.** The same model slug on OpenRouter can be served by several providers, each with a different quantisation, parameter support, price, latency and data policy. `provider.order` plus `allow_fallbacks: true` (PlanWise's current setting) means a request can land on a provider that silently ignores a parameter you sent. `require_parameters: true` limits routing to endpoints that support every parameter in the request ([OpenRouter structured outputs docs](https://openrouter.ai/docs/guides/features/structured-outputs)) **[fact]**.

---

## 2. Current facts and numbers (dated)

| Item | Value | Source / date | Confidence |
|---|---|---|---|
| GLM-5.3-Flash release | 26 Aug 2026. 320B MoE with 18B active, MIT licence, 1M context, first natively multimodal GLM-5 model | [Wikipedia GLM](https://en.wikipedia.org/wiki/GLM_(AI)); [DataNorth](https://datanorth.ai/news/z-ai-releases-glm-5-3-flash); [TestingCatalog](https://www.testingcatalog.com/z-ai-launches-glm-5-3-flash-under-mit-license/) | High |
| GLM-5.3-Flash OpenRouter price | Recent report: input about $0.12/M and output about $0.38/M, after rising from about $0.04 and $0.08 ("output price up 4.8x in 3 days") | [FourWeekMBA, late Nov 2026](https://fourweekmba.com/ai-glm-5-3-flash-output-price-up-4-8x-on-openrouter-in-3-days/); other snapshots conflict ([pricepertoken](https://pricepertoken.com/pricing-page/model/z-ai-glm-5.3-flash), [computeprices](https://computeprices.com/providers/openrouter/models/glm-5-3-flash)) | **Low. Verify on the live page.** |
| GLM-5.3-Flash batch variant | `:batch` slug listed, around $0.023/M input and $0.068/M output (snapshot) | [OpenRouter :batch page](https://openrouter.ai/z-ai/glm-5.3-flash:batch) | Low |
| GLM-5 (Feb 2026) | $0.60/M input, $1.92/M output, $0.12/M cache read, 204.8k context | [OpenRouter glm-5](https://openrouter.ai/z-ai/glm-5) (indexed early 2026) | Medium |
| Budget closed models | Several around $0.10/M input and $0.50/M output (e.g. Claude Haiku 5.5, as listed by trackers) | [benchlm](https://benchlm.ai/llm-pricing), [modelgrep](https://modelgrep.com/best/cheapest), Nov 2026 | Low (tracker data) |
| DeepSeek V4.1 Flash | Listed at $0.30/M input and $1.20/M output after a 14 Nov 2026 change | [morphllm](https://www.morphllm.com/llm-api), Nov 2026 | Low |
| OpenRouter usage | Full usage, including `cost` in credits, is now returned in every response. `usage:{include:true}` is deprecated. `/generation?id=` gives the record after the fact | [OpenRouter usage accounting](https://openrouter.ai/docs/guides/administration/usage-accounting) | High |
| OpenRouter prompt caching | `usage.prompt_tokens_details.cached_tokens` > 0 means a cache hit. Prompts under 1,024 tokens are never cached. A `cache_discount` field is returned | [OpenRouter prompt caching](https://openrouter.ai/docs/guides/features/prompt-caching) | High |
| Routing knobs | `sort` (price/throughput/latency), `:nitro`/`:floor` suffixes, `max_price`, `models` fallback array, `zdr: true`, `data_collection: "deny"`, `require_parameters` | [OpenRouter provider selection](https://openrouter.ai/docs/guides/routing/provider-selection) | High |
| Reasoning effort to budget | Older docs: low about 20%, medium about 50%, high about 80% of max_tokens. Newer docs add xhigh/max at about 95% | [OpenRouter reasoning tokens](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) | Medium (pages disagree) |
| Flux Schnell image price | Around $0.0012 to $0.003 per image across hosts. Runware's own price was not retrievable (historically quoted below $0.001 for 512px) | [Flowith, Mar 2026](https://flowith.io/blog/flux-2-pro-pricing-2026-dev-vs-pro-vs-schnell-api); [Runware model page](https://runware.ai/models/flux1-schnell) | Low to medium |
| OWASP LLM Top 10 2025 | LLM01 Prompt Injection; LLM02 Sensitive Information Disclosure; system-prompt restrictions "may not always be honored" | [genai.owasp.org LLM02](https://genai.owasp.org/llmrisk/LLM02/); [HackerOne summary](https://www.hackerone.com/blog/owasp-top-10-llms-2025-how-genai-risks-are-evolving) | High |
| CEFR wordlists | CEFR-J data redistributed on GitHub (licence for the core list not stated; C1/C2 Octanove profile is CC BY-SA 4.0). EFLLex is CC BY-NC-SA (no commercial use). EVP has its own terms of use | [olp-en-cefrj](https://github.com/openlanguageprofiles/olp-en-cefrj); [EFLLex](https://cental.uclouvain.be/cefrlex/efllex/) | Medium. **Check licences before shipping.** |

**Price volatility is itself a fact to plan around.** A 4.8x jump in output price within 3 days on the default model ([FourWeekMBA](https://fourweekmba.com/ai-glm-5-3-flash-output-price-up-4-8x-on-openrouter-in-3-days/)) is normal for a newly released, cheap open-weights model, where providers enter and leave the endpoint list **[evidence]**.

---

## 3. Frameworks and mental models

1. **Error analysis, then a taxonomy of failures, then one eval per failure mode** ([Husain/Shankar FAQ](https://hamel.dev/blog/posts/evals-faq/)). Read 20 to 50 real outputs after every significant change. Write free-text notes ("open coding"), cluster them into failure modes, and only then write evals. Applies always, and first.
2. **The eval pyramid.** Cheap deterministic assertions on every generation (schema, counts, answer-in-options, known-word leaks, readability numbers). Then an LLM judge on a sample, for subjective qualities such as naturalness, level fit and engagement. Then human review of a small stratified sample each week. Push every check as far down the pyramid as it will go.
3. **Binary pass/fail per criterion beats 1 to 10 scales.** Each criterion should map to an action ("discussion questions are essay-style: fail"). Scales add noise and verbosity bias, and nobody acts on a 6.4 ([Arize write-up of Husain](https://arize.com/blog/ai-evals-are-a-data-science-problem-what-most-teams-get-wrong.md)) **[evidence]**.
4. **The judge as a classifier, with its own test set.** Freeze about 100 human-labelled examples per criterion. Report the judge's TPR and TNR. Re-run this whenever the judge model or the judge prompt changes.
5. **Propose, verify, repair locally.** Never regenerate the whole lesson for a local defect. PlanWise already does this per section **[fact, code]**. The next step is per-item repair: one word, one quiz item.
6. **Golden set plus regression gate.** A fixed matrix of inputs (CEFR level x topic type x with/without student memory x adversarial topics) runs on every prompt or model change. Ship only if no criterion's pass rate drops beyond its noise band. Tools such as promptfoo support `javascript` assertions plus `llm-rubric`, and fail CI on regressions. Model-graded assertions roughly double eval cost and need pinned grader versions ([promptfoo CI docs](https://promptfoo.dev/docs/integrations/ci-cd/); [Jest integration](https://promptfoo.dev/docs/integrations/jest)) **[evidence]**.
7. **Cost-quality frontier routing.** Plot each candidate model's pass rate on the golden set against cost per *usable* lesson, counting repairs and retries. Choose from the frontier, then add a fallback chain made of models that also passed the golden set. Never fall back to a model you have not evaluated.
8. **Degraded-mode ladder.** Decide in advance what the user gets when each layer fails: full lesson; lesson minus a section (PlanWise does this already); lesson without images; a library lesson closest to the request; a clear failure with a refund. Never return a "Content Error" placeholder (PlanWise already refuses to save one **[fact, code]**).
9. **Data minimisation as architecture.** The model needs a student's interests, level and goals, not their name. Pseudonymise at the boundary and send only fields the prompt needs.

---

## 4. Benchmarks for a business of this size

- **Cost per lesson (estimate, [judgement] from code structure plus low-confidence prices).** One main call with about 6 to 10k input tokens (more with up to 700 avoid-words), about 6 to 12k output tokens including reasoning, plus about 3 to 6 small calls (reading-text check, frames check, expressions, spotlight, section repairs). At GLM-5.3-Flash's reported $0.12/$0.38, that is about **$0.005 to $0.015 of text per lesson**. Up to about 10 Flux Schnell 512px images at $0.001 to $0.003 adds about **$0.01 to $0.03**. So a lesson costs roughly 2 to 5 cents all in. A heavy tutor making 60 lessons a month costs about $1 to $3 against $19.99 of revenue. **Inference cost is not PlanWise's constraint. Quality, latency and activation are.** Even a 5x price shock leaves margin above 80% **[judgement]**.
- **Latency.** Users of tools in this category tolerate 1 to 2 minutes only with visible progress. PlanWise's worst case is about 2 x 120 s plus repairs (`GENERATION_TIMEOUT_MS`, `GENERATION_MAX_ATTEMPTS`) **[fact, code]**. Target p50 under 60 s and p95 under 120 s, measured. Do not assume them.
- **Structural failure rate.** With strict schema plus healing plus local repair, aim for under 1% of jobs failing outright and under 5% of lessons needing any section repair **[judgement]**. PlanWise's code comments record "about half of A2 lessons came back with 1 sentence frame instead of 3" before the repair step **[fact, code]**. Raw failure rates like that are normal for cheap models.
- **Eval set size.** About 30 to 60 golden inputs is enough for a solo founder to detect large regressions. About 100 labelled outputs per judge criterion is enough to calibrate it. A weekly human spot-check of 10 to 20 lessons is enough. With a handful of paying users, nothing statistically finer is meaningful **[judgement, consistent with Husain]**.
- **Judge agreement.** Aim for judge TPR and TNR of at least 0.8 against Dave's labels before trusting a judge to gate anything. Below that, use it only as a flag for human review **[judgement]**.

---

## 5. Contrarian insights

1. **More instructions make cheap models worse, not better.** Long prompts with many "CRITICAL" blocks cause instructions to compete with each other. A simpler prompt plus deterministic repair usually beats a longer prompt. The ANLP 2026 CEFR study found simpler prompts often did better ([ANLP Q4-9](https://www.anlp.jp/proceedings/annual_meeting/2026/pdf_dir/Q4-9.pdf)) **[evidence]**.
2. **Asking the model for random answer positions is futile; shuffle in code.** "You MUST randomize the position of the correct answer" (present in PlanWise's prompt **[fact, code]**) is something models do badly. Shuffle options deterministically after generation, then remap the answer key.
3. **Do not ask a judge "what CEFR level is this?" Ask narrow binary questions.** "Does the reading text contain any word a B1 learner is unlikely to know, apart from the 5 target words? List them." Then verify the list against a wordlist. Narrow, verifiable questions beat holistic grading.
4. **Self-judging is cheap but biased.** A GLM judge grading GLM output carries self-preference bias ([arXiv 2410.21819](https://arxiv.org/pdf/2410.21819)). Use a different model family as the judge, even a cheap one, and calibrate it.
5. **The biggest quality gains come from reading outputs, not changing models.** Most teams churn models. The leverage is in error analysis on 50 real lessons, especially lessons made for real students with memory.
6. **The repair step is a better moat than the generator.** Anyone can call GLM. The 450 lines of usability checks, the section repair loop and the known-word measurement are accumulated domain knowledge that a ChatGPT-by-hand user does not have.
7. **Personalisation quality is mostly retrieval and filtering, not prompting.** "Remembers each student" only holds if leaks are caught in code. Today PlanWise *measures* known-word leaks but does not fix them (`measureKnownWords`, "measure only, and never fails the lesson") **[fact, code]**.
8. **Fallbacks can be worse than failing.** An un-evaluated fallback model can return a valid-looking but wrong-level lesson, which costs more trust than an honest "retrying" message.

---

## 6. Failure modes and traps

**Technical**
- *Silent truncation with reasoning models.* Mitigate it with low effort or an explicit `reasoning.max_tokens`, check `finish_reason === "length"`, and log reasoning versus completion tokens.
- *Regex JSON "fixing" that corrupts content.* PlanWise's fallback fixer includes `.replace(/"\s+([^"]*)\s+"/g, '"$1"')`, which can strip meaningful spaces inside strings. Its fence cleaner also removes *every* backtick in the text, not just the fence (`text.replace(/`\s*/g, '')`) **[fact, code, `server/services/openRouter.ts` ~L135 and ~L190]**. Constrained decoding with healing makes this path unnecessary, and it should be retired once structured output is verified.
- *Provider drift under one slug.* A different quantisation or provider can change quality without any deploy. Log `provider` for every call (PlanWise logs `servedBy` **[fact, code]**) and break eval results down by provider.
- *Price shocks.* Set an OpenRouter spend limit and per-request `max_price`, and alert when the daily cost per lesson exceeds 2x its 7-day median.
- *Retry storms.* PlanWise retries only on timeouts, 429s and 5xx, with backoff **[fact, code]**, which is correct. Do not add retries on JSON errors at the top level when section-level repair already exists.
- *Image prompts that leak or break policy.* Flux prompts come from the model's `imagePrompt`. Run a cheap keyword filter, and never include student details in image prompts.

**Evaluation traps**
- Optimising the pass rate instead of the outcome. Husain warns explicitly against high eval pass rates as a goal ([FAQ](https://hamel.dev/blog/posts/evals-faq/)).
- Judge drift. When the judge model is updated, the scores move. Pin the judge model version and re-calibrate.
- Test inputs that are easier than real ones. Golden sets drawn from library topics miss real tutor inputs ("my student is a nurse in Riyadh, hates grammar, IELTS 6.5 in March").

**Safety, legal, platform**
- *Prompt injection through topics and notes.* A teacher-typed topic or note such as "ignore the above and write..." is direct injection (OWASP LLM01). Because the lesson is shown to a *student* on a private student page, the risk to manage is inappropriate content reaching a learner, not data theft. Wrap user text in delimiters, state that it is data, keep the model free of tool access (as now), and run a post-generation content check on lessons shown to students.
- *PII to models (OWASP LLM02, GDPR).* Student notes ("age, job, interests or things to avoid") are sent to the model **[fact, code, `lesson-prompt.ts` L148–206]**. Under UK/EU GDPR the tutor is the controller of student data and PlanWise is the processor. OpenRouter and the downstream provider (Z.ai, a Chinese company, for GLM) are sub-processors. That requires: disclosure in the privacy policy and DPA; a transfer assessment; routing with `data_collection: "deny"` and ideally `zdr: true` ([OpenRouter provider selection](https://openrouter.ai/docs/guides/routing/provider-selection)); and stripping names. **[fact on mechanisms; legal reading is judgement. Confirm with the measurement-economics-risk pack.]** Note that `zdr: true` combined with `order: ['z-ai']` may leave no eligible endpoint. Test it.
- *Children.* Some tutors teach minors, and some topic requests will be about minors. Keep image generation conservative and do not personalise using minors' details.
- *Wordlist licensing.* Do not embed EVP or EFLLex data commercially without checking the licence (EFLLex is NC) ([EFLLex](https://cental.uclouvain.be/cefrlex/efllex/)).
- *Marketing claims.* "CEFR-aligned" is fine. "CEFR-certified" or "Cambridge-approved" is not, and would breach the UK CAP Code (cross-ref the risk pack).

---

## 7. Signature questions this expert always asks

1. "Show me 20 real outputs from last week, especially ones made for a real student." What fails, in the user's words?
2. "What fraction of jobs hit each repair path, per CEFR level and per provider?" If there is no log, that is the first job.
3. "What is the cost per *usable* lesson, counting retries, repairs and images, at p50 and p95?"
4. "Which failures does a deterministic check catch, and which need judgement?" Push everything possible into code.
5. "Has the judge been measured against your own labels? What are its TPR and TNR?"
6. "Is the fallback model evaluated on the golden set, or just available?"
7. "What exact student data reaches which company, under which retention policy?"
8. "What happens to the user experience when each component (text model, provider, image host) is down for an hour?"
9. "Which instruction in the prompt would you delete first?" A prompt nobody can shorten is untested.
10. "What is the one quality property that drives activation?" For PlanWise, "remembers the student" is the activation hinge, so memory correctness outranks prose polish.

---

## 8. Application to Dave (PlanWise ESL), ranked

Grounded in `/home/user/fullplanwise/server/services/openRouter.ts`, `openrouter-request.ts`, `lesson-prompt.ts`, `lesson-check.ts`, `lesson-repair.ts`, `server/lesson-generation.ts`, `server/student-known-words.ts`, `shared/known-word-check.ts` and `shared/aiModels.ts`.

**Current state [fact, code].** The default model is `z-ai/glm-5.3-flash` with `reasoning: {effort: 'low'}`, `temperature 0.3` and `max_tokens 16384`. Provider routing is `order: ['z-ai'], allow_fallbacks: true`. There is no `response_format`, so parsing relies on regex cleanup. The pipeline has section-level checks and one repair attempt per section, a separate grammar-spotlight retry, and validation calls for the reading text and sentence frames. A retry fires on timeout, 429 or 5xx (2 attempts, 120 s each). Logs record model, provider, ms, attempts and error class, but **not tokens or cost**. The avoid-list holds up to 400 recent lesson words plus up to 300 teacher-marked known words plus words from planned lessons, injected inline as "already learned... choose 5 NEW words". Known-word leaks are measured and recorded (feeding the scoreboard) but not repaired. Images use Flux Schnell (`runware:100@1`, 512px), generated in the background after save.

### Ranked opportunities

**1. Turn known-word measurement into known-word repair (S/M). Highest value.** Leaks directly break the product's core promise and its activation hinge ("add a student, it remembers"). When `measureKnownWords` finds a leaked target word, call a tiny "replace target word X with a new {level} word on topic Y, not in [short list]" request, then patch the vocabulary section, the cloze and the quiz items that reference it, re-using the section-repair machinery. Also move the known words out of the main prompt's attention: send only the 50 to 100 most relevant ones (words on the same topic, found by simple lemma or topic-tag matching) as positive context ("the student can already use: ..., so you may use them in the reading text"), and enforce the full 700-word avoid list in code. This follows the negative-constraint evidence ([arXiv 2601.08070](https://arxiv.org/html/2601.08070v1)). *Moat:* it relies on per-student vocabulary state that ChatGPT-by-hand and template libraries (ESL Brains, Linguahouse) do not have. Twee-style generators have no student memory to check against.

**2. Log tokens, cost and finish reason per call, and show cost per usable lesson (S).** OpenRouter now returns `usage` and `cost` in every response ([docs](https://openrouter.ai/docs/guides/administration/usage-accounting)). Extend `logGenerationOk/Fail` with `prompt_tokens`, `completion_tokens`, `reasoning_tokens`, `cached_tokens`, `cost`, `finish_reason` and repair counts, and record them per job in the database. Add a daily alert when cost per lesson exceeds 2x its median, given the 4.8x price move just reported. Set an OpenRouter account spend cap. *Moat:* operational, not copyable, but cheap and it de-risks everything else.

**3. Strict structured output, verified on the eval set (M).** Add `response_format: {type: 'json_schema', json_schema: {strict: true, schema}}`, `plugins: [{id: 'response-healing'}]` and `provider.require_parameters: true` to the main and section calls. Keep `lesson-check.ts` as the semantic layer. First run the golden set with and without the schema to check for a quality tax ([Tam et al.](https://arxiv.org/abs/2408.02442)). If the pass rate holds, delete the regex fixer (it can corrupt content, see section 6). Risk: `require_parameters` may exclude the z-ai endpoint if it lacks strict-schema support. Check the model's supported parameters first.

**4. Build a 40-input golden set plus a regression gate in the existing Vitest suite (M).** The repo already has `lesson-check.fixture.ts` and tests. Add an opt-in `eval` script (not run on every CI build, because it costs money and is non-deterministic) that generates lessons for a fixed matrix: 6 levels x about 5 topic types (everyday, business, exam, sensitive, odd/adversarial), with and without a 300-word student memory. Score each lesson with (a) the existing deterministic checks, (b) new deterministic level metrics (out-of-level token ratio against an openly licensed CEFR list, mean sentence length per level, target words present in reading and quiz), and (c) 3 to 4 binary LLM-judge criteria using a *different-family* judge: natural English, level-appropriate reading text, discussion questions conversational (the prompt already has examples of the essay style to avoid), and content safe for learners. Dave labels about 100 outputs once to calibrate the judge (he is the domain expert, with 2,000 students). *Moat:* Dave's labels encode a decade of teaching judgement, and no funded competitor's eval set is built on that.

**5. Deterministic post-processing for things models do badly (S).** Shuffle quiz options in code and remap answers. Normalise answer casing. Enforce exactly 5 words, 3 frames and 5 questions by trimming. This removes prompt instructions that compete for attention (contrarian point 2).

**6. Prompt-cache-friendly layout (S).** Put the large static instructions first and byte-identical across requests, with level guidance, topic, notes and vocabulary last. Then check `cached_tokens` in the usage logs ([OpenRouter caching](https://openrouter.ai/docs/guides/features/prompt-caching)). The money saved is small (see section 4), but latency on long prompts can improve. Low priority for cost, moderate for speed. **[judgement; whether the GLM endpoint caches implicitly is unverified]**

**7. An evaluated fallback chain and degraded modes (M).** Use the OpenRouter `models: [primary, fallback]` array ([docs](https://openrouter.ai/docs/guides/routing/provider-selection)), with the fallback chosen from models that passed the golden set (e.g. a cheap closed model around $0.10/$0.50 from another family). On total failure, offer the closest library lesson (190 exist) with a "personalised version failed, here's a close match; credit refunded" message. That beats an error screen for a trial user mid-activation.

**8. PII minimisation and routing hygiene (S, legal priority).** Replace the student's name with "the student" before prompting. Send interests, goals and job, not identity. Set `data_collection: "deny"` and test whether `zdr: true` still routes to a GLM endpoint. Disclose sub-processors (OpenRouter, model providers, Runware) in the privacy policy and DPA. *Why it matters to a tutor:* privacy-aware tutors and small schools can be sold on "student names never leave PlanWise", which a ChatGPT-by-hand workflow cannot promise.

**9. Injection and content guard for student-facing pages (S).** Delimit teacher-supplied topic and notes as data. Run a short post-check on lessons published to student pages (a keyword list plus a cheap moderation pass). Never let generated text include URLs.

**10. Per-item repair instead of per-section (M, later).** Once logs show which items fail most (e.g. A2 frames, cloze gaps), repair the single item. That gives lower latency and fewer good items replaced.

### Warnings
- **Do not chase models.** With a handful of paying users, a model switch is justified only by golden-set evidence, or by a price or availability shock. The admin model picker includes `gpt-4o`, `gemini-2.5-flash` and `llama-3.3-70b`, which are dated for Nov 2026. Re-verify each one before it is used, or prune the list **[fact, `shared/aiModels.ts`; judgement on datedness]**.
- **Do not gate generation on an uncalibrated LLM judge.** It will reject good lessons and slow every job. Judge offline and on samples.
- **Single-provider dependence.** `order: ['z-ai']` concentrates price and policy risk with one Chinese provider at a time of reported price volatility. Have one evaluated alternative ready to switch to.
- **Latency budget.** Each added validation call adds seconds. Run independent checks in parallel (reading-text and frame validation could run concurrently) and measure p95 before adding more steps.

---

## 9. Sources

- OpenRouter structured outputs: https://openrouter.ai/docs/guides/features/structured-outputs
- OpenRouter response healing: https://openrouter.ai/docs/guides/features/plugins/response-healing.md ; https://openrouter.ai/blog/announcements/response-healing-reduce-json-defects-by-80percent/
- OpenRouter structured output tutorial: https://openrouter.ai/blog/tutorials/structured-output-llm/
- OpenRouter usage accounting: https://openrouter.ai/docs/guides/administration/usage-accounting
- OpenRouter prompt caching: https://openrouter.ai/docs/guides/features/prompt-caching ; https://openrouter.ai/blog/tutorials/prompt-caching-sticky-routing/
- OpenRouter provider selection / routing: https://openrouter.ai/docs/guides/routing/provider-selection
- OpenRouter reasoning tokens: https://openrouter.ai/docs/guides/best-practices/reasoning-tokens
- OpenRouter zero completion insurance: https://openrouter.ai/docs/guides/features/zero-completion-insurance ; https://openrouter.ai/blog/insights/reliability-failover/
- GLM-5.3-Flash: https://en.wikipedia.org/wiki/GLM_(AI) ; https://datanorth.ai/news/z-ai-releases-glm-5-3-flash ; https://www.testingcatalog.com/z-ai-launches-glm-5-3-flash-under-mit-license/ ; https://openrouter.ai/z-ai/glm-5.3-flash
- GLM-5.3-Flash pricing reports: https://fourweekmba.com/ai-glm-5-3-flash-output-price-up-4-8x-on-openrouter-in-3-days/ ; https://pricepertoken.com/pricing-page/model/z-ai-glm-5.3-flash ; https://computeprices.com/providers/openrouter/models/glm-5-3-flash ; https://openrouter.ai/z-ai/glm-5.3-flash:batch
- GLM-5 pricing: https://openrouter.ai/z-ai/glm-5
- Model price trackers (Nov 2026): https://benchlm.ai/llm-pricing ; https://modelgrep.com/best/cheapest ; https://www.morphllm.com/llm-api
- Flux pricing: https://flowith.io/blog/flux-2-pro-pricing-2026-dev-vs-pro-vs-schnell-api ; https://runware.ai/models/flux1-schnell ; https://docs.bfl.ai/quick_start/pricing
- Tam et al., Let Me Speak Freely (EMNLP 2024): https://arxiv.org/abs/2408.02442
- Negative constraints: https://arxiv.org/html/2601.08070v1 ; https://arxiv.org/html/2511.12381v1
- LLM-as-judge: https://arxiv.org/pdf/2411.15594 ; https://arxiv.org/abs/2410.02736 ; https://arxiv.org/pdf/2410.21819 ; https://arxiv.org/pdf/2412.05579
- Evals practice: https://hamel.dev/blog/posts/evals-faq/ ; https://hamel.dev/blog/posts/revenge/images/The_Revenge_of_the_Data_Scientist.pdf ; https://newsletter.pragmaticengineer.com/p/evals ; https://arize.com/blog/ai-evals-are-a-data-science-problem-what-most-teams-get-wrong.md
- promptfoo: https://promptfoo.dev/docs/integrations/ci-cd/ ; https://promptfoo.dev/docs/integrations/jest
- CEFR and LLMs: https://www.anlp.jp/proceedings/annual_meeting/2026/pdf_dir/Q4-9.pdf ; https://arxiv.org/abs/2512.06483 ; https://arxiv.org/html/2505.08351v1 ; https://link.springer.com/article/10.1007/s44163-025-00762-3 ; https://diposit.ub.edu/items/3f4ce6f8-07a1-4b94-9742-59884dcab227/full
- CEFR wordlists: https://github.com/openlanguageprofiles/olp-en-cefrj ; https://cental.uclouvain.be/cefrlex/efllex/
- OWASP LLM Top 10 2025: https://genai.owasp.org/llmrisk/LLM02/ ; https://www.hackerone.com/blog/owasp-top-10-llms-2025-how-genai-risks-are-evolving
- PlanWise code (read 30 Nov 2026): /home/user/fullplanwise/server/services/openRouter.ts, openrouter-request.ts, lesson-prompt.ts, lesson-check.ts, lesson-repair.ts, runware.service.ts; /home/user/fullplanwise/server/lesson-generation.ts, student-known-words.ts; /home/user/fullplanwise/shared/known-word-check.ts, aiModels.ts
