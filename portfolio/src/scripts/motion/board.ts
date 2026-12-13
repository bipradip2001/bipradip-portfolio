import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);
const NS = 'http://www.w3.org/2000/svg';

/** Strings sag a little between the case pin and each poster pin. Paths are made once and re-laid on resize. */
function layStrings(board: HTMLElement, svg: SVGSVGElement): SVGPathElement[] {
  const b = board.getBoundingClientRect();
  const at = (el: Element) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]; };
  const [cx, cy] = at(board.querySelector('.pin--case')!);
  svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
  return [...board.querySelectorAll('.pin:not(.pin--case)')].map((pin, i) => {
    const [x, y] = at(pin);
    const sag = Math.hypot(x - cx, y - cy) * 0.1;
    let p = svg.children[i] as SVGPathElement | undefined;
    if (!p) {
      p = document.createElementNS(NS, 'path');
      p.setAttribute('pathLength', '1');
      p.style.strokeDasharray = '1';
      svg.append(p);
    }
    p.setAttribute('d', `M${cx} ${cy} Q ${(cx + x) / 2} ${(cy + y) / 2 + sag} ${x} ${y}`);
    return p;
  });
}

/** Returns a stop function for page swaps. */
export function initBoard(): () => void {
  const board = document.querySelector<HTMLElement>('.board');
  const svg = board?.querySelector<SVGSVGElement>('.board__strings');
  if (!board || !svg) return () => {};
  const desktop = () => matchMedia('(min-width: 768px)').matches;
  const prints = gsap.utils.toArray<HTMLElement>('.board .print');
  const pins = gsap.utils.toArray<HTMLElement>('.board .pin');
  const notes = gsap.utils.toArray<HTMLElement>('.board__note');
  let strings = desktop() ? layStrings(board, svg) : [];
  const onResize = () => { if (desktop()) strings = layStrings(board, svg); };
  addEventListener('resize', onResize);
  if (reducedMotion()) return () => removeEventListener('resize', onResize);

  const triggers: ScrollTrigger[] = [];
  if (desktop()) {
    gsap.set(strings, { strokeDashoffset: 1 });
    // prints swing in from their pins, the pins press in, then the string runs out with the scroll
    triggers.push(ScrollTrigger.create({
      trigger: board, start: 'top 80%', once: true,
      onEnter: () => {
        gsap.fromTo(prints, { opacity: 0, y: -30, rotate: -14 }, { opacity: 1, y: 0, rotate: 0, duration: 0.9, ease: 'elastic.out(1, 0.55)', stagger: 0.06, clearProps: 'transform,rotate' });
        gsap.fromTo(pins, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'power3.in', stagger: 0.06, delay: 0.25 });
        gsap.fromTo(notes, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)', delay: 0.9, stagger: 0.15 });
      },
    }));
    const tl = gsap.timeline({ scrollTrigger: { trigger: board, start: 'top 70%', end: 'center 45%', scrub: 0.6 } });
    tl.to(strings, { strokeDashoffset: 0, ease: 'none', stagger: 0.08, duration: 0.5 });
    triggers.push(tl.scrollTrigger!);
  } else {
    gsap.set(prints, { opacity: 0, y: 30 });
    triggers.push(...ScrollTrigger.batch(prints, { start: 'top 92%', once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.08 }) }));
  }
  return () => { removeEventListener('resize', onResize); triggers.forEach((t) => t.kill()); };
}
