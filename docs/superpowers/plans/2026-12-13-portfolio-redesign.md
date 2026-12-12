# Bipradip Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A hand-coded, cinematic, heavily animated portfolio for Bipradip Mandal that puts his work (video, photos, posters) front and centre, ready to deploy on Vercel.

**Architecture:** Static Astro site. All content lives in one typed data file (`src/data/site.ts`); the home page sections and the `/work/[slug]` pages render from it. Motion is progressive enhancement: pages are complete HTML/CSS first, then `src/scripts/motion/*` modules add GSAP/ScrollTrigger/Lenis effects, each gated by a reduced-motion check. Media is pre-processed by a Node script from a git-ignored `assets-src/` into `public/media/`.

**Tech Stack:** Astro 5 (static), TypeScript, plain CSS with custom properties, GSAP 3 + ScrollTrigger, Lenis, sharp (images), ffmpeg (video, system binary), Vitest (unit), Playwright (e2e), Lighthouse CI.

**Spec:** `docs/specs/2026-12-13-portfolio-redesign-design.md`

**Project root:** `portfolio/` (new; a git repo).

## Global Constraints

- Name/title: "Bipradip Mandal" — "Brand Marketing & Content Specialist" — Bengaluru, India.
- Email `bipradipm2001@gmail.com`; LinkedIn `https://linkedin.com/in/bipradip`.
- Roles exactly: Brand Marketing & Content Lead, Sukha Dukha Media, Sept 2024 – Present · Operations Intern, NoBroker, Jan 2024 – Jul 2024 · Founder Office Associate, Haura, Oct 2022 – Jan 2023.
- Stats exactly: 11.6x ROAS · 375% engagement growth · 150+ campaigns · 500+ creatives · 40+ brands. Experience "3 years".
- No number that is not in the resume. No invented roles or results for Ramaiah, FirstClub, Hunkal Stays.
- KSFIC page: "KSFIC, a Karnataka state government body. Meta + Google Ads." + reach +30–40% + 11.6x ROAS. No full-name expansion, no Context/Challenge prose.
- Client work credited "at Sukha Dukha Media".
- Spelling: "Premiere Pro", page titles start "Bipradip".
- Budget options: `<₹10,000`, `₹10,000 – ₹30,000`, `₹30,000 – ₹80,000`, `₹80,000 – ₹1,00,000`.
- Palette: near-black background, orange accent, white + grey two-tone display headings, film grain.
- Images ≈2000 px long edge, ~300 KB target, AVIF + WebP. Video loops 5–8 s, muted, 720p, < 3 MB, with poster frame. Never ship originals.
- `prefers-reduced-motion: reduce` → no loader, no pinning/horizontal scroll, fades only.
- < 768 px: featured track stacks vertically; no custom cursor or tilt; videos play when in view.
- Lighthouse mobile performance ≥ 85; LCP < 2.5 s.

## Review Focus

1. **Video fails or is slow to load** → poster image stays visible; no blank box, no layout jump. (Test: Task 6.)
2. **Resize / rotate while the featured track is pinned** → layout recalculates, no stuck pin or overlap. (Test: Task 6.)
3. **Keyboard-only visitor** → every project link reachable by Tab with visible focus; lightbox closes on Esc and returns focus. (Tests: Tasks 6, 7.)
4. **Contact form submit fails (offline / endpoint error)** → visible error message, typed text kept. (Test: Task 8.)
5. **Touch device with no hover** → no custom cursor, reels autoplay in view, nothing hidden behind hover. (Tests: Tasks 3, 7.)

---

## File Structure

