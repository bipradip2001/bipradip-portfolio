import { gsap } from 'gsap';
import { reducedMotion } from './env';

// Orange/black wipe played around Astro ClientRouter navigations.
export function initTransitions(): void {
  const wipe = document.querySelector<HTMLElement>('.transition-wipe');
  if (!wipe || wipe.dataset.bound) return;
  wipe.dataset.bound = '1';

  document.addEventListener('astro:before-preparation', (ev: any) => {
    if (reducedMotion()) return;
    const original = ev.loader;
    ev.loader = async () => {
      await gsap.fromTo(wipe, { yPercent: 100 }, { yPercent: 0, duration: 0.55, ease: 'expo.inOut' });
      await original();
    };
  });
  document.addEventListener('astro:after-swap', () => {
    if (reducedMotion()) return;
    gsap.fromTo(wipe, { yPercent: 0 }, { yPercent: -100, duration: 0.7, ease: 'expo.inOut', delay: 0.05 });
  });
}
