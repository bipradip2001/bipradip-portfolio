# Notebook portfolio, round 2: design

Approved by Bipradip in conversation on 2026-12-13 ("Yes, build it"), after three rounds of mockups
(`.superpowers/brainstorm/2297-1797141539/content/round2.html`, `round3.html`, `round4.html`).

## Intent

The notebook redesign is live. Bipradip wants it livelier and more playful so visitors keep scrolling:
- hand-drawn things move;
- the page reacts to the visitor;
- a few surprises.

At the same time, fix what reads badly. The audience is the same: brands and agencies hiring a brand
marketing and content specialist. Success means a site that feels handmade and fun, with nothing hard
to read and nothing overlapping.

## Goals

1. **Hero.**
   - The poster sits still, tilted about 4°, like a print stuck on the page. It has no sway or breathing animation.
   - Only the tape animates: it slaps down, presses flat, and a shine runs across it. Small beads of glue then squeeze out at its edges.
   - Highlight elements from the reference, all in the existing fonts:
     - a blue text-selection box with round handles on "Marketing";
     - a white pop-up bubble "(that's me!)" (replaces the old "that's me!" note and arrow);
     - a thin red multi-loop circle around "Specialist";
     - a red underline under "& Content";
     - a red handwritten note in Caveat, "500+ creatives, not a typo", with a curved arrow.
   - All of these draw in on load and replay when the hero scrolls back into view.
2. **Ribbon banner replaces the straight marquee.**
   - A yellow ribbon with a loop, like the menu reference. The words run along it in Space Grotesk 700, uppercase.
   - Where the loop crosses itself, the ribbon passes over and under cleanly, so the words never print on top of each other. The over-crossing part is drawn on top, with its own text offset to match.
   - It drifts on its own and speeds up briefly while the page scrolls.
   - On phones (under 768px) it is a gentle wave with no loop.
   - With reduced motion it is static.
3. **Red margin line and binder holes.**
   - They never sit under text or media. They show only in the left gutter on screens wide enough for a clear gutter, and are hidden otherwise.
   - They never show over the green mat.
   - A graphite pencil line draws down the margin as you scroll, as the scroll-progress marker.
4. **Pencil cursor** (replaces the orange dot, ring and circle cursor).
   - A small yellow pencil, tip up-left. The tip is the exact click point.
   - Moving the mouse draws a light graphite line. Holding the button draws darker, thicker lines.
   - All strokes fade out 2 to 3 seconds after the pointer stops.
   - Over photos and reels, a small Caveat label ("open" or "play") sits beside the tip.
   - Links, buttons and media keep working, and dragging never selects text while drawing.
   - Fine-pointer devices only: touch devices keep normal behaviour, and the system cursor returns inside the lightbox.
