import { test, expect } from '@playwright/test';
import { routeForm } from './form-route';
import { budgets } from '../../src/data/site';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('seenLoader', '1'));
});

test('timeline lists the three roles in order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#experience .role__title')).toHaveText(['Brand Marketing & Content Lead', 'Operations Intern', 'Founder Office Associate']);
  await expect(page.locator('#experience .role__dates')).toHaveText(['Sept 2024 – Present', 'Jan 2024 – Jul 2024', 'Oct 2022 – Jan 2023']);
  await expect(page.locator('#experience')).toContainText('3 years');
});

test('timeline line grows with scroll', async ({ page }) => {
  await page.goto('/');
  const line = page.locator('#experience .timeline__progress');
  await page.locator('#experience').evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - innerHeight * 0.6));
  await page.waitForTimeout(800);
  const a = await line.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).d);
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(1200);
  const b = await line.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).d);
  expect(b).toBeGreaterThan(a);
});

test('tools include Premiere Pro', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#tools')).toContainText('Premiere Pro');
  await expect(page.locator('#tools .tool')).toHaveCount(20);
});

test('budget options are exact', async ({ page }) => {
  await page.goto('/');
  const opts = await page.locator('#contact select[name="budget"] option:not([disabled])').allTextContents();
  expect(opts).toEqual(budgets);
});

const fill = async (page: any) => {
  await page.fill('#contact [name="name"]', 'Asha Rao');
  await page.fill('#contact [name="email"]', 'asha@example.com');
  await page.selectOption('#contact select[name="budget"]', { index: 2 });
  await page.fill('#contact [name="message"]', 'Need a brand film.');
};

test('submit success shows thanks and resets form', async ({ page }) => {
  await routeForm(page, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
  await page.goto('/');
  await fill(page);
  await page.click('#contact button[type="submit"]');
  await expect(page.locator('#contact .form__status')).toContainText('Thanks');
  await expect(page.locator('#contact [name="name"]')).toHaveValue('');
});

for (const [label, handler] of [
  ['server error', (r: any) => r.fulfill({ status: 500, body: 'x' })],
  ['offline', (r: any) => r.abort()],
] as const) {
  test(`submit ${label} shows error and keeps text`, async ({ page }) => {
    await routeForm(page, handler);
    await page.goto('/');
    await fill(page);
    await page.click('#contact button[type="submit"]');
    await expect(page.locator('#contact .form__status')).toContainText(/couldn.t send/i);
    await expect(page.locator('#contact [name="name"]')).toHaveValue('Asha Rao');
    await expect(page.locator('#contact [name="message"]')).toHaveValue('Need a brand film.');
  });
}

test('empty submit is blocked by required fields', async ({ page }) => {
  let hit = false;
  await routeForm(page, (r) => { hit = true; r.fulfill({ status: 200, body: '{}' }); });
  await page.goto('/');
  await page.click('#contact button[type="submit"]');
  await page.waitForTimeout(300);
  expect(hit).toBe(false);
  expect(await page.locator('#contact [name="name"]').evaluate((e: HTMLInputElement) => e.validity.valueMissing)).toBe(true);
});

test('copy email', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.locator('#contact .copy-email').click();
  await expect(page.locator('#contact .copy-email')).toContainText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('bipradipm2001@gmail.com');
});

test('404 page is styled with a link home', async ({ page }) => {
  const res = await page.goto('/nope');
  expect(res!.status()).toBe(404);
  await expect(page).toHaveTitle(/^Bipradip/);
  await expect(page.locator('main a[href="/"]')).toBeVisible();
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe('rgb(246, 243, 234)');
});

test('SEO: og image, description, sitemap', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og\.jpg$/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
  expect((await request.get('/og.jpg')).status()).toBe(200);
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
});

test('nav link to #experience from home scrolls past pinned track', async ({ page }) => {
  await page.goto('/');
  await page.locator('nav a[href="/#experience"]').click();
  await page.waitForTimeout(2000);
  const top = await page.locator('#experience').evaluate((e) => e.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThan(120);
});

test('tools show real logos', async ({ page }) => {
  await page.goto('/');
  const imgs = page.locator('#tools .tool img');
  await expect(imgs).toHaveCount(20);
  await page.locator('#tools').scrollIntoViewIfNeeded();
  await imgs.evaluateAll((els: HTMLImageElement[]) => els.forEach((im) => { im.loading = 'eager'; }));
  for (let i = 0; i < 20; i++) {
    await expect.poll(() => imgs.nth(i).evaluate((im: HTMLImageElement) => im.complete && im.naturalWidth > 0)).toBe(true);
    await expect(imgs.nth(i)).toHaveAttribute('alt', '');
  }
  await expect(page.locator('#tools .tool__icon')).toHaveCount(0);
});

test('contact sits on a torn page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#contact .torn-edge').first()).toBeAttached();
  expect(await page.locator('#contact .form').evaluate((f) => getComputedStyle(f).backgroundColor)).toBe('rgb(255, 253, 248)');
});

