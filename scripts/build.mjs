// site.json + content/ + theme/ -> index.html and friends at the top level. Needs no password.
// Usage: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, rmdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join, relative, extname } from 'node:path';
import { at, loadSite, readJSON, markdown, esc, walk, isLocalRef, inside, slugProblem, builtFiles } from './lib.mjs';

const site = loadSite();
const base = (site.url || '').replace(/\/$/, '');
const about = site.about?.enabled !== false && existsSync(at('content', 'about.md'));
const pieces = site.pieces.filter((p) => !p.draft);

const seen = new Set();
for (const p of pieces) {
  const why = slugProblem(p.slug) || (seen.has(p.slug) && 'used twice');
  if (why) throw new Error(`site.json: piece "${p.slug}": ${why}`);
  seen.add(p.slug);
}

// Remove what the last build wrote (and only that), then any folders left empty.
for (const file of builtFiles()) {
  rmSync(inside(at(), file), { force: true });
  for (let dir = dirname(file); dir !== '.'; dir = dirname(dir)) { try { rmdirSync(at(dir)); } catch { break; } }
}
const built = new Set();
const saveList = () => writeFileSync(at('.built.json'), JSON.stringify([...built].sort(), null, 1) + '\n');
const target = (path) => {
  const rel = relative(at(), inside(at(), path)).split('\\').join('/');
  built.add(rel);
  saveList(); // kept current, so a failed build can still be cleaned up
  mkdirSync(dirname(at(rel)), { recursive: true });
  return at(rel);
};
const write = (path, text) => writeFileSync(target(path), text);
const copy = (from, path) => copyFileSync(from, target(path));

const lockIcon = '<svg class="lock" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 7V5a4 4 0 0 1 8 0v2h1v8H3V7zm1.5 0h5V5a2.5 2.5 0 0 0-5 0z" fill="currentColor"/></svg>';

