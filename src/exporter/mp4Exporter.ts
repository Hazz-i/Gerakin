// Browser-side Video Exporter (100% di perangkat user, offline audio mixdown + -14 LUFS normalize)
import type { ProjectData, StyleCard } from '@/types/gerakin';
import { RATIO_DIMS } from '@/types/gerakin';
import { getTotalDuration, preloadWatermarkLogo, renderFrame } from '@/engine/renderer';
import {
  flavorForStyle,
  preloadSfxBuffers,
  scheduleSfxInContext,
  type SfxKind,
} from '@/voice/sfxSynth';
import { buildSfxTimeline, type SfxShot } from '@/voice/sfxTimeline';

export type ExportResolution = 'auto' | '720p' | '1080p' | '4k';

const CRASH_FLAG_KEY = 'gerakin-export-crash-flag';

export function hasPreviousExportCrash(): boolean {
  return localStorage.getItem(CRASH_FLAG_KEY) === '1';
}

export function clearExportCrashFlag() {
  localStorage.removeItem(CRASH_FLAG_KEY);
}

export interface ExportProgress {
  frame: number;
  totalFrames: number;
  percent: number;
  etaSec: number | null;
}

export interface ExportResult {
  blob: Blob;
  filename: string;
  mimeType: string;
}

const AUDIO_RATE = 44100;
const TARGET_LUFS = -14;
const MAX_GAIN_DB = 15;
const CEILING_AMP = 10 ** (-1 / 20);

function estimateRmsLufs(buf: AudioBuffer): number {
  const n = buf.length;
  const ch = buf.numberOfChannels;
  if (!n || !ch) return -Infinity;
  let sumSq = 0;
  for (let c = 0; c < ch; c++) {
    const data = buf.getChannelData(c);
    for (let i = 0; i < n; i++) sumSq += data[i] * data[i];
  }
  const meanSq = sumSq / (n * ch);
  return meanSq > 1e-10 ? -0.691 + 10 * Math.log10(meanSq) : -Infinity;
}

function normalizeBufferLufs(buf: AudioBuffer) {
  const lufs = estimateRmsLufs(buf);
  if (!Number.isFinite(lufs)) return;
  const dbBoost = Math.min(MAX_GAIN_DB, TARGET_LUFS - lufs);
  if (Math.abs(dbBoost) < 0.25) return;
  const gain = 10 ** (dbBoost / 20);
  let peak = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const data = buf.getChannelData(c);
    for (let i = 0; i < data.length; i++) {
      const a = Math.abs(data[i] * gain);
      if (a > peak) peak = a;
    }
  }
  const finalGain = peak > CEILING_AMP ? (gain * CEILING_AMP) / peak : gain;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const data = buf.getChannelData(c);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.max(-CEILING_AMP, Math.min(CEILING_AMP, data[i] * finalGain));
    }
  }
}

async function decodeUrlAudio(ctx: BaseAudioContext, url?: string): Promise<AudioBuffer | null> {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return await ctx.decodeAudioData(arr);
  } catch {
    return null;
  }
}

async function mixExportAudio(params: {
  totalSec: number;
  project: ProjectData;
  style: StyleCard;
  sfxShots: SfxShot[];
}): Promise<AudioBuffer | null> {
  const { totalSec, project, style, sfxShots } = params;
  const hasVoice = Boolean(project.voice?.audioUrl);
  const hasMusic = Boolean(project.bgMusic?.url);
  const hasSfx = project.sfxOn !== false && sfxShots.length > 0;
  if (!hasVoice && !hasMusic && !hasSfx) return null;
  if (typeof OfflineAudioContext === 'undefined') return null;

  const sfxKind: SfxKind = project.sfxKind === 'klasik' ? 'klasik' : 'sinematik';
  const flavor = flavorForStyle(style.id);
  if (hasSfx) {
    await preloadSfxBuffers(
      [...new Set(sfxShots.map((s) => s.name))],
      sfxKind,
      flavor,
    );
  }

  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * AUDIO_RATE), AUDIO_RATE);

  if (hasMusic && project.bgMusic?.url) {
    const musicBuf = await decodeUrlAudio(offline, project.bgMusic.url);
    if (musicBuf) {
      const src = offline.createBufferSource();
      src.buffer = musicBuf;
      src.loop = true;
      const vol = project.bgMusic.volume ?? 0.25;
      const g = offline.createGain();
      g.gain.setValueAtTime(vol, 0);
      g.gain.setValueAtTime(vol, Math.max(0, totalSec - 1.5));
      g.gain.linearRampToValueAtTime(0, totalSec);
      src.connect(g).connect(offline.destination);
      src.start(0);
    }
  }

  if (hasVoice && project.voice?.audioUrl) {
    const voiceBuf = await decodeUrlAudio(offline, project.voice.audioUrl);
    if (voiceBuf) {
      const src = offline.createBufferSource();
      src.buffer = voiceBuf;
      const g = offline.createGain();
      g.gain.value = project.voice.volume ?? 1;
      src.connect(g).connect(offline.destination);
      src.start(0);
    }
  }

  if (hasSfx) {
    scheduleSfxInContext(offline, offline.destination, sfxShots, {
      kind: sfxKind,
      flavor,
      volume: project.sfxVolume ?? 0.6,
      recVolume: project.recVolume ?? 1,
    });
  }

  const mixed = await offline.startRendering();
  normalizeBufferLufs(mixed);
  return mixed;
}

