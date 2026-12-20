// Builds, then runs the safety and quality checks. Usage: node scripts/check.mjs
// Also runs before every commit once you have run: node scripts/setup.mjs
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, relative } from 'node:path';
import { ROOT, at, loadSite, loadPasswords, readJSON, walk, inside, isLocalRef, markdown, slugProblem, decrypt, bundlePrivate, builtFiles, MIN_PASSWORD } from './lib.mjs';

execFileSync(process.execPath, [at('scripts', 'build.mjs')], { stdio: 'inherit' });

const errors = [];
const warnings = [];
const git = (...args) => { try { return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };

if (existsSync(at('package.json'))) errors.push('Remove package.json: with it, DigitalOcean treats the site as a paid Node web service');

const site = loadSite();
const passwords = loadPasswords();

if (git('ls-files', 'private')) errors.push('Files in private/ are tracked or staged by git. Run: git rm -r --cached private  (if already pushed, treat the content and passwords as public)');
if (!existsSync(at('.gitignore')) || !/^private\/$/m.test(readFileSync(at('.gitignore'), 'utf8'))) errors.push('.gitignore must contain the line "private/"');

const seen = new Set();
for (const p of site.pieces) {
  const { slug } = p;
  const why = slugProblem(slug) || (seen.has(slug) && 'used twice');
  if (why) { errors.push(`piece "${slug}": ${why}`); continue; }
  seen.add(slug);
  if (!p.title) errors.push(`${slug}: no title in site.json`);
  const publicDir = at('content', 'pieces', slug);
  const locked = at('content', 'locked', `${slug}.json`);

  if (p.protected) {
    if (walk(publicDir).length) errors.push(`${slug}: is protected but still has readable files in content/pieces/${slug}. Move them to private/${slug}/`);
    if (['summary', 'role', 'year', 'cover', 'team'].some((k) => p[k])) warnings.push(`${slug}: site.json is public. Only its title is shown; remove other details.`);
    const source = existsSync(at('private', slug, 'index.md'));
    if (!existsSync(locked)) errors.push(`${slug}: not locked yet. Run: node scripts/lock.mjs`);
    if (passwords[slug] && passwords[slug].length < MIN_PASSWORD) errors.push(`${slug}: password is shorter than ${MIN_PASSWORD} characters`);
    if (source && existsSync(locked) && passwords[slug]) {
      try { if ((await decrypt(readJSON(locked), passwords[slug])) !== bundlePrivate(slug)) errors.push(`${slug}: private/ has changes that are not locked. Run: node scripts/lock.mjs`); }
      catch { errors.push(`${slug}: the locked file does not match its password. Run: node scripts/lock.mjs`); }
    }
    if (git('log', '--all', '--oneline', '--', `content/pieces/${slug}`)) warnings.push(`${slug}: was once committed unprotected, so git history still shows it. Locking does not remove that.`);
  } else {
    if (p.draft) continue;
    if (!existsSync(join(publicDir, 'index.md'))) { errors.push(`${slug}: missing content/pieces/${slug}/index.md`); continue; }
    if (!p.summary) warnings.push(`${slug}: no summary (used on the card, in search results and llms.txt)`);
    if (p.cover && !existsSync(join(publicDir, p.cover))) errors.push(`${slug}: cover "${p.cover}" not found`);
  }
}
for (const f of walk(at('content', 'locked'))) {
  const slug = f.split(/[\\/]/).pop().replace('.json', '');
  if (!site.pieces.some((p) => p.slug === slug && p.protected)) warnings.push(`content/locked/${slug}.json is not used by any protected piece`);
}

// private/imports holds raw source material and private/reviews quotes the pieces: both can repeat public text
const isPiece = (f) => !/^(imports|reviews)[\\/]/.test(relative(at('private'), f));

/* images: present, described, not huge */
for (const f of [...walk(at('content', 'pieces')), ...walk(at('private')).filter(isPiece), ...walk(at('content')).filter((f) => f.endsWith('about.md'))]) {
  const name = relative(ROOT, f);
  if (f.endsWith('.md')) {
    markdown(readFileSync(f, 'utf8'), (u) => {
      if (isLocalRef(u)) { try { if (!existsSync(inside(dirname(f), u))) errors.push(`${name}: image "${u}" not found`); } catch (e) { errors.push(`${name}: ${e.message}`); } }
      return u;
    });
    if (/!\[\s*\]\(/.test(readFileSync(f, 'utf8'))) warnings.push(`${name}: an image has no description. Write one inside the [ ].`);
  } else if (/\.(png|jpe?g|gif|webp|avif)$/i.test(f) && readFileSync(f).length > 600 * 1024) warnings.push(`${name}: over 600 KB, resize it`);
}

/* no private sentence may appear in anything public */
const publicFiles = [...walk(at('content')), ...builtFiles().map((f) => at(f)), at('site.json')].filter((f) => /\.(md|html|txt|xml|json)$/.test(f));
const publicText = publicFiles.map((f) => [relative(ROOT, f), readFileSync(f, 'utf8')]);
for (const f of walk(at('private')).filter((f) => f.endsWith('.md') && isPiece(f))) {
  const lines = readFileSync(f, 'utf8').split('\n').map((l) => l.replace(/^[#>\-\s\d.]+/, '').trim()).filter((l) => l.length >= 40);
  for (const [name, text] of publicText) if (lines.some((l) => text.includes(l))) errors.push(`${name} contains text from ${relative(ROOT, f)}`);
}
for (const pw of Object.values(passwords)) {
  // the published demo password is the one deliberate exception
  if (pw === site.demoPassword) continue;
  for (const [name, text] of publicText) if (text.includes(pw)) errors.push(`${name} contains a password`);
}

for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`ERROR    ${e}`);
console.log(errors.length ? `\n${errors.length} problem(s) to fix.` : `\nAll checks passed${warnings.length ? ` (${warnings.length} warning(s))` : ''}.`);
process.exit(errors.length ? 1 : 0);
