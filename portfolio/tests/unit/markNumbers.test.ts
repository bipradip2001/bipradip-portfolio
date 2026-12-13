import { describe, it, expect } from 'vitest';
import { markNumbers } from '../../src/lib/markNumbers';

describe('markNumbers', () => {
  it('splits out a percentage', () => {
    expect(markNumbers('Grew engagement 375% through content.')).toEqual([
      { t: 'Grew engagement ', num: false }, { t: '375%', num: true }, { t: ' through content.', num: false },
    ]);
  });
  it('catches ranges, multipliers, plus signs and thousands', () => {
    const nums = markNumbers('reach up 30–40%, 11.6x ROAS, 120+ events, 15,000+ impressions.').filter((p) => p.num).map((p) => p.t);
    expect(nums).toEqual(['30–40%', '11.6x', '120+', '15,000+']);
  });
  it('leaves plain words alone and never swallows a full stop', () => {
    expect(markNumbers('Built the go-to-market plan.')).toEqual([{ t: 'Built the go-to-market plan.', num: false }]);
    expect(markNumbers('Founded in 2024.').filter((p) => p.num).map((p) => p.t)).toEqual(['2024']);
  });
});
