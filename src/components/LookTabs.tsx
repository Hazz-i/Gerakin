import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  ImagePlus,
  Lock,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CAPTION_STYLES,
  captionScaleOf,
  defaultCaptionPosition,
  drawSatsetCaption,
  resolveCaptionStyle,
  type CaptionId,
} from '@/engine/captionStyles';
import { HOOK_LAYOUTS } from '@/engine/hookCover';
import { isAdvancedScene, renderFrame } from '@/engine/renderer';
import { getStyleById } from '@/lib/stylesCatalog';
import { RATIO_DIMS, type ProjectData, type SceneItem, type SeoMetadata } from '@/types/gerakin';
import { CaptionWordsField } from '@/components/SatsetFields';
import { SendToAiCard } from '@/components/SendToAiCard';
import { SelectField } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { useGsapReveal } from '@/hooks/useGsapReveal';
import { copyToClipboard } from '@/prompts/handoff';
import { readTheme, type GerakinTheme } from '@/lib/theme';

const SAMPLE = 'Dorong dulu';
const SAMPLE_WORDS = SAMPLE.split(/\s+/).map((word, index) => ({
  word,
  start: index * 0.45,
  end: (index + 1) * 0.45,
}));

const FONTS = [
  { id: 'auto', label: 'Otomatis' },
  { id: '"Baloo 2", "Trebuchet MS", system-ui, sans-serif', label: 'Baloo 2' },
  { id: '"Patrick Hand", "Segoe Print", cursive', label: 'Patrick Hand' },
  { id: '"Permanent Marker", "Comic Sans MS", cursive', label: 'Permanent Marker' },
  { id: '"Caveat", "Segoe Print", cursive', label: 'Caveat' },
  { id: '"Anton", Impact, sans-serif', label: 'Anton' },
  { id: '"Bangers", Impact, sans-serif', label: 'Bangers' },
  { id: '"Plus Jakarta Sans", system-ui, sans-serif', label: 'Plus Jakarta Sans' },
  { id: '"Playfair Display", Georgia, serif', label: 'Playfair Display' },
  { id: '"Space Mono", "Courier New", monospace', label: 'Space Mono' },
];

const THUMB_STYLE_PRESETS = [
  {
    id: 'follow',
    label: 'Ikuti gaya video',
    badge: 'Disarankan',
    hint: 'Seragam dengan warna & karakter video',
    swatch: ['#ff6a13', '#ffd23a'],
  },
  {
    id: '3d',
    label: '3D Render',
    badge: '3D',
    hint: 'Objek tebal, lighting dramatis & glossy',
    swatch: ['#3b82f6', '#8b5cf6'],
  },
  {
    id: 'ilustrasi',
    label: 'Ilustrasi Pop',
    badge: null,
    hint: 'Ilustrasi editorial cerah & kontras tinggi',
    swatch: ['#10b981', '#f59e0b'],
  },
  {
    id: 'editorial',
    label: 'Editorial',
    badge: null,
    hint: 'Tipografi majalah tegas & sinematik',
    swatch: ['#1f2937', '#e5e7eb'],
  },
  {
    id: 'minimalis',
    label: 'Minimalis',
    badge: null,
    hint: 'Bersih, lega, fokus satu objek utama',
    swatch: ['#f5f0e6', '#2b2a28'],
  },
] as const;

const THUMB_DURATION_OPTIONS = [
  { value: 0, label: 'Tidak (0)' },
  { value: 0.3, label: '0,3 dtk' },
  { value: 0.5, label: '0,5 dtk' },
  { value: 1, label: '1 dtk' },
  { value: 1.5, label: '1,5 dtk' },
] as const;

const PLATFORMS = [
  { id: 'tiktok', label: 'TikTok' },
  { id: 'reels', label: 'Reels' },
  { id: 'shorts', label: 'Shorts' },
  { id: 'youtube', label: 'YouTube' },
] as const;

type PlatformId = (typeof PLATFORMS)[number]['id'];

const TABS = [
  { id: 'subtitle', short: 'Subtitle', label: 'Subtitle', isNew: false },
  { id: 'latar', short: 'Latar', label: 'Latar', isNew: false },
  { id: 'logo', short: 'Watermark', label: 'Watermark', isNew: false },
  { id: 'thumbnail', short: 'Thumbnail', label: 'Thumbnail', isNew: true },
  { id: 'judul', short: 'Caption', label: 'Caption & Hashtag', isNew: true },
] as const;

type TabId = (typeof TABS)[number]['id'];

function Icon({ id }: { id: TabId }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  if (id === 'subtitle') return <svg {...common}><path d="M5 6h14v9H8l-3 3z" /><path d="M8 10h8M8 13h5" /></svg>;
  if (id === 'latar') return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 4v16M4 12h16" /></svg>;
  if (id === 'logo') return <svg {...common}><rect x="4" y="6" width="16" height="12" rx="2" /><path d="M8 12h8" /></svg>;
  if (id === 'thumbnail') return <svg {...common}><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M8 15l2.5-3 2 2L16 10" /></svg>;
  return <Share2 size={15} aria-hidden="true" />;
}

