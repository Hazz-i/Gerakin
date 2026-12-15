import type { SceneTheme, StyleCard, WordTimestamp } from '@/types/gerakin';
import { getCharacterById } from '@/lib/projectsStore';
import { drawSatsetPerson } from './personSatset';
import {
  boxMesh,
  drawSolid,
  drawSphere,
  drawStyledPath,
  ellipsePoints,
  extrudeMesh,
  framePoints,
  hash01,
  isHandFinish,
  latheMesh,
  luma,
  roundedRectPoints,
  tone,
  type Pt,
  type SolidOpts,
} from './scribbleDraw';

export interface SfxCue {
  name: string;
  time: number;
  gain: number;
  pitch: number;
}

export interface CaptionWordCue {
  text: string;
  at: number;
  end: number;
  key: boolean;
}

export interface CaptionApiData {
  text: string;
  words: CaptionWordCue[];
  all?: CaptionWordCue[];
  size: number;
  maxWidth: number;
}

export interface CameraKeyframe {
  t: number;
  x: number;
  y: number;
  zoom: number;
  rot: number;
}

export type Point = [number, number];

export interface DrawOpts {
  fill?: string;
  stroke?: string;
  lw?: number;
  width?: number;
  r?: number;
  alpha?: number;
  wobble?: number;
  hatch?: boolean;
  shadow?: boolean;
  draw?: number;
  closed?: boolean;
  pen?: boolean | string;
}

export interface TextOpts {
  size?: number;
  color?: string;
  bg?: string;
  fill?: string;
  align?: CanvasTextAlign;
  weight?: string | number;
  maxWidth?: number;
  alpha?: number;
  depth?: number;
  rotate?: number;
  frame?: string;
  frameColor?: string;
  side?: string;
  draw?: number;
}

export interface GroupOpts {
  x?: number;
  y?: number;
  rotate?: number;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  alpha?: number;
}

export interface BurstOpts {
  draw?: number;
  count?: number;
  stroke?: string;
  width?: number;
  alpha?: number;
}

export interface PersonOpts {
  size?: number;
  pose?: string | Array<[string, number]>;
  who?: 'hijab' | 'peci' | 'casual';
  color?: string;
  shirt?: string;
  pants?: string;
  skin?: string;
  hair?: string;
  hairColor?: string;
  hijab?: string | null;
  peci?: string | boolean;
  dress?: string;
  build?: 'male' | 'female';
  facing?: number;
  stride?: boolean;
  view?: string;
  turn?: number;
  alpha?: number;
  draw?: number;
  jacket?: string;
  jacketOpen?: boolean;
  jacketLong?: boolean;
  koko?: boolean;
  apron?: boolean | string;
  tie?: string;
  glasses?: boolean | string;
  cap?: string;
  pack?: string;
  stick?: 'thin' | 'round' | 'side';
  shoes?: string;
  khimar?: boolean;
  niqab?: boolean;
  age?: 'adult' | 'kid' | 'teen' | 'old';
  body?: 'slim' | 'big' | 'normal';
  blend?: number;
  phase?: number;
}

export interface WordsOpts extends TextOpts {
  start?: number;
  gap?: number;
  accent?: string | string[];
  accentColor?: string;
  mode?: 'rise' | 'pop' | 'slide' | 'fade';
  spring?: 'smooth' | 'snappy' | 'heavy' | 'bouncy' | { stiffness?: number; damping?: number; mass?: number };
  lineHeight?: number;
  width?: number;
}

export interface RaysOpts extends DrawOpts {
  rotate?: number;
}

export interface ArrowOpts extends DrawOpts {
  head?: number;
}

export interface SceneApiContext {
  W: number;
  H: number;
  t: number;
  dur: number;
  p: number;
  theme: SceneTheme;
  look: '2d' | '3d';
  finish: string;
  c: string[] & Record<string, string>;
  ctx: CanvasRenderingContext2D;
  caption: CaptionApiData;
  layer: (alpha: number, fn: (layerCtx: CanvasRenderingContext2D) => void) => void;
  glow: () => void;
  at: (start: number, duration?: number) => number;
  pop: (start: number, duration?: number) => number;
  spring: (
    start: number,
    opts?: 'smooth' | 'snappy' | 'heavy' | 'bouncy' | { stiffness?: number; damping?: number; mass?: number }
  ) => number;
  stagger: (
    index: number,
    start?: number,
    gap?: number,
    preset?: 'smooth' | 'snappy' | 'heavy' | 'bouncy' | { stiffness?: number; damping?: number; mass?: number }
  ) => number;
  ease: Record<string, (x: number) => number>;
  keys: (keyframes: Array<[number, number]>, easeName?: string) => number;
  kamera: (keyframes: Array<[number, number, number, number, number?]>) => void;
  kata: (word: string, nth?: number) => number;
  lerp: (a: number, b: number, x: number) => number;
  clamp: (v: number, min?: number, max?: number) => number;
  wave: (freq?: number, amp?: number, phase?: number) => number;
  rand: (seed: number) => number;
  group: (opts: GroupOpts, fn: () => void) => void;
  line: (x1: number, y1: number, x2: number, y2: number, opts?: DrawOpts) => void;
  dash: (x1: number, y1: number, x2: number, y2: number, opts?: DrawOpts) => void;
  rect: (x: number, y: number, w: number, h: number, opts?: DrawOpts) => void;
  circle: (x: number, y: number, r: number, opts?: DrawOpts) => void;
  ellipse: (x: number, y: number, rx: number, ry: number, opts?: DrawOpts) => void;
  arc: (
    x: number,
    y: number,
    r: number,
    startAngle: number,
    endAngle: number,
    opts?: DrawOpts
  ) => void;
  shape: (points: Array<[number, number]>, opts?: DrawOpts) => void;
  poly: (points: Array<[number, number]>, opts?: DrawOpts) => void;
  polyline: (points: Array<[number, number]>, opts?: DrawOpts) => void;
  curve: (points: Array<[number, number]>, opts?: DrawOpts) => void;
  arrow: (x1: number, y1: number, x2: number, y2: number, opts?: ArrowOpts) => void;
  rays: (x: number, y: number, r1: number, r2: number, count?: number, opts?: RaysOpts) => void;
  text: (txt: string, x: number, y: number, opts?: TextOpts) => void;
  words: (txt: string, x: number, y: number, opts?: WordsOpts) => void;
  text3d: (txt: string, x: number, y: number, opts?: TextOpts) => void;
  card: (x: number, y: number, w: number, h: number, opts?: DrawOpts) => void;
  tag: (txt: string, x: number, y: number, opts?: TextOpts) => void;
  sparkle: (x: number, y: number, r?: number, color?: string) => void;
  burst: (x: number, y: number, r?: number, countOrOpts?: number | BurstOpts, color?: string) => void;
  ground: (y?: number, x0OrColor?: number | string, x1?: number, opts?: DrawOpts) => void;
  iso: (i: number, j: number, z?: number, ox?: number, oy?: number) => [number, number];
  box: (x: number, y: number, w: number, h: number, depth?: number, color?: string | SolidOpts) => void;
  isoBox: (xOrI: number, yOrJ: number, wOrBase: number, hOrW: number, dOrH?: number, colorOrD?: string | number | SolidOpts, opts?: SolidOpts) => void;
  cube: (x: number, y: number, size: number, color?: string | SolidOpts) => void;
  isoCylinder: (xOrI: number, yOrJ: number, rOrBase: number, hOrR: number, colorOrH?: string | number | SolidOpts, opts?: SolidOpts) => void;
  person: (x: number, y: number, opts?: PersonOpts) => void;
  cross: (x: number, y: number, size: number, opts?: DrawOpts) => void;
  sfx: (name: string, time?: number, gain?: number, pitch?: number) => void;
}

