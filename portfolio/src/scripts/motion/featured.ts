import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getLenis } from './smooth';

gsap.registerPlugin(ScrollTrigger);

// Pins #work and drives its track sideways with vertical scroll (desktop, motion allowed).
// Everywhere else the CSS stacked layout stands. Returns a cleanup.
export function initFeatured(): () => void {
  const section = document.querySelector<HTMLElement>('#work');
  const track = section?.querySelector<HTMLElement>('.work__track');
  if (!section || !track) return () => {};
  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    section.classList.add('is-horizontal');
    const pin = section.querySelector<HTMLElement>('.work__pin')!;
    const bar = section.querySelector<HTMLElement>('.work__progress span');
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const tween = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: pin, pin: true, start: 'top top', end: () => `+=${dist()}`, scrub: 0.8,
        invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (st) => { if (bar) bar.style.transform = `scaleX(${st.progress})`; },
      },
    });
    // Keyboard: focusing a spread scrolls the page to where that spread is on screen.
    const onFocus = (e: FocusEvent) => {
      const spread = (e.target as HTMLElement).closest<HTMLElement>('.spread');
      const st = tween.scrollTrigger;
      if (!spread || !st) return;
      pin.scrollLeft = 0;
      const p = Math.min(1, spread.offsetLeft / Math.max(1, track.scrollWidth - window.innerWidth));
      const y = st.start + (st.end - st.start) * p;
      const lenis = getLenis();
      lenis ? lenis.scrollTo(y, { immediate: true }) : window.scrollTo(0, y);
    };
    section.addEventListener('focusin', onFocus);
    return () => {
      section.removeEventListener('focusin', onFocus);
      section.classList.remove('is-horizontal');
    };
  });
  return () => mm.revert();
}
