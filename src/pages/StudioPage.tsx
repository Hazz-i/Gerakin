import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { apiFetch, getAuthToken } from '@/lib/api';
import {
  buildMcpIdeasPrompt,
  buildMcpRevisionPrompt,
  buildMcpScriptPrompt,
  extractGrkPacket,
} from '@/lib/mcpPrompts';
import { McpStatusProvider, useMcpStatus } from '@/hooks/useMcpStatus';
import { ROUTES } from '@/lib/routes';
import { ProjectDashboard } from './ProjectDashboard';
import type {
  AccountInfo,
  CameraMove,
  ProjectData,
  SceneItem,
  SceneTheme,
  StyleCard,
} from '@/types/gerakin';
import { RATIO_DIMS } from '@/types/gerakin';
import {
  createEmptyProject,
  loadLocalProjects,
  normalizeProject,
  saveLocalProjects,
} from '@/lib/projectsStore';
import {
  getAllStyles,
  getStyleById,
  loadCustomStyles,
  saveCustomStyle,
} from '@/lib/stylesCatalog';
import {
  batchSize,
  buildIdeaPrompt,
  buildNarrationPrompt,
  buildVoiceText,
  usesIdeas,
} from '@/prompts/builders';
import {
  parseIdeasResponse,
  parseNarrationResponse,
} from '@/prompts/parsers';
import { SendToAiCard } from '@/components/SendToAiCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { CustomStyleModal } from '@/components/CustomStyleModal';
import { makeDemoProject } from '@/engine/demoScenes';
import { StylePickerModal } from '@/components/StylePickerModal';
import { useToast } from '@/components/ToastProvider';
import { getTotalDuration, preloadWatermarkLogo, renderFrame } from '@/engine/renderer';
import { validateSceneInSandbox } from '@/engine/sandboxHost';
import { flavorForStyle, primeSfx, startSfxPlayback, stopAllSfx, unlockSfx } from '@/voice/sfxSynth';
import { buildSfxTimeline } from '@/voice/sfxTimeline';
import { syncAllScenesWords } from '@/voice/subtitleSync';
import { exportProjectInBrowser, type ExportProgress, type ExportResolution } from '@/exporter/mp4Exporter';
import { copyToClipboard } from '@/prompts/handoff';
import { autoSceneCount } from '@/components/SatsetFields';
import { SelectField } from '@/components/ui/select';
import { DashboardPageSkeleton, ProjectsPageSkeleton, StudioShellSkeleton } from '@/components/skeleton';
import { StudioHeader } from '@/components/studio/StudioHeader';
import { ProjectsSidebar } from '@/components/studio/ProjectsSidebar';
import { StepSettingsSidebar } from '@/components/studio/StepSettingsSidebar';
import { IdeaStage } from '@/components/studio/IdeaStage';
import { AnimationEditorPanel } from '@/components/studio/AnimationEditorPanel';
import { AnimationStage } from '@/components/studio/AnimationStage';
import { ExportVideoModal } from '@/components/studio/ExportVideoModal';
import { StudioModals } from '@/components/studio/StudioModals';
import { useGsapReveal } from '@/hooks/useGsapReveal';

const CAMERA_LABELS = {
  auto: 'Kamera: Otomatis',
  push: 'Zoom in',
  pull: 'Zoom out',
  'pan-left': 'Pan kiri',
  'pan-right': 'Pan kanan',
  'tilt-up': 'Tilt atas',
  'tilt-down': 'Tilt bawah',
  roll: 'Miring',
  orbit: 'Mengayun',
  crash: 'Crash zoom',
  handheld: 'Handheld',
  shake: 'Getar',
  static: 'Statis',
} satisfies Record<CameraMove, string>;

const CAMERA_ORDER = [
  'auto',
  'push',
  'pull',
  'roll',
  'orbit',
  'crash',
  'handheld',
  'shake',
  'pan-left',
  'pan-right',
  'tilt-up',
  'tilt-down',
  'static',
] as const satisfies readonly CameraMove[];

interface StudioPageProps {
  projectId?: string;
  account: AccountInfo;
  onAccountUpdated: (acc: AccountInfo) => void;
  onLogout: () => void;
  onOpenUpgrade: (reason: 'project' | 'export' | 'expired' | 'browse' | 'custom_style') => void;
  onNavigate: (hash: string) => void;
}

