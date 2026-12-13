import { gsap } from 'gsap';
import { isTouch, reducedMotion } from './env';

type Parts = { el: HTMLElement; label: HTMLElement; rx: (v: number) => void; ry: (v: number) => void; dx: (v: number) => void; dy: (v: number) => void };
let parts: Parts | null = null;
let bound = false;

function build(): Parts {
  const el = document.createElement('div');
  el.className = 'cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span class="cursor__ring"><span class="cursor__label"></span></span><span class="cursor__dot"></span>';
  document.body.append(el);
  const ring = el.querySelector<HTMLElement>('.cursor__ring')!;
  const dot = el.querySelector<HTMLElement>('.cursor__dot')!;
  const dur = reducedMotion() ? 0 : 0.45;
  return {
    el,
    label: el.querySelector<HTMLElement>('.cursor__label')!,
    rx: gsap.quickTo(ring, 'x', { duration: dur, ease: 'power3' }),
    ry: gsap.quickTo(ring, 'y', { duration: dur, ease: 'power3' }),
    dx: gsap.quickTo(dot, 'x', { duration: 0.08 }),
    dy: gsap.quickTo(dot, 'y', { duration: 0.08 }),
  };
}

/** Safe to call on every page load: the router swaps <body>, so the cursor element is rebuilt when missing. */
export function initCursor(): void {
  if (isTouch()) return;
  if (!parts || !parts.el.isConnected) parts = build();
  if (bound) return;
  bound = true;
  window.addEventListener('pointermove', (e) => {
    if (!parts) return;
    const { el, label, rx, ry, dx, dy } = parts;
    el.classList.add('is-on');
    rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY);
    const t = (e.target as Element | null)?.closest?.('[data-cursor], a, button, [data-cursor-hover]');
    const text = t?.getAttribute('data-cursor') ?? '';
    label.textContent = text;
    el.classList.toggle('has-label', !!text);
    el.classList.toggle('is-hover', !!t && !text);
    // ink cursor vanishes on the dark cutting mat; switch to paper colours there
    el.classList.toggle('on-dark', !!(e.target as Element | null)?.closest?.('.mat'));
  }, { passive: true });
  document.addEventListener('pointerleave', () => parts?.el.classList.remove('is-on'));
}
