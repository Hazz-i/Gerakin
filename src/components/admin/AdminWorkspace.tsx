import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  BarChart3,
  Bold,
  BookOpen,
  Code,
  Code2,
  Coins,
  Eye,
  FolderKanban,
  Globe,
  Heading2,
  Heading3,
  HelpCircle,
  Infinity as InfinityIcon,
  Italic,
  Lightbulb,
  List,
  LogOut,
  Menu,
  Pencil,
  Plug,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { AdminMcpSettingsPanel } from '@/components/admin/AdminMcpSettingsPanel';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { MarkdownContent } from '@/components/MarkdownContent';
import { SelectField } from '@/components/ui/select';
import { AdminOverviewSkeleton, ListRowsSkeleton } from '@/components/skeleton';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useToast } from '@/components/ToastProvider';
import { apiFetch, fetchPublicOffer } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { hasPermission, normalizeRole, type Permission } from '@/lib/rbac';
import { ROUTES } from '@/lib/routes';
import {
  DEFAULT_TUTORIAL_GUIDES,
  loadCachedTutorials,
  normalizeTutorialGuide,
  TUTORIAL_CACHE_KEY,
  type TutorialGuide,
} from '@/pages/TutorialPage';
import type { AccountInfo, PriceOffer } from '@/types/gerakin';

export type WorkspaceSectionKey =
  | 'dashboard'
  | 'projects'
  | 'users'
  | 'tutorials'
  | 'pricing'
  | 'mcp';

export interface AdminOverview {
  profiles: Array<{
    user_id: string;
    email: string;
    name: string;
    role: string;
    status: 'active' | 'disabled';
    plan_slug: string;
    credits: number;
    expires_at: string | null;
    created_at?: string | null;
    lastLoginIp?: string | null;
    last_login_ip?: string | null;
    keys: Array<{ provider: string; last4: string; status: string }>;
  }>;
  orders: Array<{
    id: string;
    user_id: string;
    plan_slug: string;
    amount: number;
    status: string;
    provider_transaction_ref: string;
    created_at: string;
  }>;
  feedback: Array<{
    id: string;
    email: string;
    kind: string;
    body: string;
    status: string;
    created_at: string;
  }>;
  usage_count: number;
}

interface AdminWorkspaceProps {
  role?: 'admin' | 'member';
  defaultSection?: WorkspaceSectionKey;
  account?: AccountInfo;
  projectsCount?: number;
  projectsContent?: React.ReactNode;
  headerRight?: React.ReactNode;
  onNavigate?: (hash: string) => void;
  onOpenUpgrade?: (reason: 'project' | 'browse') => void;
  onBackStudio?: () => void;
  onLogout?: () => void;
}

type NavItem = {
  id: WorkspaceSectionKey;
  labelId: string;
  labelEn: string;
  group: 'overview' | 'manage' | 'system';
  permission: Permission;
  Icon: React.ComponentType<{ className?: string }>;
};

const ADMIN_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', labelId: 'Dashboard', labelEn: 'Dashboard', group: 'overview', permission: 'admin:analytics', Icon: BarChart3 },
  { id: 'projects', labelId: 'Proyek', labelEn: 'Projects', group: 'manage', permission: 'projects:manage', Icon: FolderKanban },
  { id: 'users', labelId: 'Users', labelEn: 'Users', group: 'manage', permission: 'admin:users:manage', Icon: Users },
  { id: 'tutorials', labelId: 'Tutorial', labelEn: 'Tutorials', group: 'manage', permission: 'admin:tutorials:manage', Icon: BookOpen },
  { id: 'pricing', labelId: 'Harga & Credits', labelEn: 'Pricing & Credits', group: 'manage', permission: 'admin:pricing:manage', Icon: Coins },
  { id: 'mcp', labelId: 'MCP', labelEn: 'MCP', group: 'system', permission: 'admin:analytics', Icon: Plug },
];

const MEMBER_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', labelId: 'Dashboard', labelEn: 'Dashboard', group: 'overview', permission: 'dashboard:view', Icon: BarChart3 },
  { id: 'projects', labelId: 'Proyek', labelEn: 'Projects', group: 'manage', permission: 'projects:manage', Icon: FolderKanban },
  { id: 'tutorials', labelId: 'Tutorial / Guide', labelEn: 'Tutorial / Guide', group: 'manage', permission: 'tutorial:view', Icon: BookOpen },
  { id: 'pricing', labelId: 'Paket & Credits', labelEn: 'Plans & Credits', group: 'manage', permission: 'billing:view', Icon: Coins },
];

