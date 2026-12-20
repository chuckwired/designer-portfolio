# Designer portfolio template

A small static portfolio you run by talking to [Claude Code](https://claude.com/claude-code). Case studies are written in Markdown, any of them can be password protected, and it publishes to DigitalOcean or Netlify.

## Start here

Paste this into Claude Code:

```text
Clone https://github.com/chuckwired/designer-portfolio into a new folder called my-portfolio.
Read its CLAUDE.md and follow the setup skill: ask me about my style (a few adjectives,
then show me options), ask about my case studies (names are fine for now, or I'll give you
my current website, Google Docs, or paste text), then build a first draft and show it to me.
Don't publish or push anything without asking me.
```

You need [Node](https://nodejs.org) 22 or newer. There are no packages to install.

## By hand

```sh
node scripts/setup.mjs     # once: safety check before every commit
node scripts/serve.mjs   # http://localhost:8130
```

| To | Do |
|---|---|
| Add a piece | `node scripts/new.mjs my-project "My project"`, write `content/pieces/my-project/index.md`, fill in `site.json`, remove `"draft"` |
| Protect a piece | `node scripts/new.mjs my-project "My project" --protected`, write `private/my-project/index.md`, `node scripts/lock.mjs` |
| Set a password | edit `private/passwords.json` (14+ characters), `node scripts/lock.mjs` |
| Turn off About | `"about": { "enabled": false }` in `site.json` |
| Change the look | add rules to `theme/custom.css` |
| Check everything | `node scripts/check.mjs` |

## Publish

The built pages (`index.html` and the folders beside it) are committed, so hosts have nothing to build.

**DigitalOcean:** create an app from your repo. It should be detected as a **Static Site** with no build command. If it says Web Service or shows a price, stop and check there is no `package.json`. It redeploys on each push.

**Netlify:** `node scripts/zip.mjs`, then drag `site.zip` onto [app.netlify.com/drop](https://app.netlify.com/drop). **Never drag the whole project folder**, because it holds `private/`.

## Password protection: what it does and doesn't do

Protected words and images are encrypted on your computer (AES-256-GCM, key from your password with PBKDF2). Only the encrypted file is committed and published, so the repo can be public.

- A viewer's device remembers a working password for 30 days. On a shared computer they should press "Lock on this device".
- `private/` is ignored by git. **Back it up yourself.**
- Anyone can download the encrypted file and guess passwords offline. Use long ones.
- Titles stay visible, and anyone with the password can share what they see.
- Anything you committed unprotected stays in git history.
- Don't publish anything whose leak would cause real harm.

## Demo

The sample designer and projects are made up. The locked demo piece opens with `demo-portfolio-2026`.

## Design help

Ask "review my case studies" and Claude assesses how they read: the opening, your part, the decisions, the evidence, and what to fix first, with a score out of 16 you can track between drafts, judged at your level (junior to principal; it guesses, and you can switch). It won't rewrite or invent anything unless you ask.

Two third-party skills are referenced, not bundled; Claude reads them if you agree: [taste-skill](https://github.com/leonxlnx/taste-skill) for choosing a direction (you get three options, pick or mix, refine, and revisit once your work is in) and [apple-design](https://github.com/emilkowalski/skills/tree/main/skills/apple-design) by Emil Kowalski for motion and detail.

## Licence

MIT.
