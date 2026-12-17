---
name: publish
description: Put the portfolio online or push an update, on DigitalOcean App Platform or Netlify.
---
# Publish

Always first: `npm run check`, and look for "To add:" lines. Ask before anything goes public.

## DigitalOcean (updates on every push)
1. They need their own GitHub repo (public is fine; private is fine too). Create it with them; ask before pushing.
2. In DigitalOcean: Create, App Platform, choose the repo and branch, leave auto-deploy on, resource type **Static Site**.
3. Build command `npm run build`, output directory `dist`, error document `404.html`. Add the build-time variable `SITE_URL` = `${APP_URL}` (or their domain).
4. Later updates: `npm run check`, commit, ask, push. `.do/app.yaml` has the same settings for `doctl` users.

## Netlify (upload a zip)
1. `npm run zip`.
2. They drag `site.zip` onto https://app.netlify.com/drop, or onto an existing site's Deploys page to update it. They sign in and upload; you don't.
3. For a sitemap and share images, set `url` in `site.json` to the site address and zip again.

After publishing, open the live address and check the home page, one piece, and one locked piece.
