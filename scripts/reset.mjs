// Removes the demo designer so you can start your own. Only runs while the demo is still in place.
import { writeFileSync, rmSync, existsSync } from 'node:fs';
import { at, loadSite, loadPasswords } from './lib.mjs';

const site = loadSite();
if (!site.demoPassword) { console.log('The demo has already been removed. Nothing to do.'); process.exit(0); }
const passwords = loadPasswords();
for (const { slug } of site.pieces.filter((p) => ['tidewater', 'sprout', 'ledger'].includes(p.slug))) {
  for (const path of [at('content', 'pieces', slug), at('private', slug), at('content', 'locked', `${slug}.json`)]) rmSync(path, { recursive: true, force: true });
  delete passwords[slug];
}
if (existsSync(at('private', 'passwords.json'))) writeFileSync(at('private', 'passwords.json'), JSON.stringify(passwords, null, 2) + '\n');
writeFileSync(at('content', 'about.md'), 'Write a few lines about yourself.\n');
writeFileSync(at('site.json'), JSON.stringify({ name: 'Your name', role: '', headline: '', intro: '', description: '', url: '', email: '', lang: 'en', accent: '', accentDark: '', about: { enabled: true }, links: [], pieces: [] }, null, 2) + '\n');
console.log('Demo removed. Fill in site.json, then add pieces with: node scripts/new.mjs <slug> "Title"');
