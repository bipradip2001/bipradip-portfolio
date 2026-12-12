# Notebook Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the whole portfolio as a white-paper notebook, with the "Good Ads Matter" poster as the hero, and fix the BM glitch, photo gaps, tool icons, em dashes and live dot.

**Architecture:** The existing Astro site in `portfolio/`.
- A new token palette and paper base live in the global styles.
- Hand-drawn pieces (scribbles, tape, torn edges) are small reusable Astro components.
- One motion script draws scribbles in on scroll.
- Each section is then restyled in turn using those pieces.
- Data stays in `src/data/site.ts`; media goes through the existing `npm run media` pipeline.

**Tech Stack:** Astro 7, TypeScript, plain CSS custom properties, GSAP + ScrollTrigger, Lenis, sharp, Vitest, Playwright, @lhci/cli, @fontsource.

**Spec:** `docs/superpowers/specs/2026-12-13-notebook-redesign-design.md`

## Global Constraints

- Work on branch `notebook-redesign`. Nothing reaches `main` (which auto-deploys) until Bipradip approves.
- Commits carry no Co-Authored-By line. The author is Bipradip Mandal (already set in the repo's git config).
- Palette:
  - paper `#f6f3ea`, grid lines `#e4dfd1` every 22px
  - paper-2 `#fffdf8`
  - ink `#151515`
  - pencil `#6b6761`
  - margin `#f2a7a0`
  - marker `#ffd84a`
  - accent `#ff6a1a`
  - mat `#1f3b33`
- Fonts:
  - Space Grotesk (display) and Inter Tight (body) stay.
  - Add Caveat (handwriting) and Permanent Marker (rare annotations).
  - Self-host all of them via @fontsource.
- At most two hand-drawn annotations (scribble or handwritten note) per section. They must never cover text or media content.
- All decorative SVG and tape is `aria-hidden="true"`.
- With reduced motion, scribbles render fully drawn and no loader plays.
- No "—" (U+2014) in any rendered text, `<title>` or meta.
  - Eyebrows use the form "03 / through the lens".
  - In sentences, use a comma or colon instead.
  - En dashes in budget ranges stay.
- Copy is unchanged apart from em dashes.
- Lighthouse mobile thresholds stay at performance ≥ 0.85, LCP ≤ 2500 ms, accessibility ≥ 0.9.
- The poster image is used as supplied: no crop, no edits. Source: `assets-src/portrait/good-ads-matter.webp`, copied from Bipradip's upload.

## Review Focus

1. **Double clicks or fast repeat clicks on any nav link,** not just BM. The wipe must never stay over the page. Test in Task 4 covers the "Work" link too.
2. **Photos with extreme aspect ratios** (very tall posters, wide interiors) in the masonry. Nothing may be cropped or leave gaps. Test in Task 6 checks every photo's rendered ratio against its natural ratio.
3. **Narrow phones (360px):**
   - The tilted poster, tape and scribbles must not cause horizontal scroll.
   - Test in Task 3 asserts `scrollWidth <= innerWidth` at 360px on `/` and `/work/ksfic`.
4. **Returning via back/forward after a page change:**
   - Scribbles already in view must still appear drawn, not stuck at zero.
   - Test in Task 2 navigates away and back, then checks the stroke offset.
5. **Contrast of pencil text and handwriting on paper:**
   - Handwriting is thin.
   - Test in Task 1 asserts that `.hand` text colour has a ≥ 4.5 contrast ratio on paper.

---

### Task 1: Branch, palette, fonts and paper base

**Files:**
- Modify:
  - `portfolio/src/styles/tokens.css`
  - `portfolio/src/styles/base.css`
  - `portfolio/src/layouts/Base.astro`
  - `portfolio/package.json`
- Test:
  - `portfolio/tests/e2e/smoke.spec.ts`
  - `portfolio/tests/e2e/rest.spec.ts`
  - `portfolio/tests/e2e/a11y.spec.ts`

**Interfaces:**
- Produces:
  - CSS tokens `--paper`, `--paper-2`, `--ink`, `--pencil`, `--grid`, `--margin`, `--marker`, `--accent`, `--mat`, `--font-hand`, `--font-marker`.
  - Existing token names `--bg`, `--fg`, `--muted`, `--muted-2` and `--line` are kept but re-pointed to the paper values: `--bg: var(--paper)`, `--fg: var(--ink)`, `--muted-2: var(--pencil)`, and `--line: rgba(21,21,21,.18)`. This means untouched components don't break.
  - Utility classes `.hand` (Caveat) and `.marker-font` (Permanent Marker).
  - Highlight classes `.hl` (yellow marker band) and `.hl-o` (orange band).
  - `.paper-margin`, which provides the red margin line and binder holes on desktop (≥ 900px), drawn as a fixed decorative layer in Base.

- [ ] **Step 1:** Run `git switch -c notebook-redesign` from the repo root.
- [ ] **Step 2: Update the tests.**
  - In smoke, replace the "has film grain and dark bg" test with `paper background with grid`:
    - The body background colour is `rgb(246, 243, 234)`.
    - The body `background-image` contains `linear-gradient`.
  - In rest.spec's 404 test, expect `rgb(246, 243, 234)`.
  - In a11y, add `handwriting has AA contrast on paper`. It computes the ratio of `.hand` (first on `/`) colour against the body background and expects it to be `>= 4.5`.
  - Change the `.dim` test threshold to `>= 3` (it stays as is).
- [ ] **Step 3:** Run `npx playwright test smoke rest a11y`. Expected: the new bg and handwriting tests FAIL.
- [ ] **Step 4: Implement.**
  - Install the fonts with `npm i @fontsource/caveat @fontsource/permanent-marker` and import them in Base.astro (Caveat weights 500 and 700).
  - Set the tokens and the paper grid background on `body`.
  - Remove the film-grain layer: delete the `.grain` element and its CSS.
  - Add the `.paper-margin` layer and the `.hl`, `.hl-o`, `.hand` and `.marker-font` classes.
  - The `.hand` colour is `--ink` or `--pencil`.
- [ ] **Step 5:** Run `npx playwright test smoke rest a11y`. Expected: PASS.
- [ ] **Step 6:** Commit with `git commit -am "feat: paper palette, fonts and notebook base"`.

### Task 2: Hand-drawn primitives and scribble draw-in

**Files:**
- Create:
  - `portfolio/src/components/Scribble.astro`
  - `portfolio/src/components/Tape.astro`
  - `portfolio/src/components/TornEdge.astro`
  - `portfolio/src/scripts/motion/scribbles.ts`
- Modify: `portfolio/src/layouts/Base.astro`, to call `initScribbles()` on `astro:page-load`.
- Test: `portfolio/tests/e2e/notebook.spec.ts` (new)

**Interfaces:**
- Produces:
  - `<Scribble kind="circle" | "arrow" | "underline" | "loop" color?="accent" | "ink" | "marker" class? style? />`
    - Renders an inline `<svg class="scribble scribble--{kind}" aria-hidden="true">`.
    - The path carries `pathLength="1"`.
  - `<Tape tone="yellow" | "orange" | "clear" angle?={number} class? style? />`, rendering `<span class="tape tape--{tone}" aria-hidden="true">`.
  - `<TornEdge position="top" | "bottom" fill?="paper-2" />`, an SVG zigzag edge that sits at the section's top or bottom.
  - `initScribbles(): void` in `scribbles.ts`.
    - Each `.scribble path` starts at `stroke-dasharray: 1`, `stroke-dashoffset: 1` (only under `html.motion`).
    - When its svg enters the viewport, it animates to offset 0 over 0.9s with ScrollTrigger, once.
    - With reduced motion, it sets offset 0 immediately.
    - Elements already above the fold on init are drawn at once.

- [ ] **Step 1: Write `tests/e2e/notebook.spec.ts`.**
  - `scribbles draw in when scrolled into view`:
    - On `/`, the first `.hero .scribble path` has a computed `stroke-dashoffset` of `0px` within 2s.
    - Scroll to `#stats`; within 2s, every `#stats .scribble path` reaches `0px`.
  - `scribbles are drawn immediately with reduced motion`:
    - Uses `test.use({ reducedMotion: 'reduce' })`.
    - On `/`, all `.scribble path` dash offsets are `0px` without scrolling.
  - `scribbles survive back navigation`:
    - Go `/` → click the first featured card → `page.goBack()`.
    - The hero scribble offset is `0px` within 2s.
  - `decorations are hidden from assistive tech`:
    - Every `.scribble` and `.tape` has `aria-hidden="true"`.
- [ ] **Step 2:** Run `npx playwright test notebook`. Expected: FAIL (no `.scribble` elements). Hero and Stats use Scribble in Tasks 3 and 5. For now, place one temporary Scribble in the hero eyebrow so the first test can go green here. Task 3 keeps it.
- [ ] **Step 3:** Implement the three components and `initScribbles`.
  - The circle, arrow, underline and loop paths are hand-drawn-looking cubic curves (stroke-width 2.2, round caps).
  - Tape is a translucent rectangle with slightly ragged ends (CSS mask or clip-path).
- [ ] **Step 4:** Run `npx playwright test notebook`. Expected: the first, second and fourth tests PASS. The third PASSes once Task 5 adds scribbles to stats; mark it `test.fixme` until then and un-fixme it in Task 5.
- [ ] **Step 5:** Commit with `git add -A && git commit -m "feat: scribble, tape and torn-edge primitives"`.

### Task 3: Hero with the poster, eyebrow and no em dashes

**Files:**
- Create: `portfolio/assets-src/portrait/good-ads-matter.webp`. This folder is git-ignored; the processed output in `public/media/portrait/` is committed.
- Modify:
  - `portfolio/src/data/site.ts`: `profile.portrait = 'portrait/good-ads-matter'` and `profile.location = 'Bengaluru, India'`, if not already.
  - `portfolio/src/data/media.json`, via `npm run media`.
  - `portfolio/src/components/Hero.astro`
  - `portfolio/src/scripts/motion/hero.ts`
  - `portfolio/scripts/make-og.mjs`: use the new poster on paper colours.
  - Em dashes in every file that has one: `Timeline`, `PhotoGallery`, `ReelGrid`, `Contact`, `Hero`, `Tools`, `Nav`, `Spread`, `FeaturedWork`, `PosterWall`, `scripts/contact.ts`, `site.ts`, `pages/index.astro`, `pages/work/[slug].astro`, `pages/404.astro`.
- Test:
  - `portfolio/tests/e2e/hero.spec.ts`
  - `portfolio/tests/e2e/notebook.spec.ts`
  - `portfolio/tests/unit/site.test.ts`

**Interfaces:**
- Consumes: `Scribble`, `Tape` (Task 2) and `.hl`/`.hl-o` (Task 1).
- Produces: the hero markup.
  - `.hero__eyebrow` contains `.hero__handle`, an orange square that replaces `.dot`.
  - `.hero__poster` wraps `<Media key={profile.portrait} priority>`.

- [ ] **Step 1: Write the tests.**
  - hero.spec `hero shows the poster and no orbit or live dot`:
    - The `.hero__poster img` currentSrc contains `good-ads-matter`.
    - The `.orbit` count is 0, and the `.hero .dot` count is 0.
    - `.hero__handle` is visible.
    - `.hero .hl` has the text `Marketing`.
  - hero.spec `poster is shown whole`:
    - The rendered `.hero__poster img` width/height ratio is within 0.02 of 1024/1536.
    - Its `object-fit` is not `cover`, or the box ratio matches.
  - notebook.spec `no em dashes anywhere`:
    - For `/`, `/work/ksfic/`, `/work/hunkal-stays/` and `/nope`, `document.title + document.body.innerText + meta description` contains no `—`.
  - notebook.spec `no horizontal scroll on a 360px phone`:
    - At viewport 360×780 on `/` and `/work/ksfic/`, `document.documentElement.scrollWidth <= innerWidth`.
  - site.test `no em dash in site data`:
    - `JSON.stringify` of every export from `site.ts` contains no `—`.
- [ ] **Step 2:** Run `npx vitest run site && npx playwright test hero notebook`. Expected: the new tests FAIL.
- [ ] **Step 3:** Copy the upload to `assets-src/portrait/good-ads-matter.webp`, then run `npm run media`. Expected: `media.json` gains `portrait/good-ads-matter` with a width of 1024 and a height of 1536.
- [ ] **Step 4: Rebuild Hero.astro to mockup A.**
  - Eyebrow: handle, then `Bipradip Mandal, ` and `Bengaluru` wrapped with `<Scribble kind="circle">`, then `, India` in `.hand`.
  - Title lines as today, with `<span class="hl">Marketing</span>` and Specialist in pencil.
  - The tagline's last phrase "stand out and sell." in `.hl-o`.
  - The CTA keeps the orange fill with an ink border and a 3px offset ink shadow.
  - Poster figure:
    - About 3° rotation and two `Tape`s.
    - A handwritten `that's me!` with `<Scribble kind="arrow">` pointing at the poster.
    - Hide the note and arrow under 900px.
  - Remove the orbit, its CSS and the icon array.
  - Under 900px, the poster goes above the title at max 300px wide.
  - Alt text: `Bipradip Mandal seated on a red chair, poster reading Good Ads Matter: 40+ brands, 500+ brand creatives, 150+ campaigns, 375% social engagement growth`.
  - Update `hero.ts` to reveal the poster instead of the orbit.
- [ ] **Step 5: Replace every em dash.**
  - Eyebrows become `NN / label`.
  - The page title becomes `Bipradip Mandal | Brand Marketing & Content Specialist`.
  - Elsewhere, use a comma or colon. Check with `grep -rn "—" src` → no output.
- [ ] **Step 6:** Run `node scripts/make-og.mjs`, then `npx vitest run && npx playwright test hero notebook`. Expected: PASS.
- [ ] **Step 7:** Commit with `git add -A && git commit -m "feat: notebook hero with poster, remove em dashes"`.

### Task 4: Nav restyle and the stuck-wipe fix

**Files:**
- Modify:
  - `portfolio/src/components/Nav.astro`
  - `portfolio/src/scripts/motion/transitions.ts`
  - `portfolio/src/scripts/motion/smooth.ts`
- Test: `portfolio/tests/e2e/motion-core.spec.ts`

**Interfaces:**
- Consumes: `scrollToSection`/Lenis from `smooth.ts`.
- Produces: `initTransitions()`, with the same name.
  - It keeps one in-flight flag.
  - A second `astro:before-preparation` while one is running skips the wipe-in.
  - `astro:after-swap` and `astro:page-load` always tween the wipe to `yPercent: -100`.
  - A clicked link whose pathname equals the current pathname and that has no hash calls `preventDefault()` and scrolls to the top smoothly instead. This covers BM and Home on `/`.

- [ ] **Step 1: Write the tests.**
  - `double-clicking BM on home does not leave the wipe over the page`:
    - On `/`, scroll to 2000.
    - `dblclick` `.nav__logo`, then wait 1500ms.
    - The `.transition-wipe` bounding box is fully outside the viewport (`bottom <= 0 || top >= innerHeight`).
    - `scrollY < 50`.
    - `h1` is visible.
  - `rapid double click on a nav link from a project page lands cleanly`:
    - From `/work/ksfic/`, `dblclick` `.nav__logo`.
    - The URL becomes `/`, and after 2000ms the wipe is outside the viewport and `h1` is visible.
  - `double-clicking Work does not leave the wipe stuck`:
    - From `/work/ksfic/`, `dblclick` the nav `a[href="/#work"]`.
    - After 2000ms the wipe is outside the viewport and `#work` is in view.
- [ ] **Step 2:** Run `npx playwright test motion-core`. Expected: the first new test FAILs (the wipe is covering).
- [ ] **Step 3: Implement the transitions guard and same-page scroll.**
  - Restyle the nav: a white pill with an ink 1.5px border and a 3px offset ink shadow.
  - BM in ink with an orange dot.
- [ ] **Step 4:** Run `npx playwright test motion-core`. Expected: PASS.
- [ ] **Step 5:** Commit with `git commit -am "fix: guard page-change wipe, BM scrolls to top on home"`.

### Task 5: Loader cover, stats, featured work and timeline

**Files:**
- Modify:
  - `portfolio/src/components/Loader.astro` and `portfolio/src/scripts/motion/loader.ts`
  - `portfolio/src/components/Stats.astro`
  - `portfolio/src/components/FeaturedWork.astro` and `Spread.astro`
  - `portfolio/src/components/Timeline.astro`
  - `portfolio/src/scripts/motion/timeline.ts`, only if its selectors change
- Test:
  - `portfolio/tests/e2e/hero.spec.ts` (loader tests stay as they are)
  - `portfolio/tests/e2e/notebook.spec.ts`

**Interfaces:**
- Consumes: `Scribble`, `Tape` and `TornEdge`.
- Produces: `.loader` still exists with the same show/hide contract (`html[data-loader='on']`, gone within 2.5s, skipped on reload).

- [ ] **Step 1: Write the tests.** In notebook.spec, remove `test.fixme` from `scribbles draw in when scrolled into view`, and add:
  - `stats are annotated`: `#stats .scribble` count is between 1 and 2.
  - `featured cards are taped`: every `#work .card` (existing card class) contains a `.tape`.
  - `timeline uses handwriting for years`: the first `#experience .timeline__year` (or existing year class) has a font-family containing `Caveat`.
- [ ] **Step 2:** Run `npx playwright test notebook hero`. Expected: the new tests FAIL, and the loader tests PASS.
- [ ] **Step 3: Implement.**
  - **Loader:** a paper-2 cover with "Bipradip Mandal / portfolio" in Permanent Marker and tape. It opens by rotating on its left edge (rotateY to -100deg, perspective 1600px) in about 0.9s, then hides.
  - **Stats:** one circle on the first stat and one underline on the 375% stat.
  - **Featured:** cards on paper-2 with a 1–2° tilt and one `Tape` each. Keep the horizontal pin.
  - **Timeline:** ruled lines (a repeating 1px line every 32px), years in `.hand`, and role names in `.hl`.
- [ ] **Step 4:** Run `npx playwright test notebook hero work`. Expected: PASS.
- [ ] **Step 5:** Commit with `git add -A && git commit -m "feat: notebook loader, stats, featured and timeline"`.

### Task 6: Photography masonry without gaps

**Files:**
- Modify: `portfolio/src/components/PhotoGallery.astro`
- Test: `portfolio/tests/e2e/galleries.spec.ts`

**Interfaces:**
- Consumes: `Tape`, and media dimensions from `media.json` via `Media`.
- Produces: `.photos__grid`.
  - It uses CSS multi-column: 3 columns at ≥ 900px, 2 below, gap `clamp(.6rem,1.2vw,1.1rem)`.
  - Each `.photo` is `break-inside: avoid` and uses its natural aspect ratio. Remove the size classes and the `sizes` array.

- [ ] **Step 1: Write the tests.**
  - `photos keep their own shape`: for every `.photo img` at 1440×900, the rendered width/height ratio is within 2% of `naturalWidth/naturalHeight`.
  - `photo grid has no holes`: at 1440×900, group `.photo` boxes by their `left` value (3 groups). Within each group, sorted by top, consecutive items are separated by no more than 24px.
  - Run the same no-holes test at 375×812 with 2 groups.
- [ ] **Step 2:** Run `npx playwright test galleries`. Expected: FAIL.
- [ ] **Step 3: Implement the masonry.**
  - Use the image's own width and height attributes, with no `aspect-ratio: auto`/absolute fill.
  - Add a tilt of ±1.5° on alternate items and a small `Tape` on every third item.
  - The caption becomes `.hand` on a paper-2 label.
  - Lightbox `data-lightbox` is unchanged.
- [ ] **Step 4:** Run `npx playwright test galleries`. Expected: PASS, including the existing Drive-link and lightbox tests.
- [ ] **Step 5:** Commit with `git commit -am "fix: masonry photo layout with no gaps"`.

### Task 7: Poster wall, reels on the cutting mat, Drive buttons

**Files:**
- Modify:
  - `portfolio/src/components/PosterWall.astro`
  - `portfolio/src/components/ReelGrid.astro`
  - `portfolio/src/components/DriveLink.astro`
- Test: `portfolio/tests/e2e/notebook.spec.ts`

**Interfaces:**
- Consumes: `Tape` and `TornEdge`.

- [ ] **Step 1: Write the tests.**
  - `reels sit on the cutting mat`: `#motion` has background-colour `rgb(31, 59, 51)` and a `background-image` containing `linear-gradient`.
  - `posters are pinned`: every `#design` poster item contains a `.tape` or `.pin`.
- [ ] **Step 2:** Run `npx playwright test notebook`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - **Posters:** paper-2 frames, ±2° tilt, and a pushpin (an orange circle with a shadow) or tape alternating.
  - **Reels:**
    - The mat background: a major grid every 110px, a minor grid every 22px, and ruler ticks on the top and left edges.
    - Videos get 8px paper-2 borders.
    - Text inside the mat is in paper colours.
    - TornEdge paper above and below.
  - **DriveLink:** ink outline, 3px offset shadow, and an orange hover. The note "Opens Google Drive" in `.hand`.
- [ ] **Step 4:** Run `npx playwright test notebook galleries`. Expected: PASS.
- [ ] **Step 5:** Commit with `git commit -am "feat: pinned posters, reels on cutting mat"`.

### Task 8: Tools with real logos

**Files:**
- Create: `portfolio/public/logos/{photoshop,lightroom,premiere-pro,illustrator,indesign,figma,claude,midjourney,firefly}.svg`
- Modify:
  - `portfolio/src/data/site.ts`: change `Tool` to `{ name; use; logo: string }` with logo `/logos/<slug>.svg`.
  - `portfolio/src/components/Tools.astro`
  - `portfolio/tests/unit/site.test.ts`
- Test:
  - `portfolio/tests/e2e/rest.spec.ts`
  - `portfolio/tests/unit/site.test.ts`

**Interfaces:**
- Produces: the `Tool` type, `{ name: string; use: string; logo: string }`. The `icon` field is removed.

- [ ] **Step 1: Write the tests.**
  - site.test `every tool has a logo file`: each `tools[i].logo` matches `^/logos/[a-z-]+\.svg$`, and `existsSync('public' + logo)`.
  - rest.spec `tools show real logos`:
    - `#tools .tool img` count is 9, each with `naturalWidth > 0` and `alt=""`, since the name is next to it.
    - There is no `.tool__icon` text content.
- [ ] **Step 2:** Run `npx vitest run site && npx playwright test rest`. Expected: FAIL.
- [ ] **Step 3: Add the SVGs.**
  - Use the official marks where they are published for use: the Simple Icons package (CC0) for Figma and Claude, if present.
  - For Adobe apps, Midjourney or Firefly, if a mark isn't available there, draw a faithful badge in the brand colours:
    - the Adobe rounded square with its two letters: Ps `#31A8FF` on `#001E36`, Lr `#31A8FF` on `#001E36`, Pr `#9999FF` on `#00005B`, Ai `#FF9A00` on `#330000`, Id `#FF3366` on `#49021F`, Firefly `#FF4F3F`;
    - the Midjourney sailboat in ink.
  - Note each source in a comment in the SVG.
  - Tool cards become stickers: paper-2, an ink outline, slight tilt, and the logo at 44px.
- [ ] **Step 4:** Run `npx vitest run && npx playwright test rest`. Expected: PASS.
- [ ] **Step 5:** Commit with `git add -A && git commit -m "feat: real tool logos on sticker cards"`.

### Task 9: Contact, footer, project pages and 404 on paper

**Files:**
- Modify:
  - `portfolio/src/components/Contact.astro`
  - `portfolio/src/pages/work/[slug].astro`
  - `portfolio/src/pages/404.astro`
  - `portfolio/src/components/Lightbox.astro`, so the overlay stays dark and its close button stays visible
  - `portfolio/src/scripts/motion/cursor.ts`, for an ink cursor
- Test: `portfolio/tests/e2e/rest.spec.ts` and `work.spec.ts` (existing tests stay green)

- [ ] **Step 1: Write the test.** rest.spec `contact sits on a torn page`: `#contact` contains a `.torn-edge`, and the form's background colour is `rgb(255, 253, 248)`.
- [ ] **Step 2:** Run `npx playwright test rest`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - **Contact:** the form on paper-2 with a TornEdge. A handwritten `let's talk` with an arrow. Inputs with ink underlines.
  - **Project pages:** the same paper, with gallery images taped.
  - **404:** a crumpled-note feel, keeping "Lost the plot.".
  - **Cursor:** ink colour.
- [ ] **Step 4:** Run `npx playwright test`. Expected: all PASS.
- [ ] **Step 5:** Commit with `git commit -am "feat: notebook contact, project pages and 404"`.

### Task 10: Whole-site verification

- [ ] **Step 1:** Run `npm test` (unit and e2e). Expected: everything passes; report the counts.
- [ ] **Step 2:** Run `npm run build && npx lhci autorun`. Expected: assertions pass (performance ≥ 0.85, LCP ≤ 2500, accessibility ≥ 0.9) on `/` and `/work/ksfic/`.
- [ ] **Step 3:** Run the link check over `dist` (the same script as last time). Expected: 0 broken.
- [ ] **Step 4:** Visual pass in the browser pane at 1440, 768 and 375 widths on `/`, `/work/ksfic/` and `/nope`. Check the two-annotations rule and that nothing covers content.
- [ ] **Step 5:** Show Bipradip the branch preview. Merge to `main` and push only after his yes; Netlify then deploys automatically.
