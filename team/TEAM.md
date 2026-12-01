# The PlanWise ESL team

One project, one lead, one record. This file says how the team is set up and why.

## Dave and the lead

- **Dave** is the founder. He sets the goal, owns the facts about himself and the business, and makes the calls listed under "Needs Dave" below.
- **The project lead** is the main Claude session working in this repo, and Dave's single point of contact. It does most of the work itself, keeps `team/STATUS.md` true, records every real decision in `team/decisions/`, and brings Dave recommendations and yes/no questions. Operating manual: `team/LEAD.md`.
- Whatever chat Dave opens in this repo, the lead starts from these files, so nothing depends on chat history. **Open the lead chat in this repo's folder**, so the agents and skills below load.

## How the team is built (changed 1 Dec 2026)

The first version of this team was 24 role-based specialists (marketer, designer, lawyer and so on), every one on the strongest model, each with one or two big knowledge files loaded on every run, and a rule that every piece of work had an owner agent and a reviewer agent. On its first working day that cost 100–270 thousand tokens per agent run, and the mistakes it made came from not knowing the product, not from missing expertise.

Anthropic's guidance on building agents says the same thing from several angles: start with one agent and the simplest set-up; a team that copies an org chart spends more on hand-offs than on work; several agents cost roughly 3–10 times the tokens of one; and a second agent only pays for itself in a few cases. So the team is now:

**One lead, with knowledge on demand.** The knowledge packs (`.claude/skills/knowledge-*`) are still here. The lead loads the one a task needs, when it needs it, instead of 24 agents each carrying two.

**Three helpers, split by what they do, not by job title:**

| Agent | Use it when | Model |
|---|---|---|
| `researcher` | The answer needs many files or pages and the lead only needs the findings: audits of the code or live site, competitor and AI-answer checks, analytics pulls, long documents. Several can run at once on separate questions. | Sonnet (cheaper) |
| `builder` | A code change bigger than a few lines. Works in its own worktree, adds a test, opens a neutral PR. | Same as the lead |
| `reviewer` | Fresh eyes on finished work, against written pass/fail criteria: code touching billing, security or data; anything sent or published in Dave's name; the red team on a big decision. | Sonnet; the lead asks for a stronger model on billing and security |

Plus the built-in `Explore` agent for quick code searches.

**A second agent is used only when one of these is true** (otherwise the lead does it):
1. **Lots of reading the lead doesn't need to keep** (more than about ten files or pages).
2. **Independent pieces that can run at the same time** (three or more).
3. **A check that needs fresh eyes and has clear pass/fail criteria.**

**What "trained" means here.** An agent is only as good as what it knows about *this* product. Three things train every agent, in this order:
1. `CLAUDE.md`: Dave's facts and rules (loaded automatically).
2. `team/PRODUCT.md`: how the product really works today, Dave's own account of the pedagogy, and the table of what we may say, must soften and must never say. **Read before writing anything about the product.**
3. Their own memory (`.claude/agent-memory/<name>/`) and `team/LESSONS.md`: what the team learned from its own results.

No legal agent: Dave is a solo founder and doesn't need one yet (1 Dec 2026). Honest-claims rules live in `CLAUDE.md` and the claims table, and the reviewer checks against them. The legal knowledge pack stays on file for later. Notes the old specialists wrote are still in `.claude/agent-memory/` (index: `team/history/role-notes-index.md`).

## How work flows

| Situation | What happens |
|---|---|
| Most work: copy, emails, analysis, small fixes, plans, records | The lead does it, loading the knowledge pack the task needs. |
| Needs wide reading or outside research | One `researcher` (or several at once on separate questions). |
| A code change | `builder` → PR → `reviewer` if it touches billing, security or data → Dave's merge. |
| Goes out in Dave's name, or makes claims about the product | The lead writes it; `reviewer` checks it against the claims table; Dave's GO. |
| A decision that is costly to get wrong | `/team-meeting`: the lead writes the options and its call; a `reviewer` red-teams it; the lead decides and records it. |
| New ideas needed, or a goal off track | `/strategy-session`. |
| Every Monday | `/weekly-review`. |
| Dave wants to know where things stand | `/brief`. |

Owner names in older records (`lifecycle-marketer`, `tech-lead` and so on) now mean the area of work, not an agent.

## Needs Dave (the team never decides these alone)

Prices, plans, coupons and money; the free period and allowance; facts about Dave, users and results; reviews and quotes; anything sent, posted or signed up for in his name; merging and republishing to production; writing to the live database; accounts and logins; the rules in `CLAUDE.md`. The team may recommend changing any of these, with evidence, as a yes/no question.

## Files

| File | What it holds |
|---|---|
| `CLAUDE.md` | Facts, Dave's decisions and rules (source of truth) |
| `team/PRODUCT.md` (private) | How the product works today, the pedagogy, the claims table |
| `replit.md`, `.agents/memory/` | Architecture and technical traps |
| `team/STATUS.md` (private) | Where we are now: priorities, actions, waiting on Dave, dated checks |
| `team/LESSONS.md` (private) | What the team has learned from its own results |
| `team/decisions/`, `team/meetings/`, `team/proposals/`, `team/history/` (private) | Decision records, meeting notes, ideas, handovers |
| `team/LEAD.md` | The lead's operating manual |
| `.claude/agents/` | The three helpers |
| `.claude/skills/` | `/team-meeting`, `/strategy-session`, `/weekly-review`, `/brief`, and the knowledge packs |
