import type { CameraMove, ProjectData, SceneItem, SceneTheme, StyleCard } from '@/types/gerakin';
import { RATIO_DIMS } from '@/types/gerakin';
import { estimateWordTimestamps } from '@/voice/subtitleSync';
import { drawBackgroundToCtx, getCachedBgCanvas, measureCanvasDark } from './backgrounds';
import { drawSatsetCaption, resolveCaptionStyle } from './captionStyles';
import { drawHookCoverOverlay } from './hookCover';
import { createSceneApi, type CaptionApiData, type SfxCue } from './sApi';
import { getTransitionSpec, renderTransition, resolveSceneTransition } from './transitions';

type CompiledSceneFn = (s: ReturnType<typeof createSceneApi>, ctx: CanvasRenderingContext2D) => void;
const COMPILED_CACHE = new Map<string, CompiledSceneFn | Error>();
const TIMING_CACHE = new Map<string, number>();

export function compileSceneCode(code: string): CompiledSceneFn {
  const cached = COMPILED_CACHE.get(code);
  if (cached) {
    if (cached instanceof Error) throw cached;
    return cached;
  }
  if (COMPILED_CACHE.size > 400) {
    const first = COMPILED_CACHE.keys().next().value;
    if (first) COMPILED_CACHE.delete(first);
  }
  const trimmed = code.trim();
  const stripped = trimmed.replace(/^(?:\s*(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/)\s*)*/, '');
  const isArrowOrFn = /^(?:(?:async\s+)?function\s*\(|\(?[a-zA-Z_$][\w$]*(?:\s*,\s*[a-zA-Z_$][\w$]*)?\)?\s*=>)/.test(stripped);
  const body = isArrowOrFn
    ? `"use strict"; const __fn = (${stripped}); return __fn(s, ctx);`
    : `"use strict";\n${trimmed}`;
  try {
    const raw = new Function('s', 'ctx', body) as (s: ReturnType<typeof createSceneApi>, ctx: CanvasRenderingContext2D) => unknown;
    const wrapped: CompiledSceneFn = (s, ctx) => {
      const res = raw(s, ctx);
      if (typeof res === 'function') (res as CompiledSceneFn)(s, ctx);
    };
    COMPILED_CACHE.set(code, wrapped);
    return wrapped;
  } catch (err) {
    const e = err instanceof Error ? err : new Error(String(err));
    COMPILED_CACHE.set(code, e);
    throw e;
  }
}

export function isAdvancedScene(code?: string, styleId?: string): boolean {
  if (styleId === 'auto-new') return true;
  if (!code) return false;
  return /^\s*\/\/\s*@advanced\b/im.test(code) || /\bs\.caption\b/.test(code);
}

function isDegreeRotate(code?: string): boolean {
  if (!code) return false;
  return /\brotate\s*:\s*-?\d+(?:\.\d+)?/.test(code) && !/\bMath\.PI\b/.test(code);
}

function inferCodeDuration(code: string, pace: 'energik' | 'santai'): number {
  const key = `${pace}:${code}`;
  const hit = TIMING_CACHE.get(key);
  if (hit !== undefined) return hit;
  if (TIMING_CACHE.size > 400) {
    const first = TIMING_CACHE.keys().next().value;
    if (first) TIMING_CACHE.delete(first);
  }
  let maxT = 0;
  for (const m of code.matchAll(/s\.(at|pop|sfx)\(([^()]*)\)/g)) {
    const args = m[2].split(',').map((v) => Number(v.trim()));
    const start = m[1] === 'sfx' ? args[1] : args[0];
    if (!Number.isFinite(start)) continue;
    const span = m[1] === 'sfx' ? 0 : Number.isFinite(args[1]) ? args[1] : m[1] === 'at' ? 0.6 : 0.5;
    maxT = Math.max(maxT, start + span);
  }
  const [minD, maxD] = pace === 'energik' ? [1.5, 4.5] : [2.5, 6];
  const pad = pace === 'energik' ? 0.4 : 0.8;
  const out = Math.min(maxD, Math.max(minD, maxT + pad));
  TIMING_CACHE.set(key, out);
  return out;
}

export function getSceneTimeScale(scene: Pick<SceneItem, 'code' | 'duration' | 'codeDuration'>, pace: 'energik' | 'santai' = 'energik') {
  const actualDur = Math.max(0.5, scene.duration || 4);
  if (!scene.code?.trim() || (!scene.codeDuration && isAdvancedScene(scene.code))) {
    return { k: 1, dur: actualDur };
  }
  const target = scene.codeDuration ?? inferCodeDuration(scene.code, pace);
  const k = Math.min(1.6, Math.max(1 / 3, target / actualDur));
  return { k, dur: actualDur * k };
}

function sanitizeColor(raw: string): string {
  const s = String(raw ?? '').trim();
  const rgbHex = /^rgb\(([^()]*)\)([0-9a-f]{2})$/i.exec(s);
  if (rgbHex && !/nan|undefined/i.test(rgbHex[1])) {
    return `rgba(${rgbHex[1]},${(parseInt(rgbHex[2], 16) / 255).toFixed(3)})`;
  }
  const fnCol = /^(rgba?|hsla?)\([^()]*\)/i.exec(s)?.[0];
  if (fnCol && !/nan|undefined|infinity/i.test(fnCol)) return fnCol;
  const hexCol = /^#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})/i.exec(s)?.[0];
  return hexCol ?? 'rgba(0,0,0,0)';
}

function safeGradient(grad: CanvasGradient): CanvasGradient {
  const orig = grad.addColorStop.bind(grad);
  grad.addColorStop = (offset: number, color: string) => {
    const safeOffset = Number.isFinite(offset) ? Math.max(0, Math.min(1, offset)) : 0;
    try {
      orig(safeOffset, color);
    } catch {
      try {
        orig(safeOffset, sanitizeColor(color));
      } catch {
        // Ignore unrecoverable color stop
      }
    }
  };
  return grad;
}

function guardCanvasContext(ctx: CanvasRenderingContext2D, W: number, fn: () => void) {
  const proto = Object.getPrototypeOf(ctx) as CanvasRenderingContext2D;
  const rec = ctx as unknown as Record<string, unknown>;
  const keys = ['save', 'restore', 'arc', 'ellipse', 'arcTo', 'createLinearGradient', 'createRadialGradient', 'fillText', 'strokeText'] as const;
  const ownPrev = new Map<string, PropertyDescriptor>();
  for (const k of keys) {
    const desc = Object.getOwnPropertyDescriptor(ctx, k);
    if (desc) ownPrev.set(k, desc);
  }
  const origFn = (k: (typeof keys)[number]) =>
    ((ownPrev.get(k)?.value ?? proto[k]) as (...args: unknown[]) => unknown) ?? (() => undefined);
  const fin = (v: number) => (Number.isFinite(v) ? v : 0);
  let depth = 0;

  const baseSave = origFn('save');
  const baseRestore = origFn('restore');
  const baseArc = origFn('arc');
  const baseEllipse = origFn('ellipse');
  const baseArcTo = origFn('arcTo');
  const baseLinear = origFn('createLinearGradient');
  const baseRadial = origFn('createRadialGradient');
  const baseFillText = origFn('fillText') as (t: string, x: number, y: number, mw?: number) => void;
  const baseStrokeText = origFn('strokeText') as (t: string, x: number, y: number, mw?: number) => void;

  rec.save = function () {
    depth++;
    baseSave.call(this);
  };
  rec.restore = function () {
    if (depth <= 0) return;
    depth--;
    baseRestore.call(this);
  };
  rec.arc = function (x: number, y: number, r: number, s: number, e: number, ccw?: boolean) {
    baseArc.call(this, fin(x), fin(y), Math.abs(fin(r)), fin(s), fin(e), ccw);
  };
  rec.ellipse = function (x: number, y: number, rx: number, ry: number, rot: number, s: number, e: number, ccw?: boolean) {
    baseEllipse.call(this, fin(x), fin(y), Math.abs(fin(rx)), Math.abs(fin(ry)), fin(rot), fin(s), fin(e), ccw);
  };
  rec.arcTo = function (x1: number, y1: number, x2: number, y2: number, r: number) {
    baseArcTo.call(this, fin(x1), fin(y1), fin(x2), fin(y2), Math.abs(fin(r)));
  };
  rec.createLinearGradient = function (x0: number, y0: number, x1: number, y1: number) {
    return safeGradient(baseLinear.call(this, fin(x0), fin(y0), fin(x1), fin(y1)) as CanvasGradient);
  };
  rec.createRadialGradient = function (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) {
    return safeGradient(baseRadial.call(this, fin(x0), fin(y0), Math.abs(fin(r0)), fin(x1), fin(y1), Math.abs(fin(r1))) as CanvasGradient);
  };
  const wrapText = (origText: (t: string, x: number, y: number, mw?: number) => void) =>
    function (this: CanvasRenderingContext2D, txt: string, x: number, y: number, maxW?: number) {
      const tr = this.getTransform();
      const sc = Math.max(0.1, Math.hypot(tr.a, tr.b) || 1);
      const limit = (W * 0.92) / sc;
      const str = String(txt);
      let mw = maxW;
      if (str.length > 8 && this.measureText(str).width > limit) {
        mw = Math.min(mw ?? Infinity, limit);
      }
      if (mw === undefined) origText.call(this, str, x, y);
      else origText.call(this, str, x, y, mw);
    };
  rec.fillText = wrapText(baseFillText);
  rec.strokeText = wrapText(baseStrokeText);

  try {
    fn();
  } finally {
    for (const k of keys) {
      const prev = ownPrev.get(k);
      if (prev) Object.defineProperty(ctx, k, prev);
      else delete rec[k];
    }
    while (depth > 0) {
      depth--;
      baseRestore.call(ctx);
    }
  }
}

const IMPACT_WORDS_RE = /!|\b(jatuh|pecah|hancur|meledak|ledak|gagal|tabrak|nabrak|brak|dor|boom|bangkrut|ditolak|runtuh|ambruk|hantam|banting|panik|marah|teriak|stop|berhenti|nyuri)\b/i;
const AUTO_CAMERAS: CameraMove[] = ['push', 'pan-right', 'tilt-up', 'orbit', 'pull', 'pan-left', 'roll', 'handheld', 'tilt-down', 'crash'];

function textHash(txt: string): number {
  let h = 0;
  for (let i = 0; i < txt.length; i++) h = (h * 31 + txt.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function noiseHash(n: number): number {
  const x = Math.sin(n * 91.17 + 7.3) * 43758.5453;
  return x - Math.floor(x);
}

function smoothNoise(t: number, seed: number): number {
  const i = Math.floor(t);
  const f = t - i;
  const u = (1 - Math.cos(f * Math.PI)) / 2;
  return (noiseHash(i + seed * 101) * (1 - u) + noiseHash(i + 1 + seed * 101) * u) * 2 - 1;
}

const frameNoise = (t: number, salt: number) => noiseHash(Math.floor(t * 30) + salt * 977) * 2 - 1;

export function resolveSceneCamera(scene: SceneItem): CameraMove {
  if (scene.camera && scene.camera !== 'auto') return scene.camera;
  if (IMPACT_WORDS_RE.test(scene.narration || '')) return 'shake';
  return AUTO_CAMERAS[textHash(scene.narration || '') % AUTO_CAMERAS.length];
}

export function getSceneEmphasisTime(scene: SceneItem): number | undefined {
  const emph = (scene.emphasis || '').trim().toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  if (!emph) return undefined;
  const dur = Math.max(0.6, scene.duration || 4);
  const words = scene.words?.length ? scene.words : estimateWordTimestamps(scene.narration || '', dur);
  for (const w of words) {
    const clean = w.word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    if (clean === emph || (clean.length > 2 && clean.includes(emph))) return w.start;
  }
  return undefined;
}

function computeCamera(
  scene: SceneItem,
  localT: number,
  style: StyleCard,
  pace: 'energik' | 'santai',
  W: number,
  H: number,
  ratio: ProjectData['ratio'] | undefined,
) {
  const energik = pace === 'energik';
  const amp = (energik ? 1 : 0.55) * (style.calmCamera ? 0.25 : 1);
  if (
    style.continuous ||
    style.free ||
    (scene.code && /\bs\.kamera\s*\(/.test(scene.code))
  ) {
    return { zoom: 1, x: 0, y: 0, rot: 0, sx: 0, sy: 0, srot: 0 };
  }
  const cam = resolveSceneCamera(scene);
  if (cam === 'static') {
    return { zoom: 1, x: 0, y: 0, rot: 0, sx: 0, sy: 0, srot: 0 };
  }
  const dur = Math.max(0.6, scene.duration || 4);
  const s = Math.min(1, localT / dur);
  const c = s < 0.5 ? 4 * s ** 3 : 1 - (-2 * s + 2) ** 3 / 2;
  const seed = textHash(scene.narration || '') % 97;

  let zoom = 1;
  let x = 0;
  let y = 0;
  let rot = 0;
  let shakeAmt = 0;

  switch (cam) {
    case 'push':
      zoom = 1 + 0.12 * amp * c;
      y = -14 * amp * c;
      break;
    case 'pull':
      zoom = 1 + 0.16 * amp * (1 - c);
      y = -12 * amp * (1 - c);
      break;
    case 'pan-left':
    case 'pan-right': {
      const dir = cam === 'pan-left' ? 1 : -1;
      zoom = 1 + 0.03 * amp;
      x = dir * 30 * amp * (1 - 2 * c);
      rot = -dir * 0.02 * amp * (1 - 2 * c);
      break;
    }
    case 'tilt-up':
    case 'tilt-down':
      zoom = 1 + 0.05 * amp;
      y = (cam === 'tilt-up' ? -1 : 1) * 40 * amp * (1 - 2 * c);
      break;
    case 'roll':
      zoom = 1 + 0.14 * amp + 0.08 * amp * c;
      rot = amp * (-0.09 + 0.15 * c);
      break;
    case 'orbit': {
      const wave = Math.sin(s * Math.PI * 1.6);
      zoom = 1 + 0.04 * amp + 0.03 * amp * Math.sin(s * Math.PI);
      x = 26 * amp * wave;
      rot = 0.05 * amp * wave;
      break;
    }
    case 'crash': {
      const punch = 1 - (1 - Math.min(1, localT / 0.3)) ** 3;
      zoom = 1 + 0.14 * amp * punch + 0.03 * amp * s;
      shakeAmt = localT > 0.22 && localT < 0.6 ? 1 - (localT - 0.22) / 0.38 : 0;
      break;
    }
    case 'handheld':
      zoom = 1 + 0.05 * amp;
      x = 22 * amp * smoothNoise(localT * 1.3, seed);
      y = 16 * amp * smoothNoise(localT * 1.1, seed + 1);
      rot = 0.025 * amp * smoothNoise(localT * 0.9, seed + 2);
      break;
    case 'shake':
      zoom = 1 + 0.1 * amp + 0.08 * amp * c;
      shakeAmt = Math.max(localT < 0.5 ? 1 - localT / 0.5 : 0, 0.35);
      break;
  }

  if (energik && cam !== 'handheld') {
    x += 7 * smoothNoise(localT * 1.7, seed + 3);
    y += 6 * smoothNoise(localT * 1.4, seed + 4);
    rot += 0.008 * smoothNoise(localT * 1.2, seed + 5);
  }

  const emphAt = getSceneEmphasisTime(scene);
  if (emphAt !== undefined && localT >= emphAt) {
    const dt = localT - emphAt;
    const attack = energik ? 0.1 : 0.25;
    const release = energik ? 0.45 : 0.8;
    const env = dt < attack ? Math.sin((dt / attack) * (Math.PI / 2)) : Math.max(0, 1 - (dt - attack) / release);
    zoom += 0.05 * amp * env;
    rot += (seed % 2 ? 1 : -1) * 0.025 * amp * env;
    if ((cam === 'shake' || cam === 'crash') && dt < 0.4) {
      shakeAmt = Math.max(shakeAmt, 1 - dt / 0.4);
    }
  }

  if (energik) {
    zoom *= 1 + 0.06 * (1 - Math.min(1, localT / 0.35)) ** 3;
    if (localT < 0.2) shakeAmt = Math.max(shakeAmt, 0.45 * (1 - localT / 0.2));
  }

  // Satset Motion safe-margin camera clamp around art focal center (cx, cy)
  const meta = ART_VIEWPORT[ratio ?? '9:16'] ?? ART_VIEWPORT['9:16'];
  const cx = W / 2;
  const cy = meta.cy;
  const margin = W * 0.06;
  zoom = Math.min(zoom, cx / (cx - margin), 1.22);
  const maxX = Math.max(0, cx - (cx - margin) * zoom);
  x = Math.max(-maxX, Math.min(maxX, x));
  const topBound = margin;
  const botBound = Math.min(H - margin, meta.floor);
  const minY = (cy - topBound) * zoom - cy;
  const maxY = H - cy - (botBound - cy) * zoom;
  y = minY <= maxY ? Math.max(minY, Math.min(maxY, y)) : (minY + maxY) / 2;
  const trAmp = (energik ? 22 : 12) * shakeAmt;
  return {
    zoom,
    x,
    y,
    rot,
    sx: trAmp * frameNoise(localT, seed + 6),
    sy: trAmp * frameNoise(localT, seed + 7),
    srot: 0.03 * shakeAmt * frameNoise(localT, seed + 8),
  };
}

function buildCaptionData(
  scene: SceneItem,
  project: ProjectData,
  timeScale: number,
  scaledDur: number,
  W: number,
): CaptionApiData {
  const wordsRaw = scene.words?.length
    ? scene.words
    : estimateWordTimestamps(scene.narration || '', Math.max(1, scene.duration || 4));
  const emphSet = new Set(
    (scene.emphasis || '')
      .toLowerCase()
      .split(/\s+/)
      .map((s) => s.replace(/[^\p{L}\p{N}]/gu, ''))
      .filter(Boolean),
  );
  const muted = project.captionBy === 'off' || project.subtitle.style === 'off';
  const mapped = wordsRaw.map((w, idx) => {
    const at = Math.max(0, w.start) * timeScale;
    const nextAt = idx + 1 < wordsRaw.length ? Math.max(0, wordsRaw[idx + 1].start) * timeScale : Math.max(at + 0.5, scaledDur);
    const clean = w.word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    return {
      text: w.word,
      at,
      end: Math.min(scaledDur, nextAt),
      key: Boolean(clean && emphSet.has(clean)),
    };
  });
  return {
    text: muted ? '' : scene.narration || '',
    words: muted ? mapped.map(() => ({ text: '', at: 1e6, end: 1e6, key: false })) : mapped,
    all: mapped,
    size: Math.round(W * 0.042 * (project.subtitle.scale ?? 1)),
    maxWidth: Math.round(W * 0.8 * (project.subtitle.width ?? 1)),
  };
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  style: StyleCard,
  theme: 'paper' | 'dusk' | 'night',
  _t = 0,
  seed = 0,
  hasCustomBg = false,
) {
  const cached = getCachedBgCanvas(W, H, style, theme, seed, hasCustomBg);
  if (cached) {
    ctx.drawImage(cached, 0, 0);
    return;
  }
  const bg = style.background?.[theme] || style.background?.paper || {
    top: '#FFF6E8',
    bottom: '#FFE3C2',
    pattern: 'dots',
  };
  drawBackgroundToCtx(ctx, W, H, bg.top, bg.bottom, bg.pattern || 'dots', theme === 'night', seed);
}

export function drawDefaultProceduralScene(
  s: ReturnType<typeof createSceneApi>,
  scene: SceneItem,
  sceneIndex: number,
) {
  const ctx = s.ctx;
  const cx = s.W / 2;
  const cy = s.H * 0.44;
  const night = scene.theme === 'night';
  const cardW = Math.min(s.W * 0.8, 540);
  const cardH = Math.min(s.H * 0.3, 320);
  const pIn = s.pop(0.05, 0.45);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(0.92 + 0.08 * pIn, 0.92 + 0.08 * pIn);

  ctx.fillStyle = night ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.72)';
  ctx.strokeStyle = night ? 'rgba(255,255,255,0.16)' : 'rgba(42,32,24,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 28);
  ctx.fill();
  ctx.stroke();

  const badgeText = `ADEGAN ${sceneIndex + 1} · BELUM DIANIMASIKAN`;
  ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
  const bw = ctx.measureText(badgeText).width + 32;
  ctx.fillStyle = s.c[0] || '#ff6a13';
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -cardH / 2 + 28, bw, 34, 999);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, 0, -cardH / 2 + 45);

  const hint = (scene.visual || scene.narration || 'Tempel kode animasi untuk adegan ini').trim();
  ctx.fillStyle = night ? 'rgba(244,241,230,0.88)' : '#2a2018';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  const words = hint.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > cardW - 64 && line) {
      lines.push(line);
      line = w;
      if (lines.length >= 4) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < 4) lines.push(line);
  const startY = -((lines.length - 1) * 32) / 2 + 16;
  lines.forEach((l, i) => ctx.fillText(l, 0, startY + i * 32));

  ctx.restore();
}

