import { apiFetch, getAuthToken } from '@/lib/api';
import type { ProjectData, SceneItem, StyleCard } from '@/types/gerakin';

export type BridgeProvider = 'claude' | 'chatgpt' | 'gemini';
export type PromptBuildKind = 'ideas' | 'narration' | 'animation' | 'voice' | 'revision';

export interface PromptBuildExtra {
  style?: StyleCard;
  scenes?: SceneItem[];
  startIndex?: number;
  revisionNote?: string;
  errorMsg?: string;
  expectedFormat?: string;
}

export interface PromptBuildResponse {
  prompt: string;
  kind: PromptBuildKind;
  watermark_id: string;
}

export interface PromptTicketResponse {
  ticket: string;
  ticket_url: string;
  expires_in: number;
}

export interface BridgeDetectResult {
  available: boolean;
  version?: string;
  providers?: BridgeProvider[];
}

export interface BridgeProgress {
  jobId: string;
  stage: string;
  message: string;
}

export interface RunBridgeOptions {
  provider: BridgeProvider;
  ticketUrl?: string;
  promptFallback?: string;
  onProgress?: (progress: BridgeProgress) => void;
  timeoutMs?: number;
}

export function requestPromptBuild(params: {
  kind: PromptBuildKind;
  project: ProjectData;
  extra?: PromptBuildExtra;
}): Promise<PromptBuildResponse> {
  return apiFetch<PromptBuildResponse>('/api/prompts/build', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function createPromptTicket(params: {
  kind: PromptBuildKind | string;
  project?: ProjectData;
  extra?: PromptBuildExtra;
  prompt?: string;
}): Promise<PromptTicketResponse> {
  return apiFetch<PromptTicketResponse>('/api/prompts/ticket', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function detectGerakinBridge(timeoutMs = 800): Promise<BridgeDetectResult> {
  return new Promise((resolve) => {
    let settled = false;

    const finish = (result: BridgeDetectResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      resolve(result);
    };

    const onMessage = (event: MessageEvent) => {
      if (event.source !== window) return;
      const data = event.data as {
        source?: string;
        type?: string;
        version?: string;
        providers?: BridgeProvider[];
      } | null;
      if (!data || data.source !== 'gerakin-bridge') return;
      if (data.type === 'GERAKIN_BRIDGE_READY') {
        finish({
          available: true,
          version: data.version,
          providers: data.providers,
        });
      }
    };

    const timer = window.setTimeout(() => finish({ available: false }), timeoutMs);
    window.addEventListener('message', onMessage);
    window.postMessage({ source: 'gerakin-app', type: 'GERAKIN_BRIDGE_PING' }, '*');
  });
}

export function runViaGerakinBridge(options: RunBridgeOptions): Promise<string> {
  const { provider, ticketUrl, promptFallback, onProgress, timeoutMs = 190_000 } = options;
  const jobId = `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return new Promise((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
    };

    const onMessage = (event: MessageEvent) => {
      if (event.source !== window) return;
      const data = event.data as {
        source?: string;
        type?: string;
        jobId?: string;
        stage?: string;
        message?: string;
        text?: string;
        error?: string;
      } | null;

      if (!data || data.source !== 'gerakin-bridge' || data.jobId !== jobId) return;

      if (data.type === 'GERAKIN_BRIDGE_PROGRESS') {
        onProgress?.({
          jobId,
          stage: data.stage || 'running',
          message: data.message || 'Memproses di tab AI...',
        });
        return;
      }

      if (data.type === 'GERAKIN_BRIDGE_RESULT') {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(data.text || '');
        return;
      }

      if (data.type === 'GERAKIN_BRIDGE_ERROR') {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error(data.error || 'Gagal menjalankan prompt lewat Gerakin Bridge.'));
      }
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Waktu tunggu Gerakin Bridge habis. Pastikan ekstensi aktif dan tab AI sudah login.'));
    }, timeoutMs);

    window.addEventListener('message', onMessage);
    window.postMessage(
      {
        source: 'gerakin-app',
        type: 'GERAKIN_BRIDGE_RUN',
        jobId,
        provider,
        ticketUrl,
        authToken: getAuthToken() || undefined,
        promptFallback,
      },
      '*'
    );
  });
}
