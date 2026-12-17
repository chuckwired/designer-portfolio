---
name: publish
description: Put the portfolio online or push an update, on DigitalOcean App Platform or Netlify.
---
# Publish

Always first: `node scripts/check.mjs`, and look for "To add:" lines. Ask before anything goes public.

## DigitalOcean (updates on every push)
The built pages are committed; DigitalOcean builds nothing.
1. They need their own GitHub repo. Create it with them; ask before pushing.
2. In DigitalOcean: Create, App Platform, choose the repo and branch, leave auto-deploy on. It must show **Static Site**, with no build command. If it shows Web Service or a monthly price, stop: a `package.json` has probably appeared at the top level.
3. Set `url` in `site.json` to the live address (for the sitemap), then commit and push again.
4. Later updates: commit (the hook rebuilds and adds the pages), ask, push.

## Netlify (upload a zip)
1. `node scripts/zip.mjs`. Upload only `site.zip`, **never the project folder** (it holds `private/`).
2. They drag `site.zip` onto https://app.netlify.com/drop, or onto an existing site's Deploys page to update it. They sign in and upload; you don't.
3. For a sitemap and share images, set `url` in `site.json` to the site address and zip again.

After publishing, open the live address and check the home page, one piece, and one locked piece.