test('tools come in five labelled groups', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#tools .tools__group h3')).toHaveText(['Design', 'Video & audio', 'AI', 'Marketing', 'Team']);
});

test('tools are paper cards: no dark edges, they lift on hover', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const tool = page.locator('#tools .tool').first();
  await tool.scrollIntoViewIfNeeded();
  const st = await tool.evaluate((e) => { const c = getComputedStyle(e); return { outline: c.outlineStyle, border: c.borderTopWidth, shadow: c.boxShadow, bg: c.backgroundImage }; });
  expect(st.outline).toBe('none');
  expect(st.border).toBe('0px');
  expect(st.shadow).not.toMatch(/rgba\(21, 21, 21, 0\.8/);
  expect(st.bg).toContain('feTurbulence');
  await tool.hover();
  await expect.poll(() => tool.evaluate((e) => getComputedStyle(e).transform)).not.toBe('none');
});

// ---- round 2: contact ----
for (const w of [1024, 1280, 1440, 375]) {
  test(`let's talk is fully visible above the form's corner at ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto('/');
    await page.locator('#contact form').scrollIntoViewIfNeeded();
    const note = page.locator('.contact__note');
    await expect(note).toBeVisible();
    const n = (await note.boundingBox())!;
    const form = (await page.locator('#contact form').boundingBox())!;
    expect(n.x).toBeGreaterThanOrEqual(form.x - 30);
    expect(n.y + n.height * 0.55).toBeLessThanOrEqual(form.y);
    // nothing sits on top of the words
    const top = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('.contact__note, form, .contact__grid > div') ?.className.baseVal ?? document.elementFromPoint(x, y)?.className, [n.x + n.width * 0.3, n.y + n.height * 0.45]);
    expect(String(top)).not.toMatch(/form|field/);
  });
}

test("let's talk writes itself on a loop", async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => page.locator('.talk__t').evaluate((e) => { const a = getComputedStyle(e); return [a.animationName, a.animationIterationCount]; })).toEqual(['talk-write', 'infinite']);
});

const fillForm = async (page) => {
  await page.fill('input[name=name]', 'Asha');
  await page.fill('input[name=email]', 'asha@example.com');
  await page.selectOption('select[name=budget]', { index: 1 });
  await page.fill('textarea[name=message]', 'A launch campaign.');
};

test('a sent message folds into a paper plane and says sent!', async ({ page }) => {
  await routeForm(page, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
  await page.goto('/');
  await page.locator('#contact form').scrollIntoViewIfNeeded();
  await fillForm(page);
  await page.click('.form__submit');
  await expect(page.locator('#contact form')).toHaveClass(/is-sent/);
  await expect(page.locator('.form__sent')).toBeVisible({ timeout: 3000 });
  await expect(page.locator('.form__sent')).toHaveText('sent!');
  await expect(page.locator('.form__status')).toContainText("Thanks");
});

test('a failed send keeps the form, no plane', async ({ page }) => {
  await routeForm(page, (r) => r.fulfill({ status: 500, body: '{}' }));
  await page.goto('/');
  await page.locator('#contact form').scrollIntoViewIfNeeded();
  await fillForm(page);
  await page.click('.form__submit');
  await expect(page.locator('.form__status')).toHaveClass(/is-error/);
  await expect(page.locator('#contact form')).not.toHaveClass(/is-sent/);
  await expect(page.locator('textarea[name=message]')).toBeVisible();
});

test('contact has WhatsApp and LinkedIn buttons with their app icons', async ({ page }) => {
  await page.goto('/');
  const wa = page.locator('#contact a.social--wa');
  await expect(wa).toHaveAttribute('href', /^https:\/\/wa\.me\/919732355504\?text=/);
  await expect(wa.locator('svg.social__icon')).toHaveCount(1);
  const li = page.locator('#contact a.social--li');
  await expect(li).toHaveAttribute('href', 'https://www.linkedin.com/in/bipradip-mandal/');
  await expect(li.locator('svg.social__icon')).toHaveCount(1);
  const [a, b] = await Promise.all([wa.boundingBox(), li.boundingBox()]);
  expect(Math.abs(a!.y - b!.y)).toBeLessThan(4);
});

test('the contact form is set up for Netlify Forms and posts the fields urlencoded', async ({ page }) => {
  let body = '';
  await routeForm(page, (r) => { body = r.request().postData() ?? ''; return r.fulfill({ status: 200, body: 'ok' }); });
  await page.goto('/');
  const form = page.locator('#contact form');
  await expect(form).toHaveAttribute('data-netlify', 'true');
  await expect(form).toHaveAttribute('name', 'contact');
  await fill(page);
  await page.click('#contact button[type="submit"]');
  await expect(page.locator('#contact .form__status')).toContainText('Thanks');
  const q = new URLSearchParams(body);
  expect(q.get('form-name')).toBe('contact');
  expect(q.get('name')).toBe('Asha Rao');
  expect(q.get('bot-field')).toBe('');
});
