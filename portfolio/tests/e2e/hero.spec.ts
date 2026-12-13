import { test, expect } from '@playwright/test';

test('stats count up to the resume values', async ({ page }) => {
  await page.goto('/');
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await expect(page.locator('#proof .stat__value')).toHaveText(['375%', '150+', '500+', '40+'], { timeout: 4000 });
});

test('loader shows on first visit and is gone within 2.5s', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.loader')).toBeHidden({ timeout: 2500 });
});

test('loader skipped on reload in the same session', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.loader')).toBeHidden({ timeout: 2500 });
  await page.reload();
  await expect(page.locator('.loader')).toBeHidden({ timeout: 300 });
});

test('ribbon replaces the marquee and lists disciplines', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.marquee')).toHaveCount(0);
  await expect(page.locator('svg.ribbon')).toHaveCount(1);
  await expect(page.locator('.ribbon-wrap .visually-hidden')).toContainText('Paid Media');
  expect(await page.locator('.ribbon__t1').textContent()).toMatch(/PAID MEDIA|Paid Media/);
});

const offsets = (page) => page.evaluate(() => [
  parseFloat(document.querySelector('.ribbon__t1')!.getAttribute('startOffset') || '0'),
  parseFloat(document.querySelector('.ribbon__t2')?.getAttribute('startOffset') || 'NaN'),
]);

test('ribbon drifts and the over-crossing text stays in step', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.waitForTimeout(400);
  const [a1, a2] = await offsets(page);
  await page.waitForTimeout(500);
  const [b1, b2] = await offsets(page);
  expect(b1).not.toBe(a1);
  expect(Math.abs((a1 - a2) - (b1 - b2))).toBeLessThan(0.5);
});

test('phone ribbon is a wave with no loop and no sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await expect(page.locator('.ribbon__over')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('resizing across the phone breakpoint keeps one sane ribbon', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.setViewportSize({ width: 600, height: 900 });
  await page.waitForTimeout(300);
  await expect(page.locator('.ribbon__over')).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
  await expect(page.locator('.ribbon__over')).toBeVisible();
  await expect(page.locator('svg.ribbon')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test.describe('reduced motion ribbon', () => {
  test.use({ reducedMotion: 'reduce' });
  test('ribbon holds still', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    const [a] = await offsets(page);
    await page.waitForTimeout(500);
    const [b] = await offsets(page);
    expect(b).toBe(a);
  });
});

test('hero shows portrait and tagline', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#hero img[alt*="Bipradip"]')).toBeVisible({ timeout: 4000 });
  await expect(page.locator('#hero')).toContainText('I blend strategy, design, and influence');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('no loader and h1 visible immediately', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.loader')).toBeHidden({ timeout: 200 });
    const op = await page.locator('h1 .line__inner').first().evaluate((e) => getComputedStyle(e).transform);
    expect(op === 'none' || op === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
    await expect(page.locator('#proof .stat__value').first()).toHaveText('375%');
  });
});

test('hero shows the poster and no orbit or live dot', async ({ page }) => {
  await page.goto('/');
  const img = page.locator('.hero__poster img');
  await expect(img).toBeVisible({ timeout: 4000 });
  expect(await img.evaluate((i: HTMLImageElement) => i.currentSrc)).toContain('good-ads-matter');
  await expect(page.locator('.orbit')).toHaveCount(0);
  await expect(page.locator('.hero .dot')).toHaveCount(0);
  await expect(page.locator('.hero__handle')).toBeVisible();
  await expect(page.locator('.hero .sel').first()).toHaveText('Marketing');
});

test('poster is shown whole', async ({ page }) => {
  await page.goto('/');
  const img = page.locator('.hero__poster img');
  await expect(img).toBeVisible({ timeout: 4000 });
  const r = await img.evaluate((i: HTMLImageElement) => ({ box: i.offsetWidth / i.offsetHeight, fit: getComputedStyle(i).objectFit }));
  if (r.fit === 'cover') expect(Math.abs(r.box - 1024 / 1536)).toBeLessThan(0.02);
  else expect(Math.abs(r.box - 1024 / 1536)).toBeLessThan(0.02);
});

// ---- round 2: still poster, gluey tape, reference highlights ----
test('hero poster is tilted and stays still; only the tape and doodles move', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const poster = page.locator('figure.hero__poster');
  await expect(poster).not.toHaveAttribute('data-reveal', /.*/);
  const rot = await poster.evaluate((e) => parseFloat(getComputedStyle(e).rotate));
  expect(Math.abs(rot)).toBeGreaterThanOrEqual(3);
  expect(Math.abs(rot)).toBeLessThanOrEqual(5);
  const moving = await poster.evaluate((e) => e.getAnimations({ subtree: true })
    .map((a) => (a as CSSAnimation).effect?.target as Element)
    .filter((t) => t && !t.closest('.tape, .peel, .hero__plane, .flight, .hero__star, .hero__sparks, .hero__scrawl')).length);
  expect(moving).toBe(0);
});

