import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Move, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { defaultCaptionPosition, resolveCaptionStyle } from '@/engine/captionStyles';
import { SceneThumbTimeline } from '@/components/studio/SceneThumbTimeline';
import { Slider } from '@/components/ui/slider';
import { useGsapReveal } from '@/hooks/useGsapReveal';
import type { ProjectData, StyleCard } from '@/types/gerakin';

interface AnimationStageProps {
  project: ProjectData;
  activeStyle: StyleCard;
  selectedSceneIdx: number;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onCanvasMounted?: () => void;
  playing: boolean;
  playTime: number;
  totalDur: number;
  onTogglePlay: () => void;
  onRestart: () => void;
  onScrub: (nextT: number) => void;
  onToggleSfx: () => void;
  onSelectScene: (idx: number) => void;
  onSubtitle: (patch: Partial<ProjectData['subtitle']>) => void;
  onWatermark?: (patch: Partial<ProjectData['watermark']>) => void;
  isFreePlan?: boolean;
}

function formatClock(sec: number) {
  const whole = Math.max(0, Math.floor(sec));
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function clampCaptionFrac(v: number) {
  return Math.round(Math.min(0.92, Math.max(0.08, v)) * 100) / 100;
}

export const AnimationStage: React.FC<AnimationStageProps> = ({
  project,
  activeStyle,
  selectedSceneIdx,
  canvasRef,
  onCanvasMounted,
  playing,
  playTime,
  totalDur,
  onTogglePlay,
  onRestart,
  onScrub,
  onToggleSfx,
  onSelectScene,
  onSubtitle,
  onWatermark,
  isFreePlan = false,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const wmDragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const [draggingCaption, setDraggingCaption] = useState(false);
  const [draggingWm, setDraggingWm] = useState(false);
  const [snappedCenterX, setSnappedCenterX] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideControlsTimerRef = useRef<number | null>(null);

  const clearHideControlsTimer = () => {
    if (hideControlsTimerRef.current !== null) {
      window.clearTimeout(hideControlsTimerRef.current);
      hideControlsTimerRef.current = null;
    }
  };

  const scheduleHideControls = () => {
    clearHideControlsTimer();
    if (!playing) return;
    hideControlsTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
      hideControlsTimerRef.current = null;
    }, 1800);
  };

  const revealControls = () => {
    setControlsVisible(true);
    scheduleHideControls();
  };

  useEffect(() => {
    if (!playing) {
      clearHideControlsTimer();
      setControlsVisible(true);
      return;
    }
    scheduleHideControls();
    return clearHideControlsTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  useGsapReveal(wrapRef, {
    selector: '.anim-reveal',
    deps: [project.id],
    y: 10,
    duration: 0.28,
    stagger: 0.04,
  });

  useEffect(() => {
    onCanvasMounted?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const aspectRatioCss = project.ratio.replace(':', ' / ');
  const aspectNumeric =
    project.ratio === '16:9' ? 16 / 9 : project.ratio === '1:1' ? 1 : project.ratio === '3:4' ? 3 / 4 : 9 / 16;
  const safeTotal = Math.max(1, totalDur);
  const sfxEnabled = project.sfxOn !== false;

  const captionStyleId = resolveCaptionStyle(project.subtitle.style);
  const captionVisible = captionStyleId !== 'off' && project.captionBy !== 'off';
  const defaultPos = defaultCaptionPosition(captionStyleId, project.ratio);
  const captionX = project.subtitle.x ?? defaultPos.x;
  const captionY =
    project.subtitle.y ??
    (project.subtitle.yPos != null ? project.subtitle.yPos / 100 : defaultPos.y);
  const captionBoxWidthPct = Math.min(88, Math.max(36, Math.round(74 * (project.subtitle.width ?? 1))));

  const wmVisible =
    !isFreePlan &&
    Boolean(onWatermark) &&
    project.watermark.enabled !== false &&
    Boolean(project.watermark.text?.trim() || project.watermark.logoDataUrl);
  const wmX = typeof project.watermark.x === 'number' ? project.watermark.x : 50;
  const wmY = typeof project.watermark.y === 'number' ? project.watermark.y : 50;

  const handleWmPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!onWatermark || isFreePlan) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    wmDragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: wmX,
      originY: wmY,
    };
    setDraggingWm(true);
    setSnappedCenterX(Math.abs(wmX - 50) < 2);
  };

  const handleWmPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = wmDragRef.current;
    const frame = frameRef.current;
    if (!drag || drag.pointerId !== e.pointerId || !frame || !onWatermark) return;
    e.stopPropagation();
    const rect = frame.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const rawX = drag.originX + ((e.clientX - drag.startClientX) / rect.width) * 100;
    const rawY = drag.originY + ((e.clientY - drag.startClientY) / rect.height) * 100;
    const snapX = Math.abs(rawX - 50) <= 2.5;
    const nextX = snapX ? 50 : Math.round(Math.min(94, Math.max(6, rawX)));
    const nextY = Math.round(Math.min(94, Math.max(6, rawY)));
    setSnappedCenterX(snapX);
    onWatermark({ x: nextX, y: nextY });
  };

  const finishWmDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = wmDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    wmDragRef.current = null;
    setDraggingWm(false);
    setSnappedCenterX(false);
  };

  const sceneSegments = useMemo(() => {
    let acc = 0;
    return project.scenes.map((sc, idx) => {
      const dur = Math.max(1, sc.duration || 4);
      const start = acc;
      acc += dur;
      return { sc, idx, start, end: acc, dur };
    });
  }, [project.scenes]);

  const handleCaptionPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: captionX,
      originY: captionY,
    };
    setDraggingCaption(true);
    setSnappedCenterX(Math.abs(captionX - 0.5) < 0.015);
  };

  const handleCaptionPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const frame = frameRef.current;
    if (!drag || drag.pointerId !== e.pointerId || !frame) return;
    e.stopPropagation();
    const rect = frame.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const rawX = drag.originX + (e.clientX - drag.startClientX) / rect.width;
    const rawY = drag.originY + (e.clientY - drag.startClientY) / rect.height;

    const isCenterSnap = Math.abs(rawX - 0.5) <= 0.025;
    const nextX = isCenterSnap ? 0.5 : clampCaptionFrac(rawX);
    const nextY = clampCaptionFrac(rawY);

    setSnappedCenterX(isCenterSnap);
    onSubtitle({ x: nextX, y: nextY });
  };

  const finishCaptionDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStateRef.current = null;
    setDraggingCaption(false);
    setSnappedCenterX(false);
  };

  return (
    <div ref={wrapRef} className="studio-anim-workspace studio-anim-stage-only">
      {/* FOCUSED PREVIEW CANVAS WITH CAPTION DRAG + BOTTOM OVERLAY TRANSPORT */}
      <div className="studio-anim-preview-col anim-reveal" id="video-preview">
        <div className="studio-preview-stage-wrap">
          <div
            ref={frameRef}
            className={`studio-player-frame ${draggingCaption ? 'is-dragging-caption' : ''}`}
            onPointerEnter={revealControls}
            onPointerMove={revealControls}
            onPointerDown={revealControls}
            onFocusCapture={revealControls}
            onPointerLeave={() => {
              if (playing) scheduleHideControls();
            }}
            style={
              {
                aspectRatio: aspectRatioCss,
                ['--preview-aspect' as string]: String(aspectNumeric),
              } as React.CSSProperties
            }
          >
            <canvas
              ref={canvasRef}
              onClick={onTogglePlay}
              style={{ width: '100%', height: '100%', display: 'block', cursor: 'pointer' }}
            />

            {/* Vertical center snap guide line when dragging caption or watermark near X=50% */}
            {(draggingCaption || draggingWm) && snappedCenterX && (
              <div className="studio-caption-snap-guide" aria-hidden="true" />
            )}

            {/* Interactive Draggable Watermark Layer */}
            {wmVisible && (
              <div
                role="slider"
                tabIndex={0}
                aria-label="Geser posisi watermark di preview"
                aria-valuetext={`Watermark X ${Math.round(wmX)}%, Y ${Math.round(wmY)}%`}
                className={`studio-caption-drag-box ${draggingWm ? 'is-dragging' : ''}`}
                style={{
                  left: `${wmX}%`,
                  top: `${wmY}%`,
                  width: '38%',
                  minHeight: 44,
                }}
                onPointerDown={handleWmPointerDown}
                onPointerMove={handleWmPointerMove}
                onPointerUp={finishWmDrag}
                onPointerCancel={finishWmDrag}
                onClick={(e) => e.stopPropagation()}
                title="Klik & seret untuk memindahkan posisi watermark"
              >
                <span className="studio-caption-drag-pill" aria-hidden="true">
                  <Move size={11} />
                  <span>{draggingWm ? `${Math.round(wmX)}% · ${Math.round(wmY)}%` : 'Geser watermark'}</span>
                </span>
              </div>
            )}

            {/* Transparent Interactive Caption Drag Layer */}
            {captionVisible && (
              <div
                role="slider"
                tabIndex={0}
                aria-label="Geser posisi subtitle di preview"
                aria-valuetext={`X ${Math.round(captionX * 100)}%, Y ${Math.round(captionY * 100)}%`}
                className={`studio-caption-drag-box ${draggingCaption ? 'is-dragging' : ''}`}
                style={{
                  left: `${(captionX * 100).toFixed(2)}%`,
                  top: `${(captionY * 100).toFixed(2)}%`,
                  width: `${captionBoxWidthPct}%`,
                }}
                onPointerDown={handleCaptionPointerDown}
                onPointerMove={handleCaptionPointerMove}
                onPointerUp={finishCaptionDrag}
                onPointerCancel={finishCaptionDrag}
                onClick={(e) => e.stopPropagation()}
                title="Klik & seret untuk memindahkan posisi subtitle"
              >
                <span className="studio-caption-drag-pill" aria-hidden="true">
                  <Move size={11} />
                  <span>
                    {draggingCaption
                      ? `${Math.round(captionX * 100)}% · ${Math.round(captionY * 100)}%`
                      : 'Geser subtitle'}
                  </span>
                </span>
              </div>
            )}

            {/* Bottom Scrim Overlay: Playhead + Controls inside Canvas */}
            <div
              className={`studio-player-overlay ${playing && !controlsVisible ? 'is-hidden' : ''}`}
              onPointerDown={(e) => {
                e.stopPropagation();
                revealControls();
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="studio-transport-scrubber">
                <Slider
                  min={0}
                  max={safeTotal}
                  step={0.05}
                  value={playTime}
                  aria-label="Posisi pemutaran"
                  onValueChange={onScrub}
                  className="w-full"
                />
              </div>

              <div className="studio-transport-row">
                <div className="studio-transport-actions">
                  <button
                    type="button"
                    className="studio-transport-play"
                    aria-label={playing ? 'Jeda' : 'Putar'}
                    title={playing ? 'Jeda' : 'Putar'}
                    onClick={onTogglePlay}
                  >
                    {playing ? <Pause size={15} /> : <Play size={15} style={{ marginLeft: 1 }} />}
                  </button>
                  <button
                    type="button"
                    className="studio-overlay-icon-btn"
                    aria-label="Ulang dari awal"
                    title="Ulang dari awal"
                    onClick={onRestart}
                  >
                    <RotateCcw size={14} />
                  </button>
                  <button
                    type="button"
                    className={`studio-overlay-icon-btn ${sfxEnabled ? 'is-on' : ''}`}
                    aria-label={sfxEnabled ? 'Matikan efek suara' : 'Nyalakan efek suara'}
                    title={sfxEnabled ? 'Efek suara aktif' : 'Efek suara mati'}
                    onClick={onToggleSfx}
                  >
                    {sfxEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                  </button>
                </div>

                <span className="studio-overlay-time font-mono">
                  {formatClock(playTime)} <span>/ {formatClock(totalDur)}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scene Segments Bar Outside Below Preview Frame */}
        {sceneSegments.length > 0 && (
          <div className="studio-scene-segments studio-scene-segments-below" aria-label="Indikator urutan scene">
            {sceneSegments.map(({ sc, idx, dur }) => {
              const isActive = idx === selectedSceneIdx;
              return (
                <button
                  key={sc.id}
                  type="button"
                  className={`studio-scene-seg ${isActive ? 'active' : ''} ${sc.codeError ? 'has-error' : ''}`}
                  style={{ flexGrow: dur }}
                  title={`Scene ${idx + 1} (${dur.toFixed(1)}s)`}
                  aria-label={`Lompat ke Scene ${idx + 1}`}
                  onClick={() => onSelectScene(idx)}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* WRAPPING SEAMLESS THUMBNAIL TIMELINE DIRECTLY BELOW PREVIEW */}
      <SceneThumbTimeline
        project={project}
        style={activeStyle}
        selectedSceneIdx={selectedSceneIdx}
        onSelectScene={onSelectScene}
      />
    </div>
  );
};
