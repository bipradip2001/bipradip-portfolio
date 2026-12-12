import { test, expect } from '@playwright/test';

test('home has title and h1', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/^Bipradip Mandal/);
  await expect(page.locator('h1')).toContainText('Brand Marketing');
});

test('nav anchors exist', async ({ page }) => {
  await page.goto('/');
  for (const id of ['work', 'experience', 'contact']) {
    await expect(page.locator(`nav a[href$="#${id}"]`)).toHaveCount(1);
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});

test('has film grain and dark bg', async ({ page }) => {
  await page.goto('/');
  const lum = await page.evaluate(() => {
    const m = getComputedStyle(document.body).backgroundColor.match(/\d+/g)!.map(Number);
    return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255;
  });
  expect(lum).toBeLessThan(0.1);
  await expect(page.locator('.grain')).toHaveCount(1);
});
