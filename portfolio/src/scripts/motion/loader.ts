import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(MotionPathPlugin);

// First visit of a session: the paper plane loops in, its dotted trail writes "BM.", then it shoots off and the page
// fades in. The trail is revealed by a mask drawn along the same path at the same pace, so the dots appear right
// behind the plane.
export function initLoader(): Promise<void> {
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>('.loader');
  if (!el || root.dataset.loader !== 'on') return Promise.resolve();
  try { sessionStorage.setItem('seenLoader', '1'); } catch {}
  return new Promise((resolve) => {
    let finished = false;
    const done = () => { if (finished) return; finished = true; root.dataset.loader = 'off'; resolve(); };
    const route = el.querySelector<SVGPathElement>('.loader__route')!;
    const plane = el.querySelector<SVGGElement>('.loader__plane')!;
    const reveal = el.querySelector<SVGPathElement>('.loader__reveal')!;
    const sub = el.querySelector('.loader__sub');
    const dot = el.querySelector('.loader__dot');
    const FLY = 1.3;
    const pace = 'power1.inOut';
    // a mask path can't use pathLength for its dashes, so dash it by its real length
    const L = route.getTotalLength();
    gsap.set(reveal, { strokeDasharray: `${L} ${L}`, strokeDashoffset: L });
    gsap.set(plane, { scale: 1.5, transformOrigin: '50% 50%' });
    gsap.set(dot, { scale: 0, transformOrigin: '50% 50%' });
    // when the plane passes the full stop: how far along the path that is, as a share of the flight time
    let near = 0, best = Infinity;
    for (let d = 0; d <= L; d += 4) { const p = route.getPointAtLength(d); const k = Math.hypot(p.x - 566, p.y - 318); if (k < best) { best = k; near = d / L; } }
    const ease = gsap.parseEase(pace);
    let at = 0.5; for (let lo = 0, hi = 1, i = 0; i < 30; i++) { at = (lo + hi) / 2; if (ease(at) < near) lo = at; else hi = at; }
    gsap.timeline({ onComplete: done })
      // the plane's nose points up and to the right at rest, hence the -18° offset when following the path
      .to(plane, { duration: FLY, ease: pace, motionPath: { path: route, align: route, alignOrigin: [0.5, 0.5], autoRotate: 18 } }, 0)
      .to(reveal, { strokeDashoffset: 0, duration: FLY, ease: pace }, 0)
      .to(dot, { scale: 1, duration: 0.3, ease: 'back.out(3)' }, at * FLY)
      .to(sub, { opacity: 1, duration: 0.3 }, 0.5)
      .to(el, { opacity: 0, duration: 0.3, ease: 'power1.out' }, FLY + 0.15);
    setTimeout(done, 2200); // hard cap so content is never held hostage
  });
}
