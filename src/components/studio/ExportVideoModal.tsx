import React, { useEffect, useRef, useState } from 'react';
import {
  CloudRain,
  Download,
  Music,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Slider } from '@/components/ui/slider';
import type { ExportProgress, ExportResolution } from '@/exporter/mp4Exporter';
import type { ProjectData } from '@/types/gerakin';

interface ExportVideoModalProps {
  open: boolean;
  onClose: () => void;
  project: ProjectData;
  totalDur: number;
  exportRes: ExportResolution;
  exporting: boolean;
  exportProgress: ExportProgress | null;
  exportBlobUrl: string | null;
  exportFilename: string;
  isAdmin: boolean;
  onToggleSfx: () => void;
  onUpdateProject: (updater: (p: ProjectData) => ProjectData) => void;
  onChangeExportRes: (res: ExportResolution) => void;
  onExportVideo: () => void;
  onAbortExport: () => void;
}

const RES_OPTIONS: Array<{ id: ExportResolution; label: string; credits: number }> = [
  { id: '720p', label: '720p', credits: 2 },
  { id: '1080p', label: '1080p', credits: 3 },
  { id: '4k', label: '4K', credits: 6 },
];

function formatClock(sec: number) {
  const whole = Math.max(0, Math.floor(sec));
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const ExportVideoModal: React.FC<ExportVideoModalProps> = ({
  open,
  onClose,
  project,
  totalDur,
  exportRes,
  exporting,
  exportProgress,
  exportBlobUrl,
  exportFilename,
  isAdmin,
  onToggleSfx,
  onUpdateProject,
  onChangeExportRes,
  onExportVideo,
  onAbortExport,
}) => {
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmRemoveBgMusic, setConfirmRemoveBgMusic] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !exporting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, exporting, onClose]);

  if (!open) return null;

  const sfxEnabled = project.sfxOn !== false;
  const sfxVolPct = Math.round((project.sfxVolume ?? 0.6) * 100);
  const recVolPct = Math.round((project.recVolume ?? 1) * 100);
  const selectedResOption = RES_OPTIONS.find((r) => r.id === exportRes) ?? RES_OPTIONS[0];
  const creditCost = isAdmin ? 0 : selectedResOption.credits;

  return (
    <>
      <div
        className="modal-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget && !exporting) onClose();
        }}
      >
        <div className="modal-card glass-thick export-modal-card">
          <div className="export-modal-header">
            <div>
              <h2 id="export-modal-title" className="font-display m-0 text-lg font-bold tracking-tight">
                Export Video MP4
              </h2>
              <p className="muted m-0 mt-0.5 text-xs">
                {project.ratio} · {project.scenes.length} scene · {formatClock(totalDur)}
              </p>
            </div>
            <button
              type="button"
              className="modal-close-btn"
              disabled={exporting}
              aria-label="Tutup modal export"
              onClick={onClose}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="export-modal-body">
            {/* Resolution Selectable Button Group (No checkbox) */}
            <div className="export-modal-section">
              <span className="export-modal-label">Resolusi</span>
              <div className="export-res-group" role="group" aria-label="Pilih resolusi export">
                {RES_OPTIONS.map((opt) => {
                  const active = exportRes === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={exporting}
                      aria-pressed={active}
                      className={`export-res-btn ${active ? 'active' : ''}`}
                      onClick={() => onChangeExportRes(opt.id)}
                    >
                      <span>{opt.label}</span>
                      {!isAdmin && <small className="font-mono">{opt.credits} cr</small>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SFX Speaker Icon Toggle + Volume Slider (disabled when muted) */}
            <div className={`export-audio-row ${!sfxEnabled ? 'is-muted' : ''}`}>
              <button
                type="button"
                className={`export-sfx-icon-btn ${sfxEnabled ? 'on' : ''}`}
                disabled={exporting}
                aria-pressed={sfxEnabled}
                aria-label={sfxEnabled ? 'Matikan efek suara' : 'Nyalakan efek suara'}
                title={sfxEnabled ? 'Efek suara aktif — klik untuk matikan' : 'Efek suara mati — klik untuk nyalakan'}
                onClick={onToggleSfx}
              >
                {sfxEnabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
              </button>
              <Slider
                min={0}
                max={1}
                step={0.05}
                value={project.sfxVolume ?? 0.6}
                disabled={!sfxEnabled || exporting}
                aria-label="Volume efek suara"
                onValueChange={(sfxVolume) => onUpdateProject((p) => ({ ...p, sfxVolume }))}
                className="flex-1"
              />
              <span className="export-audio-val font-mono">{sfxVolPct}</span>
            </div>

            {/* Audio Mode Toggle: Sinematik + suara asli | Klasik */}
            {sfxEnabled && (
              <>
                <div className="export-mode-seg" role="group" aria-label="Mode efek suara">
                  <button
                    type="button"
                    disabled={exporting}
                    className={project.sfxKind === 'klasik' ? '' : 'active'}
                    onClick={() => onUpdateProject((p) => ({ ...p, sfxKind: 'sinematik' }))}
                  >
                    Sinematik + suara asli
                  </button>
                  <button
                    type="button"
                    disabled={exporting}
                    className={project.sfxKind === 'klasik' ? 'active' : ''}
                    onClick={() => onUpdateProject((p) => ({ ...p, sfxKind: 'klasik' }))}
                  >
                    Klasik
                  </button>
                </div>

                {project.sfxKind !== 'klasik' && (
                  <div className="export-audio-row">
                    <span className="export-audio-label">
                      <CloudRain size={13} aria-hidden="true" />
                      <span>Suara asli</span>
                    </span>
                    <Slider
                      min={0}
                      max={1}
                      step={0.05}
                      disabled={exporting}
                      value={project.recVolume ?? 1}
                      aria-label="Volume suara asli"
                      onValueChange={(recVolume) => onUpdateProject((p) => ({ ...p, recVolume }))}
                      className="flex-1"
                    />
                    <span className="export-audio-val font-mono">{recVolPct}</span>
                  </div>
                )}
              </>
            )}

            {/* Background Music */}
            <div className="export-bgmusic-block">
              <div className="export-bgmusic-row">
                <span className="export-audio-label">
                  <Music size={13} aria-hidden="true" />
                  <span className="export-bgmusic-name">
                    {project.bgMusic ? project.bgMusic.name : 'Musik latar (opsional)'}
                  </span>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {project.bgMusic && (
                    <button
                      type="button"
                      className="export-icon-del"
                      disabled={exporting}
                      title="Hapus musik latar"
                      aria-label="Hapus musik latar"
                      onClick={() => setConfirmRemoveBgMusic(true)}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-glass studio-compact-btn"
                    disabled={exporting}
                    onClick={() => bgFileInputRef.current?.click()}
                  >
                    {project.bgMusic ? 'Ganti file' : 'Pilih file'}
                  </button>
                  <input
                    ref={bgFileInputRef}
                    type="file"
                    accept="audio/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      onUpdateProject((p) => ({
                        ...p,
                        bgMusic: {
                          name: file.name,
                          url: URL.createObjectURL(file),
                          volume: p.bgMusic?.volume ?? 0.25,
                        },
                      }));
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>

              {project.bgMusic && (
                <div className="export-audio-row">
                  <span className="muted" style={{ fontSize: 11.5 }}>
                    Volume musik
                  </span>
                  <Slider
                    min={0}
                    max={1}
                    step={0.05}
                    disabled={exporting}
                    value={project.bgMusic.volume}
                    aria-label="Volume musik latar"
                    onValueChange={(volume) =>
                      onUpdateProject((p) => ({
                        ...p,
                        bgMusic: p.bgMusic ? { ...p.bgMusic, volume } : p.bgMusic,
                      }))
                    }
                    className="flex-1"
                  />
                  <span className="export-audio-val font-mono">
                    {Math.round(project.bgMusic.volume * 100)}
                  </span>
                </div>
              )}
            </div>

            {/* Primary Export Action / Progress / Download */}
            {!exporting && !exportBlobUrl && (
              <button
                type="button"
                className="btn-primary export-main-btn"
                disabled={!project.scenes.length}
                onClick={onExportVideo}
              >
                <Download size={15} />
                <span>Export MP4</span>
                {creditCost > 0 && (
                  <span className="export-credit-pill">{creditCost} credit</span>
                )}
              </button>
            )}

            {exporting && exportProgress && (
              <div style={{ display: 'grid', gap: 8 }}>
                <div className="banner banner-warn">Jangan tutup tab ini sampai selesai.</div>
                <div className="meter-track">
                  <div className="meter-fill" style={{ width: `${exportProgress.percent}%` }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                  <span>
                    Frame {exportProgress.frame}/{exportProgress.totalFrames}…
                    {exportProgress.etaSec !== null ? ` (~${exportProgress.etaSec} dtk)` : ''}
                  </span>
                  <strong className="font-mono">{exportProgress.percent}%</strong>
                </div>
                <button type="button" className="btn-glass studio-compact-btn" onClick={onAbortExport}>
                  Batalkan export
                </button>
              </div>
            )}

            {!exporting && exportBlobUrl && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <a
                  href={exportBlobUrl}
                  download={exportFilename}
                  className="btn-primary export-main-btn"
                  style={{ flex: 1 }}
                >
                  <Download size={15} />
                  <span>Unduh ({exportFilename})</span>
                </a>
                <button type="button" className="btn-glass studio-compact-btn" onClick={onExportVideo}>
                  Export ulang
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmRemoveBgMusic}
        onOpenChange={setConfirmRemoveBgMusic}
        title="Hapus musik latar?"
        description={`Musik latar “${project.bgMusic?.name || ''}” akan dilepas dari proyek ini.`}
        confirmLabel="Hapus"
        onConfirm={() => {
          onUpdateProject((p) => ({ ...p, bgMusic: undefined }));
          setConfirmRemoveBgMusic(false);
        }}
      />
    </>
  );
};