```
portfolio/
  astro.config.mjs  package.json  tsconfig.json  vitest.config.ts  playwright.config.ts  .gitignore
  scripts/process-media.mjs          # assets-src/ → public/media/ + src/data/media.json
  assets-src/                        # git-ignored originals from Drive
  public/media/                      # processed outputs (committed)
  src/
    data/site.ts                     # all content + types
    data/media.json                  # generated manifest
    styles/tokens.css  base.css
    layouts/Base.astro               # head/SEO, nav, cursor, grain, transition overlay
    components/
      Loader.astro Hero.astro Marquee.astro Stats.astro
      FeaturedWork.astro Spread.astro
      PhotoGallery.astro PosterWall.astro ReelGrid.astro Lightbox.astro
      Timeline.astro Tools.astro Contact.astro Nav.astro Media.astro
    pages/index.astro  pages/work/[slug].astro  pages/404.astro
    scripts/
      motion/env.ts                  # reducedMotion(), isTouch(), isMobile()
      motion/smooth.ts cursor.ts transitions.ts loader.ts hero.ts
      motion/countUp.ts stats.ts featured.ts galleries.ts timeline.ts
      contact.ts lightbox.ts
  tests/unit/*.test.ts   tests/e2e/*.spec.ts
```

---

### Task 1: Scaffold, base layout, design tokens

**Files:**
- Create: everything in the root config list; `src/styles/tokens.css`, `src/styles/base.css`, `src/layouts/Base.astro`, `src/components/Nav.astro`, `src/pages/index.astro` (placeholder sections with ids `hero, proof, work, photography, design, motion, experience, tools, contact`), `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces: `<Base title: string, description: string, ogImage?: string>` layout with a `<slot/>`; CSS vars `--bg, --fg, --muted, --accent, --font-display, --font-body, --ease-out`; nav links `#work #experience #contact` and Home `/`.

- [ ] **Step 1:** `npm create astro@latest portfolio -- --template minimal --typescript strict --no-install`, then `npm i gsap lenis` and `npm i -D vitest @playwright/test sharp @lhci/cli`; `npx playwright install chromium`; `git init`; `.gitignore` includes `assets-src/`, `node_modules/`, `dist/`.
- [ ] **Step 2: Write failing e2e** `tests/e2e/smoke.spec.ts`:
  - `home has title and h1`: `expect(page).toHaveTitle(/^Bipradip Mandal/)`; `h1` contains "Brand Marketing".
  - `nav anchors exist`: each of `#work #experience #contact` resolves to an element.
  - `has film grain and dark bg`: `getComputedStyle(body).backgroundColor` luminance < 0.1.
- [ ] **Step 3:** Run `npx playwright test smoke` → FAIL.
- [ ] **Step 4:** Implement Base layout (meta description, OG tags, favicon, self-hosted display + body fonts via `@fontsource`), tokens, grain (CSS SVG-noise pseudo-element, animated `steps()` shift), Nav.
- [ ] **Step 5:** Run `npx playwright test smoke` → PASS; `npm run build` → exit 0.
- [ ] **Step 6:** Commit `chore: scaffold Astro site with base layout and tokens`.

### Task 2: Content data file

**Files:** Create `src/data/site.ts`, `tests/unit/site.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type Stat = { value: number; prefix?: string; suffix: string; label: string; decimals?: number };
  export type Project = { slug: 'ksfic'|'ramaiah'|'firstclub'|'hunkal-stays'; title: string; line: string;
    credit: 'at Sukha Dukha Media'; cover: string; loop?: string; gallery: string[];
    videos: { title: string; loop: string; poster: string; full?: string }[];
    results?: { value: string; label: string }[] };
  export type Role = { title: string; company: string; dates: string; bullets: string[] };
  export const profile, stats: Stat[], projects: Project[], photos: string[], posters: string[],
    reels: Project['videos'], roles: Role[], tools: { name: string; use: string; icon: string }[],
    budgets: string[], marquee: string[];
  ```
  Media fields are keys into `media.json` (Task 4), not paths.

- [ ] **Step 1: Failing tests** in `site.test.ts`:
  - `stats match resume`: values/suffixes equal `[11.6 'x' ROAS, 375 '%', 150 '+', 500 '+', 40 '+']` in that order.
  - `roles match resume`: exact titles/companies/dates from Global Constraints, in that order.
  - `projects order and slugs`: `['ksfic','ramaiah','firstclub','hunkal-stays']`; only `ksfic` has `results`, equal to `[{value:'30–40%',label:'more digital reach'},{value:'11.6x',label:'ROAS'}]`.
  - `ksfic line`: `"KSFIC, a Karnataka state government body. Meta + Google Ads."`.
  - `no typos`: `JSON.stringify(all exports)` does not match `/Premire|BIpradip/`.
  - `budgets` equal the four strings in Global Constraints.
