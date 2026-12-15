import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  HelpCircle,
  Infinity as InfinityIcon,
  LayoutDashboard,
  LogOut,
  Plug,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { AiConnectionOnboarding } from './AiConnectionOnboarding';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useLocale } from '@/lib/i18n';
import { useMcpStatus } from '@/hooks/useMcpStatus';
import { hasPermission, normalizeRole } from '@/lib/rbac';
import { ROUTES } from '@/lib/routes';
import type { AccountInfo } from '@/types/gerakin';

interface StudioHeaderProps {
  projectName: string;
  account: AccountInfo;
  accountMenuOpen: boolean;
  onToggleAccountMenu: () => void;
  onCloseAccountMenu: () => void;
  onOpenUpgrade: (reason: 'project' | 'export' | 'expired' | 'browse' | 'custom_style') => void;
  onNavigate: (hash: string) => void;
  onOpenKeys: () => void;
  onLogout: () => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  projectName,
  account,
  accountMenuOpen,
  onToggleAccountMenu,
  onCloseAccountMenu,
  onOpenUpgrade,
  onNavigate,
  onOpenKeys,
  onLogout,
}) => {
  const { locale, toggleLocale, t } = useLocale();
  const { onboardingOpen: aiSetupOpen, setOnboardingOpen: setAiSetupOpen } = useMcpStatus();
  const menuWrapRef = useRef<HTMLDivElement | null>(null);
  const avatarRef = useRef<HTMLButtonElement>(null);
  const aiSetupRef = useRef<HTMLButtonElement>(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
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

  useEffect(() => {
    if (!accountMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        onCloseAccountMenu();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseAccountMenu();
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [accountMenuOpen, onCloseAccountMenu]);

  const role = normalizeRole(account.role);
  const isAdmin = role === 'admin';
  const canViewAdmin = hasPermission(role, 'admin:analytics');
  const isUnlimitedCredits = isAdmin || account.plan_slug === 'lifetime';
  const displayName = account.name || account.email || t('Akun', 'Account');
  const accountInitials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <header className={`studio-topbar ${mobileScrolled ? 'is-scrolled' : ''}`.trim()}>
      <div className="studio-topbar-left">
        <button
          type="button"
          className="studio-back-btn"
          onClick={() => onNavigate(ROUTES.projects)}
          aria-label="Kembali ke Proyek"
          title="Kembali ke Proyek"
        >
          <ArrowLeft size={16} />
        </button>
        <span className="studio-topbar-sep" aria-hidden="true" />
        <h1 className="studio-project-title" title={projectName}>
          {projectName.trim() || 'Tanpa judul'}
        </h1>
      </div>

      <div className="studio-topbar-right">
        <button
          ref={aiSetupRef}
          type="button"
          className="studio-ai-setup-trigger !hidden lg:!inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-full border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)] text-[var(--website-ink)] text-xs font-semibold cursor-pointer transition-colors hover:border-[var(--glass-border-hover)] hover:bg-[var(--website-subtle-hover)]"
          aria-haspopup="dialog"
          onClick={() => setAiSetupOpen(true)}
        >
          <Plug size={14} aria-hidden="true" />
          <span>{t('Hubungkan AI', 'Connect AI')}</span>
        </button>
        <button
          type="button"
          className="studio-credit-pill"
          onClick={() => onOpenUpgrade('browse')}
          title={
            isUnlimitedCredits
              ? t('Kredit tanpa batas', 'Unlimited credits')
              : t('Sisa kredit export — klik untuk top-up', 'Remaining export credits — click to top up')
          }
        >
          <Coins size={13} aria-hidden="true" />
          {isUnlimitedCredits ? (
            <InfinityIcon size={14} aria-label="Unlimited" />
          ) : (
            <span className="font-mono">{account.credits} credit</span>
          )}
        </button>

        <button
          type="button"
          className="studio-guide-btn size-9 !hidden lg:!inline-grid"
          title={t('Panduan & Tutorial', 'Guide & Tutorial')}
          aria-label={t('Panduan & Tutorial', 'Guide & Tutorial')}
          onClick={() => onNavigate(ROUTES.tutorial)}
        >
          <HelpCircle className="size-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          className="studio-guide-btn size-9 !inline-grid lg:!hidden"
          title={t('Hubungkan AI (MCP)', 'Connect AI (MCP)')}
          aria-label={t('Hubungkan AI (MCP)', 'Connect AI (MCP)')}
          aria-haspopup="dialog"
          onClick={() => setAiSetupOpen(true)}
        >
          <Plug className="size-4" aria-hidden="true" />
        </button>

        <ThemeToggle />

        <div ref={menuWrapRef} className="studio-avatar-wrap">
          <button
            ref={avatarRef}
            type="button"
            className="studio-avatar-only"
            aria-label={t('Menu akun', 'Account menu')}
            aria-expanded={accountMenuOpen}
            onClick={onToggleAccountMenu}
          >
            <span className="studio-avatar-circle" aria-hidden="true">
              {accountInitials}
            </span>
          </button>

          {accountMenuOpen && (
            <div className="dash-avatar-popover" role="menu">
              <div className="dash-avatar-popover-head">
                <strong>{displayName}</strong>
                <span>{account.email}</span>
              </div>

              <div className="dash-avatar-popover-section">
                <button
                  type="button"
                  className="dash-popover-item"
                  onClick={() => {
                    onCloseAccountMenu();
                    onNavigate(ROUTES.dashboard);
                  }}
                >
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  <span>{t('Dashboard', 'Dashboard')}</span>
                </button>
                {canViewAdmin && (
                  <button
                    type="button"
                    className="dash-popover-item"
                    onClick={() => {
                      onCloseAccountMenu();
                      onNavigate(ROUTES.admin);
                    }}
                  >
                    <ShieldCheck className="size-4" aria-hidden="true" />
                    <span>{t('Panel Admin', 'Admin Panel')}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="dash-popover-item"
                  onClick={() => {
                    onCloseAccountMenu();
                    onNavigate(ROUTES.tutorial);
                  }}
                >
                  <HelpCircle className="size-4" aria-hidden="true" />
                  <span>{t('Panduan & Tutorial', 'Guide & Tutorials')}</span>
                </button>
                <button
                  type="button"
                  className="dash-popover-item"
                  onClick={() => {
                    onCloseAccountMenu();
                    onOpenKeys();
                  }}
                >
                  <Settings className="size-4" aria-hidden="true" />
                  <span>{t('Konfigurasi & API Key', 'Configuration & API Keys')}</span>
                </button>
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
                    onCloseAccountMenu();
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
      <AiConnectionOnboarding
        key={account.user_id}
        accountId={account.user_id}
        open={aiSetupOpen}
        onOpenChange={setAiSetupOpen}
        onClose={() => {
          const desktopTrigger = aiSetupRef.current;
          (desktopTrigger?.getClientRects().length ? desktopTrigger : avatarRef.current)?.focus();
        }}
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
    </header>
  );
};
