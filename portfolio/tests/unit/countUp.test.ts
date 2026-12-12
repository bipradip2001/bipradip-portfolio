import { describe, it, expect } from 'vitest';
import { formatStat } from '../../src/scripts/motion/countUp';

describe('formatStat', () => {
  it('shows final value with decimals at t=1', () => {
    expect(formatStat({ value: 11.6, decimals: 1, suffix: 'x', label: '' }, 1)).toBe('11.6x');
  });
  it('starts at zero', () => {
    expect(formatStat({ value: 150, suffix: '+', label: '' }, 0)).toBe('0+');
  });
  it('interpolates and rounds integers', () => {
    expect(formatStat({ value: 150, suffix: '+', label: '' }, 0.5)).toBe('75+');
    expect(formatStat({ value: 375, suffix: '%', label: '' }, 0.333)).toBe('125%');
  });
  it('keeps decimals mid-way', () => {
    expect(formatStat({ value: 11.6, decimals: 1, suffix: 'x', label: '' }, 0.5)).toBe('5.8x');
  });
  it('clamps t outside 0..1', () => {
    expect(formatStat({ value: 40, suffix: '+', label: '' }, 2)).toBe('40+');
  });
});
