import type { AccountInfo, PriceOffer } from '@/types/gerakin';

const TOKEN_KEY = 'gerakin-auth-token';
const OFFER_KEY = 'sm-offer';
const REF_KEY = 'sm-ref';

export function getAuthToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  localStorage.removeItem(TOKEN_KEY);
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

export function captureAttributionFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const o = params.get('o')?.trim().toLowerCase();
  if (o && o.length >= 2) {
    localStorage.setItem(OFFER_KEY, o);
  }
  const ref = params.get('ref')?.trim().toUpperCase().slice(0, 20);
  if (ref && ref.length >= 2) {
    localStorage.setItem(REF_KEY, JSON.stringify({ code: ref, at: Date.now() }));
  }
}

export function getStoredOfferCode(): string {
  return localStorage.getItem(OFFER_KEY) || 'default';
}

export function getStoredRefCode(): string | null {
  try {
    const raw = localStorage.getItem(REF_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { code: string; at: number };
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    if (Date.now() - parsed.at > thirtyDays) return null;
    return parsed.code;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const res = await fetch(path, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Gagal memuat (${res.status})`);
  }
  return data as T;
}

export function fetchPublicOffer(code?: string) {
  const c = code || getStoredOfferCode();
  return apiFetch<{ offer: PriceOffer; plans: Array<{ slug: string; label: string; price_idr: number; strike_price_idr: number | null; features: string[] }> }>(
    `/api/public/offer?code=${encodeURIComponent(c)}`
  );
}

export function buildGoogleAuthStartUrl(isTrialIntent = false, recaptchaToken?: string): string {
  const params = new URLSearchParams({
    origin: window.location.origin,
  });
  const offerCode = getStoredOfferCode();
  if (offerCode && offerCode !== 'default') {
    params.set('offer_code', offerCode);
  }
  const refCode = getStoredRefCode();
  if (refCode) {
    params.set('ref_code', refCode);
  }
  if (isTrialIntent) {
    params.set('trial', '1');
  }
  if (recaptchaToken?.trim()) {
    params.set('recaptcha_token', recaptchaToken.trim());
  }
  return `/api/auth/google/start?${params.toString()}`;
}

export function fetchAccountMe() {
  return apiFetch<{ account: AccountInfo }>('/api/account/me');
}

export interface TutorialItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  video_url: string;
  sort_order: number;
  published: boolean;
  updated_at: string;
}

export interface TutorialPayload {
  title: string;
  category?: string;
  summary?: string;
  content?: string;
  video_url?: string;
  sort_order?: number;
  published?: boolean;
}

export function fetchTutorials(includeAll = false) {
  return apiFetch<{ tutorials: TutorialItem[] }>(
    includeAll ? '/api/tutorials?all=1' : '/api/tutorials'
  );
}

export function createAdminTutorial(payload: TutorialPayload) {
  return apiFetch<{ tutorial: TutorialItem }>('/api/admin/tutorials', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminTutorial(id: string, payload: Partial<TutorialPayload>) {
  return apiFetch<{ tutorial: TutorialItem }>(
    `/api/admin/tutorials/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
}

export function deleteAdminTutorial(id: string) {
  return apiFetch<{ ok: boolean; id: string }>(
    `/api/admin/tutorials/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    }
  );
}
