import type { Stat } from '../../data/site';

export function formatStat(s: Stat, t: number): string {
  const k = Math.min(1, Math.max(0, t));
  const v = s.value * k;
  const n = s.decimals ? v.toFixed(s.decimals) : String(Math.round(v));
  return `${s.prefix ?? ''}${n}${s.suffix}`;
}
