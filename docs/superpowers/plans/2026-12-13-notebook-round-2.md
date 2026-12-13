# Notebook Round 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the live notebook portfolio livelier and more playful, and fix what reads badly. The spec's 16 goals are covered in order of risk.

**Architecture:** This is the existing Astro site in `portfolio/`.
- Each new interactive piece is one small motion module in `src/scripts/motion/`, plus one component. Modules are initialised from `Base.astro` (site-wide) or `index.astro` (home only), following the existing `init*` pattern.
- Media comes in through `scripts/fetch-assets.sh` and then `npm run media`. Data lives in `src/data/site.ts`.

**Tech Stack:** Astro 7, TypeScript, CSS custom properties, GSAP + ScrollTrigger, Lenis, sharp, ffmpeg, Vitest, Playwright, @lhci/cli, Simple Icons.

**Spec:** `docs/superpowers/specs/2026-12-13-notebook-round-2-design.md`

## Global Constraints

- **Branch:** `notebook-round-2`. Never merge or push to `main` without Bipradip's yes, because main auto-deploys.
- **Commits:** no Co-Authored-By line.
- **Fonts:** Space Grotesk, Inter Tight, Caveat and Permanent Marker only.
- **Red:** #e2553a is for strokes only. Red text is #c4381f.
- **Accessibility:**
  - All decoration is `aria-hidden="true"`.
  - Reduced motion means no drawing-in and no ribbon drift; highlights appear finished.
- **Layout:** no horizontal scroll at 360px.
- **Copy:** no "—" in rendered text. The only new copy is the strings the spec names.
- **Lighthouse (mobile):**
  - performance ≥ 0.85
  - LCP ≤ 2500 ms
  - accessibility ≥ 0.9
- **Logos:** Simple Icons (CC0) where it has the mark. Otherwise, a faithful badge recreated in the brand colours.

## Review Focus

1. **Clicks while the pencil is drawing.** A visitor who scribbles and then clicks a nav link or a photo must get the link or the lightbox. Test in Task 2.
2. **Lightbox open.** The normal system cursor shows inside the dialog, and the pencil and canvas are hidden. Test in Task 2.
3. **Navigating between pages.** After going home → project → home, there is exactly one drawing canvas and one pencil, and old strokes are gone. Test in Task 2.
4. **Resizing across 768px.** The ribbon switches between the loop and the wave with no overlap and no horizontal scroll. Test in Task 3.
5. **Reduced motion.** Highlights are fully shown, the ribbon offset never changes, checkboxes are ticked and stats show their final values. Tests in Tasks 3, 4 and 9.

---

### Task 1: Media: tall photo, more reels, long-form clips

**Files:**
- Modify: `scripts/fetch-assets.sh`
- Modify: `src/data/site.ts`
- Modify: `src/data/media.json` (generated)
- Test: `tests/unit/site.test.ts`

**Interfaces:**
- Produces:
  - `photos: string[]` (13 keys)
  - `reels: Reel[]` (18)
  - `longform: Reel[]` (at least 3). `Reel = { loop, title, full }`, as today.
  - A new `clipWide name id [frac]` helper in fetch-assets that keeps the 16:9 frame.

- [ ] **Step 1:** Add unit tests:
  - "13 photos"
  - "18 reels"
  - "long-form clips are 16:9": every `longform[i].loop` in media.json has |w/h − 16/9| < 0.02.
  - "Typography preview is not blank": the poster frame's mean luma is < 245, computed with sharp `stats()` on `public/media/<key>-poster.jpg` or the equivalent.
- [ ] **Step 2:** Run `npx vitest run site`. Expected: these fail.
- [ ] **Step 3:** Pick the media.
  - Use `ffprobe` over HTTP on the Production Drive candidates (Hunkal Stays, KSFIC Website Power Show, Ramaiah ads, FirstClub Product Video, Travel Agency Ad, Logo Mockup, Virtual Camera Motion Graphics, Double Bounce 2). Keep the ones that are 1920×1080 and cut 8 s with `clipWide`.
  - Add 6 vertical reels from clips already in `assets-src/reel` that aren't shown yet.
  - Choose a tall (portrait) photo from the Photography folder that isn't used yet.
  - Re-cut the Typography loop from a later point (frac 0.5).
  - Run `npm run media`.
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 5:** Commit "feat: extra photo, reels and long-form clips".