- [ ] **Step 2:** `npx vitest run site` → FAIL.
- [ ] **Step 3:** Write `site.ts`. Role bullets from resume v3 (`~/Documents/BPRO/Bipradip Mandal Resume v3 (1).docx`). Tools: Photoshop, Lightroom, Premiere Pro, Illustrator, InDesign, Figma, Claude Code, Midjourney, Firefly. Project lines: Ramaiah "Admission ad series — Commerce, Humanities, Masters, Science.", FirstClub "Product video series.", Hunkal Stays "Hospitality brand film." Media keys may be placeholders until Task 4.
- [ ] **Step 4:** `npx vitest run site` → PASS.
- [ ] **Step 5:** Commit `feat: add typed site content`.

### Task 3: Motion core — env, smooth scroll, cursor, page transitions

**Files:** Create `src/scripts/motion/{env,smooth,cursor,transitions}.ts`; modify `Base.astro`; tests `tests/unit/env.test.ts`, `tests/e2e/motion-core.spec.ts`

**Interfaces:**
- Produces: `reducedMotion(): boolean`, `isTouch(): boolean`, `isMobile(): boolean` (width < 768); `initSmooth(): Lenis | null` (null when reduced motion; wires `lenis.on('scroll', ScrollTrigger.update)`); `initCursor(): void` (adds `.cursor`; reads `data-cursor="View|Play"` on hovered elements); `initTransitions(): void` (Astro `ClientRouter` view transitions with an orange/black wipe).

- [ ] **Step 1: Failing tests:** unit — `reducedMotion` true when `matchMedia('(prefers-reduced-motion: reduce)').matches`; `isMobile` true at 767, false at 768. e2e — desktop: `.cursor` visible and shows "View" over `[data-cursor=View]`; `hasTouch: true` context: `.cursor` absent; reduced-motion context: `html` lacks class `lenis`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Cursor = dot + ring following with GSAP `quickTo`; scales up and shows label on `[data-cursor]`.
- [ ] **Step 4:** Run `npx vitest run env && npx playwright test motion-core` → PASS.
- [ ] **Step 5:** Commit `feat: smooth scroll, custom cursor, page transitions`.

### Task 4: Media acquisition and processing

**Files:** Create `scripts/process-media.mjs`, `src/data/media.json` (generated), `tests/unit/media.test.ts`, `tests/fixtures/{sample.jpg,sample.mp4}`

**Interfaces:**
- Produces: `media.json` = `Record<string, { type:'image', avif: string, webp: string, w: number, h: number } | { type:'video', mp4: string, webm: string, poster: string, w: number, h: number }>`; keys are `<folder>/<slug>` (e.g. `photo/dsc04920`, `reel/ramaiah-commerce`).
- CLI: `node scripts/process-media.mjs [--src assets-src] [--out public/media]`.

- [ ] **Step 1: Failing test** `media.test.ts` (runs script on fixtures into a temp dir): image outputs ≤ 2000 px long edge and webp ≤ 400 KB; video output ≤ 8 s (via `ffprobe`), no audio stream, height 720, ≤ 3 MB, poster file exists; manifest has both keys.
- [ ] **Step 2:** `npx vitest run media` → FAIL.
- [ ] **Step 3:** Implement with sharp (resize, `avif({quality:50})`, `webp({quality:72})`) and ffmpeg (`-ss <start> -t 6 -an -vf scale=-2:720 -c:v libx264 -crf 28 -preset slow` + VP9 webm + poster at the start frame). Loop start time from optional `assets-src/clips.json` `{ "<file>": startSeconds }`, default 2 s.
- [ ] **Step 4:** `npx vitest run media` → PASS.
- [ ] **Step 5: Acquire originals** into `assets-src/{photo,poster,reel,ksfic,portrait}/` from the Drive folders in spec §8 (Drive connector `download_file_content` or browser download). Selection: 12 photos, 12 posters, KSFIC 8 photos + Power Show, reels: Ramaiah ×4, FirstClub ×6, Hunkal Stays, Care, Club House, Grocery Swap, Yoga, 4 product reels, 2D/3D/Typography motion pieces. Portrait from current site.
- [ ] **Step 6:** `node scripts/process-media.mjs` → `public/media/` total < 80 MB; update media keys in `site.ts`; `npx vitest run` → PASS.
- [ ] **Step 7:** Commit `feat: media pipeline and processed assets`.

