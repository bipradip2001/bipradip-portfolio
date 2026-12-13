import { test, expect } from '@playwright/test';

test('home has title and h1', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/^Bipradip Mandal/);
  await expect(page.locator('h1')).toContainText('Brand Marketing');
  await expect(page.locator('h1')).not.toContainText("that's me");
});

test('nav anchors exist', async ({ page }) => {
  await page.goto('/');
  for (const id of ['work', 'experience', 'contact']) {
    await expect(page.locator(`nav a[href$="#${id}"]`)).toHaveCount(1);
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});

test('paper background with grid', async ({ page }) => {
  await page.goto('/');
  const [bg, img] = await page.evaluate(() => { const cs = getComputedStyle(document.body); return [cs.backgroundColor, cs.backgroundImage]; });
  expect(bg).toBe('rgb(246, 243, 234)');
  expect(img).toContain('linear-gradient');
});
