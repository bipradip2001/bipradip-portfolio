const mq = (q: string) => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches;

export const reducedMotion = (): boolean => mq('(prefers-reduced-motion: reduce)');
export const isTouch = (): boolean => mq('(hover: none)') || mq('(pointer: coarse)');
export const isMobile = (): boolean => typeof window !== 'undefined' && window.innerWidth < 768;