export const AdminWorkspace: React.FC<AdminWorkspaceProps> = ({
  role = 'admin',
  defaultSection = 'dashboard',
  account,
  projectsCount = 0,
  projectsContent,
  headerRight,
  onNavigate,
  onOpenUpgrade,
  onBackStudio,
  onLogout,
}) => {
  const { locale, setLocale, t } = useLocale();
  const { pushToast } = useToast();
  const resolvedRole = normalizeRole(account?.role || role);
  const isAdmin = resolvedRole === 'admin';
  const navItems = (isAdmin ? ADMIN_NAV_ITEMS : MEMBER_NAV_ITEMS).filter((item) =>
    hasPermission(resolvedRole, item.permission),
  );

  const [section, setSection] = useState<WorkspaceSectionKey>(defaultSection);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileScrolled, setMobileScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 4;
      setMobileScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Admin overview data
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(isAdmin);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');
  const [userSubTab, setUserSubTab] = useState<'profiles' | 'orders' | 'feedback'>('profiles');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Tutorial data & full-page rich editor state
  const [guides, setGuides] = useState<TutorialGuide[]>(loadCachedTutorials);
  const [loadingGuides, setLoadingGuides] = useState(true);
  const [loadingOffer, setLoadingOffer] = useState(true);
  const [guideEditorOpen, setGuideEditorOpen] = useState(false);
  const [guideEditorTab, setGuideEditorTab] = useState<'write' | 'split' | 'preview'>('split');
  const [editingGuide, setEditingGuide] = useState<TutorialGuide | null>(null);
  const [guideTitle, setGuideTitle] = useState('');
  const [guideCategory, setGuideCategory] = useState('');
  const [guideOrder, setGuideOrder] = useState<number>(1);
  const [guideDesc, setGuideDesc] = useState('');
  const [savingGuide, setSavingGuide] = useState(false);
  const guideTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Pricing & Credits modal states
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [creditModalUser, setCreditModalUser] = useState<AdminOverview['profiles'][number] | null>(null);
  const [creditDelta, setCreditDelta] = useState<number>(20);

  // Pricing & Credits state
  const [offer, setOffer] = useState<PriceOffer | null>(null);
  const [offerHeadline, setOfferHeadline] = useState('');
  const [offerShowPrice, setOfferShowPrice] = useState(false);
  const [offerLifetime, setOfferLifetime] = useState(299000);
  const [offerMonthly, setOfferMonthly] = useState(79000);
  const [offerWeekly, setOfferWeekly] = useState(29000);
  const [offerDaily, setOfferDaily] = useState(9000);
  const [savingPricing, setSavingPricing] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    run: () => void | Promise<void>;
  } | null>(null);

  const loadOverview = useCallback(() => {
    if (!isAdmin) return;
    setLoading(true);
    apiFetch<AdminOverview>('/api/admin/overview')
      .then(setOverview)
      .catch((err) => pushToast(err instanceof Error ? err.message : 'Gagal memuat data admin.', 'error'))
      .finally(() => setLoading(false));
  }, [isAdmin, pushToast]);

  useEffect(() => {
    if (isAdmin) loadOverview();
  }, [isAdmin, loadOverview]);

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
            // ignore
          }
        }
      })
      .catch(() => {
        // graceful fallback to cached/default guides
      })
      .finally(() => {
        if (active) setLoadingGuides(false);
      });

    fetchPublicOffer()
      .then((res) => {
        if (!active || !res.offer) return;
        setOffer(res.offer);
        setOfferHeadline(res.offer.headline || '');
        setOfferShowPrice(Boolean(res.offer.show_price));
        setOfferLifetime(res.offer.lifetime_price || 299000);
        setOfferMonthly(res.offer.monthly_price || 79000);
        setOfferWeekly(res.offer.weekly_price || 29000);
        setOfferDaily(res.offer.daily_price || 9000);
      })
      .catch(() => {
        // ignore if offer endpoint unavailable
      })
      .finally(() => {
        if (active) setLoadingOffer(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateUser = async (userId: string, patch: Record<string, unknown>) => {
    setBusyId(userId);
    try {
      await apiFetch('/api/admin/user/update', {
        method: 'POST',
        body: JSON.stringify({ user_id: userId, ...patch }),
      });
      pushToast('Data pengguna diperbarui.', 'success');
      loadOverview();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Gagal memperbarui pengguna.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const markOrderPaid = async (orderId: string) => {
    setBusyId(orderId);
    try {
      await apiFetch('/api/admin/order/mark-paid', {
        method: 'POST',
        body: JSON.stringify({ order_id: orderId }),
      });
      pushToast('Order ditandai lunas & paket aktif!', 'success');
      loadOverview();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Gagal menandai order.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const saveGuidesLocally = (next: TutorialGuide[]) => {
    setGuides(next);
    try {
      localStorage.setItem(TUTORIAL_CACHE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const openNewGuideEditor = () => {
    setEditingGuide(null);
    setGuideTitle('');
    setGuideCategory('Panduan');
    setGuideOrder(guides.length + 1);
    setGuideDesc('');
    setGuideEditorTab('split');
    setGuideEditorOpen(true);
  };

  const openEditGuideEditor = (g: TutorialGuide, fallbackOrder: number) => {
    setEditingGuide(g);
    setGuideTitle(g.title);
    setGuideCategory(g.category || '');
    setGuideOrder(g.order ?? fallbackOrder);
    setGuideDesc(g.description);
    setGuideEditorTab('split');
    setGuideEditorOpen(true);
  };

  const closeGuideEditor = () => {
    setGuideEditorOpen(false);
    setEditingGuide(null);
    setGuideTitle('');
    setGuideCategory('');
    setGuideDesc('');
  };

  const insertGuideMarkdown = (prefix: string, suffix = '', placeholder = '') => {
    const el = guideTextareaRef.current;
    if (!el) {
      setGuideDesc((prev) => `${prev}${prev.endsWith('\n') || !prev ? '' : '\n'}${prefix}${placeholder}${suffix}`);
      return;
    }
    const start = el.selectionStart ?? guideDesc.length;
    const end = el.selectionEnd ?? guideDesc.length;
    const selected = guideDesc.slice(start, end) || placeholder;
    const next = `${guideDesc.slice(0, start)}${prefix}${selected}${suffix}${guideDesc.slice(end)}`;
    setGuideDesc(next);
    requestAnimationFrame(() => {
      el.focus();
      const caretStart = start + prefix.length;
      const caretEnd = caretStart + selected.length;
      el.setSelectionRange(caretStart, caretEnd);
    });
  };

  const handleSaveGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = guideTitle.trim();
    const description = guideDesc.trim();
    if (!title || !description) return;
    setSavingGuide(true);
    const parsedOrder = Math.max(1, Math.round(Number(guideOrder) || guides.length + 1));
    const payload: TutorialGuide = editingGuide
      ? { ...editingGuide, title, order: parsedOrder, category: guideCategory.trim() || undefined, description }
      : {
          id: `guide-${Date.now().toString(36)}`,
          order: parsedOrder,
          category: guideCategory.trim() || 'Panduan',
          title,
          description,
        };
    const sortByOrder = (list: TutorialGuide[]) =>
      [...list].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    try {
      await apiFetch(
        editingGuide ? `/api/admin/tutorials/${encodeURIComponent(editingGuide.id)}` : '/api/admin/tutorials',
        {
          method: editingGuide ? 'PUT' : 'POST',
          body: JSON.stringify({
            ...payload,
            content: payload.description,
            summary: payload.description.slice(0, 180),
            sort_order: payload.order,
            published: true,
          }),
        },
      );
      const next = sortByOrder(
        editingGuide ? guides.map((g) => (g.id === editingGuide.id ? payload : g)) : [...guides, payload],
      );
      saveGuidesLocally(next);
      pushToast(editingGuide ? 'Panduan diperbarui.' : 'Panduan baru ditambahkan.', 'success');
    } catch {
      const next = sortByOrder(
        editingGuide ? guides.map((g) => (g.id === editingGuide.id ? payload : g)) : [...guides, payload],
      );
      saveGuidesLocally(next);
      pushToast('Tersimpan di perangkat (endpoint server belum aktif).', 'info');
    } finally {
      setSavingGuide(false);
      closeGuideEditor();
    }
  };

  const handleDeleteGuide = (guide: TutorialGuide) => {
    setConfirmAction({
      title: 'Hapus panduan?',
      description: `Panduan “${guide.title}” akan dihapus dari daftar tutorial.`,
      confirmLabel: 'Hapus',
      run: async () => {
        const next = guides.filter((g) => g.id !== guide.id);
        try {
          await apiFetch(`/api/admin/tutorials/${encodeURIComponent(guide.id)}`, { method: 'DELETE' });
          saveGuidesLocally(next.length ? next : DEFAULT_TUTORIAL_GUIDES);
          pushToast('Panduan dihapus.', 'success');
        } catch {
          saveGuidesLocally(next.length ? next : DEFAULT_TUTORIAL_GUIDES);
          pushToast('Panduan dihapus dari cache lokal.', 'info');
        }
      },
    });
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPricing(true);
    const patch = {
      code: offer?.code || 'default',
      headline: offerHeadline.trim(),
      show_price: offerShowPrice,
      lifetime_price: Math.max(0, Number(offerLifetime) || 0),
      monthly_price: Math.max(0, Number(offerMonthly) || 0),
      weekly_price: Math.max(0, Number(offerWeekly) || 0),
      daily_price: Math.max(0, Number(offerDaily) || 0),
    };
    try {
      await apiFetch('/api/admin/offer', {
        method: 'POST',
        body: JSON.stringify(patch),
      });
      setOffer((prev) => (prev ? { ...prev, ...patch } : prev));
      pushToast('Pengaturan harga & promo diperbarui.', 'success');
      setPricingModalOpen(false);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Endpoint update harga belum tersedia di server.',
        'info',
      );
    } finally {
      setSavingPricing(false);
    }
  };

  const paidOrders = useMemo(
    () => (overview?.orders || []).filter((o) => o.status === 'paid'),
    [overview],
  );
  const totalRevenue = useMemo(
    () => paidOrders.reduce((acc, o) => acc + o.amount, 0),
    [paidOrders],
  );
  const activePlansCount = useMemo(
    () => (overview?.profiles || []).filter((u) => u.plan_slug !== 'trial' && u.status === 'active').length,
    [overview],
  );
  const filteredUsers = useMemo(
    () =>
      (overview?.profiles || []).filter(
        (u) =>
          u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
          u.name.toLowerCase().includes(userSearch.toLowerCase()),
      ),
    [overview, userSearch],
  );

  const revenueBars = useMemo(() => {
    const map = new Map<string, { label: string; amount: number; count: number }>();
    for (const o of paidOrders) {
      const day = (o.created_at || '').slice(0, 10) || 'Lainnya';
      const prev = map.get(day) || { label: day.slice(5), amount: 0, count: 0 };
      prev.amount += o.amount;
      prev.count += 1;
      map.set(day, prev);
    }
    return [...map.values()].slice(-10);
  }, [paidOrders]);

  const maxBar = Math.max(1, ...revenueBars.map((b) => b.amount));

  const initials = (account?.name || account?.email || (isAdmin ? 'AD' : 'GR'))
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const tierLabel = (() => {
    const slug = (account?.plan_slug || '').toLowerCase();
    if (slug === 'lifetime') return 'Lifetime';
    if (slug === 'monthly') return t('Bulanan', 'Monthly');
    if (slug === 'weekly') return t('Mingguan', 'Weekly');
    if (slug === 'daily') return t('Harian', 'Daily');
    if (slug === 'credits') return t('Kredit', 'Credit');
    if (slug === 'trial' || slug === 'free') {
      return (account?.credits ?? 0) > 2 ? t('Kredit', 'Credit') : 'Trial';
    }
    if (isAdmin) return 'Lifetime';
    return account?.plan_label || 'Free';
  })();
  const isUnlimitedCredits = isAdmin || account?.plan_slug === 'lifetime';
  const daysLeft = account?.expires_at
    ? Math.max(0, Math.ceil((new Date(account.expires_at).getTime() - Date.now()) / 86400000))
    : null;

  const selectSection = (next: WorkspaceSectionKey) => {
    if (next === 'projects' && !projectsContent) {
      setMobileNavOpen(false);
      if (onBackStudio) onBackStudio();
      else onNavigate?.(ROUTES.projects);
      return;
    }
    setSection(next);
    setGuideEditorOpen(false);
    setSelectedUserId(null);
    setMobileNavOpen(false);
  };

  const overviewNav = navItems.filter((item) => item.group === 'overview');
  const manageNav = navItems.filter((item) => item.group === 'manage');
  const systemNav = navItems.filter((item) => item.group === 'system');

  const resolvedHeaderRight = headerRight || (
    <div className="dash-header-right">
      <button
        type="button"
        className="dash-icon-btn size-9"
        title={t('Panduan & Tutorial', 'Guide & Tutorials')}
        aria-label={t('Panduan & Tutorial', 'Guide & Tutorials')}
        onClick={() => (onNavigate ? onNavigate(ROUTES.tutorial) : setSection('tutorials'))}
      >
        <HelpCircle className="size-5" aria-hidden="true" />
      </button>
      {account && (
        <button
          type="button"
          className="dash-avatar-btn"
          title={account.name || account.email}
          aria-label={t('Menu akun', 'Account menu')}
          onClick={() => selectSection('dashboard')}
        >
          <span className="dash-avatar-circle" aria-hidden="true">
            {initials}
          </span>
        </button>
      )}
    </div>
  );

  return (
    <div className="admin-shell">
      {/* Mobile top bar */}
      <header className={`admin-mobile-bar ${mobileScrolled ? 'is-scrolled' : ''}`}>
        <button
          type="button"
          className="admin-brand-lockup border-0 bg-transparent p-0 text-inherit cursor-pointer"
          aria-label="Ke Dashboard"
          onClick={() => {
            selectSection('dashboard');
            setMobileNavOpen(false);
          }}
        >
          <span className="site-mark admin-brand-mark" aria-hidden="true">
            <Sparkles className="size-4" />
          </span>
          <strong className="text-sm font-bold tracking-tight">Gerakin</strong>
        </button>
        <div className="admin-mobile-right">
          {resolvedHeaderRight}
          <button
            type="button"
            className="admin-mobile-menu-btn"
            aria-label="Menu navigasi"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((v) => !v)}
          >
            {mobileNavOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </header>

      {/* Mobile backdrop */}
      {mobileNavOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          aria-label="Tutup sidebar"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Clean Solid Sidebar (Admin & Member) */}
      <aside className={`admin-sidebar ${mobileNavOpen ? 'is-open' : ''}`} aria-label="Navigasi workspace">
        <div className="admin-sidebar-brand">
          <button
            type="button"
            className="admin-brand-btn cursor-pointer"
            aria-label="Ke Dashboard"
            onClick={() => {
              selectSection('dashboard');
              setMobileNavOpen(false);
            }}
          >
            <span className="site-mark admin-brand-mark" aria-hidden="true">
              <Sparkles className="size-4" />
            </span>
            <span className="grid justify-items-start gap-0.5 min-w-0">
              <strong className="text-sm font-semibold leading-none tracking-tight text-[var(--website-ink)]">
                Gerakin
              </strong>
              <span className="admin-plan-pill">{tierLabel}</span>
            </span>
          </button>
          <ThemeToggle />
        </div>

        <nav className="admin-sidebar-nav" aria-label="Menu utama">
          <section className="admin-nav-group">
            <h2 className="admin-nav-heading">{t('RINGKASAN', 'OVERVIEW')}</h2>
            {overviewNav.map(({ id, labelId, labelEn, Icon }) => {
              const active = section === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`admin-nav-item ${active ? 'active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => selectSection(id)}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{t(labelId, labelEn)}</span>
                </button>
              );
            })}
          </section>

          <section className="admin-nav-group">
            <h2 className="admin-nav-heading">
              {isAdmin ? t('MANAJEMEN', 'MANAGEMENT') : t('RUANG KERJA', 'WORKSPACE')}
            </h2>
            {manageNav.map(({ id, labelId, labelEn, Icon }) => {
              const active = section === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`admin-nav-item ${active ? 'active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => selectSection(id)}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{t(labelId, labelEn)}</span>
                </button>
              );
            })}
          </section>

          {systemNav.length > 0 && (
            <section className="admin-nav-group">
              <h2 className="admin-nav-heading">{t('SISTEM', 'SYSTEM')}</h2>
              {systemNav.map(({ id, labelId, labelEn, Icon }) => {
                const active = section === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`admin-nav-item ${active ? 'active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => selectSection(id)}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span>{t(labelId, labelEn)}</span>
                  </button>
                );
              })}
            </section>
          )}
        </nav>

        {/* Footer Language Switcher + User Profile + Logout */}
        <div className="admin-sidebar-footer">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] px-3 py-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--website-muted)]">
              <Globe className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{t('Bahasa', 'Language')}</span>
            </span>
            <div
              role="group"
              aria-label={t('Pilih bahasa', 'Select language')}
              className="inline-grid grid-cols-2 gap-0.5 rounded-lg bg-[var(--website-surface)] p-0.5 border border-solid border-[var(--glass-border)]"
            >
              {(['id', 'en'] as const).map((code) => {
                const active = locale === code;
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={active}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase border-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--website-primary)] text-white'
                        : 'bg-transparent text-[var(--website-muted)] hover:text-[var(--website-ink)]'
                    }`}
                    onClick={() => setLocale(code)}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
          </div>

          {account && (
            <div className="admin-sidebar-user">
              <span className="dash-avatar-circle admin-sidebar-avatar" aria-hidden="true">
                {initials}
              </span>
              <div className="admin-sidebar-user-meta">
                <strong>{account.name || (isAdmin ? 'Admin' : 'Member')}</strong>
                <span>{account.email}</span>
              </div>
              {onLogout && (
                <button
                  type="button"
                  className="admin-logout-btn"
                  title={t('Keluar', 'Sign out')}
                  aria-label={t('Keluar', 'Sign out')}
                  onClick={() => {
                    setMobileNavOpen(false);
                    setConfirmAction({
                      title: t('Keluar dari akun?', 'Sign out?'),
                      description: t(
                        'Sesi kamu di perangkat ini akan diakhiri. Pastikan semua perubahan sudah tersimpan.',
                        'Your session on this device will end. Make sure all changes are saved.',
                      ),
                      confirmLabel: t('Keluar', 'Sign out'),
                      run: () => onLogout(),
                    });
                  }}
                >
                  <LogOut className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main-col">
        <div className="admin-topbar-desktop">
          <div className="admin-topbar-actions">{resolvedHeaderRight}</div>
        </div>

        <main key={section} className="admin-main-inner">
          {/* 1. DASHBOARD */}
          {section === 'dashboard' && isAdmin && (
            <div className="grid gap-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="m-0 text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
                  <p className="mt-1 mb-0 text-sm text-[var(--website-muted)]">
                    Ringkasan pengguna, transaksi, dan aktivitas studio Gerakin.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-glass studio-compact-btn"
                  disabled={loading}
                  onClick={loadOverview}
                >
                  <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>Muat ulang</span>
                </button>
              </div>

              {loading && !overview ? (
                <AdminOverviewSkeleton />
              ) : (
                <>
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan bisnis">
                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--website-muted)]">
                    <span>Total Pengguna</span>
                    <Users className="size-4" aria-hidden="true" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold tracking-tight">
                    {loading && !overview ? '…' : (overview?.profiles.length || 0).toLocaleString('id-ID')}
                  </div>
                  <div className="mt-1 text-xs text-[var(--website-muted)]">
                    {activePlansCount} paket berbayar aktif
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--website-muted)]">
                    <span>Transaksi Lunas</span>
                    <BarChart3 className="size-4" aria-hidden="true" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold tracking-tight">
                    {loading && !overview ? '…' : paidOrders.length.toLocaleString('id-ID')}
                  </div>
                  <div className="mt-1 text-xs text-[var(--website-muted)]">
                    Dari {overview?.orders.length || 0} total transaksi
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--website-muted)]">
                    <span>Total Omzet</span>
                    <Coins className="size-4" aria-hidden="true" />
                  </div>
                  <div className="mt-2 truncate font-display text-2xl font-bold tracking-tight text-[var(--website-primary)]">
                    {loading && !overview ? '…' : `Rp${totalRevenue.toLocaleString('id-ID')}`}
                  </div>
                  <div className="mt-1 text-xs text-[var(--website-muted)]">Pembayaran terkonfirmasi</div>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--website-muted)]">
                    <span>Event Pemakaian</span>
                    <FolderKanban className="size-4" aria-hidden="true" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold tracking-tight">
                    {loading && !overview ? '…' : (overview?.usage_count || 0).toLocaleString('id-ID')}
                  </div>
                  <div className="mt-1 text-xs text-[var(--website-muted)]">
                    {projectsCount} proyek di perangkat ini
                  </div>
                </Card>
              </section>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Tren Transaksi</CardTitle>
                    <CardDescription>Omzet harian berdasarkan transaksi lunas terakhir.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {revenueBars.length === 0 ? (
                      <p className="m-0 py-6 text-center text-sm text-[var(--website-muted)]">
                        Belum ada transaksi lunas untuk ditampilkan.
                      </p>
                    ) : (
                      <div className="flex h-36 items-end gap-2 pt-2">
                        {revenueBars.map((b) => (
                          <div key={b.label} className="flex flex-1 flex-col items-center gap-1.5">
                            <div
                              className="w-full max-w-[32px] rounded-t-md bg-[var(--website-primary)]/85 transition-all"
                              style={{ height: `${Math.max(8, Math.round((b.amount / maxBar) * 112))}px` }}
                              title={`${b.label}: Rp${b.amount.toLocaleString('id-ID')} (${b.count} order)`}
                            />
                            <span className="font-mono text-[10px] text-[var(--website-muted)]">{b.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Aktivitas Terbaru</CardTitle>
                    <CardDescription>Transaksi pending, feedback masuk, dan panduan aktif.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-2.5 text-sm">
                    <div className="flex items-center justify-between border-b border-[var(--glass-border)] pb-2.5">
                      <span className="text-[var(--website-muted)]">Transaksi menunggu konfirmasi</span>
                      <strong className="font-mono">
                        {(overview?.orders || []).filter((o) => o.status === 'pending').length}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between border-b border-[var(--glass-border)] pb-2.5">
                      <span className="text-[var(--website-muted)]">Feedback pengguna</span>
                      <strong className="font-mono">{overview?.feedback.length || 0}</strong>
                    </div>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-[var(--website-muted)]">Panduan tutorial aktif</span>
                      <strong className="font-mono">{guides.length}</strong>
                    </div>
                  </CardContent>
                </Card>
              </div>
                </>
              )}
            </div>
          )}

          {/* 1b. MEMBER DASHBOARD */}
          {section === 'dashboard' && !isAdmin && (
            <div className="grid gap-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="m-0 text-2xl font-semibold tracking-tight sm:text-3xl">
                    {t('Halo', 'Hello')}, {account?.name?.split(' ')[0] || t('Kreator', 'Creator')}
                  </h1>
                  <p className="mt-1 mb-0 text-sm text-[var(--website-muted)]">
                    {t(
                      'Ringkasan proyek, saldo kredit, dan masa aktif paketmu di Gerakin.',
                      'Summary of your projects, credit balance, and active plan on Gerakin.',
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-primary studio-compact-btn"
                  onClick={() => setSection('projects')}
                >
                  <FolderKanban className="size-4" aria-hidden="true" />
                  <span>{t('Lihat semua proyek', 'View all projects')}</span>
                </button>
              </div>

              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--website-muted)]">
                    <span>{t('Proyek Aktif', 'Active Projects')}</span>
                    <FolderKanban className="size-4" aria-hidden="true" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold tracking-tight">
                    {projectsCount}
                  </div>
                  <div className="mt-1 text-xs text-[var(--website-muted)]">
                    {t('Tersimpan otomatis', 'Auto-saved')}
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--website-muted)]">
                    <span>{t('Saldo Kredit', 'Credit Balance')}</span>
                    <Coins className="size-4" aria-hidden="true" />
                  </div>
                  <div className="mt-2 flex items-center gap-1 font-display text-2xl font-bold tracking-tight text-[var(--website-primary)]">
                    {isUnlimitedCredits ? <InfinityIcon className="size-6" /> : `${account?.credits ?? 0} credit`}
                  </div>
                  <div className="mt-1 text-xs text-[var(--website-muted)]">
                    {isUnlimitedCredits ? t('Tanpa batas', 'Unlimited') : t('Untuk export MP4', 'For MP4 exports')}
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--website-muted)]">
                    <span>{t('Paket Aktif', 'Active Plan')}</span>
                    <BarChart3 className="size-4" aria-hidden="true" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold tracking-tight">
                    {account?.plan_label || 'Free'}
                  </div>
                  <div className="mt-1 text-xs text-[var(--website-muted)]">
                    {daysLeft !== null
                      ? `${daysLeft} ${t('hari tersisa', 'days left')}`
                      : t('Aktif selamanya', 'Active permanently')}
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--website-muted)]">
                    <span>{t('Export Bulan Ini', 'Exports This Month')}</span>
                    <BookOpen className="size-4" aria-hidden="true" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold tracking-tight">
                    {account?.usage.exportsMonth ?? 0} / {account?.limits.exports_month ?? 0}
                  </div>
                  <div className="mt-1 text-xs text-[var(--website-muted)]">
                    {t('Render langsung di browser', 'Rendered locally in browser')}
                  </div>
                </Card>
              </section>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card className="p-5 grid gap-3">
                  <div className="flex items-center justify-between">
                    <strong className="text-sm">{t('Langkah cepat membuat video', 'Quick start guide')}</strong>
                    <button
                      type="button"
                      className="link-btn text-xs"
                      onClick={() => setSection('tutorials')}
                    >
                      {t('Buka panduan', 'Open guide')}
                    </button>
                  </div>
                  <div className="grid gap-2 text-sm text-[var(--website-muted)]">
                    {guides.slice(0, 3).map((g, idx) => (
                      <div key={g.id} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-bold text-[var(--website-primary)] pt-0.5">
                          0{idx + 1}
                        </span>
                        <span className="text-[var(--website-ink)]">{g.title}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-5 flex flex-col justify-between gap-4">
                  <div className="grid gap-1">
                    <strong className="text-sm">{t('Butuh kapasitas lebih besar?', 'Need more capacity?')}</strong>
                    <p className="m-0 text-xs leading-relaxed text-[var(--website-muted)]">
                      {t(
                        'Upgrade paket atau top-up kredit export kapan saja lewat QRIS instan.',
                        'Upgrade your plan or top up export credits anytime via instant QRIS.',
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn-primary studio-compact-btn"
                      onClick={() => onOpenUpgrade?.('browse')}
                    >
                      <Coins className="size-4" aria-hidden="true" />
                      <span>{t('Lihat Paket & Kredit', 'View Plans & Credits')}</span>
                    </button>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* 2. PROYEK */}
          {section === 'projects' && projectsContent}

          {/* 3. USERS (Admin only — List + Full-Page User Detail View ala YourClip) */}
          {section === 'users' && isAdmin && (() => {
            const selectedUser = selectedUserId
              ? (overview?.profiles || []).find((p) => p.user_id === selectedUserId) ?? null
              : null;

            const planNameMap: Record<string, string> = {
              trial: 'Credit',
              free: 'Credit',
              daily: 'Harian',
              weekly: 'Mingguan',
              monthly: 'Bulanan',
              lifetime: 'Lifetime',
              credits: 'Credit',
            };

            const formatDateTime = (iso?: string | null) => {
              if (!iso) return '—';
              const d = new Date(iso);
              if (Number.isNaN(d.getTime())) return '—';
              return new Intl.DateTimeFormat('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }).format(d);
            };

            if (selectedUser) {
              const userOrders = (overview?.orders || []).filter((o) => o.user_id === selectedUser.user_id);
              const userPaidOrders = userOrders.filter((o) => o.status === 'paid');
              const isUserBusy = busyId === selectedUser.user_id;
              const isUserUnlimited = selectedUser.role === 'admin' || selectedUser.plan_slug === 'lifetime';
              const userInitials = (selectedUser.name || selectedUser.email || '?')
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((p) => p[0])
                .join('')
                .toUpperCase();
              const statusText =
                selectedUser.status === 'disabled'
                  ? 'Nonaktif'
                  : selectedUser.plan_slug === 'lifetime'
                    ? 'Lifetime'
                    : 'Aktif';

              return (
                <div className="grid gap-6">
                  {/* Header Detail Pengguna */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="grid gap-3 min-w-0">
                      <nav
                        aria-label="Breadcrumb"
                        className="flex items-center gap-1.5 text-xs text-[var(--website-muted)]"
                      >
                        <button
                          type="button"
                          className="border-0 bg-transparent p-0 text-xs font-medium text-[var(--website-muted)] hover:text-[var(--website-ink)] cursor-pointer"
                          onClick={() => setSelectedUserId(null)}
                        >
                          Users
                        </button>
                        <span>/</span>
                        <span className="truncate font-semibold text-[var(--website-ink)]">
                          {selectedUser.name || selectedUser.email}
                        </span>
                      </nav>

                      <div className="flex items-center gap-4 min-w-0">
                        <span
                          className="inline-grid size-14 shrink-0 place-items-center rounded-full bg-[var(--website-primary)] text-lg font-bold text-white"
                          aria-hidden="true"
                        >
                          {userInitials}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h1 className="m-0 truncate text-2xl font-bold tracking-tight sm:text-3xl">
                              {selectedUser.name || 'Pengguna'}
                            </h1>
                            <span className="badge badge-gerak">
                              {selectedUser.role === 'admin' ? 'Admin' : 'Member'}
                            </span>
                          </div>
                          <p className="mt-1 mb-0 truncate text-sm text-[var(--website-muted)]">
                            {selectedUser.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-glass studio-compact-btn shrink-0"
                      onClick={() => setSelectedUserId(null)}
                    >
                      <span>Kembali ke pengguna</span>
                    </button>
                  </div>

                  {/* Card 1: Detail Akun */}
                  <Card className="p-5 sm:p-6 grid gap-5">
                    <div>
                      <h2 className="m-0 text-base font-semibold tracking-tight text-[var(--website-ink)]">
                        Detail akun
                      </h2>
                      <p className="mt-1 mb-0 text-xs text-[var(--website-muted)]">
                        Informasi paket aktif, saldo kredit, dan status akun pengguna.
                      </p>
                    </div>

                    <dl className="m-0 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="grid min-w-0 content-start gap-1.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-4">
                        <dt className="text-xs text-[var(--website-muted)]">Plan saat ini</dt>
                        <dd className="m-0 text-sm font-semibold text-[var(--website-ink)]">
                          {planNameMap[selectedUser.plan_slug] || selectedUser.plan_slug}
                        </dd>
                      </div>

                      <div className="grid min-w-0 content-start gap-1.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-4">
                        <dt className="text-xs text-[var(--website-muted)]">Status akun</dt>
                        <dd
                          className={`m-0 text-sm font-semibold ${
                            selectedUser.status === 'active'
                              ? 'text-[var(--website-primary)]'
                              : 'text-red-500'
                          }`}
                        >
                          {statusText}
                        </dd>
                      </div>

                      <div className="grid min-w-0 content-start gap-1.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-4">
                        <dt className="text-xs text-[var(--website-muted)]">Saldo kredit</dt>
                        <dd className="m-0 font-mono text-sm font-semibold text-[var(--website-ink)]">
                          {isUserUnlimited ? '∞ (Unlimited)' : `${selectedUser.credits} kredit`}
                        </dd>
                      </div>

                      <div className="grid min-w-0 content-start gap-1.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-4">
                        <dt className="text-xs text-[var(--website-muted)]">Bergabung</dt>
                        <dd className="m-0 text-sm font-semibold text-[var(--website-ink)]">
                          {formatDateTime(selectedUser.created_at)}
                        </dd>
                      </div>

                      <div className="grid min-w-0 content-start gap-1.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-4">
                        <dt className="text-xs text-[var(--website-muted)]">Transaksi berhasil</dt>
                        <dd className="m-0 font-mono text-sm font-semibold text-[var(--website-ink)]">
                          {userPaidOrders.length.toLocaleString('id-ID')} transaksi
                        </dd>
                      </div>

                      <div className="grid min-w-0 content-start gap-1.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-4">
                        <dt className="text-xs text-[var(--website-muted)]">IP Pengguna</dt>
                        <dd className="m-0">
                          <code className="break-all font-mono text-xs font-semibold text-[var(--website-ink)]">
                            {selectedUser.lastLoginIp || selectedUser.last_login_ip || '—'}
                          </code>
                        </dd>
                      </div>
                    </dl>

                    {/* Baris Aksi */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-0 pt-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs font-medium text-[var(--website-muted)]">Ubah Plan</span>
                        <SelectField
                          ariaLabel={`Ubah plan ${selectedUser.email}`}
                          size="sm"
                          className="min-w-[140px] whitespace-nowrap"
                          value={selectedUser.plan_slug === 'free' ? 'trial' : selectedUser.plan_slug}
                          disabled={isUserBusy}
                          onChange={(plan_slug) => void updateUser(selectedUser.user_id, { plan_slug })}
                          options={[
                            { value: 'trial', label: 'Credit' },
                            { value: 'daily', label: 'Harian' },
                            { value: 'weekly', label: 'Mingguan' },
                            { value: 'monthly', label: 'Bulanan' },
                            { value: 'lifetime', label: 'Lifetime' },
                            { value: 'credits', label: 'Kredit' },
                          ]}
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isUserBusy}
                          className="btn-glass studio-compact-btn"
                          onClick={() => {
                            setCreditModalUser(selectedUser);
                            setCreditDelta(20);
                          }}
                        >
                          <Coins className="size-3.5" aria-hidden="true" />
                          <span>Tambah Kredit</span>
                        </button>
                        <button
                          type="button"
                          disabled={isUserBusy}
                          className={
                            selectedUser.status === 'active'
                              ? 'btn-destructive studio-compact-btn'
                              : 'btn-primary studio-compact-btn'
                          }
                          onClick={() => {
                            if (selectedUser.status === 'active') {
                              setConfirmAction({
                                title: 'Nonaktifkan pengguna?',
                                description: `Akun ${selectedUser.email} tidak akan bisa mengakses Studio sampai diaktifkan kembali.`,
                                confirmLabel: 'Nonaktifkan',
                                run: () => updateUser(selectedUser.user_id, { status: 'disabled' }),
                              });
                            } else {
                              void updateUser(selectedUser.user_id, { status: 'active' });
                            }
                          }}
                        >
                          {selectedUser.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </div>
                    </div>
                  </Card>

                  {/* Card 2: Riwayat Transaksi Pengguna */}
                  <Card className="p-5 sm:p-6 grid gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="m-0 text-base font-semibold tracking-tight text-[var(--website-ink)]">
                          Riwayat pembelian
                        </h2>
                        <p className="mt-1 mb-0 text-xs text-[var(--website-muted)]">
                          Riwayat transaksi dan aktivasi paket pengguna ini.
                        </p>
                      </div>
                      <span className="badge font-mono">
                        {userOrders.length.toLocaleString('id-ID')} riwayat
                      </span>
                    </div>

                    {userOrders.length === 0 ? (
                      <p className="m-0 border-0 bg-transparent py-6 text-center text-sm text-[var(--website-muted)]">
                        Belum ada riwayat pembelian.
                      </p>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-solid border-[var(--glass-border)]">
                        <table className="w-full border-collapse text-sm min-w-[520px]">
                          <thead>
                            <tr className="bg-[var(--website-elevated)] text-left text-xs text-[var(--website-muted)]">
                              <th className="px-4 py-3 font-semibold">Paket / Item</th>
                              <th className="px-4 py-3 font-semibold">Jumlah</th>
                              <th className="px-4 py-3 font-semibold">Status</th>
                              <th className="px-4 py-3 font-semibold">Waktu</th>
                            </tr>
                          </thead>
                          <tbody>
                            {userOrders.map((o) => (
                              <tr key={o.id}>
                                <td className="px-4 py-3 font-medium">
                                  <div>{planNameMap[o.plan_slug] || o.plan_slug}</div>
                                  <div className="font-mono text-[11px] text-[var(--website-muted)]">
                                    {o.provider_transaction_ref}
                                  </div>
                                </td>
                                <td className="px-4 py-3 font-mono font-semibold">
                                  Rp{o.amount.toLocaleString('id-ID')}
                                </td>
                                <td className="px-4 py-3">
                                  <span
                                    className={`badge ${
                                      o.status === 'paid'
                                        ? 'badge-teal'
                                        : o.status === 'pending'
                                          ? 'badge-sunny'
                                          : 'badge-danger'
                                    }`}
                                  >
                                    {o.status === 'paid' ? 'Berhasil' : o.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-xs text-[var(--website-muted)]">
                                  {formatDateTime(o.created_at)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </Card>
                </div>
              );
            }

            return (
            <div className="grid gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="m-0 text-2xl font-semibold tracking-tight sm:text-3xl">Users</h1>
                  <p className="mt-1 mb-0 text-sm text-[var(--website-muted)]">
                    Kelola akun pengguna, kredit, transaksi, dan feedback.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {([
                    { id: 'profiles', label: `Pengguna (${overview?.profiles.length || 0})` },
                    { id: 'orders', label: `Transaksi (${overview?.orders.length || 0})` },
                    { id: 'feedback', label: `Feedback (${overview?.feedback.length || 0})` },
                  ] as const).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      className={`admin-subtab-btn ${userSubTab === tab.id ? 'active' : ''}`}
                      onClick={() => setUserSubTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {userSubTab === 'profiles' && (
                <div className="grid gap-3.5">
                  <input
                    className="field max-w-[360px] bg-transparent"
                    placeholder="Cari nama, email, atau role…"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                  />
                  {loading && !overview ? (
                    <ListRowsSkeleton count={4} />
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-surface)]">
                      <table className="w-full border-collapse text-sm min-w-[700px]">
                        <thead>
                          <tr className="border-b border-[var(--glass-border)] bg-[var(--website-elevated)] text-left text-xs text-[var(--website-muted)]">
                            <th className="px-4 py-3 font-semibold">Pengguna</th>
                            <th className="px-4 py-3 font-semibold">Paket</th>
                            <th className="px-4 py-3 font-semibold">Kredit</th>
                            <th className="px-4 py-3 font-semibold">Role</th>
                            <th className="px-4 py-3 font-semibold">Status</th>
                            <th className="px-4 py-3 font-semibold">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUsers.map((u) => {
                            const isBusy = busyId === u.user_id;
                            return (
                              <tr key={u.user_id} className="border-b border-[var(--glass-border)] last:border-b-0">
                                <td className="px-4 py-3">
                                  <button
                                    type="button"
                                    className="grid border-0 bg-transparent p-0 text-left cursor-pointer group"
                                    onClick={() => setSelectedUserId(u.user_id)}
                                  >
                                    <span className="font-semibold text-[var(--website-ink)] group-hover:text-[var(--website-primary)] transition-colors">
                                      {u.name}
                                    </span>
                                    <span className="text-xs text-[var(--website-muted)]">{u.email}</span>
                                  </button>
                                </td>
                                <td className="px-4 py-3">
                                  <SelectField
                                    ariaLabel={`Paket ${u.email}`}
                                    size="sm"
                                    className="min-w-[130px] whitespace-nowrap"
                                    value={u.plan_slug === 'free' ? 'trial' : u.plan_slug}
                                    disabled={isBusy}
                                    onChange={(plan_slug) => void updateUser(u.user_id, { plan_slug })}
                                    options={[
                                      { value: 'trial', label: 'Credit' },
                                      { value: 'daily', label: 'Harian' },
                                      { value: 'weekly', label: 'Mingguan' },
                                      { value: 'monthly', label: 'Bulanan' },
                                      { value: 'lifetime', label: 'Lifetime' },
                                      { value: 'credits', label: 'Kredit' },
                                    ]}
                                  />
                                </td>
                                <td className="px-4 py-3 font-mono">
                                  {u.role === 'admin' || u.plan_slug === 'lifetime' ? '∞' : u.credits}
                                </td>
                                <td className="px-4 py-3">
                                  <span className="badge badge-gerak">{u.role}</span>
                                </td>
                                <td className="px-4 py-3">
                                  <span className={`badge ${u.status === 'active' ? 'badge-teal' : 'badge-danger'}`}>
                                    {u.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      className="btn-glass studio-compact-btn"
                                      onClick={() => setSelectedUserId(u.user_id)}
                                    >
                                      <Eye className="size-3.5" aria-hidden="true" />
                                      <span>Detail</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      className={
                                        u.status === 'active'
                                          ? 'btn-destructive studio-compact-btn'
                                          : 'btn-primary studio-compact-btn'
                                      }
                                      onClick={() => {
                                        if (u.status === 'active') {
                                          setConfirmAction({
                                            title: 'Nonaktifkan pengguna?',
                                            description: `Akun ${u.email} tidak akan bisa mengakses Studio sampai diaktifkan kembali.`,
                                            confirmLabel: 'Nonaktifkan',
                                            run: () => updateUser(u.user_id, { status: 'disabled' }),
                                          });
                                        } else {
                                          void updateUser(u.user_id, { status: 'active' });
                                        }
                                      }}
                                    >
                                      {u.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {userSubTab === 'orders' && (
                <Card className="p-5">
                  {loading && !overview ? (
                    <ListRowsSkeleton count={3} />
                  ) : !overview?.orders.length ? (
                    <div className="text-sm text-[var(--website-muted)]">Belum ada transaksi.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-sm min-w-[560px]">
                        <thead>
                          <tr className="border-b border-[var(--glass-border)] text-left text-xs text-[var(--website-muted)]">
                            <th className="p-2.5 font-semibold">Ref</th>
                            <th className="p-2.5 font-semibold">Paket</th>
                            <th className="p-2.5 font-semibold">Nominal</th>
                            <th className="p-2.5 font-semibold">Status</th>
                            <th className="p-2.5 font-semibold">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {overview.orders.map((o) => (
                            <tr key={o.id} className="border-b border-[var(--glass-border)]">
                              <td className="p-2.5 font-mono text-xs">{o.provider_transaction_ref}</td>
                              <td className="p-2.5">{o.plan_slug}</td>
                              <td className="p-2.5 font-mono">Rp{o.amount.toLocaleString('id-ID')}</td>
                              <td className="p-2.5">
                                <span
                                  className={`badge ${
                                    o.status === 'paid'
                                      ? 'badge-teal'
                                      : o.status === 'pending'
                                        ? 'badge-sunny'
                                        : 'badge-danger'
                                  }`}
                                >
                                  {o.status}
                                </span>
                              </td>
                              <td className="p-2.5">
                                {o.status !== 'paid' && (
                                  <button
                                    type="button"
                                    disabled={busyId === o.id}
                                    className="btn-primary studio-compact-btn"
                                    onClick={() => void markOrderPaid(o.id)}
                                  >
                                    Tandai Lunas
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              )}

              {userSubTab === 'feedback' && (
                <Card className="p-5 grid gap-2.5">
                  {loading && !overview ? (
                    <ListRowsSkeleton count={3} />
                  ) : !overview?.feedback.length ? (
                    <div className="text-sm text-[var(--website-muted)]">Belum ada feedback masuk.</div>
                  ) : (
                    overview.feedback.map((f) => (
                      <div key={f.id} className="rounded-xl border border-[var(--glass-border)] p-3.5 grid gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="badge badge-gerak">{f.kind}</span>
                          <span className="text-xs text-[var(--website-muted)]">{f.email}</span>
                        </div>
                        <p className="m-0 text-sm leading-relaxed">{f.body}</p>
                      </div>
                    ))
                  )}
                </Card>
              )}
            </div>
            );
          })()}

          {/* 4. TUTORIAL (Admin manages with header button + full-page Rich Editor; Member reads) */}
          {section === 'tutorials' && (
            isAdmin && guideEditorOpen ? (
              <div className="grid gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="btn-glass studio-compact-btn"
                      onClick={closeGuideEditor}
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      <span>Kembali ke daftar panduan</span>
                    </button>
                    <div>
                      <h1 className="m-0 text-xl font-semibold tracking-tight sm:text-2xl">
                        {editingGuide ? 'Edit Panduan' : 'Tambah Panduan Baru'}
                      </h1>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="btn-glass studio-compact-btn"
                      onClick={closeGuideEditor}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      form="admin-guide-editor-form"
                      disabled={savingGuide || !guideTitle.trim() || !guideDesc.trim()}
                      className="btn-primary studio-compact-btn"
                    >
                      <Save className="size-4" aria-hidden="true" />
                      <span>{savingGuide ? 'Menyimpan…' : editingGuide ? 'Simpan perubahan' : 'Publikasikan'}</span>
                    </button>
                  </div>
                </div>

                <Card className="p-5 sm:p-6">
                  <form
                    id="admin-guide-editor-form"
                    className="grid gap-4"
                    onSubmit={(e) => void handleSaveGuide(e)}
                  >
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[1fr_1fr_110px]">
                      <label className="field-label">
                        Kategori
                        <input
                          className="field"
                          placeholder="Mis. Mulai cepat"
                          value={guideCategory}
                          onChange={(e) => setGuideCategory(e.target.value)}
                        />
                      </label>
                      <label className="field-label">
                        Judul panduan
                        <input
                          className="field"
                          required
                          placeholder="Judul langkah tutorial"
                          value={guideTitle}
                          onChange={(e) => setGuideTitle(e.target.value)}
                        />
                      </label>
                      <label className="field-label">
                        Urutan
                        <input
                          type="number"
                          min={1}
                          className="field font-mono"
                          value={guideOrder}
                          onChange={(e) => setGuideOrder(Math.max(1, Number(e.target.value) || 1))}
                        />
                      </label>
                    </div>

                    <div className="grid gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--glass-border)] bg-[var(--website-elevated)] px-2.5 py-2">
                        <div className="flex flex-wrap items-center gap-1" role="toolbar" aria-label="Toolbar format Markdown">
                          <button
                            type="button"
                            className="dash-icon-btn"
                            title="Heading 2 (##)"
                            aria-label="Heading 2"
                            onClick={() => insertGuideMarkdown('\n## ', '\n', 'Subjudul bagian')}
                          >
                            <Heading2 className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="dash-icon-btn"
                            title="Heading 3 (###)"
                            aria-label="Heading 3"
                            onClick={() => insertGuideMarkdown('\n### ', '\n', 'Poin detail')}
                          >
                            <Heading3 className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="dash-icon-btn"
                            title="Tebal (**bold**)"
                            aria-label="Tebal"
                            onClick={() => insertGuideMarkdown('**', '**', 'teks tebal')}
                          >
                            <Bold className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="dash-icon-btn"
                            title="Miring (*italic*)"
                            aria-label="Miring"
                            onClick={() => insertGuideMarkdown('*', '*', 'teks miring')}
                          >
                            <Italic className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="dash-icon-btn"
                            title="Inline Code (`code`)"
                            aria-label="Inline Code"
                            onClick={() => insertGuideMarkdown('`', '`', 'kode')}
                          >
                            <Code className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="dash-icon-btn"
                            title="Code Block (```)"
                            aria-label="Code Block"
                            onClick={() => insertGuideMarkdown('\n```txt\n', '\n```\n', 'Contoh prompt atau perintah')}
                          >
                            <Code2 className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="dash-icon-btn"
                            title="Daftar (- item)"
                            aria-label="Daftar"
                            onClick={() => insertGuideMarkdown('\n- ', '', 'Langkah pertama')}
                          >
                            <List className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="dash-icon-btn"
                            title="Tip / Callout (> [!TIP])"
                            aria-label="Tip atau Callout"
                            onClick={() => insertGuideMarkdown('\n> [!TIP] ', '\n', 'Tips penting untuk pengguna')}
                          >
                            <Lightbulb className="size-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1" role="tablist" aria-label="Tampilan editor">
                          {([
                            { id: 'write', label: 'Tulis' },
                            { id: 'split', label: 'Split' },
                            { id: 'preview', label: 'Preview' },
                          ] as const).map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              role="tab"
                              aria-selected={guideEditorTab === m.id}
                              className={`admin-subtab-btn ${guideEditorTab === m.id ? 'active' : ''}`}
                              onClick={() => setGuideEditorTab(m.id)}
                            >
                              {m.id === 'preview' && <Eye className="size-3.5" aria-hidden="true" />}
                              <span>{m.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div
                        className={
                          guideEditorTab === 'split'
                            ? 'grid grid-cols-1 gap-4 lg:grid-cols-2'
                            : 'grid grid-cols-1'
                        }
                      >
                        {guideEditorTab !== 'preview' && (
                          <textarea
                            ref={guideTextareaRef}
                            rows={14}
                            required
                            className="textarea font-mono text-[13px] leading-relaxed"
                            placeholder="Tulis panduan dengan Markdown (## Subjudul, **tebal**, `kode`, - daftar, > [!TIP] tips)…"
                            value={guideDesc}
                            onChange={(e) => setGuideDesc(e.target.value)}
                          />
                        )}
                        {guideEditorTab !== 'write' && (
                          <div className="min-h-[300px] rounded-xl border border-[var(--glass-border)] bg-[var(--website-surface)] p-4 sm:p-5">
                            <div className="mb-3 flex items-center justify-between border-b border-[var(--glass-border)] pb-2 text-xs text-[var(--website-muted)]">
                              <span className="font-semibold uppercase tracking-wider">Preview Artikel</span>
                              {guideCategory.trim() && <span>{guideCategory.trim()}</span>}
                            </div>
                            {guideTitle.trim() && (
                              <h2 className="mt-0 mb-3 text-lg font-bold tracking-tight text-[var(--website-ink)]">
                                {guideTitle.trim()}
                              </h2>
                            )}
                            {guideDesc.trim() ? (
                              <MarkdownContent content={guideDesc} />
                            ) : (
                              <p className="m-0 text-sm text-[var(--website-muted)]">
                                Pratinjau konten Markdown akan muncul di sini saat kamu mulai menulis.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </form>
                </Card>
              </div>
            ) : (
              <div className="grid gap-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="m-0 text-2xl font-semibold tracking-tight sm:text-3xl">
                      {isAdmin ? 'Tutorial' : t('Tutorial / Guide', 'Tutorial / Guide')}
                    </h1>
                    <p className="mt-1 mb-0 text-sm text-[var(--website-muted)]">
                      {isAdmin
                        ? 'Kelola panduan yang tampil di halaman Tutorial pengguna.'
                        : 'Panduan langkah demi langkah membuat video animasi di Gerakin.'}
                    </p>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      className="btn-primary studio-compact-btn"
                      onClick={openNewGuideEditor}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      <span>Tambah panduan</span>
                    </button>
                  )}
                </div>

                <div className="grid gap-3 content-start">
                  {loadingGuides ? (
                    <ListRowsSkeleton count={3} />
                  ) : (
                    guides.map((g, idx) => (
                      <Card key={g.id} className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3.5 min-w-0">
                            <span className="font-mono text-lg sm:text-xl font-bold tabular-nums leading-none text-[var(--website-primary)] pt-0.5 shrink-0">
                              {String(g.order ?? idx + 1).padStart(2, '0')}
                            </span>
                            <div className="grid gap-1.5 min-w-0">
                              {g.category && (
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--website-muted)] leading-none">
                                  {g.category}
                                </span>
                              )}
                              <h3 className="m-0 text-base font-semibold leading-snug text-[var(--website-ink)]">
                                {g.title}
                              </h3>
                              <MarkdownContent
                                content={g.description}
                                compact
                                className="text-sm font-normal leading-relaxed text-[var(--website-muted)]"
                              />
                            </div>
                          </div>
                          {isAdmin && (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                className="dash-icon-btn"
                                title="Edit panduan"
                                aria-label="Edit panduan"
                                onClick={() => openEditGuideEditor(g, idx + 1)}
                              >
                                <Pencil className="size-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                className="inline-flex size-9 items-center justify-center rounded-full border border-solid border-red-600 bg-red-600 text-white cursor-pointer transition-colors hover:bg-red-700 hover:border-red-700"
                                title="Hapus panduan"
                                aria-label="Hapus panduan"
                                onClick={() => handleDeleteGuide(g)}
                              >
                                <Trash2 className="size-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            )
          )}

          {/* 5. HARGA & CREDITS (Admin edits via clean modals; Member views & upgrades) */}
          {section === 'pricing' && isAdmin && (
            <div className="grid gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="m-0 text-2xl font-semibold tracking-tight sm:text-3xl">Harga &amp; Credits</h1>
                  <p className="mt-1 mb-0 text-sm text-[var(--website-muted)]">
                    Ringkasan harga paket, status promo landing, paket kredit, dan saldo pengguna.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-primary studio-compact-btn"
                  onClick={() => setPricingModalOpen(true)}
                >
                  <span>Edit Harga &amp; Promo</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Ringkasan Konfigurasi Harga & Promo */}
                <Card className="p-5 grid gap-4 content-start">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong className="text-sm">Konfigurasi Harga &amp; Promo</strong>
                      <p className="mt-0.5 mb-0 text-xs text-[var(--website-muted)]">
                        {offerHeadline.trim() || 'Promo akses penuh Gerakin'}
                      </p>
                    </div>
                    <span className={`badge ${offerShowPrice ? 'badge-teal' : 'badge-sunny'}`}>
                      {offerShowPrice ? 'Tampil di landing' : 'Tersembunyi'}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[var(--glass-border)] text-left text-xs text-[var(--website-muted)]">
                          <th className="py-2 pr-3 font-semibold">Paket</th>
                          <th className="py-2 text-right font-semibold">Harga</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { label: 'Bulanan', price: offerMonthly },
                          { label: 'Mingguan', price: offerWeekly },
                          { label: 'Harian', price: offerDaily },
                        ].map((row) => (
                          <tr key={row.label} className="border-b border-[var(--glass-border)] last:border-b-0">
                            <td className="py-2.5 pr-3 font-medium">{row.label}</td>
                            <td className="py-2.5 text-right font-mono font-semibold">
                              Rp{row.price.toLocaleString('id-ID')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>

                {/* Paket Kredit */}
                <Card className="p-5 grid gap-3.5 content-start">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm">Paket Kredit</strong>
                    <span className="text-xs text-[var(--website-muted)]">
                      {offer?.credit_packs?.length || 0} paket aktif
                    </span>
                  </div>
                  {loadingOffer ? (
                    <ListRowsSkeleton count={3} />
                  ) : offer?.credit_packs?.length ? (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-[var(--glass-border)] text-left text-xs text-[var(--website-muted)]">
                            <th className="py-2 pr-3 font-semibold">Paket</th>
                            <th className="py-2 px-2 text-right font-semibold">Kredit</th>
                            <th className="py-2 pl-2 text-right font-semibold">Harga</th>
                          </tr>
                        </thead>
                        <tbody>
                          {offer.credit_packs.map((pack) => (
                            <tr key={pack.slug} className="border-b border-[var(--glass-border)] last:border-b-0">
                              <td className="py-2.5 pr-3 font-medium">
                                <span className="inline-flex items-center gap-2">
                                  <Coins className="size-3.5 text-[var(--website-primary)]" aria-hidden="true" />
                                  {pack.label}
                                </span>
                              </td>
                              <td className="py-2.5 px-2 text-right font-mono text-xs text-[var(--website-muted)]">
                                {pack.credits} kr
                              </td>
                              <td className="py-2.5 pl-2 text-right font-mono font-semibold">
                                Rp{pack.price_idr.toLocaleString('id-ID')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="m-0 text-xs text-[var(--website-muted)]">
                      Data paket kredit akan tampil otomatis dari konfigurasi penawaran aktif.
                    </p>
                  )}
                </Card>
              </div>

              {/* Tabel Saldo Kredit Pengguna */}
              <Card className="p-5 grid gap-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong className="text-sm">Saldo Kredit Pengguna</strong>
                    <p className="mt-0.5 mb-0 text-xs text-[var(--website-muted)]">
                      Kelola saldo kredit tiap akun lewat modal top-up cepat.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[var(--website-muted)]">
                    {(overview?.profiles || []).length} akun
                  </span>
                </div>

                {loading && !overview ? (
                  <ListRowsSkeleton count={4} />
                ) : !(overview?.profiles || []).length ? (
                  <p className="m-0 text-xs text-[var(--website-muted)]">Belum ada data pengguna.</p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-solid border-[var(--glass-border)]">
                    <table className="w-full border-collapse text-sm min-w-[580px]">
                      <thead>
                        <tr className="border-b border-[var(--glass-border)] bg-[var(--website-elevated)] text-left text-xs text-[var(--website-muted)]">
                          <th className="px-4 py-3 font-semibold">Email</th>
                          <th className="px-4 py-3 font-semibold">Role</th>
                          <th className="px-4 py-3 font-semibold">Status</th>
                          <th className="px-4 py-3 text-right font-semibold">Saldo</th>
                          <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(overview?.profiles || []).map((u) => (
                          <tr key={u.user_id} className="border-b border-[var(--glass-border)] last:border-b-0">
                            <td className="px-4 py-3">
                              <div className="font-medium">{u.email}</div>
                              {u.name && <div className="text-xs text-[var(--website-muted)]">{u.name}</div>}
                            </td>
                            <td className="px-4 py-3">
                              <span className="badge badge-gerak">{u.role}</span>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`badge ${u.status === 'active' ? 'badge-teal' : 'badge-danger'}`}>
                                {u.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right font-mono font-semibold">
                              {u.role === 'admin' || u.plan_slug === 'lifetime' ? (
                                <span className="inline-flex items-center justify-end gap-1 text-[var(--website-primary)]">
                                  <InfinityIcon className="size-4" aria-hidden="true" />
                                </span>
                              ) : (
                                `${u.credits} kr`
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              {u.role !== 'admin' ? (
                                <button
                                  type="button"
                                  disabled={busyId === u.user_id}
                                  className="btn-glass studio-compact-btn"
                                  onClick={() => {
                                    setCreditModalUser(u);
                                    setCreditDelta(20);
                                  }}
                                >
                                  <Coins className="size-3.5" aria-hidden="true" />
                                  <span>Top-up</span>
                                </button>
                              ) : (
                                <span className="text-xs text-[var(--website-muted)]">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}

          {section === 'pricing' && !isAdmin && (
            <div className="grid gap-5">
              <div>
                <h1 className="m-0 text-2xl font-semibold tracking-tight sm:text-3xl">
                  {t('Paket & Credits', 'Plans & Credits')}
                </h1>
                <p className="mt-1 mb-0 text-sm text-[var(--website-muted)]">
                  {t('Kelola langganan dan isi ulang kredit export MP4 via QRIS.', 'Manage your subscription and top up MP4 export credits via QRIS.')}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card className="p-5 grid gap-3">
                  <strong className="text-sm">{t('Status Akun Saat Ini', 'Current Account Status')}</strong>
                  <div className="grid gap-2 text-sm">
                    <div className="flex items-center justify-between border-b border-[var(--glass-border)] pb-2">
                      <span className="text-[var(--website-muted)]">{t('Paket', 'Plan')}</span>
                      <strong>{account?.plan_label || 'Free'}</strong>
                    </div>
                    <div className="flex items-center justify-between border-b border-[var(--glass-border)] pb-2">
                      <span className="text-[var(--website-muted)]">{t('Sisa kredit', 'Credits')}</span>
                      <strong className="font-mono">
                        {isUnlimitedCredits ? '∞' : `${account?.credits ?? 0} credit`}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--website-muted)]">{t('Proyek', 'Projects')}</span>
                      <strong className="font-mono">
                        {projectsCount} ({t('Tanpa batas', 'Unlimited')})
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-primary studio-compact-btn mt-1 justify-center"
                    onClick={() => onOpenUpgrade?.('browse')}
                  >
                    <Coins className="size-4" aria-hidden="true" />
                    <span>{t('Upgrade Paket / Beli Kredit (QRIS)', 'Upgrade Plan / Buy Credits (QRIS)')}</span>
                  </button>
                </Card>

                <Card className="p-5 grid gap-3">
                  <strong className="text-sm">{t('Pilihan Paket Kredit', 'Credit Packs')}</strong>
                  {offer?.credit_packs?.length ? (
                    <div className="grid gap-2">
                      {offer.credit_packs.map((pack) => (
                        <div
                          key={pack.slug}
                          className="flex items-center justify-between rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-sm"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Coins className="size-4 text-[var(--website-primary)]" aria-hidden="true" />
                            <strong>{pack.label}</strong>
                            <span className="font-mono text-xs text-[var(--website-muted)]">{pack.credits} kr</span>
                          </span>
                          <span className="font-mono font-semibold">
                            Rp{pack.price_idr.toLocaleString('id-ID')}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="m-0 text-xs text-[var(--website-muted)]">
                      Klik tombol Upgrade Paket untuk melihat pilihan paket &amp; harga terbaru.
                    </p>
                  )}
                </Card>
              </div>
            </div>
          )}
          {section === 'mcp' && isAdmin && <AdminMcpSettingsPanel />}
        </main>
      </div>

      {/* Modal Edit Harga & Promo */}
      {pricingModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="modal-overlay confirm-dialog-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-pricing-modal-title"
            style={{ zIndex: 9999 }}
            onClick={() => setPricingModalOpen(false)}
          >
            <div className="confirm-dialog-card" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
              <div className="confirm-dialog-head">
                <div className="confirm-dialog-copy">
                  <h2 id="admin-pricing-modal-title">Edit Harga &amp; Promo</h2>
                  <p>Atur harga paket langganan dan tampilan banner promo di halaman landing.</p>
                </div>
                <button
                  type="button"
                  className="confirm-dialog-close"
                  aria-label="Tutup modal"
                  onClick={() => setPricingModalOpen(false)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <form className="grid gap-3.5" onSubmit={(e) => void handleSavePricing(e)}>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--website-ink)]">
                  <input
                    type="checkbox"
                    checked={offerShowPrice}
                    onChange={(e) => setOfferShowPrice(e.target.checked)}
                  />
                  <span>Tampilkan promo di landing</span>
                </label>

                <label className="field-label">
                  Headline promo
                  <input
                    className="field"
                    value={offerHeadline}
                    onChange={(e) => setOfferHeadline(e.target.value)}
                    placeholder="Promo akses penuh Gerakin"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="field-label">
                    Bulanan (Rp)
                    <input
                      type="number"
                      className="field font-mono"
                      value={offerMonthly}
                      onChange={(e) => setOfferMonthly(Number(e.target.value))}
                    />
                  </label>
                  <label className="field-label">
                    Mingguan (Rp)
                    <input
                      type="number"
                      className="field font-mono"
                      value={offerWeekly}
                      onChange={(e) => setOfferWeekly(Number(e.target.value))}
                    />
                  </label>
                  <label className="field-label">
                    Harian (Rp)
                    <input
                      type="number"
                      className="field font-mono"
                      value={offerDaily}
                      onChange={(e) => setOfferDaily(Number(e.target.value))}
                    />
                  </label>
                </div>

                <div className="confirm-dialog-footer">
                  <button
                    type="button"
                    className="btn-glass confirm-dialog-btn"
                    onClick={() => setPricingModalOpen(false)}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingPricing}
                    className="btn-primary confirm-dialog-btn"
                  >
                    <Save size={14} aria-hidden="true" />
                    <span>{savingPricing ? 'Menyimpan…' : 'Simpan pengaturan'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* Modal Top-up Kredit Pengguna */}
      {creditModalUser &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="modal-overlay confirm-dialog-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-credit-modal-title"
            style={{ zIndex: 9999 }}
            onClick={() => setCreditModalUser(null)}
          >
            <div className="confirm-dialog-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
              <div className="confirm-dialog-head">
                <div className="confirm-dialog-copy">
                  <h2 id="admin-credit-modal-title">Top-up Kredit Pengguna</h2>
                  <p>
                    <strong>{creditModalUser.email}</strong> · saldo saat ini{' '}
                    <span className="font-mono font-semibold">{creditModalUser.credits} kr</span>
                  </p>
                </div>
                <button
                  type="button"
                  className="confirm-dialog-close"
                  aria-label="Tutup modal"
                  onClick={() => setCreditModalUser(null)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="grid gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {[10, 20, 50, 100].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      className={`admin-subtab-btn ${creditDelta === amt ? 'active' : ''}`}
                      onClick={() => setCreditDelta(amt)}
                    >
                      +{amt} kr
                    </button>
                  ))}
                </div>
                <label className="field-label">
                  Jumlah kredit ditambahkan
                  <input
                    type="number"
                    min={1}
                    className="field font-mono"
                    value={creditDelta}
                    onChange={(e) => setCreditDelta(Math.max(1, Number(e.target.value) || 0))}
                  />
                </label>
                <p className="m-0 text-xs text-[var(--website-muted)]">
                  Saldo baru setelah top-up:{' '}
                  <strong className="font-mono text-[var(--website-ink)]">
                    {creditModalUser.credits + Math.max(0, creditDelta)} kr
                  </strong>
                </p>
              </div>

              <div className="confirm-dialog-footer">
                <button
                  type="button"
                  className="btn-glass confirm-dialog-btn"
                  onClick={() => setCreditModalUser(null)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={busyId === creditModalUser.user_id || creditDelta <= 0}
                  className="btn-primary confirm-dialog-btn"
                  onClick={() => {
                    const target = creditModalUser;
                    const delta = Math.max(1, creditDelta);
                    const nextCredits = target.credits + delta;
                    setCreditModalUser(null);
                    setConfirmAction({
                      title: `Tambahkan +${delta} kredit?`,
                      description: `Saldo kredit untuk ${target.name || target.email} (${target.email}) akan bertambah dari ${target.credits} menjadi ${nextCredits} kredit.`,
                      confirmLabel: `Tambah +${delta} Kredit`,
                      destructive: false,
                      run: () => updateUser(target.user_id, { credits: nextCredits }),
                    });
                  }}
                >
                  <Coins size={14} aria-hidden="true" />
                  <span>Lanjutkan</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null);
        }}
        title={confirmAction?.title || 'Konfirmasi'}
        description={confirmAction?.description || ''}
        confirmLabel={confirmAction?.confirmLabel || 'Lanjutkan'}
        destructive={confirmAction?.destructive ?? true}
        onConfirm={async () => {
          const action = confirmAction;
          setConfirmAction(null);
          await action?.run();
        }}
      />
    </div>
  );
};
