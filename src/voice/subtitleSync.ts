import type { SceneItem, WordTimestamp } from '@/types/gerakin';

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!clean) return 1;
  if (/^\d+$/.test(clean)) return Math.max(2, clean.length);
  const vowels = clean.match(/[aiueo]+/g);
  return Math.max(1, vowels ? vowels.length : Math.ceil(clean.length / 3));
}

export function estimateWordTimestamps(narration: string, durationSec: number): WordTimestamp[] {
  const tokens = narration.trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const weights = tokens.map((w) => {
    const base = countSyllables(w);
    const pauseBonus = /[,.!?]$/.test(w) ? 1.1 : 0;
    return base + pauseBonus;
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const usableDur = Math.max(0.8, durationSec - 0.15);
  let cursor = 0.08;
  return tokens.map((word, idx) => {
    const seg = (weights[idx] / totalWeight) * usableDur;
    const item = { word, start: Number(cursor.toFixed(3)), end: Number((cursor + seg).toFixed(3)) };
    cursor += seg;
    return item;
  });
}

export function syncAllScenesWords(scenes: SceneItem[]): SceneItem[] {
  return scenes.map((sc) => ({
    ...sc,
    words: estimateWordTimestamps(sc.narration, sc.duration),
  }));
}
