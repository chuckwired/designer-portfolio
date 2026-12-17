// Local preview. Rebuilds on each page load and serves only built files, never private/.
// Usage: node scripts/serve.mjs
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, extname, normalize, relative } from 'node:path';
import { at, MIME, builtFiles } from './lib.mjs';

const port = Number(process.env.PORT) || 8130;
const build = () => execFileSync(process.execPath, [at('scripts', 'build.mjs')], { stdio: 'inherit' });
build();

createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (req.headers.accept?.includes('text/html') && !path.includes('_looks')) { try { build(); } catch { /* error is printed; serve the last build */ } }
  let file = join(at(), path);
  const allowed = (f) => path.startsWith('/_looks/') || builtFiles().includes(relative(at(), f).split('\\').join('/'));
  try {
    if ((await stat(file)).isDirectory()) {
      if (!path.endsWith('/')) { res.writeHead(301, { Location: `${path}/` }); return res.end(); }
      file = join(file, 'index.html');
    }
    if (!allowed(file)) throw new Error('not part of the site');
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': MIME['.html'] });
    res.end(await readFile(at('404.html')).catch(() => 'Not found'));
  }
}).listen(port, '127.0.0.1', () => console.log(`Preview: http://localhost:${port}`));
