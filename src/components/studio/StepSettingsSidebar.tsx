import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  buildVoiceText,
  usesIdeas,
} from '@/prompts/builders';
import { copyToClipboard } from '@/prompts/handoff';
import { AnimationGroupsPanel } from '@/components/studio/AnimationGroupsPanel';
import { AudioUploadDropzone } from '@/components/studio/AudioUploadDropzone';
import {
  DurationField,
  ExactDurationNote,
  SceneCountField,
  autoSceneCount,
  formatDuration,
} from '@/components/SatsetFields';
import { SelectField } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { GEMINI_VOICES, previewVoiceSample } from '@/voice/voiceData';
import { syncAllScenesWords } from '@/voice/subtitleSync';
import { useGsapReveal } from '@/hooks/useGsapReveal';
import type { AccountInfo, IdeaItem, ProjectData, StyleCard } from '@/types/gerakin';

interface StepSettingsSidebarProps {
  project: ProjectData;
  activeStyle: StyleCard;
  stylesCount: number;
  selectedIdea?: IdeaItem;
  exporting: boolean;
  maxSeconds: number;
  planScenes: number;
  creditForLongDuration?: boolean;
  credits?: number;
  onNeedCredits?: () => void;
  ideaAiCard: React.ReactNode;
  narrationCard: React.ReactNode;
  extraScenes: string;
  onChangeExtraScenes: (v: string) => void;
  visibleKeys: AccountInfo['keys'];
  byokProviders: Array<'claude' | 'gemini'>;
  recording: boolean;
  size: number;
  groupCount: number;
  groupIndex: number;
  onChangeGroupIndex: (idx: number) => void;
  showExportButton?: boolean;
  exportPercent?: number | null;
  hasExportDownload?: boolean;
  disabledExport?: boolean;
  onOpenExportModal?: () => void;
  mobileStep4Tab?: 'settings' | 'scene';
  onChangeMobileStep4Tab?: (tab: 'settings' | 'scene') => void;
  animationEditor?: React.ReactNode;
  onUpdateProject: (updater: (p: ProjectData) => ProjectData) => void;
  onSetDuration: (seconds: number) => void;
  onOpenStylePicker: () => void;
  onOpenCustomStyle: () => void;
  onOpenByokModal: (provider: 'gemini' | 'elevenlabs') => void;
  onStartRecording: () => void;
  pushToast: (msg: string, kind?: 'success' | 'error' | 'info') => void;
}

