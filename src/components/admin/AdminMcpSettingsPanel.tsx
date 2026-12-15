import React, { useCallback, useEffect, useState } from 'react';
import { Plug, RotateCcw, Save } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ListRowsSkeleton } from '@/components/skeleton';
import { useToast } from '@/components/ToastProvider';
import { apiFetch } from '@/lib/api';
import { useLocale } from '@/lib/i18n';

export interface McpSettingsPayload {
  enabled: boolean;
  mcpUrl: string;
  promptTemplate: string;
  providerUrls: {
    claude: string;
    chatgpt: string;
    gemini: string;
  };
}

interface McpAdminResponse {
  settings: McpSettingsPayload;
  defaults: McpSettingsPayload;
  effective: McpSettingsPayload;
}

const EMPTY_SETTINGS: McpSettingsPayload = {
  enabled: true,
  mcpUrl: '',
  promptTemplate: '',
  providerUrls: {
    claude: '',
    chatgpt: '',
    gemini: '',
  },
};

export const AdminMcpSettingsPanel: React.FC = () => {
  const { t } = useLocale();
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [form, setForm] = useState<McpSettingsPayload>(EMPTY_SETTINGS);
  const [defaults, setDefaults] = useState<McpSettingsPayload>(EMPTY_SETTINGS);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<McpAdminResponse>('/api/admin/mcp-settings', { cache: 'no-store' });
      setForm(res.settings);
      setDefaults(res.defaults);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : t('Gagal memuat konfigurasi MCP.', 'Failed to load MCP settings.'),
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [pushToast, t]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch<McpAdminResponse & { ok: boolean }>('/api/admin/mcp-settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setForm(res.settings);
      setDefaults(res.defaults);
      pushToast(t('Konfigurasi MCP berhasil disimpan.', 'MCP settings saved.'), 'success');
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : t('Gagal menyimpan konfigurasi MCP.', 'Failed to save MCP settings.'),
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      const res = await apiFetch<McpAdminResponse & { ok: boolean }>('/api/admin/mcp-settings', {
        method: 'PUT',
        body: JSON.stringify({ reset: true }),
      });
      setForm(res.settings);
      setDefaults(res.defaults);
      pushToast(t('Konfigurasi MCP dikembalikan ke default .env.', 'MCP settings reset to .env defaults.'), 'info');
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : t('Gagal mereset konfigurasi MCP.', 'Failed to reset MCP settings.'),
        'error',
      );
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-1">
          <h1 className="font-display m-0 text-2xl font-bold tracking-tight text-[var(--website-ink)]">
            {t('Konfigurasi MCP', 'MCP Configuration')}
          </h1>
          <p className="m-0 text-sm text-[var(--website-muted)]">
            {t(
              'Kelola URL server MCP, template prompt integrasi, dan link provider untuk modal Hubungkan AI.',
              'Manage the MCP server URL, integration prompt template, and provider links for Connect AI.',
            )}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            form.enabled
              ? 'bg-emerald-500/15 text-emerald-600'
              : 'bg-[var(--website-elevated)] text-[var(--website-muted)]'
          }`}
        >
          <Plug className="size-3.5" aria-hidden="true" />
          <span>{form.enabled ? t('Aktif', 'Enabled') : t('Nonaktif', 'Disabled')}</span>
        </span>
      </div>

      {loading ? (
        <ListRowsSkeleton count={4} />
      ) : (
        <form onSubmit={(e) => void handleSave(e)} className="grid gap-5">
          {/* Status & URL MCP */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('Server & Status MCP', 'MCP Server & Status')}</CardTitle>
              <CardDescription>
                {t(
                  'Kosongkan input untuk memakai nilai bawaan dari .env server.',
                  'Leave fields blank to inherit defaults from server .env.',
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] px-4 py-3">
                <div className="grid gap-0.5">
                  <span className="text-sm font-semibold text-[var(--website-ink)]">
                    {t('Aktifkan integrasi MCP', 'Enable MCP integration')}
                  </span>
                  <span className="text-xs text-[var(--website-muted)]">
                    {t(
                      'Menentukan apakah prompt & onboarding integrasi MCP aktif untuk pengguna.',
                      'Controls whether MCP integration onboarding is enabled for users.',
                    )}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm((prev) => ({ ...prev, enabled: e.target.checked }))}
                  className="size-4 shrink-0 accent-[var(--website-primary)]"
                />
              </label>

              <label className="grid gap-1.5">
                <span className="text-xs font-semibold text-[var(--website-ink)]">
                  {t('URL MCP Gerakin', 'Gerakin MCP URL')}
                </span>
                <input
                  type="url"
                  className="field"
                  placeholder={defaults.mcpUrl || `${window.location.origin}/mcp`}
                  value={form.mcpUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, mcpUrl: e.target.value }))}
                />
                <span className="text-[11.5px] text-[var(--website-muted)]">
                  {defaults.mcpUrl
                    ? t(`Default .env: ${defaults.mcpUrl}`, `Default .env: ${defaults.mcpUrl}`)
                    : t(`Fallback otomatis: ${window.location.origin}/mcp`, `Automatic fallback: ${window.location.origin}/mcp`)}
                </span>
              </label>
            </CardContent>
          </Card>

          {/* Template Prompt Integrasi */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t('Template Prompt Integrasi', 'Integration Prompt Template')}
              </CardTitle>
              <CardDescription>
                {t(
                  'Prompt ini otomatis disalin dan dikirim saat pengguna mengklik Kirim ke Claude / ChatGPT / Gemini.',
                  'This prompt is automatically copied and sent when users click Send to Claude / ChatGPT / Gemini.',
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--website-muted)]">
                <span>{t('Placeholder tersedia:', 'Available placeholders:')}</span>
                <code className="rounded-md border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--website-ink)]">
                  {'{{mcp_url}}'}
                </code>
                <code className="rounded-md border border-solid border-[var(--glass-border)] bg-[var(--website-canvas)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--website-ink)]">
                  {'{{provider}}'}
                </code>
              </div>
              <textarea
                rows={5}
                className="textarea font-mono text-xs leading-relaxed"
                placeholder={defaults.promptTemplate}
                value={form.promptTemplate}
                onChange={(e) => setForm((prev) => ({ ...prev, promptTemplate: e.target.value }))}
              />
            </CardContent>
          </Card>

          {/* Provider Links Override */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t('Link Provider AI (Opsional)', 'AI Provider Links (Optional)')}
              </CardTitle>
              <CardDescription>
                {t(
                  'Override URL tujuan untuk masing-masing provider. Biarkan kosong untuk memakai URL bawaan.',
                  'Override destination URLs per provider. Leave empty to use built-in defaults.',
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold text-[var(--website-ink)]">Claude URL</span>
                <input
                  type="url"
                  className="field"
                  placeholder={defaults.providerUrls.claude || 'https://claude.ai/new'}
                  value={form.providerUrls.claude}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      providerUrls: { ...prev.providerUrls, claude: e.target.value },
                    }))
                  }
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold text-[var(--website-ink)]">ChatGPT URL</span>
                <input
                  type="url"
                  className="field"
                  placeholder={defaults.providerUrls.chatgpt || 'https://chatgpt.com/'}
                  value={form.providerUrls.chatgpt}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      providerUrls: { ...prev.providerUrls, chatgpt: e.target.value },
                    }))
                  }
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold text-[var(--website-ink)]">Gemini URL</span>
                <input
                  type="url"
                  className="field"
                  placeholder={defaults.providerUrls.gemini || 'https://gemini.google.com/app'}
                  value={form.providerUrls.gemini}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      providerUrls: { ...prev.providerUrls, gemini: e.target.value },
                    }))
                  }
                />
              </label>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              className="btn-glass studio-compact-btn"
              disabled={saving || resetting}
              onClick={() => void handleReset()}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>{resetting ? t('Mereset…', 'Resetting…') : t('Reset ke default .env', 'Reset to .env defaults')}</span>
            </button>
            <button
              type="submit"
              className="btn-primary studio-compact-btn"
              disabled={saving || resetting}
            >
              <Save className="size-3.5" aria-hidden="true" />
              <span>{saving ? t('Menyimpan…', 'Saving…') : t('Simpan perubahan', 'Save changes')}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
