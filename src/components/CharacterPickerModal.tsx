import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Play, Sparkles, User, UserX, X } from 'lucide-react';
import { CharacterAvatarThumb } from '@/components/CharacterDemoModal';
import { makeDemoProject } from '@/engine/demoScenes';
import { getTotalDuration, renderFrame } from '@/engine/renderer';
import { buildStyleDemoScenes } from '@/engine/styleDemoCatalog';
import { useModalScrollLock } from '@/hooks/useModalScrollLock';
import { CHARACTERS, getCharacterById, resolveCharacterId, type CharacterOption } from '@/lib/projectsStore';
import { getStyleById } from '@/lib/stylesCatalog';
import type { ProjectData, SceneItem, StyleCard } from '@/types/gerakin';

interface CharacterPickerModalProps {
  open: boolean;
  activeCharacterId: string;
  activeStyle?: StyleCard;
  onSelect: (characterId: string) => void;
  onClose: () => void;
}

function buildCharacterPreviewProject(character: CharacterOption, style: StyleCard): ProjectData {
  const base = makeDemoProject(style, 'style');

  if (character.id === 'none' || character.id === 'auto') {
    return {
      ...base,
      ratio: '9:16',
      characterId: character.id,
      scenes: buildStyleDemoScenes(style),
    };
  }

  const scenes: SceneItem[] = [
    {
      id: `char-demo-1-${character.id}`,
      narration: `Halo! Ini demo tampilan ${character.label} di videomu.`,
      visual: `${character.label} menyapa dan bergerak dinamis`,
      theme: 'paper',
      duration: 3.6,
      emphasis: character.label.split(' ')[0] || 'demo',
      camera: 'static',
      code: `s.ground(800, 60, 660);
s.person(360, 795, { size: 465, pose: [["wave", 0], ["point", 1.2], ["cheer", 2.4]] });
const sp = s.pop(0.25, 0.45);
s.sparkle(200, 320, 26 * sp, "#ffd23a");
s.sparkle(530, 300, 24 * sp, "#38bdf8");`,
    },
    {
      id: `char-demo-2-${character.id}`,
      narration: 'Bisa berpikir, menjelaskan, hingga merayakan hasil!',
      visual: `${character.label} berganti ekspresi pose cerita`,
      theme: 'dusk',
      duration: 3.6,
      emphasis: 'menjelaskan',
      camera: 'static',
      code: `s.ground(800, 60, 660);
s.person(360, 795, { size: 465, pose: [["think", 0], ["shrug", 1.2], ["jump", 2.4]] });
const bp = s.pop(2.4, 0.45);
s.burst(360, 310, 110 * bp, 10, "#ffd23a");`,
    },
  ];

  return {
    ...base,
    ratio: '9:16',
    characterId: character.id,
    scenes,
    subtitle: {
      ...base.subtitle,
      style: 'stiker',
      wordsPerLine: 0,
    },
  };
}

