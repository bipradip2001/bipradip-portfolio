import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let tick: ((t: number) => void) | null = null;

export function getLenis(): Lenis | null {
  return lenis;
}

export function initSmooth(): Lenis | null {
  destroySmooth();
  if (reducedMotion()) return null;
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: { offset: -40 } });
  lenis.on('scroll', ScrollTrigger.update);
  tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function destroySmooth(): void {
  if (tick) gsap.ticker.remove(tick);
  lenis?.destroy();
  lenis = null;
  tick = null;
}

/** Scroll to an in-page section, after pin spacers exist (positions change once the featured track pins). */
export function scrollToSection(id: string, immediate = false): void {
  const el = document.getElementById(id);
  if (!el) return;
  ScrollTrigger.refresh();
  if (lenis) lenis.scrollTo(el, { immediate, offset: 0, force: true });
  else el.scrollIntoView({ behavior: immediate || reducedMotion() ? 'auto' : 'smooth' });
}

let anchorsBound = false;
/** Same-page hash links (e.g. nav "/#work" while on "/") scroll smoothly instead of going through the router. */
export function initAnchors(): void {
  if (anchorsBound) return;
  anchorsBound = true;
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === '#main') return;
    e.preventDefault();
    e.stopPropagation();
    history.pushState(null, '', url.hash);
    scrollToSection(url.hash.slice(1));
  }, true);
}