const accent = (v) => (/^#[0-9a-f]{3,8}$/i.test(v || '') ? v : null);
const overrides = [
  accent(site.accent) && `:root{--accent:${site.accent}}`,
  accent(site.accentDark) && `@media (prefers-color-scheme: dark){:root{--accent:${site.accentDark}}}`,
].filter(Boolean).join('');

function page({ path, title, description, body, root, noindex, share, script }) {
  const full = title ? `${title} · ${site.name}` : `${site.name}${site.role ? ` · ${site.role}` : ''}`;
  const url = base && path !== null ? `${base}/${path}` : '';
  const meta = [
    `<meta name="description" content="${esc(description)}">`,
    noindex && '<meta name="robots" content="noindex">',
    url && `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:site_name" content="${esc(site.name)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${esc(full)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    url && `<meta property="og:url" content="${esc(url)}">`,
    share && base && `<meta property="og:image" content="${esc(`${base}/${share}`)}">`,
    `<meta name="twitter:card" content="${share && base ? 'summary_large_image' : 'summary'}">`,
  ].filter(Boolean).join('\n');
  const home = root || './';
  return `<!doctype html>
<html lang="${esc(site.lang || 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
${meta}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='12' fill='%23808080'/%3E%3C/svg%3E">
<link rel="stylesheet" href="${root}assets/style.css">${existsSync(at('theme', 'custom.css')) ? `\n<link rel="stylesheet" href="${root}assets/custom.css">` : ''}
${overrides ? `<style>${overrides}</style>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
<a class="mark" href="${home}">${esc(site.name)}</a>
<nav aria-label="Primary">
<a href="${home}#work">Work</a>
${about ? `<a href="${root}about/"${path === 'about/' ? ' aria-current="page"' : ''}>About</a>` : ''}
${site.email ? `<span class="contact"><a class="mail" href="mailto:${esc(site.email)}" aria-label="Email ${esc(site.email)}"><span class="mw" aria-hidden="true"><span>Email</span><span>${esc(site.email)}</span></span></a><span class="copied" role="status"></span></span>` : ''}
</nav>
</header>
<main id="main">
${body}
</main>
<footer>
<span>&copy; ${new Date().getFullYear()} ${esc(site.name)}</span>
<span>${(site.links || []).map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join(' ')}</span>
</footer>
${site.email ? `<script type="module" src="${root}assets/email.js"></script>` : ''}
${script ? `<script type="module" src="${root}assets/${script}"></script>` : ''}
</body>
</html>
`;
}

// Images referenced by a public markdown file are copied next to its page.
function publicBody(mdPath, srcDir, outDir) {
  return markdown(readFileSync(mdPath, 'utf8'), (u) => {
    if (isLocalRef(u)) copy(inside(srcDir, u), join(outDir, u));
    return u;
  });
}

for (const f of walk(at('theme')).filter((f) => !/^(options|package\.json)/.test(relative(at('theme'), f)))) copy(f, join('assets', relative(at('theme'), f)));

const coverPath = (p) => {
  if (p.protected || !p.cover) return null;
  copy(inside(at('content', 'pieces', p.slug), p.cover), join(p.slug, p.cover));
  return `${p.slug}/${p.cover}`;
};
const covers = new Map(pieces.map((p) => [p.slug, coverPath(p)]));
const raster = (path) => (path && /\.(png|jpe?g|webp)$/i.test(extname(path)) ? path : null);

/* Landing page */
const cards = pieces.map((p) => {
  const cover = covers.get(p.slug);
  return `<li class="card${p.protected ? ' is-locked' : ''}">
<div class="plate">${cover ? `<img src="${esc(cover)}" alt="">` : p.protected ? lockIcon : ''}</div>
<h3><a href="${p.slug}/">${p.protected ? lockIcon : ''}${esc(p.title)}${p.protected ? '<span class="sr-only"> (password protected)</span>' : ''}</a></h3>
${p.protected ? '' : `<p class="meta">${[p.role, p.year].filter(Boolean).map(esc).join(' · ')}</p>
<p>${esc(p.summary)}</p>`}
</li>`;
}).join('\n');

write('index.html', page({
  path: '', root: '', description: site.description || site.intro,
  share: raster(site.share),
  body: `<section class="hero">
<h1>${esc(site.headline || site.name)}</h1>
<p class="lede">${esc(site.intro)}</p>
</section>
<section id="work" aria-labelledby="work-h">
<h2 id="work-h" class="label">Selected work</h2>
<ul class="grid">
${cards}
</ul>
</section>`,
}));
if (raster(site.share)) copy(inside(at('content'), site.share), site.share);

/* Pieces */
for (const [i, p] of pieces.entries()) {
  const next = pieces[(i + 1) % pieces.length];
  const onward = `<nav class="onward" aria-label="More work"><a href="../#work">All work</a>${next !== p ? `<a href="../${next.slug}/">Next: ${esc(next.title)}</a>` : ''}</nav>`;
  if (p.protected) {
    const locked = at('content', 'locked', `${p.slug}.json`);
    if (!existsSync(locked)) throw new Error(`"${p.slug}" is protected but not locked yet. Run: node scripts/lock.mjs`);
    const box = JSON.stringify(readJSON(locked)).replace(/</g, '\\u003c');
    write(`${p.slug}/index.html`, page({
      path: `${p.slug}/`, root: '../', title: p.title, noindex: true, script: 'unlock.js',
      description: 'This case study is password protected.',
      body: `<article class="piece">
<h1>${esc(p.title)}</h1>
<form id="gate" class="gate">
<p>${lockIcon} This case study is private. Enter the password you were given.</p>
<label for="pw">Password</label>
<div class="row"><input id="pw" type="password" required autocomplete="current-password"><button type="submit">Unlock</button></div>
<p class="hint">This device will remember it for 30 days.</p>
<p id="gate-msg" role="status"></p>
<noscript><p>Unlocking needs JavaScript.</p></noscript>
</form>
<div id="unlocked" class="prose" tabindex="-1" hidden></div>
<script type="application/json" id="box">${box}</script>
${onward}
</article>`,
    }));
    continue;
  }
  const dir = at('content', 'pieces', p.slug);
  const cover = covers.get(p.slug);
  const facts = [['Role', p.role], ['Year', p.year], ['Team', p.team]].filter(([, v]) => v);
  write(`${p.slug}/index.html`, page({
    path: `${p.slug}/`, root: '../', title: p.title, description: p.summary || p.title,
    share: raster(cover),
    body: `<article class="piece">
<h1>${esc(p.title)}</h1>
<p class="lede">${esc(p.summary)}</p>
<dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
${cover ? `<img class="cover" src="${esc(p.cover)}" alt="">` : ''}
<div class="prose">
${publicBody(join(dir, 'index.md'), dir, p.slug)}
</div>
${onward}
</article>`,
  }));
}

if (about) {
  write('about/index.html', page({
    path: 'about/', root: '../', title: 'About', description: `About ${site.name}. ${site.intro}`,
    body: `<article class="piece"><h1>About</h1><div class="prose">
${publicBody(at('content', 'about.md'), at('content'), 'about')}
</div></article>`,
  }));
}

/* 404 is served from any depth, so it uses absolute paths */
write('404.html', page({ path: null, root: '/', title: 'Page not found', noindex: true, description: 'Page not found.', body: '<section class="hero"><h1>Page not found</h1><p class="lede"><a href="/">Back to the work</a></p></section>' }));

/* Search and AI files: public pages only */
const listed = pieces.filter((p) => !p.protected);
const link = (path) => (base ? `${base}/${path}` : `/${path}`);
write('llms.txt', [
  `# ${site.name}`, '', `> ${site.description || site.intro}`, '',
  ...(about ? ['## About', `- [About ${site.name}](${link('about/')}): Background and how to get in touch.`, ''] : []),
  '## Work', ...listed.map((p) => `- [${p.title}](${link(`${p.slug}/`)}): ${p.summary}`), '',
].join('\n'));
const urls = ['', ...(about ? ['about/'] : []), ...listed.map((p) => `${p.slug}/`)];
if (base) write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(`${base}/${u}`)}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n${base ? `\nSitemap: ${base}/sitemap.xml\n` : ''}`);

saveList();
console.log(`Built: ${listed.length} public, ${pieces.length - listed.length} protected${about ? ', about page' : ''}.`);
if (!base) console.log('No "url" set in site.json, so no sitemap.');
