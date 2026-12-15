import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Coins,
  HelpCircle,
  Infinity as InfinityIcon,
  LogOut,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { AdminWorkspace } from '@/components/admin/AdminWorkspace';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Card } from '@/components/ui/card';
import { SelectField } from '@/components/ui/select';
import { ProjectsGridSkeleton } from '@/components/skeleton';
import { makeDemoProject } from '@/engine/demoScenes';
import { renderFrame } from '@/engine/renderer';
import { buildStyleDemoScenes } from '@/engine/styleDemoCatalog';
import { useLocale } from '@/lib/i18n';
import { createEmptyProject, saveLocalProjects } from '@/lib/projectsStore';
import { normalizeRole } from '@/lib/rbac';
import { parseRoute, ROUTES } from '@/lib/routes';
import { getStyleById } from '@/lib/stylesCatalog';
import { RATIO_DIMS, type AccountInfo, type ProjectData } from '@/types/gerakin';
import '@/styles/dashboard.css';

const stages = ['Ide', 'Narasi', 'Suara', 'Animasi'];
const date = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

type Props = {
  projects: ProjectData[];
  account: AccountInfo;
  loading?: boolean;
  onNavigate: (url: string) => void;
  onLogout: () => void;
  onOpenUpgrade: (reason: 'project' | 'browse') => void;
};

const PROJECT_COVER_CACHE = new Map<string, string>();

function renderProjectCoverUrl(p: ProjectData): string {
  if (p.thumbnail?.dataUrl) return p.thumbnail.dataUrl;
  const firstScene = p.scenes[0];
  const key = `${p.id}:${p.updatedAt}:${p.styleId}:${p.ratio}:${firstScene?.theme ?? ''}:${firstScene?.code?.length ?? 0}`;
  const cached = PROJECT_COVER_CACHE.get(key);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';

  const style = getStyleById(p.styleId);
  const dims = RATIO_DIMS[p.ratio] || RATIO_DIMS['9:16'];
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 162;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const hasOwnScene = p.scenes.length > 0 && Boolean(firstScene?.code?.trim());
  const renderProj: ProjectData = hasOwnScene
    ? p
    : { ...makeDemoProject(style, 'style'), ratio: p.ratio, scenes: buildStyleDemoScenes(style) };
  const targetScene = renderProj.scenes[0];
  const dur = Math.max(1.5, targetScene?.duration ?? 4);
  const sampleTime = Math.min(dur - 0.15, Math.max(0.6, dur * 0.52));

  // Center-crop cover scale so canvas fills 360×162 cleanly
  const scale = Math.max(canvas.width / dims.w, canvas.height / dims.h);
  const drawW = dims.w * scale;
  const drawH = dims.h * scale;
  const dx = (canvas.width - drawW) / 2;
  const dy = (canvas.height - drawH) * 0.36;

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, dx, dy);
  renderFrame({
    ctx,
    project: renderProj,
    style,
    timeSec: sampleTime,
    showTrialWatermark: false,
  });
  ctx.restore();

  const url = canvas.toDataURL('image/webp', 0.84);
  if (PROJECT_COVER_CACHE.size > 120) {
    const firstKey = PROJECT_COVER_CACHE.keys().next().value;
    if (firstKey) PROJECT_COVER_CACHE.delete(firstKey);
  }
  PROJECT_COVER_CACHE.set(key, url);
  return url;
}

function Cover({ project: p }: { project: ProjectData }) {
  const style = getStyleById(p.styleId);
  const bg = style.background?.paper || { top: '#241f1b', bottom: '#14110e' };
  const coverSrc = useMemo(() => renderProjectCoverUrl(p), [p]);
  return (
    <div
      className="project-cover"
      aria-hidden="true"
      style={{ background: `linear-gradient(135deg, ${bg.top}, ${bg.bottom})` }}
    >
      {coverSrc && <img src={coverSrc} alt="" loading="lazy" />}
      <span>{p.ratio}</span>
      <strong>{p.scenes[0]?.narration || p.topic || p.promo?.productName || p.rawScript || p.name}</strong>
    </div>
  );
}

