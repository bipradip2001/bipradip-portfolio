import { test, expect, type Page } from '@playwright/test';

const offsets = (page: Page, sel: string) =>
  page.evaluate((s) => [...document.querySelectorAll(s)].map((p) => getComputedStyle(p).strokeDashoffset), sel);

test('scribbles draw in when scrolled into view', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => offsets(page, '.hero .scribble path').then((o) => o[0]), { timeout: 2000 }).toBe('0px');
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await expect.poll(async () => (await offsets(page, '#proof .scribble path')).every((o) => o === '0px') && (await offsets(page, '#proof .scribble path')).length > 0, { timeout: 2500 }).toBe(true);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('scribbles are drawn immediately with reduced motion', async ({ page }) => {
    await page.goto('/');
    const o = await offsets(page, '.scribble path');
    expect(o.length).toBeGreaterThan(0);
    expect(o.every((v) => v === '0px')).toBe(true);
  });
});

test('scribbles survive back navigation', async ({ page }) => {
  await page.goto('/');
  await page.locator('#work a[href^="/work/"]').first().click();
  await expect(page).toHaveURL(/\/work\//);
  await page.goBack();
  await expect.poll(() => offsets(page, '.hero .scribble path').then((o) => o[0]), { timeout: 2500 }).toBe('0px');
});

test('decorations are hidden from assistive tech', async ({ page }) => {
  await page.goto('/');
  const bad = await page.evaluate(() => [...document.querySelectorAll('.scribble, .tape')].filter((e) => e.getAttribute('aria-hidden') !== 'true').length);
  expect(bad).toBe(0);
  expect(await page.locator('.scribble').count()).toBeGreaterThan(0);
});

test('no em dashes anywhere', async ({ page }) => {
  for (const url of ['/', '/work/ksfic/', '/work/hunkal-stays/', '/nope']) {
    await page.goto(url);
    const text = await page.evaluate(() => document.title + document.body.innerText + (document.querySelector('meta[name="description"]')?.getAttribute('content') ?? ''));
    expect(text, url).not.toContain('—');
  }
});

test.describe('360px phone', () => {
  test.use({ viewport: { width: 360, height: 780 } });
  test('no horizontal scroll on a 360px phone', async ({ page }) => {
    for (const url of ['/', '/work/ksfic/']) {
      await page.goto(url);
      await page.waitForTimeout(800);
      const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      expect(sw, url).toBeLessThanOrEqual(iw);
    }
  });
});

test('stats are annotated', async ({ page }) => {
  await page.goto('/');
  const n = await page.locator('#proof .scribble').count();
  expect(n).toBeGreaterThanOrEqual(1);
  expect(n).toBeLessThanOrEqual(2);
});

test('featured cards are taped', async ({ page }) => {
  await page.goto('/');
  const missing = await page.evaluate(() => [...document.querySelectorAll('#work .spread')].filter((c) => !c.querySelector('.tape')).length);
  expect(await page.locator('#work .spread').count()).toBeGreaterThan(0);
  expect(missing).toBe(0);
});

test('timeline uses handwriting for years', async ({ page }) => {
  await page.goto('/');
  const ff = await page.locator('#experience .role__dates').first().evaluate((e) => getComputedStyle(e).fontFamily);
  expect(ff).toContain('Caveat');
});

test('reels sit on the cutting mat', async ({ page }) => {
  await page.goto('/');
  const [bg, img] = await page.locator('#motion').evaluate((e) => { const cs = getComputedStyle(e); return [cs.backgroundColor, cs.backgroundImage]; });
  expect(bg).toBe('rgb(31, 59, 51)');
  expect(img).toContain('linear-gradient');
});

// ---- round 2: highlights, scribbles and links come alive ----
const bgSize = (page, sel: string) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).backgroundSize);

test('highlights sweep in when scrolled into view', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const sel = '#experience .hl';
  expect(await bgSize(page, sel)).toMatch(/^0%/);
  await page.locator(sel).first().scrollIntoViewIfNeeded();
  await expect.poll(() => bgSize(page, sel), { timeout: 3000 }).toMatch(/^100%/);
});

test.describe('reduced motion highlights', () => {
  test.use({ reducedMotion: 'reduce' });
  test('highlights are complete straight away', async ({ page }) => {
    await page.goto('/');
    expect(await bgSize(page, '#experience .hl')).toMatch(/^100%/);
  });
});

test('links get a red pen underline on hover', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const link = page.locator('.contact__link', { hasText: 'LinkedIn' });
  await link.scrollIntoViewIfNeeded();
  const clip = () => link.evaluate((e) => getComputedStyle(e, '::after').clipPath);
  expect(await clip()).not.toBe('inset(0px)');
  await link.hover();
  await expect.poll(clip).toBe('inset(0px)');
});

