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
  // Each navigation gets a number. A retract only acts for the navigation it belongs to, so the
  // page-load of an older navigation can never cancel the wipe-in of a newer one.
  let nav = 0;
  let swapped = 0;
  // CSS parks the wipe at translateY(100%); hand that to GSAP as yPercent so it never mixes in a pixel y offset.
  gsap.set(wipe, { y: 0, yPercent: 100 });

  const retract = (id: number) => {
    if (id !== nav) return; // a newer navigation owns the wipe now
    inFlight = false;
    gsap.killTweensOf(wipe);
    if (reducedMotion()) { gsap.set(wipe, { yPercent: -100 }); return; }
    const y = Number(gsap.getProperty(wipe, 'yPercent'));
    if (y <= -100 || y >= 100) return; // already off-screen
    gsap.to(wipe, { yPercent: -100, duration: 0.7, ease: 'expo.inOut', delay: 0.05 });
  };

  // Resolves when the tween ends OR is killed: awaiting a bare tween hangs forever once it is killed.
  const wipeIn = () => new Promise<void>((resolve) => {
    gsap.killTweensOf(wipe);
    gsap.fromTo(wipe, { yPercent: 100 }, { yPercent: 0, duration: 0.55, ease: 'expo.inOut', onComplete: resolve, onInterrupt: resolve });
  });

  document.addEventListener('astro:before-preparation', (ev: any) => {
    if (reducedMotion() || inFlight) return;
    inFlight = true;
    const id = ++nav;
    const original = ev.loader;
    ev.loader = async () => {
      await wipeIn();
      await original();
    };
    // An aborted navigation never swaps: lift the wipe so it can't stay over the page.
    ev.signal?.addEventListener?.('abort', () => retract(id), { once: true });
  });
  document.addEventListener('astro:after-swap', () => { swapped = nav; retract(nav); });
  // page-load fires after after-swap for the same navigation; only act if no newer one has started since.
  document.addEventListener('astro:page-load', () => { if (swapped === nav) retract(nav); });
}
