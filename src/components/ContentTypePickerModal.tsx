import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Check, Flame, Lightbulb, ListChecks, Megaphone, Sparkles, X } from 'lucide-react';
import { makeDemoProject } from '@/engine/demoScenes';
import { getTotalDuration, renderFrame } from '@/engine/renderer';
import { useModalScrollLock } from '@/hooks/useModalScrollLock';
import { getStyleById } from '@/lib/stylesCatalog';
import type { SceneItem, StyleCard } from '@/types/gerakin';

export interface ContentTypeMeta {
  value: string;
  label: string;
  shortLabel: string;
  topic: string;
  desc: string;
  accent: string;
}

export const CONTENT_TYPE_CATALOG: ContentTypeMeta[] = [
  {
    value: 'auto',
    label: 'Otomatis',
    shortLabel: 'Otomatis',
    topic: 'ide campuran, boleh dikosongkan',
    desc: 'AI memilih format paling pas berdasarkan topik dan gaya videomu.',
    accent: '#E07A47',
  },
  {
    value: 'Motivasi',
    label: 'Motivasi',
    shortLabel: 'Motivasi',
    topic: 'contoh: disiplin, overthinking, mulai dari nol',
    desc: 'Hook kalimat kuat, ritme energi naik, dan penutup yang menggugah aksi.',
    accent: '#F97316',
  },
  {
    value: 'Cerita',
    label: 'Cerita / Kisah',
    shortLabel: 'Cerita',
    topic: 'contoh: anak penjual gorengan, kakek & cucu',
    desc: 'Framing sinematik dengan alur adegan berurutan dan narasi menyentuh.',
    accent: '#A855F7',
  },
  {
    value: 'Fakta',
    label: 'Fakta & Edukasi',
    shortLabel: 'Edukasi',
    topic: 'contoh: luar angkasa, tubuh manusia, sejarah Indonesia',
    desc: 'Poin bernomor 1-2-3 yang terstruktur dengan sorotan kata kunci & data.',
    accent: '#0EA5E9',
  },
  {
    value: 'Tips',
    label: 'Tips & Trik',
    shortLabel: 'Tips',
    topic: 'contoh: hemat gaji, tidur nyenyak, belajar cepat',
    desc: 'Langkah praktis siap pakai dengan checklist visual yang mudah diingat.',
    accent: '#10B981',
  },
  {
    value: 'Promo UMKM',
    label: 'Promo UMKM',
    shortLabel: 'Promo',
    topic: 'contoh: kopi susu literan, laundry kilat, skincare lokal',
    desc: 'Sorotan produk, badge diskon mencolok, harga promo, dan ajakan beli jelas.',
    accent: '#EF4444',
  },
];

export function getContentTypeMeta(value: string): ContentTypeMeta {
  return CONTENT_TYPE_CATALOG.find((c) => c.value === value) ?? CONTENT_TYPE_CATALOG[0];
}

export function ContentTypeIcon({ value, size = 16 }: { value: string; size?: number }) {
  if (value === 'Motivasi') return <Flame size={size} aria-hidden="true" />;
  if (value === 'Cerita') return <BookOpen size={size} aria-hidden="true" />;
  if (value === 'Fakta') return <Lightbulb size={size} aria-hidden="true" />;
  if (value === 'Tips') return <ListChecks size={size} aria-hidden="true" />;
  if (value === 'Promo UMKM') return <Megaphone size={size} aria-hidden="true" />;
  return <Sparkles size={size} aria-hidden="true" />;
}