function isDarkHexBg(bg?: { top: string; bottom: string; dark?: boolean }): boolean | undefined {
  if (!bg) return undefined;
  if (bg.dark !== undefined) return bg.dark;
  const parseHex = (raw: string) => {
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(raw.trim());
    if (!m) return null;
    const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const rgb = parseHex(bg.bottom) ?? parseHex(bg.top);
  if (!rgb) return undefined;
  const lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
  return lum < 0.34;
}

const ART_VIEWPORT = {
  '9:16': { cy: 470, artBottom: 800, floor: 940, zoom: 1.06 },
  '16:9': { cy: 285, artBottom: 510, floor: 535, zoom: 1.05 },
  '1:1': { cy: 345, artBottom: 640, floor: 675, zoom: 1.05 },
  '3:4': { cy: 380, artBottom: 700, floor: 755, zoom: 1.05 },
} as const;

function getArtViewportTransform(
  ratio: ProjectData['ratio'] | undefined,
  captionStyleId: string | undefined,
) {
  const r = ratio ?? '9:16';
  const meta = ART_VIEWPORT[r] ?? ART_VIEWPORT['9:16'];
  const capId = resolveCaptionStyle(captionStyleId);
  const topCap = capId === 'elegan' || capId === 'panduan';
  if (topCap) {
    return r === '9:16'
      ? { zoom: 1.05, from: 930, to: 985 }
      : { zoom: 1, from: meta.artBottom, to: meta.artBottom };
  }
  return { zoom: meta.zoom, from: meta.artBottom, to: meta.floor };
}

const TOP_RECT_CACHE = new Map<string, { x: number; y: number; w: number; fill: string } | null>();
const TOP_RECT_RE = /s\.rect\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*\{([^{}]*)\}/g;

function getTopBackdropExtension(code: string, W: number) {
  const hit = TOP_RECT_CACHE.get(code);
  if (hit !== undefined) return hit;
  let found: { x: number; y: number; w: number; fill: string } | null = null;
  try {
    const hexVars = new Map<string, string>();
    for (const vm of code.matchAll(/\b([A-Z_][A-Z0-9_]*)\s*=\s*(["'])(#[0-9a-fA-F]{3,8})\2/g)) {
      hexVars.set(vm[1], vm[3]);
    }
    let depth = 0;
    let inLine = false;
    let inBlock = false;
    let quote = '';
    const depths = new Int16Array(code.length);
    for (let i = 0; i < code.length; i++) {
      depths[i] = depth;
      const ch = code[i];
      const nx = code[i + 1];
      if (inLine) { if (ch === '\n') inLine = false; }
      else if (inBlock) { if (ch === '*' && nx === '/') { inBlock = false; i++; } }
      else if (quote) { if (ch === '\\') i++; else if (ch === quote) quote = ''; }
      else if (ch === '/' && nx === '/') inLine = true;
      else if (ch === '/' && nx === '*') inBlock = true;
      else if (ch === '"' || ch === "'" || ch === '`') quote = ch;
      else if (ch === '(' || ch === '{' || ch === '[') depth++;
      else if (ch === ')' || ch === '}' || ch === ']') depth = Math.max(0, depth - 1);
    }
    for (const m of code.matchAll(TOP_RECT_RE)) {
      if ((depths[m.index ?? 0] ?? 0) !== 0) continue;
      const x = Number(m[1]);
      const y = Number(m[2]);
      const w = Number(m[3]);
      const h = Number(m[4]);
      const litFill = /\bfill\s*:\s*(["'])(#[0-9a-fA-F]{3,8})\1/.exec(m[5])?.[2];
      const varFill = !litFill ? /\bfill\s*:\s*([A-Z_][A-Z0-9_]*)\b/.exec(m[5])?.[1] : undefined;
      const fill = litFill ?? (varFill ? hexVars.get(varFill) : undefined);
      if (fill && !/\b(alpha|draw)\s*:/.test(m[5]) && x <= 0 && x + w >= W && y <= 0 && y + h >= 200) {
        found = { x, y, w, fill };
      }
    }
  } catch {
    found = null;
  }
  if (TOP_RECT_CACHE.size > 350) {
    const first = TOP_RECT_CACHE.keys().next().value;
    if (first) TOP_RECT_CACHE.delete(first);
  }
  TOP_RECT_CACHE.set(code, found);
  return found;
}

export function drawCaption(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scene: SceneItem,
  localT: number,
  subtitleCfg: ProjectData['subtitle'],
  style: StyleCard,
  project?: Pick<ProjectData, 'pace' | 'ratio' | 'captionBy'>,
  darkOverride?: boolean,
) {
  if (project?.captionBy === 'off') return;
  const accent = style.accent ?? style.colors?.[2] ?? style.colors?.[0];
  const theme = scene.theme || 'paper';
  const bgObj = style.background?.[theme] ?? style.background?.paper;
  const night = darkOverride ?? isDarkHexBg(bgObj) ?? theme === 'night';
  drawSatsetCaption(ctx, {
    w: W,
    h: H,
    text: scene.narration,
    emphasis: scene.emphasis,
    time: localT,
    duration: Math.max(1, scene.duration || 4),
    pace: project?.pace,
    accent,
    ratio: project?.ratio,
    words: scene.words,
    styleId: subtitleCfg.style,
    lookId: style.id,
    wordsPerLine: subtitleCfg.wordsPerLine,
    scale: subtitleCfg.scale,
    width: subtitleCfg.width,
    yPos: subtitleCfg.yPos,
    x: subtitleCfg.x,
    y: subtitleCfg.y,
    rotate: subtitleCfg.rotate,
    font: subtitleCfg.font,
    night,
  });
}

function drawErrorCard(ctx: CanvasRenderingContext2D, W: number, H: number, err: unknown) {
  ctx.fillStyle = 'rgba(217,45,32,0.16)';
  ctx.fillRect(48, H * 0.32, W - 96, 220);
  ctx.strokeStyle = '#D92D20';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, H * 0.32, W - 96, 220);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Kode scene ini error', W / 2, H * 0.4);
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    err instanceof Error ? err.message.slice(0, 60) : 'Klik Perbaiki error untuk membetulkannya.',
    W / 2,
    H * 0.45,
  );
}

function renderSingleScene(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  project: ProjectData,
  effStyle: StyleCard,
  scene: SceneItem,
  sceneIndex: number,
  localT: number,
  sfxCollector?: SfxCue[],
  suppressCaption = false,
) {
  const theme = scene.theme || 'paper';
  const adv = isAdvancedScene(scene.code, effStyle.id);
  const { k, dur } = getSceneTimeScale(scene, project.pace);
  const captionData = buildCaptionData(scene, project, k, dur, W);
  const sceneDrawsOwnCap = Boolean(scene.code && /\bs\.caption\b/.test(scene.code));
  const hasCustomBg = Boolean(project.background);
  const bgCanvas = getCachedBgCanvas(W, H, effStyle, theme, sceneIndex, hasCustomBg);
  const bgObj = effStyle.background?.[theme] ?? effStyle.background?.paper;
  const artY0 = Math.round(H * 0.11);
  const artY1 = Math.round(H * 0.625);
  const capY0 = Math.round(H * 0.70);
  const capY1 = Math.round(H * 0.88);
  const darkArt =
    measureCanvasDark(bgCanvas, artY0, artY1) ??
    isDarkHexBg(bgObj) ??
    (effStyle.look === '2d' ? theme !== 'paper' : theme === 'night');
  const darkCap =
    measureCanvasDark(bgCanvas, capY0, capY1) ??
    isDarkHexBg(bgObj) ??
    theme === 'night';

  ctx.save();
  drawBackground(ctx, W, H, effStyle, theme, localT, sceneIndex, hasCustomBg);

  if (adv && scene.code?.trim()) {
    ctx.save();
    try {
      const fn = compileSceneCode(scene.code);
      const s = createSceneApi({
        ctx,
        W,
        H,
        t: localT * k,
        dur,
        theme,
        style: effStyle,
        dark: darkArt,
        words: scene.words,
        characterId: project.characterId,
        caption: captionData,
        degrees: false,
        sfxCollector,
      });
      guardCanvasContext(ctx, W, () => fn(s, ctx));
    } catch (err) {
      drawErrorCard(ctx, W, H, err);
    }
    ctx.restore();

    const shouldDrawFallbackCap =
      !suppressCaption &&
      project.captionBy !== 'off' &&
      (!sceneDrawsOwnCap || project.captionBy === 'satset');
    if (shouldDrawFallbackCap) {
      const capSub =
        project.captionBy === 'satset' && project.subtitle.style === 'off'
          ? { ...project.subtitle, style: 'stiker' as const }
          : project.subtitle;
      drawCaption(ctx, W, H, scene, localT, capSub, effStyle, project, darkCap);
    }
    ctx.restore();
    return;
  }

  // Classic scene: 2-layer parallax background + Satset camera transform centered on art focal point (cx, cy)
  const cam = computeCamera(scene, localT, effStyle, project.pace, W, H, project.ratio);
  const meta = ART_VIEWPORT[project.ratio ?? '9:16'] ?? ART_VIEWPORT['9:16'];
  const cx = W / 2;
  const cy = meta.cy;
  ctx.save();
  ctx.translate(cx + cam.x * 0.35 + cam.sx, cy + cam.y * 0.35 + cam.sy);
  ctx.rotate(cam.rot * 0.5 + cam.srot);
  const pScale = 1.15 + (cam.zoom - 1) * 0.35;
  ctx.scale(pScale, pScale);
  ctx.translate(-cx, -cy);
  drawBackground(ctx, W, H, effStyle, theme, localT, sceneIndex, hasCustomBg);
  ctx.restore();

  ctx.save();
  ctx.translate(cx + cam.x + cam.sx, cy + cam.y + cam.sy);
  ctx.rotate(cam.rot + cam.srot);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cx, -cy);

  const vp = getArtViewportTransform(project.ratio, project.subtitle.style);
  if (vp.zoom !== 1 || vp.from !== vp.to) {
    ctx.translate(W / 2, vp.to);
    ctx.scale(vp.zoom, vp.zoom);
    ctx.translate(-W / 2, -vp.from);
  }

  if (scene.code && scene.code.trim()) {
    const ext = vp.to > vp.from ? getTopBackdropExtension(scene.code, W) : null;
    if (ext) {
      ctx.save();
      ctx.fillStyle = ext.fill;
      ctx.fillRect(ext.x, -400, ext.w, ext.y + 401);
      ctx.restore();
    }
    try {
      const fn = compileSceneCode(scene.code);
      const s = createSceneApi({
        ctx,
        W,
        H,
        t: localT * k,
        dur,
        theme,
        style: effStyle,
        dark: darkArt,
        words: scene.words,
        characterId: project.characterId,
        caption: captionData,
        degrees: isDegreeRotate(scene.code),
        sfxCollector,
      });
      guardCanvasContext(ctx, W, () => fn(s, ctx));
    } catch (err) {
      drawErrorCard(ctx, W, H, err);
    }
  } else {
    const s = createSceneApi({
      ctx,
      W,
      H,
      t: localT,
      dur: Math.max(1, scene.duration || 4),
      theme,
      style: effStyle,
      dark: darkArt,
      words: scene.words,
      characterId: project.characterId,
      caption: captionData,
      sfxCollector,
    });
    drawDefaultProceduralScene(s, scene, sceneIndex);
  }
  ctx.restore();

  if (!suppressCaption) {
    drawCaption(ctx, W, H, scene, localT, project.subtitle, effStyle, project, darkCap);
  }
  ctx.restore();
}

const LOGO_IMG_CACHE = new Map<string, HTMLImageElement>();

export function preloadWatermarkLogo(dataUrl?: string): Promise<void> {
  if (!dataUrl || typeof Image === 'undefined') return Promise.resolve();
  const cached = LOGO_IMG_CACHE.get(dataUrl);
  if (cached && cached.complete && cached.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      LOGO_IMG_CACHE.set(dataUrl, img);
      resolve();
    };
    img.onerror = () => resolve();
    img.src = dataUrl;
    LOGO_IMG_CACHE.set(dataUrl, img);
  });
}

function getWatermarkLogoImage(dataUrl?: string): HTMLImageElement | null {
  if (!dataUrl || typeof Image === 'undefined') return null;
  let img = LOGO_IMG_CACHE.get(dataUrl);
  if (!img) {
    img = new Image();
    img.src = dataUrl;
    LOGO_IMG_CACHE.set(dataUrl, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function drawWatermarks(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  project: ProjectData,
  theme: SceneTheme,
  showTrialWatermark?: boolean,
) {
  const wm = project.watermark;
  const logoImg = getWatermarkLogoImage(wm.logoDataUrl);
  const text = (wm.text || '').trim();
  if (wm.enabled !== false && (logoImg || text)) {
    ctx.save();
    ctx.globalAlpha = wm.opacity ?? 0.65;

    const logoScale = Math.max(0.4, Math.min(2.2, wm.logoSize ?? 1));
    const textScale = Math.max(0.5, Math.min(2.2, wm.scale ?? 1));
    const maxLogoH = Math.round(Math.min(W, H) * 0.095 * logoScale);
    const maxLogoW = Math.round(W * 0.28 * logoScale);
    let drawW = 0;
    let drawH = 0;
    if (logoImg) {
      const ratio = logoImg.naturalWidth / Math.max(1, logoImg.naturalHeight);
      drawH = maxLogoH;
      drawW = drawH * ratio;
      if (drawW > maxLogoW) {
        drawW = maxLogoW;
        drawH = drawW / Math.max(0.1, ratio);
      }
    }

    const fontSize = Math.max(16, Math.round(Math.min(W, H) * 0.032 * textScale));
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    const textW = text ? ctx.measureText(text).width : 0;
    const textH = text ? fontSize : 0;
    const relPos = wm.textPosition ?? 'bottom';
    const gapPx = logoImg && text ? Math.round(wm.gap ?? 10) : 0;

    // Anchor center (x, y) in 0..100% if dragged, else fallback to legacy position enum
    let cx = W * 0.5;
    let cy = H * 0.5;
    if (typeof wm.x === 'number' && typeof wm.y === 'number') {
      cx = (Math.max(4, Math.min(96, wm.x)) / 100) * W;
      cy = (Math.max(4, Math.min(96, wm.y)) / 100) * H;
    } else {
      const pos = wm.position || 'bottom-right';
      const padX = Math.round(W * 0.14);
      const padY = Math.round(H * 0.08);
      cx = pos.endsWith('right') ? W - padX : pos.endsWith('left') ? padX : W / 2;
      cy = pos.startsWith('bottom') ? H - padY : pos.startsWith('middle') ? H / 2 : padY;
    }

    const isHorizontal = relPos === 'left' || relPos === 'right';
    const totalW = isHorizontal ? drawW + gapPx + textW : Math.max(drawW, textW);
    const totalH = isHorizontal ? Math.max(drawH, textH) : drawH + gapPx + textH;
    const leftX = cx - totalW / 2;
    const topY = cy - totalH / 2;

    let imgX = cx - drawW / 2;
    let imgY = cy - drawH / 2;
    let textX = cx;
    let textY = cy;

    if (logoImg && text) {
      if (relPos === 'bottom') {
        imgY = topY;
        textY = topY + drawH + gapPx + textH / 2;
      } else if (relPos === 'top') {
        textY = topY + textH / 2;
        imgY = topY + textH + gapPx;
      } else if (relPos === 'right') {
        imgX = leftX;
        textX = leftX + drawW + gapPx + textW / 2;
      } else {
        textX = leftX + textW / 2;
        imgX = leftX + textW + gapPx;
      }
    }

    if (logoImg) {
      ctx.save();
      if (wm.invert) ctx.filter = 'invert(1)';
      ctx.drawImage(logoImg, imgX, imgY, drawW, drawH);
      ctx.restore();
    }

    if (text) {
      ctx.fillStyle = wm.color || (theme === 'night' ? '#FBF6EC' : '#211A14');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (wm.outline) {
        ctx.lineWidth = Math.max(3, fontSize * 0.14);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = theme === 'night' ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.9)';
        ctx.strokeText(text, textX, textY);
      }
      ctx.fillText(text, textX, textY);
    }
    ctx.restore();
  }

  if (showTrialWatermark) {
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = 'rgba(20,16,26,0.62)';
    ctx.beginPath();
    ctx.roundRect(W - 210, 24, 186, 36, 999);
    ctx.fill();
    ctx.fillStyle = '#FBF6EC';
    ctx.font = '700 18px "Baloo 2", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Dibuat di Gerakin', W - 117, 42);
    ctx.restore();
  }
}

export function renderFrame(params: {
  ctx: CanvasRenderingContext2D;
  project: ProjectData;
  style: StyleCard;
  timeSec: number;
  showTrialWatermark?: boolean;
  sfxCollector?: SfxCue[];
}) {
  const { ctx, project, style, timeSec, showTrialWatermark, sfxCollector } = params;
  const dims = RATIO_DIMS[project.ratio] || RATIO_DIMS['9:16'];
  const W = dims.w;
  const H = dims.h;
  const baseBg = project.background ?? style.background;
  const effStyle: StyleCard = project.useBrandColors
    ? {
        ...style,
        colors: [
          project.brandPrimary || style.colors[0] || '#ff6b1a',
          project.brandSecondary || style.colors[1] || '#0e7c7b',
          project.brandAccent || style.colors[2] || '#f5c518',
          ...style.colors.slice(3),
        ],
        accent: project.brandPrimary || style.accent,
        background: project.brandBackground
          ? {
              ...baseBg,
              paper: { ...baseBg.paper, top: project.brandPrimary || baseBg.paper.top, bottom: project.brandSecondary || baseBg.paper.bottom },
              dusk: { ...baseBg.dusk, top: project.brandSecondary || baseBg.dusk.top, bottom: project.brandPrimary || baseBg.dusk.bottom },
            }
          : baseBg,
      }
    : project.background
      ? { ...style, background: project.background }
      : style;

  ctx.save();
  ctx.clearRect(0, 0, W, H);

  const scenes = project.scenes;
  if (!scenes.length) {
    drawBackground(ctx, W, H, effStyle, 'paper', timeSec);
    ctx.fillStyle = '#211A14';
    ctx.font = '700 32px "Baloo 2", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada scene', W / 2, H / 2);
    ctx.restore();
    return;
  }

  // First 0.5s: Hook cover thumbnail if enabled
  if (project.hookCover && project.hook?.besar?.trim() && timeSec < 0.5) {
    const refIdx = Math.min(scenes.length - 1, Math.max(0, Math.round((project.hook.scene ?? 1) - 1)));
    const refScene = scenes[refIdx];
    const refDur = Math.max(1, refScene.duration || 4);
    const refT = Math.min(refDur * 0.6, Math.max(0, refDur - 0.2));
    renderSingleScene(ctx, W, H, project, effStyle, refScene, refIdx, refT, undefined, true);
    drawHookCoverOverlay(ctx, W, H, project, effStyle);
    drawWatermarks(ctx, W, H, project, refScene.theme || 'paper', showTrialWatermark);
    ctx.restore();
    return;
  }

  // Locate active scene
  let acc = 0;
  let activeIndex = scenes.length - 1;
  let localT = 0;
  for (let i = 0; i < scenes.length; i++) {
    const d = Math.max(1, scenes[i].duration || 4);
    if (timeSec < acc + d || i === scenes.length - 1) {
      activeIndex = i;
      localT = Math.max(0, Math.min(d, timeSec - acc));
      break;
    }
    acc += d;
  }

  const scene = scenes[activeIndex];
  const dur = Math.max(1, scene.duration || 4);
  const nextScene = scenes[activeIndex + 1];
  const rem = dur - localT;
  const transId = resolveSceneTransition(activeIndex, project, effStyle);
  const transLen = getTransitionSpec(transId).len;

  if (!nextScene || transLen <= 0 || rem >= transLen) {
    renderSingleScene(ctx, W, H, project, effStyle, scene, activeIndex, localT, sfxCollector);
  } else {
    const accent = project.useBrandColors ? project.brandPrimary : effStyle.colors?.[0] || '#ff6a13';
    renderTransition(
      ctx,
      W,
      H,
      transId,
      1 - rem / transLen,
      (c) => renderSingleScene(c, W, H, project, effStyle, scene, activeIndex, localT),
      (c) => renderSingleScene(c, W, H, project, effStyle, nextScene, activeIndex + 1, 0),
      accent,
    );
  }

  drawWatermarks(ctx, W, H, project, scene.theme || 'paper', showTrialWatermark);
  ctx.restore();
}

const SFX_CACHE = new Map<string, SfxCue[]>();

export function collectSceneSfx(code: string, dur: number, style: StyleCard, theme: SceneTheme): SfxCue[] {
  const key = `${theme}|${style.id}|${dur}|${code}`;
  const cached = SFX_CACHE.get(key);
  if (cached) return cached;
  if (SFX_CACHE.size > 80) {
    const first = SFX_CACHE.keys().next().value;
    if (first) SFX_CACHE.delete(first);
  }
  const cues: SfxCue[] = [];
  if (typeof document === 'undefined' || !code.trim()) {
    SFX_CACHE.set(key, cues);
    return cues;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 4;
  const ctx = canvas.getContext('2d');
  if (!ctx) return cues;
  try {
    const s = createSceneApi({
      ctx,
      W: 720,
      H: 1280,
      t: 0,
      dur,
      theme,
      style,
      sfxCollector: cues,
    });
    compileSceneCode(code)(s, ctx);
  } catch {
    // A throw still leaves the cues that ran before it.
  }
  SFX_CACHE.set(key, cues);
  return cues;
}

export function getTotalDuration(project: ProjectData): number {
  return project.scenes.reduce((acc, sc) => acc + Math.max(1, sc.duration || 4), 0);
}
