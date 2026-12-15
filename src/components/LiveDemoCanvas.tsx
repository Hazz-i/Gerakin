import React, { useEffect, useRef } from 'react';
import type { ProjectData, StyleCard } from '@/types/gerakin';
import { getTotalDuration, renderFrame } from '@/engine/renderer';
import { RATIO_DIMS } from '@/types/gerakin';
import { buildSfxTimeline } from '@/voice/sfxTimeline';
import {
  flavorForStyle,
  preloadSfxBuffers,
  startSfxPlayback,
  stopAllSfx,
  unlockSfx,
} from '@/voice/sfxSynth';

interface LiveDemoCanvasProps {
  project: ProjectData;
  style: StyleCard;
  autoPlay?: boolean;
  playing?: boolean;
  soundOn?: boolean;
  timeSec?: number;
  onTimeUpdate?: (timeSec: number) => void;
  fps?: number;
  renderScale?: number;
  className?: string;
}

export const LiveDemoCanvas: React.FC<LiveDemoCanvasProps> = ({
  project,
  style,
  autoPlay = true,
  playing,
  soundOn = false,
  timeSec,
  onTimeUpdate,
  fps = 24,
  renderScale = 1,
  className,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simTimeRef = useRef(timeSec ?? 0.9);
  const onTimeUpdateRef = useRef(onTimeUpdate);
  const soundOnRef = useRef(soundOn);
  const sfxCtrlRef = useRef<ReturnType<typeof startSfxPlayback> | null>(null);
  onTimeUpdateRef.current = onTimeUpdate;
  soundOnRef.current = soundOn;

  const isPlaying = playing ?? autoPlay;

  // Compute crisp HD backing resolution (minimum 540px wide for 9:16, up to full native dims)
  const resolveBackingDims = (canvas: HTMLCanvasElement, dims: { w: number; h: number }) => {
    const dpr = typeof window !== 'undefined' ? Math.max(window.devicePixelRatio || 1, 2) : 2;
    const cssW = canvas.clientWidth || 0;
    const targetFromDom = cssW > 0 ? Math.round(cssW * dpr) : 0;
    const minHdW = Math.round(dims.w * Math.max(0.75, Math.min(1, renderScale)));
    const targetW = Math.max(minHdW, Math.min(dims.w, targetFromDom || minHdW));
    const scale = targetW / dims.w;
    return {
      w: Math.round(dims.w * scale),
      h: Math.round(dims.h * scale),
      scale,
    };
  };

  // Manage SFX playback when unmuted
  useEffect(() => {
    if (!soundOn || !isPlaying) {
      sfxCtrlRef.current?.();
      sfxCtrlRef.current = null;
      return;
    }

    unlockSfx();
    const total = Math.max(2, getTotalDuration(project));
    const timeline = buildSfxTimeline(project, style);
    const flavor = flavorForStyle(style.id);
    void preloadSfxBuffers(timeline.map((c) => c.name));

    const ctrl = startSfxPlayback(timeline, () => simTimeRef.current % total, {
      flavor,
      kind: project.sfxKind ?? 'sinematik',
      volume: 0.85,
      manualLoop: true,
    });
    sfxCtrlRef.current = ctrl;

    return () => {
      ctrl();
      if (sfxCtrlRef.current === ctrl) {
        sfxCtrlRef.current = null;
      }
      stopAllSfx();
    };
  }, [soundOn, isPlaying, project, style]);

  // Sync external scrub time immediately when provided
  useEffect(() => {
    if (typeof timeSec !== 'number') return;
    simTimeRef.current = timeSec;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dims = RATIO_DIMS[project.ratio] || RATIO_DIMS['9:16'];
    const backing = resolveBackingDims(canvas, dims);
    if (canvas.width !== backing.w || canvas.height !== backing.h) {
      canvas.width = backing.w;
      canvas.height = backing.h;
    }
    ctx.save();
    ctx.setTransform(backing.scale, 0, 0, backing.scale, 0, 0);
    renderFrame({ ctx, project, style, timeSec });
    ctx.restore();
    if (soundOnRef.current && sfxCtrlRef.current) {
      sfxCtrlRef.current.restart(timeSec);
    }
  }, [timeSec, project, style, renderScale]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dims = RATIO_DIMS[project.ratio] || RATIO_DIMS['9:16'];
    let backing = resolveBackingDims(canvas, dims);
    canvas.width = backing.w;
    canvas.height = backing.h;

    const total = Math.max(2, getTotalDuration(project));
    let rafId = 0;
    let lastDraw = 0;
    let lastReport = 0;
    if (typeof timeSec !== 'number') {
      simTimeRef.current = 0.9;
    }
    let isVisible = false;
    let hasDrawnInitial = false;
    const interval = 1000 / Math.max(1, fps);

    const drawAt = (t: number) => {
      const nextBacking = resolveBackingDims(canvas, dims);
      if (nextBacking.w !== backing.w || nextBacking.h !== backing.h) {
        backing = nextBacking;
        canvas.width = backing.w;
        canvas.height = backing.h;
      }
      ctx.save();
      ctx.setTransform(backing.scale, 0, 0, backing.scale, 0, 0);
      renderFrame({ ctx, project, style, timeSec: t });
      ctx.restore();
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (!isVisible || document.hidden || !isPlaying) {
        rafId = 0;
        return;
      }
      if (!lastDraw || now - lastDraw >= interval) {
        const dt = lastDraw ? Math.min(0.12, (now - lastDraw) / 1000) : interval / 1000;
        lastDraw = now;
        const nextT = simTimeRef.current + dt;
        if (nextT >= total) {
          simTimeRef.current = nextT % total;
          if (soundOnRef.current && sfxCtrlRef.current) {
            sfxCtrlRef.current.restart(simTimeRef.current);
          }
        } else {
          simTimeRef.current = nextT;
        }
        drawAt(simTimeRef.current);
        if (onTimeUpdateRef.current && now - lastReport >= 90) {
          lastReport = now;
          onTimeUpdateRef.current(simTimeRef.current);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!hasDrawnInitial) {
        hasDrawnInitial = true;
        drawAt(simTimeRef.current);
      }
      if (isPlaying && !rafId && isVisible && !document.hidden) {
        lastDraw = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else if (isVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          const nextVis = Boolean(entries[0]?.isIntersecting);
          isVisible = nextVis;
          if (nextVis) startLoop();
          else stopLoop();
        },
        { rootMargin: '80px', threshold: 0.05 },
      );
      io.observe(canvas);
      return () => {
        document.removeEventListener('visibilitychange', onVisibility);
        io.disconnect();
        stopLoop();
      };
    }

    isVisible = true;
    startLoop();
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      stopLoop();
    };
  }, [project, style, isPlaying, fps, renderScale]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: '100%', height: '100%', display: 'block', objectFit: 'contain' }}
    />
  );
};
