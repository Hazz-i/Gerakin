import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Sparkles } from 'lucide-react';
import {
  apiFetch,
  buildGoogleAuthStartUrl,
  getStoredOfferCode,
  getStoredRefCode,
  setAuthToken,
} from '@/lib/api';
import { copyToClipboard } from '@/prompts/handoff';
import { useToast } from '@/components/ToastProvider';
import { executeRecaptchaV3, RECAPTCHA_SITE_KEY, RecaptchaWidget } from '@/components/RecaptchaWidget';
import type { AccountInfo } from '@/types/gerakin';

interface LoginPageProps {
  isTrialIntent: boolean;
  authError?: string;
  onSuccess: (account: AccountInfo, isNewTrial?: boolean) => void;
  onGoLegal: (page: 'privacy' | 'terms') => void;
  onBackLanding: () => void;
}

const isDevApp = import.meta.env.VITE_APP_TYPE === 'development';

function isInAppBrowser(): boolean {
  const ua = navigator.userAgent || '';
  return /(Instagram|FBAN|FBAV|TikTok|Line\/|Threads|; wv\))/i.test(ua);
}

const GoogleIcon: React.FC = () => (
  <svg aria-hidden="true" viewBox="0 0 48 48" className="size-4 shrink-0" focusable="false">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.9c-.58 2.96-2.26 5.48-4.73 7.18l7.64 5.92c4.46-4.12 7.17-10.2 7.17-17.57Z"
    />
    <path
      fill="#FBBC05"
      d="M10.54 28.59A14.48 14.48 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.98-6.19Z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.91-5.88l-7.64-5.92c-2.12 1.42-4.84 2.27-8.27 2.27-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
    />
  </svg>
);

