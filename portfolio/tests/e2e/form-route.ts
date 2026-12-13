import type { Page, Route } from '@playwright/test';

/** Stands in for Netlify Forms: catches the contact form's POST to the page, lets every other request through. */
export const routeForm = (page: Page, handler: (r: Route) => unknown) =>
  page.route((u) => u.pathname === '/', (r) => (r.request().method() === 'POST' ? handler(r) : r.fallback()));
