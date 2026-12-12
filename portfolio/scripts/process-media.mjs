#!/usr/bin/env node
// Converts originals in assets-src/<folder>/* into web-ready media + a manifest.
// Images → AVIF + WebP at 2000px and 900px long edge. Videos → 6s muted loops (mp4 + webm) + poster.
// Usage: node scripts/process-media.mjs [--src assets-src] [--out public/media] [--manifest src/data/media.json]
import { readdirSync, statSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, extname, basename, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith('--') ? [...acc, [a.slice(2), arr[i + 1]]] : acc), []),
);
const SRC = args.src ?? 'assets-src';
const OUT = args.out ?? 'public/media';
const MANIFEST = args.manifest ?? 'src/data/media.json';
const PREFIX = args['public-prefix'] ?? '/media';
const LOOP_SECONDS = 6;
const MAX_VIDEO_BYTES = 3 * 1024 * 1024;

const IMG = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff', '.heic']);
const VID = new Set(['.mp4', '.mov', '.m4v', '.webm', '.mkv']);

export const slug = (s) =>
  s.toLowerCase().replace(/\.[^.]+$/, '').replace(/^(copy of )+/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const clips = existsSync(join(SRC, 'clips.json')) ? JSON.parse(readFileSync(join(SRC, 'clips.json'), 'utf8')) : {};
const fresh = (out, src) => existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs;
const probe = (f) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]).toString());
const ff = (a) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...a], { stdio: ['ignore', 'ignore', 'inherit'] });

async function image(file, folder, key) {
  const dir = join(OUT, folder); mkdirSync(dir, { recursive: true });
  const name = key.split('/')[1];
  const outs = { webp: join(dir, `${name}.webp`), avif: join(dir, `${name}.avif`), webpSm: join(dir, `${name}-sm.webp`), avifSm: join(dir, `${name}-sm.avif`) };
  if (!fresh(outs.avif, file)) {
    const base = sharp(file, { failOn: 'none' }).rotate();
    const big = base.clone().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true });
    const sm = base.clone().resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true });
    await big.clone().webp({ quality: 72 }).toFile(outs.webp);
    await big.clone().avif({ quality: 50 }).toFile(outs.avif);
    await sm.clone().webp({ quality: 70 }).toFile(outs.webpSm);
    await sm.clone().avif({ quality: 48 }).toFile(outs.avifSm);
  }
  const m = await sharp(outs.webp).metadata();
  const pub = (p) => `${PREFIX}/${folder}/${basename(p)}`;
  return { type: 'image', webp: pub(outs.webp), avif: pub(outs.avif), webpSm: pub(outs.webpSm), avifSm: pub(outs.avifSm), w: m.width, h: m.height };
}

function video(file, folder, key) {
  const dir = join(OUT, folder); mkdirSync(dir, { recursive: true });
  const name = key.split('/')[1];
  const mp4 = join(dir, `${name}.mp4`), webm = join(dir, `${name}.webm`), poster = join(dir, `${name}.webp`);
  const info = probe(file);
  const v = info.streams.find((s) => s.codec_type === 'video');
  const dur = Number(info.format.duration) || LOOP_SECONDS;
  const start = Math.max(0, Math.min(clips[basename(file)] ?? 2, dur - LOOP_SECONDS));
  const len = Math.min(LOOP_SECONDS, dur);
  const portrait = (v.height ?? 0) > (v.width ?? 0);
  const scale = portrait ? 'scale=720:-2' : 'scale=-2:720';
  if (!fresh(mp4, file)) {
    for (const crf of [28, 32, 36, 40]) {
      ff(['-ss', String(start), '-i', file, '-t', String(len), '-an', '-vf', `${scale},fps=30`, '-c:v', 'libx264', '-crf', String(crf), '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
      if (statSync(mp4).size <= MAX_VIDEO_BYTES) break;
    }
    ff(['-i', mp4, '-an', '-c:v', 'libvpx-vp9', '-crf', '40', '-b:v', '0', '-deadline', 'good', '-cpu-used', '4', webm]);
    const tmp = join(dir, `${name}.poster.jpg`);
    // Representative frame (skips black fades) rather than the first frame
    try {
      ff(['-i', mp4, '-vf', 'signalstats,metadata=mode=select:key=lavfi.signalstats.YAVG:value=40:function=greater,thumbnail=30', '-frames:v', '1', '-q:v', '3', tmp]);
    } catch { /* every frame is dark */ }
    if (!existsSync(tmp)) ff(['-i', mp4, '-frames:v', '1', '-q:v', '3', tmp]);
    execFileSync('node', ['-e', `require('sharp')(${JSON.stringify(tmp)}).webp({quality:70}).toFile(${JSON.stringify(poster)}).then(()=>require('fs').unlinkSync(${JSON.stringify(tmp)}))`]);
  }
  const o = probe(mp4).streams.find((s) => s.codec_type === 'video');
  const pub = (p) => `${PREFIX}/${folder}/${basename(p)}`;
  return { type: 'video', mp4: pub(mp4), webm: pub(webm), poster: pub(poster), w: o.width, h: o.height };
}

const manifest = {};
for (const folder of readdirSync(SRC).filter((f) => statSync(join(SRC, f)).isDirectory()).sort()) {
  for (const f of readdirSync(join(SRC, folder)).sort()) {
    const file = join(SRC, folder, f);
    const ext = extname(f).toLowerCase();
    const key = `${folder}/${slug(f)}`;
    if (IMG.has(ext)) manifest[key] = await image(file, folder, key);
    else if (VID.has(ext)) manifest[key] = video(file, folder, key);
    else continue;
    process.stdout.write(`✓ ${key}\n`);
  }
}
mkdirSync(dirname(MANIFEST), { recursive: true });
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`${Object.keys(manifest).length} items → ${MANIFEST}`);
