import { isTouch } from './env';

// The cursor is a little pencil. Like a drawing app, it only leaves a mark while the button is held
// down and dragged; every stroke fades away a couple of seconds after drawing stops. The canvas never takes clicks.

type Stroke = { pts: [number, number][]; heavy: boolean; t: number };

const FADE_START = 1600; // ms after the last move
const FADE_LEN = 900; // gone by ~2.5 s
const NEW_STROKE_GAP = 120; // ms without movement starts a new stroke

const PENCIL_SVG = `<svg class="pencil" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g transform="translate(1 1) rotate(45)">
<path d="M0 0 L9 -4 L9 4 Z" fill="#f2dcb8" stroke="#151515" stroke-width="1.3" stroke-linejoin="round"/>
<path d="M0 0 L3 -1.3 L3 1.3 Z" fill="#151515"/>
<rect x="9" y="-4" width="22" height="8" fill="#ffd84a" stroke="#151515" stroke-width="1.3"/>
<rect x="31" y="-4" width="3" height="8" fill="#bbb" stroke="#151515" stroke-width="1.3"/>
<rect x="34" y="-4" width="5" height="8" rx="1.5" fill="#f2a7a0" stroke="#151515" stroke-width="1.3"/></g></svg>`;

let strokes: Stroke[] = [];
let cur: Stroke | null = null;
let lastMove = 0;
let raf = 0;
let bound = false;

function parts() {
  let canvas = document.querySelector<HTMLCanvasElement>('canvas.ink');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'ink';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    document.body.insertAdjacentHTML('beforeend', PENCIL_SVG + '<span class="pencil__label" aria-hidden="true"></span>');
    size(canvas);
  }
  return {
    canvas,
    pencil: document.querySelector<SVGSVGElement>('svg.pencil')!,
    label: document.querySelector<HTMLElement>('.pencil__label')!,
  };
}

function size(c: HTMLCanvasElement) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = innerWidth * dpr;
  c.height = innerHeight * dpr;
  c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function draw(now: number) {
  raf = 0;
  const { canvas } = parts();
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  const idle = now - lastMove;
  const alpha = idle < FADE_START ? 1 : Math.max(0, 1 - (idle - FADE_START) / FADE_LEN);
  if (alpha === 0) { strokes = []; cur = null; return; }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of strokes) {
    if (s.pts.length < 2) continue;
    ctx.strokeStyle = s.heavy ? `rgba(40,40,40,${0.85 * alpha})` : `rgba(90,88,84,${0.45 * alpha})`;
    ctx.lineWidth = s.heavy ? 2.6 : 1.2;
    ctx.beginPath();
    ctx.moveTo(s.pts[0][0] - scrollX, s.pts[0][1] - scrollY);
    for (let i = 1; i < s.pts.length - 1; i++) {
      const [x0, y0] = s.pts[i];
      const [x1, y1] = s.pts[i + 1];
      ctx.quadraticCurveTo(x0 - scrollX, y0 - scrollY, (x0 + x1) / 2 - scrollX, (y0 + y1) / 2 - scrollY);
    }
    ctx.stroke();
  }
  raf = requestAnimationFrame(draw);
}

const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };

/** Safe to call on every page load: the router swaps <body>, so the pencil and canvas are rebuilt when missing. */
export function initPencil(): void {
  if (isTouch()) return;
  document.documentElement.classList.add('has-pencil');
  strokes = [];
  cur = null;
  parts();
  if (bound) return;
  bound = true;

  addEventListener('resize', () => size(parts().canvas));
  addEventListener('scroll', () => { if (strokes.length) kick(); }, { passive: true });
  // dragging to doodle must not select text (inputs keep their normal behaviour)
  // ...but a press that starts on text still selects it, so visitors can copy words
  document.addEventListener('selectstart', (e) => { if (pressing && !onText) e.preventDefault(); });
  let pressing = false;
  let onText = false;
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    pressing = true;
    cur = null;
    const t = e.target as Element | null;
    onText = !!t?.closest?.('p, h1, h2, h3, h4, li, a, span, label, input, textarea, [contenteditable]') && !t?.closest?.('button, .frame, .photo, .reel');
  });
  addEventListener('pointerup', () => { pressing = false; cur = null; });

  addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const { pencil, label } = parts();
    const inDialog = !!document.querySelector('dialog[open]');
    pencil.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    label.style.transform = `translate(${e.clientX + 24}px, ${e.clientY + 16}px)`;
    const target = (e.target as Element | null)?.closest?.('[data-cursor]');
    const text = (target?.getAttribute('data-cursor') ?? '').toLowerCase();
    label.textContent = text;
    label.classList.toggle('is-on', !!text && !inDialog);
    if (inDialog) return;

    // no button, no mark: just moving the pencil around draws nothing
    const down = (e.buttons & 1) === 1;
    if (!down || (pressing && onText)) { cur = null; return; }
    const now = performance.now();
    lastMove = now;
    const heavy = true;
    if (!cur || now - cur.t > NEW_STROKE_GAP) {
      cur = { pts: [], heavy, t: now };
      strokes.push(cur);
    }
    cur.t = now;
    cur.pts.push([e.clientX + scrollX, e.clientY + scrollY]);
    kick();
  }, { passive: true });
}

/** A graphite line that draws down the margin as the page scrolls. */
export function initMarginProgress(): void {
  const line = document.querySelector<HTMLElement>('.margin-progress');
  if (!line || line.dataset.bound) return;
  line.dataset.bound = '1';
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    line.style.transform = `scaleY(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  document.addEventListener('astro:page-load', update);
  update();
}
