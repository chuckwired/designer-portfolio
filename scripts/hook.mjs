// Before each commit: rebuild, check, and add the built pages so the published site matches the source.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { at, ROOT, builtFiles } from './lib.mjs';

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
const before = builtFiles();
try { execFileSync(process.execPath, [at('scripts', 'check.mjs')], { stdio: 'inherit' }); }
catch { process.exit(1); }
const paths = [...new Set([...before, ...builtFiles(), '.built.json'])].filter((f) => existsSync(at(f)) || git('ls-files', '--', f));
git('add', '-A', '--', ...paths);
