// Encrypts private/<slug>/ into content/locked/<slug>.json. Usage: node scripts/lock.mjs [-- <slug>]
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { at, loadSite, loadPasswords, readJSON, encrypt, decrypt, renderBundle, bundlePrivate, MIN_PASSWORD } from './lib.mjs';

const only = process.argv[2];
const site = loadSite();
const passwords = loadPasswords();
const targets = site.pieces.filter((p) => p.protected && (!only || p.slug === only));
if (only && !targets.length) fail(`No protected piece called "${only}" in site.json. Set "protected": true first.`);

function fail(msg) { console.error(msg); process.exit(1); }
function passphrase() {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => abc[randomInt(abc.length)]).join('')).join('-');
}
const savePasswords = () => writeFileSync(at('private', 'passwords.json'), JSON.stringify(passwords, null, 2) + '\n');

mkdirSync(at('content', 'locked'), { recursive: true });
for (const { slug } of targets) {
  const out = at('content', 'locked', `${slug}.json`);
  if (!existsSync(at('private', slug, 'index.md'))) {
    if (existsSync(out)) { console.log(`${slug}: no private source on this computer, keeping the locked file (node scripts/restore.mjs ${slug} brings the source back)`); continue; }
    fail(`${slug}: nothing to lock. Write private/${slug}/index.md first.`);
  }
  if (!passwords[slug]) {
    mkdirSync(at('private'), { recursive: true });
    passwords[slug] = passphrase();
    savePasswords();
    console.log(`${slug}: made a new password and saved it in private/passwords.json`);
  }
  if (passwords[slug].length < MIN_PASSWORD) fail(`${slug}: password is shorter than ${MIN_PASSWORD} characters. Anyone can guess at the locked file offline, so make it longer (or delete it from private/passwords.json to get a generated one).`);

  const text = bundlePrivate(slug);
  renderBundle(JSON.parse(text)); // fail now, not in the browser
  if (existsSync(out)) {
    // skip when nothing changed, so git history stays quiet
    try { if ((await decrypt(readJSON(out), passwords[slug])) === text) { console.log(`${slug}: unchanged`); continue; } }
    catch { /* password changed: re-encrypt */ }
  }
  writeFileSync(out, JSON.stringify(await encrypt(text, passwords[slug])) + '\n');
  console.log(`${slug}: locked`);
}
if (!targets.length) console.log('No protected pieces.');