function hexLuminance(hex: string): number {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || '').trim());
  if (!m) return 0.5;
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  const rgb = [0, 2, 4].map((o) => {
    const v = parseInt(h.slice(o, o + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.7152 * 0 + 0.0722 * rgb[2];
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = hexLuminance(hexA);
  const l2 = hexLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function useIsDarkTheme() {
  const [isDark, setIsDark] = useState(() => readTheme() === 'dark');
  useEffect(() => {
    const sync = (event?: Event) => {
      const detail = (event as CustomEvent<GerakinTheme> | undefined)?.detail;
      const next = detail === 'dark' || detail === 'light' ? detail : readTheme();
      setIsDark(next === 'dark');
    };
    sync();
    window.addEventListener('gerakin:theme-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('gerakin:theme-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return isDark;
}

function CaptionCard({
  id,
  on,
  isDark,
  onPick,
}: {
  id: CaptionId;
  on: boolean;
  isDark: boolean;
  onPick: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.width = 420;
    canvas.height = 148;
    // Uniform stage background across all cards in Light Mode (and Dark Mode)
    const bg = ctx.createLinearGradient(0, 0, 0, 148);
    if (isDark) {
      bg.addColorStop(0, '#241f1b');
      bg.addColorStop(1, '#181512');
    } else {
      bg.addColorStop(0, '#f6f2ec');
      bg.addColorStop(1, '#ede6dc');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 420, 148);
    drawSatsetCaption(ctx, {
      w: 420,
      h: 148,
      text: SAMPLE,
      emphasis: 'Dorong',
      time: id === 'satu' ? 0.2 : 0.65,
      words: SAMPLE_WORDS,
      styleId: id,
      wordsPerLine: id === 'satu' ? 1 : 2,
      x: 0.5,
      y: 0.54,
      scale: Math.min(1.05, captionScaleOf(id) * 0.92),
      night: isDark,
    });
  }, [id, isDark]);
  const meta = CAPTION_STYLES.find((style) => style.id === id);
  return (
    <button
      type="button"
      className={`cap-opt ${on ? 'on' : ''}`}
      aria-pressed={on}
      title={meta?.hint}
      onClick={onPick}
    >
      <span className="cap-opt-stage" aria-hidden="true">
        <canvas ref={ref} />
      </span>
      <span className="cap-opt-name">{meta?.label}</span>
    </button>
  );
}

export function LookTabs({
  project,
  defaultOpenTab = 'subtitle',
  byokProviders = [],
  isFreePlan = false,
  isAdmin = false,
  onOpenUpgrade,
  onSubtitle,
  onCaptionBy,
  onWatermark,
  onBackground,
  onHookCover,
  onHookPatch,
  onThumbnailPatch,
  onPreviewHookCover,
  onSeo,
  onCopySeo,
}: {
  project: ProjectData;
  scene?: SceneItem;
  defaultOpenTab?: TabId;
  byokProviders?: Array<'claude' | 'gemini'>;
  isFreePlan?: boolean;
  isAdmin?: boolean;
  onOpenUpgrade?: () => void;
  onSubtitle: (patch: Partial<ProjectData['subtitle']>) => void;
  onCaptionBy?: (by: ProjectData['captionBy']) => void;
  onWatermark: (patch: Partial<ProjectData['watermark']>) => void;
  onBackground: (background: ProjectData['background']) => void;
  onHookCover: (on: boolean) => void;
  onHookPatch?: (patch: Partial<NonNullable<ProjectData['hook']>>) => void;
  onThumbnailPatch?: (patch: Partial<NonNullable<ProjectData['thumbnail']>>) => void;
  onPreviewHookCover?: () => void;
  onSeo?: (patch: Partial<SeoMetadata>) => void;
  onCopySeo: () => void;
}) {
  const [tab, setTab] = useState<TabId>(defaultOpenTab);
  const [platform, setPlatform] = useState<PlatformId>('tiktok');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showThumbPrompt, setShowThumbPrompt] = useState(false);
  const [downloadingHook, setDownloadingHook] = useState(false);
  const isDarkTheme = useIsDarkTheme();
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);
  useGsapReveal(bodyRef, { deps: [tab], y: 8, duration: 0.24 });

  const styleId = resolveCaptionStyle(project.subtitle.style);
  const active = CAPTION_STYLES.find((style) => style.id === styleId);
  const scale = captionScaleOf(styleId, project.subtitle.scale);
  const width = project.subtitle.width ?? 1;
  const fontValue =
    !project.subtitle.font || project.subtitle.font === 'Baloo 2' || project.subtitle.font === 'auto'
      ? 'auto'
      : project.subtitle.font;
  const hook = project.hook;
  const thumb = project.thumbnail ?? {};
  const customBg = Boolean(project.background);
  const hasAdvanced = project.scenes.some((sc) => isAdvancedScene(sc.code, project.styleId));
  const captionBy = project.captionBy ?? 'claude';
  const defaultPos = defaultCaptionPosition(styleId, project.ratio);
  const x = project.subtitle.x ?? defaultPos.x;
  const y =
    project.subtitle.y ??
    (project.subtitle.yPos != null ? project.subtitle.yPos / 100 : defaultPos.y);

  const wmEnabled = isFreePlan ? true : project.watermark.enabled !== false;
  const wmScale = project.watermark.scale ?? 1;
  const wmLogoSize = project.watermark.logoSize ?? 1;
  const wmGap = project.watermark.gap ?? 10;
  const wmTextPos = project.watermark.textPosition ?? 'bottom';
  const wmHasBoth = Boolean(project.watermark.logoDataUrl && project.watermark.text?.trim());
  const hasWatermark = wmEnabled && Boolean(isFreePlan || project.watermark.text?.trim() || project.watermark.logoDataUrl);
  const sceneOptions = Math.max(1, project.scenes.length);
  const activeStyle = useMemo(() => getStyleById(project.styleId), [project.styleId]);
  const autoPalette: [string, string, string] = useMemo(
    () => [
      project.brandPrimary || activeStyle.colors[0] || '#ff6a13',
      project.brandSecondary || activeStyle.colors[1] || '#0e7c7b',
      project.brandAccent || activeStyle.colors[2] || '#f5c518',
    ],
    [project.brandPrimary, project.brandSecondary, project.brandAccent, activeStyle.colors],
  );
  const thumbCustomColors: [string, string, string] = [
    thumb.customColors?.[0] || thumb.customColor || autoPalette[0],
    thumb.customColors?.[1] || autoPalette[1],
    thumb.customColors?.[2] || autoPalette[2],
  ];
  const hookColors: [string, string, string] = [
    hook?.colors?.[0] || autoPalette[0],
    hook?.colors?.[1] || autoPalette[1],
    hook?.colors?.[2] || autoPalette[2],
  ];
  const customThumbWordCount = (thumb.customText || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const handleDownloadHookCover = () => {
    setDownloadingHook(true);
    try {
      const dims = RATIO_DIMS[project.ratio] || RATIO_DIMS['9:16'];
      const offscreen = document.createElement('canvas');
      offscreen.width = dims.w;
      offscreen.height = dims.h;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return;
      renderFrame({
        ctx,
        project: {
          ...project,
          hookCover: true,
          thumbnail: undefined,
        },
        style: activeStyle,
        timeSec: 0,
        showTrialWatermark: isFreePlan,
      });
      const url = offscreen.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `thumbnail-${project.id || 'gerakin'}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      window.setTimeout(() => setDownloadingHook(false), 350);
    }
  };

  const sceneThemeUsage = useMemo(() => {
    const map: Record<'paper' | 'dusk' | 'night', number[]> = { paper: [], dusk: [], night: [] };
    project.scenes.forEach((sc, idx) => {
      const th = sc.theme === 'dusk' || sc.theme === 'night' ? sc.theme : 'paper';
      map[th].push(idx + 1);
    });
    return map;
  }, [project.scenes]);

  const paintBg = (slot: 'paper' | 'dusk' | 'night', color: string) => {
    const current = project.background ?? {
      paper: { top: '#fff6e8', bottom: '#ffe3c2', pattern: 'dots' },
      dusk: { top: '#ffd3a1', bottom: '#e69b72', pattern: 'dots' },
      night: { top: '#241c18', bottom: '#141016', pattern: 'stars' },
    };
    const prevSlot = current[slot];
    onBackground({
      ...current,
      [slot]: { top: color, bottom: color, pattern: prevSlot.pattern ?? 'none' },
    });
  };

  const handleLogoUpload = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onWatermark({ enabled: true, logoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleThumbUpload = (file?: File | null) => {
    if (!file || !onThumbnailPatch) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onThumbnailPatch({
          dataUrl: reader.result,
          durationSec: thumb.durationSec ?? 0.5,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const flashCopy = async (key: string, text: string) => {
    await copyToClipboard(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1400);
  };

  const narrationSummary = useMemo(
    () => project.scenes.map((sc, i) => `${i + 1}. ${sc.narration}`).join('\n') || project.topic || project.name,
    [project.scenes, project.topic, project.name],
  );

  const thumbnailPrompt = useMemo(() => {
    const preset = THUMB_STYLE_PRESETS.find((p) => p.id === (thumb.stylePreset || 'follow'))?.label ?? 'Ikuti gaya video';
    const textInstruction =
      thumb.textMode === 'none'
        ? 'Tanpa teks di gambar.'
        : thumb.textMode === 'custom' && thumb.customText?.trim()
          ? `Teks besar di gambar: "${thumb.customText.trim()}"`
          : `Teks besar otomatis dari hook utama: "${hook?.besar || project.scenes[0]?.narration || project.name}"`;
    const colorInstruction =
      thumb.colorMode === 'custom'
        ? `Palet warna utama: ${thumbCustomColors[0]}, kedua: ${thumbCustomColors[1]}, aksen: ${thumbCustomColors[2]}.`
        : `Warna mengikuti palet video (${autoPalette.join(', ')}).`;
    return `Buatkan gambar thumbnail vertikal (${project.ratio}) yang eye-catching untuk video berikut.\nGaya gambar: ${preset}\n${textInstruction}\n${colorInstruction}\nRingkasan naskah:\n${narrationSummary}`;
  }, [thumb, thumbCustomColors, autoPalette, hook?.besar, project.ratio, project.scenes, project.name, narrationSummary]);

  const seoPrompt = useMemo(() => {
    return `Buatkan metadata publikasi media sosial (TikTok, Reels, Shorts, YouTube) dalam bahasa ${project.language || 'Indonesia'} dari naskah video berikut.\nBalas HANYA JSON valid dengan format:\n{"title":"...","description":"...","short":"...","hashtags":["#tag1","#tag2","#gerakin"],"tags":["tag1","tag2"]}\n\nNaskah:\n${narrationSummary}`;
  }, [project.language, narrationSummary]);

  const parseSeoAiResponse = (raw: string) => {
    if (!onSeo) return;
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return;
    try {
      const parsed = JSON.parse(match[0]) as Partial<SeoMetadata>;
      onSeo({
        title: typeof parsed.title === 'string' ? parsed.title : project.seo?.title ?? project.name,
        description: typeof parsed.description === 'string' ? parsed.description : project.seo?.description ?? '',
        short: typeof parsed.short === 'string' ? parsed.short : project.seo?.short ?? '',
        hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags.map(String) : project.seo?.hashtags ?? [],
        tags: Array.isArray(parsed.tags) ? parsed.tags.map(String) : project.seo?.tags ?? [],
      });
    } catch {
      // ignore invalid json
    }
  };

  const seoTitle = project.seo?.title ?? project.name;
  const seoDesc =
    platform === 'youtube'
      ? project.seo?.description || ''
      : project.seo?.short || project.seo?.description || '';
  const seoHashtags = project.seo?.hashtags || [];
  const seoTags = project.seo?.tags || [];
  const platformLabel = PLATFORMS.find((p) => p.id === platform)?.label ?? 'TikTok';

  const copyAllForPlatform = async () => {
    const parts = [
      seoTitle.trim(),
      seoDesc.trim(),
      seoHashtags.join(' ').trim(),
      platform === 'youtube' && seoTags.length ? `Tags: ${seoTags.join(', ')}` : '',
    ].filter(Boolean);
    if (parts.length) {
      await flashCopy(`all-${platform}`, parts.join('\n\n'));
    } else {
      onCopySeo();
    }
  };

  return (
    <div className="look-tabs open">
      <div className="look-tabs-bar" role="tablist" aria-label="Tampilan video">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-label={item.isNew ? `${item.label} (baru)` : item.label}
            className={tab === item.id ? 'on' : ''}
            title={`Atur ${item.label.toLowerCase()}`}
            onClick={() => setTab(item.id)}
          >
            <span className="lt-icon">
              <Icon id={item.id} />
              {item.isNew ? <i className="lt-new" aria-hidden /> : null}
            </span>
            <span className="lt-name">{item.short}</span>
          </button>
        ))}
      </div>

      {/* 1. SUBTITLE */}
      {tab === 'subtitle' && (
        <div ref={bodyRef} className="look-tabs-body" role="tabpanel">
          <div className="wm-head">
            <b>Subtitle</b>
            <span className="hint">{hasAdvanced && captionBy === 'claude' ? 'desain AI (@advanced)' : active?.label}</span>
          </div>
          {hasAdvanced && onCaptionBy && (
            <div className="seg cap-by" style={{ marginBottom: 4 }}>
              {([
                ['claude', 'Desain AI'],
                ['satset', 'Subtitle Gerakin'],
                ['off', 'Tanpa'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={captionBy === id ? 'on' : ''}
                  onClick={() => onCaptionBy(id === 'claude' ? undefined : id)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <div className="cap-grid">
            {CAPTION_STYLES.map((style) => (
              <CaptionCard
                key={style.id}
                id={style.id}
                on={style.id === styleId}
                isDark={isDarkTheme}
                onPick={() => onSubtitle({ style: style.id })}
              />
            ))}
          </div>
          {styleId !== 'off' && (
            <>
              <div className="cap-font">
                <span className="field-label">Font</span>
                <SelectField
                  ariaLabel="Font subtitle"
                  size="sm"
                  className="w-full"
                  value={fontValue}
                  onChange={(font) => onSubtitle({ font })}
                  options={FONTS.map((font) => ({ value: font.id, label: font.label }))}
                />
              </div>
              <div className="look-slider-pair">
                <label className="range-row">
                  <span className="hint">Lebar teks</span>
                  <Slider min={0.45} max={1.15} step={0.05} value={width} onValueChange={(w) => onSubtitle({ width: w })} />
                  <span className="val font-mono">{Math.round(width * 100)}%</span>
                </label>
                <label className="range-row">
                  <span className="hint">Ukuran</span>
                  <Slider min={0.45} max={1.4} step={0.05} value={scale} onValueChange={(sc) => onSubtitle({ scale: sc })} />
                  <span className="val font-mono">{Math.round(scale * 100)}%</span>
                </label>
              </div>
              {styleId !== 'satu' && (
                <CaptionWordsField
                  value={project.subtitle.wordsPerLine}
                  onChange={(wordsPerLine) => onSubtitle({ wordsPerLine })}
                />
              )}
              <div className="capplace">
                <div className="capplace-head">
                  <b>Posisi</b>
                  <button
                    type="button"
                    className="btn-glass"
                    onClick={() => onSubtitle({ x: 0.5, y: 0.8, yPos: 80, rotate: undefined })}
                  >
                    Bawaan gaya
                  </button>
                </div>
                <div className="look-slider-pair">
                  <label className="capplace-slider">
                    <span className="capplace-slider-head">
                      <span className="hint">Kiri ke kanan</span>
                      <span className="val font-mono">{Math.round(x * 100)}%</span>
                    </span>
                    <Slider min={0.08} max={0.92} step={0.01} value={x} onValueChange={(nx) => onSubtitle({ x: nx })} />
                  </label>
                  <label className="capplace-slider">
                    <span className="capplace-slider-head">
                      <span className="hint">Atas ke bawah</span>
                      <span className="val font-mono">{Math.round(y * 100)}%</span>
                    </span>
                    <Slider min={0.08} max={0.92} step={0.01} value={y} onValueChange={(ny) => onSubtitle({ y: ny })} />
                  </label>
                </div>
              </div>
            </>
          )}
          <span className="hint">Berlaku untuk proyek ini, langsung terlihat di preview dan video hasil export.</span>
        </div>
      )}

      {/* 2. LATAR */}
      {tab === 'latar' && (
        <div ref={bodyRef} className="look-tabs-body" role="tabpanel">
          <div className="wm-head">
            <b>Latar</b>
            <span className="hint">{customBg ? 'warna sendiri' : 'otomatis'}</span>
          </div>
          <div className="seg">
            <button type="button" className={customBg ? '' : 'on'} onClick={() => onBackground(undefined)}>
              Otomatis
            </button>
            <button
              type="button"
              className={customBg ? 'on' : ''}
              onClick={() => {
                if (!customBg) paintBg('paper', project.background?.paper.top ?? '#fff6e8');
              }}
            >
              Warna sendiri
            </button>
          </div>
          {customBg ? (
            <div className="grid gap-2.5">
              {([
                ['paper', 'Siang', '#fff6e8', '#1f1a17'],
                ['dusk', 'Senja', '#ffd3a1', '#1f1a17'],
                ['night', 'Malam', '#1b1d2b', '#f8f6f0'],
              ] as const).map(([slot, label, fallbackHex, sampleInk]) => {
                const bgHex = project.background?.[slot]?.top || fallbackHex;
                const scenesUsing = sceneThemeUsage[slot];
                const darkRatio = contrastRatio(bgHex, '#1f1a17');
                const lightRatio = contrastRatio(bgHex, '#ffffff');
                const bestContrast = Math.max(darkRatio, lightRatio);
                const readable = bestContrast >= 4.5;
                const swatchInk = darkRatio >= lightRatio ? '#1f1a17' : '#ffffff';
                void sampleInk;
                return (
                  <label
                    key={slot}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] px-3 py-2.5"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="relative grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-black/15 text-xs font-bold"
                        style={{ background: bgHex, color: swatchInk }}
                      >
                        Aa
                        <input
                          type="color"
                          aria-label={`Warna latar ${label}`}
                          value={bgHex}
                          onChange={(e) => paintBg(slot, e.target.value)}
                          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        />
                      </span>
                      <span className="grid min-w-0">
                        <strong className="text-[12.5px] leading-tight text-[var(--website-ink)]">
                          {label} <span className="font-normal text-[var(--website-muted)]">/ {slot}</span>
                        </strong>
                        <small className="truncate text-[11px] text-[var(--website-muted)]">
                          {scenesUsing.length
                            ? `scene ${scenesUsing.join(', ')}`
                            : 'belum dipakai'}
                        </small>
                      </span>
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-medium ${
                        readable ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {readable ? (
                        <>
                          <Check size={12} aria-hidden="true" />
                          <span>teks terbaca</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle size={12} aria-hidden="true" />
                          <span>kurang terbaca</span>
                        </>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          ) : (
            <span className="hint">
              Latar mengikuti gaya animasi yang dipilih. Pilih <b>Warna sendiri</b> bila ingin mengatur warna tema Siang, Senja, dan Malam secara manual.
            </span>
          )}
        </div>
      )}

      {/* 3. WATERMARK */}
      {tab === 'logo' && (
        <div ref={bodyRef} className="look-tabs-body" role="tabpanel">
          <div className="wm-head">
            <b>Watermark</b>
            <span className="hint">
              {isFreePlan
                ? 'Terkunci di Paket Free'
                : hasWatermark
                  ? 'Aktif di video'
                  : wmEnabled
                    ? 'Isi teks atau logo'
                    : 'Nonaktif'}
            </span>
          </div>

          <label
            className={`flex items-center justify-between gap-2.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] px-3 py-2.5 ${
              isFreePlan ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={wmEnabled}
                disabled={isFreePlan}
                onChange={(e) => {
                  if (isFreePlan) return;
                  onWatermark({ enabled: e.target.checked });
                }}
              />
              <span className="text-[13px] font-semibold text-[var(--website-ink)]">Tambah watermark</span>
            </span>
            {isFreePlan && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--website-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--website-primary)]">
                <Lock size={11} aria-hidden="true" />
                <span>Paket Free</span>
              </span>
            )}
          </label>

          {isFreePlan ? (
            <div className="grid gap-2.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--website-muted)]">Teks watermark aktif</span>
                <span className="rounded-md border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--website-ink)]">
                  Gerakin
                </span>
              </div>
              <p className="m-0 text-xs leading-relaxed text-[var(--website-muted)]">
                Pada Paket Free, watermark <b>Gerakin</b> tampil otomatis saat export. Upgrade untuk mengunggah logo sendiri, mengganti teks, atau menghapus watermark.
              </p>
              {onOpenUpgrade && (
                <button
                  type="button"
                  className="btn-primary studio-compact-btn justify-center"
                  onClick={onOpenUpgrade}
                >
                  <Sparkles size={13} aria-hidden="true" />
                  <span>Upgrade untuk ubah / hapus watermark</span>
                </button>
              )}
            </div>
          ) : wmEnabled ? (
            <>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/webp,image/svg+xml,image/jpeg"
                className="sr-only"
                onChange={(e) => {
                  handleLogoUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />

              {/* Logo Upload + Controls */}
              <div className="grid gap-2 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] p-3">
                <span className="field-label" style={{ margin: 0 }}>Gambar logo (opsional)</span>
                {project.watermark.logoDataUrl ? (
                  <>
                    <div className="wm-logo-preview">
                      <img
                        src={project.watermark.logoDataUrl}
                        alt="Logo watermark"
                        className="wm-logo-img"
                        style={project.watermark.invert ? { filter: 'invert(1)' } : undefined}
                      />
                      <div className="wm-logo-actions">
                        <button
                          type="button"
                          className="btn-glass studio-compact-btn"
                          onClick={() => logoInputRef.current?.click()}
                        >
                          Ganti
                        </button>
                        <button
                          type="button"
                          className="btn-ghost scene-delete-btn"
                          aria-label="Hapus logo"
                          onClick={() => onWatermark({ logoDataUrl: undefined })}
                        >
                          <Trash2 size={13} />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                    <label className="range-row">
                      <span className="hint">Ukuran gambar</span>
                      <Slider
                        min={0.4}
                        max={2.2}
                        step={0.05}
                        value={wmLogoSize}
                        onValueChange={(logoSize) => onWatermark({ logoSize })}
                      />
                      <span className="val font-mono">{Math.round(wmLogoSize * 100)}%</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--website-ink)]">
                      <input
                        type="checkbox"
                        checked={Boolean(project.watermark.invert)}
                        onChange={(e) => onWatermark({ invert: e.target.checked })}
                      />
                      <span>Balik hitam/putih (invert)</span>
                    </label>
                  </>
                ) : (
                  <button
                    type="button"
                    className="wm-logo-upload-btn"
                    onClick={() => logoInputRef.current?.click()}
                  >
                    <ImagePlus size={15} aria-hidden="true" />
                    <span>Unggah gambar logo (PNG / JPG / WebP / SVG)</span>
                  </button>
                )}
              </div>

              {/* Text Watermark Controls */}
              <div className="grid gap-2.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] p-3">
                <label className="field-label" style={{ margin: 0 }}>
                  Teks watermark
                  <input
                    className="field"
                    placeholder="Teks, mis. @namakamu (boleh kosong)"
                    value={project.watermark.text}
                    onChange={(e) => onWatermark({ enabled: true, text: e.target.value })}
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--website-ink)]">
                    <span className="text-[var(--website-muted)]">Warna teks</span>
                    <input
                      type="color"
                      aria-label="Warna teks watermark"
                      value={project.watermark.color || '#ffffff'}
                      onChange={(e) => onWatermark({ color: e.target.value })}
                      className="h-7 w-9 cursor-pointer rounded-md border border-[var(--glass-border)] bg-transparent p-0.5"
                    />
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--website-ink)]">
                    <input
                      type="checkbox"
                      checked={Boolean(project.watermark.outline)}
                      onChange={(e) => onWatermark({ outline: e.target.checked })}
                    />
                    <span>Outline</span>
                  </label>
                </div>

                <label className="range-row">
                  <span className="hint">Ukuran teks</span>
                  <Slider
                    min={0.5}
                    max={2}
                    step={0.05}
                    value={wmScale}
                    onValueChange={(sc) => onWatermark({ scale: sc })}
                  />
                  <span className="val font-mono">{Math.round(wmScale * 100)}%</span>
                </label>

                {wmHasBoth && (
                  <>
                    <div className="grid gap-1.5 border-t border-[var(--glass-border)] pt-2.5">
                      <span className="field-label" style={{ margin: 0 }}>Posisi teks terhadap logo</span>
                      <div className="seg" role="radiogroup" aria-label="Posisi teks relatif">
                        {([
                          ['bottom', 'Bawah'],
                          ['right', 'Kanan'],
                          ['left', 'Kiri'],
                          ['top', 'Atas'],
                        ] as const).map(([posId, label]) => (
                          <button
                            key={posId}
                            type="button"
                            className={wmTextPos === posId ? 'on' : ''}
                            onClick={() => onWatermark({ textPosition: posId })}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <label className="range-row">
                      <span className="hint">Jarak (Gap)</span>
                      <Slider
                        min={0}
                        max={40}
                        step={1}
                        value={wmGap}
                        onValueChange={(gap) => onWatermark({ gap })}
                      />
                      <span className="val font-mono">{Math.round(wmGap)}px</span>
                    </label>
                  </>
                )}
              </div>

              {/* Opacity + Reset Position */}
              <div className="grid gap-2.5">
                <label className="range-row">
                  <span className="hint">Opasitas</span>
                  <Slider
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={project.watermark.opacity ?? 0.65}
                    onValueChange={(opacity) => onWatermark({ opacity })}
                  />
                  <span className="val font-mono">{Math.round((project.watermark.opacity ?? 0.65) * 100)}%</span>
                </label>

                <div className="flex items-center justify-between gap-2">
                  <span className="hint">Seret watermark langsung di preview untuk memindahkan.</span>
                  <button
                    type="button"
                    className="btn-glass studio-compact-btn shrink-0"
                    onClick={() => onWatermark({ x: 50, y: 50 })}
                  >
                    <RotateCcw size={12} aria-hidden="true" />
                    <span>Reset ke tengah</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <span className="hint">Aktifkan <b>Tambah watermark</b> untuk menaruh logo atau teks brand di video.</span>
          )}
        </div>
      )}

      {/* 4. THUMBNAIL */}
      {tab === 'thumbnail' && (
        <div ref={bodyRef} className="look-tabs-body" role="tabpanel">
          <div className="wm-head">
            <b>Thumbnail</b>
            {Boolean(project.hookCover) && onPreviewHookCover && (
              <button
                type="button"
                className="link-btn"
                style={{ fontSize: 11.5, marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                onClick={onPreviewHookCover}
              >
                <Eye size={12} aria-hidden="true" />
                <span>Lihat di 0:00</span>
              </button>
            )}
          </div>

          <label className="thumb-hook">
            <input
              type="checkbox"
              checked={Boolean(project.hookCover)}
              onChange={(e) => onHookCover(e.target.checked)}
            />
            <span>
              <b>Thumbnail hook otomatis</b>
              <small>Tampil 0.5 detik pertama memakai judul hook naskah.</small>
            </span>
          </label>

          {Boolean(project.hookCover) && onHookPatch && (
            <div className="grid gap-2.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] p-3">
              <label className="field-label" style={{ margin: 0 }}>
                Judul utama cover
                <input
                  className="field"
                  placeholder="Mis. KENAPA MOTOR MOGOK?"
                  value={hook?.besar || ''}
                  onChange={(e) => onHookPatch({ besar: e.target.value })}
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="field-label" style={{ margin: 0 }}>
                  Label atas
                  <input
                    className="field"
                    placeholder="Opsional"
                    value={hook?.atas || ''}
                    onChange={(e) => onHookPatch({ atas: e.target.value })}
                  />
                </label>
                <label className="field-label" style={{ margin: 0 }}>
                  Subteks bawah
                  <input
                    className="field"
                    placeholder="Opsional"
                    value={hook?.bawah || ''}
                    onChange={(e) => onHookPatch({ bawah: e.target.value })}
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <SelectField
                  label="Layout cover"
                  size="sm"
                  value={hook?.layout || 'stempel'}
                  onChange={(layout) => onHookPatch({ layout })}
                  options={HOOK_LAYOUTS.map((l) => ({ value: l.id, label: l.label }))}
                />
                <SelectField
                  label="Scene latar"
                  size="sm"
                  value={String(Math.min(sceneOptions, Math.max(1, hook?.scene || 1)))}
                  onChange={(v) => onHookPatch({ scene: Number(v) })}
                  options={Array.from({ length: sceneOptions }, (_, idx) => ({
                    value: String(idx + 1),
                    label: `Scene ${idx + 1}`,
                  }))}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11.5px] font-medium text-[var(--website-muted)]">Warna cover</span>
                  {(['Utama', 'Kedua', 'Aksen'] as const).map((label, idx) => (
                    <label
                      key={label}
                      title={`Warna ${label}`}
                      className="relative h-6 w-6 cursor-pointer overflow-hidden rounded-full border border-black/20"
                      style={{ background: hookColors[idx] }}
                    >
                      <input
                        type="color"
                        aria-label={`Warna cover ${label}`}
                        value={hookColors[idx]}
                        onChange={(e) => {
                          const next: [string, string, string] = [...hookColors] as [string, string, string];
                          next[idx] = e.target.value;
                          onHookPatch({ colors: next });
                        }}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      />
                    </label>
                  ))}
                  {hook?.colors && (
                    <button
                      type="button"
                      className="link-btn text-[11px]"
                      onClick={() => onHookPatch({ colors: undefined })}
                    >
                      Reset
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className="btn-glass studio-compact-btn"
                  disabled={downloadingHook}
                  onClick={handleDownloadHookCover}
                >
                  <Download size={13} aria-hidden="true" />
                  <span>{downloadingHook ? 'Menyimpan…' : 'Download gambar thumbnail ini'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Generate Thumbnail (1:1 Satset Motion Step 1 + Step 2) */}
          <div className="grid gap-3.5 border-t border-[var(--glass-border)] pt-3">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-[13px] text-[var(--website-ink)]">Generate Thumbnail</strong>
              <span className="hint">Buat cover klik-tinggi dengan AI</span>
            </div>

            {/* Step 1 */}
            <div className="grid gap-2.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] p-3">
              <div className="flex items-center gap-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--website-primary)] text-[11px] font-bold text-white">
                  1
                </span>
                <strong className="text-[12.5px] text-[var(--website-ink)]">
                  Atur thumbnail, lalu buat di ChatGPT
                </strong>
              </div>

              <div className="grid gap-1.5">
                <span className="field-label" style={{ margin: 0 }}>Gaya gambar</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {THUMB_STYLE_PRESETS.map((preset) => {
                    const activePreset = (thumb.stylePreset || 'follow') === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onThumbnailPatch?.({ stylePreset: preset.id })}
                        className={`flex flex-col items-start gap-1.5 rounded-xl border border-solid p-2 text-left transition-colors cursor-pointer ${
                          activePreset
                            ? 'border-[var(--website-primary)] bg-[var(--website-primary-soft)]'
                            : 'border-[var(--glass-border)] bg-[var(--website-canvas)] hover:border-[var(--website-primary)]/50'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span
                            className="h-4 w-7 rounded-md border border-black/15"
                            style={{
                              background: `linear-gradient(135deg, ${preset.swatch[0]}, ${preset.swatch[1]})`,
                            }}
                          />
                          {preset.badge && (
                            <span className="rounded-full bg-[var(--website-primary)]/15 px-1.5 py-0.5 text-[9.5px] font-bold text-[var(--website-primary)]">
                              {preset.badge}
                            </span>
                          )}
                        </div>
                        <span className="text-[11.5px] font-semibold leading-tight text-[var(--website-ink)]">
                          {preset.label}
                        </span>
                        <span className="text-[10px] leading-snug text-[var(--website-muted)]">
                          {preset.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-1.5">
                <span className="field-label" style={{ margin: 0 }}>Teks besar di gambar</span>
                <div className="seg">
                  {([
                    ['auto', 'Otomatis'],
                    ['custom', 'Tulis sendiri'],
                    ['none', 'Tanpa teks'],
                  ] as const).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      className={(thumb.textMode || 'auto') === mode ? 'on' : ''}
                      onClick={() => onThumbnailPatch?.({ textMode: mode })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {thumb.textMode === 'custom' && (
                  <div className="grid gap-1">
                    <input
                      className="field"
                      maxLength={60}
                      placeholder="Tulis teks besar (maks. 60 karakter)…"
                      value={thumb.customText || ''}
                      onChange={(e) => onThumbnailPatch?.({ customText: e.target.value })}
                    />
                    {customThumbWordCount > 6 && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600">
                        <AlertTriangle size={12} aria-hidden="true" />
                        <span>Sebaiknya maksimal 6 kata agar tetap terbaca jelas di layar kecil.</span>
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="grid gap-1.5">
                <span className="field-label" style={{ margin: 0 }}>Warna</span>
                <div className="seg">
                  {([
                    ['video', 'Otomatis'],
                    ['custom', 'Pilih sendiri'],
                  ] as const).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      className={(thumb.colorMode || 'video') === mode ? 'on' : ''}
                      onClick={() => onThumbnailPatch?.({ colorMode: mode })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {(thumb.colorMode || 'video') === 'video' ? (
                  <div className="flex items-center gap-2 pt-0.5">
                    <div className="flex items-center gap-1.5">
                      {autoPalette.map((hex, i) => (
                        <span
                          key={`${hex}-${i}`}
                          className="h-4 w-4 rounded-full border border-black/20"
                          style={{ background: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-[var(--website-muted)]">Mengikuti palet warna video</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-2.5">
                      {(['Utama', 'Kedua', 'Aksen'] as const).map((label, idx) => (
                        <label
                          key={label}
                          className="inline-flex cursor-pointer items-center gap-1.5 text-[11.5px] text-[var(--website-ink)]"
                        >
                          <span
                            className="relative h-6 w-6 overflow-hidden rounded-full border border-black/20"
                            style={{ background: thumbCustomColors[idx] }}
                          >
                            <input
                              type="color"
                              aria-label={`Warna ${label}`}
                              value={thumbCustomColors[idx]}
                              onChange={(e) => {
                                const next: [string, string, string] = [...thumbCustomColors] as [string, string, string];
                                next[idx] = e.target.value;
                                onThumbnailPatch?.({
                                  customColors: next,
                                  customColor: next[0],
                                });
                              }}
                              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                            />
                          </span>
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="link-btn text-[11px]"
                      onClick={() => onThumbnailPatch?.({ colorMode: 'video', customColors: undefined })}
                    >
                      Otomatis lagi
                    </button>
                  </div>
                )}
              </div>

              {/* Action Buttons: Kirim ke ChatGPT (gaya SendToAiCard), Salin prompt, Admin Lihat */}
              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  className="ai-send-primary-btn flex-1 whitespace-nowrap"
                  onClick={() => {
                    void flashCopy('thumb-chatgpt', thumbnailPrompt);
                    window.open(
                      `https://chatgpt.com/?q=${encodeURIComponent(thumbnailPrompt)}`,
                      '_blank',
                      'noopener,noreferrer',
                    );
                  }}
                >
                  <svg width={15} height={15} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0">
                    <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08-4.778 2.758a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
                  </svg>
                  <span className="truncate">{copiedKey === 'thumb-chatgpt' ? 'Disalin & dibuka' : 'Kirim ke ChatGPT'}</span>
                </button>
                <button
                  type="button"
                  className="btn-glass h-9 shrink-0 px-2.5 whitespace-nowrap"
                  title="Salin prompt"
                  onClick={() => void flashCopy('thumb-copy', thumbnailPrompt)}
                >
                  {copiedKey === 'thumb-copy' ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                  <span>{copiedKey === 'thumb-copy' ? 'Disalin' : 'Salin'}</span>
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    className="btn-glass h-9 shrink-0 px-2.5 whitespace-nowrap"
                    onClick={() => setShowThumbPrompt((v) => !v)}
                  >
                    <Eye size={13} aria-hidden="true" />
                    <span>{showThumbPrompt ? 'Tutup' : 'Lihat'}</span>
                  </button>
                )}
              </div>

              {isAdmin && showThumbPrompt && (
                <pre className="m-0 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-2.5 font-mono text-[11px] leading-relaxed text-[var(--website-muted)]">
                  {thumbnailPrompt}
                </pre>
              )}
            </div>

            {/* Step 2 */}
            <div className="grid gap-2.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] p-3">
              <div className="flex items-center gap-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--website-primary)] text-[11px] font-bold text-white">
                  2
                </span>
                <strong className="text-[12.5px] text-[var(--website-ink)]">
                  Upload hasil download dari ChatGPT &amp; pasang di video
                </strong>
              </div>

              <input
                ref={thumbInputRef}
                type="file"
                accept="image/png,image/webp,image/jpeg"
                className="sr-only"
                onChange={(e) => {
                  handleThumbUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              {thumb.dataUrl ? (
                <div className="wm-logo-preview">
                  <img
                    src={thumb.dataUrl}
                    alt="Thumbnail video"
                    className="h-16 w-11 rounded-md object-cover border border-[var(--glass-border)]"
                  />
                  <div className="wm-logo-actions">
                    <button
                      type="button"
                      className="btn-glass studio-compact-btn"
                      onClick={() => thumbInputRef.current?.click()}
                    >
                      Ganti gambar
                    </button>
                    <button
                      type="button"
                      className="btn-ghost scene-delete-btn"
                      aria-label="Hapus thumbnail"
                      onClick={() => onThumbnailPatch?.({ dataUrl: undefined })}
                    >
                      <Trash2 size={13} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="wm-logo-upload-btn"
                  onClick={() => thumbInputRef.current?.click()}
                >
                  <ImagePlus size={15} aria-hidden="true" />
                  <span>Unggah hasil gambar thumbnail (PNG / JPG / WebP)</span>
                </button>
              )}

              <div className="grid gap-1.5">
                <span className="field-label" style={{ margin: 0 }}>Durasi tampil di awal video</span>
                <div className="seg" role="radiogroup" aria-label="Durasi thumbnail di awal video">
                  {THUMB_DURATION_OPTIONS.map((opt) => {
                    const currentDur = thumb.durationSec ?? 0.5;
                    const isActive = Math.abs(currentDur - opt.value) < 0.05;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={isActive ? 'on' : ''}
                        onClick={() => onThumbnailPatch?.({ durationSec: opt.value })}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <span className="hint">
                  {(thumb.durationSec ?? 0.5) <= 0
                    ? 'Gambar hanya disimpan sebagai cover, tidak ikut dirender di awal video.'
                    : `Thumbnail tampil selama ${(thumb.durationSec ?? 0.5).toString().replace('.', ',')} detik pertama sebelum masuk ke adegan 1.`}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. CAPTION & HASHTAG */}
      {tab === 'judul' && (
        <div ref={bodyRef} className="look-tabs-body" role="tabpanel">
          <div className="wm-head">
            <b>Caption &amp; Hashtag</b>
            <span className="hint">{platformLabel}</span>
          </div>

          <div className="seg" role="tablist" aria-label="Platform publikasi">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={platform === p.id}
                className={platform === p.id ? 'on' : ''}
                onClick={() => setPlatform(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid gap-1">
            <div className="flex items-center justify-between">
              <span className="field-label">Judul</span>
              <button
                type="button"
                className="link-btn text-[11px] inline-flex items-center gap-1"
                onClick={() => void flashCopy('seo-title', seoTitle)}
              >
                {copiedKey === 'seo-title' ? <Check size={11} /> : <Copy size={11} />}
                <span>{copiedKey === 'seo-title' ? 'Disalin' : 'Salin'}</span>
              </button>
            </div>
            <input
              className="field"
              placeholder="Judul video untuk upload"
              value={seoTitle}
              onChange={(e) => onSeo?.({ title: e.target.value })}
            />
          </div>

          <label className="field-label" style={{ margin: 0 }}>
            {platform === 'youtube' ? 'Deskripsi' : 'Caption'}
            <textarea
              rows={3}
              className="textarea"
              placeholder={
                platform === 'youtube'
                  ? 'Tulis deskripsi YouTube…'
                  : `Tulis caption singkat untuk ${platformLabel}…`
              }
              value={seoDesc}
              onChange={(e) =>
                onSeo?.(platform === 'youtube' ? { description: e.target.value } : { short: e.target.value })
              }
            />
          </label>

          <div className="grid gap-1">
            <div className="flex items-center justify-between">
              <span className="field-label">Hashtag</span>
              {!seoHashtags.some((t) => t.toLowerCase() === '#gerakin') && (
                <button
                  type="button"
                  className="link-btn text-[11px]"
                  onClick={() => onSeo?.({ hashtags: [...seoHashtags, '#gerakin'] })}
                >
                  + #gerakin
                </button>
              )}
            </div>
            <input
              className="field"
              placeholder="#motivasi #edukasi #gerakin"
              value={seoHashtags.join(' ')}
              onChange={(e) =>
                onSeo?.({
                  hashtags: e.target.value
                    .split(/\s+/)
                    .map((tag) => tag.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>

          {platform === 'youtube' && (
            <label className="field-label" style={{ margin: 0 }}>
              Tag YouTube
              <input
                className="field"
                placeholder="Pisahkan dengan koma, mis. animasi, edukasi, shorts"
                value={seoTags.join(', ')}
                onChange={(e) =>
                  onSeo?.({
                    tags: e.target.value
                      .split(',')
                      .map((tag) => tag.trim())
                      .filter(Boolean),
                  })
                }
              />
            </label>
          )}

          <button
            type="button"
            className="btn-primary studio-compact-btn justify-center"
            onClick={() => void copyAllForPlatform()}
          >
            {copiedKey === `all-${platform}` ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
            <span>
              {copiedKey === `all-${platform}`
                ? `Disalin untuk ${platformLabel}`
                : `Salin semua untuk ${platformLabel}`}
            </span>
          </button>

          <div className="grid gap-2 border-t border-[var(--glass-border)] pt-3">
            <span className="field-label">
              {project.seo?.title || project.seo?.description ? 'Buat ulang dengan AI' : 'Buat dengan AI'}
            </span>
            <SendToAiCard
              title="Buat judul, caption & hashtag dengan AI"
              actionLabel="Buat Caption & Hashtag"
              prompt={seoPrompt}
              expectedFormatHint="JSON title, description, short, hashtags, tags"
              byokProviders={byokProviders}
              hasSent={Boolean(project.seo?.title || project.seo?.description)}
              onParseResponse={parseSeoAiResponse}
            />
          </div>
        </div>
      )}
    </div>
  );
}
