import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, RefreshCw, RotateCcw, Send, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { useMcpStatus } from '@/hooks/useMcpStatus';
import { useModalScrollLock } from '@/hooks/useModalScrollLock';
import { copyToClipboard, copyToClipboardSync } from '@/prompts/handoff';
import {
  AI_PROVIDER_ITEMS,
  AiProviderIcon,
  type PrimaryAiProvider,
} from '@/components/ui/AiProviderIcon';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useToast } from '@/components/ToastProvider';

const envMcpUrl = import.meta.env.VITE_GERAKIN_MCP_URL?.trim();

const PROVIDER_SETUP_URLS: Record<PrimaryAiProvider, string | undefined> = {
  claude: import.meta.env.VITE_CLAUDE_SETUP_URL?.trim(),
  chatgpt: import.meta.env.VITE_CHATGPT_SETUP_URL?.trim(),
  gemini: import.meta.env.VITE_GEMINI_SETUP_URL?.trim(),
};

const PROVIDER_FALLBACK_URLS: Record<PrimaryAiProvider, string> = {
  claude: 'https://claude.ai/new',
  chatgpt: 'https://chatgpt.com/',
  gemini: 'https://gemini.google.com/app',
};

function isPrimaryProvider(value: string | null): value is PrimaryAiProvider {
  return value === 'claude' || value === 'chatgpt' || value === 'gemini';
}

const DEFAULT_PROMPT_TEMPLATE = [
  'Hubungkan dan integrasikan {{provider}} dengan platform Gerakin menggunakan server MCP berikut:',
  'URL MCP Gerakin: {{mcp_url}}',
  '',
  'Setelah terhubung, jalankan verifikasi singkat menggunakan tool gerakin_check_connection untuk memastikan koneksi aktif.',
].join('\n');

interface RemoteMcpConfig {
  enabled: boolean;
  mcpUrl: string;
  promptTemplate: string;
  providerUrls: {
    claude: string;
    chatgpt: string;
    gemini: string;
  };
}

function buildIntegrationPrompt(template: string, mcpUrl: string, providerLabel: string): string {
  const source = template.trim() || DEFAULT_PROMPT_TEMPLATE;
  return source
    .replaceAll('{{mcp_url}}', mcpUrl)
    .replaceAll('{{provider}}', providerLabel);
}

function buildProviderTargetUrl(
  provider: PrimaryAiProvider,
  prompt: string,
  overrideBaseUrl?: string,
): { url: string; prefilled: boolean } {
  const baseUrl =
    overrideBaseUrl?.trim() || PROVIDER_SETUP_URLS[provider] || PROVIDER_FALLBACK_URLS[provider];
  const supportsQuery = provider === 'claude' || provider === 'chatgpt';
  const qParam = new URLSearchParams({ q: prompt }).toString();

  if (supportsQuery && qParam.length <= 7500 && !baseUrl.includes('?')) {
    return { url: `${baseUrl}?${qParam}`, prefilled: true };
  }
  return { url: baseUrl, prefilled: false };
}

