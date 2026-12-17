// Shows each theme/options/<name>.css on the landing page so you can compare. Usage: npm run looks, with preview running.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename } from 'node:path';
import { at, walk } from './lib.mjs';

const options = walk(at('theme', 'options')).filter((f) => f.endsWith('.css'));
if (!options.length) { console.log('Put two or three .css files in theme/options/ first.'); process.exit(0); }
execFileSync(process.execPath, [at('scripts', 'build.mjs')], { stdio: 'inherit' });
mkdirSync(at('dist', '_looks'), { recursive: true });
const home = readFileSync(at('dist', 'index.html'), 'utf8').replace(/<link rel="stylesheet" href="assets\/custom.css">/, '');
for (const file of options) {
  const name = basename(file, '.css');
  copyFileSync(file, at('dist', '_looks', `${name}.css`));
  writeFileSync(at('dist', '_looks', `${name}.html`), home.replace('<head>', '<head>\n<base href="../">').replace('</head>', `<link rel="stylesheet" href="_looks/${name}.css">\n</head>`));
  console.log(`http://localhost:${process.env.PORT || 8130}/_looks/${name}.html`);
}
