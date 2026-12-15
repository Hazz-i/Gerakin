import React from 'react';
import { Code2, Wand2 } from 'lucide-react';
import { LookTabs } from '@/components/LookTabs';
import { SelectField } from '@/components/ui/select';
import type { CameraMove, ProjectData, SceneItem, SceneTheme, SeoMetadata } from '@/types/gerakin';

interface AnimationEditorPanelProps {
  project: ProjectData;
  selectedSceneIdx: number;
  selectedScene?: SceneItem;
  mobileStep4Tab?: 'settings' | 'scene';
  cameraOrder: readonly CameraMove[];
  cameraLabels: Record<CameraMove, string>;
  onUpdateScene: (idx: number, patch: Partial<SceneItem>) => void;
  onOpenCodeEditor: () => void;
  onOpenRevise: () => void;
  onSubtitle: (patch: Partial<ProjectData['subtitle']>) => void;
  onCaptionBy: (by: ProjectData['captionBy']) => void;
  onWatermark: (patch: Partial<ProjectData['watermark']>) => void;
  onBackground: (bg: ProjectData['background']) => void;
  byokProviders?: Array<'claude' | 'gemini'>;
  isFreePlan?: boolean;
  isAdmin?: boolean;
  onOpenUpgrade?: () => void;
  onHookCover: (on: boolean) => void;
  onHookPatch: (patch: Partial<NonNullable<ProjectData['hook']>>) => void;
  onThumbnailPatch?: (patch: Partial<NonNullable<ProjectData['thumbnail']>>) => void;
  onPreviewHookCover: () => void;
  onSeo: (patch: Partial<SeoMetadata>) => void;
  onCopySeo: () => void;
}

const THEME_OPTIONS: Array<{ value: SceneTheme; label: string }> = [
  { value: 'paper', label: 'Terang' },
  { value: 'dusk', label: 'Senja' },
  { value: 'night', label: 'Gelap' },
];

export const AnimationEditorPanel: React.FC<AnimationEditorPanelProps> = ({
  project,
  selectedSceneIdx,
  selectedScene,
  mobileStep4Tab,
  cameraOrder,
  cameraLabels,
  onUpdateScene,
  onOpenCodeEditor,
  onOpenRevise,
  onSubtitle,
  onCaptionBy,
  onWatermark,
  onBackground,
  byokProviders,
  isFreePlan,
  isAdmin,
  onOpenUpgrade,
  onHookCover,
  onHookPatch,
  onThumbnailPatch,
  onPreviewHookCover,
  onSeo,
  onCopySeo,
}) => {
  const sceneStatus = !selectedScene
    ? 'empty'
    : selectedScene.codeError
      ? 'error'
      : selectedScene.code
        ? 'ready'
        : 'pending';

  return (
    <div className="studio-anim-editor-col">
      {selectedScene && (
        <section
          className={`scene-editor-card ${mobileStep4Tab === 'settings' ? '!hidden lg:!grid' : ''}`}
        >
          <div className="scene-editor-head">
            <span className="scene-editor-counter">
              <strong>Scene {selectedSceneIdx + 1}</strong>{' '}
              <span className="muted">· {selectedScene.duration.toFixed(1)} dtk</span>
            </span>

            <span className={`scene-status-pill ${sceneStatus}`}>
              {sceneStatus === 'ready' ? 'siap' : sceneStatus === 'error' ? 'error' : 'belum siap'}
            </span>
          </div>

          <textarea
            rows={2}
            spellCheck={false}
            className="scene-narration-input"
            aria-label="Teks narasi scene"
            placeholder="Tulis narasi scene…"
            value={selectedScene.narration}
            onChange={(e) => onUpdateScene(selectedSceneIdx, { narration: e.target.value })}
          />

          <div className="scene-editor-row3">
            <label className="field-label" style={{ margin: 0 }}>
              Kata ditebalkan
              <input
                className="field"
                placeholder="Kata kunci"
                value={selectedScene.emphasis}
                onChange={(e) => onUpdateScene(selectedSceneIdx, { emphasis: e.target.value })}
              />
            </label>
            <SelectField
              label="Latar"
              size="sm"
              value={selectedScene.theme}
              onChange={(theme) => onUpdateScene(selectedSceneIdx, { theme: theme as SceneTheme })}
              options={THEME_OPTIONS}
            />
            <label className="field-label" style={{ margin: 0 }}>
              Detik
              <input
                type="number"
                min={1.2}
                max={15}
                step={0.5}
                className="field font-mono"
                value={selectedScene.duration}
                onChange={(e) =>
                  onUpdateScene(selectedSceneIdx, { duration: Math.max(1.2, Number(e.target.value)) })
                }
              />
            </label>
          </div>

          <textarea
            rows={2}
            className="scene-visual-note"
            aria-label="Catatan visual scene"
            placeholder="Catatan atau deskripsi visual scene…"
            value={selectedScene.visual}
            onChange={(e) => onUpdateScene(selectedSceneIdx, { visual: e.target.value })}
          />

          <div className="scene-editor-footer">
            <div className="scene-editor-actions">
              <button
                type="button"
                className={selectedScene.codeError ? 'btn-danger studio-compact-btn' : 'btn-primary studio-compact-btn'}
                onClick={onOpenRevise}
              >
                <Wand2 size={13} />
                <span>{selectedScene.codeError ? 'Perbaiki animasi' : 'Revisi animasi'}</span>
              </button>
              <button type="button" className="btn-glass studio-compact-btn" onClick={onOpenCodeEditor}>
                <Code2 size={13} />
                <span>Edit kode</span>
              </button>
            </div>

            <SelectField
              ariaLabel="Gerakan kamera"
              size="sm"
              className="scene-camera-select"
              value={cameraLabels[selectedScene.camera] ? selectedScene.camera : 'auto'}
              onChange={(camera) => onUpdateScene(selectedSceneIdx, { camera: camera as CameraMove })}
              options={cameraOrder.map((cam) => ({ value: cam, label: cameraLabels[cam] }))}
            />
          </div>
        </section>
      )}

      <section
        className={`studio-look-card ${mobileStep4Tab === 'scene' ? '!hidden lg:!block' : ''} ${
          mobileStep4Tab === 'settings' ? '!border-t-0 !pt-0 lg:!border-t lg:!pt-[14px]' : ''
        }`}
      >
        <LookTabs
          project={project}
          scene={selectedScene}
          defaultOpenTab="subtitle"
          byokProviders={byokProviders}
          isFreePlan={isFreePlan}
          isAdmin={isAdmin}
          onOpenUpgrade={onOpenUpgrade}
          onSubtitle={onSubtitle}
          onCaptionBy={onCaptionBy}
          onWatermark={onWatermark}
          onBackground={onBackground}
          onHookCover={onHookCover}
          onHookPatch={onHookPatch}
          onThumbnailPatch={onThumbnailPatch}
          onPreviewHookCover={onPreviewHookCover}
          onSeo={onSeo}
          onCopySeo={onCopySeo}
        />
      </section>
    </div>
  );
};
