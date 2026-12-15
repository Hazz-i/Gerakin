import React, { useEffect, useMemo, useRef } from 'react';
import { Film } from 'lucide-react';
import { renderFrame } from '@/engine/renderer';
import { RATIO_DIMS, type ProjectData, type SceneItem, type StyleCard } from '@/types/gerakin';

interface SceneThumbTimelineProps {
  project: ProjectData;
  style: StyleCard;
  selectedSceneIdx: number;
  onSelectScene: (idx: number) => void;
}

interface ThumbCardProps {
  project: ProjectData;
  style: StyleCard;
  scene: SceneItem;
  idx: number;
  sceneStart: number;
  dur: number;
  selected: boolean;
  onSelect: (idx: number) => void;
}

const SceneThumbCard: React.FC<ThumbCardProps> = React.memo(
  ({ project, style, scene, idx, sceneStart, dur, selected, onSelect }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const dims = RATIO_DIMS[project.ratio] || RATIO_DIMS['9:16'];
    const thumbScale = 220 / Math.max(dims.w, dims.h);
    const cw = Math.max(64, Math.round(dims.w * thumbScale));
    const ch = Math.max(64, Math.round(dims.h * thumbScale));
    const aspectRatioCss = project.ratio.replace(':', ' / ');

    useEffect(() => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      if (canvas.width !== cw) canvas.width = cw;
      if (canvas.height !== ch) canvas.height = ch;

      // Sample cleanly inside the scene, avoiding the 0.5s hook cover and end transitions
      const safeLocal = Math.min(
        Math.max(idx === 0 && project.hookCover ? 0.55 : 0.35, dur * 0.48),
        Math.max(0.15, dur - 0.65),
      );
      const sampleTime = sceneStart + Math.min(dur - 0.05, Math.max(0.05, safeLocal));

      ctx.save();
      ctx.clearRect(0, 0, cw, ch);
      ctx.scale(cw / dims.w, ch / dims.h);
      renderFrame({
        ctx,
        project,
        style,
        timeSec: sampleTime,
        showTrialWatermark: false,
      });
      ctx.restore();
    }, [
      cw,
      ch,
      dims.w,
      dims.h,
      idx,
      dur,
      sceneStart,
      scene.code,
      scene.theme,
      scene.narration,
      scene.emphasis,
      scene.camera,
      scene.duration,
      project.ratio,
      project.styleId,
      project.background,
      project.subtitle,
      project.captionBy,
      project.watermark,
      project.hookCover,
      style,
      project,
    ]);

    const hasError = Boolean(scene.codeError);

    return (
      <button
        type="button"
        className={`thumb-tl-item ${selected ? 'selected' : ''} ${hasError ? 'has-error' : ''}`}
        aria-pressed={selected}
        title={`Scene ${idx + 1} (${dur.toFixed(1)}s): ${scene.narration}`}
        onClick={() => onSelect(idx)}
      >
        <span className="thumb-tl-frame" style={{ aspectRatio: aspectRatioCss }}>
          <canvas ref={canvasRef} className="thumb-tl-canvas" />
          <span className="thumb-tl-dur font-mono">{dur.toFixed(1)}s</span>
        </span>
        <span className="thumb-tl-meta">
          <strong>Scene {idx + 1}</strong>
        </span>
      </button>
    );
  },
);

SceneThumbCard.displayName = 'SceneThumbCard';

export const SceneThumbTimeline: React.FC<SceneThumbTimelineProps> = ({
  project,
  style,
  selectedSceneIdx,
  onSelectScene,
}) => {
  const segments = useMemo(() => {
    let acc = 0;
    return project.scenes.map((scene, idx) => {
      const dur = Math.max(1, scene.duration || 4);
      const start = acc;
      acc += dur;
      return { scene, idx, start, dur };
    });
  }, [project.scenes]);

  return (
    <section className="studio-thumb-timeline anim-reveal" aria-label="Timeline scene">
      <div className="studio-thumb-timeline-head">
        <span className="studio-thumb-timeline-title">
          <Film size={15} aria-hidden="true" />
          <strong>Timeline</strong>
        </span>
      </div>

      {project.scenes.length === 0 ? (
        <div className="muted" style={{ fontSize: 12.5, padding: '12px 2px' }}>
          Belum ada scene di proyek ini.
        </div>
      ) : (
        <div className="studio-thumb-timeline-strip">
          {segments.map(({ scene, idx, start, dur }) => (
            <SceneThumbCard
              key={scene.id}
              project={project}
              style={style}
              scene={scene}
              idx={idx}
              sceneStart={start}
              dur={dur}
              selected={selectedSceneIdx === idx}
              onSelect={onSelectScene}
            />
          ))}
        </div>
      )}
    </section>
  );
};
