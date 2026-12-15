import React, { useEffect, useRef, useState } from 'react';
import { Check, SlidersHorizontal, X } from 'lucide-react';
import {
  autoSceneCount,
  ContentTypeField,
  DurationField,
  ExactDurationNote,
  SceneCountField,
  topicPlaceholder,
  VideoSettingsCard,
} from '@/components/SatsetFields';
import { SelectField } from '@/components/ui/select';
import { usesIdeas } from '@/prompts/builders';
import { defaultAngle } from '@/prompts/tools';
import { useGsapReveal } from '@/hooks/useGsapReveal';
import type { IdeaItem, ProjectData, StyleCard } from '@/types/gerakin';

interface IdeaStageProps {
  project: ProjectData;
  activeStyle: StyleCard;
  stylesCount: number;
  maxSeconds: number;
  planScenes: number;
  creditForLongDuration?: boolean;
  credits?: number;
  onNeedCredits?: () => void;
  onUpdateProject: (updater: (p: ProjectData) => ProjectData) => void;
  onSetDuration: (sec: number) => void;
  onOpenStylePicker: () => void;
  onOpenCustomStyle: () => void;
  onSelectIdea: (idea: IdeaItem) => void;
  onNextStep: () => void;
}

const FieldBadge: React.FC<{ required?: boolean }> = ({ required = false }) => (
  <span
    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold leading-none ${
      required
        ? 'bg-[var(--gerak-soft)] text-[var(--website-primary)]'
        : 'bg-[var(--website-elevated)] text-[var(--website-muted)]'
    }`}
  >
    {required ? 'Wajib' : 'Opsional'}
  </span>
);

export const IdeaStage: React.FC<IdeaStageProps> = ({
  project,
  activeStyle,
  stylesCount,
  maxSeconds,
  planScenes,
  creditForLongDuration = false,
  credits = 0,
  onNeedCredits,
  onUpdateProject,
  onSetDuration,
  onOpenStylePicker,
  onOpenCustomStyle,
  onSelectIdea,
  onNextStep,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [editingSetup, setEditingSetup] = useState(false);

  const ideasMode = usesIdeas(project);
  const hasIdeas = ideasMode && project.ideas.length > 0;
  const showSetupForm = !hasIdeas || editingSetup;

  useEffect(() => {
    // Automatically collapse setup form whenever fresh ideas arrive or project changes
    setEditingSetup(false);
  }, [project.id, project.ideas.length]);

  useGsapReveal(stageRef, {
    selector: '.idea-card',
    deps: [project.ideas.length, editingSetup],
    y: 10,
    duration: 0.25,
    stagger: 0.035,
  });

  return (
    <div ref={stageRef} className="idea-stage-wrap grid gap-5">
      {/* Top Header */}
      <div className="idea-stage-top-head">
        <div>
          <p className="eyebrow m-0">Langkah 1 dari 4</p>
          <h1 className="font-display mt-1 mb-0 text-2xl font-bold tracking-tight">
            {hasIdeas && !editingSetup ? 'Pilih Ide Video' : 'Siapkan Video & Ide'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasIdeas && (
            <button
              type="button"
              className="btn-glass studio-compact-btn"
              onClick={() => setEditingSetup((v) => !v)}
            >
              {editingSetup ? <X size={14} aria-hidden="true" /> : <SlidersHorizontal size={14} aria-hidden="true" />}
              <span>{editingSetup ? 'Tutup pengaturan' : 'Ubah pengaturan'}</span>
            </button>
          )}
          {(hasIdeas || !ideasMode) && (
            <button type="button" className="btn-primary studio-compact-btn" onClick={onNextStep}>
              <span>Lanjut ke Narasi</span>
            </button>
          )}
        </div>
      </div>

      {/* Daftar Ide Hasil Generate AI (ditampilkan penuh & bersih saat ide sudah ada) */}
      {hasIdeas && (
        <section className="grid gap-3.5" aria-label="Pilihan ide video">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-sm font-semibold text-[var(--website-ink)]">
              Pilihan ide ({project.ideas.length})
            </strong>
            <span className="text-xs text-[var(--website-muted)]">
              Klik salah satu kartu untuk langsung lanjut ke Narasi
            </span>
          </div>
          <div className="idea-cards-grid">
            {project.ideas.map((idea, i) => {
              const isSelected = idea.id === project.selectedIdeaId;
              return (
                <button
                  key={idea.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`idea-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => onSelectIdea(idea)}
                >
                  <div className="idea-card-head">
                    <span className="idea-card-num">#{i + 1}</span>
                    {idea.genre && <span className="idea-card-genre">{idea.genre}</span>}
                    {isSelected && (
                      <span className="idea-card-picked">
                        <Check size={12} />
                        Dipilih
                      </span>
                    )}
                  </div>
                  <h3>{idea.title}</h3>
                  {idea.hook && <p className="idea-card-hook">“{idea.hook}”</p>}
                  {idea.angle && <p className="idea-card-angle">{idea.angle}</p>}
                  {idea.visualStyle && <span className="idea-card-visual">{idea.visualStyle}</span>}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Setup Form — disembunyikan otomatis saat ide sudah di-generate */}
      {showSetupForm && (
        <div className="grid gap-5 lg:rounded-2xl lg:border lg:border-solid lg:border-[var(--glass-border)] lg:bg-[var(--website-surface)] lg:p-6">
          <section className="grid gap-3 border-0 bg-transparent p-0">
            <VideoSettingsCard
              project={project}
              activeStyle={activeStyle}
              planScenes={planScenes}
              stylesCount={stylesCount}
              showBadges
              onOpenStylePicker={onOpenStylePicker}
              onOpenCustomStyle={onOpenCustomStyle}
              onUpdateProject={onUpdateProject}
            />
          </section>

          <section className="grid gap-4 border-0 bg-transparent p-0">

            {/* === WAJIB === */}
            {/* 1. Mulai dari (Wajib) */}
            <div className="grid gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--website-ink)]">Mulai dari</span>
                <FieldBadge required />
              </div>
              <SelectField
                ariaLabel="Mulai dari"
                value={project.entryMode === 'script' || project.entryMode === 'promo' ? project.entryMode : 'topic'}
                onChange={(val) =>
                  onUpdateProject((p) => ({ ...p, entryMode: val as ProjectData['entryMode'] }))
                }
                options={[
                  { value: 'topic', label: 'Minta ide dari topik' },
                  { value: 'script', label: 'Pakai narasi sendiri' },
                  { value: 'promo', label: 'Promosi produk / jasa' },
                ]}
              />
            </div>

            {/* 2. Field wajib spesifik mode (Narasi sendiri / Promo) */}
            {project.entryMode === 'script' && (
              <div className="grid gap-3">
                <label className="grid gap-1.5">
                  <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--website-ink)]">
                    <span>Draf narasi</span>
                    <FieldBadge required />
                  </span>
                  <textarea
                    rows={4}
                    className="textarea"
                    placeholder="Tempel naskahmu di sini…"
                    value={project.rawScript}
                    onChange={(e) => onUpdateProject((p) => ({ ...p, rawScript: e.target.value }))}
                  />
                </label>
                <div className="draft-mode" role="radiogroup" aria-label="Cara memakai narasimu">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={!project.draftExact}
                    className={project.draftExact ? '' : 'on'}
                    onClick={() => onUpdateProject((p) => ({ ...p, draftExact: false }))}
                  >
                    <b>Dirapikan AI</b>
                    <small>lebih luwes</small>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={!!project.draftExact}
                    className={project.draftExact ? 'on' : ''}
                    onClick={() => onUpdateProject((p) => ({ ...p, draftExact: true }))}
                  >
                    <b>Persis narasiku</b>
                    <small>kata per kata</small>
                  </button>
                </div>
                <p className="m-0 text-xs text-[var(--website-muted)]">
                  {project.draftExact
                    ? 'Narasimu dipotong per kalimat jadi scene, apa adanya. AI hanya membuat gambar dan gerakannya.'
                    : 'Boleh masih kasar. AI merapikan bahasanya dan memotongnya jadi scene, pesanmu tetap dipertahankan.'}
                </p>
              </div>
            )}

            {(project.entryMode === 'promo' || project.entryMode === 'tools') && (
              <div className="grid gap-3.5">
                <label className="grid gap-1.5">
                  <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--website-ink)]">
                    <span>Nama produk atau jasa</span>
                    <FieldBadge required />
                  </span>
                  <input
                    className="field"
                    placeholder="Mis. Kopi Susu Gula Aren 1 Liter"
                    value={project.promo.productName}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        promo: { ...p.promo, productName: e.target.value },
                      }))
                    }
                  />
                </label>

                {project.entryMode === 'promo' && (
                  <label className="grid gap-1.5">
                    <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--website-ink)]">
                      <span>Detail dan keunggulan</span>
                      <FieldBadge required />
                    </span>
                    <textarea
                      rows={3}
                      className="textarea"
                      placeholder="Keunggulan utama, bahan, atau manfaat produk…"
                      value={project.promo.benefits}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          promo: { ...p.promo, benefits: e.target.value },
                        }))
                      }
                    />
                  </label>
                )}
              </div>
            )}

            {/* 3. Durasi video (Wajib — tanpa border tambahan & tanpa duplikasi label) */}
            <div className="grid gap-2 border-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--website-ink)]">Durasi video</span>
                <FieldBadge required />
              </div>
              {project.entryMode === 'script' && project.draftExact ? (
                <ExactDurationNote text={project.rawScript} pace={project.pace} hideLabel />
              ) : (
                <DurationField
                  seconds={project.durationSec}
                  max={maxSeconds}
                  hideLabel
                  creditForLongDuration={creditForLongDuration}
                  credits={credits}
                  onNeedCredits={onNeedCredits}
                  onChange={onSetDuration}
                />
              )}
              {project.entryMode === 'topic' && project.scenesManual === false && (
                <p className="m-0 text-xs text-[var(--website-muted)]">
                  ±{autoSceneCount(project.durationSec, project.pace, planScenes)} scene · otomatis dari durasi
                </p>
              )}
              {project.entryMode !== 'topic' && !(project.entryMode === 'script' && project.draftExact) && (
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
                  onManual={(count) => onUpdateProject((p) => ({ ...p, scenesManual: true, sceneCount: count }))}
                  onCount={(count) => onUpdateProject((p) => ({ ...p, scenesManual: true, sceneCount: count }))}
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

            {/* === OPSIONAL === */}
            {ideasMode && (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <label className="grid gap-1.5 sm:col-span-2">
                  <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--website-ink)]">
                    <span>Topik video</span>
                    <FieldBadge required={false} />
                  </span>
                  <input
                    className="field"
                    placeholder={topicPlaceholder(project.genre)}
                    value={project.topic}
                    onChange={(e) => onUpdateProject((p) => ({ ...p, topic: e.target.value }))}
                  />
                  <span className="text-[11.5px] text-[var(--website-muted)]">
                    Satu-dua kata cukup. Boleh dikosongkan kalau mau ide bebas dari AI.
                  </span>
                </label>

                <label className="grid gap-1.5">
                  <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--website-ink)]">
                    <span>Target penonton</span>
                    <FieldBadge required={false} />
                  </span>
                  <input
                    className="field"
                    placeholder="Mis. Mahasiswa, pemilik UMKM, pekerja kantoran"
                    value={project.audience ?? ''}
                    onChange={(e) => onUpdateProject((p) => ({ ...p, audience: e.target.value }))}
                  />
                </label>

                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--website-ink)]">
                    <span>Jenis konten</span>
                    <FieldBadge required={false} />
                  </div>
                  <ContentTypeField
                    genre={project.genre}
                    activeStyle={activeStyle}
                    hideLabel
                    onChange={(genre) => onUpdateProject((p) => ({ ...p, genre }))}
                  />
                </div>
              </div>
            )}

            {(project.entryMode === 'promo' || project.entryMode === 'tools') && (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {project.entryMode === 'tools' && (
                  <label className="grid gap-1.5 sm:col-span-2">
                    <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--website-ink)]">
                      <span>Angle video</span>
                      <FieldBadge required={false} />
                    </span>
                    <textarea
                      className="textarea"
                      placeholder={defaultAngle}
                      value={project.angle ?? ''}
                      onChange={(e) => onUpdateProject((p) => ({ ...p, angle: e.target.value }))}
                    />
                  </label>
                )}

                <label className="grid gap-1.5">
                  <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--website-ink)]">
                    <span>Harga atau promo</span>
                    <FieldBadge required={false} />
                  </span>
                  <input
                    className="field"
                    placeholder="Mis. Rp45.000 → Rp29.000"
                    value={[project.promo.normalPrice, project.promo.promoPrice].filter(Boolean).join(' → ')}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        promo: { ...p.promo, normalPrice: '', promoPrice: e.target.value },
                      }))
                    }
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--website-ink)]">
                    <span>Ajakan dan kontak</span>
                    <FieldBadge required={false} />
                  </span>
                  <input
                    className="field"
                    placeholder="WhatsApp, tautan, atau ajakan"
                    value={project.promo.contact}
                    onChange={(e) =>
                      onUpdateProject((p) => ({
                        ...p,
                        promo: { ...p.promo, contact: e.target.value },
                      }))
                    }
                  />
                </label>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
