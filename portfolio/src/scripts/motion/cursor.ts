import { gsap } from 'gsap';
import { isTouch, reducedMotion } from './env';

let started = false;

export function initCursor(): void {
  if (started || isTouch()) return;
  started = true;
  const el = document.createElement('div');
  el.className = 'cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span class="cursor__ring"><span class="cursor__label"></span></span><span class="cursor__dot"></span>';
  document.body.append(el);
  const ring = el.querySelector<HTMLElement>('.cursor__ring')!;
  const dot = el.querySelector<HTMLElement>('.cursor__dot')!;
  const label = el.querySelector<HTMLElement>('.cursor__label')!;
  const dur = reducedMotion() ? 0 : 0.45;
  const rx = gsap.quickTo(ring, 'x', { duration: dur, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: dur, ease: 'power3' });
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08 });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.08 });

  window.addEventListener('pointermove', (e) => {
    el.classList.add('is-on');
    rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY);
    const t = (e.target as Element | null)?.closest?.('[data-cursor], a, button, [data-cursor-hover]');
    const text = t?.getAttribute('data-cursor') ?? '';
    label.textContent = text;
    el.classList.toggle('has-label', !!text);
    el.classList.toggle('is-hover', !!t && !text);
  }, { passive: true });
  document.addEventListener('pointerleave', () => el.classList.remove('is-on'));
}
