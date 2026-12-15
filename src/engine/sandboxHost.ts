// Host untuk iframe sandbox="allow-scripts" (PRD §10.1)
// Menjalankan uji sintaks + runtime + panen SFX di iframe terisolasi tanpa akses storage/cookie parent.

import type { SfxCue } from './sApi';

interface ValidateResult {
  ok: boolean;
  error?: string;
  sfx?: SfxCue[];
}

let iframeEl: HTMLIFrameElement | null = null;
let readyPromise: Promise<HTMLIFrameElement> | null = null;
const pending = new Map<string, (res: ValidateResult) => void>();

function ensureSandbox(): Promise<HTMLIFrameElement> {
  if (readyPromise) return readyPromise;
  readyPromise = new Promise((resolve) => {
    const el = document.createElement('iframe');
    el.setAttribute('sandbox', 'allow-scripts');
    el.src = '/sandbox.html?v=3';
    el.style.display = 'none';
    el.setAttribute('aria-hidden', 'true');
    el.onload = () => {
      iframeEl = el;
      resolve(el);
    };
    document.body.appendChild(el);
  });

  window.addEventListener('message', (ev) => {
    const data = ev.data as {
      type?: string;
      id?: string;
      ok?: boolean;
      error?: string;
      sfx?: SfxCue[];
    };
    if (!data || data.type !== 'validate_result' || !data.id) return;
    const cb = pending.get(data.id);
    if (cb) {
      pending.delete(data.id);
      cb({ ok: Boolean(data.ok), error: data.error, sfx: data.sfx });
    }
  });

  return readyPromise;
}

export async function validateSceneInSandbox(
  code: string,
  dur = 4
): Promise<ValidateResult> {
  // Quick static check against forbidden globals
  if (/\b(localStorage|sessionStorage|document\.cookie|fetch|XMLHttpRequest|window\.top|window\.parent)\b/.test(code)) {
    return {
      ok: false,
      error: 'Kode scene tidak boleh mengakses storage, cookie, network, atau DOM aplikasi.',
    };
  }
  const el = await ensureSandbox();
  const id = `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      pending.delete(id);
      resolve({ ok: false, error: 'Kode scene terlalu lambat atau infinite loop (timeout 2 detik).' });
    }, 2000);
    pending.set(id, (res) => {
      window.clearTimeout(timer);
      resolve(res);
    });
    el.contentWindow?.postMessage({ type: 'validate_scene', id, code, dur }, '*');
  });
}