export const LoginPage: React.FC<LoginPageProps> = ({
  isTrialIntent,
  authError,
  onSuccess,
  onGoLegal,
  onBackLanding,
}) => {
  const { pushToast } = useToast();
  const authCardRef = useRef<HTMLElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [devLoading, setDevLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const scope = authCardRef.current;
    if (!scope || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const panel = scope.querySelector<HTMLElement>('.account-card');
      const content = scope.querySelectorAll<HTMLElement>('[data-auth-enter]');
      const tl = gsap.timeline();
      if (panel) {
        tl.fromTo(
          panel,
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.42, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
        );
      }
      if (content.length) {
        tl.fromTo(
          content,
          { y: 10, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.38,
            stagger: 0.045,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
          },
          panel ? '-=0.26' : 0,
        );
      }
    }, scope);
    return () => ctx.revert();
  }, []);

  if (!isDevApp && isInAppBrowser()) {
    const targetUrl = new URL(window.location.href);
    const offer = getStoredOfferCode();
    const ref = getStoredRefCode();
    if (offer && offer !== 'default') targetUrl.searchParams.set('o', offer);
    if (ref) targetUrl.searchParams.set('ref', ref);
    const fullLink = targetUrl.toString();
    const isAndroid = /Android/i.test(navigator.userAgent);
    const chromeIntent = `intent://${fullLink.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;

    return (
      <main className="account-page account-page-auth auth-page">
        <div className="bg-mesh" aria-hidden="true" />
        <section className="account-auth">
          <div className="account-card glass-panel text-center">
            <h1 className="account-auth-title">Buka di Chrome dulu, ya</h1>
            <p className="account-auth-body">
              Login Google tidak bisa jalan di browser dalam aplikasi. Buka link ini di Chrome supaya 2 credit gratismu
              bisa aktif.
            </p>
            <div className="mt-6 grid gap-2.5">
              {isAndroid && (
                <a href={chromeIntent} className="btn-primary w-full rounded-lg">
                  Buka di Chrome
                </a>
              )}
              <button
                type="button"
                className="account-google-btn"
                onClick={async () => {
                  await copyToClipboard(fullLink);
                  pushToast('Link tersalin! Tempel di Chrome atau Safari.', 'success');
                }}
              >
                Salin link
              </button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const title = isDevApp
    ? 'Masuk ke studio'
    : isTrialIntent
      ? 'Daftar gratis'
      : 'Masuk ke studio';
  const subtitle = isDevApp
    ? 'Masukkan username atau email dan password untuk masuk ke mode development.'
    : isTrialIntent
      ? 'Mulai dengan 2 credit gratis untuk membuat video animasi pertamamu dengan akun Google.'
      : 'Lanjutkan proyek animasi yang sudah kamu buat dengan akun Google.';

  const handleGoogleLogin = async () => {
    if (loading || devLoading) return;
    setLoading(true);
    try {
      const targetUrl = new URL(buildGoogleAuthStartUrl(isTrialIntent), window.location.origin);
      if (RECAPTCHA_SITE_KEY) {
        const token = await executeRecaptchaV3('google_login');
        if (token) targetUrl.searchParams.set('recaptcha_token', token);
      }
      window.location.assign(`${targetUrl.pathname}${targetUrl.search}`);
    } catch (err) {
      setLoading(false);
      pushToast(err instanceof Error ? err.message : 'Verifikasi keamanan gagal. Coba lagi.', 'error');
    }
  };

  const handleDevPasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (devLoading || loading) return;
    const trimmedEmail = username.trim();
    if (!trimmedEmail || !password) {
      setFormError('Username/email dan password wajib diisi.');
      return;
    }
    setFormError('');
    setDevLoading(true);
    try {
      const res = await apiFetch<{ token: string; account: AccountInfo }>('/api/auth/dev-admin', {
        method: 'POST',
        body: JSON.stringify({ email: trimmedEmail, password }),
      });
      setAuthToken(res.token);
      onSuccess(res.account, false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login gagal. Periksa username/email dan password.';
      setFormError(msg);
      pushToast(msg, 'error');
    } finally {
      setDevLoading(false);
    }
  };

  return (
    <main className="account-page account-page-auth auth-page">
      <div className="bg-mesh" aria-hidden="true" />
      <section ref={authCardRef} className="account-auth" aria-labelledby="login-title">
        <button
          data-auth-enter
          type="button"
          className="account-auth-brand"
          onClick={onBackLanding}
          aria-label="Kembali ke beranda Gerakin"
        >
          <span className="site-mark account-auth-mark" aria-hidden="true">
            <Sparkles size={18} />
          </span>
          <span className="grid gap-0 text-left">
            <b className="text-base font-semibold leading-tight tracking-tight text-[var(--website-ink)]">Gerakin</b>
            <small className="mt-0.5 text-xs leading-tight text-[var(--website-muted)]">Studio video AI</small>
          </span>
        </button>

        <div className="account-card glass-panel login-panel">
          <h1 id="login-title" data-auth-enter className="account-auth-title">
            {title}
          </h1>
          <p data-auth-enter className="account-auth-body">
            {subtitle}
          </p>

          {(authError || formError) && (
            <div data-auth-enter className="account-auth-error" role="alert">
              {formError || authError}
            </div>
          )}

          {isDevApp ? (
            <form data-auth-enter className="mt-5 grid gap-3.5 text-left" onSubmit={(e) => void handleDevPasswordLogin(e)}>
              <label className="field-label m-0">
                Username atau Email
                <input
                  type="text"
                  autoComplete="username"
                  className="field w-full"
                  placeholder="admin@gerakin.local"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (formError) setFormError('');
                  }}
                  disabled={devLoading}
                  required
                />
              </label>

              <label className="field-label m-0">
                Password
                <input
                  type="password"
                  autoComplete="current-password"
                  className="field w-full"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (formError) setFormError('');
                  }}
                  disabled={devLoading}
                  required
                />
              </label>

              <button
                type="submit"
                disabled={devLoading}
                className="btn-primary w-full justify-center mt-1"
              >
                {devLoading ? 'Memproses…' : 'Masuk'}
              </button>
            </form>
          ) : (
            <>
              <RecaptchaWidget />

              <button
                data-auth-enter
                type="button"
                disabled={loading}
                onClick={() => void handleGoogleLogin()}
                className={`account-google-btn ${RECAPTCHA_SITE_KEY ? 'mt-3' : 'mt-6'}`}
              >
                <GoogleIcon />
                <span>{loading ? 'Mengarahkan ke Google…' : 'Lanjut dengan Google'}</span>
              </button>
            </>
          )}
        </div>

        <footer data-auth-enter className="account-auth-footer">
          <button type="button" onClick={() => onGoLegal('privacy')}>
            Privasi
          </button>
          <span aria-hidden="true">·</span>
          <button type="button" onClick={() => onGoLegal('terms')}>
            Ketentuan
          </button>
        </footer>
      </section>
    </main>
  );
};
