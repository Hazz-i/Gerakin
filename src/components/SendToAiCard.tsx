import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, ClipboardPaste, RefreshCw, Send, Sparkles } from 'lucide-react';
import { copyToClipboard, copyToClipboardSync } from '@/prompts/handoff';
import { apiFetch } from '@/lib/api';
import { extractGrkPacket } from '@/lib/mcpPrompts';
import { useLocale } from '@/lib/i18n';
import { useMcpStatus } from '@/hooks/useMcpStatus';
import type { ProjectData } from '@/types/gerakin';
import {
  AI_PROVIDER_ITEMS,
  AiProviderIcon,
  type PrimaryAiProvider,
} from '@/components/ui/AiProviderIcon';
import { ConfirmDialog } from './ConfirmDialog';
import { useToast } from './ToastProvider';

interface SendToAiCardProps {
  title: string;
  actionLabel: string;
  prompt: string;
  mcpPrompt?: string;
  expectedFormatHint: string;
  byokProviders: Array<'claude' | 'gemini'>;
  hasSent?: boolean;
  onParseResponse: (raw: string) => void | Promise<void>;
}

export const SendToAiCard: React.FC<SendToAiCardProps> = ({
  title,
  actionLabel,
  prompt,
  mcpPrompt,
  byokProviders,
  hasSent = false,
  onParseResponse,
}) => {
  const { pushToast } = useToast();
  const { t } = useLocale();
  const { activeProjectId, openOnboarding, notifyAiSent, notifyProjectDecoded } = useMcpStatus();
  const [provider, setProvider] = useState<PrimaryAiProvider>('claude');
  const [providerMenuOpen, setProviderMenuOpen] = useState(false);
  const [providerMenuMounted, setProviderMenuMounted] = useState(false);
  const [providerMenuAnimated, setProviderMenuAnimated] = useState(false);
  const [busyByok, setBusyByok] = useState(false);
  const [bridgeBusy, setBridgeBusy] = useState(false);
  const [sentOnce, setSentOnce] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pastedReply, setPastedReply] = useState('');
  const [applyingReply, setApplyingReply] = useState(false);
  const [pasteGuardOpen, setPasteGuardOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const providerBtnRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const pendingBridgeRef = useRef<{ requestId: string; timer: number } | null>(null);
  const onParseResponseRef = useRef(onParseResponse);
  onParseResponseRef.current = onParseResponse;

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

  const hasByok = byokProviders.length > 0;
  const activeByokProvider = byokProviders.includes('claude') ? 'claude' : byokProviders[0];
  const activeProviderLabel = AI_PROVIDER_ITEMS.find((p) => p.id === provider)?.label ?? 'Claude';

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window || !event.data || typeof event.data !== 'object') return;
      const data = event.data as {
        type?: string;
        requestId?: string;
        text?: string;
        result?: string;
        error?: string;
      };
      if (data.type === 'GERAKIN_BRIDGE_READY') {
        return;
      }
      if (data.type === 'GERAKIN_BRIDGE_RESULT') {
        const pending = pendingBridgeRef.current;
        if (!pending || (data.requestId && data.requestId !== pending.requestId)) return;
        window.clearTimeout(pending.timer);
        pendingBridgeRef.current = null;
        setBridgeBusy(false);

        if (data.error) {
          pushToast(data.error, 'error');
          return;
        }
        const text = (data.result ?? data.text ?? '').trim();
        if (!text) {
          pushToast('Ekstensi Gerakin Bridge mengembalikan jawaban kosong.', 'error');
          return;
        }
        Promise.resolve(onParseResponseRef.current(text))
          .then(() => {
            setSentOnce(true);
            pushToast('Jawaban AI otomatis diterapkan lewat Gerakin Bridge!', 'success');
          })
          .catch((err) => {
            pushToast(
              err instanceof Error ? err.message : 'Format jawaban dari Bridge tidak dikenali.',
              'error',
            );
          });
      }
    };

    window.addEventListener('message', onMessage);
    window.postMessage({ type: 'GERAKIN_BRIDGE_PING' }, '*');
    const retryPing = window.setTimeout(() => {
      window.postMessage({ type: 'GERAKIN_BRIDGE_PING' }, '*');
    }, 800);

    return () => {
      window.removeEventListener('message', onMessage);
      window.clearTimeout(retryPing);
      if (pendingBridgeRef.current) {
        window.clearTimeout(pendingBridgeRef.current.timer);
        pendingBridgeRef.current = null;
      }
    };
  }, [pushToast]);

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
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setProviderMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProviderMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [providerMenuOpen]);

  const usesMcpPrompt = Boolean(mcpPrompt);
  const cleanPrompt = usesMcpPrompt ? (mcpPrompt || '').trim() : prompt.trim();
  const qParam = cleanPrompt ? new URLSearchParams({ q: cleanPrompt }).toString() : '';
  const canPrefillUrl = Boolean(cleanPrompt) && (provider === 'claude' || provider === 'chatgpt') && qParam.length <= 7500;
  const directProviderUrl =
    provider === 'chatgpt'
      ? canPrefillUrl
        ? `https://chatgpt.com/?${qParam}`
        : 'https://chatgpt.com/'
      : provider === 'claude'
        ? canPrefillUrl
          ? `https://claude.ai/new?${qParam}`
          : 'https://claude.ai/new'
        : 'https://gemini.google.com/app';

  const handlePrimaryLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setProviderMenuOpen(false);
    if (bridgeBusy) {
      e.preventDefault();
      return;
    }
    if (!cleanPrompt) {
      e.preventDefault();
      pushToast('Prompt belum siap — lengkapi pengaturan terlebih dahulu.', 'error');
      return;
    }

    // Copy synchronously BEFORE <a target="_blank"> blurs the tab (critical for Gemini & popup focus!)
    const copiedSync = copyToClipboardSync(cleanPrompt);
    if (!copiedSync) {
      void copyToClipboard(cleanPrompt);
    }

    setSentOnce(true);
    setShowPasteBox(true);
    if (usesMcpPrompt) {
      notifyAiSent();
    }
    if (canPrefillUrl) {
      pushToast(
        t(
          `Prompt disalin & tab ${activeProviderLabel} dibuka — kirim di sana lalu tempel balasannya di bawah.`,
          `Prompt copied & ${activeProviderLabel} opened — send it there, then paste the reply below.`,
        ),
        'success',
      );
    } else {
      pushToast(
        t(
          `Prompt sudah disalin ke clipboard — tekan Ctrl+V di kotak chat ${activeProviderLabel} lalu kirim.`,
          `Prompt copied to clipboard — press Ctrl+V in ${activeProviderLabel} chat and send.`,
        ),
        'info',
      );
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (!clipText.trim()) {
        pushToast('Clipboard masih kosong — salin balasan dari tab AI dulu.', 'info');
        return;
      }
      setPastedReply(clipText);
      pushToast('Balasan dari clipboard berhasil ditempel!', 'success');
    } catch {
      pushToast('Izin clipboard diblokir browser — tekan Ctrl+V langsung di kotak teks.', 'info');
    }
  };

  const handleApplyPastedReply = async () => {
    const raw = pastedReply.trim();
    if (!raw) {
      pushToast('Tempel jawaban dari AI terlebih dahulu.', 'error');
      return;
    }
    setApplyingReply(true);
    try {
      if (usesMcpPrompt) {
        const grkPacket = extractGrkPacket(raw);
        if (!grkPacket || !activeProjectId) {
          setPasteGuardOpen(true);
          return;
        }
        try {
          const decoded = await apiFetch<{
            ok?: boolean;
            project?: ProjectData;
            data?: ProjectData;
            message?: string;
          }>('/api/mcp-decode', {
            method: 'POST',
            body: JSON.stringify({ projectId: activeProjectId, packet: grkPacket }),
          });
          notifyProjectDecoded(decoded?.project || decoded?.data || null);
          setPastedReply('');
          setShowPasteBox(false);
          setSentOnce(true);
          pushToast(
            decoded?.message || 'Respons MCP Gerakin berhasil diterapkan ke proyek!',
            'success',
          );
          return;
        } catch {
          setPasteGuardOpen(true);
          return;
        }
      }

      await onParseResponse(raw);
      setPastedReply('');
      setShowPasteBox(false);
      setSentOnce(true);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Format jawaban AI belum sesuai — pastikan menyalin seluruh balasannya.',
        'error',
      );
    } finally {
      setApplyingReply(false);
    }
  };

  const handleByokAuto = async () => {
    if (!activeByokProvider) return;
    setBusyByok(true);
    try {
      const res = await apiFetch<{ text: string }>('/api/ai/ask', {
        method: 'POST',
        body: JSON.stringify({ provider: activeByokProvider, prompt }),
      });
      await onParseResponse(res.text);
      setSentOnce(true);
      pushToast('Berhasil diproses otomatis pakai key kamu!', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Gagal memanggil AI.', 'error');
    } finally {
      setBusyByok(false);
    }
  };

  return (
    <div ref={rootRef} className="ai-send-card" aria-label={title}>
      {hasByok && (
        <button
          type="button"
          className="btn-glass studio-compact-btn w-full justify-center"
          disabled={busyByok || bridgeBusy}
          onClick={() => void handleByokAuto()}
        >
          <Sparkles size={13} aria-hidden="true" />
          <span>
            {busyByok
              ? t(`Memproses key ${activeByokProvider}…`, `Processing ${activeByokProvider} key…`)
              : t(
                  `Otomatis pakai key ${activeByokProvider === 'claude' ? 'Claude' : 'Gemini'}`,
                  `Auto with ${activeByokProvider === 'claude' ? 'Claude' : 'Gemini'} key`,
                )}
          </span>
        </button>
      )}

      {/* Clean horizontal row: Primary link opening provider tab + AI Provider icon picker */}
      <div className="ai-send-row">
        <a
          href={directProviderUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ai-send-primary-btn no-underline"
          aria-disabled={bridgeBusy}
          onClick={handlePrimaryLinkClick}
          title={`${title} · ${activeProviderLabel}`}
        >
          {hasSent || sentOnce ? (
            <RefreshCw size={14} aria-hidden="true" />
          ) : (
            <Send size={14} aria-hidden="true" />
          )}
          <span>
            {bridgeBusy
              ? t(`Memproses ${activeProviderLabel}…`, `Running ${activeProviderLabel}…`)
              : hasSent || sentOnce
                ? t('Kirim ulang', 'Resend')
                : t(`Kirim ke ${activeProviderLabel}`, `Send to ${activeProviderLabel}`)}
          </span>
        </a>

        <div className="ai-provider-wrap">
          <button
            ref={providerBtnRef}
            type="button"
            className="ai-provider-btn"
            disabled={bridgeBusy}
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
            typeof document !== 'undefined' &&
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

      {/* Paste AI reply box — compact toggle, auto-opens after sending */}
      {!showPasteBox ? (
        <button
          type="button"
          onClick={() => setShowPasteBox(true)}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--glass-border)] bg-[var(--website-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--website-muted)] transition-colors hover:border-[var(--website-primary)]/50 hover:text-[var(--website-ink)]"
        >
          <ClipboardPaste size={13} aria-hidden="true" />
          <span>{t('Sudah dapat jawaban? Tempel balasan AI', 'Got a reply? Paste AI response')}</span>
        </button>
      ) : (
        <div className="grid gap-2.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] p-3">
          <div className="grid gap-0.5">
            <label className="text-xs font-semibold text-[var(--website-ink)]">
              {t('Tempel balasan dari AI', 'Paste AI response')}
            </label>
            <p className="m-0 text-[11px] leading-snug text-[var(--website-muted)]">
              {t('Salin balasan dari tab AI lalu tempel di bawah', 'Copy the reply from the AI tab, then paste it below')}
            </p>
          </div>
          <div className="relative">
            <textarea
              rows={4}
              className="textarea !min-h-[96px] !pb-9 !text-xs w-full"
              placeholder={t(
                `Tempel (Ctrl+V) seluruh balasan dari ${activeProviderLabel} di sini...`,
                `Paste (Ctrl+V) the full reply from ${activeProviderLabel} here...`,
              )}
              value={pastedReply}
              onChange={(e) => setPastedReply(e.target.value)}
            />
            <button
              type="button"
              onClick={() => void handlePasteFromClipboard()}
              title={t('Tempel dari Clipboard', 'Paste from Clipboard')}
              className="absolute right-2 bottom-2 inline-flex cursor-pointer items-center gap-1 rounded-md border border-solid border-[var(--glass-border)] bg-[var(--website-surface)] px-2 py-1 text-[11px] font-medium text-[var(--website-ink)] transition-colors hover:border-[var(--website-primary)]/60"
            >
              <ClipboardPaste size={12} aria-hidden="true" />
              <span>{t('Tempel', 'Paste')}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShowPasteBox(false)}
              className="btn-glass studio-compact-btn w-full justify-center text-xs"
            >
              <span>{t('Tutup', 'Close')}</span>
            </button>
            <button
              type="button"
              className="btn-primary studio-compact-btn w-full justify-center !text-white disabled:opacity-45 text-xs"
              disabled={applyingReply || !pastedReply.trim()}
              onClick={() => void handleApplyPastedReply()}
            >
              <span className="truncate">
                {applyingReply ? t('Menerapkan…', 'Applying…') : actionLabel || t('Terapkan hasil', 'Apply result')}
              </span>
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pasteGuardOpen}
        onOpenChange={setPasteGuardOpen}
        title="Respons belum menggunakan MCP Gerakin"
        description="Format respons belum sesuai atau belum dihasilkan melalui MCP Gerakin. Hubungkan MCP Gerakin terlebih dahulu di AI kamu, lalu kirim ulang perintahnya."
        cancelLabel="Tutup"
        confirmLabel="Hubungkan MCP"
        destructive={false}
        onConfirm={() => {
          setPasteGuardOpen(false);
          openOnboarding();
        }}
      />
    </div>
  );
};
