---
name: setup
description: Turn the demo into the designer's own portfolio and build a first draft. Use for "set up my portfolio", "make this mine", "build a first draft", or when site.json still has demoPassword.
---
# First draft

Ask in small groups, not all at once. Accept "skip" and "not sure"; a rough draft today beats a complete form.

1. **Get ready.** Check `node -v` (22.2+). Run `node scripts/setup.mjs`. If `git remote` shows the template as `origin`, rename it (`git remote rename origin template`) so their work never pushes there.
2. **About them.** Name, role, one line on what they do, email, links, and whether they want an About page.
3. **Look.** Follow `pick-a-look`: three options, wait for their pick, a quick refine, then carry on.
4. **Work.** Follow `import-work`. Names alone are fine.
5. **Build.** `node scripts/reset.mjs` (removes the demo), then fill `site.json`, `content/about.md`, and the pieces. Delete nothing of theirs.
6. **Show.** `node scripts/check.mjs`, then `node scripts/serve.mjs`. Open it, look at it yourself on desktop and phone widths, fix what's off, then show them.
7. **Refine.** Ask what they'd change now their work is in: the look (see "After the first draft" in `pick-a-look`), the words, the order. Offer `polish`.
8. **Hand over.** List the gaps still to fill and offer `publish`. Then, optionally, offer `review-writing` for scored feedback on the case studies; skip it if they're not interested.
