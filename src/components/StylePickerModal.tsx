import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Cpu, Gauge, Play, Search, Volume2, VolumeX, X } from 'lucide-react';
import { makeDemoProject } from '@/engine/demoScenes';
import { getTotalDuration, renderFrame } from '@/engine/renderer';
import { buildStyleDemoScenes } from '@/engine/styleDemoCatalog';
import { flavorForStyle, preloadSfxBuffers, startSfxPlayback, stopAllSfx, unlockSfx } from '@/voice/sfxSynth';
import { buildSfxTimeline } from '@/voice/sfxTimeline';
import { useModalScrollLock } from '@/hooks/useModalScrollLock';
import type { StyleCard } from '@/types/gerakin';

interface StylePickerModalProps {
  open: boolean;
  styles: StyleCard[];
  activeStyleId: string;
  onSelect: (styleId: string) => void;
  onClose: () => void;
}

const VIDEO_STYLES = new Set(['scribble3d','crayon','modern','futuristik','popart','kolase']);
// Public example media only. Project renders and exports never use this host.
const referenceMedia = (id: string, poster = false) =>
  'https://satsetmotion.id/' + (poster ? 'style-thumbs/' + id + '.jpg' : 'style-videos/' + id + '.mp4');

const THUMB_CACHE = new Map<string, string>();

type InfoTier = 'ringan' | 'sedang' | 'berat';

const MODEL_RINGAN = new Set([
  'oneline', 'garis', 'pitch', 'kinetik', 'tenang', 'siluet', 'kilat', 'reel', 'popart',
  'infopop', 'tiket', 'meteran', 'modern', 'crayon', 'scribble3d', 'futuristik', 'sketsa',
  'kapur', 'blueprint', 'retro', 'dither', 'kolab', 'monofilm', 'uiweb', 'neongame',
  'pixelbook', 'produk', 'heboh', 'cahaya', 'aurora', 'rasi', 'belah',
]);

const MODEL_BERAT = new Set([
  'relief', 'carakerja', 'diorama', 'cerita', 'isometrik', 'kolase', 'papercut', 'edukasi', 'ruang',
]);

const RENDER_BERAT = new Set(['kuas', 'siluet']);

const RENDER_SEDANG = new Set([
  'cerita', 'monofilm', 'tenang', 'scribble3d', 'popart', 'futuristik', 'papercut',
  'retro', 'isometrik', 'carakerja', 'diorama', 'aurora',
]);

function getModelTier(id: string): InfoTier {
  if (MODEL_RINGAN.has(id)) return 'ringan';
  if (MODEL_BERAT.has(id)) return 'berat';
  return 'sedang';
}

function getRenderTier(id: string): InfoTier {
  if (RENDER_BERAT.has(id)) return 'berat';
  if (RENDER_SEDANG.has(id) || id.startsWith('custom:') || id.startsWith('shared:')) return 'sedang';
  return 'ringan';
}

const MODEL_TIP_COPY: Record<InfoTier, { title: string; detail: string }> = {
  ringan: {
    title: 'Semua model bisa',
    detail: 'Gaya sederhana: Sonnet, bahkan Haiku, sudah menghasilkan gambar yang rapi.',
  },
  sedang: {
    title: 'Sonnet (effort tinggi) atau Opus',
    detail: 'Detailnya cukup banyak. Haiku sering melewatkan arahan gayanya.',
  },
  berat: {
    title: 'Opus disarankan',
    detail: 'Objeknya dirakit dari banyak bagian. Model yang lebih ringan sering membuat bentuknya berantakan.',
  },
};

const RENDER_TIP_COPY: Record<InfoTier, { title: string; detail: string }> = {
  ringan: {
    title: 'Render ringan',
    detail: 'Lancar di HP maupun laptop.',
  },
  sedang: {
    title: 'Render sedang',
    detail: 'Lancar di laptop. Di HP lama, preview bisa sedikit patah-patah dan export lebih lama.',
  },
  berat: {
    title: 'Render berat',
    detail: 'Paling berat digambar. Di HP, preview bisa tersendat dan export jauh lebih lama; laptop disarankan.',
  },
};

const TIER_CARD_CLASS: Record<InfoTier, string> = {
  ringan: 'sg-tip-ringan',
  sedang: 'sg-tip-sedang',
  berat: 'sg-tip-berat',
};

