import React, { useEffect, useRef, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { LocaleProvider } from '@/lib/i18n';
import { ToastProvider, useToast } from '@/components/ToastProvider';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { LegalPage } from '@/pages/LegalPage';
import { TutorialPage } from '@/pages/TutorialPage';
import { AdminPage } from '@/pages/AdminPage';
import { StudioPage } from '@/pages/StudioPage';
import { UpgradeQrisModal } from '@/components/UpgradeQrisModal';
import { RouteLoadingSkeleton } from '@/components/skeleton';
import {
  captureAttributionFromUrl,
  fetchAccountMe,
  getAuthToken,
  setAuthToken,
} from '@/lib/api';
import { canAccessPath, normalizeRole } from '@/lib/rbac';
import {
  isProtectedPath,
  NAVIGATE_EVENT,
  navigate,
  normalizePath,
  parseRoute,
  ROUTES,
} from '@/lib/routes';
import type { AccountInfo } from '@/types/gerakin';

const RETURN_PATH_KEY = 'gerakin-return-path';

function saveReturnPath(targetPath: string) {
  const clean = normalizePath(targetPath);
  if (!clean || clean === ROUTES.landing || clean.startsWith(ROUTES.login)) return;
  if (isProtectedPath(clean)) {
    sessionStorage.setItem(RETURN_PATH_KEY, clean);
  }
}

function consumeReturnPath(role: AccountInfo['role']): string {
  const saved = sessionStorage.getItem(RETURN_PATH_KEY);
  sessionStorage.removeItem(RETURN_PATH_KEY);
  if (!saved) return ROUTES.dashboard;
  const normalized = normalizePath(saved);
  if (!isProtectedPath(normalized)) return ROUTES.dashboard;
  if (!canAccessPath(role, normalized)) return ROUTES.dashboard;
  return normalized;
}

function consumeOAuthTokenFromUrl(): { token: string; isNewUser: boolean } | null {
  const searchParams = new URLSearchParams(window.location.search);
  let token = searchParams.get('oauth_token')?.trim() || '';
  let isNewUser = searchParams.get('new_user') === '1' || searchParams.get('new_trial') === '1';

  // Fallback for legacy hash-based OAuth callback links
  if (!token && window.location.hash && window.location.hash.includes('oauth_token=')) {
    const raw = window.location.hash.replace(/^#/, '');
    const queryStr = raw.startsWith('/') ? raw.split('?')[1] || '' : raw;
    const hashParams = new URLSearchParams(queryStr);
    token = hashParams.get('oauth_token')?.trim() || '';
    isNewUser = hashParams.get('new_user') === '1' || hashParams.get('new_trial') === '1';
  }

  if (!token) return null;
  setAuthToken(token);
  window.history.replaceState(null, '', ROUTES.dashboard);
  return { token, isNewUser };
}

function AppInner() {
  const { pushToast } = useToast();
  const [oauthInit] = useState(() => consumeOAuthTokenFromUrl());
  const pendingNewUserRef = useRef(Boolean(oauthInit?.isNewUser));
  const cameFromOAuthRef = useRef(Boolean(oauthInit));
  const [nav, setNav] = useState(() => parseRoute());
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(Boolean(getAuthToken()));
  const [upgradeReason, setUpgradeReason] = useState<'project' | 'export' | 'expired' | 'browse' | 'custom_style' | null>(null);

  useEffect(() => {
    captureAttributionFromUrl();

    const syncRoute = () => {
      const consumed = consumeOAuthTokenFromUrl();
      if (consumed) {
        pendingNewUserRef.current = consumed.isNewUser;
        cameFromOAuthRef.current = true;
        setLoadingAuth(true);
        fetchAccountMe()
          .then((res) => {
            setAccount(res.account);
            if (pendingNewUserRef.current) {
              pendingNewUserRef.current = false;
              pushToast('Selamat datang! Kamu mendapatkan 2 kredit gratis.', 'success');
            }
            const targetPath = consumeReturnPath(res.account.role);
            navigate(targetPath, { replace: true });
          })
          .catch(() => {
            setAuthToken(null);
            navigate(
              `${ROUTES.login}?auth_error=${encodeURIComponent('Gagal memuat sesi akun. Silakan masuk kembali.')}`,
              { replace: true }
            );
          })
          .finally(() => setLoadingAuth(false));
      }
      setNav(parseRoute());
    };

    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;
      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') && !rawHref.startsWith('#/')) return;
      if (rawHref.startsWith('http://') || rawHref.startsWith('https://') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('intent:') || rawHref.startsWith('blob:') || rawHref.startsWith('data:')) {
        return;
      }
      if (rawHref.startsWith('/api/')) return;
      if (rawHref.startsWith('/') || rawHref.startsWith('#/')) {
        e.preventDefault();
        navigate(rawHref);
      }
    };

    window.addEventListener('popstate', syncRoute);
    window.addEventListener(NAVIGATE_EVENT, syncRoute);
    window.addEventListener('hashchange', syncRoute);
    document.addEventListener('click', onDocumentClick);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener(NAVIGATE_EVENT, syncRoute);
      window.removeEventListener('hashchange', syncRoute);
      document.removeEventListener('click', onDocumentClick);
    };
  }, [pushToast]);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setLoadingAuth(false);
      return;
    }
    fetchAccountMe()
      .then((res) => {
        setAccount(res.account);
        if (pendingNewUserRef.current) {
          pendingNewUserRef.current = false;
          pushToast('Selamat datang! Kamu mendapatkan 2 kredit gratis.', 'success');
        }
        if (cameFromOAuthRef.current) {
          cameFromOAuthRef.current = false;
          const targetPath = consumeReturnPath(res.account.role);
          if (targetPath !== `${window.location.pathname}${window.location.search}`) {
            navigate(targetPath, { replace: true });
          }
        }
      })
      .catch(() => {
        setAuthToken(null);
        if (cameFromOAuthRef.current) {
          cameFromOAuthRef.current = false;
          navigate(
            `${ROUTES.login}?auth_error=${encodeURIComponent('Gagal memuat sesi akun. Silakan masuk kembali.')}`,
            { replace: true }
          );
        }
      })
      .finally(() => setLoadingAuth(false));
  }, [pushToast]);

  const go = (to: string, opts?: { replace?: boolean }) => {
    navigate(to, opts);
  };

  useEffect(() => {
    if (nav.legacyRedirect) {
      navigate(nav.legacyRedirect, { replace: true });
    }
  }, [nav.legacyRedirect]);

  useEffect(() => {
    if (loadingAuth) return;
    if (!account && nav.isProtected) {
      saveReturnPath(nav.fullPath);
      navigate(ROUTES.login, { replace: true });
      return;
    }
    if (account && nav.route === 'login') {
      navigate(consumeReturnPath(account.role), { replace: true });
      return;
    }
    if (account && nav.isProtected && !canAccessPath(account.role, nav.path)) {
      navigate(ROUTES.dashboard, { replace: true });
    }
  }, [loadingAuth, account, nav.isProtected, nav.path, nav.fullPath, nav.route]);

  useEffect(() => {
    if (account && nav.route === 'billing') {
      setUpgradeReason('browse');
    }
  }, [account, nav.route]);

  const handleLogout = () => {
    setAuthToken(null);
    setAccount(null);
    go(ROUTES.landing, { replace: true });
  };

  if (nav.route === 'privacy' || nav.route === 'terms') {
    return <LegalPage page={nav.route} onBack={() => go(account ? ROUTES.dashboard : ROUTES.landing)} />;
  }

  if (nav.route === 'landing') {
    return (
      <LandingPage
        onGoLogin={() => {
          if (account) go(ROUTES.dashboard);
          else go(ROUTES.login);
        }}
        onGoLegal={(p) => go(`/${p}`)}
      />
    );
  }

  if (loadingAuth) {
    return <RouteLoadingSkeleton route={nav.route} adminTab={nav.adminTab} />;
  }

  if (!account || nav.route === 'login') {
    return (
      <LoginPage
        isTrialIntent={nav.trial}
        authError={nav.authError}
        onSuccess={(acc, isNewUser) => {
          setAccount(acc);
          if (isNewUser) pushToast('Selamat datang! Kamu mendapatkan 2 kredit gratis.', 'success');
          go(consumeReturnPath(acc.role), { replace: true });
        }}
        onGoLegal={(p) => go(`/${p}`)}
        onBackLanding={() => go(ROUTES.landing)}
      />
    );
  }

  const isAdmin = normalizeRole(account.role) === 'admin';

  if (account.status === 'disabled' || (account.expired && !isAdmin)) {
    const isDisabled = account.status === 'disabled';
    return (
      <div className="dark" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 16, color: 'var(--night-text)' }}>
        <div className="bg-mesh" aria-hidden="true" />
        <div className="glass-thick glass-liquid" style={{ maxWidth: 480, width: '100%', padding: 32, textAlign: 'center' }}>
          <div style={{ fontSize: 42, marginBottom: 10 }}>🔒</div>
          <h1 className="font-display" style={{ margin: '0 0 10px', fontSize: 28 }}>
            {isDisabled ? 'Akun dinonaktifkan' : 'Masa aktif paketmu habis'}
          </h1>
          <p className="muted" style={{ lineHeight: 1.55, margin: '0 0 22px' }}>
            {isDisabled
              ? 'Akun dinonaktifkan. Hubungi admin.'
              : 'Masa aktif paketmu habis. Proyekmu aman, upgrade untuk lanjut export.'}
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            {isDisabled ? (
              <a href={`https://wa.me/${account.wa_admin}`} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Chat admin
              </a>
            ) : (
              <button type="button" className="btn-primary" onClick={() => setUpgradeReason('expired')}>
                Upgrade Paket via QRIS →
              </button>
            )}
            <button type="button" className="btn-ghost" onClick={handleLogout}>Keluar akun</button>
          </div>
        </div>
        {upgradeReason && (
          <UpgradeQrisModal
            account={account}
            reason={upgradeReason}
            onClose={() => setUpgradeReason(null)}
            onAccountUpdated={(updated) => {
              setAccount(updated);
              setUpgradeReason(null);
            }}
          />
        )}
      </div>
    );
  }

  if (nav.route === 'tutorial') {
    return (
      <TutorialPage
        onBackStudio={() => {
          if (window.history.length > 1) window.history.back();
          else go(ROUTES.projects);
        }}
      />
    );
  }

  if (nav.route === 'admin') {
    if (!canAccessPath(account.role, nav.path)) {
      return null;
    }
    return <AdminPage onBackStudio={() => go(ROUTES.dashboard)} />;
  }

  return (
    <>
      <StudioPage
        key={JSON.stringify([account.user_id, nav.projectId])}
        projectId={nav.projectId}
        account={account}
        onAccountUpdated={setAccount}
        onLogout={handleLogout}
        onOpenUpgrade={(r) => setUpgradeReason(r)}
        onNavigate={(to) => go(to)}
      />
      {upgradeReason && (
        <UpgradeQrisModal
          account={account}
          reason={upgradeReason}
          onClose={() => {
            setUpgradeReason(null);
            if (nav.route === 'billing') go(ROUTES.dashboard);
          }}
          onAccountUpdated={(updated) => setAccount(updated)}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <LocaleProvider>
      <ToastProvider>
        <AppInner />
        <Toaster
          position="top-right"
          gutter={10}
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--website-surface)',
              color: 'var(--website-ink)',
              border: '1px solid var(--glass-border)',
              borderRadius: '12px',
              boxShadow: 'var(--glass-shadow)',
              fontSize: '13.5px',
              fontWeight: 500,
              padding: '10px 14px',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#ffffff',
              },
            },
            error: {
              duration: 6000,
              iconTheme: {
                primary: '#dc2626',
                secondary: '#ffffff',
              },
            },
          }}
        />
      </ToastProvider>
    </LocaleProvider>
  );
}
