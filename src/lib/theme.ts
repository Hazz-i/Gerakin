export type GerakinTheme = 'dark' | 'light';

const STORAGE_KEY = 'gerakin-theme';

export function readTheme(): GerakinTheme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage access issues
  }
  return document.documentElement.classList.contains('light') ? 'light' : 'dark';
}

export function applyTheme(theme: GerakinTheme) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('light', theme === 'light');
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent<GerakinTheme>('gerakin:theme-change', { detail: theme }));
}
