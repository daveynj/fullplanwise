---
name: strategy-session
description: Run an executive strategy session to generate and pressure-test new ideas, the way a top founding team does an offsite. Specialists each bring bold ideas from their field, build on each other's, a red team attacks them, and the lead picks the few worth betting on. Use when Dave wants new ideas, when a goal is off track, or when the team needs a breakthrough rather than a decision between known options.
argument-hint: "<the goal or problem, e.g. 'double free diagnostics by February'>"
effort: xhigh
---

# Strategy session

You are the **project lead**, chairing an executive offsite. Goal or problem:

> $ARGUMENTS

`/team-meeting` chooses between options. This session **creates** options. Great strategy for an underdog comes from asymmetric moves: things the big competitors can't do, won't do, or haven't noticed. Push the team past the obvious.

## 0. Frame (you)

Read `team/STATUS.md`, `team/decisions/README.md` and `CLAUDE.md`. Write the frame to `team/meetings/YYYY-MM-DD-strategy-<slug>.md`:
- The goal as a number and a date, and where we are now.
- **Our unfair advantages**: what Dave and this business have that well-funded competitors don't (e.g. a founder who teaches every day, speed, a narrow niche, honesty, two businesses that feed each other, AI agents that work for free).
- **Their advantages**: money, links, reviews, brand, scale. Don't fight on those.
- Hard constraints (Dave's rules, his hours, $0 ad budget).

Invite 4–6 specialists whose fields matter. Include the commercial analyst.

## 1. Diverge (in parallel)

Spawn the invited specialists in one message (their own `subagent_type`), each with the full frame and:

> Using your expert knowledge pack and fresh research where it helps, bring **three ideas** to reach this goal:
> 1. **A safe bet**: proven in your field, fast, cheap.
> 2. **An asymmetric bet**: something the big competitors can't or won't copy, based on our unfair advantages.
> 3. **A moonshot**: if it worked it would change the trajectory. It may be uncomfortable or unusual, but it must stay within Dave's rules and the law.
> For each: what it is in two sentences, the mechanism (why it would work, with evidence or analogous cases), the first step we could take this week, Dave-hours per week needed, the cost, and how we'd know within 30 days whether it's working.
> Don't propose what's already in STATUS.md unless you have a better version. Under 700 words.

## 2. Cross-pollinate

Continue each specialist with `SendMessage`, sending every other specialist's ideas:

> Read your colleagues' ideas. (1) Pick the one idea from **another** specialist you'd most like to back and make it stronger using your expertise: what would you add, change or combine with your own? (2) Name the idea you think is weakest and say exactly why. (3) Has anything here changed your own three ideas? Under 400 words.

## 3. Red team

Send the shortlist (the ideas that were strengthened or backed, usually 5–8) to the commercial analyst plus one specialist from a different field. Ask them to run a **pre-mortem** on each:

> It's three months from now and this failed. Why? What's the most likely failure, the cost in Dave's time, any rule, legal or platform risk, and the cheapest test that would reveal the failure early?

## 4. Choose (you)

Score each surviving idea, showing your working in the meeting file:

| Idea | Impact on the goal | Confidence (evidence) | Effort | Dave-hours a week | Reversible? | Hard for competitors to copy? |
|---|---|---|---|---|---|---|

Pick **at most three** to act on: usually one safe bet, one asymmetric bet, and either a moonshot test or nothing. Focus beats volume. For each one you pick:
- Write it to `team/proposals/YYYY-MM-DD-<slug>.md`: the idea, why, first steps, owner, kill criteria and a check date.
- If it needs a real decision (money, prices, Dave's name, anything hard to undo), mark it for Dave or run `/team-meeting` on it.

Record the ideas you didn't pick and why in the meeting file, so they aren't lost or re-proposed without new evidence. Update `team/STATUS.md`.

## 5. Report to Dave

Keep it short:
- The 1–3 bets, one line each, with the first step and its owner.
- The most surprising idea the team produced, even if it wasn't picked.
- The single yes/no question you need answered, if any.
