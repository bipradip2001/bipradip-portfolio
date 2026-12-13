// Runs after `astro build`. Hashes every inline <script> in the built pages and writes dist/_headers with a
// Content-Security-Policy that allows only the site's own scripts and those exact inline ones. Netlify reads
// dist/_headers on deploy, alongside the headers in netlify.toml.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const html = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? html(p) : p.endsWith('.html') ? [p] : []; });

const hashes = new Set();
for (const file of html(dist)) {
  for (const m of readFileSync(file, 'utf8').matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
    hashes.add(`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  }
}

const csp = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].sort().join(' ')}`,
  "style-src 'self' 'unsafe-inline'", // layout values live in style="" attributes; no visitor content reaches CSS
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ');

writeFileSync(join(dist, '_headers'), `/*\n  Content-Security-Policy: ${csp}\n`);
console.log(`csp: ${hashes.size} inline script hash(es) -> dist/_headers`);