function buildContentDemoScenes(genre: string, accent: string): SceneItem[] {
  if (genre === 'Motivasi') {
    return [
      {
        id: 'ct-mot-1',
        narration: 'Bukan kurang waktu, kamu cuma menunda langkah pertama.',
        visual: 'Tangga naik dengan energi memuncak',
        theme: 'night',
        duration: 3.4,
        emphasis: 'langkah',
        camera: 'push',
        code: `(s) => {
          const p = s.pop(0.08, 0.5);
          s.ground(s.H * 0.72);
          for (let i = 0; i < 4; i++) {
            const h = (56 + i * 54) * Math.max(0.15, Math.min(1, p * 1.4 - i * 0.14));
            s.box(104 + i * 136, s.H * 0.72 - h, 96, h, 18, i === 3 ? '${accent}' : '#334155');
          }
          s.tag('MOTIVASI HARIAN', s.W / 2, s.H * 0.2, { bg: '${accent}', size: 24 });
          s.burst(554, s.H * 0.34, 110 * p, 12, '#FFC531');
        }`,
      },
      {
        id: 'ct-mot-2',
        narration: 'Mulai kecil hari ini, konsisten mengalahkan bakat.',
        visual: 'Karakter melompat meraih bintang target',
        theme: 'dusk',
        duration: 3.4,
        emphasis: 'konsisten',
        camera: 'pull',
        code: `(s) => {
          const p = s.pop(0.1, 0.5);
          s.ground(s.H * 0.7);
          s.person(s.W / 2, s.H * 0.68 + s.wave(1.4, -14), { size: 1.15, pose: 'cheer', color: '${accent}' });
          s.sparkle(s.W * 0.28, s.H * 0.34, 28 * p, '#FFC531');
          s.sparkle(s.W * 0.72, s.H * 0.3, 32 * p, '#FFFFFF');
          s.text3d('1% TIAP HARI', s.W / 2, s.H * 0.22, { size: 48 * Math.max(0.3, p), color: '${accent}' });
        }`,
      },
    ];
  }

  if (genre === 'Cerita') {
    return [
      {
        id: 'ct-cer-1',
        narration: 'Jam empat pagi, gerobak itu sudah mendorong mimpi.',
        visual: 'Adegan pagi berkabut dengan siluet kota',
        theme: 'dusk',
        duration: 3.6,
        emphasis: 'mimpi',
        camera: 'pan-right',
        code: `(s) => {
          const p = s.pop(0.05, 0.6);
          s.ground(s.H * 0.72);
          s.card(s.W * 0.12, s.H * 0.22, s.W * 0.76, s.H * 0.38, { r: 28 });
          s.tag('BAB 1 · SUBUH', s.W / 2, s.H * 0.22, { bg: '${accent}', size: 22 });
          s.person(s.W * 0.38 + s.wave(0.5, 16), s.H * 0.57, { size: 0.95, pose: 'walk', color: '${accent}' });
          s.sparkle(s.W * 0.72, s.H * 0.34, 24 * p, '#FDE68A');
        }`,
      },
      {
        id: 'ct-cer-2',
        narration: 'Dari keringat kecil, tumbuh harapan satu keluarga.',
        visual: 'Cahaya hangat menyinari karakter tersenyum',
        theme: 'paper',
        duration: 3.6,
        emphasis: 'harapan',
        camera: 'push',
        code: `(s) => {
          const p = s.pop(0.1, 0.5);
          s.ground(s.H * 0.7);
          s.person(s.W * 0.42, s.H * 0.68, { size: 1.05, pose: 'wave', color: '${accent}' });
          s.person(s.W * 0.6, s.H * 0.68, { size: 0.85, pose: 'cheer', color: '#F59E0B' });
          s.burst(s.W / 2, s.H * 0.3, 120 * p, 10, '#F59E0B');
          s.tag('PESAN CERITA', s.W / 2, s.H * 0.2, { bg: '#1F2937', size: 22 });
        }`,
      },
    ];
  }

  if (genre === 'Fakta') {
    return [
      {
        id: 'ct-fak-1',
        narration: 'Tiga fakta otak manusia yang jarang dibahas di sekolah!',
        visual: 'Kartu fakta bernomor satu dua tiga',
        theme: 'paper',
        duration: 3.4,
        emphasis: 'Tiga',
        camera: 'push',
        code: `(s) => {
          const p = s.pop(0.08, 0.45);
          s.tag('FAKTA & EDUKASI', s.W / 2, s.H * 0.19, { bg: '${accent}', size: 22 });
          for (let i = 0; i < 3; i++) {
            const slide = Math.max(0, Math.min(1, p * 1.5 - i * 0.2));
            s.card(s.W * 0.12 + (1 - slide) * 40, s.H * (0.28 + i * 0.13), s.W * 0.76, 118, { r: 22 });
            s.text((i + 1) + '. Poin utama #' + (i + 1), s.W / 2, s.H * (0.33 + i * 0.13), { size: 30, color: i === 0 ? '${accent}' : '#334155' });
          }
        }`,
      },
      {
        id: 'ct-fak-2',
        narration: 'Otak memproses gambar enam puluh ribu kali lebih cepat!',
        visual: 'Angka besar 60.000x dengan kilatan data',
        theme: 'night',
        duration: 3.4,
        emphasis: '60.000x',
        camera: 'auto',
        code: `(s) => {
          const p = s.pop(0.1, 0.45);
          s.card(s.W * 0.1, s.H * 0.26, s.W * 0.8, s.H * 0.32, { r: 28 });
          s.text3d('60.000x', s.W / 2, s.H * 0.41, { size: 74 * Math.max(0.25, p), color: '${accent}' });
          s.text('Lebih cepat dari teks biasa', s.W / 2, s.H * 0.5, { size: 26, color: '#94A3B8' });
          s.sparkle(s.W * 0.22, s.H * 0.3, 24 * p, '#38BDF8');
          s.sparkle(s.W * 0.8, s.H * 0.48, 22 * p, '#FFC531');
        }`,
      },
    ];
  }

  if (genre === 'Tips') {
    return [
      {
        id: 'ct-tip-1',
        narration: 'Trik dua menit supaya fokus kerjamu langsung naik!',
        visual: 'Checklist langkah praktis bertahap',
        theme: 'paper',
        duration: 3.4,
        emphasis: 'fokus',
        camera: 'push',
        code: `(s) => {
          const p = s.pop(0.08, 0.5);
          s.tag('TIPS PRAKTIS', s.W / 2, s.H * 0.19, { bg: '${accent}', size: 22 });
          s.card(s.W * 0.12, s.H * 0.27, s.W * 0.76, s.H * 0.36, { r: 26 });
          s.text('✓  1. Tulis 1 target utama', s.W / 2, s.H * 0.36, { size: 28, color: '${accent}' });
          s.text('✓  2. Timer fokus 25 menit', s.W / 2, s.H * 0.45, { size: 28, color: '#0F172A' });
          s.text('✓  3. Jauhkan notifikasi HP', s.W / 2, s.H * 0.54, { size: 28, color: '#0F172A' });
          s.sparkle(s.W * 0.82, s.H * 0.3, 24 * p, '${accent}');
        }`,
      },
      {
        id: 'ct-tip-2',
        narration: 'Simpan video ini dan praktikkan mulai besok pagi!',
        visual: 'Karakter mengacungkan jempol dengan badge simpan',
        theme: 'dusk',
        duration: 3.4,
        emphasis: 'Simpan',
        camera: 'pull',
        code: `(s) => {
          const p = s.pop(0.1, 0.45);
          s.ground(s.H * 0.7);
          s.person(s.W / 2, s.H * 0.68, { size: 1.08, pose: 'cheer', color: '${accent}' });
          s.tag('SIMPAN & PRAKTIKKAN', s.W / 2, s.H * 0.24, { bg: '${accent}', size: 24 });
          s.burst(s.W / 2, s.H * 0.24, 110 * p, 10, '#34D399');
        }`,
      },
    ];
  }

  if (genre === 'Promo UMKM') {
    return [
      {
        id: 'ct-pro-1',
        narration: 'Kopi Aren Senja cuma 18 ribu khusus order hari ini!',
        visual: 'Harga coret 25rb jadi 18rb dengan badge diskon',
        theme: 'paper',
        duration: 3.4,
        emphasis: '18 ribu',
        camera: 'push',
        code: `(s) => {
          const p = s.pop(0.08, 0.45);
          s.tag('PROMO HARI INI', s.W / 2, s.H * 0.2, { bg: '${accent}', size: 24 });
          s.card(s.W * 0.12, s.H * 0.28, s.W * 0.76, s.H * 0.32, { r: 28 });
          s.text('Rp25.000', s.W / 2, s.H * 0.37, { size: 32, color: '#888' });
          s.line(s.W * 0.32, s.H * 0.37, s.W * 0.68, s.H * 0.37, { stroke: '${accent}', lw: 5 });
          s.text3d('Rp18.000', s.W / 2, s.H * 0.49, { size: 68 * Math.max(0.25, p), color: '${accent}' });
          s.burst(s.W / 2, s.H * 0.49, 130 * p, 12, '#FFC531');
        }`,
      },
      {
        id: 'ct-pro-2',
        narration: 'Klik link WhatsApp di bio sebelum stoknya habis!',
        visual: 'Tombol CTA order dengan karakter melambai',
        theme: 'night',
        duration: 3.4,
        emphasis: 'WhatsApp',
        camera: 'pull',
        code: `(s) => {
          s.ground(s.H * 0.7);
          s.person(s.W / 2, s.H * 0.68, { size: 1.08, pose: 'cheer', color: '${accent}' });
          s.tag('ORDER VIA WHATSAPP', s.W / 2, s.H * 0.25, { bg: '#10B981', size: 24 });
        }`,
      },
    ];
  }

  // Otomatis (adaptive blend)
  return [
    {
      id: 'ct-auto-1',
      narration: 'Format video dipilih otomatis agar pas dengan topikmu.',
      visual: 'Komposisi dinamis adaptif dengan elemen visual',
      theme: 'paper',
      duration: 3.4,
      emphasis: 'otomatis',
      camera: 'push',
      code: `(s) => {
        const p = s.pop(0.08, 0.5);
        s.tag('FORMAT OTOMATIS', s.W / 2, s.H * 0.2, { bg: '${accent}', size: 22 });
        s.card(s.W * 0.14, s.H * 0.28, s.W * 0.72, s.H * 0.34, { r: 28 });
        s.box(s.W / 2 - 54, s.H * 0.38 + s.wave(0.9, 10), 108, 108, 26, '${accent}');
        s.sparkle(s.W * 0.24, s.H * 0.35, 24 * p, '#FFC531');
        s.sparkle(s.W * 0.78, s.H * 0.5, 22 * p, '#0EA5E9');
      }`,
    },
    {
      id: 'ct-auto-2',
      narration: 'Hook tajam, alur rapi, dan penutup yang mengena.',
      visual: 'Karakter mempresentasikan alur video',
      theme: 'dusk',
      duration: 3.4,
      emphasis: 'Hook',
      camera: 'pull',
      code: `(s) => {
        const p = s.pop(0.1, 0.45);
        s.ground(s.H * 0.7);
        s.person(s.W / 2, s.H * 0.68, { size: 1.06, pose: 'wave', color: '${accent}' });
        s.text3d('SIAP TAYANG', s.W / 2, s.H * 0.25, { size: 52 * Math.max(0.25, p), color: '${accent}' });
      }`,
    },
  ];
}

