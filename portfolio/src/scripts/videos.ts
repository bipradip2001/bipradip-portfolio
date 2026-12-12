import { isTouch } from './motion/env';

// Plays muted loops: data-play="view" while on screen; data-play="hover" on hover (desktop) or on screen (touch).
// Poster image stays underneath, so a failed/slow video never leaves a blank box.
export function initVideos(root: ParentNode = document): void {
  const vids = [...root.querySelectorAll<HTMLVideoElement>('video[data-play]:not([data-bound])')];
  const touch = isTouch();
  const play = (v: HTMLVideoElement) => {
    if (v.preload === 'none') v.preload = 'auto';
    v.play().then(() => v.parentElement?.classList.add('is-playing')).catch(() => {});
  };
  const stop = (v: HTMLVideoElement) => { v.pause(); };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target as HTMLVideoElement;
      const auto = v.dataset.play === 'view' || touch;
      if (!e.isIntersecting) stop(v);
      else if (auto) play(v);
    }
  }, { threshold: 0.35 });
  for (const v of vids) {
    v.dataset.bound = '1';
    v.addEventListener('error', () => v.parentElement?.classList.remove('is-playing'), true);
    io.observe(v);
    if (v.dataset.play === 'hover' && !touch) {
      const host = v.closest<HTMLElement>('[data-hover-host]') ?? v.parentElement!;
      host.addEventListener('mouseenter', () => play(v));
      host.addEventListener('mouseleave', () => stop(v));
      host.addEventListener('focusin', () => play(v));
      host.addEventListener('focusout', () => stop(v));
    }
  }
}
