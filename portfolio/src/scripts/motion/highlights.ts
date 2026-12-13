import { reducedMotion } from './env';

/** Marks each highlight as it scrolls into view, so CSS can sweep the marker across it once. */
export function initHighlights(): void {
  const els = [...document.querySelectorAll<HTMLElement>('.hl, .hl-o, .sel')];
  if (reducedMotion() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }, { rootMargin: '0px 0px -15% 0px' });
  els.forEach((e) => io.observe(e));
  document.addEventListener('astro:before-swap', () => io.disconnect(), { once: true });
}
