import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { LayoutGrid, List, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StyleThumb } from '@/components/StylePickerModal';
import { renderFrame } from '@/engine/renderer';
import { useModalScrollLock } from '@/hooks/useModalScrollLock';
import { getStyleById } from '@/lib/stylesCatalog';
import { useGsapReveal } from '@/hooks/useGsapReveal';
import { RATIO_DIMS, type ProjectData, type StyleCard } from '@/types/gerakin';

interface ProjectsSidebarProps {
  projects: ProjectData[];
  currentProjectId: string;
  unlimited: boolean;
  maxProjects: number;
  exporting: boolean;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  onDeleteProject: (id: string) => void;
  onRenameProject: (id: string, nextName: string) => void;
}

const ProjectMiniThumb: React.FC<{ project: ProjectData; style: StyleCard }> = React.memo(
  ({ project, style }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const hasScenes = project.scenes.length > 0;
    const firstScene = project.scenes[0];
    const dims = RATIO_DIMS[project.ratio] || RATIO_DIMS['9:16'];
    const thumbScale = 140 / Math.max(dims.w, dims.h);
    const cw = Math.max(48, Math.round(dims.w * thumbScale));
    const ch = Math.max(48, Math.round(dims.h * thumbScale));

    useEffect(() => {
      if (!hasScenes || !firstScene) return;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      if (canvas.width !== cw) canvas.width = cw;
      if (canvas.height !== ch) canvas.height = ch;

      const dur = Math.max(1, firstScene.duration || 4);
      const sampleTime = project.hookCover && project.hook?.besar?.trim()
        ? 0.2
        : Math.min(dur - 0.1, Math.max(0.35, dur * 0.45));

      ctx.save();
      ctx.clearRect(0, 0, cw, ch);
      ctx.scale(cw / dims.w, ch / dims.h);
      renderFrame({
        ctx,
        project,
        style,
        timeSec: sampleTime,
        showTrialWatermark: false,
      });
      ctx.restore();
    }, [
      hasScenes,
      cw,
      ch,
      dims.w,
      dims.h,
      firstScene?.code,
      firstScene?.narration,
      firstScene?.theme,
      firstScene?.duration,
      project.styleId,
      project.ratio,
      project.background,
      project.subtitle,
      project.hookCover,
      project.hook,
      project.watermark,
      project.updatedAt,
      project,
      style,
    ]);

    if (!hasScenes) {
      return (
        <span className="proj-rail-thumb" aria-hidden="true">
          <StyleThumb style={style} eager aspectRatio="3 / 4" className="proj-rail-thumb-img" />
        </span>
      );
    }

    return (
      <span className="proj-rail-thumb" aria-hidden="true">
        <canvas ref={canvasRef} className="proj-rail-thumb-canvas" />
      </span>
    );
  },
);

ProjectMiniThumb.displayName = 'ProjectMiniThumb';

