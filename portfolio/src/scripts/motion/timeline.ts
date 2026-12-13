import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

export function initTimeline(): void {
  if (reducedMotion()) return;
  const body = document.querySelector<HTMLElement>('.timeline__body');
  if (!body) return;
  gsap.fromTo('.timeline__progress', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: body, start: 'top 65%', end: 'bottom 65%', scrub: 0.5 } });
  gsap.utils.toArray<HTMLElement>('[data-role]').forEach((r) => {
    gsap.from(r, { opacity: 0, x: 40, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 85%', once: true } });
    // tick each box off in turn once the role is on screen
    ScrollTrigger.create({ trigger: r, start: 'top 70%', once: true, onEnter: () => r.classList.add('is-ticked') });
  });
  gsap.utils.toArray<HTMLElement>('.tool').forEach((t, i) => {
    gsap.from(t, { opacity: 0, scale: 0.6, y: 30, duration: 0.8, ease: 'back.out(1.8)', delay: (i % 5) * 0.06, scrollTrigger: { trigger: t, start: 'top 92%', once: true } });
  });
}
