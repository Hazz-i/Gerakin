import React from 'react';

export const Pulse: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = '',
  style,
}) => (
  <span
    aria-hidden="true"
    className={`ui-skeleton block rounded-md motion-safe:animate-pulse ${className}`.trim()}
    style={style}
  />
);

export const LoadingStatus: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div role="status" aria-busy="true" aria-label={label}>
    <span className="sr-only">{label}</span>
    {children}
  </div>
);

export const Skeleton: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  style,
  ...props
}) => <div aria-hidden="true" className={`ui-skeleton ${className}`.trim()} style={style} {...props} />;

export const CardSkeleton: React.FC<{ className?: string; lines?: number }> = ({
  className = '',
  lines = 2,
}) => (
  <div
    aria-hidden="true"
    className={`grid gap-2.5 rounded-2xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-4 ${className}`.trim()}
  >
    <Pulse className="h-4 w-2/5" />
    {Array.from({ length: lines }, (_, i) => (
      <Pulse key={i} className={`h-3.5 ${i === lines - 1 ? 'w-3/5' : 'w-full'}`} />
    ))}
  </div>
);

export const ListRowsSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <LoadingStatus label="Memuat data">
    <div className="grid gap-2.5" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-3.5"
        >
          <div className="grid flex-1 gap-1.5 min-w-0">
            <Pulse className="h-4 w-2/5" />
            <Pulse className="h-3 w-3/5" />
          </div>
          <Pulse className="h-7 w-20 rounded-lg shrink-0" />
        </div>
      ))}
    </div>
  </LoadingStatus>
);

export const WorkspaceShellSkeleton: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div className="admin-shell" role="status" aria-busy="true" aria-label={label}>
    <aside className="admin-sidebar" aria-hidden="true">
      <div className="admin-sidebar-brand">
        <div className="flex items-center gap-2.5">
          <Pulse className="size-7 rounded-md" />
          <div className="grid gap-1">
            <Pulse className="h-3.5 w-16" />
            <Pulse className="h-3 w-12 rounded-full" />
          </div>
        </div>
        <Pulse className="size-9 rounded-full" />
      </div>
      <div className="admin-sidebar-nav">
        <div className="admin-nav-group">
          <Pulse className="mb-1 h-2.5 w-16" />
          <Pulse className="h-9 w-full rounded-full" />
        </div>
        <div className="admin-nav-group">
          <Pulse className="mb-1 h-2.5 w-20" />
          {[0, 1, 2, 3].map((i) => (
            <Pulse key={i} className="h-9 w-full rounded-full" />
          ))}
        </div>
      </div>
    </aside>
    <div className="admin-main-col">
      <div className="admin-topbar-desktop" aria-hidden="true">
        <div className="flex items-center gap-2.5">
          <Pulse className="h-8 w-24 rounded-full" />
          <Pulse className="size-9 rounded-full" />
          <Pulse className="size-9 rounded-full" />
        </div>
      </div>
      <main className="admin-main-inner">{children}</main>
    </div>
  </div>
);
