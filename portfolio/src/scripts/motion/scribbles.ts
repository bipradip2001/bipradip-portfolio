import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

// Draws each .scribble stroke in once, when it scrolls into view.
export function initScribbles(): void {
  const paths = [...document.querySelectorAll<SVGPathElement>('.scribble path')];
  if (reducedMotion()) { paths.forEach((p) => (p.style.strokeDashoffset = '0')); return; }
  paths.forEach((p) => {
    const svg = p.ownerSVGElement!;
    const draw = () => gsap.to(p, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out', delay: 0.15 });
    if (svg.getBoundingClientRect().top < window.innerHeight) { draw(); return; }
    ScrollTrigger.create({ trigger: svg, start: 'top 88%', once: true, onEnter: draw });
  });
}
