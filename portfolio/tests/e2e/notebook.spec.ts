import { test, expect, type Page } from '@playwright/test';

const offsets = (page: Page, sel: string) =>
  page.evaluate((s) => [...document.querySelectorAll(s)].map((p) => getComputedStyle(p).strokeDashoffset), sel);

test('scribbles draw in when scrolled into view', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => offsets(page, '.hero .scribble path').then((o) => o[0]), { timeout: 2000 }).toBe('0px');
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await expect.poll(async () => (await offsets(page, '#proof .scribble path')).every((o) => o === '0px') && (await offsets(page, '#proof .scribble path')).length > 0, { timeout: 2500 }).toBe(true);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('scribbles are drawn immediately with reduced motion', async ({ page }) => {
    await page.goto('/');
    const o = await offsets(page, '.scribble path');
    expect(o.length).toBeGreaterThan(0);
    expect(o.every((v) => v === '0px')).toBe(true);
  });
});

test('scribbles survive back navigation', async ({ page }) => {
  await page.goto('/');
  await page.locator('#work a[href^="/work/"]').first().click();
  await expect(page).toHaveURL(/\/work\//);
  await page.goBack();
  await expect.poll(() => offsets(page, '.hero .scribble path').then((o) => o[0]), { timeout: 2500 }).toBe('0px');
});

test('decorations are hidden from assistive tech', async ({ page }) => {
  await page.goto('/');
  const bad = await page.evaluate(() => [...document.querySelectorAll('.scribble, .tape')].filter((e) => e.getAttribute('aria-hidden') !== 'true').length);
  expect(bad).toBe(0);
  expect(await page.locator('.scribble').count()).toBeGreaterThan(0);
});

test('no em dashes anywhere', async ({ page }) => {
  for (const url of ['/', '/work/ksfic/', '/work/hunkal-stays/', '/nope']) {
    await page.goto(url);
    const text = await page.evaluate(() => document.title + document.body.innerText + (document.querySelector('meta[name="description"]')?.getAttribute('content') ?? ''));
    expect(text, url).not.toContain('—');
  }
});

test.describe('360px phone', () => {
  test.use({ viewport: { width: 360, height: 780 } });
  test('no horizontal scroll on a 360px phone', async ({ page }) => {
    for (const url of ['/', '/work/ksfic/']) {
      await page.goto(url);
      await page.waitForTimeout(800);
      const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      expect(sw, url).toBeLessThanOrEqual(iw);
    }
  });
});

test('stats are annotated', async ({ page }) => {
  await page.goto('/');
  const n = await page.locator('#proof .scribble').count();
  expect(n).toBeGreaterThanOrEqual(1);
  expect(n).toBeLessThanOrEqual(2);
});

test('featured cards are taped', async ({ page }) => {
  await page.goto('/');
  const missing = await page.evaluate(() => [...document.querySelectorAll('#work .spread')].filter((c) => !c.querySelector('.tape')).length);
  expect(await page.locator('#work .spread').count()).toBeGreaterThan(0);
  expect(missing).toBe(0);
});

test('timeline uses handwriting for years', async ({ page }) => {
  await page.goto('/');
  const ff = await page.locator('#experience .role__dates').first().evaluate((e) => getComputedStyle(e).fontFamily);
  expect(ff).toContain('Caveat');
});

test('reels sit on the cutting mat', async ({ page }) => {
  await page.goto('/');
  const [bg, img] = await page.locator('#motion').evaluate((e) => { const cs = getComputedStyle(e); return [cs.backgroundColor, cs.backgroundImage]; });
  expect(bg).toBe('rgb(31, 59, 51)');
  expect(img).toContain('linear-gradient');
});

test('posters are pinned', async ({ page }) => {
  await page.goto('/');
  const missing = await page.evaluate(() => [...document.querySelectorAll('#design .poster')].filter((p) => !p.querySelector('.tape, .pin')).length);
  expect(await page.locator('#design .poster').count()).toBeGreaterThan(0);
  expect(missing).toBe(0);
});

// ---- round 2: highlights, scribbles and links come alive ----
const bgSize = (page, sel: string) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).backgroundSize);

test('highlights sweep in when scrolled into view', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const sel = '#experience .hl';
  expect(await bgSize(page, sel)).toMatch(/^0%/);
  await page.locator(sel).first().scrollIntoViewIfNeeded();
  await expect.poll(() => bgSize(page, sel), { timeout: 3000 }).toMatch(/^100%/);
});

test.describe('reduced motion highlights', () => {
  test.use({ reducedMotion: 'reduce' });
  test('highlights are complete straight away', async ({ page }) => {
    await page.goto('/');
    expect(await bgSize(page, '#experience .hl')).toMatch(/^100%/);
  });
});

test('links get a red pen underline on hover', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const link = page.locator('.contact__link', { hasText: 'LinkedIn' });
  await link.scrollIntoViewIfNeeded();
  const clip = () => link.evaluate((e) => getComputedStyle(e, '::after').clipPath);
  expect(await clip()).not.toBe('inset(0px)');
  await link.hover();
  await expect.poll(clip).toBe('inset(0px)');
});

test('first stat gets a thin red double-loop circle', async ({ page }) => {
  await page.goto('/');
  const loop = page.locator('#proof .scribble--loop2').first();
  await expect(loop).toHaveCount(1);
  expect(await loop.locator('path').evaluate((p) => getComputedStyle(p).stroke)).toBe('rgb(226, 85, 58)');
});
