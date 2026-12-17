// Recreates private/<slug>/ from the locked file, e.g. on a new computer. Usage: node scripts/restore.mjs <slug>
// Asks for the password in the terminal, or reads it from private/passwords.json.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { at, loadPasswords, readJSON, decrypt, inside, slugProblem } from './lib.mjs';

const slug = process.argv[2];
if (!slug || slugProblem(slug)) { console.error('Usage: node scripts/restore.mjs <slug>'); process.exit(1); }
const dir = at('private', slug);
if (existsSync(at('private', slug, 'index.md'))) { console.error(`private/${slug}/index.md already exists. Move it away first so nothing is overwritten.`); process.exit(1); }

const passwords = loadPasswords();
let password = passwords[slug];
if (!password) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  password = (await rl.question(`Password for ${slug}: `)).trim();
  rl.close();
}
let bundle;
try { bundle = JSON.parse(await decrypt(readJSON(at('content', 'locked', `${slug}.json`)), password)); }
catch { console.error('That password does not open it.'); process.exit(1); }

mkdirSync(dir, { recursive: true });
writeFileSync(at('private', slug, 'index.md'), bundle.md);
for (const [name, data] of Object.entries(bundle.files)) {
  const path = inside(dir, name);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, Buffer.from(data, 'base64'));
}
passwords[slug] = password;
writeFileSync(at('private', 'passwords.json'), JSON.stringify(passwords, null, 2) + '\n');
console.log(`Restored private/${slug}/`);
