import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// The live site sends these from dist/_headers (written at build time). astro preview doesn't read that file,
// so here each page is served with the same policy to prove nothing on the site breaks under it.
function policy(): string {
  const txt = readFileSync('dist/_headers', 'utf8');
  const line = txt.split('\n').find((l) => l.trim().startsWith('Content-Security-Policy:'));
  return line!.split(':').slice(1).join(':').trim();
}

test('the build writes a strict content security policy', () => {
  const csp = policy();
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).toContain("object-src 'none'");
  expect(csp).toMatch(/script-src 'self'( 'sha256-[A-Za-z0-9+/=]+')+;/);
  expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/);
});

for (const path of ['/', '/work/ksfic/', '/work/hunkal-stays/', '/nope/']) {
  test(`nothing on ${path} is blocked by the security policy`, async ({ page }) => {
    const csp = policy();
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const res = await route.fetch();
      await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': csp } });
    });
    const blocked: string[] = [];
    page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) blocked.push(m.text()); });
    await page.goto(path);
    await page.evaluate(() => document.addEventListener('securitypolicyviolation', (e) => console.error('Refused to load ' + e.blockedURI + ' ' + e.violatedDirective)));
    for (let i = 0; i < 25; i++) { await page.mouse.wheel(0, 900); await page.waitForTimeout(40); }
    await page.waitForTimeout(500);
    if (path === '/') {
      // a page change through the router still runs its scripts
      await page.goto('/work/firstclub/');
      await expect(page.locator('.did__item').first()).toBeVisible();
    }
    expect(blocked).toEqual([]);
  });
}

test('form fields have length limits', async ({ page }) => {
  await page.goto('/');
  for (const [sel, max] of [['input[name=name]', 100], ['input[name=email]', 200], ['textarea[name=message]', 4000]] as const) {
    expect(Number(await page.locator(`#contact ${sel}`).getAttribute('maxlength'))).toBe(max);
  }
});
