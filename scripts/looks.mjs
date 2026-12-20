// Shows each theme/options/<name>.css on the landing page and a case study, side by side. Usage: node scripts/looks.mjs, with the preview running.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename } from 'node:path';
import { at, walk, loadSite, esc } from './lib.mjs';

const options = walk(at('theme', 'options')).filter((f) => f.endsWith('.css'));
if (!options.length) { console.log('Put two or three .css files in theme/options/ first.'); process.exit(0); }
execFileSync(process.execPath, [at('scripts', 'build.mjs')], { stdio: 'inherit' });
mkdirSync(at('_looks'), { recursive: true });
const piece = loadSite().pieces.find((p) => !p.draft && !p.protected)?.slug;
const pages = [{ suffix: '', from: 'index.html', base: '../', label: 'Home' }];
if (piece) pages.push({ suffix: '-piece', from: `${piece}/index.html`, base: `../${piece}/`, label: 'Case study' });

const columns = options.map((file) => {
  const name = basename(file, '.css');
  copyFileSync(file, at('_looks', `${name}.css`));
  const links = pages.map(({ suffix, from, base, label }) => {
    const html = readFileSync(at(from), 'utf8')
      .replace(/<link rel="stylesheet" href="(\.\.\/)?assets\/custom\.css">/, '')
      .replace('<head>', `<head>\n<base href="${base}">`)
      .replace('</head>', `<link rel="stylesheet" href="/_looks/${name}.css">\n</head>`);
    writeFileSync(at('_looks', `${name}${suffix}.html`), html);
    return `<a href="${esc(name + suffix)}.html" target="_blank">${label}</a>`;
  });
  return `<section><h2>${esc(name)}</h2><p>${links.join(' · ')}</p><iframe src="${esc(name)}.html" title="Option ${esc(name)}"></iframe></section>`;
});

writeFileSync(at('_looks', 'index.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Compare looks</title>
<style>body{margin:0;padding:16px;font:15px system-ui;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}h2{margin:0;text-transform:uppercase}iframe{width:100%;height:80vh;border:1px solid #8886}</style></head>
<body>
${columns.join('\n')}
</body></html>
`);
console.log(`Compare: http://localhost:${process.env.PORT || 8130}/_looks/`);
