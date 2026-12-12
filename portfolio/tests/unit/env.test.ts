// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { reducedMotion, isMobile, isTouch } from '../../src/scripts/motion/env';

const mm = (matches: (q: string) => boolean) => {
  window.matchMedia = ((q: string) => ({ matches: matches(q), media: q, addEventListener() {}, removeEventListener() {} })) as any;
};

afterEach(() => mm(() => false));

describe('env', () => {
  it('reducedMotion follows prefers-reduced-motion', () => {
    mm((q) => q.includes('prefers-reduced-motion: reduce'));
    expect(reducedMotion()).toBe(true);
    mm(() => false);
    expect(reducedMotion()).toBe(false);
  });

  it('isMobile is true below 768px only', () => {
    Object.defineProperty(window, 'innerWidth', { value: 767, configurable: true });
    expect(isMobile()).toBe(true);
    Object.defineProperty(window, 'innerWidth', { value: 768, configurable: true });
    expect(isMobile()).toBe(false);
  });

  it('isTouch follows hover:none / pointer:coarse', () => {
    mm((q) => q.includes('hover: none'));
    expect(isTouch()).toBe(true);
    mm(() => false);
    expect(isTouch()).toBe(false);
  });
});
