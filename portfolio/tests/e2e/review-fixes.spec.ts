import { test, expect, type Page } from '@playwright/test';
import { routeForm } from './form-route';

// Fixes from the final round-2 review.
test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('seenLoader', '1')); });
const offs = (page: Page) => page.evaluate(() => [
  parseFloat(document.querySelector('.ribbon__t1')!.getAttribute('startOffset') || '0'),
  parseFloat(document.querySelector('.ribbon__t2')!.getAttribute('startOffset') || '0'),
]);

test('hero marks replay when the hero scrolls back into view', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const sel = page.locator('.hero .sel');
  const loop = page.locator('.hero .scribble--underline path');
  await expect(sel).toHaveClass(/is-in/, { timeout: 4000 });
  await expect.poll(() => loop.evaluate((p) => getComputedStyle(p).strokeDashoffset), { timeout: 4000 }).toBe('0px');
  await page.evaluate(() => window.scrollTo(0, 3000));
  await expect(sel).not.toHaveClass(/is-in/, { timeout: 3000 });
  await expect.poll(() => loop.evaluate((p) => getComputedStyle(p).strokeDashoffset)).toBe('1px');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(sel).toHaveClass(/is-in/, { timeout: 3000 });
  await expect.poll(() => loop.evaluate((p) => getComputedStyle(p).strokeDashoffset), { timeout: 4000 }).toBe('0px');
});

test.describe('reduced motion ribbon resize', () => {
  test.use({ reducedMotion: 'reduce' });
  test('over-crossing text stays aligned after resizing from phone to desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const [a1, a2] = await offs(page);
    await page.setViewportSize({ width: 600, height: 900 });
    await page.goto('/');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);
    const [b1, b2] = await offs(page);
    expect(b1 - b2).toBeCloseTo(a1 - a2, 0);
    expect(b1 - b2).toBeGreaterThan(100);
  });
});

test('ribbon wraps by the true repeat length, so it never jumps', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.waitForTimeout(500);
  const [unit, real] = await page.evaluate(() => {
    const svg = document.querySelector('svg.ribbon')!;
    const t1 = document.querySelector<SVGTextPathElement>('.ribbon__t1')!;
    const phrase = t1.dataset.phrase!;
    const probe = (s: string) => { const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('class', 'ribbon__probe'); t.textContent = s; svg.append(t); const l = t.getComputedTextLength(); t.remove(); return l; };
    return [parseFloat((svg as SVGElement).dataset.unit!), probe(phrase + phrase + 'X') - probe(phrase + 'X')];
  });
  expect(Math.abs(unit - real)).toBeLessThan(0.5);
});

test('ribbon stops drifting while it is off screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 4000));
  await page.waitForTimeout(600);
  const [a] = await offs(page);
  await page.waitForTimeout(500);
  const [b] = await offs(page);
  expect(b).toBe(a);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  const [c] = await offs(page);
  await page.waitForTimeout(400);
  expect((await offs(page))[0]).not.toBe(c);
});

test('visitors can still select text to copy it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const p = page.locator('.hero__tagline');
  await p.dblclick();
  expect((await page.evaluate(() => getSelection()!.toString())).trim().length).toBeGreaterThan(0);
  const box = (await p.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.2, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.8, box.y + 10, { steps: 8 });
  await page.mouse.up();
  expect((await page.evaluate(() => getSelection()!.toString())).length).toBeGreaterThan(5);
});

test.describe('touch tablet', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 1180, height: 820 } });
  test('no sticky notes about the pencil or hovering', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.sticky').first()).toBeHidden();
    for (const s of await page.locator('.sticky').all()) await expect(s).toBeHidden();
  });
});

for (const w of [1400, 1440]) {
  test(`margin lines clear the photos and content at ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto('/');
    await page.locator('#photography .photo').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      const m = document.querySelector('.paper-margin')!;
      if (getComputedStyle(m).display === 'none') return { right: 0, left: 1 };
      const mr = m.getBoundingClientRect().left + Math.max(
        document.querySelector('.margin-progress')!.getBoundingClientRect().right - m.getBoundingClientRect().left,
        parseFloat(getComputedStyle(m, '::after').left) + parseFloat(getComputedStyle(m, '::after').width));
      const lefts = [...document.querySelectorAll('.photo, .print, .tool')].map((e) => e.getBoundingClientRect().left);
      return { right: mr, left: Math.min(...lefts) };
    });
    expect(r.right + 3).toBeLessThanOrEqual(r.left);
  });
}

test('the footer link gets the pen underline too', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const a = page.locator('.footer a');
  await a.scrollIntoViewIfNeeded();
  await a.hover();
  await expect.poll(() => a.evaluate((e) => getComputedStyle(e, '::after').clipPath)).toBe('inset(0px)');
});

for (const rm of ['no-preference', 'reduce'] as const) {
  test(`after sending, focus moves to the confirmation (${rm})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: rm });
    await routeForm(page, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
    await page.goto('/');
    await page.locator('#contact form').scrollIntoViewIfNeeded();
    await page.fill('input[name=name]', 'Asha');
    await page.fill('input[name=email]', 'asha@example.com');
    await page.selectOption('select[name=budget]', { index: 1 });
    await page.fill('textarea[name=message]', 'A launch.');
    await page.focus('.form__submit');
    await page.keyboard.press('Enter');
    await expect(page.locator('.form__sent')).toBeVisible({ timeout: 3000 });
    await expect.poll(() => page.evaluate(() => document.activeElement?.className ?? '')).toContain('form__status');
  });
}
