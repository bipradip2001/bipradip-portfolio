import { test, expect } from '@playwright/test';

test('desktop: custom cursor shows View label over [data-cursor=View]', async ({ page }) => {
  await page.goto('/');
  await page.mouse.move(400, 400);
  await expect(page.locator('.cursor')).toHaveClass(/is-on/);
  await expect(page.locator('.cursor__ring')).toBeVisible();
  const target = page.locator('[data-cursor="View"]').first();
  await target.scrollIntoViewIfNeeded();
  await target.hover();
  await expect(page.locator('.cursor__label')).toHaveText('View');
});

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } });
  test('no custom cursor on touch devices', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.cursor')).toHaveCount(0);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('no smooth-scroll hijack', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
  });
});

test('smooth scroll active by default', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/lenis/);
});

test('page transition overlay exists', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.transition-wipe')).toHaveCount(1);
});