export const StudioPage: React.FC<StudioPageProps> = (props) => {
  const userId = props.account.user_id;
  const [initial, setInitial] = useState<ProjectData[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const saved = loadLocalProjects(userId);
    if (saved.length) {
      setInitial(saved);
      return;
    }
    apiFetch<{ projects: { data: ProjectData }[] }>('/api/projects/list')
      .then(({ projects }) => {
        if (cancelled) return;
        const legacy = new Map(loadLocalProjects().map((p) => [p.id, p]));
        const owned = projects
          .filter((row) => row.data?.id)
          .map(({ data }) => {
            const draft = legacy.get(data.id);
            return normalizeProject(draft && draft.updatedAt > data.updatedAt ? draft : data);
          });
        saveLocalProjects(owned, userId);
        setInitial(owned);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (!initial) {
    if (failed) {
      return (
        <main className="login-screen">
          <button type="button" className="btn-glass" onClick={() => location.reload()}>
            Proyek gagal dimuat. Coba lagi
          </button>
        </main>
      );
    }
    if (props.projectId) return <StudioShellSkeleton step={1} />;
    return window.location.pathname.includes('/projects') ? <ProjectsPageSkeleton /> : <DashboardPageSkeleton />;
  }

  if (!props.projectId || !initial.some((p) => p.id === props.projectId)) {
    return <ProjectDashboard {...props} projects={initial} />;
  }

  return (
    <McpStatusProvider activeProjectId={props.projectId}>
      <StudioWorkspace {...props} initial={initial} activeProjectId={props.projectId} />
    </McpStatusProvider>
  );
};

const StudioWorkspace: React.FC<
  StudioPageProps & { initial: ProjectData[]; activeProjectId: string }
> = ({
  activeProjectId,
  initial,
  account,
  onAccountUpdated,
  onLogout,
  onOpenUpgrade,
  onNavigate,
}) => {
  const { pushToast } = useToast();
  const {
    lastAiSentAt,
    openOnboarding: openMcpOnboarding,
    notifyAiSent,
    syncVersion,
    latestDecodedProject,
    notifyProjectDecoded,
  } = useMcpStatus();
  const [revisePasteGuardOpen, setRevisePasteGuardOpen] = useState(false);
  const isAdmin =
    String(account.role || '').toLowerCase() === 'admin' ||
    String(account.plan_label || '').toLowerCase().includes('admin');
  const isUnlimitedPlan = isAdmin || account.plan_slug === 'lifetime';
  const isFreePlan =
    !isAdmin && (account.limits.watermark || account.plan_slug === 'trial' || account.plan_slug === 'free');

  const [projects, setProjects] = useState(initial);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [autoSaveDialogOpen, setAutoSaveDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    run: () => void | Promise<void>;
  } | null>(null);

  // Styles
  const [styles, setStyles] = useState<StyleCard[]>(() => getAllStyles());
  const [customStyleOpen, setCustomStyleOpen] = useState(false);
  const [stylePickerOpen, setStylePickerOpen] = useState(false);

  // Modals
  const [keysModalOpen, setKeysModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [byokProvider, setByokProvider] = useState<'elevenlabs' | 'gemini'>('gemini');
  const [byokInput, setByokInput] = useState('');
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackKind, setFeedbackKind] = useState<'saran' | 'masalah' | 'lainnya'>('saran');
  const [feedbackBody, setFeedbackBody] = useState('');
  const [updatesOpen, setUpdatesOpen] = useState(false);
  const [updatesLoading, setUpdatesLoading] = useState(false);
  const [updatesList, setUpdatesList] = useState<
    Array<{ id: string; kind: string; title: string; body: string }>
  >([]);

  // Step 3 voice recording
  const [recording, setRecording] = useState(false);
  const mediaRecRef = useRef<MediaRecorder | null>(null);

  // Step 4 player & export
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [playTime, setPlayTime] = useState(0);
  const [selectedSceneIdx, setSelectedSceneIdx] = useState(0);
  const [extraScenes, setExtraScenes] = useState('');
  const [codeEditorOpen, setCodeEditorOpen] = useState(false);
  const [codeDraft, setCodeDraft] = useState('');
  const [codeTestStatus, setCodeTestStatus] = useState('');
  const [reviseModalOpen, setReviseModalOpen] = useState(false);
  const [reviseFeedback, setReviseFeedback] = useState('');
  const [reviseRaw, setReviseRaw] = useState('');
  const [reviseError, setReviseError] = useState('');
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const playTimeRef = useRef(0);
  if (!playing) playTimeRef.current = playTime;

  const [exportRes, setExportRes] = useState<ExportResolution>('720p');
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);
  const [exportBlobUrl, setExportBlobUrl] = useState<string | null>(null);
  const [exportFilename, setExportFilename] = useState('video-gerakin.mp4');
  const exportAbortRef = useRef<AbortController | null>(null);

  const topicExamples = [
    'Cara berhenti overthinking jam 2 pagi',
    'Kenapa gaji cepat habis di minggu pertama',
    'Promo kopi susu gula aren UMKM',
  ];

  const project = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId],
  );
  const activeStyle = useMemo(() => getStyleById(project.styleId), [project.styleId, styles]);
  const [groupIndex, setGroupIndex] = useState(0);
  const [mobileStep4Tab, setMobileStep4Tab] = useState<'settings' | 'scene'>('settings');
  useEffect(() => setGroupIndex(0), [project.id]);
  useEffect(() => {
    const logoUrl = project.watermark?.logoDataUrl;
    if (!logoUrl) return;
    let active = true;
    void preloadWatermarkLogo(logoUrl).then(() => {
      if (active) setCanvasMountTick((n) => n + 1);
    });
    return () => {
      active = false;
    };
  }, [project.watermark?.logoDataUrl]);
  useGsapReveal(mainRef, { deps: [project.step, project.id], y: 10, duration: 0.28 });

  const size = batchSize(project);
  const groupCount = Math.ceil(project.scenes.length / size);
  const activeGroupIndex = Math.max(0, Math.min(groupIndex, Math.max(0, groupCount - 1)));
  const ideaPrompt = useMemo(
    () => (project.step === 1 && usesIdeas(project) ? buildIdeaPrompt(project, activeStyle) : ''),
    [project, activeStyle],
  );
  const visibleKeys = account.keys.filter((k) => k.provider !== 'claude');
  const byokProviders = useMemo(
    () => account.keys.map((k) => k.provider).filter((p) => p === 'gemini'),
    [account.keys],
  );

  const updateProject = (updater: (p: ProjectData) => ProjectData) => {
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === project.id ? { ...updater(p), updatedAt: new Date().toISOString() } : p,
      );
      saveLocalProjects(next, account.user_id);
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setAutoSaveDialogOpen(true);
      } else if (e.key === 'Escape' && autoSaveDialogOpen) {
        setAutoSaveDialogOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [autoSaveDialogOpen]);

  const pendingSync = useRef<(() => void) | null>(null);
  useEffect(() => {
    const sync = () => {
      pendingSync.current = null;
      apiFetch('/api/projects/put', {
        method: 'PUT',
        body: JSON.stringify({
          id: project.id,
          name: project.name,
          data: project,
          scene_count: project.scenes.length,
          duration_sec: getTotalDuration(project),
        }),
      }).catch(() => {});
    };
    pendingSync.current = sync;
    const timer = window.setTimeout(() => {
      sync();
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [project]);

  useEffect(
    () => () => {
      if (getAuthToken()) pendingSync.current?.();
    },
    [],
  );

  useEffect(() => {
    if (lastAiSentAt > 0 && getAuthToken()) {
      pendingSync.current?.();
    }
  }, [lastAiSentAt]);

  const projectRef = useRef(project);
  projectRef.current = project;

  useEffect(() => {
    if (!latestDecodedProject || latestDecodedProject.id !== projectRef.current.id) return;
    const normalized = normalizeProject(latestDecodedProject);
    setProjects((prev) => {
      const next = prev.map((p) => (p.id === normalized.id ? normalized : p));
      saveLocalProjects(next, account.user_id);
      return next;
    });
  }, [latestDecodedProject, account.user_id]);

  useEffect(() => {
    let active = true;

    const pullLatestFromServer = async (force = false) => {
      if (!active || (!force && pendingSync.current)) return;
      try {
        const res = await apiFetch<{ projects: { data: ProjectData }[] }>('/api/projects/list', {
          cache: 'no-store',
        });
        if (!active || !res?.projects?.length) return;
        const current = projectRef.current;
        const matched = res.projects.find((row) => row.data?.id === current.id)?.data;
        if (!matched) return;
        const serverTs = Date.parse(matched.updatedAt || '');
        const localTs = Date.parse(current.updatedAt || '');
        const isNewer =
          force ||
          (Number.isFinite(serverTs) && Number.isFinite(localTs) && serverTs > localTs) ||
          (matched.updatedAt && current.updatedAt && matched.updatedAt > current.updatedAt);
        if (!isNewer) return;

        const normalized = normalizeProject(matched);
        setProjects((prev) => {
          const next = prev.map((p) => (p.id === normalized.id ? normalized : p));
          saveLocalProjects(next, account.user_id);
          return next;
        });
        if (!force) {
          pushToast('Perubahan proyek dari AI tersinkron otomatis!', 'success');
        }
      } catch {
        // silent background sync retry
      }
    };

    if (syncVersion > 0) {
      void pullLatestFromServer(true);
    }

    const onFocus = () => {
      void pullLatestFromServer();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void pullLatestFromServer();
      }
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    let pollTimer: number | null = null;
    if (lastAiSentAt > 0 && Date.now() - lastAiSentAt < 180_000) {
      pollTimer = window.setInterval(() => {
        if (Date.now() - lastAiSentAt >= 180_000) {
          if (pollTimer !== null) {
            window.clearInterval(pollTimer);
            pollTimer = null;
          }
          return;
        }
        void pullLatestFromServer();
      }, 5000);
    }

    return () => {
      active = false;
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      if (pollTimer !== null) window.clearInterval(pollTimer);
    };
  }, [lastAiSentAt, syncVersion, account.user_id, pushToast]);

  const [canvasMountTick, setCanvasMountTick] = useState(0);

  // Static frame draw when paused
  useEffect(() => {
    if (project.step !== 4 || playing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dims = RATIO_DIMS[project.ratio] || RATIO_DIMS['9:16'];
    if (canvas.width !== dims.w) canvas.width = dims.w;
    if (canvas.height !== dims.h) canvas.height = dims.h;

    renderFrame({
      ctx,
      project,
      style: activeStyle,
      timeSec: playTime,
      showTrialWatermark: !isAdmin && account.limits.watermark,
    });
  }, [project, activeStyle, playing, playTime, account.limits.watermark, isAdmin, canvasMountTick]);

  useEffect(() => {
    const url = project.voice.audioUrl;
    if (!url) {
      voiceAudioRef.current = null;
      return;
    }
    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.volume = Math.max(0, Math.min(1, project.voice.volume ?? 1));
    voiceAudioRef.current = audio;
    return () => {
      audio.pause();
      if (voiceAudioRef.current === audio) voiceAudioRef.current = null;
    };
  }, [project.voice.audioUrl]);

  useEffect(() => {
    if (voiceAudioRef.current) {
      voiceAudioRef.current.volume = Math.max(0, Math.min(1, project.voice.volume ?? 1));
    }
  }, [project.voice.volume]);

  useEffect(() => {
    const url = project.bgMusic?.url;
    if (!url) {
      bgAudioRef.current = null;
      return;
    }
    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.loop = true;
    audio.volume = Math.max(0, Math.min(1, project.bgMusic?.volume ?? 0.25));
    bgAudioRef.current = audio;
    return () => {
      audio.pause();
      if (bgAudioRef.current === audio) bgAudioRef.current = null;
    };
  }, [project.bgMusic?.url]);

  useEffect(() => {
    if (bgAudioRef.current) {
      bgAudioRef.current.volume = Math.max(0, Math.min(1, project.bgMusic?.volume ?? 0.25));
    }
  }, [project.bgMusic?.volume]);

  const syncAudioPosition = (sec: number) => {
    const v = voiceAudioRef.current;
    if (v && Number.isFinite(v.duration)) {
      v.currentTime = Math.min(Math.max(0, sec), Math.max(0, v.duration - 0.05));
    }
    const bg = bgAudioRef.current;
    if (bg && Number.isFinite(bg.duration) && bg.duration > 0) {
      bg.currentTime = sec % bg.duration;
    }
  };

  useEffect(() => {
    if (!playing || project.step !== 4) return;
    const total = Math.max(1, getTotalDuration(project));
    const shots = project.sfxOn !== false ? buildSfxTimeline(project, activeStyle) : [];
    const kind = project.sfxKind === 'klasik' ? 'klasik' : 'sinematik';
    const flavor = flavorForStyle(activeStyle.id);
    if (shots.length) primeSfx(shots.map((shot) => shot.name), kind);
    const volume = project.sfxVolume ?? 0.85;
    const dims = RATIO_DIMS[project.ratio] || RATIO_DIMS['9:16'];

    let cur = playTimeRef.current >= total - 0.05 ? 0 : playTimeRef.current;
    const stopPlayback = startSfxPlayback(shots, () => cur, {
      kind,
      flavor,
      volume,
      recVolume: project.recVolume ?? 1,
    });
    const vAudio = voiceAudioRef.current;
    const bgAudio = bgAudioRef.current;
    const startAudio = () => {
      if (vAudio && Number.isFinite(vAudio.duration) && cur < vAudio.duration) {
        vAudio.currentTime = cur;
        vAudio.play().catch(() => {});
      }
      if (bgAudio) {
        if (Number.isFinite(bgAudio.duration) && bgAudio.duration > 0) bgAudio.currentTime = cur % bgAudio.duration;
        bgAudio.play().catch(() => {});
      }
    };
    if (vAudio && Number.isNaN(vAudio.duration)) {
      vAudio.addEventListener('loadedmetadata', startAudio, { once: true });
      if (vAudio.readyState === 0) vAudio.load();
    } else {
      startAudio();
    }

    let last = performance.now();
    let lastUiSync = last;
    let lastIdx = -1;
    let raf = 0;

    const sceneIndexAt = (sec: number) => {
      let acc = 0;
      for (let i = 0; i < project.scenes.length; i++) {
        acc += Math.max(1, project.scenes[i].duration || 4);
        if (sec < acc || i === project.scenes.length - 1) return i;
      }
      return 0;
    };

    const loop = (now: number) => {
      const dt = Math.max(0, (now - last) / 1000);
      last = now;
      const prev = cur;
      const audioMaster = vAudio && !vAudio.paused && !vAudio.ended ? vAudio.currentTime : null;
      cur = audioMaster !== null ? audioMaster : prev + dt;
      const wrapped = cur >= total;
      if (wrapped) {
        cur = 0;
        syncAudioPosition(0);
        if (vAudio && vAudio.paused) vAudio.play().catch(() => {});
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        if (canvas.width !== dims.w) canvas.width = dims.w;
        if (canvas.height !== dims.h) canvas.height = dims.h;
        renderFrame({
          ctx,
          project,
          style: activeStyle,
          timeSec: cur,
          showTrialWatermark: !isAdmin && account.limits.watermark,
        });
      }

      playTimeRef.current = cur;
      const idx = sceneIndexAt(cur);
      if (idx !== lastIdx) {
        lastIdx = idx;
        setSelectedSceneIdx(idx);
      }
      if (now - lastUiSync >= 80 || wrapped) {
        lastUiSync = now;
        setPlayTime(cur);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      stopPlayback();
      vAudio?.removeEventListener('loadedmetadata', startAudio);
      vAudio?.pause();
      bgAudio?.pause();
      stopAllSfx();
    };
  }, [playing, project, activeStyle, account.limits.watermark, isAdmin]);

  useEffect(() => {
    if (project.step !== 4 || project.sfxOn === false) return;
    const shots = buildSfxTimeline(project, activeStyle);
    primeSfx(shots.map((shot) => shot.name), project.sfxKind === 'klasik' ? 'klasik' : 'sinematik');
  }, [project.step, project.sfxOn, project.sfxKind, project.scenes, activeStyle]);

  const recheckedSfx = useRef(new Set<string>());
  useEffect(() => {
    if (project.step !== 4) return;
    const pending = project.scenes.filter(
      (scene) => scene.code && scene.codeError && !recheckedSfx.current.has(scene.id + scene.code),
    );
    if (!pending.length) return;
    let cancel = false;
    (async () => {
      const fixed = new Map<string, NonNullable<SceneItem['sfx']>>();
      for (const scene of pending) {
        const test = await validateSceneInSandbox(scene.code ?? '', scene.duration);
        if (cancel) return;
        const key = scene.id + (scene.code ?? '');
        if (test.ok) fixed.set(scene.id, test.sfx ?? []);
        else recheckedSfx.current.add(key);
      }
      if (!fixed.size || cancel) return;
      updateProject((p) => {
        const scenes = p.scenes.map((scene) =>
          fixed.has(scene.id) ? { ...scene, codeError: null, sfx: fixed.get(scene.id) } : scene,
        );
        return {
          ...p,
          scenes,
          stepsDone: { ...p.stepsDone, 4: scenes.every((scene) => Boolean(scene.code) && !scene.codeError) },
        };
      });
    })();
    return () => {
      cancel = true;
    };
  }, [project.id, project.step, project.scenes]);

  const handleSaveByokKey = async () => {
    if (!byokInput.trim()) return;
    try {
      await apiFetch('/api/keys', {
        method: 'POST',
        body: JSON.stringify({ provider: byokProvider, api_key: byokInput.trim() }),
      });
      const me = await apiFetch<{ account: AccountInfo }>('/api/account/me');
      onAccountUpdated(me.account);
      setByokInput('');
      pushToast(`API key ${byokProvider} tersimpan terenkripsi!`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Gagal menyimpan key.', 'error');
    }
  };

  const handleDeleteByokKey = (prov: string) => {
    setConfirmAction({
      title: `Hapus API key ${prov}?`,
      description: `API key ${prov} yang tersimpan akan dihapus dari akunmu.`,
      confirmLabel: 'Hapus',
      run: async () => {
        await apiFetch(`/api/keys?provider=${prov}`, { method: 'DELETE' });
        const me = await apiFetch<{ account: AccountInfo }>('/api/account/me');
        onAccountUpdated(me.account);
        pushToast(`API key ${prov} dihapus.`, 'info');
      },
    });
  };

  const handleStartRecording = async () => {
    if (recording) {
      mediaRecRef.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        updateProject((p) => ({
          ...p,
          voice: { ...p.voice, mode: 'record', audioUrl: url, stale: false },
          scenes: syncAllScenesWords(p.scenes),
          stepsDone: { ...p.stepsDone, 3: true },
        }));
        pushToast('Rekaman suara tersimpan & subtitle disinkronkan!', 'success');
      };
      mediaRecRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      pushToast('Izin mikrofon ditolak atau tidak tersedia.', 'error');
    }
  };

  const handleExportVideo = async () => {
    if (!project.scenes.length) {
      pushToast('Buat minimal 1 scene dulu sebelum export.', 'error');
      return;
    }
    setExporting(true);
    setExportBlobUrl(null);
    setExportProgress({ frame: 0, totalFrames: 1, percent: 0, etaSec: null });

    let reservationId = '';
    try {
      const resv = await apiFetch<{ reservation_id: string }>('/api/quota/reserve', {
        method: 'POST',
        body: JSON.stringify({ kind: 'export', resolution: exportRes }),
      });
      reservationId = resv.reservation_id;

      const ac = new AbortController();
      exportAbortRef.current = ac;
      const result = await exportProjectInBrowser({
        project,
        style: activeStyle,
        resolution: exportRes,
        showTrialWatermark: !isAdmin && account.limits.watermark,
        signal: ac.signal,
        onProgress: setExportProgress,
      });

      const committed = await apiFetch<{ account: AccountInfo }>('/api/quota/commit', {
        method: 'POST',
        body: JSON.stringify({ reservation_id: reservationId }),
      });
      onAccountUpdated(committed.account);

      const url = URL.createObjectURL(result.blob);
      setExportBlobUrl(url);
      setExportFilename(result.filename);
      pushToast('Video jadi!', 'success');
    } catch (err) {
      if (reservationId) {
        await apiFetch('/api/quota/release', {
          method: 'POST',
          body: JSON.stringify({ reservation_id: reservationId }),
        }).catch(() => {});
      }
      const msg = err instanceof Error ? err.message : 'Export gagal di perangkat ini.';
      if (msg === 'EXPORT_CANCELLED') {
        pushToast('Export dibatalkan. Kuota / kredit dikembalikan.', 'info');
      } else if (/kredit|habis|jatah/i.test(msg)) {
        onOpenUpgrade('export');
      } else {
        pushToast(msg, 'error');
      }
    } finally {
      setExporting(false);
      exportAbortRef.current = null;
    }
  };

  const totalDur = getTotalDuration(project);
  const selectedScene = project.scenes[selectedSceneIdx] || project.scenes[0];
  const hasActiveSubPlan =
    isAdmin ||
    account.plan_slug === 'lifetime' ||
    account.plan_slug === 'daily' ||
    account.plan_slug === 'weekly' ||
    account.plan_slug === 'monthly';
  const maxSeconds = 600;
  const planScenes = isUnlimitedPlan ? 120 : Math.max(1, Math.min(60, account.limits?.max_scenes || 60));
  const selectedIdea = project.ideas.find((idea) => idea.id === project.selectedIdeaId);

  const setDuration = (seconds: number) =>
    updateProject((p) => ({
      ...p,
      durationSec: seconds,
      sceneCount: p.scenesManual === false ? autoSceneCount(seconds, p.pace, planScenes) : p.sceneCount,
    }));

  function applyVideoStyle(style: StyleCard) {
    const demo = makeDemoProject(style);
    updateProject((p) => ({
      ...p,
      styleId: style.id,
      background: undefined,
      pace: demo.pace,
      subtitle: demo.subtitle,
      captionBy: undefined,
      scenes:
        p.styleId !== style.id
          ? p.scenes.map((sc) => (sc.code && !sc.codeStyleId ? { ...sc, codeStyleId: p.styleId } : sc))
          : p.scenes,
      sceneCount: p.scenesManual === false ? autoSceneCount(p.durationSec, demo.pace, planScenes) : p.sceneCount,
    }));
  }

  const narrationCard =
    project.step === 2 || (project.step === 1 && !usesIdeas(project)) ? (
      <SendToAiCard
        title="Buat naskah dengan AI"
        actionLabel="Buat naskah dari jawaban ini"
        hasSent={project.scenes.length > 0}
        mcpPrompt={buildMcpScriptPrompt(
          project.id,
          selectedIdea?.title || project.topic || project.promo?.productName || project.name,
        )}
        prompt={buildNarrationPrompt(project, activeStyle)}
        expectedFormatHint='{"title":"...","scenes":[{"text":"...","visual":"...","theme":"paper","duration":4.5,"emphasis":"kata","camera":"push"}]}'
        byokProviders={byokProviders}
        onParseResponse={(raw) => {
          const res = parseNarrationResponse(raw);
          let styleId = project.styleId;
          if (styleId === 'auto' && res.style && styles.some((s) => s.id === res.style)) {
            styleId = res.style;
          } else if (styleId === 'auto-new' && res.newStyle) {
            styleId = 'custom:' + Date.now().toString(36);
            setStyles([
              ...saveCustomStyle({
                ...activeStyle,
                id: styleId,
                isCustom: true,
                category: 'Gaya Custom',
                label: res.newStyle.name,
                direction: res.newStyle.prompt,
                colors: res.newStyle.colors,
                pace: res.newStyle.pace,
                background: res.background ?? activeStyle.background,
              }),
              ...styles.filter((s) => !s.isCustom),
            ]);
          }
          updateProject((p) => ({
            ...p,
            step: 2,
            scriptSeconds: p.durationSec,
            name: res.title || p.name,
            styleId,
            ...(styleId !== p.styleId && {
              pace: getStyleById(styleId).pace,
              subtitle: makeDemoProject(getStyleById(styleId)).subtitle,
            }),
            background: res.background,
            hook: res.hook,
            seo: res.seo,
            scenes: syncAllScenesWords(res.scenes),
            stepsDone: { ...p.stepsDone, 1: true, 2: true },
          }));
          pushToast(`${res.scenes.length} scene berhasil dimuat!`, 'success');
        }}
      />
    ) : null;

  const ideaAiCard =
    project.step === 1 && usesIdeas(project) ? (
      <SendToAiCard
        title="Minta 5 ide segar dari AI"
        actionLabel="Buat ide dari jawaban ini"
        hasSent={project.ideas.length > 0}
        mcpPrompt={buildMcpIdeasPrompt(project.id, project.topic || project.promo?.productName)}
        prompt={ideaPrompt}
        expectedFormatHint='{"ideas":[{"title":"...","hook":"...","angle":"...","genre":"Motivasi","visualStyle":"..."}]}'
        byokProviders={byokProviders}
        onParseResponse={(raw) => {
          const ideas = parseIdeasResponse(raw);
          updateProject((p) => ({
            ...p,
            ideas,
            selectedIdeaId: ideas[0]?.id || null,
            scriptSeconds: undefined,
            stepsDone: { ...p.stepsDone, 1: true },
          }));
          pushToast(`${ideas.length} ide berhasil dimuat!`, 'success');
        }}
      />
    ) : null;

  const handleCreateProject = () => {
    const created = createEmptyProject(`Proyek ${projects.length + 1}`);
    const next = [created, ...projects];
    saveLocalProjects(next, account.user_id);
    setProjects(next);
    pushToast('Proyek baru dibuat.', 'success');
    onNavigate(ROUTES.project(created.id));
  };

  const handleDeleteProject = (id: string) => {
    if (projects.length <= 1) return;
    const target = projects.find((p) => p.id === id);
    const next = projects.filter((p) => p.id !== id);
    saveLocalProjects(next, account.user_id);
    setProjects(next);
    pushToast(`Proyek "${target?.name.trim() || 'Tanpa judul'}" dihapus.`, 'info');
    if (id === project.id && next[0]) {
      onNavigate(ROUTES.project(next[0].id));
    }
  };

  const handleRenameProject = (id: string, nextName: string) => {
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === id ? { ...p, name: nextName, updatedAt: new Date().toISOString() } : p,
      );
      saveLocalProjects(next, account.user_id);
      return next;
    });
    pushToast('Nama proyek diperbarui.', 'success');
  };

  const openCodeEditorForSelected = () => {
    if (!selectedScene) return;
    setCodeDraft(
      selectedScene.code ||
        '(s, ctx) => {\n  s.ground(s.H * 0.68);\n  s.person(s.W / 2, s.H * 0.66, { pose: "wave", color: s.c[0] });\n}',
    );
    setCodeTestStatus('');
    setCodeEditorOpen(true);
  };

  return (
    <div className="dark studio-shell" data-step={project.step} style={{ color: 'var(--night-text)' }}>
      <div className="bg-mesh" aria-hidden="true" />

      <StudioHeader
        projectName={project.name}
        account={account}
        accountMenuOpen={accountMenuOpen}
        onToggleAccountMenu={() => setAccountMenuOpen((v) => !v)}
        onCloseAccountMenu={() => setAccountMenuOpen(false)}
        onOpenUpgrade={onOpenUpgrade}
        onNavigate={onNavigate}
        onOpenKeys={() => setKeysModalOpen(true)}
        onLogout={onLogout}
      />

      {/* Mobile Step 4: Sticky Export Video bar at top (below mobile header) */}
      {project.step === 4 && (
        <div className="lg:hidden sticky top-[54px] z-30 bg-[var(--website-canvas)] border-b border-[var(--glass-border)] px-3 py-2">
          <button
            type="button"
            className="btn-primary studio-sidebar-export-btn w-full justify-center"
            disabled={!project.scenes.length && !exporting && !exportBlobUrl}
            onClick={() => setExportModalOpen(true)}
          >
            <span>
              {exporting && exportProgress?.percent != null
                ? `Mengekspor ${exportProgress.percent}%…`
                : exportBlobUrl
                  ? 'Unduh / Export Video'
                  : 'Export Video'}
            </span>
          </button>
        </div>
      )}

      {/* BODY: Desktop 3 kolom · Mobile/Tablet gabung Hasil + Pengaturan tanpa panel Proyek */}
      <div className="studio-body">
        <ProjectsSidebar
          projects={projects}
          currentProjectId={project.id}
          unlimited
          maxProjects={0}
          exporting={exporting}
          onSelectProject={(id) => {
            onNavigate(ROUTES.project(id));
          }}
          onCreateProject={handleCreateProject}
          onDeleteProject={handleDeleteProject}
          onRenameProject={handleRenameProject}
        />

        <main ref={mainRef} key={`main-${project.step}`} className="studio-col studio-main-canvas">
          {project.step === 1 && (
            <IdeaStage
              project={project}
              activeStyle={activeStyle}
              stylesCount={styles.length}
              maxSeconds={maxSeconds}
              planScenes={planScenes}
              creditForLongDuration={!hasActiveSubPlan}
              credits={account.credits ?? 0}
              onNeedCredits={() => onOpenUpgrade('export')}
              onUpdateProject={updateProject}
              onSetDuration={setDuration}
              onOpenStylePicker={() => setStylePickerOpen(true)}
              onOpenCustomStyle={() => setCustomStyleOpen(true)}
              onSelectIdea={(idea) =>
                updateProject((p) => ({
                  ...p,
                  selectedIdeaId: idea.id,
                  name: idea.title,
                  scriptSeconds: undefined,
                  step: 2,
                  stepsDone: { ...p.stepsDone, 1: true },
                }))
              }
              onNextStep={() =>
                updateProject((p) => ({ ...p, step: 2, stepsDone: { ...p.stepsDone, 1: true } }))
              }
            />
          )}

          {project.step === 2 && (
            <>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <p className="eyebrow" style={{ margin: 0 }}>
                      Langkah 2 dari 4
                    </p>
                    <span className="badge badge-gerak font-mono">Total {totalDur.toFixed(1)} dtk</span>
                  </div>
                  <h1 className="font-display" style={{ margin: '4px 0 0', fontSize: 26 }}>
                    Naskah per adegan
                  </h1>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-glass studio-compact-btn"
                    onClick={() =>
                      updateProject((p) => ({
                        ...p,
                        scenes: [
                          ...p.scenes,
                          {
                            id: `sc-${Date.now()}`,
                            narration: 'Tulis narasi scene baru di sini.',
                            visual: 'Objek utama bergerak lembut',
                            theme: 'paper',
                            duration: 4,
                            emphasis: '',
                            camera: 'auto',
                          },
                        ],
                      }))
                    }
                  >
                    <span>Tambah Scene</span>
                  </button>
                  <button
                    type="button"
                    className="btn-primary studio-compact-btn"
                    disabled={!project.scenes.length}
                    onClick={() =>
                      updateProject((p) => ({
                        ...p,
                        scenes: syncAllScenesWords(p.scenes),
                        step: 3,
                        stepsDone: { ...p.stepsDone, 2: true },
                      }))
                    }
                  >
                    <span>Lanjut ke Suara</span>
                  </button>
                </div>
              </div>

              {!project.scenes.length ? (
                <div className="border-0 bg-transparent py-10 text-center">
                  <div className="mb-1.5 font-bold text-[var(--website-ink)]">Belum ada scene</div>
                  <p className="muted m-0 text-sm">
                    Generate naskah lewat panel AI di kanan.
                  </p>
                </div>
              ) : (
                <div className="narration-wrap">
                  <div className="narration-grid">
                    {project.scenes.map((sc, idx) => (
                      <article key={sc.id} className="narration-card glass-flat">
                        <header>
                          <strong className="badge badge-gerak">Adegan {idx + 1}</strong>
                          <button
                            type="button"
                            className="btn-ghost scene-delete-btn"
                            onClick={() =>
                              setConfirmAction({
                                title: `Hapus Adegan ${idx + 1}?`,
                                description: 'Narasi dan animasi pada adegan ini akan dihapus dari proyek.',
                                confirmLabel: 'Hapus',
                                run: () =>
                                  updateProject((p) => ({
                                    ...p,
                                    scenes: p.scenes.filter((s) => s.id !== sc.id),
                                  })),
                              })
                            }
                          >
                            <Trash2 size={13} />
                            Hapus
                          </button>
                        </header>
                        <label>
                          Narasi
                          <textarea
                            className="textarea"
                            rows={3}
                            spellCheck={false}
                            value={sc.narration}
                            onChange={(e) =>
                              updateProject((p) => ({
                                ...p,
                                voice: { ...p.voice, stale: true },
                                scenes: p.scenes.map((s) =>
                                  s.id === sc.id ? { ...s, narration: e.target.value } : s,
                                ),
                              }))
                            }
                          />
                        </label>
                        <div className="scene-fields">
                          <label>
                            Penekanan
                            <input
                              className="field"
                              placeholder="Kata ditebalkan"
                              value={sc.emphasis}
                              onChange={(e) =>
                                updateProject((p) => ({
                                  ...p,
                                  scenes: p.scenes.map((s) =>
                                    s.id === sc.id ? { ...s, emphasis: e.target.value } : s,
                                  ),
                                }))
                              }
                            />
                          </label>
                          <SelectField
                            label="Kamera"
                            size="sm"
                            value={CAMERA_LABELS[sc.camera] ? sc.camera : 'auto'}
                            onChange={(cam) =>
                              updateProject((p) => ({
                                ...p,
                                scenes: p.scenes.map((s) =>
                                  s.id === sc.id ? { ...s, camera: cam as CameraMove } : s,
                                ),
                              }))
                            }
                            options={CAMERA_ORDER.map((camera) => ({
                              value: camera,
                              label: CAMERA_LABELS[camera],
                            }))}
                          />
                          <SelectField
                            label="Latar"
                            size="sm"
                            value={sc.theme}
                            onChange={(theme) =>
                              updateProject((p) => ({
                                ...p,
                                scenes: p.scenes.map((s) =>
                                  s.id === sc.id ? { ...s, theme: theme as SceneTheme } : s,
                                ),
                              }))
                            }
                            options={[
                              { value: 'paper', label: 'Terang' },
                              { value: 'dusk', label: 'Senja' },
                              { value: 'night', label: 'Gelap' },
                            ]}
                          />
                          <label>
                            Durasi (detik)
                            <input
                              type="number"
                              min={1.2}
                              max={15}
                              step={0.5}
                              className="field"
                              value={sc.duration}
                              onChange={(e) =>
                                updateProject((p) => ({
                                  ...p,
                                  scenes: p.scenes.map((s) =>
                                    s.id === sc.id
                                      ? { ...s, duration: Math.max(1.2, Number(e.target.value)) }
                                      : s,
                                  ),
                                }))
                              }
                            />
                          </label>
                        </div>
                        <label>
                          Arahan visual
                          <textarea
                            rows={2}
                            className="textarea"
                            placeholder="Arahan visual (faceless)"
                            value={sc.visual}
                            onChange={(e) =>
                              updateProject((p) => ({
                                ...p,
                                scenes: p.scenes.map((s) =>
                                  s.id === sc.id ? { ...s, visual: e.target.value } : s,
                                ),
                              }))
                            }
                          />
                        </label>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {project.step === 3 && (
            <>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div>
                  <p className="eyebrow" style={{ margin: 0 }}>
                    Langkah 3 dari 4
                  </p>
                  <h1 className="font-display" style={{ margin: '4px 0 0', fontSize: 26 }}>
                    Suara & Sinkron Subtitle
                  </h1>
                </div>
              </div>

              <div className="voice-sync-list">
                <div className="flex items-center justify-between gap-2 pb-1">
                  <strong className="text-sm font-semibold text-[var(--website-ink)]">
                    Sinkron per Scene ({project.scenes.length}/{project.scenes.length})
                  </strong>
                  <span className="badge badge-teal whitespace-nowrap shrink-0">Subtitle aktif</span>
                </div>
                <div className="grid divide-y divide-[var(--glass-border)]">
                  {project.scenes.map((sc, i) => (
                    <div
                      key={sc.id}
                      className="flex items-start justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0 flex-1 text-sm leading-relaxed text-[var(--website-ink)]">
                        <span className="font-mono text-xs font-semibold text-[var(--website-primary)] mr-2">
                          #{i + 1}
                        </span>
                        <span>{sc.narration}</span>
                      </div>
                      <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-mono font-semibold whitespace-nowrap shrink-0 bg-emerald-500/15 text-emerald-400 border border-solid border-emerald-500/25">
                        {sc.duration.toFixed(1)}s
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {project.step === 4 && (
            <AnimationStage
              project={project}
              activeStyle={activeStyle}
              selectedSceneIdx={selectedSceneIdx}
              canvasRef={canvasRef}
              onCanvasMounted={() => setCanvasMountTick((n) => n + 1)}
              playing={playing}
              playTime={playTime}
              totalDur={totalDur}
              onTogglePlay={() => {
                unlockSfx();
                if (playing) setPlayTime(playTimeRef.current);
                setPlaying((v) => !v);
              }}
              onRestart={() => {
                setPlaying(false);
                setPlayTime(0);
                syncAudioPosition(0);
              }}
              onScrub={(nextT) => {
                setPlaying(false);
                setPlayTime(nextT);
                syncAudioPosition(nextT);
              }}
              onToggleSfx={() => updateProject((p) => ({ ...p, sfxOn: p.sfxOn === false }))}
              onSelectScene={(idx) => {
                setPlaying(false);
                setSelectedSceneIdx(idx);
                const startT = project.scenes.slice(0, idx).reduce((a, b) => a + b.duration, 0);
                setPlayTime(startT);
                syncAudioPosition(startT);
              }}
              onSubtitle={(patch) => updateProject((p) => ({ ...p, subtitle: { ...p.subtitle, ...patch } }))}
              onWatermark={(patch) => updateProject((p) => ({ ...p, watermark: { ...p.watermark, ...patch } }))}
              isFreePlan={isFreePlan}
            />
          )}
        </main>

        <StepSettingsSidebar
          project={project}
          activeStyle={activeStyle}
          stylesCount={styles.length}
          selectedIdea={selectedIdea}
          exporting={exporting}
          maxSeconds={maxSeconds}
          planScenes={planScenes}
          creditForLongDuration={!hasActiveSubPlan}
          credits={account.credits ?? 0}
          onNeedCredits={() => onOpenUpgrade('export')}
          ideaAiCard={ideaAiCard}
          narrationCard={narrationCard}
          extraScenes={extraScenes}
          onChangeExtraScenes={setExtraScenes}
          visibleKeys={visibleKeys}
          byokProviders={byokProviders}
          recording={recording}
          size={size}
          groupCount={groupCount}
          groupIndex={activeGroupIndex}
          onChangeGroupIndex={setGroupIndex}
          showExportButton={project.step === 4 || exporting || Boolean(exportBlobUrl)}
          exportPercent={exportProgress?.percent ?? null}
          hasExportDownload={Boolean(exportBlobUrl)}
          disabledExport={!project.scenes.length}
          onOpenExportModal={() => setExportModalOpen(true)}
          mobileStep4Tab={mobileStep4Tab}
          onChangeMobileStep4Tab={setMobileStep4Tab}
          animationEditor={
            <AnimationEditorPanel
              project={project}
              selectedSceneIdx={selectedSceneIdx}
              selectedScene={selectedScene}
              mobileStep4Tab={mobileStep4Tab}
              cameraOrder={CAMERA_ORDER}
              cameraLabels={CAMERA_LABELS}
              isFreePlan={isFreePlan}
              isAdmin={isAdmin}
              onOpenUpgrade={() => onOpenUpgrade('browse')}
              onUpdateScene={(idx, patch) =>
                updateProject((p) => ({
                  ...p,
                  scenes: p.scenes.map((sc, i) => (i === idx ? { ...sc, ...patch } : sc)),
                }))
              }
              onOpenCodeEditor={openCodeEditorForSelected}
              onOpenRevise={() => {
                if (!selectedScene) return;
                setReviseFeedback(
                  selectedScene.codeError ? `Perbaiki error berikut: ${selectedScene.codeError}` : '',
                );
                setReviseRaw('');
                setReviseError('');
                setReviseModalOpen(true);
              }}
              onSubtitle={(patch) => updateProject((p) => ({ ...p, subtitle: { ...p.subtitle, ...patch } }))}
              onCaptionBy={(captionBy) => updateProject((p) => ({ ...p, captionBy }))}
              onWatermark={(patch) => {
                updateProject((p) => ({ ...p, watermark: { ...p.watermark, ...patch } }));
                if (patch.logoDataUrl) {
                  void preloadWatermarkLogo(patch.logoDataUrl).then(() => setCanvasMountTick((n) => n + 1));
                }
              }}
              onBackground={(background) => updateProject((p) => ({ ...p, background }))}
              onHookCover={(hookCover) => {
                updateProject((p) => ({
                  ...p,
                  hookCover,
                  hook:
                    hookCover && !p.hook?.besar?.trim()
                      ? {
                          atas: p.hook?.atas || '',
                          besar: p.seo?.title || p.name || 'Judul Video',
                          bawah: p.hook?.bawah || '',
                          scene: p.hook?.scene || 1,
                          layout: p.hook?.layout || 'stempel',
                          colors: p.hook?.colors,
                        }
                      : p.hook,
                }));
                if (hookCover) {
                  setPlaying(false);
                  setPlayTime(0);
                  syncAudioPosition(0);
                }
              }}
              onHookPatch={(patch) =>
                updateProject((p) => ({
                  ...p,
                  hook: {
                    atas: p.hook?.atas || '',
                    besar: p.hook?.besar || p.seo?.title || p.name || '',
                    bawah: p.hook?.bawah || '',
                    scene: p.hook?.scene || 1,
                    layout: p.hook?.layout || 'stempel',
                    colors: p.hook?.colors,
                    ...patch,
                  },
                }))
              }
              byokProviders={byokProviders}
              onThumbnailPatch={(patch) =>
                updateProject((p) => ({
                  ...p,
                  thumbnail: { ...(p.thumbnail ?? {}), ...patch },
                }))
              }
              onPreviewHookCover={() => {
                setPlaying(false);
                setPlayTime(0);
                syncAudioPosition(0);
              }}
              onSeo={(patch) =>
                updateProject((p) => ({
                  ...p,
                  ...(patch.title !== undefined && patch.title.trim() ? { name: patch.title } : {}),
                  seo: {
                    keyword: p.seo?.keyword || '',
                    title: p.seo?.title ?? p.name,
                    description: p.seo?.description || '',
                    short: p.seo?.short || '',
                    tags: p.seo?.tags || [],
                    hashtags: p.seo?.hashtags || [],
                    ...patch,
                  },
                }))
              }
              onCopySeo={() => {
                void copyToClipboard(
                  [
                    project.seo?.title || project.name,
                    project.seo?.short?.trim(),
                    project.seo?.description || '',
                    project.seo?.hashtags?.join(' ') || '',
                  ]
                    .filter((part) => part && part.trim())
                    .join('\n\n'),
                ).then((copied) => {
                  pushToast(
                    copied ? 'Caption & hashtag tersalin!' : 'Caption gagal disalin.',
                    copied ? 'success' : 'error',
                  );
                });
              }}
            />
          }
          onUpdateProject={updateProject}
          onSetDuration={setDuration}
          onOpenStylePicker={() => setStylePickerOpen(true)}
          onOpenCustomStyle={() => setCustomStyleOpen(true)}
          onOpenByokModal={(provider) => {
            setByokInput('');
            setByokProvider(provider);
            setKeysModalOpen(true);
          }}
          onStartRecording={handleStartRecording}
          pushToast={pushToast}
        />

        {project.step !== 4 && (
          <div className="studio-ai-footer studio-ai-footer-mobile lg:hidden">
            {project.step === 1 && (usesIdeas(project) ? ideaAiCard : narrationCard)}
            {project.step === 2 &&
              (!usesIdeas(project) || Boolean(selectedIdea) || project.scenes.length > 0 ? (
                narrationCard
              ) : (
                <button
                  type="button"
                  className="btn-primary w-full justify-center"
                  onClick={() => updateProject((p) => ({ ...p, step: 1 }))}
                >
                  Ke tab Ide
                </button>
              ))}
            {project.step === 3 && (
              <div className="flex items-center gap-2">
                {project.voice.mode === 'gemini' && (
                  <button
                    type="button"
                    className="btn-primary flex-1 justify-center"
                    onClick={() => {
                      updateProject((p) => ({
                        ...p,
                        scenes: syncAllScenesWords(p.scenes),
                        voice: { ...p.voice, stale: false },
                        stepsDone: { ...p.stepsDone, 3: true },
                      }));
                      pushToast(
                        `Suara ${project.voice.voiceName} & timing kata berhasil disinkronkan!`,
                        'success',
                      );
                    }}
                  >
                    Sinkronkan Suara &amp; Subtitle
                  </button>
                )}
                {project.voice.mode === 'record' && (
                  <button
                    type="button"
                    className={`${recording ? 'btn-danger' : 'btn-primary'} flex-1 justify-center`}
                    onClick={handleStartRecording}
                  >
                    {recording ? 'Hentikan Rekaman' : 'Mulai Rekam Suaramu'}
                  </button>
                )}
                {project.voice.mode === 'manual' && (
                  <button
                    type="button"
                    className="btn-glass flex-1 justify-center"
                    onClick={async () => {
                      const copied = await copyToClipboard(buildVoiceText(project.scenes));
                      pushToast(
                        copied ? 'Seluruh narasi tersalin!' : 'Narasi gagal disalin.',
                        copied ? 'success' : 'error',
                      );
                    }}
                  >
                    Salin seluruh narasi
                  </button>
                )}
                <button
                  type="button"
                  className={project.voice.mode === 'upload' ? 'btn-primary w-full justify-center' : 'btn-glass shrink-0'}
                  onClick={() =>
                    updateProject((p) => ({
                      ...p,
                      scenes: syncAllScenesWords(p.scenes),
                      step: 4,
                      stepsDone: { ...p.stepsDone, 3: true },
                    }))
                  }
                >
                  Lanjut ke Animasi
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <StylePickerModal
        open={stylePickerOpen}
        styles={styles}
        activeStyleId={project.styleId}
        onSelect={(styleId) => applyVideoStyle(getStyleById(styleId))}
        onClose={() => setStylePickerOpen(false)}
      />

      {customStyleOpen && (
        <CustomStyleModal
          maxCustomStyles={isAdmin ? 9999 : account.limits.max_custom_styles}
          currentCustomCount={loadCustomStyles().length}
          byokProviders={byokProviders}
          onClose={() => setCustomStyleOpen(false)}
          onCreated={(st) => {
            setStyles(getAllStyles());
            applyVideoStyle(st);
            setCustomStyleOpen(false);
          }}
          onNeedUpgrade={() => {
            setCustomStyleOpen(false);
            onOpenUpgrade('custom_style');
          }}
        />
      )}

      <StudioModals
        keysModalOpen={keysModalOpen}
        visibleKeys={visibleKeys}
        byokProvider={byokProvider}
        byokInput={byokInput}
        onCloseKeys={() => {
          setByokInput('');
          setKeysModalOpen(false);
        }}
        onChangeByokProvider={(p) => {
          setByokInput('');
          setByokProvider(p);
        }}
        onChangeByokInput={setByokInput}
        onSaveByokKey={handleSaveByokKey}
        onDeleteByokKey={handleDeleteByokKey}
        reviseModalOpen={reviseModalOpen}
        selectedScene={selectedScene}
        selectedSceneIdx={selectedSceneIdx}
        reviseFeedback={reviseFeedback}
        reviseRaw={reviseRaw}
        reviseError={reviseError}
        onCloseRevise={() => setReviseModalOpen(false)}
        onChangeReviseFeedback={setReviseFeedback}
        onChangeReviseRaw={(v) => {
          setReviseRaw(v);
          setReviseError('');
        }}
        onCopyRevisePrompt={async () => {
          if (!selectedScene) return;
          const sceneNum = selectedSceneIdx + 1;
          const revisePrompt = buildMcpRevisionPrompt(project.id, selectedSceneIdx, reviseFeedback);
          const ok = await copyToClipboard(revisePrompt);
          if (ok) notifyAiSent();
          pushToast(
            ok
              ? `Prompt revisi MCP Adegan ${sceneNum} tersalin! Tempel ke Claude/AI untuk revisi otomatis.`
              : 'Gagal menyalin prompt.',
            ok ? 'success' : 'error',
          );
        }}
        onApplyRevise={async () => {
          if (!selectedScene) return;
          const grkPacket = extractGrkPacket(reviseRaw);
          if (!grkPacket) {
            setRevisePasteGuardOpen(true);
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
              body: JSON.stringify({ projectId: project.id, packet: grkPacket }),
            });
            notifyProjectDecoded(decoded?.project || decoded?.data || null);
            setReviseModalOpen(false);
            pushToast(
              decoded?.message || `Adegan ${selectedSceneIdx + 1} berhasil diperbarui dari MCP Gerakin!`,
              'success',
            );
          } catch {
            setRevisePasteGuardOpen(true);
          }
        }}
        codeEditorOpen={codeEditorOpen}
        codeDraft={codeDraft}
        codeTestStatus={codeTestStatus}
        onCloseCodeEditor={() => setCodeEditorOpen(false)}
        onChangeCodeDraft={setCodeDraft}
        onTestCode={async () => {
          if (!selectedScene) return;
          const res = await validateSceneInSandbox(codeDraft, selectedScene.duration);
          setCodeTestStatus(res.ok ? 'Lolos uji sandbox iframe!' : `${res.error}`);
        }}
        onSaveCode={async () => {
          if (!selectedScene) return;
          const res = await validateSceneInSandbox(codeDraft, selectedScene.duration);
          if (!res.ok) {
            setCodeTestStatus(`${res.error}`);
            return;
          }
          updateProject((p) => ({
            ...p,
            scenes: p.scenes.map((sc, idx) =>
              idx === selectedSceneIdx
                ? { ...sc, code: codeDraft, codeStyleId: p.styleId, codeDuration: sc.duration, codeError: null, sfx: res.sfx }
                : sc,
            ),
          }));
          setCodeEditorOpen(false);
          pushToast('Kode scene tersimpan!', 'success');
        }}
        feedbackOpen={feedbackOpen}
        feedbackKind={feedbackKind}
        feedbackBody={feedbackBody}
        onCloseFeedback={() => setFeedbackOpen(false)}
        onChangeFeedbackKind={setFeedbackKind}
        onChangeFeedbackBody={setFeedbackBody}
        onSubmitFeedback={async () => {
          if (!feedbackBody.trim()) return;
          await apiFetch('/api/feedback/send', {
            method: 'POST',
            body: JSON.stringify({ kind: feedbackKind, body: feedbackBody, page: window.location.pathname }),
          });
          setFeedbackBody('');
          setFeedbackOpen(false);
          pushToast('Terima kasih! Feedback kamu sudah masuk.', 'success');
        }}
        updatesOpen={updatesOpen}
        updatesLoading={updatesLoading}
        updatesList={updatesList}
        onCloseUpdates={() => setUpdatesOpen(false)}
      />

      <ConfirmDialog
        open={revisePasteGuardOpen}
        onOpenChange={setRevisePasteGuardOpen}
        title="Respons belum menggunakan MCP Gerakin"
        description="Format respons belum sesuai atau belum dihasilkan melalui MCP Gerakin. Hubungkan MCP Gerakin terlebih dahulu di AI kamu, lalu kirim ulang perintahnya."
        cancelLabel="Tutup"
        confirmLabel="Hubungkan MCP"
        destructive={false}
        onConfirm={() => {
          setRevisePasteGuardOpen(false);
          setReviseModalOpen(false);
          openMcpOnboarding();
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null);
        }}
        title={confirmAction?.title || 'Konfirmasi'}
        description={confirmAction?.description || ''}
        confirmLabel={confirmAction?.confirmLabel || 'Hapus'}
        onConfirm={async () => {
          const action = confirmAction;
          setConfirmAction(null);
          await action?.run();
        }}
      />

      <ExportVideoModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        project={project}
        totalDur={totalDur}
        exportRes={exportRes}
        exporting={exporting}
        exportProgress={exportProgress}
        exportBlobUrl={exportBlobUrl}
        exportFilename={exportFilename}
        isAdmin={isAdmin}
        onToggleSfx={() => updateProject((p) => ({ ...p, sfxOn: p.sfxOn === false }))}
        onUpdateProject={updateProject}
        onChangeExportRes={setExportRes}
        onExportVideo={handleExportVideo}
        onAbortExport={() => exportAbortRef.current?.abort()}
      />

      {autoSaveDialogOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="autosave-dialog-title"
          onClick={() => setAutoSaveDialogOpen(false)}
        >
          <div className="studio-autosave-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="studio-autosave-head">
              <CheckCircle2 size={20} className="text-[#34d399]" aria-hidden="true" />
              <h2 id="autosave-dialog-title">Auto-save aktif</h2>
            </div>
            <p className="muted" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55 }}>
              Semua perubahan pada proyek ini otomatis tersimpan di perangkat dan disinkronkan ke akunmu.
              Kamu tidak perlu menekan Ctrl+S secara manual.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
              <button
                type="button"
                className="btn-primary studio-compact-btn"
                onClick={() => setAutoSaveDialogOpen(false)}
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
