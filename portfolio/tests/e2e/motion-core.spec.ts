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

test('desktop: cursor turns light over the green cutting mat', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'desktop only');
  await page.goto('/');
  await expect(page.locator('.loader')).toBeHidden({ timeout: 2500 });
  const title = page.locator('#motion-title');
  await title.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const box = (await title.boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + box.height / 2);
  await page.mouse.move(box.x + 8, box.y + box.height / 2 + 2);
  await expect(page.locator('.cursor')).toHaveClass(/on-dark/);
  expect(await page.locator('.cursor__dot').evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgb(246, 243, 234)');
});