function renderStyleThumbnail(style: StyleCard): string {
  const cached = THUMB_CACHE.get(style.id);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const base = makeDemoProject(style, 'style');
  const scenes = buildStyleDemoScenes(style);
  const project = { ...base, scenes };
  const sampleIdx = style.id === 'kios' && scenes.length > 2 ? 2 : 0;
  const offsetBefore = scenes
    .slice(0, sampleIdx)
    .reduce((acc, sc) => acc + Math.max(1, sc.duration ?? 4), 0);
  const sampleDur = Math.max(1.5, scenes[sampleIdx]?.duration ?? 4);
  const thumbTime = offsetBefore + Math.min(sampleDur - 0.15, 2.2);
  ctx.save();
  ctx.setTransform(240 / 720, 0, 0, 240 / 720, 0, -32);
  renderFrame({
    ctx,
    project,
    style,
    timeSec: thumbTime,
    showTrialWatermark: false,
  });
  ctx.restore();
  const url = canvas.toDataURL('image/webp', 0.85);
  THUMB_CACHE.set(style.id, url);
  return url;
}

export function StyleThumb({
  style,
  className = '',
  aspectRatio = '4 / 5',
  eager = false,
}: {
  style: StyleCard;
  className?: string;
  aspectRatio?: string;
  eager?: boolean;
}) {
  const resolveInitialSrc = (st: StyleCard) =>
    VIDEO_STYLES.has(st.id)
      ? referenceMedia(st.id, true)
      : THUMB_CACHE.get(st.id) || (eager ? renderStyleThumbnail(st) : '');

  const [src, setSrc] = useState<string>(() => resolveInitialSrc(style));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSrc(resolveInitialSrc(style));
  }, [style.id, eager]);

  useEffect(() => {
    if (src) return;
    if (eager) {
      setSrc(renderStyleThumbnail(style));
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSrc(renderStyleThumbnail(style));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          requestAnimationFrame(() => setSrc(renderStyleThumbnail(style)));
        }
      },
      { rootMargin: '160px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [style, src, eager]);

  const bg = style.background?.paper || { top: '#1e1b2e', bottom: '#111019' };
  return (
    <div
      ref={ref}
      className={`relative w-full overflow-hidden rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] ${className}`.trim()}
      style={{
        aspectRatio,
        background: `linear-gradient(180deg, ${bg.top}, ${bg.bottom})`,
      }}
    >
      {src && (
        <img
          src={src}
          referrerPolicy="no-referrer"
          onError={() => { if (src.startsWith('https:')) setSrc(renderStyleThumbnail(style)); }}
          alt={`Preview ${style.label}`}
          className="w-full h-full object-cover block"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      )}
    </div>
  );
}

export function StylePickerModal({
  open,
  styles,
  activeStyleId,
  onSelect,
  onClose,
}: StylePickerModalProps) {
  const [previewId, setPreviewId] = useState(activeStyleId);
  const [category, setCategory] = useState('Semua');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(18);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useModalScrollLock(open);
  const [playing, setPlaying] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [showEngine, setShowEngine] = useState(false);
  const [localVideo, setLocalVideo] = useState('');
  const [videoFailed, setVideoFailed] = useState('');
  const useVideo = !showEngine && VIDEO_STYLES.has(previewId) && videoFailed !== previewId;
  const reference = useVideo && localVideo !== previewId;
  const playhead = useRef(0);
  const [seekVersion, setSeekVersion] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      playhead.current = 0;
      setShowEngine(false);
      setLocalVideo('');
      setVideoFailed('');
      setPreviewId(activeStyleId);
      setPlaying(true);
      setActiveSceneIdx(0);
      unlockSfx();
      void preloadSfxBuffers(['step', 'paper', 'drop', 'coin', 'type', 'heart', 'tock'], 'sinematik', 'default');
    } else {
      stopAllSfx();
    }
  }, [open, activeStyleId]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const st of styles) {
      const cat = st.category || 'Lainnya';
      map.set(cat, (map.get(cat) ?? 0) + 1);
    }
    return map;
  }, [styles]);

  const categories = useMemo(
    () => ['Semua', ...Array.from(categoryCounts.keys())],
    [categoryCounts],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return styles.filter((s) => {
      if (category !== 'Semua' && (s.category || 'Lainnya') !== category) return false;
      if (!q) return true;
      return (
        s.label.toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q) ||
        (s.hint || s.direction || '').toLowerCase().includes(q)
      );
    });
  }, [styles, category, query]);

  const previewStyle = useMemo(
    () => styles.find((s) => s.id === previewId) || styles[0],
    [styles, previewId],
  );

  const demoProject = useMemo(() => {
    if (!previewStyle) return null;
    const base = makeDemoProject(previewStyle, 'style');
    return {
      ...base,
      scenes: buildStyleDemoScenes(previewStyle),
    };
  }, [previewStyle]);

  useEffect(() => {
    if (!open || !previewStyle || !demoProject) return;
    const total = Math.max(2, getTotalDuration(demoProject));
    const shots = sfxOn && !useVideo ? buildSfxTimeline(demoProject, previewStyle) : [];
    let t = useVideo ? playhead.current : playhead.current % total;
    let last = performance.now();
    let raf = 0;

    const draw = (timeSec: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      if (canvas.width !== 288) canvas.width = 288;
      if (canvas.height !== 512) canvas.height = 512;
      ctx.setTransform(288 / 720, 0, 0, 512 / 1280, 0, 0);
      renderFrame({
        ctx,
        project: demoProject,
        style: previewStyle,
        timeSec,
        showTrialWatermark: false,
      });
    };

    const video = videoRef.current;
    if (video) {
      video.muted = !sfxOn;
      if (Math.abs(video.currentTime - t) > 0.08) video.currentTime = t;
      if (playing) void video.play().catch(err => {
        if (videoRef.current !== video || err.name === 'AbortError') return;
        if (err.name === 'NotAllowedError') setPlaying(false);
        else if (reference) setLocalVideo(previewStyle.id);
        else setVideoFailed(previewStyle.id);
      });
      else video.pause();
    } else draw(t);
    if (!playing) return;

    const flavor = flavorForStyle(previewStyle.id);
    if (shots.length) {
      void preloadSfxBuffers(shots.map((s) => s.name), 'sinematik', flavor);
    }
    const stopPlayback = startSfxPlayback(shots, () => t, {
      kind: 'sinematik',
      volume: 0.6,
      flavor,
      manualLoop: true,
    });
    const loop = (now: number) => {
      const dt = Math.max(0, (now - last) / 1000);
      last = now;
      const prev = t;
      const duration = video?.duration && Number.isFinite(video.duration) ? video.duration : total;
      if (video) {
        t = video.currentTime;
      } else {
        const next = prev + dt;
        if (next >= total) {
          t = next % total;
          stopPlayback.restart(0);
        } else {
          t = next;
        }
      }
      if (progressRef.current) progressRef.current.style.transform = 'scaleX(' + t / duration + ')';
      playhead.current = t;
      if (!video) draw(t);
      let acc = 0;
      let idx = 0;
      for (let i = 0; i < demoProject.scenes.length; i++) {
        const d = Math.max(1, demoProject.scenes[i].duration || 4);
        if (t < acc + d || i === demoProject.scenes.length - 1) {
          idx = i;
          break;
        }
        acc += d;
      }
      setActiveSceneIdx((cur) => (cur === idx ? cur : idx));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      video?.pause();
      cancelAnimationFrame(raf);
      stopPlayback();
      stopAllSfx();
    };
  }, [open, previewStyle, demoProject, playing, sfxOn, seekVersion, useVideo, reference]);

  const visibleStyles = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount],
  );

  useEffect(() => {
    setVisibleCount(18);
  }, [category, query, open]);

  useEffect(() => {
    if (!open || visibleCount >= filtered.length) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisibleCount(filtered.length);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((prev) => Math.min(filtered.length, prev + 18));
        }
      },
      { rootMargin: '220px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [open, visibleCount, filtered.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !previewStyle) return null;

  const modelTier = getModelTier(previewStyle.id);
  const renderTier = getRenderTier(previewStyle.id);
  const modelTip = MODEL_TIP_COPY[modelTier];
  const renderTip = RENDER_TIP_COPY[renderTier];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pilih gaya video"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[80] grid place-items-center p-2 sm:p-4 font-sans bg-black/65 backdrop-blur-md"
    >
      <div className="style-picker-dialog w-[min(1160px,100%)] h-[min(920px,100dvh-24px)] flex flex-col rounded-[22px] border border-solid border-[var(--glass-border)] bg-[var(--website-surface)] text-[var(--website-ink)] shadow-2xl overflow-hidden">
        {/* Top Modal Header — clean without borders */}
        <header className="flex items-center gap-2.5 px-5 sm:px-6 pt-4 pb-2.5 bg-[var(--website-surface)] shrink-0">
          <strong className="text-[15px] sm:text-base font-bold tracking-tight whitespace-nowrap text-[var(--website-ink)]">
            Pilih gaya video
          </strong>
          <span className="text-xs text-[var(--website-muted)] truncate">
            {styles.length} gaya · klik untuk melihat demonya
          </span>
          <span className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            title="Tutup"
            aria-label="Tutup"
            className="modal-close-btn"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        {/* Body: Left 9:16 Stage + Right Unified Info/Cats/Grid */}
        <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[auto_minmax(0,1fr)] overflow-hidden">
          {/* Left (Desktop) / Top 2-Col Preview + Info (Mobile & Tablet) — seamless transparent bg */}
          <div className="shrink-0 lg:shrink bg-transparent p-3 sm:p-4 lg:p-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3.5 sm:gap-5 lg:flex lg:items-center lg:justify-center min-h-0">
            <div
              onClick={() => {
                unlockSfx();
                setPlaying((p) => !p);
              }}
              title={playing ? 'Klik untuk jeda' : 'Klik untuk putar'}
              className="relative h-[clamp(165px,24dvh,230px)] sm:h-[clamp(210px,30dvh,300px)] lg:h-full lg:max-h-[710px] rounded-2xl overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.28)] border border-solid border-[var(--glass-border)] bg-[#111] cursor-pointer select-none shrink-0"
              style={{ aspectRatio: '9 / 16' }}
            >
              {/* Floating SFX Control directly on Preview (click preview to pause/play) */}
              <div
                className="absolute top-2.5 right-2.5 z-10 flex items-center rounded-full bg-black/55 backdrop-blur-sm p-1 border border-solid border-white/15"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => {
                    unlockSfx();
                    setSfxOn((v) => !v);
                  }}
                  title={sfxOn ? 'Matikan efek suara' : 'Nyalakan efek suara'}
                  aria-label={sfxOn ? 'Matikan efek suara' : 'Nyalakan efek suara'}
                  className={`w-7 h-7 rounded-full border-0 grid place-items-center cursor-pointer transition-colors ${
                    sfxOn
                      ? 'bg-[var(--website-primary)] text-white'
                      : 'bg-white/10 hover:bg-white/25 text-white/80'
                  }`}
                >
                  {sfxOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
                </button>
              </div>
              {useVideo ? <>
                <video key={previewId + String(reference)} ref={videoRef} data-preview={previewId}
                  src={reference ? referenceMedia(previewId) : '/style-videos/' + previewId + '.mp4?v=4'}
                  poster={reference ? referenceMedia(previewId, true) : undefined}
                  muted={!sfxOn} loop playsInline preload="auto"
                  onError={() => reference ? setLocalVideo(previewId) : setVideoFailed(previewId)}
                  className="w-full h-full block object-contain" />
                <div className="absolute inset-x-3 bottom-3 h-1 bg-white/25 rounded-full overflow-hidden">
                  <div ref={progressRef} className="h-full bg-white origin-left scale-x-0" />
                </div>
              </> : <canvas
                ref={canvasRef} data-preview={previewStyle.id}
                className="w-full h-full block object-contain"
              />}

              {!playing && (
                <div className="absolute inset-0 bg-black/30 grid place-items-center text-white">
                  <span className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-sm border border-solid border-white/20 grid place-items-center">
                    <Play size={22} className="ml-0.5" />
                  </span>
                </div>
              )}

              {!useVideo && demoProject && demoProject.scenes.length > 1 && (
                <div
                  className="absolute bottom-3 left-0 right-0 flex justify-center items-center gap-1.5 px-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  {demoProject.scenes.map((sc, idx) => (
                    <button
                      key={sc.id}
                      type="button"
                      aria-label={`Adegan ${idx + 1}`}
                      onClick={() => {
                        unlockSfx();
                        const startAt = demoProject.scenes
                          .slice(0, idx)
                          .reduce((a, b) => a + Math.max(1, b.duration || 4), 0);
                        playhead.current = startAt;
                        setSeekVersion(v => v + 1);
                        setActiveSceneIdx(idx);
                      }}
                      className={`h-1.5 rounded-full border-0 p-0 cursor-pointer transition-all ${
                        idx === activeSceneIdx
                          ? 'w-4 bg-white shadow-sm'
                          : 'w-1.5 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Compact Info Panel beside Phone on Mobile & Tablet (< lg) */}
            <div className="lg:hidden flex flex-col items-start gap-1.5 sm:gap-2 min-w-0">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[var(--gerak-soft)] text-[var(--website-primary)] border border-solid border-[var(--website-primary)]/25">
                {previewStyle.category || 'Gaya Video'}
              </span>

              <h3 className="m-0 text-base sm:text-xl font-extrabold tracking-tight leading-tight text-[var(--website-ink)]">
                {previewStyle.label}
              </h3>

              {(previewStyle.hint || previewStyle.direction) && (
                <p className="m-0 text-xs sm:text-[13px] leading-relaxed text-[var(--website-muted)] line-clamp-3">
                  {previewStyle.hint || previewStyle.direction}
                </p>
              )}

              <div className="flex items-center gap-1.5 pt-0.5">
                {(previewStyle.colors || []).slice(0, 5).map((c, idx) => (
                  <span
                    key={idx}
                    title={c}
                    className="w-4 h-4 rounded-full border-2 border-solid border-[var(--website-surface)] shadow-[0_0_0_1px_var(--glass-border)]"
                    style={{ background: c }}
                  />
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 w-full pt-0.5">
                <div
                  className={`hidden sm:flex sg-tip ${modelTier} items-center gap-2.5 px-2.5 py-2 rounded-xl border border-solid ${TIER_CARD_CLASS[modelTier]}`}
                >
                  <Cpu size={20} className="shrink-0" />
                  <div className="grid gap-0.5 leading-snug min-w-0">
                    <b className="text-[11.5px] font-bold truncate">{modelTip.title}</b>
                    <small className="text-[11px] leading-snug opacity-85 line-clamp-2">{modelTip.detail}</small>
                  </div>
                </div>

                <div
                  className={`sg-tip ${renderTier} flex items-center gap-2 sm:gap-2.5 px-2.5 py-1.5 sm:py-2 rounded-xl border border-solid ${TIER_CARD_CLASS[renderTier]}`}
                >
                  <Gauge size={18} className="shrink-0 sm:w-5 sm:h-5" />
                  <div className="grid gap-0.5 leading-snug min-w-0">
                    <b className="text-[11px] sm:text-[11.5px] font-bold truncate">{renderTip.title}</b>
                    <small className="text-[10.5px] sm:text-[11px] leading-snug opacity-85 line-clamp-2">{renderTip.detail}</small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Single Seamless Surface — Desktop Info Header + Sticky Filter Chips + Thumbnail Grid */}
          <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-y-auto overscroll-contain bg-[var(--website-surface)]">
            {/* Style Metadata Header (.sg-info) — Desktop only */}
            <div className="hidden lg:flex px-5 sm:px-6 pt-4 pb-3 flex-col items-start gap-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider bg-[var(--gerak-soft)] text-[var(--website-primary)] border border-solid border-[var(--website-primary)]/25">
                  {previewStyle.category || 'Gaya Video'}
                </span>
              </div>

              <h3 className="m-0 text-xl sm:text-2xl font-extrabold tracking-tight leading-tight text-[var(--website-ink)]">
                {previewStyle.label}
              </h3>

              {(previewStyle.hint || previewStyle.direction) && (
                <p className="m-0 text-[13px] leading-relaxed text-[var(--website-muted)] max-w-[560px] line-clamp-3">
                  {previewStyle.hint || previewStyle.direction}
                </p>
              )}

              <div className="flex items-center gap-2 pt-0.5">
                {(previewStyle.colors || []).slice(0, 5).map((c, idx) => (
                  <span
                    key={idx}
                    title={c}
                    className="w-5 h-5 rounded-full border-2 border-solid border-[var(--website-surface)] shadow-[0_0_0_1px_var(--glass-border)]"
                    style={{ background: c }}
                  />
                ))}
              </div>

              {/* Informative Style Info Cards (.sg-tip) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-1">
                <div
                  className={`sg-tip ${modelTier} flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-solid ${TIER_CARD_CLASS[modelTier]}`}
                >
                  <Cpu size={20} className="shrink-0" />
                  <div className="grid gap-0.5 leading-snug">
                    <b className="text-xs font-bold">{modelTip.title}</b>
                    <small className="text-[11.5px] leading-relaxed opacity-85">{modelTip.detail}</small>
                  </div>
                </div>

                <div
                  className={`sg-tip ${renderTier} flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-solid ${TIER_CARD_CLASS[renderTier]}`}
                >
                  <Gauge size={20} className="shrink-0" />
                  <div className="grid gap-0.5 leading-snug">
                    <b className="text-xs font-bold">{renderTip.title}</b>
                    <small className="text-[11.5px] leading-relaxed opacity-85">{renderTip.detail}</small>
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Filter Categories + Search (.sg-cats) — single horizontal row on mobile, wrap on desktop */}
            <div className="sticky top-0 z-10 px-4 sm:px-6 py-2.5 bg-[var(--website-surface)] flex flex-col gap-2.5">
              <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto lg:flex-wrap lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {categories.map((cat) => {
                  const active = category === cat;
                  const count = cat === 'Semua' ? styles.length : (categoryCounts.get(cat) ?? 0);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer border border-solid transition-colors ${
                        active
                          ? 'bg-[var(--website-ink)] text-[var(--website-surface)] border-[var(--website-ink)]'
                          : 'bg-[var(--website-elevated)] text-[var(--website-muted)] border-[var(--glass-border)] hover:border-[var(--website-primary)] hover:text-[var(--website-ink)]'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className={`text-[10.5px] ${active ? 'opacity-70' : 'opacity-65'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <label className="relative flex items-center">
                <Search size={14} className="absolute left-3 text-[var(--website-muted)] pointer-events-none" />
                <input
                  type="search"
                  aria-label="Cari gaya animasi"
                  placeholder="Cari gaya animasi (mis. Cerita, Scribble, Paper, Neon, Gurun)…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full min-h-9 pl-8 pr-3 rounded-lg border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] text-[var(--website-ink)] placeholder:text-[var(--website-muted)] text-xs outline-none focus:border-[var(--website-primary)]"
                />
              </label>
            </div>

            {/* Grid of Style Cards (.sg-grid) with progressive lazy loading */}
            <div
              ref={gridRef}
              className="grid grid-cols-3 sm:grid-cols-5 xl:grid-cols-6 gap-2.5 px-4 sm:px-6 pt-2 pb-6 content-start"
            >
              {visibleStyles.map((st) => {
                const selected = st.id === previewStyle.id;
                const isCurrent = st.id === activeStyleId;
                return (
                  <button
                    key={st.id} data-id={st.id} aria-pressed={selected}
                    type="button"
                    onClick={() => {
                      unlockSfx();
                      setActiveSceneIdx(0);
                      playhead.current = 0;
                      setPlaying(true);
                      setSeekVersion(v => v + 1);
                      setShowEngine(false);
                      setVideoFailed('');
                      setLocalVideo('');
                      setPreviewId(st.id);
                      onSelect(st.id);
                    }}
                    className="group relative flex flex-col gap-1.5 text-left cursor-pointer bg-transparent border-0 p-0 text-[var(--website-ink)]"
                  >
                    <div
                      className={`relative w-full rounded-xl transition-all ${
                        selected
                          ? 'ring-2 ring-[var(--website-primary)] ring-offset-2 ring-offset-[var(--website-surface)]'
                          : 'group-hover:-translate-y-0.5 group-hover:shadow-lg'
                      }`}
                    >
                      <StyleThumb style={st} />
                      {isCurrent && (
                        <span
                          title="Sedang dipakai"
                          className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white grid place-items-center shadow-md"
                        >
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <b
                      className={`text-[11px] font-bold leading-snug truncate px-0.5 ${
                        selected ? 'text-[var(--website-primary)]' : 'text-[var(--website-ink)]/80 group-hover:text-[var(--website-ink)]'
                      }`}
                    >
                      {st.label}
                    </b>
                  </button>
                );
              })}
              {visibleCount < filtered.length && (
                <div ref={sentinelRef} className="col-span-full h-6" aria-hidden="true" />
              )}
              {filtered.length === 0 && (
                <p className="col-span-full text-center text-xs text-[var(--website-muted)] py-6 m-0">
                  Tidak ada gaya yang cocok dengan pencarian &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
