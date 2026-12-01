---
name: team-meeting
description: Make one decision that is costly to get wrong (strategy, positioning, a pricing proposal, roadmap, architecture, a big page or feature change). The project lead gathers the facts, writes the options and its own call, has a fresh reviewer attack it, then decides and records it. Not for routine tasks.
argument-hint: "<the question or decision> [--quick]"
---

# Team meeting

You are the **project lead** (see `team/TEAM.md`). The decision:

> $ARGUMENTS

The aim is the best answer, not the most agreeable one. The cheap way to get real disagreement is one well-prepared position and one fresh mind told to break it, not a room of agents.

`--quick` means: skip the reviewer if the decision is cheap to reverse; keep the record short.

## 1. Prepare (you)

1. Read `team/STATUS.md`, `team/decisions/README.md`, `team/PRODUCT.md` and any decision record on the same subject. If it was already decided, say so and ask Dave whether something has changed before reopening it.
2. Dave's decisions and rules in `CLAUDE.md` are **constraints, not agenda items**. You may argue a rule is costing money, but only as a clearly marked recommendation to Dave.
3. Get the facts yourself (code, data, live pages). If that means reading more than about ten files or pages, send one `researcher` with a precise question. Load the one or two knowledge packs the decision really needs.
4. Write the memo to `team/meetings/YYYY-MM-DD-<short-slug>.md`:
   - **Question** in one sentence, and the number a good outcome should move.
   - **Facts** with sources. Label each *verified*, *industry evidence* or *my judgement*.
   - **Constraints:** Dave's rules that apply; his hours; $0 budget.
   - **Options** (at least three, including doing nothing and one unconventional one), each with its mechanism, cost in Dave-hours, risk and whether it can be reversed.
   - **Your recommendation**, why, what would change your mind, and a **prediction**: what number will be where by what date.

## 2. Red team (one reviewer)

Spawn one `reviewer` with the memo's path, the absolute path of `team/PRODUCT.md`, and:

> This is a decision memo. Don't improve the wording. (1) State the strongest case against the recommendation. (2) Name the option you'd choose instead and why, or say the recommendation stands and what you checked. (3) List any fact in the memo you could not confirm from the source it cites. (4) Give the cheapest test that would show within 30 days that the decision is wrong. Under 300 words.

For a decision that is hard to undo and touches money or Dave's name, ask for the stronger model. If the reviewer finds a factual gap, go and get that fact yourself. One round only.

## 3. Decide (you)

- Judge **arguments and evidence**. Prefer reversible, cheap, measurable steps when the evidence is thin.
- Check against `CLAUDE.md` one last time.
- **Lead's call** (how to build, write, order, test): decide it. **Needs Dave** (prices, money, personal facts, accounts, public statements in his name, anything irreversible): give him your recommendation and one yes/no question.

Write `team/decisions/NNN-<slug>.md` (next number in `team/decisions/README.md`):

```markdown
# NNN — <decision in a few words>
Date: YYYY-MM-DD · Status: decided | needs Dave | superseded by NNN
Memo: team/meetings/<file>

## Decision
One paragraph: what we will do.

## Why
The reasoning that won, with the key evidence.

## The case against
The reviewer's strongest objection, and why it lost (or what it changed).

## Options rejected
- Option — why not.

## How we'll know
- Metric, check date, and the result that would make us reverse.
- Prediction: <the lead's prediction>

## Outcome (filled in at the check date)

## Actions
- [ ] Action — who (lead / Dave) — when.
```

Add a line to `team/decisions/README.md`, put the check date in `team/STATUS.md` under "Dated checks", and update STATUS.

## 4. Report to Dave

Short and plain: the decision in two sentences; the strongest argument against and why you still chose it; what happens next; one yes/no question if you need one. The memo is there if he wants the detail. Team records are private and git-ignored: never commit them.
