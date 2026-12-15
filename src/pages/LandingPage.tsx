import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

import { LandingNavbar } from '@/components/LandingNavbar';
import { LiveDemoCanvas } from '@/components/LiveDemoCanvas';
import { Slider } from '@/components/ui/slider';
import { GENERATED_STYLE_PREVIEWS } from '@/data/generatedStylePreviews';
import { makeDemoProject } from '@/engine/demoScenes';
import { getTotalDuration } from '@/engine/renderer';
import { buildStyleDemoScenes } from '@/engine/styleDemoCatalog';
import { useGsapReveal } from '@/hooks/useGsapReveal';
import { useLandingMotion } from '@/hooks/useLandingMotion';
import { fetchPublicOffer } from '@/lib/api';
import { BUILTIN_STYLES } from '@/lib/stylesCatalog';
import type { PriceOffer, ProjectData, StyleCard } from '@/types/gerakin';

interface LandingPageProps {
  onGoLogin: (trial?: boolean) => void;
  onGoLegal: (page: 'privacy' | 'terms') => void;
}

const HERO_STYLE_IDS = [
  'aurora',
  'belah',
  'cahaya',
  'kios',
  'situs',
] as const;

const CURATED_STYLE_IDS = [
  'andai',
  'diorama',
  'ruang',
  'pixelbook',
  'produk',
  'edukasi',
] as const;

const MARQUEE_ITEMS = [
  'Claude',
  'ChatGPT',
  'Gemini',
  'DeepSeek',
  'Grok',
  'TikTok',
  'Instagram Reels',
  'YouTube Shorts',
  'Export MP4 4K',
  'Tanpa Install',
];

const HOW_STEPS = [
  {
    id: 'script',
    num: '01',
    title: 'Ide & Naskah',
    subtitle: 'Langkah pertama',
    summary: 'Mulai dari satu topik singkat atau tempel naskahmu. Gerakin memecahnya menjadi urutan adegan yang rapi dan enak diikuti.',
    styleId: 'aurora',
    badge: '4 adegan · 12 dtk',
    points: [
      {
        title: 'Tulis topik atau ide singkat',
        desc: 'Cukup ketik satu kalimat ide — cocok untuk edukasi, cerita, maupun promo UMKM.',
      },
      {
        title: 'AI susun narasi & pemecahan adegan',
        desc: 'Setiap kalimat otomatis dibagi per adegan lengkap dengan durasi dan kata penekanan.',
      },
      {
        title: 'Bebas sunting kapan saja',
        desc: 'Ubah narasi, kamera, atau latar adegan langsung dari editor tanpa repot.',
      },
    ],
  },
  {
    id: 'style',
    num: '02',
    title: 'Suara & Gaya',
    subtitle: 'Langkah kedua',
    summary: 'Pilih puluhan gaya animasi 2D/3D, sinkronkan suara narator, subtitle otomatis, dan efek suara sinematik.',
    styleId: 'situs',
    badge: '65+ gaya · SFX otomatis',
    points: [
      {
        title: 'Pilih gaya visual instan',
        desc: 'Ganti gaya dari editorial, 3D, papan tulis, hingga kinetik hanya dengan satu klik.',
      },
      {
        title: 'Subtitle & kata kunci otomatis',
        desc: 'Teks mengikuti ritme suara secara presisi dengan gaya caption yang mudah dibaca.',
      },
      {
        title: 'Transisi & efek suara selaras',
        desc: 'Setiap perpindahan adegan dilengkapi efek suara yang pas dengan suasana video.',
      },
    ],
  },
  {
    id: 'export',
    num: '03',
    title: 'Pratinjau & Ekspor',
    subtitle: 'Langkah ketiga',
    summary: 'Tinjau hasil video secara langsung di browser, atur watermark atau thumbnail, lalu ekspor MP4 siap unggah.',
    styleId: 'belah',
    badge: '720p · 1080p · 4K MP4',
    points: [
      {
        title: 'Pratinjau real-time di browser',
        desc: 'Putar, jeda, dan periksa setiap detail adegan sebelum diunduh.',
      },
      {
        title: 'Thumbnail & watermark kustom',
        desc: 'Tambahkan logo brand dan cover hook agar video langsung menonjol di feed.',
      },
      {
        title: 'Ekspor MP4 cepat tanpa install',
        desc: 'Render langsung di perangkatmu dalam format 9:16 untuk TikTok, Reels, dan Shorts.',
      },
    ],
  },
] as const;

