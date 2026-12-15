import { useState } from 'react';
import { Coins, Plus, Shuffle, Sparkles, UserX, Wind, Zap } from 'lucide-react';
import type { AspectRatio, ProjectData, StyleCard, TransitionName } from '@/types/gerakin';
import { TRANSITION_OPTIONS } from '@/types/gerakin';
import { CHARACTERS, getCharacterById, resolveCharacterId } from '@/lib/projectsStore';
import { Ui, zi } from '@/prompts/templates/index.js';
import { CharacterAvatarThumb } from '@/components/CharacterDemoModal';
import { CharacterPickerModal } from '@/components/CharacterPickerModal';
import {
  CONTENT_TYPE_CATALOG,
  ContentTypeIcon,
  ContentTypePickerModal,
  getContentTypeMeta,
} from '@/components/ContentTypePickerModal';
import { StyleThumb } from '@/components/StylePickerModal';
import { TransitionPickerModal } from '@/components/TransitionPickerModal';
import { SelectField } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';

export const DURATION_PRESETS = [30, 50, 60, 90, 120, 180, 300, 480, 600];

export const CONTENT_TYPES = CONTENT_TYPE_CATALOG;

export const RATIO_OPTIONS: Array<{ id: AspectRatio; label: string; dimensions: string; hint: string }> = [
  { id: '9:16', label: '9:16', dimensions: '1080 × 1920', hint: 'Vertikal: TikTok, Reels, Shorts' },
  { id: '16:9', label: '16:9', dimensions: '1920 × 1080', hint: 'Horizontal: video YouTube biasa' },
  { id: '1:1', label: '1:1', dimensions: '1080 × 1080', hint: 'Persegi: feed Instagram/Facebook' },
  { id: '3:4', label: '3:4', dimensions: '1080 × 1440', hint: 'Potret: feed Instagram/Facebook, lebih tinggi dari persegi' },
];

export function formatDuration(seconds: number) {
  const whole = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  if (!minutes) return `${rest} dtk`;
  return rest ? `${minutes} mnt ${rest} dtk` : `${minutes} mnt`;
}

export function sceneCap(seconds: number, planMax: number) {
  const limit = Math.max(1, planMax || 60);
  return Math.max(1, Math.min(seconds > 60 ? Math.max(limit, 60) : limit, Math.floor(seconds / 1.5)));
}

export function autoSceneCount(seconds: number, pace: ProjectData['pace'], planMax: number) {
  return Ui(Math.max(10, seconds), pace, Math.max(1, planMax || 60));
}

export function draftEstimate(text: string, pace: ProjectData['pace']) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return { words, seconds: text.trim() ? zi(text, pace).seconds : 0 };
}

export function extraDurationCredits(seconds: number): number {
  return seconds > 60 ? Math.ceil((seconds - 60) / 60) : 0;
}

