# Notebook Redesign: Design

Date: 2026-12-13
Site: https://bipradip-115.netlify.app (Astro, `portfolio/`)

## Intent

Bipradip wants the portfolio to feel like a notebook he made himself: white grid paper, handwriting, marker highlights, scribbled circles and arrows, taped photos, torn pages, a cutting mat. It replaces the current dark "cinematic" look. The new hero uses his "Good Ads Matter" poster exactly as supplied. The same pass also fixes the bugs and requests he reported.

Why: the dark theme felt generic. A hand-made notebook shows his craft (design, production, brand voice) and matches the poster he shot.

## Goals

1. Whole site restyled as a white paper notebook. Each section is a page.
2. Hero rebuilt around the poster image, as in mockup A (approved).
3. Fixes:
   - The BM logo double-click no longer leaves the orange wipe stuck over a black screen.
   - The photography grid has no gaps.
   - Tools show real product logos.
   - No em dashes anywhere on the site.
   - The pulsing orange "live" dot is gone.

## Non-goals

- No copy changes beyond removing em dashes. Text, stats, projects and roles stay as they are.
- No new sections, no new content and no CMS.
- The contact form stays wired to the Formspree placeholder.
- No dark-mode toggle.

## Anti-goals (a failure even if it works)

- Clutter. If scribbles or tape cover content or make text hard to read, it fails. Use at most two hand-drawn annotations per section.
- A theme park. It must still read as a professional portfolio first, with the notebook as the frame.
- Slower or less accessible than today. Lighthouse mobile must stay at performance ≥ 0.85, LCP ≤ 2.5 s, accessibility ≥ 0.9.

## Approaches considered

1. **Whole site as a notebook (chosen).** Every section gets the paper treatment. Reels sits on a green cutting mat as the one dark break, so the videos pop. This is the most work, but it is one consistent idea.
2. **Light colour swap with handwriting accents.** This is faster, but past the hero it looks like a normal light website.
3. **Notebook hero only, dark site below.** This is the smallest change, but the jump from paper to black clashes.

Bipradip picked 1. He picked white paper over a dark cutting mat after seeing both mockups side by side.

## Decided look (from the conversation and mockup A)

### Palette

| Token | Value | Use |
|---|---|---|
| paper | `#f6f3ea` | Page background, with a 22 px grid of `#e4dfd1` lines |
| paper-2 | `#fffdf8` | Torn pages and cards on top |
| ink | `#151515` | Text and outlines |
| pencil | `#6b6761` | Secondary text; must pass AA on paper |
| margin | `#f2a7a0` | Red margin line |
| marker | `#ffd84a` | Yellow highlighter |
| accent | `#ff6a1a` | Orange; stays the brand colour |
| mat | `#1f3b33` | Cutting mat, with white grid lines and ruler ticks |

### Type

- Space Grotesk stays for display headings (uppercase, tight).
- Inter Tight stays for body text.
- New handwriting font, Caveat, for eyebrows, notes, captions and annotations.
- Permanent Marker, used rarely, for one or two big annotations at most.
- All fonts are self-hosted, like the current ones.

### Hand-drawn elements

All of these are SVG and decorative (`aria-hidden`):
- scribbled circles
- scribbled arrows
- underlines
- marker highlight bands behind words
- washi tape strips (yellow, orange, translucent white)

On scroll, the strokes draw themselves in. With reduced motion, they appear already drawn.

### Page furniture

- Binder holes and a red margin line on the left edge of the paper (desktop only).
- Torn edges between sections.
- Photos and cards tilted slightly (±1–4°) and taped.

### Hero (mockup A)

- **Eyebrow:** a small orange square handle, then "Bipradip Mandal, Bengaluru, India" in handwriting, with "Bengaluru" scribble-circled in orange. This replaces the pulsing dot.
- **Title:** "Brand Marketing & Content Specialist", with "Marketing" in yellow marker and "Specialist" in pencil grey.
- **Tagline:** unchanged, with "stand out and sell." in orange marker.
- **Button:** "See the work ↓", orange, with an ink outline and an offset shadow.
- **Poster:** the supplied poster image, unedited, tilted about 3°, with two tape strips. A handwritten "that's me!" with an arrow points at it.
- **Removed:** the orbit and the spinning icons.
- **Phone:** the poster sits above the title, smaller.
- **Media pipeline:** the poster goes through the existing pipeline (AVIF and WebP, with priority loading for LCP). Its alt text describes the photo and its printed lines.

### Nav

- A white pill with an ink outline and an offset shadow.
- **BM:** on the home page it smoothly scrolls to the top with no page transition. Elsewhere, the page-change wipe runs once, however many clicks there are, and is always retracted on arrival, so it can never stay stuck.

### Loader

- A notebook cover that flips open.
- It still plays once per session, and not at all with reduced motion.

### Sections

| Section | Treatment |
|---|---|
| Stats | Numbers as now. Each gets a scribble circle or underline that draws in. |
| Featured Work | The horizontal pin stays. Cards become taped pages with a slight tilt. |
| Photography | Masonry columns (3 on desktop, 2 on phones). Each photo keeps its own aspect ratio, with no cropping and no gaps. Taped corners. |
| Poster Wall | Posters pinned or taped onto the page. |
| Reels | The one dark section: the green cutting mat with ruler edges. Videos sit in white-bordered frames. |
| Experience / timeline | Ruled notebook lines, years in handwriting, role names in marker. |
| Tools | Real product logos for Photoshop, Lightroom, Premiere Pro, Illustrator, InDesign, Figma, Claude, Midjourney and Firefly, on sticker-like cards. |
| Contact and footer | The form on a torn page, with a handwritten "let's talk" and an arrow. |
| Project pages (`/work/*`) and 404 | Same paper treatment. |

- The Drive "See all" buttons get the notebook button style.
- The custom cursor becomes ink-coloured.
- The lightbox keeps a dark overlay.

### Em dashes

- No "—" anywhere in rendered text, titles or meta.
- Section eyebrows become "03 / through the lens".
- In sentences, an em dash becomes a comma or a colon.
- En dashes in number ranges (₹10,000 – ₹30,000) are not em dashes and stay.

## Constraints

- Build on what exists: Astro, GSAP/ScrollTrigger, Lenis, the existing media pipeline, and data in `src/data/site.ts`.
- All existing behaviour and tests keep passing. Tests that assert dark colours get updated.
- Publishing runs through a push to `main`, after which Netlify builds automatically. Commits carry no co-author line.

## Left to the builder

- Exact SVG scribble shapes, tape colours per item, and tilt values.
- How the cover-flip loader animates.
- How the torn edges are drawn (clip-path or SVG).
- Where each section's two annotations go and what they say. They should be short, lowercase and in Bipradip's voice, e.g. "shot this one!", "my fav".
- The source of the logo SVGs. Use the official marks. If one isn't available under a usable licence, use a faithful simple badge in the brand's colours.