const BASE_EASE: Record<string, (x: number) => number> = {
  linear: (x) => x,
  in: (x) => clamp(x, 0, 1) ** 3,
  out: (x) => 1 - (1 - clamp(x, 0, 1)) ** 3,
  inOut: (x) => {
    const u = clamp(x, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
  },
  outExpo: (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  back: (x) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  },
  elastic: (x) => {
    if (x <= 0 || x >= 1) return x;
    return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
  },
};

const EASE_PROXY = new Proxy(BASE_EASE, {
  get(target, prop: string) {
    return target[prop] ?? target.out;
  },
});

function clamp(v: number, min = 0, max = 1): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, x: number): number {
  return a + (b - a) * x;
}

function seededRand(seed: number): number {
  const x = Math.sin((seed * 7.77 + 3.1) * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const SPRING_PRESET = {
  smooth: { damping: 26, stiffness: 120, mass: 1 },
  snappy: { damping: 18, stiffness: 220, mass: 1 },
  bouncy: { damping: 9, stiffness: 160, mass: 1 },
  heavy: { damping: 14, stiffness: 70, mass: 1.6 },
} as const;

function springValue(dt: number, preset: { damping: number; stiffness: number; mass?: number }): number {
  if (dt <= 0) return 0;
  const k = Math.max(1, preset.stiffness);
  const mass = Math.max(0.1, preset.mass ?? 1);
  const damp = Math.max(0.1, preset.damping);
  const w0 = Math.sqrt(k / mass);
  const zeta = damp / (2 * Math.sqrt(k * mass));
  if (zeta < 0.999) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w0 * dt) * (Math.cos(wd * dt) + ((zeta * w0) / wd) * Math.sin(wd * dt));
  }
  if (zeta <= 1.001) return 1 - Math.exp(-w0 * dt) * (1 + w0 * dt);
  const wd = w0 * Math.sqrt(zeta * zeta - 1);
  const r1 = -zeta * w0 + wd;
  const r2 = -zeta * w0 - wd;
  return 1 - (r2 * Math.exp(r1 * dt) - r1 * Math.exp(r2 * dt)) / (r2 - r1);
}

export function evalCameraKeyframes(
  keyframes: Array<[number, number, number, number, number?]>,
  t: number
): { x: number; y: number; zoom: number; rot: number } | null {
  if (!keyframes.length) return null;
  const norm = (k: [number, number, number, number, number?]) => ({
    t: k[0],
    x: k[1],
    y: k[2],
    zoom: k[3],
    rot: k[4] ?? 0,
  });
  if (t <= keyframes[0][0]) return norm(keyframes[0]);
  for (let i = 1; i < keyframes.length; i++) {
    const a = norm(keyframes[i - 1]);
    const b = norm(keyframes[i]);
    if (t <= b.t) {
      const u = BASE_EASE.inOut(clamp((t - a.t) / Math.max(0.001, b.t - a.t), 0, 1));
      return {
        x: lerp(a.x, b.x, u),
        y: lerp(a.y, b.y, u),
        zoom: lerp(a.zoom, b.zoom, u),
        rot: lerp(a.rot, b.rot, u),
      };
    }
  }
  return norm(keyframes[keyframes.length - 1]);
}

const LEGACY_CHARACTER_DEFAULTS: Record<string, PersonOpts> = {
  ibu: { build: 'female', hair: 'bun' },
  ayah: { build: 'male', shirt: '#537495' },
  guru: { glasses: true, jacket: '#755640' },
  dokter: { jacket: '#f6f7fa', jacketOpen: true, jacketLong: true },
};

function resolveCharacterLook(characterId?: string): PersonOpts | undefined {
  if (!characterId || characterId === 'none' || characterId === 'auto') return undefined;
  const fromCatalog = getCharacterById(characterId)?.look;
  if (fromCatalog) return fromCatalog;
  return LEGACY_CHARACTER_DEFAULTS[characterId];
}

