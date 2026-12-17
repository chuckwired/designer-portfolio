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
npm run setup     # once: safety check before every commit
npm run preview   # http://localhost:8130
```

| To | Do |
|---|---|
| Add a piece | `npm run new -- my-project "My project"`, write `content/pieces/my-project/index.md`, fill in `site.json`, remove `"draft"` |
| Protect a piece | `npm run new -- my-project "My project" --protected`, write `private/my-project/index.md`, `npm run lock` |
| Set a password | edit `private/passwords.json` (14+ characters), `npm run lock` |
| Turn off About | `"about": { "enabled": false }` in `site.json` |
| Change the look | add rules to `theme/custom.css` |
| Check everything | `npm run check` |

## Publish

**DigitalOcean:** connect your repo as a Static Site in App Platform. Build command `npm run build`, output directory `dist`, error document `404.html`, variable `SITE_URL` = `${APP_URL}`. It redeploys on each push.

**Netlify:** `npm run zip`, then drag `site.zip` onto [app.netlify.com/drop](https://app.netlify.com/drop).

## Password protection: what it does and doesn't do

Protected words and images are encrypted on your computer (AES-256-GCM, key from your password with PBKDF2). Only the encrypted file is committed and published, so the repo can be public.

- `private/` is ignored by git. **Back it up yourself.**
- Anyone can download the encrypted file and guess passwords offline. Use long ones.
- Titles stay visible, and anyone with the password can share what they see.
- Anything you committed unprotected stays in git history.
- Don't publish anything whose leak would cause real harm.

## Demo

The sample designer and projects are made up. The locked demo piece opens with `demo-portfolio-2026`.

## Licence

MIT.
