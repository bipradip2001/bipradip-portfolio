import { test, expect, type Page } from '@playwright/test';

const ready = async (page: Page, url = '/') => {
  await page.goto(url);
  await expect(page.locator('.loader')).toBeHidden({ timeout: 2500 });
};
const inked = (page: Page) => page.evaluate(() => {
  const c = document.querySelector<HTMLCanvasElement>('canvas.ink');
  if (!c) return -1;
  const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
  return n;
});
const scribble = (page: Page, cx = 600, cy = 400, buttons = 1) => page.evaluate(([x, y, b]) => {
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: x + Math.cos(a) * 160, clientY: y + Math.sin(a) * 50, pointerType: 'mouse', buttons: b }));
  }
}, [cx, cy, buttons]);

test('pencil replaces the orange cursor', async ({ page }) => {
  await ready(page);
  await page.mouse.move(400, 400);
  await expect(page.locator('.cursor')).toHaveCount(0);
  await expect(page.locator('svg.pencil')).toHaveCount(1);
  await expect(page.locator('html')).toHaveClass(/has-pencil/);
});

test('pencil shows a handwritten label over photos', async ({ page }) => {
  await ready(page);
  const photo = page.locator('#photography .photo').first();
  await photo.scrollIntoViewIfNeeded();
  await photo.hover();
  await expect(page.locator('.pencil__label')).toHaveText('open');
});

test('just moving the pencil leaves no mark', async ({ page }) => {
  await ready(page);
  await scribble(page, 600, 400, 0);
  await page.waitForTimeout(300);
  expect(await inked(page)).toBe(0);
});

test('holding the button and dragging draws, with a real mouse too', async ({ page }) => {
  await ready(page);
  await page.mouse.move(700, 120);
  await page.mouse.down();
  for (let i = 0; i <= 20; i++) await page.mouse.move(700 + i * 12, 120 + Math.sin(i / 2) * 30);
  await page.mouse.up();
  await page.waitForTimeout(200);
  expect(await inked(page)).toBeGreaterThan(200);
});

test('drawing appears then fades', async ({ page }) => {
  await ready(page);
  await scribble(page);
  await page.waitForTimeout(400);
  expect(await inked(page)).toBeGreaterThan(500);
  await page.waitForTimeout(3100);
  expect(await inked(page)).toBe(0);
});

test('clicks still work after scribbling', async ({ page }) => {
  await ready(page);
  await scribble(page, 700, 60);
  await page.getByRole('link', { name: 'Experience' }).click();
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 4000 }).toBeGreaterThan(1000);
  const photo = page.locator('#photography .photo').first();
  await photo.scrollIntoViewIfNeeded();
  await scribble(page);
  await photo.click();
  await expect(page.locator('dialog.lightbox')).toHaveAttribute('open', '');
});

test('lightbox shows the system cursor and hides the pencil', async ({ page }) => {
  await ready(page);
  const photo = page.locator('#photography .photo').first();
  await photo.scrollIntoViewIfNeeded();
  await photo.click();
  const dialog = page.locator('dialog.lightbox');
  await expect(dialog).toHaveAttribute('open', '');
  expect(await dialog.evaluate((d) => getComputedStyle(d).cursor)).not.toBe('none');
  await expect.poll(() => page.locator('svg.pencil').evaluate((p) => getComputedStyle(p).opacity)).toBe('0');
});

test('one canvas and pencil after navigating away and back', async ({ page }) => {
  await ready(page);
  await page.goto('/work/ksfic/');
  await page.locator('.nav__logo').click();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(1200);
  await expect(page.locator('canvas.ink')).toHaveCount(1);
  await expect(page.locator('svg.pencil')).toHaveCount(1);
});

test('margin line never sits under content at 1280', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await ready(page);
  const ok = await page.evaluate(() => {
    const m = document.querySelector('.paper-margin') as HTMLElement;
    if (getComputedStyle(m).display === 'none') return true;
    const r = m.getBoundingClientRect();
    const content = [...document.querySelectorAll('main .section, main section')].map((s) => s.getBoundingClientRect().left + parseFloat(getComputedStyle(s).paddingLeft));
    return r.right <= Math.min(...content);
  });
  expect(ok).toBe(true);
});

test('margin progress line grows as you scroll', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await ready(page);
  const scale = () => page.locator('.margin-progress').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).d);
  const before = await scale();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await expect.poll(scale).toBeGreaterThan(before + 0.2);
});

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } });
  test('touch devices get no pencil', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('canvas.ink')).toHaveCount(0);
    await expect(page.locator('svg.pencil')).toHaveCount(0);
  });
});