export function ProjectDashboard({ projects, account, loading = false, onNavigate, onLogout, onOpenUpgrade }: Props) {
  const { locale, toggleLocale, t } = useLocale();
  const [items, setItems] = useState(projects);
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('');
  const [sort, setSort] = useState('recent');
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectData | null>(null);
  const avatarMenuRef = useRef<HTMLDivElement | null>(null);

  const role = normalizeRole(account.role);
  const isAdmin = role === 'admin';
  const isUnlimitedCredits = isAdmin || account.plan_slug === 'lifetime';
  const link = (id: string) => ROUTES.project(id);
  const initialRoute = parseRoute().route;

  useEffect(() => {
    if (!avatarOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target as Node)) {
        setAvatarOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAvatarOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [avatarOpen]);

  const initials = (account.name || account.email || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const visible = items
    .filter(
      (p) =>
        (!stage || p.step === Number(stage)) &&
        [p.name, p.topic, p.promo.productName, getStyleById(p.styleId).label]
          .join(' ')
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'name'
        ? a.name.localeCompare(b.name, 'id')
        : sort === 'oldest'
          ? a.updatedAt.localeCompare(b.updatedAt)
          : b.updatedAt.localeCompare(a.updatedAt),
    );

  // Direct create project without name modal — title updates automatically in Studio
  function startNewProject() {
    const created = createEmptyProject(`Proyek ${items.length + 1}`);
    const next = [created, ...items];
    saveLocalProjects(next, account.user_id);
    setItems(next);
    onNavigate(link(created.id));
  }

  function remove(p: ProjectData) {
    if (items.length <= 1) return;
    setDeleteTarget(p);
  }

  function confirmRemove() {
    if (!deleteTarget || items.length <= 1) return;
    const next = items.filter((item) => item.id !== deleteTarget.id);
    saveLocalProjects(next, account.user_id);
    setItems(next);
    setDeleteTarget(null);
  }

  const headerControls = (
    <div className="dash-header-right">
      <button
        type="button"
        className="dash-credit-badge"
        onClick={() => onOpenUpgrade('browse')}
        title={
          isUnlimitedCredits
            ? t('Kredit tanpa batas', 'Unlimited credits')
            : t('Sisa kredit export', 'Remaining export credits')
        }
      >
        <Coins className="size-4 text-[var(--website-primary)]" aria-hidden="true" />
        {isUnlimitedCredits ? (
          <InfinityIcon className="size-4" aria-label="Unlimited" />
        ) : (
          <span className="font-mono">{account.credits} credit</span>
        )}
      </button>

      <button
        type="button"
        className="dash-icon-btn size-9"
        title={t('Panduan & Tutorial', 'Guide & Tutorial')}
        aria-label={t('Panduan & Tutorial', 'Guide & Tutorial')}
        onClick={() => onNavigate(ROUTES.tutorial)}
      >
        <HelpCircle className="size-5" aria-hidden="true" />
      </button>

      <div ref={avatarMenuRef} className="relative">
        <button
          type="button"
          className="dash-avatar-btn"
          aria-expanded={avatarOpen}
          aria-label={t('Menu akun', 'Account menu')}
          onClick={() => setAvatarOpen((v) => !v)}
        >
          <span className="dash-avatar-circle" aria-hidden="true">
            {initials}
          </span>
        </button>

        {avatarOpen && (
          <div className="dash-avatar-popover" role="menu">
            <div className="dash-avatar-popover-head">
              <strong>{account.name || t('Akun', 'Account')}</strong>
              <span>{account.email}</span>
            </div>

            <div className="dash-avatar-popover-section">
              <button
                type="button"
                className="dash-popover-pref dash-popover-pref-btn"
                aria-label={t('Ganti bahasa ke English', 'Switch language to Bahasa Indonesia')}
                onClick={toggleLocale}
              >
                <span>{t('Bahasa', 'Language')}</span>
                <span className="dash-popover-pref-badge">{locale.toUpperCase()}</span>
              </button>
            </div>

            <div className="dash-avatar-popover-section">
              <button
                type="button"
                className="dash-popover-item danger"
                onClick={() => {
                  setAvatarOpen(false);
                  setLogoutConfirmOpen(true);
                }}
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span>{t('Keluar', 'Sign out')}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const projectsView = loading ? (
    <ProjectsGridSkeleton count={6} />
  ) : (
    <div className="dash-projects-view">
      <div className="dash-heading">
        <div>
          <p className="eyebrow">{t('Ruang kerja', 'Workspace')}</p>
          <h1>{t('Proyek saya', 'My projects')}</h1>
        </div>
        {items.length > 0 && (
          <button type="button" className="btn-primary studio-compact-btn" onClick={startNewProject}>
            <Plus className="size-4" aria-hidden="true" />
            <span>{t('Buat proyek baru', 'New project')}</span>
          </button>
        )}
      </div>

      {items.length > 0 ? (
        <>
          <div className="dash-tools">
            <div className="relative min-w-0">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                className="dash-search-input"
                type="search"
                aria-label={t('Cari proyek', 'Search projects')}
                placeholder={t('Cari nama, topik, atau gaya video', 'Search name, topic, or video style')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <SelectField
              ariaLabel={t('Tahap proyek', 'Project stage')}
              value={stage}
              onChange={setStage}
              options={[
                { value: '', label: t('Semua tahap', 'All stages') },
                { value: '1', label: t('Ide', 'Idea') },
                { value: '2', label: t('Narasi', 'Narration') },
                { value: '3', label: t('Suara', 'Voice') },
                { value: '4', label: t('Animasi', 'Animation') },
              ]}
            />
            <SelectField
              ariaLabel={t('Urutkan proyek', 'Sort projects')}
              value={sort}
              onChange={setSort}
              options={[
                { value: 'recent', label: t('Terakhir diubah', 'Last updated') },
                { value: 'oldest', label: t('Paling lama', 'Oldest') },
                { value: 'name', label: t('Nama A–Z', 'Name A–Z') },
              ]}
            />
          </div>

          <div className="dash-grid">
            {visible.map((p) => (
              <Card key={p.id} className="dash-card">
                <a
                  href={link(p.id)}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onNavigate(link(p.id));
                    }
                  }}
                >
                  <Cover project={p} />
                  <div className="dash-info">
                    <div className="dash-meta">
                      <span>{stages[p.step - 1]}</span>
                      <time dateTime={p.updatedAt}>
                        {Number.isFinite(Date.parse(p.updatedAt)) ? date.format(new Date(p.updatedAt)) : 'Draf'}
                      </time>
                    </div>
                    <h2>{p.name.trim() || 'Tanpa judul'}</h2>
                    <p>
                      {getStyleById(p.styleId).label} · {p.scenes.length} adegan ·{' '}
                      {Math.round(p.scenes.reduce((acc, s) => acc + s.duration, 0) || p.durationSec)} dtk
                    </p>
                    <div className="dash-progress" aria-hidden="true">
                      {stages.map((s, i) => {
                        const activeStep = Math.max(1, Math.min(4, Number(p.step) || 1));
                        return <i key={s} data-on={i + 1 <= activeStep} />;
                      })}
                    </div>
                    <strong>Lanjutkan proyek</strong>
                  </div>
                </a>
                {items.length > 1 && (
                  <button
                    type="button"
                    className="dash-delete-btn"
                    aria-label={'Hapus ' + p.name}
                    title={'Hapus ' + p.name}
                    onClick={() => remove(p)}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                )}
              </Card>
            ))}
          </div>

          {!visible.length && (
            <div className="dash-empty">
              <h2>Proyek tidak ditemukan</h2>
              <p className="muted">Coba ubah kata kunci atau filter tahap proyek.</p>
            </div>
          )}
        </>
      ) : (
        <div className="dash-empty">
          <h2>Mulai video pertamamu</h2>
          <p className="muted">Langsung masuk ke studio untuk memilih topik, naskah, atau gaya video.</p>
          <button type="button" className="btn-primary studio-compact-btn" onClick={startNewProject}>
            <Plus className="size-4" aria-hidden="true" />
            <span>Buat proyek pertama</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <AdminWorkspace
        role={role}
        defaultSection={initialRoute === 'projects' ? 'projects' : isAdmin ? 'dashboard' : 'projects'}
        account={account}
        projectsCount={items.length}
        projectsContent={projectsView}
        headerRight={headerControls}
        onNavigate={onNavigate}
        onOpenUpgrade={onOpenUpgrade}
        onLogout={onLogout}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t('Hapus proyek?', 'Delete project?')}
        description={t(
          `Proyek “${deleteTarget?.name.trim() || 'Tanpa judul'}” akan dihapus dari daftar proyek di perangkat ini.`,
          `Project “${deleteTarget?.name.trim() || 'Untitled'}” will be removed from this device.`,
        )}
        cancelLabel={t('Batal', 'Cancel')}
        confirmLabel={t('Hapus', 'Delete')}
        onConfirm={confirmRemove}
      />
      <ConfirmDialog
        open={logoutConfirmOpen}
        onOpenChange={setLogoutConfirmOpen}
        title={t('Keluar dari akun?', 'Sign out?')}
        description={t(
          'Sesi kamu di perangkat ini akan diakhiri. Pastikan semua perubahan sudah tersimpan.',
          'Your session on this device will end. Make sure all changes are saved.',
        )}
        cancelLabel={t('Batal', 'Cancel')}
        confirmLabel={t('Keluar', 'Sign out')}
        onConfirm={() => {
          setLogoutConfirmOpen(false);
          onLogout();
        }}
      />
    </>
  );
}
