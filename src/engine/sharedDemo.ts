import { SHARED_STYLE_PREVIEWS } from '@/data/sharedStylePreviews';
import type { SceneItem } from '@/types/gerakin';

export function sharedDemo(id: string): SceneItem[] | undefined {
  const list = SHARED_STYLE_PREVIEWS[id];
  if (!list || !list.length) return undefined;
  return list.map((sc, i) => ({
    id: `${id}-${i}`,
    narration: sc.narration,
    visual: sc.narration,
    theme: sc.theme,
    duration: sc.duration,
    codeDuration: sc.duration,
    emphasis: sc.emphasis || '',
    camera: 'auto',
    code: sc.code,
  }));
}
