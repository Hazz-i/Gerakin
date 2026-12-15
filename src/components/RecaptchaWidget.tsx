import { useEffect } from 'react';
import { useLocale } from '@/lib/i18n';

export const RECAPTCHA_SITE_KEY = (import.meta.env.VITE_RECAPTCHA_SITE_KEY ?? '').trim();

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

function loadRecaptchaV3Script(): Promise<void> {
  if (!RECAPTCHA_SITE_KEY) return Promise.resolve();
  if (window.grecaptcha) return Promise.resolve();
  const existing = document.querySelector<HTMLScriptElement>('script[data-gerakin-recaptcha-v3="true"]');
  if (existing) {
    return new Promise((resolve, reject) => {
      if (window.grecaptcha) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Gagal memuat reCAPTCHA.')), { once: true });
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(RECAPTCHA_SITE_KEY)}`;
    script.async = true;
    script.defer = true;
    script.dataset.gerakinRecaptchaV3 = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Gagal memuat reCAPTCHA.'));
    document.head.appendChild(script);
  });
}

export async function executeRecaptchaV3(action = 'google_login'): Promise<string | undefined> {
  if (!RECAPTCHA_SITE_KEY) return undefined;
  await loadRecaptchaV3Script();
  return new Promise<string>((resolve, reject) => {
    if (!window.grecaptcha) {
      reject(new Error('reCAPTCHA belum siap. Silakan coba lagi.'));
      return;
    }
    window.grecaptcha.ready(() => {
      if (!window.grecaptcha) {
        reject(new Error('reCAPTCHA belum siap. Silakan coba lagi.'));
        return;
      }
      window.grecaptcha
        .execute(RECAPTCHA_SITE_KEY, { action })
        .then(resolve)
        .catch(() => reject(new Error('Verifikasi reCAPTCHA gagal. Silakan coba lagi.')));
    });
  });
}

export function RecaptchaWidget() {
  const { locale } = useLocale();

  useEffect(() => {
    if (!RECAPTCHA_SITE_KEY) return;
    void loadRecaptchaV3Script().catch(() => undefined);
  }, []);

  if (!RECAPTCHA_SITE_KEY) return null;

  return (
    <p data-auth-enter className="mt-4 mb-0 text-center text-[11px] leading-4 text-[var(--website-muted)]/85">
      {locale === 'en' ? (
        <>
          Protected by reCAPTCHA v3. Google{' '}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-[var(--website-ink)]"
          >
            Privacy Policy
          </a>{' '}
          and{' '}
          <a
            href="https://policies.google.com/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-[var(--website-ink)]"
          >
            Terms of Service
          </a>{' '}
          apply.
        </>
      ) : (
        <>
          Dilindungi oleh reCAPTCHA v3. Berlaku{' '}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-[var(--website-ink)]"
          >
            Privasi
          </a>{' '}
          &amp;{' '}
          <a
            href="https://policies.google.com/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-[var(--website-ink)]"
          >
            Ketentuan
          </a>{' '}
          Google.
        </>
      )}
    </p>
  );
}
