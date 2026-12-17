// Turns on the safety check that runs before every commit. Usage: node scripts/setup.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, chmodSync } from 'node:fs';
import { at, ROOT } from './lib.mjs';

if (!existsSync(at('.git'))) execFileSync('git', ['init', '-b', 'main'], { cwd: ROOT, stdio: 'inherit' });
chmodSync(at('scripts', 'hooks', 'pre-commit'), 0o755);
execFileSync('git', ['config', 'core.hooksPath', 'scripts/hooks'], { cwd: ROOT });
console.log('Ready: every commit now runs the checks.');
