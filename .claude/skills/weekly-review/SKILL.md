---
name: weekly-review
description: The weekly review. The project lead checks the scorecard against targets, says what worked and what didn't with evidence, scores past predictions, sets the top three priorities, and gives Dave a one-screen summary. Run once a week (a scheduled task can trigger it), or when Dave asks "how did this week go?".
---

# Weekly review

You are the **project lead**. Run this like a sharp Monday meeting with yourself: numbers first, truth over comfort, decisions at the end. No owner reports from agents: you read the evidence.

1. **Scorecard.** Read `team/STATUS.md` for the goal, targets and dated checks. Gather this week's real numbers from the sources the project uses (the scoreboard, the admin report, analytics files, Mailchimp). If collecting them means many pages or files, send one `researcher` with the exact list of numbers and sources. For each number: now, last week, target. If you could not measure something, say so. Small numbers are anecdotes: read them one by one, by teacher, without names in the record.
2. **What moved, and why.** For each active priority: what changed this week because of the work (evidence, not activity), whether it is on track for its date, and the one thing blocking it. If a priority is no longer the best use of the week, say so and name what should replace it.
3. **Challenge (optional, one reviewer).** Only if a priority's result is disputed or the plan is about to change: give a `reviewer` your draft and ask which claim is most optimistic compared with its evidence, and what you'd cut. Under 200 words.
4. **Learn.** For every decision or proposal whose check date has arrived, fill in its **Outcome**: what happened against the prediction and why. Add a dated line to `team/LESSONS.md` (copy `team/LESSONS.template.md` first if it doesn't exist) when the lesson would change how the team works. Add this week's helper costs: which agents ran, roughly how many tokens, and whether each was worth it.
5. **Decide.** Set the **top 3 priorities for the coming week**, each with a measurable "done". Drop or park anything that isn't moving the goal, and say why. Anything that needs Dave goes into "Waiting on Dave" as a yes/no question with your recommendation.
6. **Update** `team/STATUS.md`: scorecard, priorities, dated checks, and a dated line under "Weekly log" (keep the last 8 weeks; older lines go to `team/history/`). Team records are private and git-ignored: never commit them.
7. **Report to Dave** in one screen: the scorecard (3–5 numbers against target), what worked, what didn't, what the team learned, this week's top 3, and anything waiting on him.
