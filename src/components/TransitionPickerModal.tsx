import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Play, Shuffle, X } from 'lucide-react';
import { makeDemoProject } from '@/engine/demoScenes';
import { renderFrame } from '@/engine/renderer';
import { buildStyleDemoScenes } from '@/engine/styleDemoCatalog';
import { getTransitionSpec, renderTransition, resolveSceneTransition } from '@/engine/transitions';
import { useModalScrollLock } from '@/hooks/useModalScrollLock';
import { TRANSITION_OPTIONS, type StyleCard, type TransitionName } from '@/types/gerakin';

interface TransitionPickerModalProps {
  open: boolean;
  activeTransition: TransitionName;
  activeStyle: StyleCard;
  pace: 'energik' | 'santai';
  onSelect: (transition: TransitionName) => void;
  onClose: () => void;
}

export const TransitionPickerModal: React.FC<TransitionPickerModalProps> = ({
  open,
  activeTransition,
  activeStyle,
  pace,
  onSelect,
  onClose,
}) => {
  const [previewId, setPreviewId] = useState<TransitionName>(activeTransition);
  const [playing, setPlaying] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const clockRef = useRef(0);
  useModalScrollLock(open);

  useEffect(() => {
    if (!open) return;
    setPreviewId(activeTransition);
    setPlaying(true);
    clockRef.current = 0;
  }, [open, activeTransition]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const demoPair = useMemo(() => {
    const base = makeDemoProject(activeStyle, 'style');
    const scenes = buildStyleDemoScenes(activeStyle);
    const s0 = scenes[0];
    const s1 = scenes[1] || scenes[0];
    const projA = { ...base, pace, scenes: [s0] };
    const projB = { ...base, pace, scenes: [s1] };
    const tA = Math.min(Math.max(1.2, (s0?.duration ?? 3) - 0.35), 1.8);
    const tB = Math.min(Math.max(1.2, (s1?.duration ?? 3) - 0.35), 1.8);
    return { projA, projB, tA, tB, scenes };
  }, [activeStyle, pace]);

  const effectiveTransition: TransitionName = useMemo(() => {
    if (previewId !== 'auto') return previewId;
    return resolveSceneTransition(0, { transition: 'auto', pace, scenes: demoPair.scenes }, activeStyle);
  }, [previewId, demoPair, activeStyle, pace]);

  useEffect(() => {
    if (!open) return;
    let raf = 0;
    let last = performance.now();

    // Offscreen pre-rendered pair for crisp 60fps transition playback in the user's active style
    const bufA = document.createElement('canvas');
    bufA.width = 720;
    bufA.height = 1280;
    const ctxA = bufA.getContext('2d');
    if (ctxA) {
      renderFrame({
        ctx: ctxA,
        project: demoPair.projA,
        style: activeStyle,
        timeSec: demoPair.tA,
        showTrialWatermark: false,
      });
    }

    const bufB = document.createElement('canvas');
    bufB.width = 720;
    bufB.height = 1280;
    const ctxB = bufB.getContext('2d');
    if (ctxB) {
      renderFrame({
        ctx: ctxB,
        project: demoPair.projB,
        style: activeStyle,
        timeSec: demoPair.tB,
        showTrialWatermark: false,
      });
    }

    const spec = getTransitionSpec(effectiveTransition);
    const transDur = Math.max(0.32, spec.len * 1.45);
    const holdDur = 0.72;
    const halfCycle = holdDur + transDur;
    const fullCycle = halfCycle * 2;
    const accent = activeStyle.accent || activeStyle.colors?.[0] || '#ff6a13';

    const drawAt = (tSec: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      if (canvas.width !== 288) canvas.width = 288;
      if (canvas.height !== 512) canvas.height = 512;

      const phase = tSec % fullCycle;
      const forward = phase < halfCycle;
      const local = forward ? phase : phase - halfCycle;
      const fromImg = forward ? bufA : bufB;
      const toImg = forward ? bufB : bufA;

      ctx.save();
      ctx.setTransform(288 / 720, 0, 0, 512 / 1280, 0, 0);
      ctx.clearRect(0, 0, 720, 1280);

      if (local < holdDur) {
        ctx.drawImage(fromImg, 0, 0);
      } else {
        const p = Math.min(1, Math.max(0, (local - holdDur) / transDur));
        renderTransition(
          ctx,
          720,
          1280,
          effectiveTransition,
          p,
          (c) => c.drawImage(fromImg, 0, 0),
          (c) => c.drawImage(toImg, 0, 0),
          accent,
        );
      }
      ctx.restore();
    };

    drawAt(clockRef.current);
    if (!playing) return;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      clockRef.current += dt;
      drawAt(clockRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, playing, demoPair, activeStyle, effectiveTransition]);

  if (!open) return null;

  const activeMeta = TRANSITION_OPTIONS.find((item) => item.id === previewId) ?? TRANSITION_OPTIONS[0];

  const modal = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pilih transisi antar scene"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[9999] grid place-items-center p-2 sm:p-4 font-sans bg-black/65 backdrop-blur-md"
    >
      <div className="style-picker-dialog w-[min(920px,100%)] h-[min(92dvh,740px)] lg:h-auto lg:max-h-[min(600px,100dvh-32px)] flex flex-col rounded-[22px] border border-solid border-[var(--glass-border)] bg-[var(--website-surface)] text-[var(--website-ink)] shadow-2xl overflow-hidden">
        <header className="flex items-center gap-2.5 px-5 sm:px-6 pt-4 pb-2.5 shrink-0">
          <Shuffle size={16} className="text-[var(--website-primary)] shrink-0" aria-hidden="true" />
          <strong className="text-[15px] sm:text-base font-bold tracking-tight">
            Pilih transisi antar scene
          </strong>
          <span className="hidden sm:block text-xs text-[var(--website-muted)] truncate">
            Preview pakai gaya {activeStyle.label}
          </span>
          <span className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="modal-close-btn"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center overflow-hidden">
          {/* Left: Live Transition Stage in Active Style */}
          <div className="shrink-0 bg-transparent p-3 sm:p-4 lg:p-5 flex items-center justify-center">
            <div
              onClick={() => setPlaying((p) => !p)}
              title={playing ? 'Klik untuk jeda' : 'Klik untuk putar'}
              className="relative h-[clamp(200px,30dvh,280px)] lg:h-[460px] rounded-2xl overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.28)] border border-solid border-[var(--glass-border)] bg-[#111] cursor-pointer select-none"
              style={{ aspectRatio: '9 / 16' }}
            >
              <canvas ref={canvasRef} className="w-full h-full block object-contain" />
              {!playing && (
                <div className="absolute inset-0 bg-black/30 grid place-items-center text-white">
                  <span className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-sm border border-solid border-white/20 grid place-items-center">
                    <Play size={20} className="ml-0.5" />
                  </span>
                </div>
              )}
              <div className="absolute bottom-2.5 inset-x-2.5 flex justify-center pointer-events-none">
                <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-white text-[11px] font-semibold">
                  {activeMeta.label}
                  {previewId === 'auto' ? ` (${effectiveTransition})` : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Transition Cards Grid (sticky header + click-only selection) */}
          <div className="flex-1 min-h-0 lg:max-h-[480px] overflow-y-auto overscroll-contain px-4 sm:px-6 pb-4">
            <div className="sticky top-0 z-10 bg-[var(--website-surface)] pt-3 pb-2.5 mb-2">
              <strong className="text-sm font-bold text-[var(--website-ink)]">{activeMeta.label}</strong>
              <p className="mt-0.5 mb-0 text-xs text-[var(--website-muted)]">{activeMeta.hint}</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TRANSITION_OPTIONS.map((item) => {
                const selected = item.id === previewId;
                const used = item.id === activeTransition;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      clockRef.current = 0.55;
                      setPreviewId(item.id);
                      setPlaying(true);
                      onSelect(item.id);
                    }}
                    className={`flex flex-col items-start gap-1 rounded-xl border border-solid px-3 py-2.5 text-left cursor-pointer transition-colors duration-150 ${
                      selected
                        ? 'border-[var(--website-primary)] bg-[var(--gerak-soft)] text-[var(--website-ink)]'
                        : 'border-[var(--glass-border)] bg-[var(--website-elevated)] text-[var(--website-ink)] hover:bg-[var(--website-primary)]/10'
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-1">
                      <strong className="text-xs font-bold truncate">{item.label}</strong>
                      {used && <Check size={13} className="text-emerald-500 shrink-0" />}
                    </span>
                    <small className="text-[11px] leading-snug text-[var(--website-muted)] line-clamp-2">
                      {item.hint}
                    </small>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};