export const ProjectsSidebar: React.FC<ProjectsSidebarProps> = ({
  projects,
  currentProjectId,
  unlimited,
  maxProjects,
  exporting,
  onSelectProject,
  onCreateProject,
  onDeleteProject,
  onRenameProject,
}) => {
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [renamingProject, setRenamingProject] = useState<ProjectData | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProjectData | null>(null);
  const [visibleLimit, setVisibleLimit] = useState<number>(6);
  const listRef = useRef<HTMLDivElement | null>(null);

  useModalScrollLock(Boolean(renamingProject));

  useEffect(() => {
    if (!renamingProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setRenamingProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [renamingProject]);

  const projectsFull = false;
  void unlimited;
  void maxProjects;

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const recalc = () => {
      const h = el.clientHeight;
      if (h <= 0) return;
      const gap = 8;
      const cardHeight = viewMode === 'grid' ? 148 : 102;
      const cols = viewMode === 'grid' ? 2 : 1;
      const rows = Math.max(1, Math.floor((h + gap) / (cardHeight + gap)));
      setVisibleLimit(rows * cols);
    };

    recalc();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewMode]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...projects]
      .filter((p) => {
        if (!q) return true;
        return [p.name, p.topic, p.promo?.productName, getStyleById(p.styleId).label]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  }, [projects, search]);

  const visibleProjects = useMemo(() => {
    const sliced = filteredProjects.slice(0, visibleLimit);
    if (!sliced.some((p) => p.id === currentProjectId)) {
      const active = filteredProjects.find((p) => p.id === currentProjectId);
      if (active && sliced.length > 0) {
        return [active, ...sliced.slice(0, Math.max(0, visibleLimit - 1))];
      }
    }
    return sliced;
  }, [filteredProjects, visibleLimit, currentProjectId]);

  useGsapReveal(listRef, {
    selector: '.proj-rail-card',
    deps: [visibleProjects.length, viewMode],
    y: 8,
    duration: 0.24,
    stagger: 0.03,
  });

  const commitRename = () => {
    if (!renamingProject) return;
    const trimmed = renameDraft.trim();
    if (trimmed) onRenameProject(renamingProject.id, trimmed);
    setRenamingProject(null);
  };

  return (
    <aside className="studio-col studio-projects-panel hidden lg:flex" aria-label="Daftar proyek">
      <div className="proj-rail-head">
        <div className="proj-rail-title">
          <strong>Proyek Terbaru</strong>
          <span className="font-mono">
            {projects.length}
          </span>
        </div>
        <div className="proj-rail-head-actions">
          <button
            type="button"
            className="btn-glass proj-icon-btn"
            title={viewMode === 'list' ? 'Ubah ke tampilan Grid' : 'Ubah ke tampilan List'}
            aria-label={viewMode === 'list' ? 'Tampilan Grid' : 'Tampilan List'}
            aria-pressed={viewMode === 'grid'}
            onClick={() => setViewMode((m) => (m === 'list' ? 'grid' : 'list'))}
          >
            {viewMode === 'list' ? <LayoutGrid size={14} /> : <List size={14} />}
          </button>
          <button
            type="button"
            className="btn-primary proj-icon-btn"
            title={projectsFull ? 'Upgrade untuk tambah proyek' : 'Buat proyek baru'}
            aria-label="Buat proyek baru"
            onClick={onCreateProject}
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="proj-rail-search">
        <Search size={14} aria-hidden="true" />
        <input
          type="search"
          placeholder="Cari proyek…"
          aria-label="Cari proyek"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div
        ref={listRef}
        className={`proj-rail-list ${viewMode === 'grid' ? 'is-grid' : ''}`}
        style={{ overflow: 'hidden' }}
      >
        {visibleProjects.map((item) => {
          const st = getStyleById(item.styleId);
          const isCurrent = item.id === currentProjectId;

          return (
            <article key={item.id} className={`proj-rail-card ${isCurrent ? 'current' : ''}`}>
              <button
                type="button"
                className="proj-rail-open"
                onClick={() => {
                  if (!isCurrent && !exporting) onSelectProject(item.id);
                }}
              >
                <ProjectMiniThumb project={item} style={st} />
                <span className="proj-rail-info">
                  <span className="proj-rail-name">{item.name.trim() || 'Tanpa judul'}</span>
                  <span className="proj-rail-meta">
                    {st.label} · {item.scenes.length} scene
                  </span>
                </span>
              </button>

              <div className="proj-rail-actions">
                <button
                  type="button"
                  className="proj-action-btn"
                  title="Ganti nama"
                  onClick={() => {
                    setRenamingProject(item);
                    setRenameDraft(item.name);
                  }}
                >
                  <Pencil size={12} />
                  <span>Nama</span>
                </button>
                <button
                  type="button"
                  className="proj-action-btn danger !bg-red-600 !text-white !border-red-600 hover:!bg-red-700 hover:!border-red-700"
                  disabled={projects.length <= 1 || exporting}
                  title={projects.length <= 1 ? 'Minimal tersisa 1 proyek' : 'Hapus proyek'}
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 size={12} />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          );
        })}
        {!filteredProjects.length && (
          <p className="muted" style={{ fontSize: 12.5, textAlign: 'center', margin: '12px 0' }}>
            Proyek tidak ditemukan.
          </p>
        )}
      </div>

      {renamingProject &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="modal-overlay confirm-dialog-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rename-project-dialog-title"
            onClick={() => setRenamingProject(null)}
          >
            <form
              className="confirm-dialog-card"
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault();
                commitRename();
              }}
            >
              <div className="confirm-dialog-head">
                <div className="confirm-dialog-copy">
                  <h2 id="rename-project-dialog-title">Ganti nama proyek</h2>
                  <p>Masukkan nama baru untuk proyek ini.</p>
                </div>
                <button
                  type="button"
                  className="confirm-dialog-close"
                  aria-label="Tutup dialog"
                  onClick={() => setRenamingProject(null)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <input
                autoFocus
                type="text"
                className="field w-full"
                value={renameDraft}
                onChange={(e) => setRenameDraft(e.target.value)}
                placeholder="Nama proyek"
                aria-label="Nama proyek baru"
              />

              <div className="confirm-dialog-footer">
                <button
                  type="button"
                  className="btn-glass confirm-dialog-btn"
                  onClick={() => setRenamingProject(null)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-primary confirm-dialog-btn"
                  disabled={!renameDraft.trim()}
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>,
          document.body,
        )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus proyek?"
        description={`Proyek “${deleteTarget?.name.trim() || 'Tanpa judul'}” beserta semua adegan di dalamnya akan dihapus permanen dari perangkat ini.`}
        confirmLabel="Hapus"
        onConfirm={() => {
          if (!deleteTarget) return;
          onDeleteProject(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </aside>
  );
};
