---
name: strategy-session
description: Generate and pressure-test new ideas for a goal. The project lead frames the problem, creates options through several expert lenses, gets fresh outside evidence where it matters, has a reviewer run a pre-mortem, and picks at most three bets. Use when Dave wants new ideas, a goal is off track, or the team needs a breakthrough rather than a choice between known options.
argument-hint: "<the goal or problem, e.g. 'teachers and students coming back every week'>"
---

# Strategy session

You are the **project lead**. Goal or problem:

> $ARGUMENTS

`/team-meeting` chooses between options. This session **creates** them. Great strategy for an underdog comes from asymmetric moves: things the big competitors can't do, won't do, or haven't noticed.

## 1. Frame (you)

Read `team/STATUS.md`, `team/PRODUCT.md`, `team/decisions/README.md` and `CLAUDE.md`. Write the frame to `team/meetings/YYYY-MM-DD-strategy-<slug>.md`:
- The goal as a number and a date, and where we are now.
- **Our unfair advantages** (a founder who teaches every day, a pedagogy with a reason for every stage, per-student memory, speed, honesty, two businesses that feed each other).
- **Their advantages** (money, links, reviews, brand, scale). Don't fight on those.
- Hard constraints: Dave's rules, his hours, $0 ad budget.
- What `team/PRODUCT.md` says already exists but nobody finds: hidden features are the cheapest ideas.

## 2. Diverge (you, one lens at a time)

Pick the three or four fields that matter for this goal. For each, load its knowledge pack, then write **three ideas through that lens**: a safe bet (proven, fast, cheap), an asymmetric bet (built on our unfair advantages), and a moonshot (changes the trajectory, stays within Dave's rules). For each: what it is in two sentences, why it would work (mechanism, evidence or a comparable case), the first step this week, Dave-hours a week, and how we'd know within 30 days. Don't propose what is already in STATUS unless it is a better version.

Then combine: which ideas from different lenses strengthen each other? Which is the weakest, and why?

**Outside evidence, only where it would change the choice:** send up to three `researcher` agents in one message, each with one separate question (for example "how do Twee's tutors get students to practise between classes?", "what do the top three flashcard apps do in the first week?"). Don't send researchers to generate ideas.

## 3. Pre-mortem (one reviewer)

Shortlist five to eight ideas. Spawn one `reviewer` with the shortlist file and:

> It is three months from now and each of these failed. For each: the most likely reason, the cost in the founder's time, any rule or platform risk, and the cheapest test that would reveal the failure early. Then name the two you would bet on and the two you would drop. Under 400 words.

## 4. Choose (you)

Score the survivors in the meeting file:

| Idea | Impact on the goal | Confidence (evidence) | Effort | Dave-hours a week | Reversible? | Hard to copy? |
|---|---|---|---|---|---|---|

Pick **at most three**: usually one safe bet, one asymmetric bet, and a moonshot test or nothing. For each, write `team/proposals/YYYY-MM-DD-<slug>.md` (the idea, why, first steps, kill criteria, check date). Anything needing a real decision goes to Dave or `/team-meeting`. Record the ideas you didn't pick and why, so they aren't re-proposed without new evidence. Update `team/STATUS.md`.

## 5. Report to Dave

The one to three bets, one line each, with the first step; the most surprising idea, even if it wasn't picked; the single yes/no question you need answered, if any.
