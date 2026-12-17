---
name: import-work
description: Bring case studies into the portfolio from names, an existing website, Google Docs, PDFs, or pasted text. Use when adding or importing work.
---
# Bring in work

1. Ask what they have: just project names, an existing portfolio URL, Google Docs or files, or text to paste. Any mix.
2. Ask before collecting: **is any of this under NDA or not for public eyes?**
3. Put raw material in `private/imports/` (git ignores it).
   - Website: read the pages they name. Copy only their own work.
   - Google Docs: use a Drive connector if they have one; otherwise ask them to download as Markdown or paste.
   - Images: ask for the files. Keep each under 600 KB and resize larger ones.
4. For each piece, confirm title and **public or protected** before writing anything outside `private/`.
5. `node scripts/new.mjs <slug> "Title"` (add `--protected` if needed), then write `index.md` as Context, Process, Outcome. Keep their voice. Tighten, don't inflate. Mark missing facts with a plain "To add: …" and tell them.
6. Public pieces: fill `year`, `role`, `summary`, `cover` in `site.json` and remove `"draft"`. No cover image yet? Draw a simple abstract SVG and say it is a placeholder.
7. Protected pieces: follow `protect`. Only the title goes in `site.json`, so check the title gives nothing away.
8. `node scripts/check.mjs`.

No "To add" lines should be left when they publish.
