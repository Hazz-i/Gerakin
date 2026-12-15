import extraStyles from '@/data/extra-styles.json';
import stylesJson from '@/data/styles-all.json';
import type { StyleCard } from '@/types/gerakin';

const CUSTOM_STYLES_KEY = 'gerakin-custom-styles';

export const REMOVED_STYLE_IDS = new Set([
  'papercollage-hazz',
  'motion3d-hazz',
  'auto',
  'auto-new',
]);

export const BUILTIN_STYLES: StyleCard[] = ([...stylesJson, ...extraStyles] as StyleCard[]).filter(
  (st) => !REMOVED_STYLE_IDS.has(st.id),
);

export function loadCustomStyles(): StyleCard[] {
  try {
    const raw = localStorage.getItem(CUSTOM_STYLES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StyleCard[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomStyle(style: StyleCard): StyleCard[] {
  const existing = loadCustomStyles().filter((s) => s.id !== style.id);
  const next = [{ ...style, isCustom: true }, ...existing];
  localStorage.setItem(CUSTOM_STYLES_KEY, JSON.stringify(next));
  return next;
}

export function deleteCustomStyle(id: string): StyleCard[] {
  const next = loadCustomStyles().filter((s) => s.id !== id);
  localStorage.setItem(CUSTOM_STYLES_KEY, JSON.stringify(next));
  return next;
}

export function getAllStyles(): StyleCard[] {
  return [...loadCustomStyles(), ...BUILTIN_STYLES];
}

export function getStyleById(id: string): StyleCard {
  const all = getAllStyles();
  return all.find((s) => s.id === id) || BUILTIN_STYLES[0];
}

export function getStyleCategories(): string[] {
  const set = new Set<string>();
  BUILTIN_STYLES.forEach((s) => set.add(s.category));
  return ['Semua', ...Array.from(set)];
}

export const LANDING_DEMO_STYLE_IDS = [
  'scribble3d',
  'papercut',
  'uiweb',
  'blueprint',
  'retro',
  'oneline',
  'isometrik',
];