### Task 2: Pencil cursor that draws, and a safe margin

**Files:**
- Create: `src/scripts/motion/pencil.ts` (replaces `cursor.ts`; delete `cursor.ts`)
- Modify: `src/styles/cursor.css` (rename to `pencil.css`)
- Modify: `src/layouts/Base.astro`
- Modify: `src/styles/base.css` (`.paper-margin`)
- Test: `tests/e2e/pencil.spec.ts` (new). Update the cursor tests in `motion-core.spec.ts`.

**Interfaces:**
- Produces:
  - `initPencil(): void`. It is idempotent across view transitions: exactly one `canvas.ink` and one `svg.pencil` inside `body`.
  - `.pencil__label` text is "open" over `[data-cursor="Open"]`/photos and "play" over reels.
  - The scroll-progress line is `.margin-progress` (scaleY 0 to 1 with page progress).
- Rules:
  - Light stroke `rgba(90,88,84,.45)` 1.2px. Heavy stroke (button held) `rgba(40,40,40,.85)` 2.6px.
  - Strokes start fading 1.6 s after the last pointermove and are gone by 2.5 s.
  - Strokes are stored in page coordinates.
  - Only when `(pointer: fine)` and not inside an open `dialog`.

- [ ] **Step 1:** Write the tests:
  - "pencil replaces the orange cursor": no `.cursor` element; `svg.pencil` exists; html has `has-pencil`.
  - "drawing appears then fades": dispatch 60 pointermoves in a circle, then canvas alpha pixels > 500 after 400 ms and 0 after 3500 ms.
  - "clicks still work after scribbling": scribble over the nav, then click "Work", and the URL hash/scroll changes. Clicking a photo opens `dialog.lightbox`.
  - "lightbox shows system cursor": with the lightbox open, the computed `cursor` of the dialog ≠ 'none' and the pencil has opacity 0.
  - "one canvas after navigation": go `/` → `/work/ksfic/` → `/`, then `canvas.ink` count is 1 and `svg.pencil` count is 1.
  - "touch devices get no pencil": in the touch project, no `canvas.ink`.
  - "margin line never under content at 1280": `.paper-margin` is display none, or its right edge is < the left edge of `main .section`.
- [ ] **Step 2:** Run `npx playwright test pencil`. Expected: fail.
- [ ] **Step 3:** Implement `initPencil` (canvas `pointer-events:none`, rAF draw loop that idles when there are no strokes). Swap it into Base.astro for `initCursor`.
  - Margin: `.paper-margin` shows only at `min-width: calc(var(--maxw) + 160px)`, positioned in the gutter, `z-index` below `.mat`.
  - `.margin-progress` is a graphite line inside it.
- [ ] **Step 4:** Run `npx playwright test pencil motion-core`. Expected: PASS.
- [ ] **Step 5:** Commit "feat: drawing pencil cursor, margin kept clear".

### Task 3: Ribbon banner

**Files:**
- Create: `src/components/Ribbon.astro`
- Create: `src/scripts/motion/ribbon.ts`
- Delete: `src/components/Marquee.astro` (and its use in `Hero.astro`)
- Test: `tests/e2e/notebook.spec.ts`

**Interfaces:**
- Produces: `initRibbon(): () => void` (the return value stops it).
- Markup:
  - `svg.ribbon[aria-hidden=true]` holds `path#ribbon-full`, `path#ribbon-over`, `textPath.ribbon__t1` and `textPath.ribbon__t2`.
  - There is also a visually-hidden list of the five services for screen readers.
- Rules:
  - Text is Space Grotesk 700, uppercase, phrase "Brand Identity ✦ Content ✦ Paid Media ✦ Photography ✦ Production ✦".
  - `t2.startOffset = t1.startOffset − lengthBeforeOverSegment`.
  - Base speed 0.045 px/ms, scroll boost decays ×0.94 per frame.
  - Under 768px, a wave path with no `#ribbon-over`.

