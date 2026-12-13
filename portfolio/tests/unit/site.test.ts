import { describe, it, expect } from 'vitest';
import * as site from '../../src/data/site';

describe('site content', () => {
  it('stats match resume', () => {
    expect(site.stats.map((s) => [s.value, s.suffix])).toEqual([
      [375, '%'], [150, '+'], [500, '+'], [40, '+'],
    ]);
    expect(JSON.stringify(site)).not.toMatch(/ROAS|11\.6/);
  });

  it('roles match resume', () => {
    expect(site.roles.map((r) => [r.title, r.company, r.dates])).toEqual([
      ['Brand Marketing & Content Lead', 'Sukha Dukha Media', 'Sept 2024 – Present'],
      ['Operations Intern', 'NoBroker', 'Jan 2024 – Jul 2024'],
      ['Founder Office Associate', 'Haura', 'Oct 2022 – Jan 2023'],
    ]);
  });

  it('projects order and slugs; only ksfic has results', () => {
    expect(site.projects.map((p) => p.slug)).toEqual(['ksfic', 'ramaiah', 'firstclub', 'hunkal-stays']);
    expect(site.projects.filter((p) => p.results).map((p) => p.slug)).toEqual(['ksfic']);
    expect(site.projects[0].results).toEqual([
      { value: '30–40%', label: 'more digital reach' },
      { value: '10–15K', label: 'website visitors a month, on the site I built' },
    ]);
    for (const p of site.projects) expect(p.credit).toBe('at Sukha Dukha Media');
  });

  it('ksfic line is exact', () => {
    expect(site.projects[0].line).toBe('KSFIC, a Karnataka state government body. Meta + Google Ads.');
  });

  it('no typos', () => {
    expect(JSON.stringify(site)).not.toMatch(/Premire|BIpradip/);
    expect(site.tools.map((t) => t.name)).toContain('Premiere Pro');
  });

  it('budgets are the four options', () => {
    expect(site.budgets).toEqual(['<₹10,000', '₹10,000 – ₹30,000', '₹30,000 – ₹80,000', '₹80,000 – ₹1,00,000']);
  });

  it('profile contact details', () => {
    expect(site.profile.email).toBe('bipradipm2001@gmail.com');
    expect(site.profile.linkedin).toBe('https://www.linkedin.com/in/bipradip-mandal/');
    expect(site.profile.name).toBe('Bipradip Mandal');
  });
});

import media from '../../src/data/media.json';
describe('media keys', () => {
  it('every media key referenced in site.ts exists in media.json', () => {
    const keys = new Set(Object.keys(media));
    const refs = [
      site.profile.portrait,
      ...site.photos, ...site.posters,
      ...site.reels.map((r) => r.loop),
      ...site.projects.flatMap((p) => [p.cover, p.loop, ...p.gallery, ...p.videos.map((v) => v.loop)]),
    ].filter(Boolean) as string[];
    expect(refs.filter((r) => !keys.has(r))).toEqual([]);
  });
  it('gallery sizes', () => {
    expect(site.photos).toHaveLength(14);
    expect(site.posters).toHaveLength(8);
  });
});

import * as siteAll from '../../src/data/site';
describe('copy rules', () => {
  it('no em dash in site data', () => {
    expect(JSON.stringify(siteAll)).not.toContain('—');
  });
});

import { existsSync } from 'node:fs';
describe('tools', () => {
  it('20 tools, each in a known group', () => {
    expect(siteAll.tools).toHaveLength(20);
    expect(siteAll.toolGroups).toEqual(['Design', 'Video & audio', 'AI', 'Marketing', 'Team']);
    for (const t of siteAll.tools) expect(siteAll.toolGroups, t.name).toContain(t.group);
    const by = (g: string) => siteAll.tools.filter((t) => t.group === g).map((t) => t.name);
    expect(by('Design')).toEqual(['Photoshop', 'Illustrator', 'InDesign', 'Figma', 'Canva', 'Lightroom']);
    expect(by('Video & audio')).toEqual(['Premiere Pro', 'Audition', 'Frame.io']);
    expect(by('AI')).toEqual(['Firefly', 'Midjourney', 'Higgsfield', 'Claude Code']);
    expect(by('Marketing')).toEqual(['HubSpot', 'Sprout Social', 'Brandwatch', 'Semrush', 'Mailchimp']);
    expect(by('Team')).toEqual(['Miro', 'Slack']);
    expect(siteAll.tools.find((t) => t.name === 'Canva')!.use).toBe('Quick social creatives');
    expect(siteAll.tools.find((t) => t.name === 'Brandwatch')!.use).toBe('Social listening, consumer insights and brand monitoring');
  });
  it('every tool has a logo file', () => {
    for (const t of siteAll.tools) {
      expect(t.logo).toMatch(/^\/logos\/[a-z-]+\.svg$/);
      expect(existsSync('public' + t.logo), t.logo).toBe(true);
    }
  });
});

import mediaJson from '../../src/data/media.json';
import sharp from 'sharp';
describe('round 2 media', () => {
  const m = mediaJson as Record<string, { w: number; h: number; poster?: string }>;
  it('14 photos', () => expect(site.photos).toHaveLength(14));
  it('18 vertical reels, all 9:16', () => {
    expect(site.reels).toHaveLength(18);
    for (const r of site.reels) expect(m[r.loop].h, r.loop).toBeGreaterThan(m[r.loop].w);
  });
  it('long-form clips are 16:9', () => {
    expect(site.longform.length).toBeGreaterThanOrEqual(3);
    // one cut per film: no source shows up twice
    const base = site.longform.map((r) => r.loop.replace(/-\d+$/, ''));
    expect(new Set(base).size).toBe(base.length);
    for (const r of site.longform) expect(Math.abs(m[r.loop].w / m[r.loop].h - 16 / 9), r.loop).toBeLessThan(0.02);
  });
  it('Typography preview is not blank', async () => {
    const { channels } = await sharp('public' + m['reel/typography'].poster).stats();
    // a near-blank frame is almost flat: little variation between pixels
    expect(channels[0].stdev).toBeGreaterThan(20);
  });
});

describe('round 4 content', () => {
  it('long-form keeps three clips and no 3D motion graphics', () => {
    expect(site.longform).toHaveLength(3);
    expect(site.longform.map((r) => r.title).join(' ')).not.toMatch(/3D/i);
  });
  it('the board shows eight posters, KSFIC uses its posters', () => {
    expect(site.posters).toHaveLength(8);
    const k = site.projects.find((p) => p.slug === 'ksfic')!;
    expect(k.cover).toBe('ksfic/p01-family-meals');
    expect([k.cover, ...k.gallery].every((g) => /^ksfic\/p0\d-/.test(g))).toBe(true);
    expect(k.tags).not.toContain('Product Photography');
  });
});