### Task 5: Loader, hero, marquee, stats

**Files:** Create `Loader.astro, Hero.astro, Marquee.astro, Stats.astro, Media.astro`, `src/scripts/motion/{loader,hero,countUp,stats}.ts`; tests `tests/unit/countUp.test.ts`, `tests/e2e/hero.spec.ts`

**Interfaces:**
- Consumes: `profile, stats, marquee` (Task 2); `media.json` (Task 4); `reducedMotion` (Task 3).
- Produces: `<Media key: string, alt: string, loading?: 'eager'|'lazy', loop?: boolean>` → `<picture>` or `<video muted playsinline loop preload="none" poster>`; `formatStat(s: Stat, t: number): string` (t 0..1); `initLoader(): Promise<void>` (resolves immediately if reduced motion or `sessionStorage.seenLoader`).

- [ ] **Step 1: Failing tests:** unit — `formatStat({value:11.6,decimals:1,suffix:'x'},1)==='11.6x'`, `formatStat({value:150,prefix:'',suffix:'+'},0)==='0+'`, `(…,0.5)==='75+'`. e2e — after scroll into `#proof`, texts equal `11.6x, 375%, 150+, 500+, 40+` within 3 s; loader gone ≤ 2 s on first visit, absent on reload in same session, absent with reduced motion; marquee contains "Paid Media"; h1 is fully visible with reduced motion on first paint.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Loader: letter stagger then curtain `yPercent:-100`, ≈1.5 s total. Hero: line-mask reveal; portrait with SVG dashed orbit (`stroke-dashoffset` loop) and 4 icons on `MotionPathPlugin`. Marquee: CSS keyframes, duplicated content, pauses on hover. Stats: ScrollTrigger `once:true` tween calling `formatStat`; final values present in HTML (no-JS correct).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: loader, hero, marquee and stats`.

### Task 6: Featured work track and project pages

**Files:** Create `FeaturedWork.astro, Spread.astro`, `src/pages/work/[slug].astro`, `src/scripts/motion/featured.ts`; test `tests/e2e/work.spec.ts`

**Interfaces:**
- Consumes: `projects` (Task 2), `<Media>` (Task 5), `isMobile, reducedMotion` (Task 3).
- Produces: `initFeatured(): () => void` (returns cleanup); spreads are `<a href="/work/{slug}" data-cursor="View">`.

- [ ] **Step 1: Failing tests:**
  - desktop 1440×900: `#work` has 4 spreads in order KSFIC, Ramaiah, FirstClub, Hunkal Stays; scrolling 3 viewports moves the track (`transform` x changes); each shows "at Sukha Dukha Media".
  - mobile 375×812 and reduced motion: spreads stack (each spread's `boundingBox().x` ≈ same); `document.documentElement.scrollWidth <= innerWidth`.
  - resize 1440→800→1440 while pinned: after `waitForTimeout(500)`, no spread overlaps `#photography` (Review Focus 2).
  - keyboard: Tab reaches all 4 spread links with visible `:focus-visible` outline; focusing a spread scrolls it into view (Review Focus 3).
  - video blocked (`page.route('**/*.mp4', r=>r.abort())`): spread still shows poster `<img>`/poster attr with non-zero size (Review Focus 1).
  - `/work/ksfic` shows the exact KSFIC line, "30–40%" and "11.6x"; `/work/ramaiah` has 4 videos and no element matching `/ROAS|%/`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement: `gsap.matchMedia()` — desktop & motion OK: pin `#work`, `x: -(track.scrollWidth - innerWidth)`, `scrub: 1`, `invalidateOnRefresh: true`; else plain stacked layout. Spread loops play on `mouseenter` / in-view on touch. Project page template: hero media → line → results (if any) as huge numbers → gallery/videos → "Next project" link (wraps).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: horizontal featured work and project pages`.

### Task 7: Photography, poster wall, reels + lightbox

**Files:** Create `PhotoGallery.astro, PosterWall.astro, ReelGrid.astro, Lightbox.astro`, `src/scripts/motion/galleries.ts`, `src/scripts/lightbox.ts`; test `tests/e2e/galleries.spec.ts`

**Interfaces:**
- Consumes: `photos, posters, reels` (Task 2), `<Media>`, env helpers.
- Produces: `openLightbox(opts: {type:'image'|'video'|'embed', src: string, title: string}): void`, `closeLightbox(): void`; reel tiles `data-cursor="Play"`.

- [ ] **Step 1: Failing tests:** 12 photos, 12 posters, reels count = `reels.length`; desktop hover on a reel → its `video.paused === false`; touch context: reel in view plays without hover (Review Focus 5); click reel → `[role=dialog]` visible, focus inside; Esc closes and focus returns to the tile (Review Focus 3); poster hover changes `transform` (desktop only); all images have non-empty `alt`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement: photos scale 1.15→1 on scroll (scrub); posters staggered reveal + `rotateX/rotateY` ≤ 8° toward cursor; reels `IntersectionObserver` pause when off-screen. Lightbox: `<dialog>`, plays the `full` embed if present else the loop with controls.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: photo, poster and reel galleries with lightbox`.

### Task 8: Timeline, tools, contact, 404, SEO

**Files:** Create `Timeline.astro, Tools.astro, Contact.astro`, `src/pages/404.astro`, `src/scripts/motion/timeline.ts`, `src/scripts/contact.ts`, `src/config.ts`; test `tests/e2e/rest.spec.ts`

**Interfaces:**
- Consumes: `roles, tools, budgets, profile` (Task 2).
- Produces: `src/config.ts` → `export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/REPLACE_ME'`; `submitContact(form: HTMLFormElement): Promise<'ok'|'error'>`.

- [ ] **Step 1: Failing tests:** timeline lists 3 roles in order with exact titles/dates; line element height grows with scroll; tools include "Premiere Pro"; budget `<select>` options equal the four strings; submit with mocked 200 → "Thanks" message and form reset; mocked 500 or `route.abort()` → error message shown and the typed name/message still in fields (Review Focus 4); required fields block empty submit; "Copy email" puts `bipradipm2001@gmail.com` on clipboard and shows "Copied"; `/nope` returns the styled 404 with a link home.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Timeline: SVG line `scaleY` scrubbed; entries fade/slide in. Tools: staggered pop-in + slow float. Contact: huge two-tone heading, `fetch` POST `Accept: application/json`, magnetic submit button (desktop only). SEO: per-page title/description, OG image `public/og.jpg` (1200×630), `sitemap` via `@astrojs/sitemap`.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: timeline, tools, contact form, 404 and SEO`.

### Task 9: Performance and visual QA

**Files:** Create `lighthouserc.json`; modify any component needing fixes.

- [ ] **Step 1:** `lighthouserc.json` asserting mobile `categories:performance >= 0.85`, `largest-contentful-paint <= 2500`, `categories:accessibility >= 0.9` on `/` and `/work/ksfic`.
- [ ] **Step 2:** `npm run build && npx lhci autorun` → record result; fix until PASS (lazy-load below-fold media, `preload` hero portrait, `fetchpriority=high`, defer GSAP plugins not used above the fold).
- [ ] **Step 3:** `npx playwright test && npx vitest run` → all PASS.
- [ ] **Step 4:** Visual pass in the browser pane at 1440×900, 375×812, and with reduced motion: screenshot each home section and one project page; fix any overlap, unreadable text or jank.
- [ ] **Step 5:** Commit `perf: meet Lighthouse targets and visual QA`.
- [ ] **Step 6:** Hand off to Bipradip for deploy: he creates Formspree form (paste ID into `src/config.ts`) and Vercel/GitHub accounts; then push and import to Vercel.
