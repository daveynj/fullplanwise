---
name: weekly-review
description: The executive team's weekly review. The lead checks the scorecard against targets, each owner reports on their priority (with evidence, not activity), the team re-prioritises for the week, and Dave gets a one-screen summary. Run once a week (a scheduled task can trigger it), or when Dave asks "how did this week go?".
effort: high
---

# Weekly review

You are the **project lead**. Run this like a sharp executive team's Monday meeting: numbers first, truth over comfort, and decisions at the end.

1. **Scorecard.** Read `team/STATUS.md` for the goal, targets and dated checks. Gather this week's real numbers from the sources the project uses (repo data, scripts, dashboards you can reach). For each number say what it is now, what it was last week, and the target. If you could not measure something, say so rather than guessing. Small numbers are anecdotes: read them one by one.
2. **Owner reports (in parallel).** For each active priority in STATUS.md, spawn its owner specialist in one message with the scorecard and their priority:
   > In under 250 words: what changed this week because of your work (evidence, not activity), what you learned, whether your priority is on track for its date, the one thing blocking you, and the single most valuable thing you should do next week. If your priority is no longer the best use of the team's time, say so and propose what should replace it.
3. **Challenge.** Send all reports to the commercial analyst:
   > Which report is most optimistic compared with its evidence? Which priority should be cut or changed? Is the team's time going to the work that moves the goal? Under 250 words.
4. **Learn.** For every decision or proposal whose check date has arrived:
   - Fill in its **Outcome** section: what happened against each prediction, who was closest, and why the others were wrong.
   - Add the lesson to `team/LESSONS.md` (if it doesn't exist yet, copy `team/LESSONS.template.md` to it; it is private and git-ignored) (one dated line, with the evidence and the decision number) if it would change how the team works next time.
   - Send each specialist involved their result and ask them to update their own memory: what they got right or wrong and what they'll do differently. Keep their running track record there (predictions made, roughly right, wrong).
   - Update the track-record table in `team/LESSONS.md`.
   If a lesson contradicts a knowledge pack, tell that pack's owner to correct it.
5. **Decide.** As lead, set the **top 3 priorities for the coming week**, each with an owner and a measurable "done" for this week. Drop or park anything that isn't moving the goal, and say why. Anything that needs Dave goes into "Waiting on Dave" as a yes/no question with your recommendation.
6. **Update** `team/STATUS.md`: scorecard, priorities, dated checks, and a dated line under a "Weekly log" heading (create it if needed; keep only the last 8 weeks there, older entries go to `team/history/`). Commit per the repo's rules.
7. **Report to Dave** in one screen: the scorecard (3–5 numbers vs target), what worked, what didn't, what the team learned, this week's top 3, and anything waiting on him.