test('first stat gets a yellow marker swipe, not a circle', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#proof .scribble--loop2')).toHaveCount(0);
  const swipe = page.locator('#proof .stat').first().locator('.stat__swipe');
  await expect(swipe).toHaveCount(1);
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await expect.poll(() => swipe.evaluate((e) => getComputedStyle(e).transform), { timeout: 5000 }).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
});

// ---- round 2: stat tallies, readable featured work ----
test('each stat gets five tally marks that draw in after counting', async ({ page }) => {
  await page.goto('/');
  const stats = page.locator('#proof .stat');
  const n = await stats.count();
  for (let i = 0; i < n; i++) {
    const t = stats.nth(i).locator('.tally');
    await expect(t).toHaveAttribute('aria-hidden', 'true');
    await expect(t.locator('path')).toHaveCount(5);
  }
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('#proof .stat').first().locator('.tally path').last()
    .evaluate((p) => getComputedStyle(p).strokeDashoffset), { timeout: 5000 }).toBe('0px');
});

const ratio = (el: Element) => {
  const lum = (c: string) => {
    const [r, g, b] = c.match(/\d+(\.\d+)?/g)!.slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const fg = lum(getComputedStyle(el).color), bg = lum(getComputedStyle(document.body).backgroundColor);
  return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
};

test('featured tags and studio credit read clearly', async ({ page }) => {
  await page.goto('/');
  const tags = await page.locator('.spread__tags li').evaluateAll((els, f) => els.map((e) => ({
    r: new Function('return ' + f)()(e), b: parseFloat(getComputedStyle(e).borderTopWidth),
  })), ratio.toString());
  for (const t of tags) { expect(t.r).toBeGreaterThanOrEqual(7); expect(t.b).toBeGreaterThanOrEqual(1.5); }
  const credits = await page.locator('.spread__credit').evaluateAll((els, f) => els.map((e) => ({
    r: new Function('return ' + f)()(e), italic: getComputedStyle(e).fontStyle === 'italic',
  })), ratio.toString());
  for (const c of credits) { expect(c.r).toBeGreaterThanOrEqual(7); expect(c.italic).toBe(false); }
});

// ---- round 2: the path as a ticked checklist ----
test('timeline bullets are a handwritten, ticked checklist', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('.timeline').textContent()).not.toContain('→');
  const items = page.locator('.role__bullets li');
  const n = await items.count();
  expect(n).toBeGreaterThan(5);
  for (let i = 0; i < n; i++) {
    await expect(items.nth(i).locator('.check path')).toHaveCount(2);
    expect(await items.nth(i).evaluate((e) => getComputedStyle(e).fontFamily)).toContain('Caveat');
  }
  expect(await page.locator('.role__bullets .hl').count()).toBeGreaterThanOrEqual(3);
});

test('ticks draw in as the role scrolls into view', async ({ page }) => {
  await page.goto('/');
  const tick = page.locator('.role__bullets .check path.check__tick').first();
  expect(await tick.evaluate((p) => getComputedStyle(p).strokeDashoffset)).toBe('1px');
  await tick.scrollIntoViewIfNeeded();
  await expect.poll(() => tick.evaluate((p) => getComputedStyle(p).strokeDashoffset), { timeout: 4000 }).toBe('0px');
});

test.describe('reduced motion checklist', () => {
  test.use({ reducedMotion: 'reduce' });
  test('ticks are already drawn', async ({ page }) => {
    await page.goto('/');
    expect(await page.locator('.check__tick').first().evaluate((p) => getComputedStyle(p).strokeDashoffset)).toBe('0px');
  });
});

// ---- round 2: margin doodles and sticky notes ----
test('doodles are sparse and purely decorative', async ({ page }) => {
  await page.goto('/');
  const per = await page.evaluate(() => [...document.querySelectorAll('main section')].map((s) => s.querySelectorAll('.doodle').length));
  expect(Math.max(...per)).toBeLessThanOrEqual(1);
  expect(per.filter((n) => n === 1).length).toBeGreaterThanOrEqual(3);
  for (const d of await page.locator('.doodle').all()) await expect(d).toHaveAttribute('aria-hidden', 'true');
});

test('sticky notes hold only playful pointers and cover nothing', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const allowed = ['psst: you can draw with the pencil', 'click any photo to see it big', 'hover a reel to preview it'];
  const notes = page.locator('.sticky');
  const n = await notes.count();
  expect(n).toBeGreaterThanOrEqual(2);
  expect(n).toBeLessThanOrEqual(3);
  for (const t of await notes.allTextContents()) expect(allowed).toContain(t.trim());
  const hits = await page.evaluate(() => {
    const over = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    // headings are full-width blocks: compare against the words themselves
    const text = (e: Element) => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; };
    const things = [...[...document.querySelectorAll('main img, main video')].map((e) => e.getBoundingClientRect()),
      ...[...document.querySelectorAll('main h2')].flatMap(text)].filter((r) => r.width > 2);
    return [...document.querySelectorAll('.sticky')].filter((s) => things.some((t) => over(s.getBoundingClientRect(), t))).length;
  });
  expect(hits).toBe(0);
});
