---
name: pick-a-look
description: Help the designer choose a visual direction from a few adjectives, show options, and apply one. Use for styling, theme, colours, fonts, or "make it feel more …".
---
# Pick a look

1. Ask for three to five adjectives (for example: calm, editorial, playful, sharp, warm), one or two sites they like, and anything they dislike.
2. Optional: [taste-skill](https://github.com/leonxlnx/taste-skill) (third party, MIT) has good guidance for design direction that doesn't look generic. If they're happy for you to, read `skills/taste-skill/SKILL.md` there and use its judgement. Read only; don't install it or run its scripts unless they ask.
3. Write three clearly different options to `theme/options/a.css`, `b.css`, `c.css`. Override the tokens in `theme/style.css` (colours, `--font`, `--font-head`, `--radius`, `--wide`) and, where the direction needs it, layout rules such as `.grid`, `.hero`, and `.card`. Cover light and dark.
4. Run `node scripts/serve.mjs` and, alongside it, `node scripts/looks.mjs`. Show them http://localhost:8130/_looks/ (all three together, each with a home page and a case study), with a two-line description of each tied to their words.
5. **Stop and let them choose.** One, a mix, or none. Don't pick for them or carry on until they answer. If none fit, ask what's off and make three new ones.
6. **Quick refine.** Apply their pick and any mix or tweaks to a copy in `theme/options/`, rerun `looks.mjs`, and show it. Keep this to big things (colour, type, spacing, layout) and a round or two. Then ask: "Happy to carry on? We'll look again once your work is in." Don't hold up the draft for small details.
7. Save it as `theme/custom.css`. Leave `style.css` alone. Set `accent` and `accentDark` in `site.json` to `""` unless they want to override the look's accent.
8. Check contrast and phone width, then `node scripts/check.mjs`.

## After the first draft
Their own words and images change how a look reads. Once the draft is built, ask what they'd change now they see their work in it, edit `theme/custom.css`, and offer `polish` for motion and detail. They can also change the look at any time later; start at step 1 only if they want a new direction, otherwise just make the change.

Fonts: system fonts by default. For a custom one, ask before downloading, check the licence allows self-hosting, and put it in `theme/fonts/`.
