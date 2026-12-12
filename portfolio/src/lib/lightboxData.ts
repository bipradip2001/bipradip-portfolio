import media from '../data/media.json';

export type LightboxOpts = { type: 'image' | 'video' | 'embed'; src: string; title: string; poster?: string };

/** Lightbox payload for a media key (largest image, or the loop's mp4 with its poster). */
export function lightboxFor(key: string, title: string, full?: string): string {
  const m = (media as Record<string, any>)[key];
  const o: LightboxOpts = full
    ? { type: 'embed', src: full, title }
    : m.type === 'image'
      ? { type: 'image', src: m.webp, title }
      : { type: 'video', src: m.mp4, title, poster: m.poster };
  return JSON.stringify(o);
}
