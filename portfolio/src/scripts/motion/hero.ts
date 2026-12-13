import { gsap } from 'gsap';

/** Rises the hero in, then replays its marks (selection, bubble, loops, underline, scrawl) each time it scrolls back into view. */
export function revealHero(): () => void {
  const root = document.documentElement;
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero) return () => {};
  if (!root.classList.contains('motion')) { hero.classList.add('is-revealed'); return () => {}; }
  let io: IntersectionObserver | undefined;
  const marks = () => [...hero.querySelectorAll<HTMLElement>('.sel, .hl, .hl-o')];
  const strokes = () => [...hero.querySelectorAll<SVGPathElement>('.scribble path')];
  const replay = () => {
    io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) {
        hero.classList.remove('is-revealed');
        marks().forEach((m) => m.classList.remove('is-in'));
        gsap.killTweensOf(strokes());
        gsap.set(strokes(), { strokeDashoffset: 1 });
      } else if (!hero.classList.contains('is-revealed')) {
        hero.classList.add('is-revealed');
        marks().forEach((m) => m.classList.add('is-in'));
        gsap.to(strokes(), { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out', stagger: 0.12, delay: 0.2 });
      }
    });
    io.observe(hero);
  };
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => { hero.classList.add('is-revealed'); replay(); } });
  tl.to('#hero .line__inner', { y: 0, yPercent: 0, transform: 'translateY(0%)', duration: 1.2, stagger: 0.08 })
    .to('#hero [data-reveal]', { opacity: 1, y: 0, transform: 'translateY(0px)', duration: 1, stagger: 0.1 }, 0.35);
  return () => { tl.kill(); io?.disconnect(); };
}
