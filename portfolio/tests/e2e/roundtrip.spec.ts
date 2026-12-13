import { test, expect } from '@playwright/test';

// Home → project → home through the ClientRouter (no full reloads)
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('seenLoader', '1'));
  await page.goto('/');
  await page.locator('#work .spread').first().click();
  await expect(page).toHaveURL(/\/work\/ksfic/);
  await page.locator('nav .nav__logo').click();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(1500);
});

test('pencil still exists and follows the mouse after navigation', async ({ page }) => {
  await page.mouse.move(400, 400);
  await page.mouse.move(420, 420);
  await expect(page.locator('svg.pencil')).toHaveCount(1);
  await expect.poll(() => page.locator('svg.pencil').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41)).toBe(420);
});

test('motion class survives navigation and hero reveals', async ({ page }) => {
  expect(await page.evaluate(() => document.documentElement.classList.contains('motion'))).toBe(true);
  await expect.poll(() => page.locator('#hero .line__inner').first().evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m42), { timeout: 3000 }).toBe(0);
});

test('one click opens the lightbox once', async ({ page }) => {
  await page.evaluate(() => {
    const d = document.querySelector('dialog.lightbox') as HTMLDialogElement;
    (window as any).__opens = 0;
    const orig = d.showModal.bind(d);
    d.showModal = () => { (window as any).__opens++; orig(); };
  });
  await page.locator('#photography .photo').first().click();
  await expect(page.locator('dialog.lightbox')).toBeVisible();
  expect(await page.evaluate(() => (window as any).__opens)).toBe(1);
});

test('one pin after return', async ({ page }) => {
  await expect(page.locator('.pin-spacer')).toHaveCount(1);
});