export function AiConnectionOnboarding({
  accountId,
  open,
  onOpenChange,
  onClose,
}: {
  accountId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const { pushToast } = useToast();
  const {
    enabled: mcpEnabled,
    mcpUrl: personalMcpUrl,
    refreshStatus,
    rotateToken,
  } = useMcpStatus();

  const storageKey = `gerakin-ai-setup:${accountId}`;
  const [saved] = useState(() => localStorage.getItem(storageKey));
  const [provider, setProvider] = useState<PrimaryAiProvider>(
    isPrimaryProvider(saved) ? saved : 'claude',
  );
  const [providerMenuOpen, setProviderMenuOpen] = useState(false);
  const [providerMenuMounted, setProviderMenuMounted] = useState(false);
  const [providerMenuAnimated, setProviderMenuAnimated] = useState(false);
  const [busyVerify, setBusyVerify] = useState(false);
  const [busyRotate, setBusyRotate] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [remoteConfig, setRemoteConfig] = useState<RemoteMcpConfig | null>(null);
  useModalScrollLock(open);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const providerBtnRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number; width: number } | null>(null);

  useEffect(() => {
    let active = true;
    void apiFetch<{ config?: RemoteMcpConfig }>('/api/mcp-config', { cache: 'no-store' })
      .then((res) => {
        if (active && res?.config) setRemoteConfig(res.config);
      })
      .catch(() => {
        // Fallback silently to .env defaults
      });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      void refreshStatus();
    }
  }, [open, refreshStatus]);

  const activeProviderLabel =
    AI_PROVIDER_ITEMS.find((item) => item.id === provider)?.label ?? 'Claude';
  const resolvedMcpUrl =
    personalMcpUrl?.trim() ||
    remoteConfig?.mcpUrl?.trim() ||
    envMcpUrl ||
    (typeof window !== 'undefined' ? `${window.location.origin}/mcp` : '/mcp');
  const integrationPrompt = buildIntegrationPrompt(
    remoteConfig?.promptTemplate || DEFAULT_PROMPT_TEMPLATE,
    resolvedMcpUrl,
    activeProviderLabel,
  );

  useEffect(() => {
    const enabled = remoteConfig ? remoteConfig.enabled : mcpEnabled;
    if (enabled && (personalMcpUrl?.trim() || remoteConfig?.mcpUrl?.trim() || envMcpUrl) && !saved) {
      onOpenChange(true);
    }
  }, [saved, onOpenChange, remoteConfig, mcpEnabled, personalMcpUrl]);

  const minimize = () => {
    localStorage.setItem(storageKey, provider);
    setProviderMenuOpen(false);
    onOpenChange(false);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !resetConfirmOpen) {
        if (providerMenuOpen) {
          setProviderMenuOpen(false);
        } else {
          minimize();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, providerMenuOpen, provider, resetConfirmOpen]);

  useEffect(() => {
    if (providerMenuOpen) {
      setProviderMenuMounted(true);
      const raf = window.requestAnimationFrame(() => setProviderMenuAnimated(true));
      return () => window.cancelAnimationFrame(raf);
    }
    setProviderMenuAnimated(false);
    const timer = window.setTimeout(() => setProviderMenuMounted(false), 185);
    return () => window.clearTimeout(timer);
  }, [providerMenuOpen]);

  useLayoutEffect(() => {
    if (!providerMenuOpen) {
      setPopoverPos(null);
      return;
    }
    const updatePosition = () => {
      const btn = providerBtnRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const menuW = 168;
      const menuH = popoverRef.current?.offsetHeight || 132;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openAbove = spaceBelow < menuH + 14 && rect.top > menuH + 14;
      const left = Math.max(8, Math.min(window.innerWidth - menuW - 8, rect.right - menuW));
      const top = openAbove
        ? Math.max(8, rect.top - menuH - 6)
        : Math.max(8, Math.min(window.innerHeight - menuH - 8, rect.bottom + 6));
      setPopoverPos({ top, left, width: menuW });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [providerMenuOpen]);

  useEffect(() => {
    if (!providerMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        providerBtnRef.current &&
        !providerBtnRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setProviderMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [providerMenuOpen]);

  const handleSendIntegrationPrompt = () => {
    setProviderMenuOpen(false);
    localStorage.setItem(storageKey, provider);

    const { url, prefilled } = buildProviderTargetUrl(
      provider,
      integrationPrompt,
      remoteConfig?.providerUrls?.[provider],
    );
    const copiedSync = copyToClipboardSync(integrationPrompt);
    if (!copiedSync) {
      void copyToClipboard(integrationPrompt);
    }

    window.open(url, '_blank', 'noopener');

    if (prefilled) {
      pushToast(
        t(
          `Prompt integrasi disalin & tab ${activeProviderLabel} dibuka.`,
          `Integration prompt copied & ${activeProviderLabel} opened.`,
        ),
        'success',
      );
    } else {
      pushToast(
        t(
          `Prompt integrasi disalin — tekan Ctrl+V di chat ${activeProviderLabel} lalu kirim.`,
          `Integration prompt copied — press Ctrl+V in ${activeProviderLabel} chat and send.`,
        ),
        'info',
      );
    }
  };

  const handleVerifyConnection = async () => {
    if (busyVerify) return;
    setBusyVerify(true);
    try {
      const result = await refreshStatus();
      if (result?.connected) {
        pushToast(
          t('MCP Gerakin sudah terhubung dan siap dipakai!', 'Gerakin MCP is connected and ready!'),
          'success',
        );
      } else {
        pushToast(
          t(
            'Koneksi belum terdeteksi. Kirim prompt integrasi di chat AI lalu coba cek lagi.',
            'Not connected yet. Send the integration prompt in your AI chat and check again.',
          ),
          'info',
        );
      }
    } catch {
      pushToast(
        t('Status koneksi belum bisa diperiksa. Coba lagi nanti.', 'Could not check connection status. Try again later.'),
        'error',
      );
    } finally {
      setBusyVerify(false);
    }
  };

  const handleConfirmRotateToken = async () => {
    if (busyRotate) return;
    setBusyRotate(true);
    try {
      await rotateToken();
      setResetConfirmOpen(false);
      pushToast(
        t('Token MCP direset. Kirim ulang prompt integrasi ke AI kamu.', 'MCP token reset. Re-send the integration prompt to your AI.'),
        'success',
      );
    } catch {
      pushToast(
        t('Gagal mereset token MCP. Coba lagi.', 'Failed to reset MCP token. Please try again.'),
        'error',
      );
    } finally {
      setBusyRotate(false);
    }
  };

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <>
      <div className="modal-overlay" onClick={minimize}>
        <div
          ref={cardRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-setup-title"
          className="modal-card sm:!max-w-[540px] md:!max-w-[560px]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="grid gap-1">
              <h2 id="ai-setup-title" className="font-display m-0 text-xl font-bold tracking-tight text-[var(--website-ink)]">
                {t('Hubungkan AI ke Gerakin', 'Connect AI to Gerakin')}
              </h2>
              <p className="m-0 text-xs font-medium text-[var(--website-primary)]">
                {t('Integrasi 1-klik untuk ide, naskah, hingga animasi', '1-click setup for ideas, scripts, and motion')}
              </p>
            </div>
            <button
              type="button"
              className="modal-close-btn"
              onClick={minimize}
              aria-label={t('Tutup pengaturan AI', 'Close AI setup')}
              title={t('Tutup', 'Close')}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <p className="m-0 mb-5 text-sm leading-relaxed text-[var(--website-muted)]">
            {t(
              'Pilih AI favoritmu lalu klik kirim. Prompt integrasi dengan URL MCP pribadimu otomatis tersalin agar AI-mu siap membantu merancang ide, menulis naskah, dan menyusun animasi langsung bersama studio Gerakin.',
              'Pick your favorite AI and click send. The integration prompt with your personal MCP URL is copied automatically so your AI can craft ideas, scripts, and motion scenes directly with Gerakin Studio.',
            )}
          </p>

          <div className="grid gap-2.5">
            <div className="ai-send-row">
              <button
                type="button"
                className="ai-send-primary-btn"
                onClick={handleSendIntegrationPrompt}
                title={t(`Kirim ke ${activeProviderLabel}`, `Send to ${activeProviderLabel}`)}
              >
                <Send size={14} aria-hidden="true" />
                <span>{t(`Kirim ke ${activeProviderLabel}`, `Send to ${activeProviderLabel}`)}</span>
              </button>

              <div className="ai-provider-wrap">
                <button
                  ref={providerBtnRef}
                  type="button"
                  className="ai-provider-btn"
                  aria-label={t(`Penyedia AI: ${activeProviderLabel}`, `AI Provider: ${activeProviderLabel}`)}
                  aria-expanded={providerMenuOpen}
                  title={activeProviderLabel}
                  onClick={() => setProviderMenuOpen((v) => !v)}
                >
                  <AiProviderIcon id={provider} size={18} />
                  <ChevronDown size={12} className="ai-provider-caret" aria-hidden="true" />
                </button>

                {providerMenuMounted &&
                  popoverPos &&
                  createPortal(
                    <div
                      ref={popoverRef}
                      className="ai-popover-menu ai-popover-portal"
                      data-state={providerMenuAnimated ? 'open' : 'closed'}
                      role="menu"
                      style={{
                        position: 'fixed',
                        top: popoverPos.top,
                        left: popoverPos.left,
                        bottom: 'auto',
                        right: 'auto',
                        height: 'auto',
                        width: popoverPos.width,
                        zIndex: 9999,
                      }}
                    >
                      {AI_PROVIDER_ITEMS.map((item) => {
                        const active = provider === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={active}
                            className={`ai-popover-opt ${active ? 'active' : ''}`}
                            onClick={() => {
                              setProvider(item.id);
                              localStorage.setItem(storageKey, item.id);
                              setProviderMenuOpen(false);
                            }}
                          >
                            <span className="ai-popover-provider">
                              <AiProviderIcon id={item.id} size={16} />
                              <strong>{item.label}</strong>
                            </span>
                            {active && <Check size={13} aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>,
                    document.body,
                  )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn-glass studio-compact-btn flex-1 justify-center"
                disabled={busyVerify}
                onClick={() => void handleVerifyConnection()}
              >
                <RefreshCw size={13} className={busyVerify ? 'animate-spin' : ''} aria-hidden="true" />
                <span>{busyVerify ? t('Memeriksa…', 'Checking…') : t('Cek koneksi', 'Check connection')}</span>
              </button>
              <button
                type="button"
                className="btn-glass studio-compact-btn shrink-0 justify-center text-[var(--website-muted)] hover:text-[var(--website-ink)]"
                disabled={busyRotate}
                title={t('Buat token MCP baru', 'Generate a new MCP token')}
                onClick={() => setResetConfirmOpen(true)}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>{t('Reset token', 'Reset token')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        onOpenChange={(next) => {
          if (!next && !busyRotate) setResetConfirmOpen(false);
        }}
        title={t('Reset token MCP?', 'Reset MCP token?')}
        description={t(
          'Token MCP lama tidak akan berlaku lagi dan kamu perlu menghubungkan ulang AI dengan URL MCP yang baru.',
          'Your previous MCP token will stop working and you will need to reconnect your AI with the new MCP URL.',
        )}
        cancelLabel={t('Batal', 'Cancel')}
        confirmLabel={t('Ya, reset token', 'Yes, reset token')}
        destructive
        busy={busyRotate}
        onConfirm={handleConfirmRotateToken}
      />
    </>,
    document.body,
  );
}
