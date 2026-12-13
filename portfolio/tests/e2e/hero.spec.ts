import { test, expect } from '@playwright/test';

test('stats count up to the resume values', async ({ page }) => {
  await page.goto('/');
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await expect(page.locator('#proof .stat__value')).toHaveText(['11.6x', '375%', '150+', '500+', '40+'], { timeout: 4000 });
});

test('loader shows on first visit and is gone within 2.5s', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.loader')).toBeHidden({ timeout: 2500 });
});

test('loader skipped on reload in the same session', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.loader')).toBeHidden({ timeout: 2500 });
  await page.reload();
  await expect(page.locator('.loader')).toBeHidden({ timeout: 300 });
});

test('ribbon replaces the marquee and lists disciplines', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.marquee')).toHaveCount(0);
  await expect(page.locator('svg.ribbon')).toHaveCount(1);
  await expect(page.locator('.ribbon-wrap .visually-hidden')).toContainText('Paid Media');
  expect(await page.locator('.ribbon__t1').textContent()).toMatch(/PAID MEDIA|Paid Media/);
});

const offsets = (page) => page.evaluate(() => [
  parseFloat(document.querySelector('.ribbon__t1')!.getAttribute('startOffset') || '0'),
  parseFloat(document.querySelector('.ribbon__t2')?.getAttribute('startOffset') || 'NaN'),
]);

test('ribbon drifts and the over-crossing text stays in step', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.waitForTimeout(400);
  const [a1, a2] = await offsets(page);
  await page.waitForTimeout(500);
  const [b1, b2] = await offsets(page);
  expect(b1).not.toBe(a1);
  expect(Math.abs((a1 - a2) - (b1 - b2))).toBeLessThan(0.5);
});

test('phone ribbon is a wave with no loop and no sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await expect(page.locator('.ribbon__over')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('resizing across the phone breakpoint keeps one sane ribbon', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.setViewportSize({ width: 600, height: 900 });
  await page.waitForTimeout(300);
  await expect(page.locator('.ribbon__over')).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
  await expect(page.locator('.ribbon__over')).toBeVisible();
  await expect(page.locator('svg.ribbon')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test.describe('reduced motion ribbon', () => {
  test.use({ reducedMotion: 'reduce' });
  test('ribbon holds still', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    const [a] = await offsets(page);
    await page.waitForTimeout(500);
    const [b] = await offsets(page);
    expect(b).toBe(a);
  });
});

test('hero shows portrait and tagline', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#hero img[alt*="Bipradip"]')).toBeVisible({ timeout: 4000 });
  await expect(page.locator('#hero')).toContainText('I blend strategy, design, and influence');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('no loader and h1 visible immediately', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.loader')).toBeHidden({ timeout: 200 });
    const op = await page.locator('h1 .line__inner').first().evaluate((e) => getComputedStyle(e).transform);
    expect(op === 'none' || op === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
    await expect(page.locator('#proof .stat__value').first()).toHaveText('11.6x');
  });
});

test('hero shows the poster and no orbit or live dot', async ({ page }) => {
  await page.goto('/');
  const img = page.locator('.hero__poster img');
  await expect(img).toBeVisible({ timeout: 4000 });
  expect(await img.evaluate((i: HTMLImageElement) => i.currentSrc)).toContain('good-ads-matter');
  await expect(page.locator('.orbit')).toHaveCount(0);
  await expect(page.locator('.hero .dot')).toHaveCount(0);
  await expect(page.locator('.hero__handle')).toBeVisible();
  await expect(page.locator('.hero .hl').first()).toHaveText('Marketing');
});

test('poster is shown whole', async ({ page }) => {
  await page.goto('/');
  const img = page.locator('.hero__poster img');
  await expect(img).toBeVisible({ timeout: 4000 });
  const r = await img.evaluate((i: HTMLImageElement) => ({ box: i.offsetWidth / i.offsetHeight, fit: getComputedStyle(i).objectFit }));
  if (r.fit === 'cover') expect(Math.abs(r.box - 1024 / 1536)).toBeLessThan(0.02);
  else expect(Math.abs(r.box - 1024 / 1536)).toBeLessThan(0.02);
});
