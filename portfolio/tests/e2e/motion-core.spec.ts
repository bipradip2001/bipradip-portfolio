import { test, expect } from '@playwright/test';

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

const wipeOut = (page: import('@playwright/test').Page) =>
  page.evaluate(() => { const r = document.querySelector('.transition-wipe')!.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; });

test('double-clicking BM on home does not leave the wipe over the page', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => sessionStorage.setItem('seenLoader', '1'));
  await page.reload();
  await page.mouse.wheel(0, 2000);
  await page.waitForTimeout(600);
  await page.locator('.nav__logo').dblclick();
  await page.waitForTimeout(1500);
  expect(await wipeOut(page)).toBe(true);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(50);
  await expect(page.locator('h1')).toBeVisible();
});

test('rapid double click on BM from a project page lands cleanly', async ({ page }) => {
  await page.goto('/work/ksfic/');
  await page.locator('.nav__logo').dblclick();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(2000);
  expect(await wipeOut(page)).toBe(true);
  await expect(page.locator('h1')).toBeVisible();
});

test('double-clicking Work does not leave the wipe stuck', async ({ page }) => {
  await page.goto('/work/ksfic/');
  await page.locator('nav a[href="/#work"]').dblclick();
  await page.waitForTimeout(2000);
  expect(await wipeOut(page)).toBe(true);
  await expect(page.locator('#work')).toBeInViewport();
});

test('a click right after a page swap still navigates', async ({ page }) => {
  await page.goto('/work/ksfic/');
  await page.evaluate(() => {
    document.addEventListener('astro:after-swap', () => {
      if (location.pathname !== '/') return;
      setTimeout(() => (document.querySelector('a[href="/work/hunkal-stays"]') as HTMLAnchorElement)?.click(), 0);
    }, { once: true });
  });
  await page.locator('.nav__logo').click();
  await expect(page).toHaveURL(/\/work\/hunkal-stays\/?$/, { timeout: 8000 });
  await page.waitForTimeout(1500);
  expect(await wipeOut(page)).toBe(true);
});