export const CharacterPickerModal: React.FC<CharacterPickerModalProps> = ({
  open,
  activeCharacterId,
  activeStyle,
  onSelect,
  onClose,
}) => {
  const resolvedActive = resolveCharacterId(activeCharacterId);
  const [previewId, setPreviewId] = useState(resolvedActive);
  const [playing, setPlaying] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const clockRef = useRef(0);
  useModalScrollLock(open);

  useEffect(() => {
    if (!open) return;
    setPreviewId(resolveCharacterId(activeCharacterId));
    setPlaying(true);
    clockRef.current = 0;
  }, [open, activeCharacterId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const demoStyle = useMemo(
    () => activeStyle ?? getStyleById('crayon') ?? getStyleById('scribble3d'),
    [activeStyle],
  );
  const previewChar = useMemo(
    () => getCharacterById(previewId) ?? CHARACTERS[0],
    [previewId],
  );
  const demoProject = useMemo(
    () => buildCharacterPreviewProject(previewChar, demoStyle),
    [previewChar, demoStyle],
  );

  useEffect(() => {
    if (!open) return;
    let raf = 0;
    let last = performance.now();
    const total = Math.max(1.5, getTotalDuration(demoProject));

    const drawAt = (tSec: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      if (canvas.width !== 288) canvas.width = 288;
      if (canvas.height !== 512) canvas.height = 512;

      ctx.save();
      ctx.setTransform(288 / 720, 0, 0, 512 / 1280, 0, 0);
      renderFrame({
        ctx,
        project: demoProject,
        style: demoStyle,
        timeSec: tSec % total,
        showTrialWatermark: false,
      });
      ctx.restore();
    };

    drawAt(clockRef.current);
    if (!playing) return;

    const tick = (now: number) => {
      const dt = Math.min(0.06, Math.max(0, (now - last) / 1000));
      last = now;
      clockRef.current += dt;
      drawAt(clockRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, playing, demoProject, demoStyle]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pilih karakter video"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[9999] grid place-items-center p-2 sm:p-4 font-sans bg-black/65 backdrop-blur-md"
    >
      <div className="style-picker-dialog w-[min(920px,100%)] h-[min(92dvh,740px)] lg:h-auto lg:max-h-[min(600px,100dvh-32px)] flex flex-col rounded-[22px] border border-solid border-[var(--glass-border)] bg-[var(--website-surface)] text-[var(--website-ink)] shadow-2xl overflow-hidden">
        <header className="flex items-center gap-2.5 px-5 sm:px-6 pt-4 pb-2.5 shrink-0">
          <User size={16} className="text-[var(--website-primary)] shrink-0" aria-hidden="true" />
          <strong className="text-[15px] sm:text-base font-bold tracking-tight">
            Pilih karakter video
          </strong>
          <span className="hidden sm:block text-xs text-[var(--website-muted)] truncate">
            Klik karakter untuk melihat demo &amp; langsung menerapkannya
          </span>
          <span className="flex-1" />
          <button type="button" onClick={onClose} aria-label="Tutup" className="modal-close-btn">
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center overflow-hidden">
          {/* Left / Top: Live 9:16 Character Preview */}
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
                  {previewChar.label}
                </span>
              </div>
            </div>
          </div>

          {/* Right / Bottom: Character Grid (independent scroll on desktop when taller than preview) */}
          <div className="flex-1 min-h-0 lg:max-h-[480px] overflow-y-auto overscroll-contain px-4 sm:px-6 py-3 lg:py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CHARACTERS.map((char) => {
                const isSelected = char.id === resolvedActive;
                return (
                  <button
                    key={char.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      clockRef.current = 0;
                      setPreviewId(char.id);
                      setPlaying(true);
                      onSelect(char.id);
                    }}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border border-solid p-3 text-left transition-colors ${
                      isSelected
                        ? 'border-[var(--website-primary)] bg-[var(--gerak-soft)]'
                        : 'border-[var(--glass-border)] bg-[var(--website-canvas)] hover:border-[var(--website-primary)]/50'
                    }`}
                  >
                    <span
                      className="inline-grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-solid border-[var(--glass-border)] bg-[var(--website-surface)] text-[var(--website-ink)]"
                      aria-hidden="true"
                    >
                      {char.look ? (
                        <CharacterAvatarThumb character={char} size={36} />
                      ) : char.id === 'auto' ? (
                        <Sparkles size={16} />
                      ) : (
                        <UserX size={16} />
                      )}
                    </span>
                    <span className="grid min-w-0 flex-1 gap-0.5">
                      <span className="flex items-center justify-between gap-1.5">
                        <strong className="truncate text-sm font-semibold text-[var(--website-ink)]">
                          {char.label}
                        </strong>
                        {isSelected && (
                          <Check size={14} className="text-emerald-500 shrink-0" aria-hidden="true" />
                        )}
                      </span>
                      <span className="line-clamp-2 text-xs leading-snug text-[var(--website-muted)]">
                        {char.desc}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
