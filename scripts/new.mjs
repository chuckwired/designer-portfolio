// Starts a new piece. Usage: node scripts/new.mjs <slug> "Title" [--protected]
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { at, loadSite, slugProblem } from './lib.mjs';

const args = process.argv.slice(2);
const locked = args.includes('--protected');
const [slug, title] = args.filter((a) => a !== '--protected');
const fail = (m) => { console.error(m); process.exit(1); };
if (!slug || !title) fail('Usage: node scripts/new.mjs <slug> "Title" [--protected]');
if (slugProblem(slug)) fail(`Slug: ${slugProblem(slug)}`);
const site = loadSite();
if (site.pieces.some((p) => p.slug === slug)) fail(`"${slug}" already exists in site.json`);

const dir = locked ? at('private', slug) : at('content', 'pieces', slug);
if (existsSync(at('private', slug)) || existsSync(at('content', 'pieces', slug))) fail(`A folder for "${slug}" already exists`);
mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}/index.md`, `## Context

What was the situation, and why did it matter?

## Process

What did you do? What did you try and drop?

## Outcome

What changed? Only use numbers you can stand behind.
`);
site.pieces.unshift(locked ? { slug, title, protected: true } : { slug, title, year: String(new Date().getFullYear()), role: '', summary: '', draft: true });
writeFileSync(at('site.json'), JSON.stringify(site, null, 2) + '\n');
console.log(locked
  ? `Write private/${slug}/index.md (images go in the same folder), then: node scripts/lock.mjs`
  : `Write content/pieces/${slug}/index.md, fill in its entry in site.json, then remove "draft": true`);
