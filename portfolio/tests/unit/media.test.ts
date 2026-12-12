import { describe, it, expect, beforeAll } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync, statSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const root = join(__dirname, '../..');
let src: string, out: string, manifest: Record<string, any>;

const probe = (f: string) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]).toString());

beforeAll(() => {
  const dir = mkdtempSync(join(tmpdir(), 'media-'));
  src = join(dir, 'src'); out = join(dir, 'out');
  mkdirSync(join(src, 'photo'), { recursive: true });
  mkdirSync(join(src, 'reel'), { recursive: true });
  copyFileSync(join(root, 'tests/fixtures/sample.jpg'), join(src, 'photo/DSC 0001.jpg'));
  copyFileSync(join(root, 'tests/fixtures/sample.mp4'), join(src, 'reel/Sample Clip.mp4'));
  // Clip whose loop starts on black (fade-in): poster must not be the black first frame
  execFileSync('ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=black:s=640x360:d=3.5', '-f', 'lavfi', '-i', 'testsrc2=s=640x360:d=4.5',
    '-filter_complex', '[0][1]concat=n=2:v=1', '-pix_fmt', 'yuv420p', join(src, 'reel/fade-in.mp4')]);
  const man = join(dir, 'media.json');
  execFileSync('node', [join(root, 'scripts/process-media.mjs'), '--src', src, '--out', out, '--manifest', man, '--public-prefix', '/media']);
  manifest = JSON.parse(readFileSync(man, 'utf8'));
}, 120000);

describe('process-media', () => {
  it('writes slugged keys for both files', () => {
    expect(Object.keys(manifest).sort()).toEqual(['photo/dsc-0001', 'reel/fade-in', 'reel/sample-clip']);
  });

  it('images are ≤2000px and webp ≤400KB, with avif too', async () => {
    const m = manifest['photo/dsc-0001'];
    expect(m.type).toBe('image');
    const webp = join(out, m.webp.replace('/media/', ''));
    const meta = await sharp(webp).metadata();
    expect(Math.max(meta.width!, meta.height!)).toBeLessThanOrEqual(2000);
    expect(statSync(webp).size).toBeLessThanOrEqual(400 * 1024);
    expect(existsSync(join(out, m.avif.replace('/media/', '')))).toBe(true);
    expect(m.w).toBe(meta.width);
  });

  it('video loops are ≤8s, silent, 720p, ≤3MB, with poster', () => {
    const m = manifest['reel/sample-clip'];
    expect(m.type).toBe('video');
    const mp4 = join(out, m.mp4.replace('/media/', ''));
    const p = probe(mp4);
    expect(Number(p.format.duration)).toBeLessThanOrEqual(8);
    expect(p.streams.some((s: any) => s.codec_type === 'audio')).toBe(false);
    expect(p.streams.find((s: any) => s.codec_type === 'video').height).toBe(720);
    expect(statSync(mp4).size).toBeLessThanOrEqual(3 * 1024 * 1024);
    expect(existsSync(join(out, m.webm.replace('/media/', '')))).toBe(true);
    expect(existsSync(join(out, m.poster.replace('/media/', '')))).toBe(true);
  });

  it('video poster skips a black opening', async () => {
    const m = manifest['reel/fade-in'];
    const st = await sharp(join(out, m.poster.replace('/media/', ''))).stats();
    const mean = st.channels.slice(0, 3).reduce((a, c) => a + c.mean, 0) / 3;
    expect(mean).toBeGreaterThan(30);
  });
});
