import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);
const NS = 'http://www.w3.org/2000/svg';

/** The pin a poster's string ends at: its edge pin, or for the bottom row the pin that holds it up. */
const endPin = (print: Element) => print.querySelector('.pin--string') ?? print.querySelector('.pin--hold')!;

/** One string per poster, from its pin on the case card to the poster's pin, with a little sag. Paths are made once. */
function layStrings(board: HTMLElement, svg: SVGSVGElement): SVGPathElement[] {
  const b = board.getBoundingClientRect();
  const at = (el: Element) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]; };
  svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
  const prints = [...board.querySelectorAll('.print')];
  return prints.map((print, i) => {
    const [cx, cy] = at(board.querySelector(`.cpin[data-to="${i}"]`)!);
    const [x, y] = at(endPin(print));
    // strings hang with a little sag, except those running down to the bottom row, which are pulled taut so they
    // don't droop over the top of the poster they're pinned to
    const sag = y > cy + 20 ? 0 : Math.hypot(x - cx, y - cy) * 0.07;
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
  const notes = gsap.utils.toArray<HTMLElement>('.board__note');
  let strings = desktop() ? layStrings(board, svg) : [];
  const onResize = () => { if (desktop()) strings = layStrings(board, svg); };
  addEventListener('resize', onResize);
  if (reducedMotion()) return () => removeEventListener('resize', onResize);

  const triggers: ScrollTrigger[] = [];
  let tl: gsap.core.Timeline | undefined;
  if (desktop()) {
    gsap.set(strings, { strokeDashoffset: 1 });
    triggers.push(ScrollTrigger.create({
      trigger: board, start: 'top 70%', once: true,
      onEnter: () => {
        // posters land on the board, then a hand threads the string to each one in turn:
        // the pin goes into the card, the string runs out, the pin goes into the poster
        tl = gsap.timeline();
        tl.fromTo(prints, { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07, clearProps: 'transform' })
          .to('.board .pin--hold', { opacity: 1, duration: 0.01 }, '<')
          .fromTo('.board .pin--hold', { scale: 2.2 }, { scale: 1, duration: 0.3, ease: 'power3.in', stagger: 0.07 }, '<')
          .add(() => { strings = layStrings(board, svg); });
        prints.forEach((print, i) => {
          const from = board.querySelector(`.cpin[data-to="${i}"]`);
          const to = print.querySelector('.pin--string');
          tl!.fromTo(from, { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power3.in' })
            .to(strings[i], { strokeDashoffset: 0, duration: 0.85, ease: 'power1.inOut' });
          if (to) tl!.fromTo(to, { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power3.in' });
          tl!.add(() => {}, '+=0.08');
        });
        tl.fromTo(notes, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)', stagger: 0.15 });
      },
    }));
  } else {
    gsap.set(prints, { opacity: 0, y: 30 });
    gsap.set('.board .pin--hold', { opacity: 1 });
    triggers.push(...ScrollTrigger.batch(prints, { start: 'top 92%', once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.08 }) }));
  }
  return () => { removeEventListener('resize', onResize); tl?.kill(); triggers.forEach((t) => t.kill()); };
}