5. **Scribbles and highlights.**
   - Circles become smoother double-loop marker strokes in thin red (#e2553a).
   - Every highlight on the site animates in when it scrolls into view: yellow marker sweeps and the orange band, plus the hero's selection box, circles and underlines.
6. **Links.** Every link and text button gets a wavy pen line that draws under it on hover or focus and erases on leave: nav, LinkedIn, email, "see all on Drive", footer and project links.
7. **Stats.** Numbers count up when they appear, with tally marks scratched beside them. The first stat keeps the double-loop circle.
8. **Featured work is readable.** Tag pills and "at Sukha Dukha Media" use ink-level contrast, at least 4.5:1 on paper.
9. **Photography.**
   - Add one tall photo from the Photography Drive folder, chosen to close the visible hole.
   - The column bottoms end within about one caption-height of each other at 1440px.
10. **Poster section** (replaces the pinned and taped poster grid), like the DROOL reference.
    - A big Space Grotesk sentence, "Posters that stop the scroll.", with the posters set inline among the words in thin black frames with a white mat.
    - Frames pop into place one after another when the section scrolls in.
    - Hovering a frame tilts and lifts it. Clicking opens the lightbox.
    - Under 768px the sentence sits above a tidy 3-column grid.
    - The sentence is placeholder copy Bipradip may replace.
11. **Reels.**
    - Six more vertical clips.
    - A new "long-form" row of wide 16:9 clips. These are 8-second cuts from his longer 1920×1080 videos in the Production Drive folder; Claude chooses which.
    - The Typography reel gets a preview frame that isn't blank.
12. **Timeline "what I've done".**
    - Bullets in Caveat.
    - The arrows become checkboxes that tick themselves one by one as the list scrolls in.
    - Key numbers get yellow marker highlights that sweep in.
13. **Tools.** 20 tools in small labelled groups, as peel-off stickers (a corner lifts on hover):
    - Design: Photoshop, Illustrator, InDesign, Figma, Canva, Lightroom.
    - Video and audio: Premiere Pro, Audition, Frame.io.
    - AI: Firefly, Midjourney, Higgsfield, Claude Code.
    - Marketing: HubSpot, Sprout Social, Brandwatch, Semrush, Mailchimp.
    - Team: Miro, Slack.
    - New uses come from Bipradip's list:
      - Frame.io: video review and production collaboration.
      - Miro: creative brainstorming and campaign mapping.
      - Slack: agency team communication.
      - Audition: audio editing and sound production.
      - HubSpot: CRM, marketing automation and customer journeys.
      - Sprout Social: social media management and analytics.
      - Brandwatch: social listening, consumer insights and brand monitoring.
      - Semrush: SEO, competitor research and keyword planning.
      - Mailchimp: email marketing and campaign automation.
      - Canva: quick social creatives (Claude's wording).
      - Higgsfield: AI video generation (Claude's wording).
14. **Contact.**
    - The "let's talk" note and arrow sit right beside the form, pointing into it.
    - On a successful send, the form folds into a paper plane that flies off, and "sent!" is scribbled where it was.
15. **Extras.**
    - Margin doodles: a star, lightbulb, camera and megaphone that draw themselves in. At most one per section.
    - Two or three yellow sticky-note asides that flutter on hover. They hold no invented facts, only playful pointers:
      - "psst: you can draw with the pencil"
      - "click any photo to see it big"
16. **No em dashes** anywhere rendered. This is already true, and the existing tests keep it true.

## Non-goals

- No new fonts. Space Grotesk, Inter Tight, Caveat and Permanent Marker stay (Bipradip rejected Inter Tight headlines and the Rock Salt, Gochi and Kalam hands).
- No hanging or swinging posters, and no clothesline.
- No coffee stain, confetti easter egg or page-flip transition (not picked).
- No copy changes beyond the new strings named above.

## Anti-goals

- Anything that covers text or media, or makes text harder to read.
- Motion that never stops, or that ignores reduced-motion settings.
- A drawing pencil that leaves permanent marks or blocks clicks.
- Invented claims about Bipradip's work.

## Constraints

- Stack: Astro 7, GSAP + ScrollTrigger, Lenis, the sharp media pipeline, Vitest and Playwright.
- Work on branch `notebook-round-2`. Nothing reaches `main` until Bipradip approves the finished site; main auto-deploys to Netlify.
- Commits carry no Co-Authored-By line.
- Lighthouse (mobile) floors stay:
  - performance ≥ 0.85
  - LCP ≤ 2500 ms
  - accessibility ≥ 0.9
- All decoration is `aria-hidden`.
- With reduced motion: no drawing-in or ribbon drift, and highlights appear finished.
- No horizontal scroll at 360px.
- Red text on paper uses #c4381f (≥ 4.5:1); #e2553a is for strokes only.
- Logo marks: Simple Icons (CC0) where available. Otherwise, faithful badges recreated in brand colours, as in round 1.

## Approaches considered

- **Ribbon.**
  - Chosen: SVG `textPath`, with the over-crossing stretch redrawn on top and its text offset by the length of the path before it. Pure CSS can't bend text.
  - Rejected: a canvas ribbon, which would lose crisp text and accessibility.
- **Pencil drawing.**
  - Chosen: one fixed, non-interactive canvas layer, with strokes stored in page coordinates so they scroll with the page while fading.
  - Rejected: SVG paths per stroke, which are heavier for long scribbles.
- **Poster sentence.**
  - Chosen: a flex-wrapped inline sentence with frames sized in `em`, so they scale with the type.
  - Rejected: an absolute-positioned collage, which breaks on resize.

## Left to the builder

Exact curve shapes, timings and easing; which Drive photo and videos to use (tall photo; true 16:9 sources);
doodle drawings; tally-mark style; which sections get sticky notes; badge artwork for logos missing from Simple Icons.
