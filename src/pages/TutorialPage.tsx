import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { MarkdownContent } from '@/components/MarkdownContent';
import { Card } from '@/components/ui/card';
import { TutorialPageSkeleton } from '@/components/skeleton';
import { apiFetch } from '@/lib/api';
import { useLocale } from '@/lib/i18n';

export interface TutorialGuide {
  id: string;
  order?: number;
  title: string;
  description: string;
  category?: string;
  video_url?: string | null;
}

export function normalizeTutorialGuide(raw: unknown, idx = 0): TutorialGuide {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const descCandidate = r.description ?? r.content ?? r.summary ?? '';
  const orderCandidate = r.order ?? r.sort_order ?? idx + 1;
  const orderNum = Number(orderCandidate);
  return {
    id: typeof r.id === 'string' && r.id.trim() ? r.id : `guide-${idx + 1}`,
    order: Number.isFinite(orderNum) && orderNum > 0 ? orderNum : idx + 1,
    title: typeof r.title === 'string' && r.title.trim() ? r.title : `Panduan ${idx + 1}`,
    description: typeof descCandidate === 'string' ? descCandidate : String(descCandidate ?? ''),
    category: typeof r.category === 'string' && r.category.trim() ? r.category : undefined,
    video_url: typeof r.video_url === 'string' ? r.video_url : null,
  };
}

export const TUTORIAL_CACHE_KEY = 'gerakin-tutorials-cache';

export const DEFAULT_TUTORIAL_GUIDES: TutorialGuide[] = [
  {
    id: 'guide-1',
    order: 1,
    category: 'Mulai cepat',
    title: 'Mulai dari topik atau naskah sendiri',
    description:
      'Pilih mode di Langkah 1 (Ide), atur gaya animasi dari 67 pilihan (coba Paper Collage atau 3D Motion khas Gerakin), lalu klik Kirim ke AI atau pakai API key sendiri (BYOK) agar langsung jadi otomatis.',
  },
  {
    id: 'guide-2',
    order: 2,
    category: 'Naskah & suara',
    title: 'Rapikan narasi & tambahkan suara',
    description:
      'Di Langkah 2 kamu bisa edit teks tiap scene, sorotan kata, dan gerakan kamera. Lanjut ke Langkah 3 untuk memilih 30 suara Gemini, rekam suara sendiri, atau upload audio.',
  },
  {
    id: 'guide-3',
    order: 3,
    category: 'Animasi & export',
    title: 'Generate animasi & Export MP4 di browser',
    description:
      'Di Langkah 4 kirim batch scene ke AI (atau pakai animasi bawaan), cek preview live, atur subtitle/watermark, lalu klik Export MP4. Video dirender langsung di perangkatmu tanpa antrean server.',
  },
];

export function loadCachedTutorials(): TutorialGuide[] {
  try {
    const raw = localStorage.getItem(TUTORIAL_CACHE_KEY);
    if (!raw) return DEFAULT_TUTORIAL_GUIDES;
    const parsed = JSON.parse(raw) as unknown[];
    return Array.isArray(parsed) && parsed.length
      ? parsed.map((item, idx) => normalizeTutorialGuide(item, idx))
      : DEFAULT_TUTORIAL_GUIDES;
  } catch {
    return DEFAULT_TUTORIAL_GUIDES;
  }
}

export const TutorialPage: React.FC<{ onBackStudio: () => void }> = ({ onBackStudio }) => {
  const { t } = useLocale();
  const [guides, setGuides] = useState<TutorialGuide[]>(loadCachedTutorials);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ tutorials?: TutorialGuide[]; items?: TutorialGuide[] }>('/api/tutorials')
      .then((res) => {
        if (!active) return;
        const list = res.tutorials || res.items;
        if (Array.isArray(list) && list.length) {
          const normalized = list.map((item, idx) => normalizeTutorialGuide(item, idx));
          setGuides(normalized);
          try {
            localStorage.setItem(TUTORIAL_CACHE_KEY, JSON.stringify(normalized));
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(() => {
        // Fallback to cached / default guides silently
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-[100dvh] px-4 py-8 pb-16 text-[var(--website-ink)]">
      <div className="mx-auto grid max-w-[880px] gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--glass-border)] pb-5">
          <div className="grid gap-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--website-primary)]">
              <BookOpen className="size-3.5" aria-hidden="true" />
              Panduan singkat
            </span>
            <h1 className="font-display m-0 text-2xl font-bold tracking-tight sm:text-3xl">
              Tutorial Gerakin
            </h1>
          </div>
          <button
            type="button"
            className="btn-glass studio-compact-btn"
            onClick={onBackStudio}
          >
            <span>{t('Kembali ke studio', 'Back to studio')}</span>
          </button>
        </header>

        {loading ? (
          <TutorialPageSkeleton />
        ) : (
          <div className="grid gap-3.5">
            {guides.map((g, idx) => (
              <Card key={g.id} className="p-5">
                <div className="flex items-start gap-3.5">
                  <span className="font-mono text-lg sm:text-xl font-bold tabular-nums leading-none text-[var(--website-primary)] pt-0.5 shrink-0">
                    {String(g.order ?? idx + 1).padStart(2, '0')}
                  </span>
                  <div className="grid gap-1.5 min-w-0">
                    {g.category && (
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--website-muted)] leading-none">
                        {g.category}
                      </span>
                    )}
                    <h2 className="m-0 text-base font-semibold leading-snug tracking-tight text-[var(--website-ink)]">
                      {g.title}
                    </h2>
                    <MarkdownContent
                      content={g.description}
                      compact
                      className="text-sm leading-relaxed text-[var(--website-muted)]"
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
