import React from 'react';
import { ListRowsSkeleton, Pulse, WorkspaceShellSkeleton } from './SkeletonBase';

export const AdminUsersTableSkeleton: React.FC = () => (
  <WorkspaceShellSkeleton label="Memuat daftar pengguna">
    <div className="grid gap-5" aria-hidden="true">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-2">
          <Pulse className="h-8 w-32" />
          <Pulse className="h-4 w-72 max-w-full" />
        </div>
        <div className="flex gap-1.5">
          <Pulse className="h-8 w-24 rounded-lg" />
          <Pulse className="h-8 w-24 rounded-lg" />
          <Pulse className="h-8 w-24 rounded-lg" />
        </div>
      </div>
      <Pulse className="h-10 w-80 max-w-full rounded-lg" />
      <ListRowsSkeleton count={5} />
    </div>
  </WorkspaceShellSkeleton>
);

export const AdminUserDetailSkeleton: React.FC = () => (
  <WorkspaceShellSkeleton label="Memuat detail pengguna">
    <div className="grid gap-6" aria-hidden="true">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Pulse className="size-14 rounded-full shrink-0" />
          <div className="grid gap-2">
            <Pulse className="h-7 w-48" />
            <Pulse className="h-4 w-56" />
          </div>
        </div>
        <Pulse className="h-9 w-36 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-5">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-[var(--glass-border)] p-4">
            <Pulse className="h-3 w-20" />
            <Pulse className="h-5 w-28" />
          </div>
        ))}
      </div>
      <ListRowsSkeleton count={3} />
    </div>
  </WorkspaceShellSkeleton>
);

export const AdminPricingSkeleton: React.FC = () => (
  <WorkspaceShellSkeleton label="Memuat harga dan kredit">
    <div className="grid gap-5" aria-hidden="true">
      <div className="flex items-center justify-between gap-4">
        <div className="grid gap-2">
          <Pulse className="h-8 w-44" />
          <Pulse className="h-4 w-72 max-w-full" />
        </div>
        <Pulse className="h-9 w-36 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Pulse className="h-56 w-full rounded-2xl" />
        <Pulse className="h-56 w-full rounded-2xl" />
      </div>
      <ListRowsSkeleton count={4} />
    </div>
  </WorkspaceShellSkeleton>
);
