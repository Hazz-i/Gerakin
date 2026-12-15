import React from 'react';
import { LoadingStatus, Pulse } from './SkeletonBase';

export const TutorialPageSkeleton: React.FC = () => (
  <LoadingStatus label="Memuat panduan tutorial">
    <div className="grid gap-3.5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex items-start gap-3.5 rounded-2xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-5"
        >
          <Pulse className="h-6 w-8 shrink-0 rounded" />
          <div className="grid flex-1 gap-2 min-w-0">
            <Pulse className="h-3 w-24" />
            <Pulse className="h-5 w-2/3 max-w-full" />
            <Pulse className="h-3.5 w-full" />
            <Pulse className="h-3.5 w-5/6" />
          </div>
        </div>
      ))}
    </div>
  </LoadingStatus>
);

export const TutorialRouteSkeleton: React.FC = () => (
  <main className="min-h-[100dvh] px-4 py-8 pb-16" role="status" aria-busy="true" aria-label="Memuat tutorial">
    <div className="mx-auto grid max-w-[880px] gap-6" aria-hidden="true">
      <div className="flex items-center justify-between gap-4 border-b border-[var(--glass-border)] pb-5">
        <div className="grid gap-2">
          <Pulse className="h-3 w-28" />
          <Pulse className="h-8 w-48" />
        </div>
        <Pulse className="h-9 w-36 rounded-lg" />
      </div>
      <TutorialPageSkeleton />
    </div>
  </main>
);

export const LegalPageSkeleton: React.FC = () => (
  <div className="min-h-dvh bg-[var(--website-canvas)]" role="status" aria-busy="true" aria-label="Memuat halaman">
    <div className="mx-auto max-w-4xl px-4 pt-24 pb-16 sm:px-6 grid gap-6" aria-hidden="true">
      <div className="grid gap-2">
        <Pulse className="h-9 w-64" />
        <Pulse className="h-4 w-96 max-w-full" />
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="grid gap-2">
          <Pulse className="h-5 w-56" />
          <Pulse className="h-3.5 w-full" />
          <Pulse className="h-3.5 w-11/12" />
        </div>
      ))}
    </div>
  </div>
);

export const LandingPageSkeleton: React.FC = () => (
  <div className="min-h-dvh bg-[var(--website-canvas)] px-4 pt-24 pb-16" role="status" aria-busy="true" aria-label="Memuat beranda">
    <div className="mx-auto grid max-w-4xl justify-items-center gap-6" aria-hidden="true">
      <Pulse className="h-6 w-44 rounded-full" />
      <Pulse className="h-14 w-3/4 max-w-xl" />
      <Pulse className="h-5 w-2/3 max-w-lg" />
      <div className="flex gap-3">
        <Pulse className="h-10 w-32 rounded-lg" />
        <Pulse className="h-10 w-36 rounded-lg" />
      </div>
      <Pulse className="mt-4 h-96 w-full rounded-2xl" />
    </div>
  </div>
);
