import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { Moon, Sun } from 'lucide-react';
import { applyTheme, readTheme, type GerakinTheme } from '@/lib/theme';
import { useLocale } from '@/lib/i18n';

type ViewTransitionLike = {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition?: () => void;
};

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { t } = useLocale();
  const [theme, setTheme] = useState<GerakinTheme>(readTheme);
  const themeRef = useRef(theme);
  const light = theme === 'light';

  useEffect(() => {
    const sync = (event: Event) => {
      const next = (event as CustomEvent<GerakinTheme>).detail;
      const synced = next === 'dark' || next === 'light' ? next : readTheme();
      themeRef.current = synced;
      setTheme(synced);
    };
    window.addEventListener('gerakin:theme-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('gerakin:theme-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const bounds = event.currentTarget.getBoundingClientRect();
    const fromPointer = event.detail > 0;
    const cx = fromPointer ? event.clientX : bounds.left + bounds.width / 2;
    const cy = fromPointer ? event.clientY : bounds.top + bounds.height / 2;
    const endRadius = Math.ceil(Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy))) + 1;
    const duration = vw < 768 ? 420 : 480;

    const next: GerakinTheme = themeRef.current === 'light' ? 'dark' : 'light';
    const apply = () => {
      themeRef.current = next;
      applyTheme(next);
      setTheme(next);
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = (document as Document & {
      startViewTransition?: (cb: () => void) => ViewTransitionLike;
    }).startViewTransition;

    if (reduced || typeof start !== 'function') {
      apply();
      return;
    }

    try {
      const transition = start.call(document, () => {
        flushSync(() => apply());
      });
      void transition.ready
        .then(() => {
          document.documentElement.animate(
            [
              { clipPath: `circle(0px at ${cx}px ${cy}px)` },
              { clipPath: `circle(${endRadius}px at ${cx}px ${cy}px)` },
            ],
            {
              duration,
              easing: 'cubic-bezier(0.32, 0, 0.25, 1)',
              fill: 'both',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => undefined);
    } catch {
      apply();
    }
  };

  const label = light
    ? t('Ganti ke mode gelap', 'Switch to dark mode')
    : t('Ganti ke mode terang', 'Switch to light mode');

  return (
    <button
      type="button"
      className={`theme-toggle group ${className}`.trim()}
      aria-pressed={light}
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      <span className="theme-toggle-icon-wrap" aria-hidden="true">
        <Sun
          className={`theme-toggle-icon ${
            light ? '-rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100 group-hover:rotate-12'
          }`}
        />
        <Moon
          className={`theme-toggle-icon ${
            light ? 'rotate-0 scale-100 opacity-100 group-hover:-rotate-12' : 'rotate-90 scale-50 opacity-0'
          }`}
        />
      </span>
    </button>
  );
}
