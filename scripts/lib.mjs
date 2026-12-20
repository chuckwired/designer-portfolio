// Shared helpers: config, markdown, encryption. No dependencies.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, extname, sep } from 'node:path';
import { webcrypto } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { markdown, isLocalRef } from '../theme/markdown.js';

export { markdown, isLocalRef, esc, renderBundle } from '../theme/markdown.js';

export const ROOT = process.env.PORTFOLIO_ROOT || fileURLToPath(new URL('..', import.meta.url));
export const at = (...p) => join(ROOT, ...p);
export const readJSON = (path, fallback) => {
  if (!existsSync(path)) {
    if (fallback !== undefined) return fallback;
    throw new Error(`Missing file: ${path}`);
  }
  try { return JSON.parse(readFileSync(path, 'utf8')); }
  catch (e) { throw new Error(`${path} is not valid JSON: ${e.message}`); }
};
// the list of files the last build wrote; only these are ever removed, previewed or zipped
export const builtFiles = () => readJSON(at('.built.json'), []);
export const loadSite = () => readJSON(at('site.json'));
export const loadPasswords = () => readJSON(at('private', 'passwords.json'), {});

export const MIN_PASSWORD = 14;
export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// pages are built into the top level, so a piece cannot share a name with a source folder
const RESERVED = ['about', 'assets', '404', 'content', 'scripts', 'theme', 'private', 'dist', 'node-modules', 'imports', 'reviews'];
export const slugProblem = (slug) =>
  !SLUG.test(slug || '') ? 'use lowercase letters, numbers and hyphens'
    : RESERVED.includes(slug) ? 'that name is reserved' : null;

export const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.pdf': 'application/pdf' };

// A path inside `dir`, or an error: content must not reach outside its own folder.
export function inside(dir, ref) {
  const full = resolve(dir, ref);
  if (!full.startsWith(resolve(dir) + sep)) throw new Error(`"${ref}" points outside ${dir}`);
  return full;
}

export function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((n) => !n.startsWith('.')).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/* ---------- Encryption: PBKDF2-SHA256 + AES-256-GCM, same WebCrypto the browser uses ---------- */
const ITERATIONS = 600000;
const { subtle } = webcrypto;
const b64 = (buf) => Buffer.from(buf).toString('base64');

async function deriveKey(password, salt, iterations) {
  const base = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function encrypt(text, password) {
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt, ITERATIONS);
  const data = await subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text));
  return { v: 1, iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(data) };
}

export async function decrypt(box, password) {
  const key = await deriveKey(password, Buffer.from(box.salt, 'base64'), box.iterations);
  const plain = await subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(box.iv, 'base64') }, key, Buffer.from(box.data, 'base64'));
  return new TextDecoder().decode(plain);
}

// The plaintext of a protected piece: its markdown plus every image it uses, so nothing is left readable.
export function bundlePrivate(slug) {
  const dir = at('private', slug);
  const md = readFileSync(join(dir, 'index.md'), 'utf8');
  const files = {};
  markdown(md, (u) => {
    if (isLocalRef(u)) files[u] = readFileSync(inside(dir, u)).toString('base64');
    return u;
  });
  return JSON.stringify({ md, files });
}
