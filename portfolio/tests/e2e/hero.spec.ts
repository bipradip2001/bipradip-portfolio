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

test('marquee lists disciplines', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.marquee').first()).toContainText('Paid Media');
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
