import { useEffect, useRef } from 'react';

type PixelCell = {
  col: number;
  row: number;
  alpha: number;
  maxAlpha: number;
};

const CELL = 28;
const GAP = 5;
const SIZE = CELL - GAP;
const RADIUS = 5;

export function LandingPixelTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (
      !canvas ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const activeCells = new Map<string, PixelCell>();
    let lastCellKey = '';
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const getExcludedBounds = (viewportHeight: number) => {
      const heroStage = document.querySelector<HTMLElement>('[data-hero-stage]');
      const footer = document.querySelector<HTMLElement>('footer[data-no-pixel-hover]');
      const minY = heroStage ? Math.max(0, heroStage.getBoundingClientRect().bottom) : 0;
      const maxY = footer ? Math.min(viewportHeight, footer.getBoundingClientRect().top) : viewportHeight;
      return { minY, maxY };
    };

    const draw = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const scrollY = window.scrollY;
      const { minY, maxY } = getExcludedBounds(height);
      const isLight = document.documentElement.classList.contains('light');

      ctx.clearRect(0, 0, width, height);

      if (minY >= maxY) {
        activeCells.forEach((cell, key) => {
          cell.alpha -= 0.015;
          if (cell.alpha <= 0.005) activeCells.delete(key);
        });
        rafId = activeCells.size > 0 ? window.requestAnimationFrame(draw) : 0;
        return;
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, minY, width, maxY - minY);
      ctx.clip();

      activeCells.forEach((cell, key) => {
        cell.alpha -= 0.015;
        if (cell.alpha <= 0.005) {
          activeCells.delete(key);
          return;
        }
        const x = cell.col * CELL + GAP / 2;
        const y = cell.row * CELL - scrollY + GAP / 2;
        if (y + SIZE < minY || y > maxY) return;

        ctx.fillStyle = isLight
          ? `rgba(92, 122, 18, ${(cell.alpha * cell.maxAlpha * 0.9).toFixed(3)})`
          : `rgba(255, 126, 51, ${(cell.alpha * cell.maxAlpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.roundRect(x, y, SIZE, SIZE, RADIUS);
        ctx.fill();
      });

      ctx.restore();
      rafId = activeCells.size > 0 ? window.requestAnimationFrame(draw) : 0;
    };

    const scheduleDraw = () => {
      if (!rafId) rafId = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event: globalThis.PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest('[data-hero-stage], [data-no-pixel-hover], footer')) {
        lastCellKey = '';
        return;
      }

      const { minY, maxY } = getExcludedBounds(window.innerHeight);
      if (event.clientY < minY || event.clientY >= maxY) {
        lastCellKey = '';
        return;
      }

      const scrollY = window.scrollY;
      const pageX = event.clientX;
      const pageY = event.clientY + scrollY;
      const col = Math.floor(pageX / CELL);
      const row = Math.floor(pageY / CELL);
      if (col < 0 || row < 0) return;

      const key = `${col}:${row}`;
      if (key === lastCellKey) return;
      lastCellKey = key;

      activeCells.set(key, { col, row, alpha: 1.0, maxAlpha: 0.19 });

      const localX = (pageX % CELL) / CELL;
      const localY = (pageY % CELL) / CELL;
      const dc = localX > 0.62 ? 1 : localX < 0.38 ? -1 : 0;
      const dr = localY > 0.62 ? 1 : localY < 0.38 ? -1 : 0;
      if (dc !== 0 || dr !== 0) {
        const nc = col + dc;
        const nr = row + dr;
        if (nc >= 0 && nr >= 0) {
          const nKey = `${nc}:${nr}`;
          const existing = activeCells.get(nKey);
          if (!existing || existing.alpha < 0.6) {
            activeCells.set(nKey, { col: nc, row: nr, alpha: 0.72, maxAlpha: 0.1 });
          }
        }
      }

      scheduleDraw();
    };

    const onScroll = () => {
      if (activeCells.size > 0) scheduleDraw();
    };
    const onPointerOut = (event: globalThis.PointerEvent) => {
      if (!event.relatedTarget) lastCellKey = '';
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerout', onPointerOut, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerout', onPointerOut);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas ref={canvasRef} className="landing-pixel-canvas" aria-hidden="true" />;
}