export function createSceneApi(params: {
  characterId?: string;
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  t: number;
  dur: number;
  theme: SceneTheme;
  style: StyleCard;
  dark?: boolean;
  words?: WordTimestamp[];
  caption?: CaptionApiData;
  degrees?: boolean;
  sfxCollector?: SfxCue[];
  onCamera?: (kf: Array<[number, number, number, number, number?]>) => void;
}): SceneApiContext {
  const { ctx, W, H, t, dur, theme, style, words = [], sfxCollector, onCamera } = params;
  const safeDur = Math.max(0.2, dur);
  const p = clamp(t / safeDur, 0, 1);
  const colors = style.colors?.length >= 3 ? style.colors : ['#FF6B1A', '#FFC531', '#0E7C7B', '#211A14'];
  const toRad = (angle: number) => (params.degrees ? (angle * Math.PI) / 180 : angle);
  let cameraApplied = false;
  let activeCtx = ctx;
  const layerPool: HTMLCanvasElement[] = [];
  let layerDepth = 0;

  // Satset Motion dark detection: 2d/crayon dusk/night are dark, 3d only night unless bg says dark
  const dark =
    params.dark ??
    (style.look === '2d' ? theme !== 'paper' : theme === 'night');
  const hand = isHandFinish(style.finish);
  const clean = !hand;
  const ink = dark ? '#f4f1e6' : '#2b2a28';
  const boilFrame = Math.floor(t * 8);
  let drawOrder = 0;
  const nextPathSeed = () => ++drawOrder * 13.37 + boilFrame * 0.91;
  const nextSolidSeed = () => ++drawOrder * 7.1 + boilFrame * 0.37;
  const latheSegs = hand ? 24 : 40;
  const needsContrastStroke = (col: string) => (dark ? luma(col) < 0.38 : luma(col) > 0.8);

  const at = (start: number, duration = 0.6) => {
    const u = clamp((t - start) / Math.max(0.001, duration), 0, 1);
    return 1 - (1 - u) ** 3;
  };
  const pop = (start: number, duration = 0.5) =>
    EASE_PROXY.back(clamp((t - start) / Math.max(0.001, duration), 0, 1));
  const spring = (
    start: number,
    opts?: 'smooth' | 'snappy' | 'heavy' | 'bouncy' | { stiffness?: number; damping?: number; mass?: number }
  ) => {
    const dt = t - start;
    if (dt <= 0) return 0;
    if (opts && typeof opts === 'object') {
      return springValue(dt, { damping: opts.damping ?? 18, stiffness: opts.stiffness ?? 220, mass: opts.mass });
    }
    return springValue(dt, SPRING_PRESET[opts ?? 'snappy'] ?? SPRING_PRESET.snappy);
  };
  const keys = (keyframes: Array<[number, number]>, easeName = 'inOut') => {
    if (!keyframes.length) return 0;
    if (t <= keyframes[0][0]) return keyframes[0][1];
    const easeFn = EASE_PROXY[easeName] ?? EASE_PROXY.inOut;
    for (let i = 1; i < keyframes.length; i++) {
      const [t0, v0] = keyframes[i - 1];
      const [t1, v1] = keyframes[i];
      if (t <= t1) {
        const u = clamp((t - t0) / Math.max(0.001, t1 - t0), 0, 1);
        return lerp(v0, v1, easeFn(u));
      }
    }
    return keyframes[keyframes.length - 1][1];
  };

  const kata = (word: string, nth = 1) => {
    const clean = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const needle = clean(word);
    if (!needle) return safeDur * 0.33;
    if (params.caption) {
      const capWords = params.caption.all ?? params.caption.words;
      let hit = 0;
      for (const w of capWords) {
        if (clean(w.text).startsWith(needle) && ++hit >= nth) return w.at;
      }
    }
    let hit = 0;
    for (const row of words) {
      if (row.spoken === false) continue;
      const text = clean(row.word);
      if (text.startsWith(needle) && ++hit >= nth) return row.start;
    }
    return safeDur * 0.33;
  };

  const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
    if (r <= 0) {
      activeCtx.beginPath();
      activeCtx.rect(x, y, w, h);
      return;
    }
    const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    activeCtx.beginPath();
    activeCtx.roundRect(x, y, w, h, rad);
  };

  const lineWidthOf = (opts: DrawOpts, fallback = 3) => opts.width ?? opts.lw ?? fallback;
  const paint = (pts: Pt[], closed: boolean, opts: DrawOpts = {}) => {
    drawStyledPath(
      activeCtx,
      pts,
      closed,
      {
        fill: opts.fill,
        stroke: opts.stroke,
        width: lineWidthOf(opts, 3),
        alpha: opts.alpha,
        draw: opts.draw,
        wobble: opts.wobble,
        hatch: opts.hatch,
        pen: opts.pen,
      },
      style.finish,
      t,
      ink,
      nextPathSeed(),
      dark,
    );
  };

  const runInLayer = (alpha: number, fn: (c: CanvasRenderingContext2D) => void) => {
    const a = clamp(alpha, 0, 1);
    if (a <= 0 || typeof document === 'undefined') return;
    const off = (layerPool[layerDepth] ??= document.createElement('canvas'));
    if (off.width !== activeCtx.canvas.width || off.height !== activeCtx.canvas.height) {
      off.width = activeCtx.canvas.width;
      off.height = activeCtx.canvas.height;
    }
    const offCtx = off.getContext('2d');
    if (!offCtx) {
      fn(activeCtx);
      return;
    }
    offCtx.setTransform(1, 0, 0, 1, 0, 0);
    offCtx.globalAlpha = 1;
    offCtx.clearRect(0, 0, off.width, off.height);
    offCtx.setTransform(activeCtx.getTransform());
    const prevCtx = activeCtx;
    layerDepth++;
    activeCtx = offCtx;
    try {
      fn(offCtx);
    } finally {
      activeCtx = prevCtx;
      layerDepth--;
    }
    prevCtx.save();
    prevCtx.setTransform(1, 0, 0, 1, 0, 0);
    prevCtx.globalAlpha = a;
    prevCtx.drawImage(off, 0, 0);
    prevCtx.restore();
  };

  const api: SceneApiContext = {
    W,
    H,
    t,
    dur: safeDur,
    p,
    theme,
    look: style.look,
    finish: style.finish,
    c: Object.assign([...colors], {
      ink,
      paper: '#f3efe4',
      red: '#e0564c',
      pink: '#ee93a6',
      orange: '#f08a3e',
      yellow: '#f3c94f',
      green: '#5db873',
      teal: '#4fb3a9',
      blue: '#4a78cf',
      navy: '#22337a',
      purple: '#9a80d3',
      brown: '#9b6b44',
      sky: '#b9d8ee',
      white: '#fbfaf4',
      gray: '#9ea2a6',
      glow: '#3ef0a2',
      brand1: colors[0] || '#f08a3e',
      brand2: colors[1] || '#4fb3a9',
      brand3: colors[2] || '#f3c94f',
    }) as unknown as SceneApiContext['c'],
    ctx,
    caption: params.caption ?? {
      text: words.map((w) => w.word).join(' '),
      words: words.map((w) => ({ text: w.word, at: w.start, end: w.end, key: false })),
      size: Math.round(W * 0.042),
      maxWidth: Math.round(W * 0.8),
    },
    layer: runInLayer,
    glow: () => {},
    at,
    pop,
    spring,
    stagger: (index: number, start = 0, gap = 0.06, preset?: 'smooth' | 'snappy' | 'heavy' | 'bouncy' | { stiffness?: number; damping?: number; mass?: number }) =>
      spring(start + index * gap, preset ?? 'snappy'),
    ease: EASE_PROXY,
    keys,
    kamera(keyframes) {
      if (onCamera) onCamera(keyframes);
      if (cameraApplied) return;
      const cam = evalCameraKeyframes(keyframes, t);
      if (!cam) return;
      cameraApplied = true;
      const z = Math.min(3, Math.max(1, cam.zoom));
      const hx = W / (2 * z);
      const hy = H / (2 * z);
      const cx = Math.min(W - hx, Math.max(hx, cam.x));
      const cy = Math.min(H - hy, Math.max(hy, cam.y));
      activeCtx.translate(W / 2, H / 2);
      if (cam.rot) activeCtx.rotate(toRad(cam.rot));
      activeCtx.scale(z, z);
      activeCtx.translate(-cx, -cy);
    },
    kata,
    lerp,
    clamp,
    wave: (freq = 1, amp = 1, phase = 0) => Math.sin(t * freq * Math.PI * 2 + phase) * amp,
    rand: seededRand,

    group(opts, fn) {
      const a = clamp(opts.alpha ?? 1, 0, 1);
      const sc = opts.scale ?? 1;
      if (a <= 0 || sc <= 0) return;
      activeCtx.save();
      if (opts.x !== undefined || opts.y !== undefined) {
        activeCtx.translate(opts.x ?? 0, opts.y ?? 0);
      }
      if (opts.rotate) activeCtx.rotate(toRad(opts.rotate));
      if (opts.scale !== undefined) activeCtx.scale(sc, sc);
      else if (opts.scaleX !== undefined || opts.scaleY !== undefined) {
        activeCtx.scale(opts.scaleX ?? 1, opts.scaleY ?? 1);
      }
      activeCtx.globalAlpha *= a;
      try {
        fn();
      } finally {
        activeCtx.restore();
      }
    },

    line(x1, y1, x2, y2, opts = {}) {
      paint([[x1, y1], [x2, y2]], false, opts);
    },

    dash(x1, y1, x2, y2, opts = {}) {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const count = Math.max(1, Math.floor(len / 22));
      const drawAmt = clamp(opts.draw ?? 1, 0, 1);
      for (let i = 0; i < count; i++) {
        const segDraw = clamp(drawAmt * count - i, 0, 1);
        if (segDraw <= 0) break;
        const u0 = i / count;
        const u1 = (i + 0.55) / count;
        paint(
          [
            [x1 + (x2 - x1) * u0, y1 + (y2 - y1) * u0],
            [x1 + (x2 - x1) * u1, y1 + (y2 - y1) * u1],
          ],
          false,
          { width: 2, wobble: 0.4, ...opts, draw: segDraw },
        );
      }
    },

    rect(x, y, w, h, opts = {}) {
      paint(roundedRectPoints(x, y, w, h, opts.r ?? 0, clean), true, opts);
    },

    circle(x, y, r, opts = {}) {
      if (!Number.isFinite(r) || r <= 0) return;
      paint(ellipsePoints(x, y, r, r, 0, Math.PI * 2, clean).slice(0, -1), true, opts);
    },

    ellipse(x, y, rx, ry, opts = {}) {
      if (!Number.isFinite(rx) || !Number.isFinite(ry) || rx <= 0 || ry <= 0) return;
      paint(ellipsePoints(x, y, rx, ry, 0, Math.PI * 2, clean).slice(0, -1), true, opts);
    },

    arc(x, y, r, startAngle, endAngle, opts = {}) {
      if (!Number.isFinite(r) || r <= 0) return;
      paint(ellipsePoints(x, y, r, r, startAngle, endAngle, clean), false, opts);
    },

    shape(points, opts = {}) {
      if (points.length < 2) return;
      paint(points, true, opts);
    },

    poly(points, opts = {}) {
      api.shape(points, opts);
    },

    polyline(points, o = {}) {
      if (points.length < 2) return;
      paint(points, false, o);
    },

    curve(points, o = {}) {
      const pts = catmullRom(points, Boolean(o.closed));
      paint(pts, Boolean(o.closed), o);
    },

    arrow(x1, y1, x2, y2, opts = {}) {
      const drawAmt = opts.draw !== undefined ? clamp(opts.draw, 0, 1) : 1;
      const a = opts.alpha ?? 1;
      if (drawAmt <= 0 || a <= 0) return;
      const ex = lerp(x1, x2, drawAmt);
      const ey = lerp(y1, y2, drawAmt);
      const stroke = opts.stroke ?? ink;
      const lw = lineWidthOf(opts, 4);
      paint([[x1, y1], [ex, ey]], false, { ...opts, stroke, width: lw, draw: 1 });
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const head = opts.head ?? Math.max(12, lw * 3.2);
      const spread = 0.48;
      paint([[ex, ey], [ex - Math.cos(ang - spread) * head, ey - Math.sin(ang - spread) * head]], false, {
        ...opts,
        stroke,
        width: lw,
        draw: 1,
      });
      paint([[ex, ey], [ex - Math.cos(ang + spread) * head, ey - Math.sin(ang + spread) * head]], false, {
        ...opts,
        stroke,
        width: lw,
        draw: 1,
      });
    },

    rays(x, y, r1, r2, count = 8, opts = {}) {
      if (count <= 0) return;
      const rot = opts.rotate ?? -Math.PI / 2;
      for (let i = 0; i < count; i++) {
        const ang = rot + (i / count) * Math.PI * 2;
        paint(
          [
            [x + Math.cos(ang) * r1, y + Math.sin(ang) * r1],
            [x + Math.cos(ang) * r2, y + Math.sin(ang) * r2],
          ],
          false,
          { width: 3, ...opts },
        );
      }
    },

    text(txt, x, y, opts = {}) {
      const str = String(txt);
      const alpha = clamp(opts.alpha ?? 1, 0, 1);
      if (alpha <= 0) return;
      const shown = opts.draw === undefined ? str : str.slice(0, Math.round(str.length * clamp(opts.draw, 0, 1)));
      if (!shown) return;
      activeCtx.save();
      activeCtx.globalAlpha *= alpha;
      const size = opts.size ?? 28;
      const family = clean
        ? '"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif'
        : '"Patrick Hand", "Comic Sans MS", cursive';
      activeCtx.font = opts.weight
        ? `${opts.weight} ${size}px ${family}`
        : clean
          ? `700 ${size}px ${family}`
          : `${size}px ${family}`;
      activeCtx.textAlign = opts.align ?? 'center';
      activeCtx.textBaseline = 'middle';
      const color = opts.color ?? ink;
      if (needsContrastStroke(color)) {
        activeCtx.lineJoin = 'round';
        activeCtx.lineWidth = Math.max(4, size * 0.2);
        activeCtx.strokeStyle = luma(color) > 0.5 ? '#2b2a28' : '#fffaf0';
        if (opts.maxWidth) activeCtx.strokeText(shown, x, y, opts.maxWidth);
        else activeCtx.strokeText(shown, x, y);
      }
      activeCtx.fillStyle = color;
      if (opts.maxWidth) activeCtx.fillText(shown, x, y, opts.maxWidth);
      else activeCtx.fillText(shown, x, y);
      activeCtx.restore();
    },

    words(txt, x, y, opts = {}) {
      const alpha = clamp(opts.alpha ?? 1, 0, 1);
      const tokens = String(txt).split(/\s+/).filter(Boolean);
      if (alpha <= 0 || !tokens.length) return;
      const size = opts.size ?? 44;
      const mode = opts.mode ?? 'rise';
      const start = opts.start ?? 0;
      const gap = opts.gap ?? 0.07;
      const sp = opts.spring ?? (mode === 'pop' ? 'bouncy' : 'snappy');
      const lineH = size * (opts.lineHeight ?? 1.14);
      const maxW = Math.min(opts.width ?? opts.maxWidth ?? Infinity, W * 0.76);
      const align = opts.align ?? 'center';
      const cleanWord = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
      const accentList = Array.isArray(opts.accent)
        ? opts.accent
        : opts.accent
          ? String(opts.accent).split(/\s+/)
          : [];
      const accentSet = new Set(accentList.map(cleanWord).filter(Boolean));
      const baseColor = opts.color ?? ink;
      const accentColor = opts.accentColor ?? '#f08a3e';
      const family = clean
        ? '"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif'
        : '"Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif';

      activeCtx.save();
      activeCtx.globalAlpha *= alpha;
      activeCtx.font = `${opts.weight ?? 800} ${size}px ${family}`;
      activeCtx.textAlign = 'left';
      activeCtx.textBaseline = 'middle';
      activeCtx.lineJoin = 'round';
      const spaceW = activeCtx.measureText(' ').width;
      const lines: Array<Array<{ word: string; w: number; i: number }>> = [[]];
      let curW = 0;
      tokens.forEach((word, i) => {
        const w = activeCtx.measureText(word).width;
        const row = lines[lines.length - 1];
        if (row.length && curW + spaceW + w > maxW) {
          lines.push([{ word, w, i }]);
          curW = w;
        } else {
          row.push({ word, w, i });
          curW += (row.length > 1 ? spaceW : 0) + w;
        }
      });

      lines.forEach((row, li) => {
        const rowW = row.reduce((acc, item) => acc + item.w, 0) + spaceW * Math.max(0, row.length - 1);
        const startX = align === 'left' ? x : align === 'right' ? x - rowW : x - rowW / 2;
        const rowY = y + (li - (lines.length - 1) / 2) * lineH;
        let cx = startX;
        for (const item of row) {
          const v = spring(start + item.i * gap, sp);
          if (v > 0.001) {
            const col = accentSet.has(cleanWord(item.word)) ? accentColor : baseColor;
            activeCtx.save();
            if (mode === 'rise') {
              activeCtx.beginPath();
              activeCtx.rect(cx - size * 0.2, rowY - lineH * 0.56, item.w + size * 0.4, lineH * 1.12);
              activeCtx.clip();
              activeCtx.translate(0, (1 - v) * lineH * 1.1);
            } else if (mode === 'pop') {
              activeCtx.globalAlpha *= clamp(v * 3, 0, 1);
              activeCtx.translate(cx + item.w / 2, rowY);
              activeCtx.scale(Math.max(0.01, v), Math.max(0.01, v));
              activeCtx.translate(-(cx + item.w / 2), -rowY);
            } else {
              activeCtx.globalAlpha *= clamp(v * 1.6, 0, 1);
              if (mode === 'slide') activeCtx.translate((1 - v) * -size * 0.9, 0);
              else activeCtx.translate(0, (1 - v) * size * 0.3);
            }
            if (needsContrastStroke(col)) {
              activeCtx.lineWidth = Math.max(4, size * 0.14);
              activeCtx.strokeStyle = luma(col) > 0.5 ? '#2b2a28' : '#fffaf0';
              activeCtx.strokeText(item.word, cx, rowY);
            }
            activeCtx.fillStyle = col;
            activeCtx.fillText(item.word, cx, rowY);
            activeCtx.restore();
          }
          cx += item.w + spaceW;
        }
      });
      activeCtx.restore();
    },

    text3d(txt, x, y, opts = {}) {
      const str = String(txt);
      const size = opts.size ?? 72;
      const depth = Math.max(0, opts.depth ?? Math.round(size / 9));
      const alpha = clamp(opts.alpha ?? 1, 0, 1);
      if (alpha <= 0) return;
      activeCtx.save();
      activeCtx.globalAlpha *= alpha;
      activeCtx.translate(x, y);
      if (opts.rotate) activeCtx.rotate(toRad(opts.rotate));
      const family = clean
        ? '"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif'
        : '"Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif';
      activeCtx.font = `800 ${size}px ${family}`;
      const align = opts.align ?? 'center';
      activeCtx.textAlign = align;
      activeCtx.textBaseline = 'middle';
      activeCtx.lineJoin = 'round';
      const maxFit = W * 0.76;
      const rawW = activeCtx.measureText(str).width;
      if (rawW > maxFit) {
        const sc = maxFit / rawW;
        activeCtx.scale(sc, sc);
      }
      const color = opts.color ?? '#f3c94f';
      const light = luma(color) > 0.5;
      const outline = light ? '#2b2a28' : '#fffaf0';
      if (opts.frame) {
        const fProg = opts.draw === undefined ? 1 : clamp(opts.draw * 1.8, 0, 1);
        if (fProg > 0) {
          const measured = Math.min(rawW, 680);
          const frameW = measured + size * 0.42 * 2;
          const frameH = size * 1.35;
          const pts = framePoints(opts.frame, frameW, frameH);
          const frameColor = opts.frameColor ?? (light ? '#22337a' : '#fbfaf4');
          const shift = align === 'left' ? measured / 2 : align === 'right' ? -measured / 2 : 0;
          const fScale = opts.draw === undefined ? 1 : 0.4 + 0.6 * EASE_PROXY.back(fProg);
          const fStroke = clean ? 'none' : ink;
          activeCtx.save();
          activeCtx.translate(shift, 0);
          activeCtx.scale(fScale, fScale);
          if (opts.frame === 'ribbon') {
            const tailCol = tone(frameColor, -0.3);
            for (const dir of [-1, 1]) {
              const x0 = dir * (frameW / 2 - size * 0.3);
              const x1 = dir * (frameW / 2 + size * 0.85);
              const xm = dir * (frameW / 2 + size * 0.45);
              const y0 = -frameH / 2 + frameH * 0.32;
              const y1 = frameH / 2 + frameH * 0.32;
              paint([[x0, y0], [x1, y0], [xm, (y0 + y1) / 2], [x1, y1], [x0, y1]], true, {
                fill: tailCol,
                stroke: fStroke,
                width: 3.5,
                hatch: false,
                wobble: clean ? 0 : 0.6,
              });
            }
          }
          const sh = size * 0.09;
          paint(
            pts.map(([px, py]) => [px + sh * 0.8, py + sh]),
            true,
            {
              fill: dark ? 'rgba(0,0,0,0.45)' : 'rgba(43,42,40,0.85)',
              stroke: 'none',
              hatch: false,
              wobble: clean ? 0 : 0.5,
            },
          );
          paint(pts, true, {
            fill: frameColor,
            stroke: fStroke,
            width: 4,
            hatch: false,
            wobble: clean ? 0 : 0.6,
          });
          activeCtx.restore();
        }
      } else if (opts.bg) {
        const pw = Math.min(W - 80, Math.min(rawW, 680) + 44);
        const ph = size + 24;
        drawRoundedRect(-pw / 2, -ph / 2, pw, ph, 20);
        activeCtx.fillStyle = opts.bg;
        activeCtx.fill();
      }
      const shown = opts.draw === undefined ? str : str.slice(0, Math.round(str.length * clamp(opts.draw, 0, 1)));
      if (shown) {
        const doOutline = !clean || needsContrastStroke(color);
        const strokeW = clean ? Math.max(3, size / 14) : Math.max(4, size / 10);
        if (doOutline) {
          activeCtx.lineWidth = strokeW;
          activeCtx.strokeStyle = outline;
          for (let i = depth; i >= 0; i--) activeCtx.strokeText(shown, i * 0.7, i);
        }
        activeCtx.fillStyle = opts.side ?? (clean ? tone(color, -0.35) : light ? '#2b2a28' : tone(color, -0.45));
        for (let i = depth; i > 0; i--) activeCtx.fillText(shown, i * 0.7, i);
        if (doOutline && !light) {
          activeCtx.lineWidth = strokeW * 0.45;
          activeCtx.strokeText(shown, 0, 0);
        }
        if (style.finish === 'glow') {
          activeCtx.shadowColor = color;
          activeCtx.shadowBlur = size * 0.35;
        }
        if (style.finish === 'glossy') {
          const g = activeCtx.createLinearGradient(0, -size / 2, 0, size / 2);
          g.addColorStop(0, tone(color, 0.4));
          g.addColorStop(1, color);
          activeCtx.fillStyle = g;
        } else {
          activeCtx.fillStyle = color;
        }
        activeCtx.fillText(shown, 0, 0);
      }
      activeCtx.restore();
    },

    card(x, y, w, h, opts = {}) {
      const a = clamp(opts.alpha ?? 1, 0, 1);
      if (a <= 0 || w <= 0 || h <= 0) return;
      const rad = Math.min(opts.r ?? 28, w / 2, h / 2);
      const rawFill = opts.fill ?? '#fbfaf4';
      let fillStyle: string | CanvasGradient;
      if (Array.isArray(rawFill)) {
        const g = activeCtx.createLinearGradient(x, y, x, y + h);
        rawFill.forEach((col, i, list) => g.addColorStop(i / Math.max(1, list.length - 1), col));
        fillStyle = g;
      } else {
        fillStyle = rawFill;
      }
      activeCtx.save();
      activeCtx.globalAlpha *= a;
      const path = () => {
        activeCtx.beginPath();
        activeCtx.roundRect(x, y, w, h, rad);
      };
      activeCtx.fillStyle = fillStyle;
      if (opts.shadow !== false) {
        activeCtx.shadowColor = 'rgba(15,12,30,0.18)';
        activeCtx.shadowBlur = 44;
        activeCtx.shadowOffsetY = 22;
        path();
        activeCtx.fill();
        activeCtx.shadowColor = 'rgba(15,12,30,0.22)';
        activeCtx.shadowBlur = 8;
        activeCtx.shadowOffsetY = 3;
      }
      path();
      activeCtx.fill();
      activeCtx.shadowColor = 'transparent';
      activeCtx.shadowBlur = 0;
      activeCtx.shadowOffsetY = 0;
      if (opts.stroke && opts.stroke !== 'none') {
        activeCtx.strokeStyle = opts.stroke;
        activeCtx.lineWidth = lineWidthOf(opts, 2);
        path();
        activeCtx.stroke();
      }
      activeCtx.restore();
    },

    tag(txt, x, y, opts = {}) {
      const str = String(txt);
      const drawAmt = clamp(opts.draw ?? 1, 0, 1);
      const alpha = clamp(opts.alpha ?? 1, 0, 1) * clamp(drawAmt * 2, 0, 1);
      if (alpha <= 0 || !str) return;
      const size = opts.size ?? 44;
      const fill = opts.fill ?? opts.bg ?? '#f3c94f';
      activeCtx.save();
      activeCtx.globalAlpha *= alpha;
      activeCtx.translate(x, y);
      if (opts.rotate) activeCtx.rotate(toRad(opts.rotate));
      const sc = opts.draw === undefined ? 1 : 0.5 + 0.5 * EASE_PROXY.back(drawAmt);
      activeCtx.scale(sc, sc);
      activeCtx.font = `800 ${size}px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`;
      const tw = Math.min(activeCtx.measureText(str).width, 640 - size);
      const pw = tw + size * 1.1;
      const ph = size * 1.55;
      activeCtx.save();
      activeCtx.shadowColor = 'rgba(0,0,0,0.3)';
      activeCtx.shadowBlur = 18;
      activeCtx.shadowOffsetY = 6;
      activeCtx.fillStyle = fill;
      activeCtx.beginPath();
      activeCtx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2);
      activeCtx.fill();
      activeCtx.restore();
      if (!clean) {
        activeCtx.lineWidth = Math.max(3, size / 12);
        activeCtx.strokeStyle = ink;
        activeCtx.stroke();
      }
      activeCtx.fillStyle = opts.color ?? (luma(fill) > 0.55 ? '#1d1c1a' : '#ffffff');
      activeCtx.textAlign = 'center';
      activeCtx.textBaseline = 'middle';
      activeCtx.fillText(str, 0, size * 0.04, tw);
      activeCtx.restore();
    },

    sparkle(x, y, size = 18, optsOrColor: string | DrawOpts = {}) {
      if (!Number.isFinite(size) || size <= 0) return;
      const h2 = size / 2;
      const a = size / 7;
      const o: DrawOpts = typeof optsOrColor === 'string' ? { fill: optsOrColor } : (optsOrColor ?? {});
      paint(
        [
          [x, y - h2],
          [x + a, y - a],
          [x + h2, y],
          [x + a, y + a],
          [x, y + h2],
          [x - a, y + a],
          [x - h2, y],
          [x - a, y - a],
        ],
        true,
        { fill: '#f3c94f', stroke: 'none', ...o },
      );
    },

    burst(x, y, r = 60, countOrOpts: number | BurstOpts = {}, color?: string) {
      const o: BurstOpts =
        typeof countOrOpts === 'object' && countOrOpts !== null
          ? countOrOpts
          : { count: countOrOpts, stroke: color };
      const count = o.count ?? 12;
      const noDraw = o.draw === undefined;
      const prog = clamp(o.draw ?? 1, 0, 1);
      const fade = noDraw ? 0.4 : 1 - prog * prog;
      if (!noDraw && (prog <= 0 || fade <= 0.02)) return;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + hash01(i) * 0.3;
        const r0 = r * (0.55 + 0.45 * prog);
        const r1 = r * (0.8 + 0.6 * prog) * (0.85 + hash01(i + 9) * 0.3);
        paint(
          [
            [x + Math.cos(ang) * r0, y + Math.sin(ang) * r0],
            [x + Math.cos(ang) * r1, y + Math.sin(ang) * r1],
          ],
          false,
          {
            stroke: o.stroke ?? ink,
            width: o.width ?? 4,
            alpha: (o.alpha ?? 1) * fade,
            wobble: clean ? 0 : 0.5,
          },
        );
      }
    },

    ground(y = 760, x0OrColor: number | string = 60, x1 = W - 60, opts = {}) {
      if (typeof x0OrColor === 'string') {
        paint([[60, y], [W - 60, y]], false, { stroke: x0OrColor, width: 2.5, wobble: clean ? 0 : 0.6, ...opts });
        return;
      }
      paint([[x0OrColor, y], [x1, y]], false, { width: 2.5, wobble: clean ? 0 : 0.6, ...opts });
    },

    iso(i: number, j: number, z = 0, ox = W / 2, oy = 600): [number, number] {
      const pitch = 0.6;
      const yaw = Math.PI / 4;
      return [
        ox + (i - j) * Math.cos(yaw),
        oy + (i + j) * Math.sin(yaw) * Math.sin(pitch) - z * Math.cos(pitch),
      ];
    },

    box(x, y, w, h, depth = 24, color: string | SolidOpts = { fill: colors[0] }) {
      const o: SolidOpts = typeof color === 'object' && color !== null ? color : { fill: String(color) };
      const cx = typeof color === 'object' ? x : x + w / 2;
      const cy = typeof color === 'object' ? y : y + h / 2;
      drawSolid(
        activeCtx,
        boxMesh(w, h, depth, o.round ?? 0.15),
        cx,
        cy,
        { rx: -0.38, ry: 0.62, stroke: ink, ...o },
        style.finish,
        t,
        nextSolidSeed,
        runInLayer,
      );
    },

    isoBox(xOrI, yOrJ, wOrBase, hOrW, dOrH = 40, colorOrD: string | number | SolidOpts = colors[2], opts?: SolidOpts) {
      if (typeof colorOrD === 'number') {
        const [sx, sy] = api.iso(xOrI, yOrJ, wOrBase + hOrW / 2, opts?.ox, opts?.oy);
        drawSolid(
          activeCtx,
          boxMesh(hOrW, dOrH, colorOrD, opts?.round ?? 0.15),
          sx,
          sy,
          { rx: -0.6, ry: Math.PI / 4, rz: 0, ortho: true, stroke: ink, ...opts },
          style.finish,
          t,
          nextSolidSeed,
          runInLayer,
        );
        return;
      }
      const solid = typeof colorOrD === 'object';
      api.box(solid ? xOrI : xOrI - wOrBase / 2, solid ? yOrJ : yOrJ - hOrW / 2, wOrBase, hOrW, dOrH, colorOrD);
    },

    cube(x, y, size, color: string | SolidOpts = { fill: colors[0] }) {
      const sz = Math.max(4, size);
      const o: SolidOpts = typeof color === 'object' && color !== null ? color : { fill: String(color) };
      drawSolid(
        activeCtx,
        boxMesh(sz, sz, sz, o.round ?? 0.15),
        x,
        y,
        { rx: -0.38, ry: 0.62, stroke: ink, ...o },
        style.finish,
        t,
        nextSolidSeed,
        runInLayer,
      );
    },

    isoCylinder(xOrI, yOrJ, rOrBase, hOrR, colorOrH: string | number | SolidOpts = colors[1], opts?: SolidOpts) {
      if (typeof colorOrH === 'number') {
        const [sx, sy] = api.iso(xOrI, yOrJ, rOrBase + hOrR / 2, opts?.ox, opts?.oy);
        drawSolid(
          activeCtx,
          latheMesh(hOrR, hOrR, colorOrH, latheSegs),
          sx,
          sy,
          { rx: -0.6, ry: 0, rz: 0, ortho: true, stroke: ink, ...opts },
          style.finish,
          t,
          nextSolidSeed,
          runInLayer,
        );
        return;
      }
      const o: SolidOpts = typeof colorOrH === 'string' ? { fill: colorOrH } : colorOrH;
      drawSolid(
        activeCtx,
        latheMesh(rOrBase, rOrBase, hOrR, latheSegs),
        xOrI,
        yOrJ,
        { rx: -0.32, stroke: ink, ...o, fill: o.fill ?? colors[1] },
        style.finish,
        t,
        nextSolidSeed,
        runInLayer,
      );
    },

    person(x, y, opts = {}) {
      if (params.characterId === 'none') return;
      const hasExplicitLook =
        opts.who ||
        opts.hijab !== undefined ||
        opts.peci !== undefined ||
        opts.build !== undefined ||
        opts.stick !== undefined;
      const preset = hasExplicitLook ? undefined : resolveCharacterLook(params.characterId);
      const defaults =
        style.id === 'cerita' && !opts.color && !preset
          ? { shirt: '#52ba7d', pants: '#30548a', hairColor: '#2c211f' }
          : {};
      drawSatsetPerson(api, x, y, { ...defaults, ...preset, ...opts });
    },

    cross(x, y, size, opts = {}) {
      const half = size / 2;
      const draw = opts.draw ?? 1;
      const base: DrawOpts = {
        stroke: opts.stroke ?? '#e0564c',
        width: opts.width ?? opts.lw ?? Math.max(3, size / 9),
        alpha: opts.alpha,
        wobble: opts.wobble,
        hatch: false,
        fill: 'none',
      };
      paint([[x - half, y - half], [x + half, y + half]], false, { ...base, draw: clamp(draw * 2, 0, 1) });
      paint([[x + half, y - half], [x - half, y + half]], false, { ...base, draw: clamp(draw * 2 - 1, 0, 1) });
    },

    sfx(name, time = t, gain = 1, pitch = 1) {
      if (sfxCollector) {
        sfxCollector.push({ name, time, gain, pitch });
      }
    },
  };

  type Point = [number,number];
  function extrude(x: number, y: number, points: Point[], depth: number, o: SolidOpts = {}) {
    if (points.length < 3) return;
    drawSolid(
      activeCtx,
      extrudeMesh(points, depth, o.round ?? 0.15),
      x,
      y,
      { rx: -0.3, ry: 0.6, stroke: ink, ...o, fill: o.fill ?? colors[0] },
      style.finish,
      t,
      nextSolidSeed,
      runInLayer,
    );
  }
  function catmullRom(points: Point[], closed = false): Point[] {
    if (points.length < 3) return points;
    const out: Point[] = [];
    const n = points.length;
    const atPt = (idx: number) => (closed ? points[(idx + n) % n] : points[clamp(idx, 0, n - 1)]);
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = atPt(i - 1);
      const p1 = atPt(i);
      const p2 = atPt(i + 1);
      const p3 = atPt(i + 2);
      for (let sIdx = 0; sIdx < 10; sIdx++) {
        const u = sIdx / 10;
        const u2 = u * u;
        const u3 = u2 * u;
        out.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3),
        ]);
      }
    }
    if (!closed) out.push(points[n - 1]);
    return out;
  }
  return Object.assign(api,{
    extrude,
    shapes:{
      heart:(r=100)=>Array.from({length:40},(_,i):Point=>{
        const u=i/40*Math.PI*2;
        return [(16*Math.sin(u)**3)/17*r,-(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u))/17*r+r*0.1];
      }),
      star:(n=5,r1=100,r2=45)=>Array.from({length:n*2},(_,i):Point=>{
        const a=i/(n*2)*Math.PI*2-Math.PI/2;
        const rad=i%2?r2:r1;
        return [Math.cos(a)*rad,Math.sin(a)*rad];
      }),
      arrow:(len=200,width=60):Point[]=>{
        const n=width/2, head=width*0.9, x0=-len/2, x1=len/2-head;
        return [[x0,-n/2],[x1,-n/2],[x1,-n],[len/2,0],[x1,n],[x1,n/2],[x0,n/2]];
      },
      bolt:(size=120)=>[[10,-100],[-45,10],[-5,10],[-20,100],[45,-15],[5,-15]].map(([x,y]):Point=>[x*size/100,y*size/100]),
      roundRect:(w=200,h=120,r=20)=>roundedRectPoints(-w/2,-h/2,w,h,r,clean),
      polygon:(sides=6,r=100)=>Array.from({length:sides},(_,i):Point=>{
        const a=i/sides*Math.PI*2-Math.PI/2;
        return [Math.cos(a)*r,Math.sin(a)*r];
      }),
    },
    curve: api.curve,
    check:(x:number,y:number,r:number,o:DrawOpts={})=>paint([[x-r*0.45,y],[x-r*0.12,y+r*0.32],[x+r*0.5,y-r*0.4]],false,{stroke:ink,width:Math.max(3,r/9),...o}),
    shadow:(x:number,y:number,r:number,o:DrawOpts={})=>{
      const rad = Math.abs(r);
      if (rad <= 0.5) return;
      activeCtx.save();
      activeCtx.globalAlpha *= clamp(o.alpha ?? 1, 0, 1) * (dark ? 0.35 : 0.18);
      activeCtx.fillStyle = '#000';
      activeCtx.beginPath();
      activeCtx.ellipse(x, y, rad, rad * 0.22, 0, 0, Math.PI * 2);
      activeCtx.fill();
      activeCtx.restore();
    },
    sphere(x:number,y:number,r:number,o:SolidOpts={}){
      drawSphere(activeCtx,x,y,r,{stroke:ink,...o,fill:o.fill??colors[0]},style.finish,t,nextSolidSeed,runInLayer);
    },
    cylinder(x:number,y:number,r:number,h:number,o:SolidOpts={}){
      drawSolid(activeCtx,latheMesh(r,r,h,latheSegs),x,y,{rx:-0.32,stroke:ink,...o,fill:o.fill??colors[0]},style.finish,t,nextSolidSeed,runInLayer);
    },
    cone(x:number,y:number,r:number,h:number,o:SolidOpts={}){
      drawSolid(activeCtx,latheMesh(0,r,h,latheSegs),x,y,{rx:-0.25,stroke:ink,...o,fill:o.fill??colors[0]},style.finish,t,nextSolidSeed,runInLayer);
    }
  });
}
