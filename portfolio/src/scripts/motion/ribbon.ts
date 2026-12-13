import { reducedMotion } from './env';

// A yellow ribbon that loops over itself, with the services printed along it.
// The stretch that crosses OVER is drawn a second time on top, with its text shifted by the length of
// everything before it, so the words line up and never print through each other.

const LOOP = {
  box: '0 0 1180 300',
  segs: [
    'M -60 110',
    'C 120 40, 300 210, 520 170',
    'C 660 145, 760 70, 860 110',
    'C 960 150, 930 250, 840 245',
    'C 750 240, 740 150, 820 120', // crosses over the earlier stretch
    'C 900 90, 1040 150, 1260 120',
  ],
  over: 4,
};
// phones: a gentle wave, no loop, in a narrower box so the words stay readable
const WAVE = { box: '0 0 640 170', segs: ['M -40 95', 'C 120 30, 240 150, 360 95', 'C 470 45, 560 120, 700 80'], over: 0 };

const SVG = 'http://www.w3.org/2000/svg';
const lengthOf = (svg: SVGSVGElement, d: string) => {
  const p = document.createElementNS(SVG, 'path');
  p.setAttribute('d', d);
  svg.append(p);
  const l = p.getTotalLength();
  p.remove();
  return l;
};

export function initRibbon(): () => void {
  const svg = document.querySelector<SVGSVGElement>('svg.ribbon');
  if (!svg) return () => {};
  const full = svg.querySelector<SVGPathElement>('#ribbon-full')!;
  const over = svg.querySelector<SVGPathElement>('#ribbon-over')!;
  const t1 = svg.querySelector<SVGTextPathElement>('.ribbon__t1')!;
  const t2 = svg.querySelector<SVGTextPathElement>('.ribbon__t2')!;
  const phrase = t1.dataset.phrase ?? '';
  t1.textContent = t2.textContent = phrase.repeat(6);
  const phone = matchMedia('(max-width: 767px)');

  let before = 0;
  let unit = 0;
  let off = 0;
  const place = () => {
    t1.setAttribute('startOffset', String(off));
    t2.setAttribute('startOffset', String(off - before));
  };
  const layout = () => {
    const shape = phone.matches ? WAVE : LOOP;
    svg.setAttribute('viewBox', shape.box);
    full.setAttribute('d', shape.segs.join(' '));
    if (shape.over) {
      const prev = shape.segs[shape.over - 1].trim().split(/[ ,]+/);
      over.setAttribute('d', `M ${prev[prev.length - 2]} ${prev[prev.length - 1]} ${shape.segs.slice(shape.over).join(' ')}`);
      // the crossing's shadow begins only where the band starts to climb over itself, well clear of the join at
      // the bottom of the loop, so no dark patch shows there
      const shade = svg.querySelector<SVGPathElement>('.ribbon__overshade');
      if (shade) {
        shade.setAttribute('d', over.getAttribute('d')!);
        const start = lengthOf(svg, `M ${prev[prev.length - 2]} ${prev[prev.length - 1]} ${shape.segs[shape.over]}`) * 0.6;
        // one dash the path's full length, slid along so it begins at `start` (a zero-length leading dash would
        // still paint a round dot of shadow at the join)
        const L = shade.getTotalLength();
        shade.style.strokeDasharray = `${L} ${L}`;
        shade.style.strokeDashoffset = String(-start);
      }
      before = lengthOf(svg, shape.segs.slice(0, shape.over).join(' '));
    } else {
      over.removeAttribute('d');
      before = 0;
    }
    // the true repeat length of one phrase: SVG drops a trailing space when a phrase is measured alone,
    // so measure two phrases against one (each with a closing mark) and take the difference
    const measure = (str: string) => {
      const probe = document.createElementNS(SVG, 'text');
      probe.setAttribute('visibility', 'hidden');
      probe.setAttribute('class', 'ribbon__probe');
      probe.textContent = str;
      t1.parentElement!.after(probe);
      const l = probe.getComputedTextLength();
      probe.remove();
      return l;
    };
    unit = measure(phrase + phrase + 'X') - measure(phrase + 'X') || 900;
    svg.dataset.unit = String(unit);
    place();
  };
  layout();
  document.fonts?.ready.then(layout);
  phone.addEventListener('change', layout);

  if (reducedMotion()) return () => phone.removeEventListener('change', layout);

  let boost = 0;
  let last = performance.now();
  let raf = 0;
  const onScroll = () => { boost = Math.min(boost + 6, 30); };
  addEventListener('scroll', onScroll, { passive: true });
  // only drift while the ribbon is on screen
  let visible = true;
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  });
  io.observe(svg);
  const tick = (now: number) => {
    if (!visible) { raf = 0; return; }
    const dt = Math.min(48, now - last);
    last = now;
    boost *= 0.94;
    off -= (0.045 + boost * 0.01) * dt;
    if (unit && off < -unit) off += unit;
    place();
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    removeEventListener('scroll', onScroll);
    phone.removeEventListener('change', layout);
  };
}
