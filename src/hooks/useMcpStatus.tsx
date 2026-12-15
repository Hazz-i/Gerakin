import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';
import type { ProjectData } from '@/types/gerakin';

export interface McpStatusPayload {
  enabled: boolean;
  connected: boolean;
  provider: string | null;
  lastSeenAt: string | null;
  mcpBaseUrl: string;
  mcpUrl: string;
  token: string;
}

interface McpStatusContextValue {
  enabled: boolean;
  connected: boolean;
  provider: string | null;
  lastSeenAt: string | null;
  mcpBaseUrl: string;
  mcpUrl: string;
  token: string;
  loading: boolean;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;
  openOnboarding: () => void;
  lastAiSentAt: number;
  notifyAiSent: () => void;
  activeProjectId: string | null;
  syncVersion: number;
  latestDecodedProject: ProjectData | null;
  notifyProjectDecoded: (project?: ProjectData | null) => void;
  refreshStatus: () => Promise<McpStatusPayload | null>;
  rotateToken: () => Promise<McpStatusPayload | null>;
}

const DEFAULT_STATUS: McpStatusPayload = {
  enabled: true,
  connected: false,
  provider: null,
  lastSeenAt: null,
  mcpBaseUrl: '',
  mcpUrl: '',
  token: '',
};

const McpStatusContext = createContext<McpStatusContextValue>({
  ...DEFAULT_STATUS,
  loading: false,
  onboardingOpen: false,
  setOnboardingOpen: () => undefined,
  openOnboarding: () => undefined,
  lastAiSentAt: 0,
  notifyAiSent: () => undefined,
  activeProjectId: null,
  syncVersion: 0,
  latestDecodedProject: null,
  notifyProjectDecoded: () => undefined,
  refreshStatus: async () => null,
  rotateToken: async () => null,
});

export const McpStatusProvider: React.FC<{
  activeProjectId?: string | null;
  children: React.ReactNode;
}> = ({ activeProjectId = null, children }) => {
  const [status, setStatus] = useState<McpStatusPayload>(DEFAULT_STATUS);
  const [loading, setLoading] = useState(true);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [lastAiSentAt, setLastAiSentAt] = useState(0);
  const [syncVersion, setSyncVersion] = useState(0);
  const [latestDecodedProject, setLatestDecodedProject] = useState<ProjectData | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshStatus = useCallback(async (): Promise<McpStatusPayload | null> => {
    try {
      const data = await apiFetch<McpStatusPayload>('/api/mcp-status', {
        cache: 'no-store',
      });
      if (mountedRef.current && data && typeof data === 'object') {
        const normalized: McpStatusPayload = {
          enabled: data.enabled !== false,
          connected: Boolean(data.connected),
          provider: data.provider ?? null,
          lastSeenAt: data.lastSeenAt ?? null,
          mcpBaseUrl: data.mcpBaseUrl || '',
          mcpUrl: data.mcpUrl || '',
          token: data.token || '',
        };
        setStatus(normalized);
        setLoading(false);
        return normalized;
      }
      if (mountedRef.current) setLoading(false);
      return null;
    } catch {
      if (mountedRef.current) setLoading(false);
      return null;
    }
  }, []);

  const rotateToken = useCallback(async (): Promise<McpStatusPayload | null> => {
    const data = await apiFetch<McpStatusPayload>('/api/mcp-token/rotate', {
      method: 'POST',
      cache: 'no-store',
    });
    if (mountedRef.current && data && typeof data === 'object') {
      const normalized: McpStatusPayload = {
        enabled: data.enabled !== false,
        connected: Boolean(data.connected),
        provider: data.provider ?? null,
        lastSeenAt: data.lastSeenAt ?? null,
        mcpBaseUrl: data.mcpBaseUrl || '',
        mcpUrl: data.mcpUrl || '',
        token: data.token || '',
      };
      setStatus(normalized);
      return normalized;
    }
    return null;
  }, []);

  useEffect(() => {
    void refreshStatus();

    const onFocus = () => {
      void refreshStatus();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshStatus();
      }
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [refreshStatus]);

  const openOnboarding = useCallback(() => {
    setOnboardingOpen(true);
  }, []);

  const notifyAiSent = useCallback(() => {
    setLastAiSentAt(Date.now());
  }, []);

  const notifyProjectDecoded = useCallback((project?: ProjectData | null) => {
    if (project) setLatestDecodedProject(project);
    setSyncVersion((v) => v + 1);
  }, []);

  const value = useMemo<McpStatusContextValue>(
    () => ({
      ...status,
      loading,
      onboardingOpen,
      setOnboardingOpen,
      openOnboarding,
      lastAiSentAt,
      notifyAiSent,
      activeProjectId,
      syncVersion,
      latestDecodedProject,
      notifyProjectDecoded,
      refreshStatus,
      rotateToken,
    }),
    [
      status,
      loading,
      onboardingOpen,
      openOnboarding,
      lastAiSentAt,
      notifyAiSent,
      activeProjectId,
      syncVersion,
      latestDecodedProject,
      notifyProjectDecoded,
      refreshStatus,
      rotateToken,
    ],
  );

  return <McpStatusContext.Provider value={value}>{children}</McpStatusContext.Provider>;
};

export function useMcpStatus() {
  return useContext(McpStatusContext);
}
