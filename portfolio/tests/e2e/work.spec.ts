import { test, expect, type Page } from '@playwright/test';

const spreads = (p: Page) => p.locator('#work .spread');
const skipLoader = async (p: Page) => { await p.addInitScript(() => sessionStorage.setItem('seenLoader', '1')); };

test('desktop: 4 spreads in order, each credited, horizontal track moves on scroll', async ({ page }) => {
  await skipLoader(page);
  await page.goto('/');
  await expect(spreads(page)).toHaveCount(4);
  await expect(page.locator('#work .spread__title')).toHaveText(['KSFIC', 'Ramaiah', 'FirstClub', 'Hunkal Stays']);
  for (let i = 0; i < 4; i++) await expect(spreads(page).nth(i)).toContainText('at Sukha Dukha Media');
  const track = page.locator('#work .work__track');
  const top = await page.locator('#work').evaluate((e) => e.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => scrollTo(0, y), top);
  await page.waitForTimeout(400);
  const x0 = await track.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41);
  await page.evaluate((y) => scrollTo(0, y + innerHeight * 1.5), top);
  await page.waitForTimeout(1200);
  const x1 = await track.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41);
  expect(x1).toBeLessThan(x0 - 100);
});

for (const [name, opts] of [
  ['mobile', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }],
  ['reduced motion', { reducedMotion: 'reduce' as const }],
] as const) {
  test.describe(name, () => {
    test.use(opts as any);
    test('spreads stack vertically with no horizontal overflow', async ({ page }) => {
      await skipLoader(page);
      await page.goto('/');
      const xs = await spreads(page).evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
      expect(new Set(xs).size).toBe(1);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(over).toBeLessThanOrEqual(0);
    });
  });
}

test('resize while pinned does not leave work overlapping the next section', async ({ page }) => {
  await skipLoader(page);
  await page.goto('/');
  const top = await page.locator('#work').evaluate((e) => e.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => scrollTo(0, y + 300), top);
  await page.setViewportSize({ width: 800, height: 900 });
  await page.waitForTimeout(400);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(600);
  await page.locator('#photography').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const [workBottom, photoTop] = await page.evaluate(() => [
    document.querySelector('#work')!.getBoundingClientRect().bottom,
    document.querySelector('#photography')!.getBoundingClientRect().top,
  ]);
  expect(workBottom).toBeLessThanOrEqual(photoTop + 1);
});

test('keyboard: all spread links reachable with visible focus', async ({ page }) => {
  await skipLoader(page);
  await page.goto('/');
  const hrefs: string[] = [];
  for (let i = 0; i < 40 && hrefs.length < 4; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const a = document.activeElement as HTMLElement;
      return a?.classList.contains('spread') ? { href: a.getAttribute('href'), outline: getComputedStyle(a).outlineStyle } : null;
    });
    if (info) { hrefs.push(info.href!); expect(info.outline).not.toBe('none'); }
  }
  expect(hrefs).toEqual(['/work/ksfic', '/work/ramaiah', '/work/firstclub', '/work/hunkal-stays']);
});

test('video blocked: spread still shows poster', async ({ page }) => {
  await skipLoader(page);
  await page.route(/\.(mp4|webm)$/, (r) => r.abort());
  await page.goto('/');
  const poster = spreads(page).nth(1).locator('.media__poster');
  await poster.scrollIntoViewIfNeeded();
  const box = await poster.boundingBox();
  expect(box!.width).toBeGreaterThan(50);
  expect(await poster.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
});

test('KSFIC page shows exact line and results', async ({ page }) => {
  await page.goto('/work/ksfic');
  await expect(page).toHaveTitle(/^KSFIC \| Bipradip Mandal/);
  await expect(page.locator('.project__line')).toHaveText('KSFIC, a Karnataka state government body. Meta + Google Ads.');
  await expect(page.locator('.result__value')).toHaveText(['30–40%', '10–15K']);
});

test('Ramaiah page has 4 videos and no metrics', async ({ page }) => {
  await page.goto('/work/ramaiah');
  await expect(page.locator('.project__videos .media--video')).toHaveCount(4);
  await expect(page.locator('main')).not.toContainText(/ROAS|%/);
});

test('next project link wraps around', async ({ page }) => {
  await page.goto('/work/hunkal-stays');
  await expect(page.locator('a.project__next')).toHaveAttribute('href', '/work/ksfic');
});

test('KSFIC results are small handwritten numbers that write in', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/work/ksfic');
  const v = page.locator('.result__value').first();
  expect(await v.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeLessThan(64);
  expect(await v.evaluate((e) => getComputedStyle(e).fontFamily)).toMatch(/Caveat|hand/i);
  await v.scrollIntoViewIfNeeded();
  await expect(page.locator('.result.is-in')).toHaveCount(2);
});

test('KSFIC page shows the posters, not product photos', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/work/ksfic');
  await expect(page.locator('.project__cover--trio .trio__item')).toHaveCount(3);
  const srcs = await page.locator('.project img').evaluateAll((els) => els.map((e) => (e as HTMLImageElement).currentSrc || (e as HTMLImageElement).src));
  expect(srcs.filter((s) => s.includes('/ksfic/')).every((s) => /\/ksfic\/p0\d-/.test(s))).toBe(true);
});

test('home KSFIC numbers are small and handwritten', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const s = page.locator('.spread__results strong').first();
  expect(await s.evaluate((e) => getComputedStyle(e).fontFamily)).toMatch(/Caveat/);
  expect(await s.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeLessThan(30);
});

// ---- round 7 ----
test('project photos stay inside the page and never cover the next-project link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/work/hunkal-stays');
  const r = await page.evaluate(() => {
    const g = document.querySelector('.project__ggrid')!.getBoundingClientRect();
    const next = document.querySelector('.project__next')!.getBoundingClientRect();
    const items = [...document.querySelectorAll('.pg, .pg .media')].map((e) => e.getBoundingClientRect());
    return { tooWide: items.filter((i) => i.right > g.right + 12).length, lowest: Math.max(...items.map((i) => i.bottom)), next: next.top, sideways: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  expect(r.tooWide).toBe(0);
  expect(r.lowest).toBeLessThanOrEqual(r.next);
  expect(r.sideways).toBe(false);
});

test('a project with one film shows it big', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/work/ksfic');
  const w = await page.locator('.project__videos .pv').first().evaluate((e) => e.getBoundingClientRect().width);
  expect(w).toBeGreaterThan(900);
});

test('KSFIC and FirstClub pages say what I did', async ({ page }) => {
  await page.goto('/work/ksfic');
  const k = page.locator('.project__did .did__item');
  await expect(k).toHaveCount(6);
  await expect(page.locator('.project__did')).toContainText('go-to-market');
  await expect(page.locator('.project__did')).toContainText('lakhs in sales every month');
  await expect(page.locator('.project__did')).toContainText('leads');
  await page.goto('/work/firstclub');
  await expect(page.locator('.project__did')).toContainText('stakeholder meetings');
  await expect(page.locator('.project__did')).toContainText('editing every video');
});

test('a vertical solo film fits inside one screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/work/hunkal-stays/');
  const box = await page.locator('.project__videos .media').first().boundingBox();
  expect(box!.height).toBeLessThanOrEqual(900);
  expect(box!.width).toBeGreaterThan(300);
});
