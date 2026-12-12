import { gsap } from 'gsap';

// Notebook cover that flips open on the first visit of a session.
export function initLoader(): Promise<void> {
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>('.loader');
  if (!el || root.dataset.loader !== 'on') return Promise.resolve();
  try { sessionStorage.setItem('seenLoader', '1'); } catch {}
  return new Promise((resolve) => {
    let finished = false;
    const done = () => { if (finished) return; finished = true; root.dataset.loader = 'off'; resolve(); };
    const cover = el.querySelector('.loader__cover');
    gsap.timeline({ onComplete: done })
      .from(cover, { y: 30, opacity: 0, duration: 0.45, ease: 'expo.out' })
      .to(cover, { rotateY: -100, duration: 0.9, ease: 'power3.inOut' }, 0.75)
      .to(el, { opacity: 0, duration: 0.35, ease: 'power1.out' }, 1.45);
    setTimeout(done, 2200); // hard cap so content is never held hostage
  });
}
