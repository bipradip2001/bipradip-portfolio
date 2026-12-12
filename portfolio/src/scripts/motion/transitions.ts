import { gsap } from 'gsap';
import { reducedMotion } from './env';

// Orange wipe played around Astro ClientRouter navigations.
// Guarded so repeated clicks never leave it covering the page: one wipe-in per navigation burst,
// and it is always retracted once the new page is in.
export function initTransitions(): void {
  const wipe = document.querySelector<HTMLElement>('.transition-wipe');
  if (!wipe || wipe.dataset.bound) return;
  wipe.dataset.bound = '1';
  let inFlight = false;
  // CSS parks the wipe at translateY(100%); hand that to GSAP as yPercent so it never mixes in a pixel y offset.
  gsap.set(wipe, { y: 0, yPercent: 100 });

  const retract = () => {
    inFlight = false;
    gsap.killTweensOf(wipe);
    if (reducedMotion()) { gsap.set(wipe, { yPercent: -100 }); return; }
    const y = Number(gsap.getProperty(wipe, 'yPercent'));
    if (y <= -100 || y >= 100) return; // already off-screen
    gsap.to(wipe, { yPercent: -100, duration: 0.7, ease: 'expo.inOut', delay: 0.05 });
  };

  document.addEventListener('astro:before-preparation', (ev: any) => {
    if (reducedMotion() || inFlight) return;
    inFlight = true;
    const original = ev.loader;
    ev.loader = async () => {
      gsap.killTweensOf(wipe);
      await gsap.fromTo(wipe, { yPercent: 100 }, { yPercent: 0, duration: 0.55, ease: 'expo.inOut' });
      await original();
    };
  });
  document.addEventListener('astro:after-swap', retract);
  document.addEventListener('astro:page-load', retract);
}
