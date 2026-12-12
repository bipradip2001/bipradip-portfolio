import { test, expect } from '@playwright/test';

const lum = (rgb: number[]) => {
  const [r, g, b] = rgb.map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test('two-tone grey headings meet 3:1 large-text contrast', async ({ page }) => {
  await page.goto('/');
  const [fg, bg] = await page.evaluate(() => {
    const p = (s: string) => s.match(/\d+/g)!.slice(0, 3).map(Number);
    return [p(getComputedStyle(document.querySelector('.dim')!).color), p(getComputedStyle(document.body).backgroundColor)];
  });
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  expect((a + 0.05) / (b + 0.05)).toBeGreaterThanOrEqual(3);
});

test('logo accessible name contains its visible text', async ({ page }) => {
  await page.goto('/');
  const logo = page.locator('.nav__logo');
  await expect(logo).toHaveAccessibleName(/^BM/);
});

test('skip link is visible when focused', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const box = await page.locator('a[href="#main"]').boundingBox();
  expect(box!.width).toBeGreaterThan(40);
  expect(box!.height).toBeGreaterThan(16);
});

test('handwriting has AA contrast on paper', async ({ page }) => {
  await page.goto('/');
  const [fg, bg] = await page.evaluate(() => {
    const p = (s: string) => s.match(/\d+/g)!.slice(0, 3).map(Number);
    return [p(getComputedStyle(document.querySelector('.hand')!).color), p(getComputedStyle(document.body).backgroundColor)];
  });
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  expect((a + 0.05) / (b + 0.05)).toBeGreaterThanOrEqual(4.5);
});
