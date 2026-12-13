import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { formatStat } from './countUp';
import { reducedMotion } from './env';
import type { Stat } from '../../data/site';

gsap.registerPlugin(ScrollTrigger);

export function initStats(): void {
  if (reducedMotion()) return;
  document.querySelectorAll<HTMLElement>('[data-stat]').forEach((el) => {
    const s = JSON.parse(el.dataset.stat!) as Stat;
    const o = { t: 0 };
    el.textContent = formatStat(s, 0);
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, {
        t: 1, duration: 1.6, ease: 'power3.out',
        onUpdate: () => { el.textContent = formatStat(s, o.t); },
        // once the number lands, tick it off with a tally in pen
        onComplete: () => el.closest('.stat')?.querySelector('.tally')?.classList.add('is-on'),
      }),
    });
  });
}