- [ ] **Step 1:** Write the tests:
  - "ribbon replaces marquee": no `.marquee`; `.ribbon` exists.
  - "over-crossing text stays in step": read both startOffsets twice 500 ms apart; their difference is constant (±0.5) and t1 changed.
  - "phone ribbon has no loop": at 375px, `#ribbon-over` is absent or hidden, and `scrollWidth <= innerWidth`.
  - "resize keeps ribbon sane": 1440 → 600 → 1440, then exactly one `.ribbon` and no horizontal scroll.
  - "reduced motion ribbon is still": offsets are equal 500 ms apart.
- [ ] **Step 2:** Run `npx playwright test notebook -g ribbon`. Expected: fail.
- [ ] **Step 3:** Implement. Call it from index.astro, and stop it on before-swap.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5:** Commit "feat: looping ribbon banner".

### Task 4: Highlights, scribbles and links come alive

**Files:**
- Modify: `src/components/Scribble.astro` (kinds: add `loop2`; color add `red`)
- Modify: `src/scripts/motion/scribbles.ts`
- Create: `src/scripts/motion/highlights.ts`
- Modify: `src/styles/base.css`
- Test: `tests/e2e/notebook.spec.ts`

**Interfaces:**
- Produces:
  - `initHighlights(): void`. Every `.hl`, `.hl-o` and `.sel` gets `is-in` when it enters the viewport (top 85%); CSS sweeps `background-size` 0 → 100% over 0.8 s.
  - `Scribble kind="loop2" color="red"`.
  - Links: `a:not(.no-squiggle)`, `.copy-email` and `.drive-link` get a `::after` wavy SVG underline (stroke #e2553a), clip-path inset 100% → 0 on `:hover`/`:focus-visible`.

- [ ] **Step 1:** Write the tests:
  - "highlights sweep in on scroll": a `.hl` below the fold has backgroundSize starting with "0%" before scrolling and "100%" 1.2 s after scrolling it into view.
  - "reduced motion highlights are complete": "100%" immediately.
  - "links get a pen underline on hover": hovering the LinkedIn link makes the computed clip-path of `::after` become `inset(0px)`.
  - "double-loop circle on first stat": `#proof .scribble--loop2` exists.
- [ ] **Step 2:** Run `npx playwright test notebook -g "highlight|pen underline|double-loop"`. Expected: fail.
- [ ] **Step 3:** Implement. Switch existing circle scribbles to `loop2` red, and init highlights in Base.astro.
- [ ] **Step 4:** Same command. Expected: PASS.
- [ ] **Step 5:** Commit "feat: highlights, scribbles and links animate".

### Task 5: Hero: still poster, gluey tape, reference highlights

**Files:**
- Modify: `src/components/Hero.astro`
- Modify: `src/components/Tape.astro` (prop `glue?: boolean`)
- Modify: `src/scripts/motion/hero.ts`
- Test: `tests/e2e/hero.spec.ts`

**Interfaces:**
- Consumes: `Scribble kind="loop2"`, the `.sel` highlight from Task 4.
- Produces:
  - `Tape glue` renders three `.glue` spans.
  - `.tape.is-stuck` triggers the press-and-shine keyframes.
  - In the hero: `.sel` on "Marketing", `.hero__bubble` with text "(that's me!)", a loop2 around "Specialist", an underline under "& Content", and `.hero__scrawl` with text "500+ creatives, not a typo" in Caveat #c4381f plus an arrow Scribble.

- [ ] **Step 1:** Write the tests:
  - "poster stays still": `figure.hero__poster` has no running animations other than on `.tape`/`.glue` (`el.getAnimations({subtree:true})` filtered), and computed rotate is between −5° and −3°.
  - "tape glues on": 2 tapes, 6 `.glue`.
  - "reference highlights": `.sel` contains "Marketing"; bubble text; scrawl text; old `.hero__note` gone.
  - "scrawl is readable": contrast ≥ 4.5.
- [ ] **Step 2:** Run `npx playwright test hero`. Expected: fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npx playwright test hero notebook`. Expected: PASS.
- [ ] **Step 5:** Commit "feat: hero with gluey tape and reference highlights".

### Task 6: Stats tally and readable featured work

**Files:**
- Modify: `src/components/Stats.astro`
- Modify: `src/scripts/motion/stats.ts`
- Modify: `src/components/Spread.astro`
- Test: `tests/e2e/notebook.spec.ts`, `tests/e2e/a11y.spec.ts`

- [ ] **Step 1:** Write the tests:
  - "stats get tally marks": each `.stat` has `.tally[aria-hidden]` with 5 strokes.
  - "featured tags readable": every `.spread .tag` and `.spread__studio` text has contrast ≥ 4.5 on its background.
- [ ] **Step 2:** Run the two specs filtered. Expected: fail.
- [ ] **Step 3:** Implement: tally strokes draw in after the count-up finishes. Tags use ink text with a 1.5px ink border. The studio line is ink.
- [ ] **Step 4:** Same. Expected: PASS.
- [ ] **Step 5:** Commit "feat: stat tallies, readable featured tags".

### Task 7: Poster sentence wall and balanced photos

**Files:**
- Rewrite: `src/components/PosterWall.astro`
- Modify: `src/scripts/motion/galleries.ts`
- Modify: `src/components/PhotoGallery.astro`
- Test: `tests/e2e/galleries.spec.ts`

**Interfaces:**
- Produces:
  - `#design .wall` holds `.wall__word` spans (Posters, that, stop, the, scroll.) and 12 `button.frame[data-lightbox]` with `--h` in em (0.95, 1.5 or 2.05).
  - Under 768px, `.wall__grid` is a 3-column grid and the words form one heading above it.

- [ ] **Step 1:** Write the tests:
  - "poster sentence": 5 words in order and 12 frames. At 1440 at least 4 frames share a line box with a word (|top difference| < word height).
  - "frames open the lightbox": clicking a frame opens the dialog.
  - "phone poster grid": at 375, frames sit in 3 columns.
  - "photo columns end level": at 1440 the column bottoms differ by ≤ 60px.
  - Delete the old "posters are pinned" test.
- [ ] **Step 2:** Run `npx playwright test galleries notebook`. Expected: the new tests fail.
- [ ] **Step 3:** Implement. Frames pop in staggered by 0.08 s (back.out) on ScrollTrigger once; hover gives rotate −3° and scale 1.12. If the columns stay uneven after adding the photo, order `photos` so the column sums balance.
- [ ] **Step 4:** Same. Expected: PASS.
- [ ] **Step 5:** Commit "feat: poster sentence wall, level photo columns".

### Task 8: Reels and the long-form row

**Files:**
- Modify: `src/components/ReelGrid.astro`
- Test: `tests/e2e/galleries.spec.ts`

- [ ] **Step 1:** Write the tests:
  - "18 vertical reels".
  - "long-form row": `#motion .longform .reel` count equals `longform.length`, each with media aspect ratio 16:9 ±2%. Hover plays them like the reels.
- [ ] **Step 2:** Run it. Expected: fail.
- [ ] **Step 3:** Implement. The row goes under the reels, headed in Caveat ("long-form, cut short").
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** Commit "feat: more reels and long-form row".

### Task 9: Timeline checklist

**Files:**
- Modify: `src/components/Timeline.astro`
- Modify: `src/scripts/motion/timeline.ts`
- Test: `tests/e2e/notebook.spec.ts`

- [ ] **Step 1:** Write the tests:
  - "timeline bullets are a ticked checklist": no "→" characters in `.timeline`. Every `.role li` has `.check svg path`. Each li's font-family includes Caveat.
  - "ticks draw in": the first path's dashoffset is 1 before scrolling and 0 after.
  - "reduced motion ticks done": the offset is 0 immediately.
  - "key numbers highlighted": at least 3 `.timeline .hl`.
- [ ] **Step 2:** Run it. Expected: fail.
- [ ] **Step 3:** Implement. Wrap numbers in the bullet copy (500+, 375%, 11.6x, 120+, 70+, 15,000+) in `.hl` at render time with a regex helper `markNumbers(text: string): string` in `src/lib/markNumbers.ts`, unit tested in `tests/unit/markNumbers.test.ts`:
  - "wraps 375%" → `<span class="hl">375%</span>`;
  - "leaves plain words".
- [ ] **Step 4:** Run `npx vitest run && npx playwright test notebook`. Expected: PASS.
- [ ] **Step 5:** Commit "feat: timeline as a ticked checklist".

### Task 10: 20 tools in groups, peel-off stickers

**Files:**
- Modify: `src/data/site.ts` (`Tool = { name, use, logo, group }`, `toolGroups`)
- Create: `public/logos/*.svg` (11 new)
- Modify: `src/components/Tools.astro`
- Test: `tests/unit/site.test.ts`, `tests/e2e/rest.spec.ts`

**Interfaces:**
- `toolGroups = ['Design', 'Video & audio', 'AI', 'Marketing', 'Team']`, with groups and uses exactly as the spec lists them.

- [ ] **Step 1:** Write the tests:
  - Unit: "20 tools, each with an existing logo and a known group".
  - E2E: "tools in 5 labelled groups": 5 `.tools__group` headings and 20 `.tool img`. "stickers peel": hovering a tool changes the computed transform of `.tool__corner`.
- [ ] **Step 2:** Run it. Expected: fail.
- [ ] **Step 3:** Implement.
  - Logos from Simple Icons where the icon exists: hubspot, mailchimp, miro, semrush.
  - Recreated badges: Canva, Slack, Frame.io, Audition (#9999FF on #00005B), Sprout Social, Brandwatch, Higgsfield.
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** Commit "feat: 20 tools in groups as stickers".

### Task 11: Contact: note beside the form, paper-plane send

**Files:**
- Modify: `src/components/Contact.astro`
- Modify: `src/scripts/contact.ts`
- Test: `tests/e2e/rest.spec.ts`

**Interfaces:**
- Produces: on a successful send, `.form` gets `is-sent` (plane animation 1.2 s, reduced motion: instant), then `.form__sent` shows "sent!" in Caveat.

- [ ] **Step 1:** Write the tests:
  - "let's talk sits beside the form": horizontal gap between the note's right edge and the form's left edge ≤ 60px at 1440, and the vertical centre lies within the form's top half.
  - "paper plane on send": route the Formspree POST to 200 `{ok:true}`, fill and submit. `.form.is-sent` appears, then `.form__sent` is visible with "sent!".
- [ ] **Step 2:** Run it. Expected: fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** Commit "feat: paper-plane contact form".

### Task 12: Margin doodles and sticky notes

**Files:**
- Create: `src/components/Doodle.astro` (kinds star, bulb, camera, megaphone)
- Create: `src/components/Sticky.astro`
- Modify: section components
- Test: `tests/e2e/notebook.spec.ts`

- [ ] **Step 1:** Write the tests:
  - "doodles are sparse and decorative": each section has ≤ 1 `.doodle`, at least 3 sections in total have one, and all are aria-hidden.
  - "sticky notes": 2 or 3 `.sticky`, with texts from {"psst: you can draw with the pencil", "click any photo to see it big", "hover a reel to preview it"}. They don't overlap any `img`, `video` or `h2` (no rect intersection) at 1440.
  - Update the "no horizontal scroll at 360" run.
- [ ] **Step 2:** Run it. Expected: fail.
- [ ] **Step 3:** Implement. Doodles draw in via the scribbles path system. Stickies flutter on hover and are hidden under 900px.
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** Commit "feat: margin doodles and sticky notes".

### Task 13: Whole-site verification

- [ ] **Step 1:** Run `npm test`. Expected: all pass.
- [ ] **Step 2:** Run `npm run build && CHROME_PATH=<playwright chromium> npx lhci autorun`. Expected: the assertions pass.
- [ ] **Step 3:** Run the link check over `dist`. Expected: 0 broken.
- [ ] **Step 4:** Do a visual pass at 1440, 768 and 375 on `/`, `/work/ksfic/` and `/nope`.
- [ ] **Step 5:** Show Bipradip. Merge and push only on his yes.
