# Bipradip Mandal — Portfolio Redesign: Design

Date: 2026-12-13 · Status: reviewed; awaiting final approval

## 1. Intent and why

Bipradip is a brand marketing & content specialist (Bengaluru). His current portfolio
(https://bipradip.framer.ai/) is a dark Framer site that is mostly text: the work itself
sits behind small thumbnails, motion is minimal (and the Projects page fades in so slowly it
reads as lag), and every section has the same "big two‑tone heading + list" rhythm.

The redesign should make the **work the hero** and feel **cinematic and animated**, so that
prospective **freelance / brand clients** (the main audience — the contact form asks for
budget) see range and quality within seconds, and see proof of results.

## 2. Goals, non‑goals, anti‑goals

**Goals**
- Rich, purposeful motion throughout (scroll‑driven, hover, page transitions).
- Work shown big: photos full‑bleed, video loops playing in place.
- Results visible up front (KSFIC numbers, volume stats).
- One consistent set of facts (titles, dates) across the site.
- Fast load despite heavy media.

**Non‑goals**
- No CMS. Bipradip updates rarely and is fine with code edits (or asking Claude).
- No blog, no multilingual, no dark/light toggle.
- Haura and NoBroker do not get case‑study pages (no visuals exist).

**Anti‑goals (failure even if it "works")**
- Animation that delays content or feels laggy (the current Projects‑page problem).
- Janky scroll on mid‑range Android phones.
- Multi‑hundred‑MB videos shipped to the browser.
- Invented results — only use numbers from the resume.

## 3. Constraints

- Hand‑coded site; free hosting (Vercel). Custom domain optional, later.
- Assets live in Google Drive (sources below); originals are large (photos 2–27 MB,
  videos up to ~840 MB) and must be processed for the web.
- Much of the work was done at Sukha Dukha Media (SDM) for clients; credit as such.
- Must respect `prefers-reduced-motion` and work on touch devices (no hover).

## 4. Approaches considered

| Approach | Trade‑off | Verdict |
|---|---|---|
| Stay in Framer, add effects | Bipradip can self‑edit; but horizontal scroll gallery, cursor previews and fine motion control need code components/plugins and fight the tool | Rejected — motion is the point |
| Next.js / React SPA | Very flexible, but heavier JS and more moving parts than a rarely‑updated portfolio needs | Rejected |
| **Astro + GSAP (ScrollTrigger) + Lenis, static, on Vercel** | Static HTML (fast), pages generated from one data file, full motion control; edits need code | **Chosen** |

Bipradip handed over the "how" ("code is fine", updates rarely); this was Claude's pick and he
approved the design.

## 5. Visual direction

"**Cinematic Dark**" (keep current identity, make it richer) **with an editorial/magazine work
gallery**.
- Near‑black background with subtle animated film grain.
- Orange accent (carried over from current site) used like light: highlights, cursor, orbit.
- Bold geometric sans for display type in the existing two‑tone style (white + grey);
  clean sans for body. (Exact fonts: builder's call, free/self‑hostable.)
- Large type, generous spacing, full‑bleed media.
- Drop the current pinned left profile card (it narrows everything); photo moves into the hero.
- Drop the orange/green "My Journey / My Creation" tiles (off‑brand).
- Remove "Made in Framer" badge (comes free with leaving Framer).

## 6. Site structure

**Pages**
- `/` Home (single long scroll — sections below)
- `/work/ksfic` — full case study (with results)
- `/work/ramaiah`, `/work/firstclub`, `/work/hunkal-stays` — visual project pages (no numbers)
- 404 page in the same style

No separate Projects/Experience/Tools pages; the nav jumps to home sections.

**Home sections, in order**
1. **Intro loader** — name reveals letter by letter, curtain lifts. Short (≈1.5 s), skipped
   on repeat visits in the same session and under reduced motion.
2. **Hero** — "BRAND MARKETING & CONTENT / SPECIALIST" two‑tone headline with line‑by‑line
   reveal; portrait with the orange dashed orbit animating, small icons (camera, megaphone,
   Ps/Ai) travelling along it; one‑line positioning ("I blend strategy, design, and influence
   to create brands that stand out and sell."); infinite marquee: *Brand Identity • Content •
   Paid Media • Photography • Production*.
3. **Proof** — count‑up stats on scroll‑in: **11.6x ROAS · 375% engagement growth · 150+
   campaigns · 500+ creatives · 40+ brands**.
4. **Featured work** — pinned section; vertical scroll drives a horizontal track of large
   magazine‑style spreads: KSFIC → Ramaiah → FirstClub → Hunkal Stays. Each spread: big
   silent video loop or image, project name, one‑line description, "at Sukha Dukha Media"
   credit. Cursor shows "View"; click opens the project page.
5. **Photography** — ~12 selected shots, full‑bleed / editorial layout, slow scale‑on‑scroll.
6. **Design & Posters** — ~12 selected posters in a mixed‑size grid, staggered reveal,
   slight 3D tilt toward cursor on hover.
7. **Motion & Production** — grid of reels and motion‑graphics loops; hover (or in‑view on
   touch) plays muted loop; click opens full video in a lightbox (YouTube/Vimeo embed).
8. **Experience** — vertical timeline whose line draws on scroll; entries reveal in turn.
9. **Tools** — icons animate in (stagger/float): Photoshop, Lightroom, Premiere Pro,
   Illustrator, InDesign, Figma, Claude Code (+ others from resume at builder's discretion).
10. **Contact** — huge "LET'S WORK TOGETHER", form (Name, Email, Budget, Message), magnetic
    submit button, one‑click "copy email", LinkedIn link.

**Site‑wide**
- Lenis smooth scrolling; GSAP ScrollTrigger for scroll effects.
- Custom cursor (dot + ring; label "View"/"Play" over projects). Hidden on touch.
- Page transitions: orange/black wipe between home and project pages.
- Floating minimal nav (Home / Work / Experience / Contact).
- Reduced motion: no loader, no pinning/horizontal scroll, simple fades only.
- Mobile (< 768 px): horizontal featured track becomes a vertical stack; tilt/cursor off;
  videos play when in view instead of on hover.

## 7. Content

**Identity**: Bipradip Mandal — Brand Marketing & Content Specialist — Bengaluru, India.
Email bipradipm2001@gmail.com · LinkedIn linkedin.com/in/bipradip.

**Facts (source of truth = resume v3 at `~/Documents/BPRO/Bipradip Mandal Resume v3 (1).docx`,
also a PDF beside it; the live site's conflicting versions are dropped).** The "150+
campaigns" stat is from the resume summary ("Managed 150+ campaigns from brief to delivery").
Resume tools list: Premiere Pro, Illustrator, Photoshop, InDesign, Figma, Canva Pro, CapCut,
Alight Motion; AI: Midjourney, Adobe Firefly. Lightroom and Claude Code come from the current
site and are kept.

| Role | Company | Dates |
|---|---|---|
| Brand Marketing & Content Lead | Sukha Dukha Media, Bengaluru | Sept 2024 – Present |
| Operations Intern | NoBroker, Bengaluru | Jan 2024 – Jul 2024 |
| Founder Office Associate | Haura | Oct 2022 – Jan 2023 |

"3 years" of experience is kept (sum of roles to Dec 2026 ≈ 3 yrs).

Timeline bullets come from the resume, e.g. SDM: built brand identity from scratch; led
pre‑production, videography and editing for 40+ brands; 500+ creatives; 375% engagement
growth; KSFIC ads. NoBroker: 120+ on‑ground activations for NoBroker Home Salon; trained
70+ interns. Haura: brand identity (logo, guidelines, packaging); paid campaigns 15,000+
impressions; GTM plan.

**KSFIC case study** (the only one with numbers) — **kept short by Bipradip's choice**:
"KSFIC, a Karnataka state government body. Meta + Google Ads." Results: digital reach
+30–40%, **11.6x ROAS**. Visuals: KSFIC product photos, KSFIC Website Power Show video.
Layout: big hero visual → one‑line brief → results as large numbers → creative gallery.
No full‑name expansion, no Context/Challenge prose.

**Ramaiah, FirstClub, Hunkal Stays**: visual pages, no numbers. Ramaiah = series of 4
admission ads (Commerce, Humanities, Masters, Science). FirstClub = 5 videos + product
video. Hunkal Stays = hospitality film. One short descriptive line each; no invented roles
or results.

**Fixes carried over**: "Premire" → "Premiere"; page title "BIpradip" → "Bipradip";
budget options kept as on current site (<₹10,000; ₹10,000–30,000; ₹30,000–80,000;
₹80,000–1,00,000).

## 8. Assets

Sources (Google Drive):
- Photography Portfolio — https://drive.google.com/drive/folders/1Vn7iOUS0qGx56Tj5d-E2NckuEiayKhPt (37 photos)
- Design Portfolio — https://drive.google.com/drive/folders/1zRFndcL0xM6puv2oEGEdp07F5MgQ02wP (~26 posters/posts)
- Production Portfolio — https://drive.google.com/drive/folders/1yPq8VGMBLlKbndnbKuj5DpslEOANFDcd (~37 videos incl. Ramaiah ×4, FirstClub ×6, Hunkal Stays, KSFIC Power Show, product reels, motion graphics)
- KSFIC photos — "KSFIC Product Photos" https://drive.google.com/drive/folders/1TIRhSFumePwoqJ_DLT5GfuyNzi_HJ024
  and "KSFIC Photos" https://drive.google.com/drive/folders/1jzVkng1EbEFrFPDvRQKHn64eAuF683us
  (Bipradip's Drive account has access; the Drive connector can list these)
- Who pulls assets: Claude, via the Drive connector / browser, into a local `assets-src/`
  folder that is not deployed; processed outputs go into the site.
- Portrait — from current Framer site (or a better one from Bipradip)

Processing (builder):
- Images → AVIF/WebP, ~2000 px long edge for full‑bleed, ~300 KB target; responsive sizes.
- Video loops → 5–8 s, muted, 720p H.264/WebM, < ~3 MB each, with poster frame.
- Full‑length videos → hosted on YouTube/Vimeo (Bipradip uploads; unlisted OK) and embedded
  in a lightbox. Until links exist, show loops only.
- Selection of ~12 photos / ~12 posters / reels: Claude's pick, Bipradip can swap later.

## 9. Technical

- Astro (static output), TypeScript, plain CSS (custom properties) — no UI framework.
- GSAP + ScrollTrigger, Lenis. Both free for this use.
- All content in one data file (`src/data/site.ts` or similar): profile, stats, projects,
  galleries, experience, tools. Project pages generated from it.
- Contact form → Formspree (free tier) to Bipradip's email. Needs his Formspree signup.
- Hosting: Vercel, deploy from a Git repo. Needs Bipradip's Vercel/GitHub account.
- SEO basics: titles, meta description, Open Graph image, favicon.
- Performance target: Lighthouse performance ≥ 85 on mobile; LCP < 2.5 s.

## 10. Definition of done (Claude's call)

Done = a Git repo with the finished site running locally and checked in the browser
(desktop + mobile + reduced motion), contact form wired to a placeholder Formspree endpoint
in one config value. Going live is a final step done with Bipradip: he creates the
Formspree and Vercel/GitHub accounts, then we deploy.

## 11. Left to the builder

Exact fonts, easing curves and timings, grid dimensions, image/poster selection, icon set,
file/folder layout, loader copy, 404 copy, OG image design.
