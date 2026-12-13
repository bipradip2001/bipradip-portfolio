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

/** The plane flies an ellipse round the photo: the far half passes behind it (small, faint), the near half in front.
 *  A dotted trail follows it, each dot on the same side of the photo as the plane was when it passed. */
export function initHeroExtras(): () => void {
  const fig = document.querySelector<HTMLElement>('.hero__poster');
  const plane = fig?.querySelector<SVGElement>('.hero__plane');
  const back = fig?.querySelector<HTMLElement>('.flight--back');
  const front = fig?.querySelector<HTMLElement>('.flight--front');
  const lines = [...document.querySelectorAll<HTMLElement>('.hero__line')];
  const stops: (() => void)[] = [];
  if (!document.documentElement.classList.contains('motion')) return () => {};

  // notes: write one, hold, swap to the next
  if (lines.length) {
    let k = 0;
    const show = () => { lines.forEach((l, i) => l.classList.toggle('is-on', i === k)); k = (k + 1) % lines.length; };
    show();
    const id = setInterval(show, 5200);
    stops.push(() => clearInterval(id));
  }

  if (fig && plane && back && front && getComputedStyle(plane).display !== 'none') {
    const N = 26;
    const dots = Array.from({ length: N }, (_, i) => { const d = document.createElement('i'); d.style.opacity = String(0.55 * (1 - i / N)); return d; });
    const tilt = (-14 * Math.PI) / 180;
    let raf = 0;
    let visible = true;
    const pos = (a: number) => {
      const w = fig.offsetWidth, h = fig.offsetHeight;
      const ex = Math.cos(a) * w * 0.72, ey = Math.sin(a) * h * 0.26;
      return { x: w / 2 + ex * Math.cos(tilt) - ey * Math.sin(tilt), y: h * 0.42 + ex * Math.sin(tilt) + ey * Math.cos(tilt), near: Math.sin(a) > 0, depth: Math.sin(a) };
    };
    const t0 = performance.now();
    let heading: number | null = null;
    const tick = (now: number) => {
      raf = 0;
      if (!visible) return;
      const a = ((now - t0) / 7000) * Math.PI * 2;
      const p = pos(a), q = pos(a + 0.02);
      // the nose eases round to where it's heading instead of snapping, and the plane grows and shrinks smoothly
      // with its distance; it only swaps sides of the photo at the far left and right, clear of the photo
      const want = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      if (heading === null) heading = want;
      heading += ((((want - heading) % 360) + 540) % 360 - 180) * 0.12;
      const size = 0.92 + 0.14 * p.depth;
      plane.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${heading + 18}deg) scale(${size})`;
      plane.style.zIndex = p.near ? '4' : '0';
      plane.style.opacity = String(0.85 + 0.15 * p.depth);
      dots.forEach((d, i) => {
        const t = pos(a - 0.09 * (i + 1));
        d.style.transform = `translate(${t.x}px, ${t.y}px)`;
        const host = t.near ? front : back;
        if (d.parentElement !== host) host.append(d);
      });
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick); });
    io.observe(fig);
    stops.push(() => { cancelAnimationFrame(raf); io.disconnect(); dots.forEach((d) => d.remove()); });
  }
  return () => stops.forEach((s) => s());
}
