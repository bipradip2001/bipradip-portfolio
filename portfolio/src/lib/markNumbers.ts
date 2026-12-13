export type Part = { t: string; num: boolean };

// 375%, 30–40%, 11.6x, 120+, 15,000+, 2024 (a trailing full stop or comma stays outside)
const NUM = /\d(?:[\d,.]*\d)?(?:[–-]\d(?:[\d,.]*\d)?)?(?:\+|%|x(?![a-z]))?/gi;

/** Splits text so the figures in it can be marked with a highlighter. */
export function markNumbers(text: string): Part[] {
  const parts: Part[] = [];
  let at = 0;
  for (const m of text.matchAll(NUM)) {
    if (m.index! > at) parts.push({ t: text.slice(at, m.index), num: false });
    parts.push({ t: m[0], num: true });
    at = m.index! + m[0].length;
  }
  if (at < text.length) parts.push({ t: text.slice(at), num: false });
  return parts;
}
