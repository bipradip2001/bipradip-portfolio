import { test, expect } from '@playwright/test';
import { reels, longform } from '../../src/data/site';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('seenLoader', '1'));
});

test('gallery counts', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#photography .photo')).toHaveCount(14);
  await expect(page.locator('#design .print')).toHaveCount(8);
  await expect(page.locator('#motion .reels__grid .reel')).toHaveCount(reels.length);
  expect(reels.length).toBe(18);
});

test('every content image has non-empty alt', async ({ page }) => {
  await page.goto('/');
  // tool logos are decorative (the tool name sits right next to them) and must keep alt=""
  const bad = await page.locator('img:not(.tool__logo)').evaluateAll((imgs) => imgs.filter((i) => !(i.getAttribute('alt') ?? '').trim()).length);
  expect(bad).toBe(0);
});

test('desktop: hovering a reel plays it', async ({ page }) => {
  await page.goto('/');
  const reel = page.locator('#motion .reel').first();
  await reel.scrollIntoViewIfNeeded();
  await reel.hover();
  await expect.poll(() => reel.locator('video').evaluate((v: HTMLVideoElement) => v.paused), { timeout: 5000 }).toBe(false);
});

test('poster board: eight bigger pinned prints, no black frames', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('#design .print')).toHaveCount(8);
  await expect(page.locator('#design .cpin')).toHaveCount(8);
  const w = await page.locator('#design .print').first().evaluate((e) => e.getBoundingClientRect().width);
  expect(w).toBeGreaterThan(200);
  await expect(page.locator('#design h2')).toHaveText('Posters that stop the scroll.');
  await expect(page.locator('#design h2')).toBeVisible();
  const borders = await page.locator('#design .print').evaluateAll((els) => els.map((e) => getComputedStyle(e).borderTopWidth));
  expect(new Set(borders)).toEqual(new Set(['0px']));
});

test('poster board: strings are threaded one by one, each ending on its poster pin', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const strings = page.locator('#design .board__strings path');
  await expect(strings).toHaveCount(8);
  const off = () => strings.evaluateAll((ps) => ps.map((p) => parseFloat(getComputedStyle(p).strokeDashoffset)));
  expect(Math.min(...(await off()))).toBeGreaterThan(0.9);
  await page.locator('#design .board').scrollIntoViewIfNeeded();
  // part way through, some strings are done and later ones not yet started: one hand, one string at a time
  await expect.poll(async () => { const o = await off(); return o[0] < 0.05 && o[7] > 0.9; }, { timeout: 8000 }).toBe(true);
  await expect.poll(async () => Math.max(...(await off())), { timeout: 15000 }).toBeLessThan(0.05);
  const ends = await page.evaluate(() => {
    const b = document.querySelector('.board')!.getBoundingClientRect();
    const svg = document.querySelector<SVGSVGElement>('.board__strings')!;
    const s = b.width / svg.viewBox.baseVal.width;
    return [...document.querySelectorAll('.board .print')].map((pr, i) => {
      const pin = (pr.querySelector('.pin--string') ?? pr.querySelector('.pin--hold'))!.getBoundingClientRect();
      const p = svg.querySelectorAll('path')[i];
      const e = p.getPointAtLength(p.getTotalLength());
      return Math.hypot(e.x * s + b.left - (pin.left + pin.width / 2), e.y * s + b.top - (pin.top + pin.height / 2));
    });
  });
  for (const d of ends) expect(d).toBeLessThan(3);
});

test('poster board: no string runs across a poster', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('#design .board').scrollIntoViewIfNeeded();
  // once every poster has landed and every string is threaded
  const strings = page.locator('#design .board__strings path');
  await expect.poll(async () => Math.max(...(await strings.evaluateAll((ps) => ps.map((p) => parseFloat(getComputedStyle(p).strokeDashoffset))))), { timeout: 15000 }).toBeLessThan(0.05);
  // walk each string and ask what lies under it
  const hits = await page.evaluate(() => {
    const b = document.querySelector('.board')!.getBoundingClientRect();
    const svg = document.querySelector<SVGSVGElement>('.board__strings')!;
    const s = b.width / svg.viewBox.baseVal.width;
    const prints = [...document.querySelectorAll('.board .print')];
    const out: string[] = [];
    svg.querySelectorAll('path').forEach((p, i) => {
      const L = p.getTotalLength();
      const end = p.getPointAtLength(L);
      for (let d = 12; d < L; d += 6) {
        const pt = p.getPointAtLength(d);
        // the pin sits just inside the poster's white border, so the string may touch the poster right at its pin
        if (Math.hypot(pt.x - end.x, pt.y - end.y) * s < 30) continue;
        const under = document.elementsFromPoint(pt.x * s + b.left, pt.y * s + b.top).find((e) => e.closest('.print'))?.closest('.print');
        if (under) out.push(`string ${i} crosses poster ${prints.indexOf(under)}`);
      }
    });
    return [...new Set(out)];
  });
  expect(hits).toEqual([]);
});