export async function exportProjectInBrowser(params: {
  project: ProjectData;
  style: StyleCard;
  resolution: ExportResolution;
  showTrialWatermark: boolean;
  signal: AbortSignal;
  onProgress: (p: ExportProgress) => void;
}): Promise<ExportResult> {
  const { project, style, resolution, showTrialWatermark, signal, onProgress } = params;
  const dims = RATIO_DIMS[project.ratio] || RATIO_DIMS['9:16'];
  const scale = resolution === '4k' ? 2 : resolution === '1080p' ? 1.5 : 1;
  const width = Math.round(dims.w * scale);
  const height = Math.round(dims.h * scale);

  const totalSec = Math.max(2, getTotalDuration(project));
  const fps = 30;
  const totalFrames = Math.ceil(totalSec * fps);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser ini tidak mendukung Canvas 2D.');

  document.documentElement.classList.add('perf-mode');
  localStorage.setItem(CRASH_FLAG_KEY, '1');

  let wakeLock: { release: () => Promise<void> } | null = null;
  let audioCtx: AudioContext | null = null;
  let audioSrc: AudioBufferSourceNode | null = null;
  try {
    const nav = navigator as unknown as {
      wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> };
    };
    if (nav.wakeLock) {
      wakeLock = await nav.wakeLock.request('screen').catch(() => null);
    }

    const sfxShots = project.sfxOn === false ? [] : buildSfxTimeline(project, style);
    const mixedBuffer = await mixExportAudio({ totalSec, project, style, sfxShots });

    const safeName = (project.name || 'video-gerakin')
      .replace(/[^a-zA-Z0-9-_ ]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .toLowerCase();
    await Promise.all([document.fonts.ready, preloadWatermarkLogo(project.watermark.logoDataUrl)]);
    const draw = (frame: number) => {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      renderFrame({ ctx, project, style, timeSec: frame / fps, showTrialWatermark });
    };
    const bitrate = width >= 1080 || height >= 1920 ? 8_000_000 : 5_000_000;
    if (typeof VideoEncoder !== 'undefined' && (!mixedBuffer || typeof AudioEncoder !== 'undefined')) {
      const { encodeFrames } = await import('./encodeFrames');
      const blob = await encodeFrames({ canvas, fps, totalFrames, bitrate, mixedBuffer, draw, signal, onProgress });
      if (blob) {
        clearExportCrashFlag();
        onProgress({ frame: totalFrames, totalFrames, percent: 100, etaSec: 0 });
        return { blob, filename: (safeName || 'gerakin') + '.mp4', mimeType: 'video/mp4' };
      }
    }
    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      throw new Error('Browser ini belum mendukung ekspor video.');
    }
    const mimeType = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm']
      .find(m => MediaRecorder.isTypeSupported(m)) || 'video/webm';
    const stream = canvas.captureStream(fps);
    if (mixedBuffer) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctor) {
        audioCtx = new Ctor();
        await audioCtx.resume().catch(() => {});
        const dest = audioCtx.createMediaStreamDestination();
        audioSrc = audioCtx.createBufferSource();
        audioSrc.buffer = mixedBuffer;
        audioSrc.connect(dest);
        dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
      }
    }

    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: bitrate,
    });

    const chunks: Blob[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
      recorder.onerror = () => reject(new Error('Recorder gagal menyimpan video.'));
    });

    draw(0);

    recorder.start(500);
    if (audioCtx && audioSrc) {
      audioSrc.start(audioCtx.currentTime);
    }
    const startMs = performance.now();

    // Real-time fallback: keep the picture on the same clock as the audio.
    let lastFrame = -1;
    while (!signal.aborted) {
      const elapsed = (performance.now() - startMs) / 1000;
      if (elapsed >= totalSec) break;
      const frame = Math.floor(elapsed * fps);
      if (frame > lastFrame) {
        draw(frame);
        lastFrame = frame;
        onProgress({ frame: frame + 1, totalFrames, percent: Math.min(99, Math.round(elapsed / totalSec * 100)),
          etaSec: Math.ceil(totalSec - elapsed) });
      }
      await new Promise(r => setTimeout(r, Math.max(1, startMs + (frame + 1) * 1000 / fps - performance.now())));
    }
    recorder.stop();
    const blob = await donePromise;
    stream.getTracks().forEach(track => track.stop());
    if (signal.aborted) throw new Error('EXPORT_CANCELLED');
    onProgress({ frame: totalFrames, totalFrames, percent: 100, etaSec: 0 });
    clearExportCrashFlag();

    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
    return {
      blob,
      filename: `${safeName || 'gerakin'}.${ext}`,
      mimeType,
    };
  } finally {
    clearExportCrashFlag();
    try {
      audioSrc?.stop();
    } catch {
      // ignore
    }
    if (audioCtx && audioCtx.state !== 'closed') {
      await audioCtx.close().catch(() => {});
    }
    document.documentElement.classList.remove('perf-mode');
    if (wakeLock) await wakeLock.release().catch(() => {});
  }
}