test('tape glues on with beads of glue', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero__poster .tape')).toHaveCount(1);
  await expect(page.locator('.hero__poster .tape .glue')).toHaveCount(3);
  // the second tape has too little glue: its loose half keeps lifting off the corner
  const loose = page.locator('.hero__poster .peel__loose');
  await expect(loose).toHaveCount(1);
  expect(await loose.evaluate((e) => [getComputedStyle(e).animationName, getComputedStyle(e).animationIterationCount])).toEqual(['peel', 'infinite']);
});

test('reference highlights in the hero', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('.hero__title .sel')).toHaveText('Marketing');
  expect(await page.locator('.hero__bubble').evaluate((e) => getComputedStyle(e, '::before').content)).toContain("(that's me!)");
  await expect(page.locator('.hero__title .scribble--loops')).toHaveCount(0);
  await expect(page.locator('.hero__title .scribble--underline.scribble--red')).toHaveCount(1);
  await expect(page.locator('.hero__scrawl')).not.toContainText('500+');
  await expect(page.locator('.hero__line')).toHaveText(['GTM plan tofinal pixel.', 'strategy first,pixels second.', 'ideas that ship,not just shine.']);
  await expect(page.locator('.hero__note')).toHaveCount(0);
});

test('red scrawl note is readable', async ({ page }) => {
  await page.goto('/');
  const ratio = await page.locator('.hero__scrawl').evaluate((e) => {
    const lum = (c: string) => {
      const [r, g, b] = c.match(/\d+(\.\d+)?/g)!.slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const fg = lum(getComputedStyle(e).color);
    const bg = lum(getComputedStyle(document.body).backgroundColor);
    return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
  });
  expect(ratio).toBeGreaterThanOrEqual(4.5);
});

// ---- round 4: plane orbits the photo with a trail that follows it; notes take turns ----
test('the plane orbits the photo, passing behind and in front, its trail following', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const sample = () => page.evaluate(() => {
    const pl = document.querySelector<HTMLElement>('.hero__plane')!;
    return { z: getComputedStyle(pl).zIndex, t: pl.style.transform, back: document.querySelectorAll('.flight--back i').length, front: document.querySelectorAll('.flight--front i').length };
  });
  await expect.poll(async () => { const s = await sample(); return s.back + s.front; }).toBe(26);
  const seen = new Set<string>();
  const transforms = new Set<string>();
  for (let i = 0; i < 16; i++) { const s = await sample(); seen.add(s.z); transforms.add(s.t); expect(s.back + s.front).toBe(26); await page.waitForTimeout(450); }
  expect(seen).toEqual(new Set(['0', '4']));
  expect(transforms.size).toBeGreaterThan(10);
});

test('the hero notes are written out one at a time', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('.hero__line.is-on')).toHaveCount(1);
  const first = await page.locator('.hero__line.is-on').getAttribute('data-i');
  await expect.poll(() => page.locator('.hero__line.is-on').getAttribute('data-i'), { timeout: 8000 }).not.toBe(first);
});

test('the plane changes size smoothly as it goes round, never jumping', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const sizes = await page.evaluate(async () => {
    const pl = document.querySelector<HTMLElement>('.hero__plane')!;
    const out: number[] = [];
    for (let i = 0; i < 240; i++) {
      await new Promise((r) => requestAnimationFrame(r));
      const m = pl.style.transform.match(/scale\(([\d.]+)\)/);
      if (m) out.push(parseFloat(m[1]));
    }
    return out;
  });
  expect(sizes.length).toBeGreaterThan(100);
  let worst = 0;
  for (let i = 1; i < sizes.length; i++) worst = Math.max(worst, Math.abs(sizes[i] - sizes[i - 1]));
  expect(worst).toBeLessThan(0.03);
});

test('loader: the paper plane writes BM with a trail that follows it, then the page appears', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('.loader__plane')).toBeVisible();
  const shown = () => page.locator('.loader__reveal').evaluate((e) => {
    const L = (e as SVGPathElement).getTotalLength();
    return 1 - parseFloat(getComputedStyle(e).strokeDashoffset) / L;
  });
  await expect.poll(shown, { timeout: 1500 }).toBeGreaterThan(0.3);
  expect(await shown()).toBeLessThan(0.95);
  await expect(page.locator('.loader')).toBeHidden({ timeout: 2500 });
});
