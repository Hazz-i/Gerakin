import React from 'react';
import { Pulse, Skeleton } from './SkeletonBase';

export const StudioIdeaSkeleton: React.FC = () => (
  <div className="grid gap-5" aria-hidden="true">
    <div className="grid gap-2">
      <Pulse className="h-3 w-28" />
      <Pulse className="h-8 w-64 max-w-full" />
      <Pulse className="h-4 w-96 max-w-full" />
    </div>
    <div className="grid gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-5">
      <Pulse className="h-4 w-44" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Pulse className="h-14 w-full rounded-xl" />
        <Pulse className="h-14 w-full rounded-xl" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Pulse className="h-11 w-full rounded-xl" />
        <Pulse className="h-11 w-full rounded-xl" />
      </div>
    </div>
    <div className="grid gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-5">
      <Pulse className="h-4 w-40" />
      <Pulse className="h-11 w-full rounded-xl" />
      <Pulse className="h-24 w-full rounded-xl" />
      <div className="flex justify-end">
        <Pulse className="h-9 w-36 rounded-lg" />
      </div>
    </div>
  </div>
);

export const StudioNarasiSkeleton: React.FC = () => (
  <div className="grid gap-5" aria-hidden="true">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="grid gap-2">
        <Pulse className="h-3 w-28" />
        <Pulse className="h-8 w-56" />
      </div>
      <div className="flex gap-2">
        <Pulse className="h-9 w-28 rounded-lg" />
        <Pulse className="h-9 w-32 rounded-lg" />
      </div>
    </div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="grid gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-4"
        >
          <div className="flex items-center justify-between">
            <Pulse className="h-5 w-20 rounded-full" />
            <Pulse className="h-7 w-16 rounded-lg" />
          </div>
          <Pulse className="h-20 w-full rounded-lg" />
          <div className="grid grid-cols-2 gap-2.5">
            <Pulse className="h-9 w-full rounded-lg" />
            <Pulse className="h-9 w-full rounded-lg" />
          </div>
          <Pulse className="h-14 w-full rounded-lg" />
        </div>
      ))}
    </div>
  </div>
);

export const StudioSuaraSkeleton: React.FC = () => (
  <div className="grid gap-5" aria-hidden="true">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="grid gap-2">
        <Pulse className="h-3 w-28" />
        <Pulse className="h-8 w-64" />
      </div>
      <Pulse className="h-9 w-36 rounded-lg" />
    </div>
    <div className="grid gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-5">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-4 border-b border-[var(--glass-border)] pb-3 last:border-b-0 last:pb-0"
        >
          <div className="grid flex-1 gap-1.5">
            <Pulse className="h-4 w-5/6" />
            <Pulse className="h-3 w-2/5" />
          </div>
          <Pulse className="h-6 w-14 rounded-full shrink-0" />
        </div>
      ))}
    </div>
  </div>
);

export const StudioAnimasiSkeleton: React.FC = () => (
  <div className="grid gap-4" aria-hidden="true">
    <div className="flex gap-2.5 overflow-hidden">
      {[1, 2, 3, 4].map((i) => (
        <Skeleton key={i} style={{ width: 76, height: 118, borderRadius: 10, flexShrink: 0 }} />
      ))}
    </div>
    <div className="studio-anim-top-grid">
      <div className="grid justify-items-center gap-2.5">
        <Skeleton style={{ width: 'min(100%, 340px)', aspectRatio: '9 / 16', borderRadius: 18 }} />
        <Skeleton style={{ width: 'min(100%, 340px)', height: 52, borderRadius: 12 }} />
      </div>
      <div className="grid gap-3">
        <Skeleton style={{ width: '100%', height: 220, borderRadius: 14 }} />
        <Skeleton style={{ width: '100%', height: 260, borderRadius: 14 }} />
      </div>
    </div>
  </div>
);

export const StudioStepSkeleton: React.FC<{ step?: 1 | 2 | 3 | 4 }> = ({ step = 1 }) => {
  if (step === 1) return <StudioIdeaSkeleton />;
  if (step === 2) return <StudioNarasiSkeleton />;
  if (step === 3) return <StudioSuaraSkeleton />;
  return <StudioAnimasiSkeleton />;
};

export const StudioShellSkeleton: React.FC<{ step?: 1 | 2 | 3 | 4 }> = ({ step = 1 }) => (
  <div className="studio-shell" role="status" aria-busy="true" aria-label="Memuat studio">
    <header className="studio-topbar">
      <div className="studio-topbar-left">
        <Skeleton style={{ width: 32, height: 32, borderRadius: 9 }} />
        <Skeleton style={{ width: 200, height: 26, borderRadius: 8 }} />
      </div>
      <div className="studio-topbar-right">
        <Skeleton style={{ width: 92, height: 34, borderRadius: 999 }} />
        <Skeleton style={{ width: 36, height: 36, borderRadius: 999 }} />
        <Skeleton style={{ width: 36, height: 36, borderRadius: 999 }} />
        <Skeleton style={{ width: 36, height: 36, borderRadius: 999 }} />
      </div>
    </header>
    <div className="studio-body">
      <aside className="studio-col studio-projects-panel">
        <div className="proj-rail-head">
          <Skeleton style={{ width: 88, height: 22 }} />
          <div style={{ display: 'flex', gap: 6 }}>
            <Skeleton style={{ width: 30, height: 30, borderRadius: 9 }} />
            <Skeleton style={{ width: 30, height: 30, borderRadius: 9 }} />
          </div>
        </div>
        <Skeleton style={{ width: '100%', height: 36, borderRadius: 10 }} />
        {[1, 2, 3].map((i) => (
          <div key={i} className="proj-rail-card" style={{ padding: 10 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Skeleton style={{ width: 34, height: 46, borderRadius: 8, flexShrink: 0 }} />
              <div style={{ flex: 1, display: 'grid', gap: 6 }}>
                <Skeleton style={{ width: '80%', height: 14 }} />
                <Skeleton style={{ width: '55%', height: 11 }} />
              </div>
            </div>
          </div>
        ))}
      </aside>

      <main className="studio-col studio-main-canvas">
        <StudioStepSkeleton step={step} />
      </main>

      <aside className="studio-col studio-sidebar-panel">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} style={{ display: 'grid', justifyItems: 'center', gap: 6 }}>
              <Skeleton style={{ width: 28, height: 28, borderRadius: 9 }} />
              <Skeleton style={{ width: 42, height: 10 }} />
            </div>
          ))}
        </div>
        <Skeleton style={{ width: '100%', height: 44, borderRadius: 10 }} />
        <Skeleton style={{ width: '100%', height: 92, borderRadius: 12 }} />
        <Skeleton style={{ width: '100%', height: 180, borderRadius: 14 }} />
      </aside>
    </div>
  </div>
);
