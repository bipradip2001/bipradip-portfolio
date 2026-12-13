import { gsap } from 'gsap';

export function revealHero(): void {
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  if (!root.classList.contains('motion')) { hero?.classList.add('is-revealed'); return; }
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => hero?.classList.add('is-revealed') });
  tl.to('#hero .line__inner', { y: 0, yPercent: 0, transform: 'translateY(0%)', duration: 1.2, stagger: 0.08 })
    .to('#hero [data-reveal]', { opacity: 1, y: 0, transform: 'translateY(0px)', duration: 1, stagger: 0.1 }, 0.35);
}
