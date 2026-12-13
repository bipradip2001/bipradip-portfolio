import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true });

// Small text links get an invisible tap area around them: a tap 10px off the text still hits the link.
for (const [path, sel] of [['/', '.nav__logo'], ['/', '.footer a'], ['/work/ksfic/', '.project__back']] as const) {
  test(`${sel} on ${path} is easy to tap`, async ({ page }) => {
    await page.goto(path);
    const link = page.locator(sel).first();
    await link.scrollIntoViewIfNeeded();
    const hit = await link.evaluate((a) => {
      const r = a.getBoundingClientRect();
      const at = (x: number, y: number) => { const e = document.elementFromPoint(x, y); return !!e && (e === a || a.contains(e)); };
      return { above: at(r.left + r.width / 2, r.top - 10), below: at(r.left + r.width / 2, r.bottom + 10), left: at(r.left - 8, r.top + r.height / 2) };
    });
    expect(hit).toEqual({ above: true, below: true, left: true });
  });
}
