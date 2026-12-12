import { gsap } from 'gsap';

export function initLoader(): Promise<void> {
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>('.loader');
  if (!el || root.dataset.loader !== 'on') return Promise.resolve();
  try { sessionStorage.setItem('seenLoader', '1'); } catch {}
  return new Promise((resolve) => {
    const done = () => { root.dataset.loader = 'off'; resolve(); };
    gsap.timeline({ onComplete: done })
      .to(el.querySelectorAll('.loader__ch'), { yPercent: -110, y: 0, duration: 0.6, ease: 'expo.out', stagger: 0.025 }, 0)
      .set(el.querySelectorAll('.loader__ch'), { yPercent: 0 }, 0)
      .fromTo(el.querySelectorAll('.loader__ch'), { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'expo.out', stagger: 0.025 }, 0)
      .to(el.querySelector('.loader__bar span'), { scaleX: 1, duration: 0.8, ease: 'power2.inOut' }, 0.1)
      .to(el, { yPercent: -100, duration: 0.7, ease: 'expo.inOut' }, 0.95);
    setTimeout(done, 2200); // hard cap so content is never held hostage
  });
}