test('a pinned poster swings on hover and opens the lightbox', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const print = page.locator('#design .print').nth(3);
  await print.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1600);
  const before = await print.evaluate((e) => getComputedStyle(e).rotate);
  await print.hover();
  await expect.poll(() => print.evaluate((e) => getComputedStyle(e).rotate)).not.toBe(before);
  await print.click();
  await expect(page.locator('dialog.lightbox')).toHaveAttribute('open', '');
});

test.describe('poster board on phones', () => {
  test.use({ viewport: { width: 375, height: 812 } });
  test('prints sit in two pinned columns under the case card', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#design h2')).toBeVisible();
    await expect(page.locator('#design .board__strings')).toBeHidden();
    const lefts = await page.locator('#design .print').evaluateAll((els) => new Set(els.map((e) => (e as HTMLElement).offsetLeft)).size);
    expect(lefts).toBe(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test('lightbox: opens with focus inside, Esc closes and returns focus', async ({ page }) => {
  await page.goto('/');
  const reel = page.locator('#motion .reel').first();
  await reel.scrollIntoViewIfNeeded();
  await reel.click();
  const dialog = page.locator('dialog.lightbox');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('role', 'dialog');
  expect(await page.evaluate(() => !!document.activeElement?.closest('dialog.lightbox'))).toBe(true);
  await expect(dialog.locator('video')).toHaveAttribute('controls', '');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  expect(await page.evaluate(() => document.activeElement?.classList.contains('reel'))).toBe(true);
});

test('lightbox opens a photo too', async ({ page }) => {
  await page.goto('/');
  await page.locator('#photography .photo').first().click();
  await expect(page.locator('dialog.lightbox img')).toBeVisible();
  await page.locator('dialog.lightbox .lightbox__close').click();
  await expect(page.locator('dialog.lightbox')).toBeHidden();
});

test.describe('touch', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  test('reel in view plays without hover', async ({ page }) => {
    await page.goto('/');
    const reel = page.locator('#motion .reel').first();
    await reel.scrollIntoViewIfNeeded();
    await expect.poll(() => reel.locator('video').evaluate((v: HTMLVideoElement) => v.paused), { timeout: 5000 }).toBe(false);
  });
});

test('deep link /#photography lands on the photography section (below the pinned track)', async ({ page }) => {
  await page.goto('/#photography');
  await page.waitForTimeout(1500);
  const top = await page.locator('#photography').evaluate((e) => e.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThan(120);
});

test('each gallery links to its full Drive folder in a new tab', async ({ page }) => {
  await page.goto('/');
  const cases = [
    ['#photography', 'See all photography', '1Vn7iOUS0qGx56Tj5d-E2NckuEiayKhPt'],
    ['#design', 'See all designs', '1zRFndcL0xM6puv2oEGEdp07F5MgQ02wP'],
    ['#motion', 'See all videos', '1yPq8VGMBLlKbndnbKuj5DpslEOANFDcd'],
  ] as const;
  for (const [sec, label, id] of cases) {
    const a = page.locator(`${sec} a.drive-link`);
    await expect(a).toHaveCount(1);
    await expect(a).toContainText(label);
    await expect(a).toHaveAttribute('href', `https://drive.google.com/drive/folders/${id}`);
    await expect(a).toHaveAttribute('target', '_blank');
    await expect(a).toHaveAttribute('rel', /noopener/);
    await expect(page.locator(`${sec} .drive-link__note`)).toHaveText('Opens Google Drive');
  }
});

test.describe('drive link on phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  test('is full width and at least 44px tall', async ({ page }) => {
    await page.goto('/');
    const a = page.locator('#photography a.drive-link');
    await a.scrollIntoViewIfNeeded();
    const box = (await a.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThan(375 * 0.8);
  });
});

const columnGaps = (page: import('@playwright/test').Page) => page.evaluate(() => {
  // layout boxes (offset*), so reveal transforms and tilts don't skew the measurement
  const boxes = [...document.querySelectorAll<HTMLElement>('.photo')].map((e) => ({ left: e.offsetLeft, top: e.offsetTop, bottom: e.offsetTop + e.offsetHeight }));
  const cols = new Map<number, { left: number; top: number; bottom: number }[]>();
  boxes.forEach((b) => { const k = Math.round(b.left / 10) * 10; cols.set(k, [...(cols.get(k) ?? []), b]); });
  let worst = 0;
  cols.forEach((list) => { list.sort((a, b) => a.top - b.top); for (let i = 1; i < list.length; i++) worst = Math.max(worst, list[i].top - list[i - 1].bottom); });
  return { cols: cols.size, worst };
});

test.describe('photo masonry desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test('photos keep their own shape', async ({ page }) => {
    await page.goto('/');
    await page.locator('#photography').scrollIntoViewIfNeeded();
    const imgs = page.locator('.photo img');
    for (let i = 0; i < await imgs.count(); i++) {
      await imgs.nth(i).scrollIntoViewIfNeeded();
      await expect.poll(() => imgs.nth(i).evaluate((im: HTMLImageElement) => im.complete && im.naturalWidth > 0)).toBe(true);
      const r = await imgs.nth(i).evaluate((im: HTMLImageElement) => (im.offsetWidth / im.offsetHeight) / (im.naturalWidth / im.naturalHeight));
      expect(Math.abs(r - 1), `photo ${i}`).toBeLessThan(0.02);
    }
  });
  test('photo grid has no holes (3 columns)', async ({ page }) => {
    await page.goto('/');
    const g = await columnGaps(page);
    expect(g.cols).toBe(3);
    expect(g.worst).toBeLessThanOrEqual(24);
  });
  test('photo columns end level', async ({ page }) => {
    await page.goto('/');
    const spread = await page.evaluate(() => {
      const ends = new Map<number, number>();
      document.querySelectorAll<HTMLElement>('.photo').forEach((e) => {
        const k = Math.round(e.offsetLeft / 10) * 10;
        ends.set(k, Math.max(ends.get(k) ?? 0, e.offsetTop + e.offsetHeight));
      });
      const v = [...ends.values()];
      return Math.max(...v) - Math.min(...v);
    });
    expect(spread).toBeLessThanOrEqual(60);
  });
});