const ContentEnginePreview: React.FC<{ meta: ContentTypeMeta; style: StyleCard }> = ({ meta, style }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);

  const demoProject = useMemo(() => {
    const base = makeDemoProject(style, 'style');
    const scenes = buildContentDemoScenes(meta.value, meta.accent);
    return { ...base, ratio: '9:16' as const, scenes };
  }, [meta.value, meta.accent, style]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const displayW = 224;
    const displayH = 398;
    canvas.width = Math.round(displayW * dpr);
    canvas.height = Math.round(displayH * dpr);

    const total = Math.max(1, getTotalDuration(demoProject));
    let rafId = 0;
    const start = performance.now();

    const loop = (now: number) => {
      const elapsed = ((now - start) / 1000) % total;

      let acc = 0;
      let current = 0;
      for (let i = 0; i < demoProject.scenes.length; i++) {
        acc += demoProject.scenes[i].duration;
        if (elapsed < acc) {
          current = i;
          break;
        }
      }
      setSceneIdx((prev) => (prev === current ? prev : current));

      ctx.save();
      ctx.setTransform((displayW * dpr) / 720, 0, 0, (displayH * dpr) / 1280, 0, 0);
      renderFrame({
        ctx,
        project: demoProject,
        style,
        timeSec: elapsed,
        showTrialWatermark: false,
      });
      ctx.restore();

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [demoProject, style]);

  return (
    <div
      className="relative h-[clamp(200px,30dvh,280px)] lg:h-[460px] rounded-2xl overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.28)] border border-solid border-[var(--glass-border)] bg-[#111] select-none"
      style={{ aspectRatio: '9 / 16' }}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block object-contain"
        aria-label={`Preview animasi jenis konten ${meta.label}`}
      />
      <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1.5 pointer-events-none" aria-hidden="true">
        {demoProject.scenes.map((sc, i) => (
          <span
            key={sc.id}
            className={`h-1.5 rounded-full transition-all ${
              i === sceneIdx ? 'w-5 bg-white shadow-sm' : 'w-1.5 bg-white/45'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

interface ContentTypePickerModalProps {
  open: boolean;
  value: string;
  activeStyle?: StyleCard;
  onSelect: (genre: string) => void;
  onClose: () => void;
}

export const ContentTypePickerModal: React.FC<ContentTypePickerModalProps> = ({
  open,
  value,
  activeStyle,
  onSelect,
  onClose,
}) => {
  const [previewId, setPreviewId] = useState(value || 'auto');
  useModalScrollLock(open);

  useEffect(() => {
    if (open) setPreviewId(value || 'auto');
  }, [open, value]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const resolvedStyle = activeStyle ?? getStyleById('scribble3d');
  const activeMeta = getContentTypeMeta(previewId);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pilih jenis konten"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[9999] grid place-items-center p-2 sm:p-4 font-sans bg-black/65 backdrop-blur-md"
    >
      <div className="style-picker-dialog w-[min(920px,100%)] h-[min(92dvh,740px)] lg:h-auto lg:max-h-[min(600px,100dvh-32px)] flex flex-col rounded-[22px] border border-solid border-[var(--glass-border)] bg-[var(--website-surface)] text-[var(--website-ink)] shadow-2xl overflow-hidden">
        <header className="flex items-center gap-2.5 px-5 sm:px-6 pt-4 pb-2.5 shrink-0">
          <Sparkles size={16} className="text-[var(--website-primary)] shrink-0" aria-hidden="true" />
          <strong className="text-[15px] sm:text-base font-bold tracking-tight">
            Pilih jenis konten
          </strong>
          <span className="hidden sm:block text-xs text-[var(--website-muted)] truncate">
            Klik jenis konten untuk langsung menerapkannya
          </span>
          <span className="flex-1" />
          <button type="button" className="modal-close-btn" aria-label="Tutup" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center overflow-hidden">
          {/* Left / Top: Live 9:16 Preview Frame */}
          <div className="shrink-0 bg-transparent p-3 sm:p-4 lg:p-5 flex items-center justify-center">
            <ContentEnginePreview meta={activeMeta} style={resolvedStyle} />
          </div>

          {/* Right / Bottom: Vertically Centered Options Grid (scrollable if taller than preview) */}
          <div className="flex-1 min-h-0 lg:max-h-[480px] overflow-y-auto overscroll-contain px-3.5 sm:px-6 py-3 lg:py-4">
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              {CONTENT_TYPE_CATALOG.map((item) => {
                const isSelected = item.value === (value || 'auto');
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setPreviewId(item.value);
                      onSelect(item.value);
                    }}
                    className={`flex cursor-pointer flex-col gap-1.5 sm:gap-2 rounded-xl border border-solid p-2.5 sm:p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[var(--website-primary)] bg-[var(--gerak-soft)]'
                        : 'border-[var(--glass-border)] bg-[var(--website-canvas)] hover:border-[var(--website-primary)]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className="inline-grid size-7 sm:size-8 shrink-0 place-items-center rounded-lg text-white"
                        style={{ backgroundColor: item.accent }}
                      >
                        <ContentTypeIcon value={item.value} size={14} />
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-0.5 sm:gap-1 rounded-full bg-emerald-500/15 px-1.5 sm:px-2 py-0.5 text-[10px] font-semibold text-emerald-600 shrink-0">
                          <Check size={10} />
                          <span className="hidden sm:inline">Dipakai</span>
                        </span>
                      )}
                    </div>
                    <div className="grid gap-0.5 min-w-0">
                      <span className="text-[13px] sm:text-sm font-semibold leading-snug text-[var(--website-ink)] truncate">
                        {item.label}
                      </span>
                      <span className="line-clamp-2 text-[11px] sm:text-xs leading-snug text-[var(--website-muted)]">
                        {item.desc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
