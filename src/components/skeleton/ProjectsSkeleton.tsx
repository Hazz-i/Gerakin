import React from 'react';
import { LoadingStatus, Pulse, WorkspaceShellSkeleton } from './SkeletonBase';

export const ProjectCardSkeleton: React.FC = () => (
  <div
    className="grid gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-3.5"
    aria-hidden="true"
  >
    <Pulse className="h-36 w-full rounded-xl" />
    <div className="flex items-center justify-between gap-2">
      <Pulse className="h-3 w-14 rounded-full" />
      <Pulse className="h-3 w-20" />
    </div>
    <Pulse className="h-5 w-3/4" />
    <Pulse className="h-3.5 w-1/2" />
    <div className="grid grid-cols-4 gap-1.5 pt-1">
      {[0, 1, 2, 3].map((s) => (
        <Pulse key={s} className="h-1 w-full rounded-full" />
      ))}
    </div>
  </div>
);

export const ProjectsGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <LoadingStatus label="Memuat daftar proyek">
    <div className="dash-projects-view" aria-hidden="true">
      <div className="dash-heading">
        <div className="grid gap-2">
          <Pulse className="h-3 w-20" />
          <Pulse className="h-8 w-44" />
          <Pulse className="h-3.5 w-60 max-w-full" />
        </div>
        <Pulse className="h-10 w-36 rounded-xl" />
      </div>
      <div className="dash-tools">
        <Pulse className="h-10 w-full rounded-lg" />
        <Pulse className="h-10 w-full rounded-lg" />
        <Pulse className="h-10 w-full rounded-lg" />
      </div>
      <div className="dash-grid">
        {Array.from({ length: count }, (_, idx) => (
          <ProjectCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  </LoadingStatus>
);

export const ProjectsPageSkeleton: React.FC = () => (
  <WorkspaceShellSkeleton label="Memuat proyek">
    <ProjectsGridSkeleton count={6} />
  </WorkspaceShellSkeleton>
);