export const StepSettingsSidebar: React.FC<StepSettingsSidebarProps> = ({
  project,
  activeStyle,
  selectedIdea,
  exporting,
  maxSeconds,
  planScenes,
  creditForLongDuration = false,
  credits = 0,
  onNeedCredits,
  ideaAiCard,
  narrationCard,
  extraScenes,
  onChangeExtraScenes,
  visibleKeys,
  byokProviders,
  recording,
  size,
  groupCount,
  groupIndex,
  onChangeGroupIndex,
  showExportButton = false,
  exportPercent = null,
  hasExportDownload = false,
  disabledExport = false,
  onOpenExportModal,
  mobileStep4Tab = 'settings',
  onChangeMobileStep4Tab,
  animationEditor,
  onUpdateProject,
  onSetDuration,
  onOpenStylePicker,
  onOpenByokModal,
  onStartRecording,
  pushToast,
}) => {
  const asideRef = useRef<HTMLElement | null>(null);
  const rightPaneRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [voiceCopied, setVoiceCopied] = useState(false);
  useGsapReveal(contentRef, { deps: [project.step], y: 8, duration: 0.24 });

  useEffect(() => {
    if (asideRef.current) asideRef.current.scrollTop = 0;
    if (rightPaneRef.current) rightPaneRef.current.scrollTop = 0;
  }, [project.step, project.id]);

  const step2Ready = project.scenes.length > 0;

  const exportTriggerButton =
    showExportButton && onOpenExportModal ? (
      <div className="studio-sidebar-export-wrap hidden lg:block">
        <button
          type="button"
          className="btn-primary studio-sidebar-export-btn w-full"
          disabled={disabledExport && !exporting && !hasExportDownload}
          onClick={onOpenExportModal}
        >
          <Download size={15} aria-hidden="true" />
          <span>
            {exporting && exportPercent !== null
              ? `Mengekspor ${exportPercent}%…`
              : hasExportDownload
                ? 'Unduh / Export Video'
                : 'Export Video'}
          </span>
        </button>
      </div>
    ) : null;

  if (project.step === 4) {
    return (
      <aside
        ref={asideRef}
        id="video-settings"
        className="studio-col studio-sidebar-panel is-step4-split"
      >
        <div ref={contentRef} className="studio-step4-left-pane" key={`${project.step}-left`}>
          {exportTriggerButton}
          <AnimationGroupsPanel
            project={project}
            activeStyle={activeStyle}
            byokProviders={byokProviders}
            size={size}
            groupCount={groupCount}
            groupIndex={groupIndex}
            onChangeGroupIndex={onChangeGroupIndex}
            onUpdateProject={onUpdateProject}
            onGoVoiceTab={() => onUpdateProject((p) => ({ ...p, step: 3 }))}
            pushToast={pushToast}
          />
        </div>
        <div
          role="tablist"
          aria-label="Panel animasi"
          className="lg:hidden grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--website-elevated)] border border-solid border-[var(--glass-border)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileStep4Tab === 'settings'}
            className={`rounded-lg py-2 text-xs font-semibold border-0 cursor-pointer transition-colors ${
              mobileStep4Tab === 'settings'
                ? 'bg-[var(--website-primary)] text-white'
                : 'bg-transparent text-[var(--website-muted)] hover:text-[var(--website-ink)]'
            }`}
            onClick={() => onChangeMobileStep4Tab?.('settings')}
          >
            Pengaturan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileStep4Tab === 'scene'}
            className={`rounded-lg py-2 text-xs font-semibold border-0 cursor-pointer transition-colors ${
              mobileStep4Tab === 'scene'
                ? 'bg-[var(--website-primary)] text-white'
                : 'bg-transparent text-[var(--website-muted)] hover:text-[var(--website-ink)]'
            }`}
            onClick={() => onChangeMobileStep4Tab?.('scene')}
          >
            Scene
          </button>
        </div>
        <div ref={rightPaneRef} className="studio-step4-right-pane" key={`${project.step}-right`}>
          {animationEditor}
        </div>
      </aside>
    );
  }

  return (
    <aside
      ref={asideRef}
      id="video-settings"
      className="studio-col studio-sidebar-panel"
    >
      {exportTriggerButton}

      <div ref={contentRef} className="studio-sidebar-content" key={project.step}>
        {project.step === 1 && (
          <div className="grid gap-3.5">
            <div className="grid gap-1">
              <h2 className="panel-title m-0">Ringkasan proyek</h2>
              <p className="muted m-0 text-xs leading-relaxed">
                Atur gaya dan ide di kiri, lalu kirim ke AI langsung dari panel ini.
              </p>
            </div>

            <div className="grid gap-2 rounded-xl border border-solid border-border bg-card p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="muted">Gaya video</span>
                <button
                  type="button"
                  onClick={onOpenStylePicker}
                  className="font-semibold text-foreground hover:text-[var(--accent)] transition-colors bg-transparent border-0 p-0 cursor-pointer text-right"
                >
                  {activeStyle.label}
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="muted">Ukuran &amp; tempo</span>
                <span className="font-semibold text-foreground">
                  {project.ratio} · {project.pace}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="muted">Durasi</span>
                <span className="font-semibold text-foreground">
                  {project.entryMode === 'script' && project.draftExact
                    ? 'Ikut narasi'
                    : formatDuration(project.durationSec)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="muted">Sumber</span>
                <span className="font-semibold text-foreground">
                  {project.entryMode === 'script'
                    ? 'Narasi sendiri'
                    : project.entryMode === 'promo' || project.entryMode === 'tools'
                      ? 'Promosi produk'
                      : 'Ide dari topik'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="muted">Karakter</span>
                <span className="font-semibold text-foreground">
                  {project.characterId && project.characterId !== 'none' ? project.characterId : 'Tanpa karakter'}
                </span>
              </div>
            </div>

            <div className="studio-ai-footer hidden lg:block">{usesIdeas(project) ? ideaAiCard : narrationCard}</div>
          </div>
        )}

        {project.step === 2 && (
          <>
            {usesIdeas(project) && !selectedIdea && !step2Ready ? (
              <div style={{ display: 'grid', gap: 8 }}>
                <b>Belum ada ide</b>
                <p className="muted" style={{ margin: 0 }}>
                  Pilih ide dulu di tab Ide.
                </p>
                <button
                  type="button"
                  className="btn-glass"
                  onClick={() => onUpdateProject((p) => ({ ...p, step: 1 }))}
                >
                  Ke tab Ide
                </button>
              </div>
            ) : (
              <>
                <div className="narration-duration-block">
                  <div className="narration-duration-head">
                    <b>
                      Durasi{' '}
                      {project.entryMode === 'script' && project.draftExact
                        ? 'ikut narasi'
                        : formatDuration(project.durationSec)}
                    </b>
                    <small>
                      {project.scenesManual === false
                        ? `±${autoSceneCount(project.durationSec, project.pace, planScenes)} scene · otomatis`
                        : `${project.sceneCount ?? 8} scene`}
                    </small>
                  </div>
                  {project.entryMode === 'script' && project.draftExact ? (
                    <ExactDurationNote text={project.rawScript} pace={project.pace} />
                  ) : (
                    <DurationField
                      seconds={project.durationSec}
                      max={maxSeconds}
                      creditForLongDuration={creditForLongDuration}
                      credits={credits}
                      onNeedCredits={onNeedCredits}
                      onChange={onSetDuration}
                    />
                  )}
                  {!(project.entryMode === 'script' && project.draftExact) && (
                    <SceneCountField
                      seconds={project.durationSec}
                      pace={project.pace}
                      count={
                        project.scenesManual === false
                          ? autoSceneCount(project.durationSec, project.pace, planScenes)
                          : (project.sceneCount ?? 8)
                      }
                      manual={project.scenesManual !== false}
                      planMax={planScenes}
                      onManual={(count) =>
                        onUpdateProject((p) => ({ ...p, scenesManual: true, sceneCount: count }))
                      }
                      onCount={(count) =>
                        onUpdateProject((p) => ({ ...p, scenesManual: true, sceneCount: count }))
                      }
                      onAuto={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          scenesManual: false,
                          sceneCount: autoSceneCount(p.durationSec, p.pace, planScenes),
                        }))
                      }
                    />
                  )}
                </div>
                {project.scenes.length > 0 && (
                  <div style={{ display: 'grid', gap: 8 }}>
                    <label className="field-label">Tambah scene</label>
                    <textarea
                      className="textarea"
                      rows={2}
                      placeholder="tulis narasi scene baru, satu baris satu scene"
                      value={extraScenes}
                      onChange={(e) => onChangeExtraScenes(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn-glass studio-compact-btn"
                      disabled={!extraScenes.trim() || project.scenes.length >= planScenes}
                      onClick={() => {
                        const room = Math.max(0, planScenes - project.scenes.length);
                        const lines = extraScenes
                          .split(/\n+/)
                          .map((line) => line.trim())
                          .filter(Boolean)
                          .slice(0, room);
                        if (!lines.length) return;
                        onUpdateProject((p) => ({
                          ...p,
                          scenes: [
                            ...p.scenes,
                            ...lines.map((text, index) => {
                              const words = text.split(/\s+/).length;
                              return {
                                id: `sc-${Date.now()}-${index}`,
                                narration: text,
                                visual: '',
                                theme: p.scenes[p.scenes.length - 1]?.theme ?? 'paper',
                                duration: Math.round(Math.min(8, Math.max(1.6, 0.9 + words * 0.38)) * 10) / 10,
                                emphasis: '',
                                camera: 'auto' as const,
                              };
                            }),
                          ],
                        }));
                        onChangeExtraScenes('');
                      }}
                    >
                      Tambah ke naskah
                    </button>
                  </div>
                )}
                <div className="studio-ai-footer hidden lg:block">{narrationCard}</div>
              </>
            )}
          </>
        )}

        {project.step === 3 && (
          <>
            <h3 className="font-display" style={{ margin: 0, fontSize: 18 }}>
              Sumber suara
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {(['gemini', 'elevenlabs'] as const).map((provider) => {
                const key = visibleKeys.find((k) => k.provider === provider);
                return (
                  <button
                    type="button"
                    className="btn-glass studio-compact-btn"
                    key={provider}
                    onClick={() => onOpenByokModal(provider)}
                  >
                    {provider === 'gemini' ? 'Gemini' : 'ElevenLabs'} {key ? '••••' + key.last4 : 'API key'}
                  </button>
                );
              })}
            </div>
            <label className="field-label">
              <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Volume suara</span>
                <span className="muted font-mono">{Math.round((project.voice.volume ?? 1) * 100)}%</span>
              </span>
              <Slider
                min={0}
                max={1}
                step={0.05}
                value={project.voice.volume ?? 1}
                aria-label="Volume suara"
                onValueChange={(volume) =>
                  onUpdateProject((p) => ({ ...p, voice: { ...p.voice, volume } }))
                }
              />
            </label>
            <SelectField
              label="Metode suara"
              value={project.voice.mode}
              onChange={(mode) =>
                onUpdateProject((p) => ({
                  ...p,
                  voice: { ...p.voice, mode: mode as ProjectData['voice']['mode'] },
                }))
              }
              options={[
                { value: 'gemini', label: 'Gemini' },
                { value: 'manual', label: 'AI Studio' },
                { value: 'record', label: 'Rekam sendiri' },
                { value: 'upload', label: 'Unggah audio' },
              ]}
            />
            {project.voice.mode === 'gemini' && (
              <div style={{ display: 'grid', gap: 10 }}>
                <SelectField
                  label="Suara narator"
                  value={project.voice.voiceName}
                  onChange={(voiceName) =>
                    onUpdateProject((p) => ({ ...p, voice: { ...p.voice, voiceName } }))
                  }
                  options={GEMINI_VOICES.map((v) => ({
                    value: v.id,
                    label: `${v.label} · ${v.gender} · ${v.tone}`,
                  }))}
                />
                <button
                  className="btn-glass studio-compact-btn"
                  type="button"
                  onClick={() => {
                    const v = GEMINI_VOICES.find((v) => v.id === project.voice.voiceName);
                    if (v) previewVoiceSample(v);
                  }}
                >
                  Dengar contoh suara
                </button>
                <label className="field-label">
                  Gaya bicara
                  <input
                    className="field"
                    value={project.voice.speakingStyle}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        voice: { ...p.voice, speakingStyle: e.target.value },
                      }))
                    }
                  />
                </label>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    onUpdateProject((p) => ({
                      ...p,
                      scenes: syncAllScenesWords(p.scenes),
                      voice: { ...p.voice, stale: false },
                      stepsDone: { ...p.stepsDone, 3: true },
                    }));
                    pushToast(
                      `Suara ${project.voice.voiceName} & timing kata berhasil disinkronkan!`,
                      'success',
                    );
                  }}
                >
                  Sinkronkan Suara & Subtitle
                </button>
              </div>
            )}

            {project.voice.mode === 'manual' && (
              <div className="glass-flat" style={{ padding: 12, display: 'grid', gap: 10, fontSize: 13 }}>
                <strong>Buat manual lewat Google AI Studio (Gratis)</strong>
                <ol style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 5 }}>
                  <li>Salin seluruh narasi di bawah</li>
                  <li>
                    Buka{' '}
                    <a
                      href="https://aistudio.google.com/generate-speech"
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--eyebrow-dark)' }}
                    >
                      aistudio.google.com/generate-speech
                    </a>
                  </li>
                  <li>
                    Pilih suara <strong>{project.voice.voiceName}</strong>, tempel naskah, unduh lalu upload di
                    tab Upload.
                  </li>
                </ol>
                <button
                  type="button"
                  className="btn-glass"
                  onClick={async () => {
                    const copied = await copyToClipboard(buildVoiceText(project.scenes));
                    pushToast(
                      copied ? 'Seluruh narasi tersalin!' : 'Narasi gagal disalin.',
                      copied ? 'success' : 'error',
                    );
                  }}
                >
                  Salin seluruh narasi
                </button>
              </div>
            )}

            {project.voice.mode === 'record' && (
              <div style={{ textAlign: 'center', padding: 12 }}>
                <button
                  type="button"
                  className={recording ? 'btn-danger' : 'btn-primary'}
                  style={{ width: '100%' }}
                  onClick={onStartRecording}
                >
                  {recording ? 'Hentikan Rekaman' : 'Mulai Rekam Suaramu'}
                </button>
                {project.voice.audioUrl && (
                  <audio controls src={project.voice.audioUrl} style={{ width: '100%', marginTop: 12 }} />
                )}
              </div>
            )}

            {project.voice.mode === 'upload' && (
              <div className="grid gap-3">
                <button
                  type="button"
                  className="btn-glass studio-compact-btn w-full justify-center"
                  disabled={!project.scenes.length}
                  onClick={async () => {
                    const text = buildVoiceText(project.scenes);
                    const copied = await copyToClipboard(text);
                    if (copied) {
                      setVoiceCopied(true);
                      window.setTimeout(() => setVoiceCopied(false), 2000);
                    }
                    pushToast(
                      copied ? 'Naskah suara berhasil disalin!' : 'Gagal menyalin naskah suara.',
                      copied ? 'success' : 'error',
                    );
                  }}
                >
                  {voiceCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>{voiceCopied ? 'Naskah suara tersalin' : 'Salin naskah suara'}</span>
                </button>
                <AudioUploadDropzone
                  audioUrl={project.voice.audioUrl}
                  onSelectFile={(f) => {
                    const url = URL.createObjectURL(f);
                    onUpdateProject((p) => ({
                      ...p,
                      voice: { ...p.voice, audioUrl: url, stale: false },
                      scenes: syncAllScenesWords(p.scenes),
                      stepsDone: { ...p.stepsDone, 3: true },
                    }));
                    pushToast('Audio terunggah & subtitle disinkronkan!', 'success');
                  }}
                  onRemoveAudio={() => {
                    onUpdateProject((p) => ({
                      ...p,
                      voice: { ...p.voice, audioUrl: undefined, stale: true },
                    }));
                    pushToast('Audio dilepas dari proyek.', 'info');
                  }}
                />
              </div>
            )}

            <button
              type="button"
              className="btn-primary w-full justify-center !hidden lg:!inline-flex"
              onClick={() =>
                onUpdateProject((p) => ({
                  ...p,
                  scenes: syncAllScenesWords(p.scenes),
                  step: 4,
                  stepsDone: { ...p.stepsDone, 3: true },
                }))
              }
            >
              <span>Lanjut ke Animasi</span>
            </button>
          </>
        )}

      </div>
    </aside>
  );
};
