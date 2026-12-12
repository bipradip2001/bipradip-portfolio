import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion, isTouch } from './env';

gsap.registerPlugin(ScrollTrigger);

export function initGalleries(): void {
  if (reducedMotion()) return;

  // Photos: slow zoom-out as each frame scrolls through
  document.querySelectorAll<HTMLElement>('.photo img').forEach((img) => {
    gsap.fromTo(img, { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.closest('.photo'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Staggered reveals
  for (const sel of ['.poster', '.reel', '.photo']) {
    const els = gsap.utils.toArray<HTMLElement>(sel);
    gsap.set(els, { opacity: 0, y: 50 });
    ScrollTrigger.batch(els, { start: 'top 92%', once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, overwrite: true }) });
  }

  // Poster tilt toward cursor (desktop only)
  if (isTouch()) return;
  document.querySelectorAll<HTMLElement>('.poster').forEach((p) => {
    const inner = p.querySelector<HTMLElement>('.poster__inner')!;
    const rx = gsap.quickTo(inner, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const ry = gsap.quickTo(inner, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    p.addEventListener('mousemove', (e) => {
      const r = p.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      ry(x * 16); rx(-y * 16); // ≤ 8° each way
    });
    p.addEventListener('mouseleave', () => { rx(0); ry(0); });
  });
}
