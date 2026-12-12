import type { LightboxOpts } from '../lib/lightboxData';
import { getLenis } from './motion/smooth';

let opener: HTMLElement | null = null;

const dlg = () => document.querySelector<HTMLDialogElement>('dialog.lightbox');

export function openLightbox(opts: LightboxOpts): void {
  const d = dlg();
  if (!d) return;
  const stage = d.querySelector('.lightbox__stage')!;
  stage.replaceChildren();
  if (opts.type === 'image') {
    const img = document.createElement('img');
    img.src = opts.src; img.alt = opts.title;
    stage.append(img);
  } else if (opts.type === 'video') {
    const v = document.createElement('video');
    v.src = opts.src; v.controls = true; v.autoplay = true; v.loop = true; v.playsInline = true;
    if (opts.poster) v.poster = opts.poster;
    v.setAttribute('aria-label', opts.title);
    stage.append(v);
  } else {
    const f = document.createElement('iframe');
    f.src = opts.src; f.title = opts.title; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true;
    stage.append(f);
  }
  d.querySelector('.lightbox__title')!.textContent = opts.title;
  getLenis()?.stop();
  d.showModal();
  d.querySelector<HTMLElement>('.lightbox__close')!.focus();
}

export function closeLightbox(): void {
  const d = dlg();
  if (d?.open) d.close();
}

let clickBound = false;

/** Call on every page load: binds the (new) dialog; the document click handler is bound only once. */
export function initLightbox(): void {
  const d = dlg();
  if (d && !d.dataset.bound) {
    d.dataset.bound = '1';
    d.addEventListener('close', () => {
      d.querySelector('.lightbox__stage')!.replaceChildren(); // stops playback
      getLenis()?.start();
      opener?.focus();
      opener = null;
    });
    d.querySelector('.lightbox__close')!.addEventListener('click', closeLightbox);
    d.addEventListener('click', (e) => { if (e.target === d) closeLightbox(); });
  }
  if (clickBound) return;
  clickBound = true;
  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-lightbox]');
    if (!t) return;
    e.preventDefault();
    opener = t;
    openLightbox(JSON.parse(t.dataset.lightbox!));
  });
}