test.describe('photo masonry phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });
  test('photo grid has no holes (2 columns)', async ({ page }) => {
    await page.goto('/');
    const g = await columnGaps(page);
    expect(g.cols).toBe(2);
    expect(g.worst).toBeLessThanOrEqual(24);
  });
});

test('long-form row: wide clips that preview on hover', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const wide = page.locator('#motion .longform .reel');
  await expect(wide).toHaveCount(longform.length);
  const ratios = await wide.locator('.media').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width / e.getBoundingClientRect().height));
  for (const r of ratios) expect(Math.abs(r - 16 / 9)).toBeLessThan(16 / 9 * 0.02);
  await expect(page.locator('#motion .longform__title')).toHaveText('long-form, cut short');
  const first = wide.first();
  await first.scrollIntoViewIfNeeded();
  await first.hover();
  await expect.poll(() => first.locator('video').evaluate((v: HTMLVideoElement) => v.paused), { timeout: 5000 }).toBe(false);
});

// ---- round 5: real push pins on the posters only, phone mockup swapped out ----
test('poster board: one push pin per poster and none on the case card', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  for (const pr of await page.locator('#design .print').all()) await expect(pr.locator('.pin .pin__art')).toHaveCount(1);
  expect(await page.locator('#design .cpin').evaluateAll((els) => els.every((e) => getComputedStyle(e).visibility === 'hidden'))).toBe(true);
  const w = await page.locator('#design .pin__art').first().evaluate((e) => e.getBoundingClientRect().width);
  expect(w).toBeGreaterThan(30);
  await expect(page.locator('#design img[src*="firstclub"]')).toHaveCount(0);
});
