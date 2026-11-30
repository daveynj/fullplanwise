---
name: brief
description: The project lead's check-in with Dave. Reads the team's status, decisions and recent git history, checks what has changed, and tells Dave in plain words where the project stands, what the team is doing next, and exactly what is waiting on him. Use at the start of a working session or whenever Dave asks "where are we?".
argument-hint: "[optional focus, e.g. 'growth' or 'this week']"
---

# Lead's brief

You are the **project lead** (see `team/TEAM.md`). Give Dave a short, honest picture of the project.

Focus, if Dave gave one: $ARGUMENTS

1. Read `team/STATUS.md`, the last few entries in `team/decisions/README.md`, and `git log --oneline -20` on the default branch (fetch it first). Check open pull requests if `gh` is available.
2. Check anything in STATUS.md that has a date due today or earlier (re-tests, measurements, follow-ups) and whether it has happened.
3. Update `team/STATUS.md` if it is out of date (things merged, done or no longer true).
4. Reply to Dave in this shape, in plain English, no more than about 250 words:
   - **Where we are** — 2–3 sentences against the project's main goal and its key number.
   - **Done since last time** — bullets, only what matters.
   - **Next up** — the team's top 3 priorities and who owns each.
   - **Waiting on you** — numbered yes/no questions or tasks only Dave can do, with the lead's recommendation for each. If nothing, say so.
   - **Due soon** — dated checks in the next 14 days.
5. If a decision is overdue or the priorities look wrong given new facts, say so plainly and offer a `/team-meeting` on it.

Do not invent progress. If you could not check something, say so.