function formatRp(n: number) {
  return `Rp${n.toLocaleString('id-ID')}`;
}

function buildDemoItem(style: StyleCard): { style: StyleCard; project: ProjectData } {
  const base = makeDemoProject(style, 'style');
  const scenes = buildStyleDemoScenes(style);
  return { style, project: { ...base, scenes } };
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGoLogin, onGoLegal }) => {
  const scopeRef = useLandingMotion();

  const [heroStyleIdx, setHeroStyleIdx] = useState(0);
  const [heroPlaying, setHeroPlaying] = useState(true);
  const [heroTime, setHeroTime] = useState(0.9);
  const [heroScrubTime, setHeroScrubTime] = useState<number | undefined>(undefined);

  const [howIdx, setHowIdx] = useState(0);
  const howPanelRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(howPanelRef, { deps: [howIdx], y: 10, duration: 0.28 });

  const [previewModalIdx, setPreviewModalIdx] = useState<number | null>(null);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const modalCardRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(modalCardRef, { deps: [previewModalIdx], y: 12, duration: 0.22 });

  const toggleAudio = (id: string) => {
    setActiveAudioId((prev) => (prev === id ? null : id));
  };

  const [offer, setOffer] = useState<PriceOffer | null>(null);
  const [countdownText, setCountdownText] = useState('');

  const styleMap = useMemo(() => new Map(BUILTIN_STYLES.map((st) => [st.id, st])), []);

  const heroDemos = useMemo(() => {
    const list: Array<{ style: StyleCard; project: ProjectData }> = [];
    for (const id of HERO_STYLE_IDS) {
      if (!(id in GENERATED_STYLE_PREVIEWS)) continue;
      const st = styleMap.get(id);
      if (st) list.push(buildDemoItem(st));
    }
    return list;
  }, [styleMap]);

  const curatedDemos = useMemo(() => {
    const list: Array<{ style: StyleCard; project: ProjectData }> = [];
    for (const id of CURATED_STYLE_IDS) {
      if (!(id in GENERATED_STYLE_PREVIEWS)) continue;
      const st = styleMap.get(id);
      if (st) list.push(buildDemoItem(st));
    }
    return list;
  }, [styleMap]);

  const howDemos = useMemo(
    () =>
      HOW_STEPS.map((step) => {
        const st = styleMap.get(step.styleId) ?? BUILTIN_STYLES[0];
        return buildDemoItem(st);
      }),
    [styleMap],
  );

  const activeHero = heroDemos[heroStyleIdx] ?? heroDemos[0];
  const heroTotalDur = useMemo(
    () => (activeHero ? Math.max(2, getTotalDuration(activeHero.project)) : 12),
    [activeHero],
  );

  const activeHowStep = HOW_STEPS[howIdx] ?? HOW_STEPS[0];
  const activeHowDemo = howDemos[howIdx] ?? howDemos[0];
  const activeModalDemo = previewModalIdx !== null ? curatedDemos[previewModalIdx] ?? null : null;

  useEffect(() => {
    fetchPublicOffer()
      .then((res) => setOffer(res.offer))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!offer?.show_price) return;
    const key = `gerakin-promo-end-${offer.code}`;
    let endMs = Number(localStorage.getItem(key) || 0);
    if (!endMs) {
      endMs =
        offer.promo_mode === 'date' && offer.promo_ends_at
          ? new Date(offer.promo_ends_at).getTime()
          : Date.now() + (offer.promo_hours || 24) * 3600 * 1000;
      localStorage.setItem(key, String(endMs));
    }
    const update = () => {
      const diff = Math.max(0, endMs - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdownText(`Berakhir dalam ${d}h ${h}j ${m}m ${s}d`);
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [offer]);

  useEffect(() => {
    if (previewModalIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewModalIdx(null);
      else if (e.key === 'ArrowRight') {
        setPreviewModalIdx((idx) => (idx === null ? null : (idx + 1) % curatedDemos.length));
      } else if (e.key === 'ArrowLeft') {
        setPreviewModalIdx((idx) =>
          idx === null ? null : (idx - 1 + curatedDemos.length) % curatedDemos.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewModalIdx, curatedDemos.length]);

  const handleSelectHeroStyle = (idx: number) => {
    setHeroStyleIdx(idx);
    setHeroScrubTime(0.9);
    setHeroTime(0.9);
    setHeroPlaying(true);
    window.requestAnimationFrame(() => setHeroScrubTime(undefined));
  };

  return (
    <div ref={scopeRef} className="ml-shell">
      <LandingNavbar onGoLogin={onGoLogin} showPriceLabel={Boolean(offer?.show_price)} />

      <main className="ml-main">
        {/* 1. HERO */}
        <section id="home" className="ml-hero" data-reveal-section>
          <div className="ml-hero-copy hero-copy">
            <span className="ml-eyebrow">
              <Sparkles size={12} />
              Studio video vertikal di browser
            </span>
            <h1 className="font-display">
              Setiap adegan <span>jadi video.</span>
            </h1>
            <p>
              Tulis topik atau naskah singkat, pilih gaya animasi favoritmu, lalu ekspor video vertikal 9:16 lengkap dengan subtitle dan efek suara tanpa timeline rumit.
            </p>
            <div className="ml-hero-actions hero-actions">
              <button type="button" className="ml-btn-primary" onClick={() => onGoLogin(true)}>
                Mulai gratis
              </button>
              <button
                type="button"
                className="ml-btn-ghost"
                onClick={() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Lihat cara kerja
              </button>
            </div>
          </div>

          {/* Primary Interactive Stage */}
          {activeHero && (
            <div className="ml-stage-wrap product-preview-frame">
              <div className="ml-stage-bar">
                <div className="ml-style-pills" role="tablist" aria-label="Pilih gaya unggulan">
                  {heroDemos.map(({ style }, idx) => (
                    <button
                      key={style.id}
                      type="button"
                      role="tab"
                      aria-selected={heroStyleIdx === idx}
                      className={`ml-style-pill ${heroStyleIdx === idx ? 'active' : ''}`}
                      onClick={() => handleSelectHeroStyle(idx)}
                    >
                      <i style={{ backgroundColor: style.colors[0] || '#ff6a13' }} aria-hidden="true" />
                      <span>{style.label}</span>
                    </button>
                  ))}
                </div>
                <span className="ml-stage-badge font-mono">
                  {activeHero.style.look.toUpperCase()} · {activeHero.project.scenes.length} scene
                </span>
              </div>

              <div className="ml-stage-viewport">
                <div className="ml-stage-phone">
                  <LiveDemoCanvas
                    key={activeHero.style.id}
                    project={activeHero.project}
                    style={activeHero.style}
                    playing={heroPlaying}
                    soundOn={activeAudioId === 'hero'}
                    timeSec={heroScrubTime}
                    onTimeUpdate={(t) => setHeroTime(t)}
                    fps={24}
                    renderScale={1}
                  />
                  <button
                    type="button"
                    className={`ml-mute-btn ${activeAudioId === 'hero' ? 'is-unmuted' : ''}`}
                    aria-label={activeAudioId === 'hero' ? 'Matikan suara pratinjau' : 'Nyalakan suara pratinjau'}
                    title={activeAudioId === 'hero' ? 'Matikan suara' : 'Nyalakan suara SFX'}
                    onClick={() => toggleAudio('hero')}
                  >
                    {activeAudioId === 'hero' ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  </button>
                </div>

                <div className="ml-stage-aside">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-gerak">
                      {activeHero.style.look === '3d' ? '3D' : '2D'}
                    </span>
                    <span className="badge">{activeHero.style.category}</span>
                    <span className="badge font-mono">9:16 HD</span>
                  </div>
                  <h3 className="font-display">{activeHero.style.label}</h3>
                  <p>
                    {activeHero.style.hint ||
                      'Animasi vertikal siap pakai dengan transisi dinamis, subtitle otomatis, dan efek suara yang langsung sinkron.'}
                  </p>
                  <div className="ml-stage-highlights">
                    <div className="ml-stage-highlight-row">
                      <Check size={15} aria-hidden="true" />
                      <span>Subtitle &amp; timing kata tersinkron otomatis</span>
                    </div>
                    <div className="ml-stage-highlight-row">
                      <Check size={15} aria-hidden="true" />
                      <span>Efek suara &amp; transisi sesuai karakter gaya</span>
                    </div>
                    <div className="ml-stage-highlight-row">
                      <Check size={15} aria-hidden="true" />
                      <span>Render &amp; export MP4 langsung di browser</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="ml-stage-controls">
                <button
                  type="button"
                  className="ml-play-btn"
                  aria-label={heroPlaying ? 'Jeda pratinjau' : 'Putar pratinjau'}
                  onClick={() => setHeroPlaying((v) => !v)}
                >
                  {heroPlaying ? <Pause size={13} /> : <Play size={13} />}
                  <span>{heroPlaying ? 'Jeda' : 'Putar'}</span>
                </button>
                <Slider
                  min={0}
                  max={heroTotalDur}
                  step={0.05}
                  value={heroTime}
                  aria-label="Posisi pratinjau"
                  onValueChange={(nextT) => {
                    setHeroPlaying(false);
                    setHeroTime(nextT);
                    setHeroScrubTime(nextT);
                  }}
                  className="flex-1"
                />
                <span className="ml-stage-clock font-mono">
                  {heroTime.toFixed(1)}s / {heroTotalDur.toFixed(1)}s
                </span>
              </div>
            </div>
          )}

          {/* Thin 1-row marquee strip */}
          <div className="ml-marquee-wrap" aria-label="Bekerja dengan AI dan platform">
            <span className="ml-marquee-label">Bekerja dengan</span>
            <div className="ml-marquee-viewport">
              <div className="ml-marquee-track">
                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                  <span key={`${item}-${idx}`} className="ml-marquee-item">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. CARA KERJA (#how) */}
        <section id="how" className="ml-section" data-reveal-section>
          <div className="ml-section-head" data-reveal>
            <h2 className="font-display">Tulis. Susun. Ekspor.</h2>
            <p>Tiga langkah ringkas dari naskah mentah menjadi video vertikal siap unggah.</p>
          </div>

          <div className="ml-step-tabs" role="tablist" aria-label="Tahap pembuatan video" data-reveal>
            {HOW_STEPS.map((step, idx) => {
              const active = howIdx === idx;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`ml-step-tab ${active ? 'active' : ''}`}
                  onClick={() => setHowIdx(idx)}
                >
                  <span className="font-mono">{step.num}</span>
                  <strong>{step.title}</strong>
                </button>
              );
            })}
          </div>

          <div ref={howPanelRef} className="ml-how-panel" data-reveal>
            <div className="ml-how-preview">
              <div className="ml-how-phone">
                <LiveDemoCanvas
                  key={activeHowDemo.style.id}
                  project={activeHowDemo.project}
                  style={activeHowDemo.style}
                  soundOn={activeAudioId === `how-${activeHowStep.id}`}
                  fps={20}
                  renderScale={0.85}
                />
                <button
                  type="button"
                  className={`ml-mute-btn ${activeAudioId === `how-${activeHowStep.id}` ? 'is-unmuted' : ''}`}
                  aria-label={activeAudioId === `how-${activeHowStep.id}` ? 'Matikan suara pratinjau' : 'Nyalakan suara pratinjau'}
                  title={activeAudioId === `how-${activeHowStep.id}` ? 'Matikan suara' : 'Nyalakan suara SFX'}
                  onClick={() => toggleAudio(`how-${activeHowStep.id}`)}
                >
                  {activeAudioId === `how-${activeHowStep.id}` ? <Volume2 size={15} /> : <VolumeX size={15} />}
                </button>
              </div>
            </div>

            <div className="ml-how-detail">
              <div className="ml-how-meta">
                <span className="ml-how-file">{activeHowStep.subtitle}</span>
                <span className="ml-how-badge font-mono">{activeHowStep.badge}</span>
              </div>
              <p className="ml-how-desc">{activeHowStep.summary}</p>
              <div className="ml-how-points">
                {activeHowStep.points.map((pt, ptIdx) => (
                  <div key={pt.title} className="ml-how-point">
                    <span className="ml-how-point-num font-mono">{ptIdx + 1}</span>
                    <div>
                      <strong>{pt.title}</strong>
                      <span>{pt.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. KURASI HASIL / GAYA (#made) */}
        <section id="made" className="ml-section" data-reveal-section>
          <div className="ml-section-head" data-reveal>
            <h2 className="font-display">Dibuat di Gerakin.</h2>
            <p>Cuplikan langsung dari mesin render Gerakin. Klik kartu mana saja untuk memperbesar.</p>
          </div>

          <div className="ml-curated-grid" data-reveal>
            {curatedDemos.map(({ style, project }, idx) => (
              <article
                key={style.id}
                role="button"
                tabIndex={0}
                className="ml-curated-card"
                aria-label={`Lihat pratinjau ${style.label}`}
                onClick={() => setPreviewModalIdx(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPreviewModalIdx(idx);
                  }
                }}
              >
                <div className="ml-curated-stage">
                  <LiveDemoCanvas
                    project={project}
                    style={style}
                    soundOn={activeAudioId === `curated-${style.id}`}
                    fps={20}
                    renderScale={0.85}
                  />
                  <span className="ml-curated-dim font-mono">{style.look === '3d' ? '3D' : '2D'}</span>
                  <span className="ml-curated-expand" aria-hidden="true">
                    <Maximize2 size={13} />
                  </span>
                  <button
                    type="button"
                    className={`ml-mute-btn ${activeAudioId === `curated-${style.id}` ? 'is-unmuted' : ''}`}
                    aria-label={activeAudioId === `curated-${style.id}` ? `Matikan suara ${style.label}` : `Nyalakan suara ${style.label}`}
                    title={activeAudioId === `curated-${style.id}` ? 'Matikan suara' : 'Nyalakan suara SFX'}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAudio(`curated-${style.id}`);
                    }}
                  >
                    {activeAudioId === `curated-${style.id}` ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  </button>
                </div>
                <div className="ml-curated-foot">
                  <div>
                    <div className="ml-curated-name">{style.label}</div>
                    <div className="ml-curated-cat">
                      {style.category} · {style.pace === 'santai' ? 'Santai' : 'Energik'}
                    </div>
                  </div>
                  <div className="ml-curated-dots" aria-hidden="true">
                    {style.colors.slice(0, 3).map((c, i) => (
                      <span key={`${style.id}-${i}`} style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="ml-curated-more" data-reveal>
            <span>67 gaya animasi 2D &amp; 3D tersedia di dalam studio.</span>
            <button type="button" className="ml-inline-cta" onClick={() => onGoLogin(true)}>
              <span>Jelajahi di studio</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </section>

        {/* 4. BLOK PENUTUP / CTA (#start) */}
        <section id="start" className="ml-section ml-start-section" data-reveal-section>
          <div className="ml-start-card" data-reveal>
            <h2 className="font-display">Mulai dari satu ide.</h2>
            <p>
              Mulai dengan 2 credit gratis langsung di browser. Tanpa instalasi, tanpa kartu kredit.
            </p>

            {offer?.show_price && (
              <div id="promo" className="ml-promo-strip">
                <div className="ml-promo-copy">
                  <span className="ml-promo-tag">{offer.headline || 'Paket Bulanan'}</span>
                  {countdownText && <span className="ml-promo-timer font-mono">{countdownText}</span>}
                </div>
                <div className="ml-promo-price">
                  <strong className="font-display">{formatRp(offer.monthly_price)}</strong>
                </div>
              </div>
            )}

            <div className="ml-start-actions">
              <button type="button" className="ml-btn-primary" onClick={() => onGoLogin(true)}>
                {offer?.show_price ? 'Ambil promo' : 'Mulai gratis'}
              </button>
              <button type="button" className="ml-btn-ghost" onClick={() => onGoLogin(false)}>
                Sudah punya akun? Masuk
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 5. FOOTER MINIMAL */}
      <footer className="ml-footer">
        <div className="ml-footer-inner">
          <div className="ml-footer-brand">
            <strong>Gerakin</strong>
            <span>© {new Date().getFullYear()}</span>
          </div>
          <nav className="ml-footer-links" aria-label="Tautan footer">
            <button type="button" onClick={() => onGoLegal('privacy')}>
              Privasi
            </button>
            <button type="button" onClick={() => onGoLegal('terms')}>
              Syarat &amp; Ketentuan
            </button>
          </nav>
        </div>
      </footer>

      {/* MODAL PREVIEW KURASI */}
      {activeModalDemo && (
        <div
          className="modal-overlay landing-preview-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau gaya ${activeModalDemo.style.label}`}
          onClick={() => setPreviewModalIdx(null)}
        >
          <div
            ref={modalCardRef}
            className="glass-thick landing-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="landing-preview-close"
              aria-label="Tutup pratinjau"
              onClick={() => setPreviewModalIdx(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <div className="landing-preview-stage" style={{ position: 'relative' }}>
              <LiveDemoCanvas
                key={activeModalDemo.style.id}
                project={activeModalDemo.project}
                style={activeModalDemo.style}
                soundOn={activeAudioId === `modal-${activeModalDemo.style.id}`}
                fps={24}
                renderScale={1}
              />
              <button
                type="button"
                className={`ml-mute-btn ${activeAudioId === `modal-${activeModalDemo.style.id}` ? 'is-unmuted' : ''}`}
                aria-label={activeAudioId === `modal-${activeModalDemo.style.id}` ? 'Matikan suara pratinjau' : 'Nyalakan suara pratinjau'}
                onClick={() => toggleAudio(`modal-${activeModalDemo.style.id}`)}
              >
                {activeAudioId === `modal-${activeModalDemo.style.id}` ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>
            </div>
            <div className="landing-preview-info">
              <div className="landing-preview-tags">
                <span className="badge badge-gerak">
                  {activeModalDemo.style.look === '3d' ? '3D' : '2D'}
                </span>
                <span className="badge">{activeModalDemo.style.category}</span>
                <span className="badge">
                  {activeModalDemo.style.pace === 'santai' ? 'Santai' : 'Energik'}
                </span>
                <span className="badge font-mono">
                  {activeModalDemo.project.scenes.length} scene
                </span>
              </div>
              <h3 className="font-display" style={{ margin: 0, fontSize: 26, lineHeight: 1.15 }}>
                {activeModalDemo.style.label}
              </h3>
              {activeModalDemo.style.hint && (
                <p className="muted" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>
                  {activeModalDemo.style.hint}
                </p>
              )}
              <div className="landing-preview-palette">
                {activeModalDemo.style.colors.map((color, idx) => (
                  <span key={`${color}-${idx}`} style={{ backgroundColor: color }} title={color} />
                ))}
              </div>
              <div className="landing-preview-nav">
                <button
                  type="button"
                  className="btn-glass"
                  onClick={() =>
                    setPreviewModalIdx((idx) =>
                      idx === null ? null : (idx - 1 + curatedDemos.length) % curatedDemos.length,
                    )
                  }
                >
                  <ChevronLeft size={15} />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  className="btn-glass"
                  onClick={() =>
                    setPreviewModalIdx((idx) =>
                      idx === null ? null : (idx + 1) % curatedDemos.length,
                    )
                  }
                >
                  <span>Berikutnya</span>
                  <ChevronRight size={15} />
                </button>
              </div>
              <button type="button" className="ml-btn-primary" style={{ justifyContent: 'center' }} onClick={() => onGoLogin(true)}>
                <span>Pakai gaya ini di Studio</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
