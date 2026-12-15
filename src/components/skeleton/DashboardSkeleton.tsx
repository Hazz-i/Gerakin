import React from 'react';
import { LoadingStatus, Pulse, WorkspaceShellSkeleton } from './SkeletonBase';

export const AdminOverviewSkeleton: React.FC = () => (
  <LoadingStatus label="Memuat ringkasan dashboard">
    <div className="grid gap-6" aria-hidden="true">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="grid gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-5"
          >
            <div className="flex items-center justify-between">
              <Pulse className="h-3 w-24" />
              <Pulse className="size-4 rounded" />
            </div>
            <Pulse className="h-7 w-24" />
            <Pulse className="h-3 w-32" />
          </div>
        ))}
      </section>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="grid gap-4 rounded-2xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-5"
          >
            <div className="grid gap-1.5">
              <Pulse className="h-4 w-40" />
              <Pulse className="h-3 w-64 max-w-full" />
            </div>
            <Pulse className="h-36 w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  </LoadingStatus>
);

export const DashboardPageSkeleton: React.FC = () => (
  <WorkspaceShellSkeleton label="Memuat dashboard">
    <div className="grid gap-6" aria-hidden="true">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-2">
          <Pulse className="h-8 w-40" />
          <Pulse className="h-4 w-72 max-w-full" />
        </div>
        <Pulse className="h-9 w-28 rounded-lg" />
      </div>
      <AdminOverviewSkeleton />
    </div>
  </WorkspaceShellSkeleton>
);
