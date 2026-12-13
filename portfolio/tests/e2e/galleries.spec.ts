import { test, expect } from '@playwright/test';
import { reels } from '../../src/data/site';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('seenLoader', '1'));
});

test('gallery counts', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#photography .photo')).toHaveCount(13);
  await expect(page.locator('#design .poster')).toHaveCount(12);
  await expect(page.locator('#motion .reel')).toHaveCount(reels.length);
});

test('every content image has non-empty alt', async ({ page }) => {
  await page.goto('/');
  // tool logos are decorative (the tool name sits right next to them) and must keep alt=""
  const bad = await page.locator('img:not(.tool__logo)').evaluateAll((imgs) => imgs.filter((i) => !(i.getAttribute('alt') ?? '').trim()).length);
  expect(bad).toBe(0);
});

test('desktop: hovering a reel plays it', async ({ page }) => {
  await page.goto('/');
  const reel = page.locator('#motion .reel').first();
  await reel.scrollIntoViewIfNeeded();
  await reel.hover();
  await expect.poll(() => reel.locator('video').evaluate((v: HTMLVideoElement) => v.paused), { timeout: 5000 }).toBe(false);
});

test('desktop: poster tilts toward cursor', async ({ page }) => {
  await page.goto('/');
  const poster = page.locator('#design .poster').first();
  await poster.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const before = await poster.locator('.poster__inner').evaluate((e) => getComputedStyle(e).transform);
  const box = (await poster.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.1);
  await page.waitForTimeout(500);
  const after = await poster.locator('.poster__inner').evaluate((e) => getComputedStyle(e).transform);
  expect(after).not.toBe(before);
});

test('lightbox: opens with focus inside, Esc closes and returns focus', async ({ page }) => {
  await page.goto('/');
  const reel = page.locator('#motion .reel').first();
  await reel.scrollIntoViewIfNeeded();
  await reel.click();
  const dialog = page.locator('dialog.lightbox');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('role', 'dialog');
  expect(await page.evaluate(() => !!document.activeElement?.closest('dialog.lightbox'))).toBe(true);
  await expect(dialog.locator('video')).toHaveAttribute('controls', '');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  expect(await page.evaluate(() => document.activeElement?.classList.contains('reel'))).toBe(true);
});

test('lightbox opens a photo too', async ({ page }) => {
  await page.goto('/');
  await page.locator('#photography .photo').first().click();
  await expect(page.locator('dialog.lightbox img')).toBeVisible();
  await page.locator('dialog.lightbox .lightbox__close').click();
  await expect(page.locator('dialog.lightbox')).toBeHidden();
});

test.describe('touch', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  test('reel in view plays without hover; no tilt', async ({ page }) => {
    await page.goto('/');
    const reel = page.locator('#motion .reel').first();
    await reel.scrollIntoViewIfNeeded();
    await expect.poll(() => reel.locator('video').evaluate((v: HTMLVideoElement) => v.paused), { timeout: 5000 }).toBe(false);
    const poster = page.locator('#design .poster').first();
    await poster.scrollIntoViewIfNeeded();
    const t = await poster.locator('.poster__inner').evaluate((e) => getComputedStyle(e).transform);
    expect(t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
  });
});

test('deep link /#photography lands on the photography section (below the pinned track)', async ({ page }) => {
  await page.goto('/#photography');
  await page.waitForTimeout(1500);
  const top = await page.locator('#photography').evaluate((e) => e.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThan(120);
});

test('each gallery links to its full Drive folder in a new tab', async ({ page }) => {
  await page.goto('/');
  const cases = [
    ['#photography', 'See all photography', '1Vn7iOUS0qGx56Tj5d-E2NckuEiayKhPt'],
    ['#design', 'See all designs', '1zRFndcL0xM6puv2oEGEdp07F5MgQ02wP'],
    ['#motion', 'See all videos', '1yPq8VGMBLlKbndnbKuj5DpslEOANFDcd'],
  ] as const;
  for (const [sec, label, id] of cases) {
    const a = page.locator(`${sec} a.drive-link`);
    await expect(a).toHaveCount(1);
    await expect(a).toContainText(label);
    await expect(a).toHaveAttribute('href', `https://drive.google.com/drive/folders/${id}`);
    await expect(a).toHaveAttribute('target', '_blank');
    await expect(a).toHaveAttribute('rel', /noopener/);
    await expect(page.locator(`${sec} .drive-link__note`)).toHaveText('Opens Google Drive');
  }
});

test.describe('drive link on phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  test('is full width and at least 44px tall', async ({ page }) => {
    await page.goto('/');
    const a = page.locator('#photography a.drive-link');
    await a.scrollIntoViewIfNeeded();
    const box = (await a.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThan(375 * 0.8);
  });
});

const columnGaps = (page: import('@playwright/test').Page) => page.evaluate(() => {
  // layout boxes (offset*), so reveal transforms and tilts don't skew the measurement
  const boxes = [...document.querySelectorAll<HTMLElement>('.photo')].map((e) => ({ left: e.offsetLeft, top: e.offsetTop, bottom: e.offsetTop + e.offsetHeight }));
  const cols = new Map<number, { left: number; top: number; bottom: number }[]>();
  boxes.forEach((b) => { const k = Math.round(b.left / 10) * 10; cols.set(k, [...(cols.get(k) ?? []), b]); });
  let worst = 0;
  cols.forEach((list) => { list.sort((a, b) => a.top - b.top); for (let i = 1; i < list.length; i++) worst = Math.max(worst, list[i].top - list[i - 1].bottom); });
  return { cols: cols.size, worst };
});

test.describe('photo masonry desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test('photos keep their own shape', async ({ page }) => {
    await page.goto('/');
    await page.locator('#photography').scrollIntoViewIfNeeded();
    const imgs = page.locator('.photo img');
    for (let i = 0; i < await imgs.count(); i++) {
      await imgs.nth(i).scrollIntoViewIfNeeded();
      await expect.poll(() => imgs.nth(i).evaluate((im: HTMLImageElement) => im.complete && im.naturalWidth > 0)).toBe(true);
      const r = await imgs.nth(i).evaluate((im: HTMLImageElement) => (im.offsetWidth / im.offsetHeight) / (im.naturalWidth / im.naturalHeight));
      expect(Math.abs(r - 1), `photo ${i}`).toBeLessThan(0.02);
    }
  });
  test('photo grid has no holes (3 columns)', async ({ page }) => {
    await page.goto('/');
    const g = await columnGaps(page);
    expect(g.cols).toBe(3);
    expect(g.worst).toBeLessThanOrEqual(24);
  });
});

test.describe('photo masonry phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });
  test('photo grid has no holes (2 columns)', async ({ page }) => {
    await page.goto('/');
    const g = await columnGaps(page);
    expect(g.cols).toBe(2);
    expect(g.worst).toBeLessThanOrEqual(24);
  });
});