export function DurationField({
  seconds,
  max,
  hideLabel = false,
  creditForLongDuration = false,
  credits = 0,
  onNeedCredits,
  onChange,
}: {
  seconds: number;
  max: number;
  hideLabel?: boolean;
  creditForLongDuration?: boolean;
  credits?: number;
  onNeedCredits?: () => void;
  onChange: (seconds: number) => void;
}) {
  const [custom, setCustom] = useState(() => !DURATION_PRESETS.includes(seconds));
  const pick = (next: number) => {
    const clamped = Math.max(10, Math.min(max, Math.round(next)));
    if (creditForLongDuration) {
      const cost = extraDurationCredits(clamped);
      if (cost > 0 && credits < cost) {
        onNeedCredits?.();
        return;
      }
    }
    onChange(clamped);
  };
  const step = seconds < 60 ? 5 : 15;
  const activeExtraCost = creditForLongDuration ? extraDurationCredits(seconds) : 0;
  return (
    <div>
      {!hideLabel && <label className="field-label">Durasi video</label>}
      <div className="len-chips" role="group" aria-label="Durasi video">
        {DURATION_PRESETS.map((preset) => {
          const presetCost = creditForLongDuration ? extraDurationCredits(preset) : 0;
          return (
            <button
              key={preset}
              type="button"
              className={`len-chip inline-flex items-center gap-1 ${!custom && seconds === preset ? 'on' : ''}`}
              disabled={preset > max}
              title={
                preset > max
                  ? `Di atas batas paket (${formatDuration(max)})`
                  : presetCost > 0
                    ? `${formatDuration(preset)} · ${presetCost} kredit (gratis dengan paket Harian/Mingguan/Bulanan)`
                    : formatDuration(preset)
              }
              onClick={() => {
                if (preset > max) return;
                if (presetCost > 0 && credits < presetCost) {
                  onNeedCredits?.();
                  return;
                }
                setCustom(false);
                pick(preset);
              }}
            >
              <span>{formatDuration(preset)}</span>
              {presetCost > 0 && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold opacity-85">
                  <Coins size={10} aria-hidden="true" />
                  {presetCost}
                </span>
              )}
            </button>
          );
        })}
        <button type="button" className={`len-chip ${custom ? 'on' : ''}`} onClick={() => setCustom(true)}>
          Custom
        </button>
      </div>
      {creditForLongDuration && activeExtraCost > 0 && (
        <p className="mt-2 mb-0 flex items-center gap-1.5 text-[11.5px] leading-snug text-[var(--website-muted)]">
          <Coins size={13} className="text-[var(--website-primary)] shrink-0" aria-hidden="true" />
          <span>
            Durasi &gt; 1 menit memakai <strong className="text-[var(--website-ink)]">{activeExtraCost} kredit</strong>{' '}
            (gratis untuk paket Harian, Mingguan, atau Bulanan).
          </span>
        </p>
      )}
      {custom && (
        <div className="len-custom">
          <div className="len-custom-head">
            <b className="len-step-val font-mono">{formatDuration(seconds)}</b>
            <div className="len-step-group" role="group" aria-label="Atur durasi">
              {max >= 120 && (
                <button
                  type="button"
                  className="len-step-btn"
                  disabled={seconds <= 10}
                  onClick={() => pick(seconds - 60)}
                >
                  -1 mnt
                </button>
              )}
              <button
                type="button"
                className="len-step-btn len-step-icon"
                disabled={seconds <= 10}
                onClick={() => pick(seconds - step)}
                aria-label="Kurangi durasi"
              >
                −
              </button>
              <button
                type="button"
                className="len-step-btn len-step-icon"
                disabled={seconds >= max}
                onClick={() => pick(seconds + step)}
                aria-label="Tambah durasi"
              >
                +
              </button>
              {max >= 120 && (
                <button
                  type="button"
                  className="len-step-btn"
                  disabled={seconds >= max}
                  onClick={() => pick(seconds + 60)}
                >
                  +1 mnt
                </button>
              )}
            </div>
          </div>
          <div className="len-slider-wrap">
            <Slider
              className="len-range"
              min={10}
              max={max}
              step={5}
              value={Math.min(max, Math.max(10, seconds))}
              aria-label="Durasi"
              onValueChange={pick}
            />
            <div className="len-ends">
              <span>10 dtk</span>
              <span>maks {formatDuration(max)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ExactDurationNote({
  text,
  pace,
  hideLabel = false,
}: {
  text: string;
  pace: ProjectData['pace'];
  hideLabel?: boolean;
}) {
  const estimate = draftEstimate(text, pace);
  return (
    <div>
      {!hideLabel && <label className="field-label">Durasi video</label>}
      <p className="len-exact">
        {estimate.words
          ? <>Perkiraan durasi: <b>±{formatDuration(estimate.seconds)}</b> <span className="muted">({estimate.words} kata)</span></>
          : 'Durasi mengikuti panjang narasimu. Tulis narasinya dulu di atas.'}
      </p>
      {estimate.words > 0 && (
        <p className="muted">
          Video mengikuti panjang narasimu karena kata-katanya dipakai persis. Mau lebih panjang? Tambah kalimat, atau pilih Dirapikan AI.
        </p>
      )}
    </div>
  );
}

export function SceneCountField({
  seconds,
  pace,
  count,
  manual,
  planMax,
  onManual,
  onCount,
  onAuto,
}: {
  seconds: number;
  pace: ProjectData['pace'];
  count: number;
  manual: boolean;
  planMax: number;
  onManual: (count: number) => void;
  onCount: (count: number) => void;
  onAuto: () => void;
}) {
  const cap = sceneCap(seconds, planMax);
  const auto = autoSceneCount(seconds, pace, planMax);
  const perScene = Math.round((seconds / Math.max(1, manual ? count : auto)) * 10) / 10;
  const rhythm = perScene < 2.6 ? 'cepat' : perScene > 8 ? 'lambat' : '';
  return (
    <div>
      <label className="field-label">Jumlah scene</label>
      {!manual ? (
        <p className="len-auto">
          <span>
            <b>±{auto} scene</b> · ±{perScene} dtk per scene <span className="muted">(otomatis)</span>
          </span>
          <button type="button" className="link-btn" onClick={() => onManual(auto)}>
            Atur sendiri
          </button>
        </p>
      ) : (
        <>
          <div className="range-row scene-count-row">
            <Slider
              className="scene-count-slider"
              min={Math.min(3, cap)}
              max={cap}
              value={Math.min(cap, Math.max(1, count))}
              aria-label="Jumlah scene"
              onValueChange={onCount}
            />
            <span className="val scene-count-val">{count}</span>
          </div>
          <p className="muted scene-count-helper">
            ±{perScene} dtk per scene
            {rhythm === 'cepat' ? ' · scene cepat: teksnya dibuat singkat dan padat' : ''}
            {rhythm === 'lambat' ? ' · scene panjang: tiap scene beberapa kalimat' : ''}.{' '}
            <button type="button" className="link-btn" onClick={onAuto}>
              Otomatis lagi
            </button>
          </p>
        </>
      )}
    </div>
  );
}

export function PaceField({
  pace,
  onChange,
}: {
  pace: ProjectData['pace'];
  onChange: (pace: ProjectData['pace']) => void;
}) {
  return (
    <div>
      <label className="field-label">Tempo</label>
      <div className="segmented wrap" role="group" aria-label="Tempo">
        <button type="button" className={pace === 'energik' ? 'active' : ''} title="cepat, punchy" onClick={() => onChange('energik')}>
          Energik
        </button>
        <button type="button" className={pace === 'santai' ? 'active' : ''} title="pelan, reflektif" onClick={() => onChange('santai')}>
          Santai
        </button>
      </div>
    </div>
  );
}

export function RatioField({
  ratio,
  onChange,
}: {
  ratio: AspectRatio;
  onChange: (ratio: AspectRatio) => void;
}) {
  return (
    <div>
      <label className="field-label">Ukuran video</label>
      <div className="segmented wrap" role="group" aria-label="Ukuran video">
        {RATIO_OPTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={ratio === item.id ? 'active' : ''}
            title={item.hint}
            onClick={() => onChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TransitionField({
  value,
  pace,
  onChange,
}: {
  value: string;
  pace: ProjectData['pace'];
  onChange: (value: TransitionName) => void;
}) {
  const known = TRANSITION_OPTIONS.some((item) => item.id === value);
  const options = [
    ...(!known ? [{ value, label: value }] : []),
    ...TRANSITION_OPTIONS.map((item) => ({
      value: item.id,
      label: item.label,
      hint:
        item.id === 'auto'
          ? pace === 'santai'
            ? 'bervariasi, lembut (tempo santai)'
            : 'bervariasi sesuai gaya video'
          : item.hint,
    })),
  ];
  return (
    <SelectField
      label="Transisi"
      title="Transisi antar scene"
      value={value}
      onChange={(next) => onChange(next as TransitionName)}
      options={options}
    />
  );
}

export function ContentTypeField({
  genre,
  activeStyle,
  hideLabel = false,
  onChange,
}: {
  genre: string;
  activeStyle?: StyleCard;
  hideLabel?: boolean;
  onChange: (genre: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const meta = getContentTypeMeta(genre);

  return (
    <div className="grid gap-1.5">
      {!hideLabel && <span className="field-label">Jenis konten</span>}
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={`Ubah jenis konten: ${meta.label}`}
        className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-2.5 text-left transition-colors hover:border-[var(--website-primary)]/60"
      >
        <span
          className="inline-grid size-9 shrink-0 place-items-center rounded-lg text-white"
          style={{ backgroundColor: meta.accent }}
          aria-hidden="true"
        >
          <ContentTypeIcon value={meta.value} size={16} />
        </span>
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="truncate text-sm font-semibold text-[var(--website-ink)]">
            {meta.label}
          </span>
          <span className="truncate text-xs text-[var(--website-muted)]">
            {meta.desc}
          </span>
        </span>
        <span className="shrink-0 border-0 bg-transparent px-1 text-xs font-semibold text-[var(--website-muted)] transition-colors group-hover:text-[var(--website-primary)]">
          Ubah
        </span>
      </button>

      <ContentTypePickerModal
        open={open}
        value={genre}
        activeStyle={activeStyle}
        onSelect={onChange}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}

export function topicPlaceholder(genre: string) {
  return CONTENT_TYPES.find((item) => item.value === genre)?.topic ?? CONTENT_TYPES[1].topic;
}

export function BrandFields({
  project,
  onChange,
}: {
  project: ProjectData;
  onChange: (patch: Partial<Pick<ProjectData, 'useBrandColors' | 'brandPrimary' | 'brandSecondary' | 'brandAccent' | 'brandBackground'>>) => void;
}) {
  return (
    <div className="brand-fields">
      <label className="check-row">
        <input
          type="checkbox"
          checked={project.useBrandColors}
          onChange={(e) => onChange({ useBrandColors: e.target.checked })}
        />
        Pakai warna brand
      </label>
      {project.useBrandColors && (
        <>
          <div className="brand-colors">
            <label>
              Utama
              <input type="color" value={project.brandPrimary} onChange={(e) => onChange({ brandPrimary: e.target.value })} />
            </label>
            <label>
              Kedua
              <input type="color" value={project.brandSecondary} onChange={(e) => onChange({ brandSecondary: e.target.value })} />
            </label>
            <label>
              Aksen
              <input type="color" value={project.brandAccent || '#F5C518'} onChange={(e) => onChange({ brandAccent: e.target.value })} />
            </label>
          </div>
          <label className="check-row">
            <input
              type="checkbox"
              checked={!!project.brandBackground}
              onChange={(e) => onChange({ brandBackground: e.target.checked })}
            />
            Latar juga ikut warna brand
          </label>
        </>
      )}
    </div>
  );
}

export function CaptionWordsField({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const options = [
    { n: 2, label: '2–3', title: '2–3 kata sekaligus (bawaan)' },
    { n: 3, label: '3', title: '3 kata sekaligus' },
    { n: 4, label: '4', title: '4 kata sekaligus' },
    { n: 5, label: '5', title: '5 kata sekaligus' },
    { n: 0, label: 'Kalimat', title: 'Satu kalimat (maksimal dua baris) sekaligus' },
  ];
  return (
    <div className="caption-words-field" title="Berapa kata yang muncul sekaligus di layar">
      <span className="field-label">Kata per tampil</span>
      <div className="len-chips" role="group" aria-label="Kata per tampil">
        {options.map((item) => (
          <button
            key={item.n}
            type="button"
            className={`len-chip ${value === item.n ? 'on' : ''}`}
            aria-pressed={value === item.n}
            title={item.title}
            onClick={() => onChange(item.n)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function CharacterPickerField({
  value,
  activeStyle,
  onChange,
}: {
  value: string;
  activeStyle: StyleCard;
  onChange: (characterId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const resolvedId = resolveCharacterId(value);
  const activeChar = getCharacterById(resolvedId) ?? CHARACTERS[0];

  return (
    <>
      <button
        type="button"
        aria-label="Karakter"
        title={activeChar.desc}
        className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-2.5 text-left transition-colors hover:border-[var(--website-primary)]/60"
        onClick={() => setOpen(true)}
      >
        <span
          className="inline-grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-solid border-[var(--glass-border)] bg-[var(--website-surface)] text-[var(--website-ink)]"
          aria-hidden="true"
        >
          {activeChar.look ? (
            <CharacterAvatarThumb character={activeChar} size={32} />
          ) : activeChar.id === 'auto' ? (
            <Sparkles size={16} />
          ) : (
            <UserX size={16} />
          )}
        </span>
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="truncate text-sm font-semibold text-[var(--website-ink)]">
            {activeChar.label}
          </span>
          <span className="truncate text-xs text-[var(--website-muted)]">
            {activeChar.desc}
          </span>
        </span>
        <span className="shrink-0 border-0 bg-transparent px-1 text-xs font-semibold text-[var(--website-muted)] transition-colors group-hover:text-[var(--website-primary)]">
          Ubah
        </span>
      </button>

      <CharacterPickerModal
        open={open}
        activeCharacterId={resolvedId}
        activeStyle={activeStyle}
        onSelect={onChange}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

export function VideoSettingsCard({
  project,
  activeStyle,
  planScenes,
  stylesCount,
  showBadges = false,
  onOpenStylePicker,
  onOpenCustomStyle,
  onUpdateProject,
}: {
  project: ProjectData;
  activeStyle: StyleCard;
  planScenes: number;
  stylesCount?: number;
  showBadges?: boolean;
  onOpenStylePicker: () => void;
  onOpenCustomStyle?: () => void;
  onUpdateProject: (updater: (p: ProjectData) => ProjectData) => void;
}) {
  const [transitionOpen, setTransitionOpen] = useState(false);
  const activeTransitionMeta =
    TRANSITION_OPTIONS.find((item) => item.id === project.transition) ?? TRANSITION_OPTIONS[0];

  const brandOptions = [
    { value: 'style', label: 'Ikut gaya' },
    { value: 'brand', label: 'Warna brand' },
  ];

  const activePaletteDots = project.useBrandColors
    ? [project.brandPrimary || '#FF6B1A', project.brandSecondary || '#0E7C7B', project.brandAccent || '#F5C518']
    : activeStyle.colors.slice(0, 3);

  const renderBadge = (required: boolean, pushRight = true) =>
    showBadges ? (
      <span
        className={`${pushRight ? 'ml-auto ' : ''}inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
          required
            ? 'bg-[var(--gerak-soft)] text-[var(--website-primary)]'
            : 'bg-[var(--website-elevated)] text-[var(--website-muted)]'
        }`}
      >
        {required ? 'Wajib' : 'Opsional'}
      </span>
    ) : null;

  return (
    <section className="video-settings-card" aria-label="Pengaturan tampilan video">
      {/* === WAJIB === */}
      {/* 1. Gaya video (Clean balanced card selector + Buat gaya sendiri inline) */}
      <div className="vs-tile vs-tile-wide">
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="vs-label-group">
            <span className="vs-label">Gaya video</span>
            {renderBadge(true, false)}
          </div>
          {onOpenCustomStyle && (
            <button
              type="button"
              onClick={onOpenCustomStyle}
              title={stylesCount ? `Buat gaya kustom sendiri (${stylesCount} gaya tersedia)` : 'Buat gaya kustom sendiri'}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] px-3 py-2 text-xs font-medium text-[var(--website-ink)] transition-colors hover:border-[var(--website-primary)]/60"
            >
              <Plus size={12} aria-hidden="true" />
              <span>Buat gaya sendiri</span>
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onOpenStylePicker}
          title={`Ubah gaya video: ${activeStyle.label}`}
          className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-2.5 text-left transition-colors hover:border-[var(--website-primary)]/60"
        >
          <span
            className="relative block h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-solid border-[var(--glass-border)]"
            aria-hidden="true"
          >
            <StyleThumb style={activeStyle} eager aspectRatio="16 / 11" className="h-full w-full object-cover" />
          </span>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="truncate text-sm font-semibold text-[var(--website-ink)]">
              {activeStyle.label}
            </span>
            <span className="flex items-center gap-1.5 truncate text-xs text-[var(--website-muted)]">
              <span className="truncate">
                {activeStyle.category} · {activeStyle.look.toUpperCase()}
              </span>
              <span className="inline-flex shrink-0 items-center gap-0.5" aria-hidden="true">
                {activeStyle.colors.slice(0, 3).map((color, i) => (
                  <i
                    key={i}
                    className="block size-2 rounded-full border border-black/15"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </span>
            </span>
          </span>
          <span className="shrink-0 border-0 bg-transparent px-1 text-xs font-semibold text-[var(--website-muted)] transition-colors group-hover:text-[var(--website-primary)]">
            Ubah gaya
          </span>
        </button>
      </div>

      {/* 2. Ukuran video (4 visual ratio cards — YourClip style, dynamic light & dark) */}
      <div className="vs-tile vs-tile-wide">
        <div className="vs-label-group w-full">
          <span className="vs-label">Ukuran video</span>
          {renderBadge(true)}
        </div>
        <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4" role="group" aria-label="Ukuran video">
          {RATIO_OPTIONS.map((item) => {
            const active = project.ratio === item.id;
            const wireframeSize =
              item.id === '9:16'
                ? 'h-8 w-[18px]'
                : item.id === '16:9'
                  ? 'h-5 w-9'
                  : item.id === '1:1'
                    ? 'size-6'
                    : 'h-7 w-[21px]';
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                aria-label={`${item.label}, ${item.dimensions}`}
                title={item.hint}
                onClick={() => onUpdateProject((p) => ({ ...p, ratio: item.id }))}
                className={`flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-solid px-2 py-3 text-center transition-colors ${
                  active
                    ? 'border-[var(--website-primary)] bg-[var(--gerak-soft)] text-[var(--website-primary)]'
                    : 'border-[var(--glass-border)] bg-[var(--website-canvas)] text-[var(--website-ink)] hover:border-[var(--website-primary)]/50'
                }`}
              >
                <span aria-hidden="true" className="grid h-9 place-items-center">
                  <span
                    className={`relative block overflow-hidden rounded-[3px] border border-solid border-current ${wireframeSize}`}
                  >
                    <span className="absolute inset-0 bg-current opacity-15" />
                  </span>
                </span>
                <span className="block text-xs font-semibold leading-none text-current">{item.label}</span>
                <span className="block text-[10px] leading-none text-[var(--website-muted)]">
                  {item.dimensions}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Tempo (Compact 1-row justify-between toggle) */}
      <div className="vs-tile vs-tile-wide">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="vs-label-group">
            <span className="vs-label">Tempo</span>
            {renderBadge(true, false)}
          </div>
          <div
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-1"
            role="group"
            aria-label="Tempo video"
          >
            <button
              type="button"
              aria-pressed={project.pace === 'energik'}
              title="Cepat, punchy"
              onClick={() =>
                onUpdateProject((p) => ({
                  ...p,
                  pace: 'energik',
                  sceneCount:
                    p.scenesManual === false ? autoSceneCount(p.durationSec, 'energik', planScenes) : p.sceneCount,
                }))
              }
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 px-3 py-1.5 text-xs font-semibold transition-colors ${
                project.pace === 'energik'
                  ? 'bg-[var(--website-primary)] text-white shadow-xs'
                  : 'bg-transparent text-[var(--website-muted)] hover:text-[var(--website-ink)]'
              }`}
            >
              <Zap size={13} aria-hidden="true" />
              <span>Energik</span>
            </button>
            <button
              type="button"
              aria-pressed={project.pace === 'santai'}
              title="Pelan, reflektif"
              onClick={() =>
                onUpdateProject((p) => ({
                  ...p,
                  pace: 'santai',
                  sceneCount:
                    p.scenesManual === false ? autoSceneCount(p.durationSec, 'santai', planScenes) : p.sceneCount,
                }))
              }
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 px-3 py-1.5 text-xs font-semibold transition-colors ${
                project.pace === 'santai'
                  ? 'bg-[var(--website-primary)] text-white shadow-xs'
                  : 'bg-transparent text-[var(--website-muted)] hover:text-[var(--website-ink)]'
              }`}
            >
              <Wind size={13} aria-hidden="true" />
              <span>Santai</span>
            </button>
          </div>
        </div>
      </div>

      {/* === OPSIONAL === */}
      {/* 4. Karakter (Card trigger matching Jenis konten) */}
      <div className="vs-tile vs-tile-wide">
        <div className="vs-label-group w-full">
          <span className="vs-label">Karakter</span>
          {renderBadge(false)}
        </div>
        <div className="vs-tile-control">
          <CharacterPickerField
            value={project.characterId || 'none'}
            activeStyle={activeStyle}
            onChange={(val) => onUpdateProject((p) => ({ ...p, characterId: val }))}
          />
        </div>
      </div>

      {/* 5. Transisi (Card trigger matching Jenis konten) */}
      <div className="vs-tile vs-tile-wide">
        <div className="vs-label-group w-full">
          <span className="vs-label">Transisi</span>
          {renderBadge(false)}
        </div>
        <button
          type="button"
          aria-label="Transisi antar scene"
          title={activeTransitionMeta.hint}
          onClick={() => setTransitionOpen(true)}
          className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-2.5 text-left transition-colors hover:border-[var(--website-primary)]/60"
        >
          <span
            className="inline-grid size-9 shrink-0 place-items-center rounded-lg border border-solid border-[var(--glass-border)] bg-[var(--website-surface)] text-[var(--website-ink)]"
            aria-hidden="true"
          >
            <Shuffle size={16} />
          </span>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="truncate text-sm font-semibold text-[var(--website-ink)]">
              {activeTransitionMeta.label}
            </span>
            <span className="truncate text-xs text-[var(--website-muted)]">
              {activeTransitionMeta.hint}
            </span>
          </span>
          <span className="shrink-0 border-0 bg-transparent px-1 text-xs font-semibold text-[var(--website-muted)] transition-colors group-hover:text-[var(--website-primary)]">
            Ubah
          </span>
        </button>
      </div>

      {/* 6. Warna brand (Compact 1-row justify-between + 3 color dots) */}
      <div className="vs-tile vs-tile-wide">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="vs-label-group">
            <span className="vs-label">Warna brand</span>
            {renderBadge(false, false)}
          </div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              {activePaletteDots.map((hex, i) => (
                <i
                  key={i}
                  className="block size-3.5 rounded-full border border-[var(--glass-border)]"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </span>
            <div className="shrink-0">
              <SelectField
                ariaLabel="Warna brand"
                title="Pakai warna gaya bawaan atau warna brand sendiri"
                size="sm"
                className="min-w-[124px]"
                value={project.useBrandColors ? 'brand' : 'style'}
                onChange={(val) => onUpdateProject((p) => ({ ...p, useBrandColors: val === 'brand' }))}
                options={brandOptions}
              />
            </div>
          </div>
        </div>
        {project.useBrandColors && (
          <div className="vs-brand-panel mt-1">
            <div className="vs-brand-swatches">
              <label className="vs-color-pick">
                <span>Utama</span>
                <input
                  type="color"
                  value={project.brandPrimary || '#FF6B1A'}
                  onChange={(e) => onUpdateProject((p) => ({ ...p, brandPrimary: e.target.value }))}
                />
              </label>
              <label className="vs-color-pick">
                <span>Kedua</span>
                <input
                  type="color"
                  value={project.brandSecondary || '#0E7C7B'}
                  onChange={(e) => onUpdateProject((p) => ({ ...p, brandSecondary: e.target.value }))}
                />
              </label>
              <label className="vs-color-pick">
                <span>Aksen</span>
                <input
                  type="color"
                  value={project.brandAccent || '#F5C518'}
                  onChange={(e) => onUpdateProject((p) => ({ ...p, brandAccent: e.target.value }))}
                />
              </label>
            </div>
            <label className="vs-brand-check">
              <input
                type="checkbox"
                checked={!!project.brandBackground}
                onChange={(e) => onUpdateProject((p) => ({ ...p, brandBackground: e.target.checked }))}
              />
              <span>Latar juga ikut warna brand</span>
            </label>
          </div>
        )}
      </div>

      <TransitionPickerModal
        open={transitionOpen}
        activeTransition={project.transition}
        activeStyle={activeStyle}
        pace={project.pace}
        onSelect={(transition) => onUpdateProject((p) => ({ ...p, transition }))}
        onClose={() => setTransitionOpen(false)}
      />
    </section>
  );
}
