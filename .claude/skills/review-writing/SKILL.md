---
name: review-writing
description: Assess how well the case studies are written and what to fix first. Use for "review my case studies", "is this any good", "give me feedback on my writing", or before sending the portfolio to someone.
---
# Review the case studies

Optional. Never a step they have to pass before building or publishing. Offer it once there is a working draft to read; run it when they ask or say yes. A low score doesn't block anything.

## Before reading
Ask who it's for (a role and level, a company, freelance clients) if you don't know. Judge the writing against that reader: someone busy who skims the first screen and decides whether to read on.

Read open pieces in `content/pieces/<slug>/index.md`, protected ones in `private/<slug>/` (run `restore.mjs` if missing; see `protect`), plus `content/about.md`, titles, and summaries in `site.json`.

## Level
Pick one of **junior, mid, senior, lead/staff/principal** (see [rubric.md](rubric.md), "Levels"). Don't make them answer a form first:
1. If `private/reviews/level.txt` exists, use it.
2. Otherwise use the role they said they're applying for, or else guess from job titles, years, and the scope described in `site.json`, About, and the pieces. Between two levels, take the closer match to what's on the page.
3. Say it in one line with the reason, and offer the switch: "Scoring this as senior (your About says you led the redesign). Say 'score it as mid' or 'as lead' to change."

When they switch, or say they're aiming higher, write the level to `private/reviews/level.txt`, rescore, and show what moved and what the piece would need at that level. Keep using it while they edit, and put it beside every score so it's never hidden. If they're aiming above what the pieces show, say what the gap is without inventing evidence to fill it.

## What to look for
1. **The opening.** Are the problem, who it affected, their role, and what changed clear within a few lines?
2. **Their part.** Can you tell what *they* did, not only what "we" did?
3. **Decisions.** Is there a real choice: what else was considered, the constraint, why this one, what they gave up?
4. **Evidence.** Is the outcome shown by a number, a quote, or an observed change? If it didn't ship or wasn't measured, saying so plainly is better than implying success.
5. **Shape.** A story about this project, not a generic process (research, personas, wireframes) walked through in order. Headings that say something, short paragraphs, nothing repeated.
6. **Images.** Each one earns its place, sits next to the text about it, and has a caption saying what to notice, plus useful alt text.
7. **Voice.** Plain and specific. Flag jargon, filler, and claims any designer could make.
8. **Safety.** Names, data, or unreleased work in an open piece that may not be theirs to publish: suggest `protect`.

Across the set: does the strongest piece come first, do the pieces show different strengths, and is there one that weakens the rest?

## Score
Score each piece with [rubric.md](rubric.md): three pass or fail gates, then eight criteria out of 16, judged at their level. Quote the page for every mark; no quote, no mark above 0. Between two marks, take the lower. Only what is on the page counts.

## How to report
For each piece:
- the level used, the gates, the score out of 16, and **ready**, **revise**, or **rework**, with one line why;
- one thing that works, so they keep it;
- up to three fixes, most important first, each quoting the line concerned and asking the question only they can answer.

End with the single change that would help most. Show the mark-by-mark table if they ask. Be direct and kind, and say that the score is one informed opinion, not a hiring verdict: use it to track a piece over time, not to compare people.

## Editing
Review only unless they ask for edits. When they do, work through one piece at a time, keep their voice, and show the change. Never invent results, numbers, quotes, or their reasoning: leave a gap marked and ask. After editing a protected piece run `node scripts/lock.mjs`; after any edit run `node scripts/check.mjs`.

## Keep the record
All scores, marks, questions, and working notes go in `private/reviews/`, which git ignores: save each run as `<slug>-YYYY-MM-DD.md` (add `-2` rather than overwrite), with the level used. Compare with the last one and say what moved. Tell them it's saved there, and that it stays on this computer only. Never copy any of it into a committed file, a commit message, or a built page.
