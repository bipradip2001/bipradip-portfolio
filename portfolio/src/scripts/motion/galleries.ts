import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

export function initGalleries(): void {
  if (reducedMotion()) return;

  // Photos: slow zoom-out as each frame scrolls through
  document.querySelectorAll<HTMLElement>('.photo img').forEach((img) => {
    gsap.fromTo(img, { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.closest('.photo'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Staggered reveals
  for (const sel of ['.reel', '.photo']) {
    const els = gsap.utils.toArray<HTMLElement>(sel);
    gsap.set(els, { opacity: 0, y: 50 });
    ScrollTrigger.batch(els, { start: 'top 92%', once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, overwrite: true }) });
  }

  // Framed posters pop into the sentence one after another
  const frames = gsap.utils.toArray<HTMLElement>('.wall .frame');
  if (frames.length) {
    gsap.set(frames, { scale: 0, rotate: -12 });
    ScrollTrigger.create({
      trigger: '.wall', start: 'top 80%', once: true,
      onEnter: () => gsap.to(frames, { scale: 1, rotate: 0, duration: 0.6, ease: 'back.out(1.8)', stagger: 0.08, clearProps: 'transform' }),
    });
  }
}
