import type { ProjectData, SceneItem, StyleCard, TransitionName } from '@/types/gerakin';

export interface TransitionSpec {
  id: TransitionName;
  len: number;
  sfx: Array<[string, number, number]>;
}

const SPECS: TransitionSpec[] = [
  { id: 'whip-left', len: 0.24, sfx: [['whoosh', -0.2, 0.8], ['boom', 0, 0.45]] },
  { id: 'whip-right', len: 0.24, sfx: [['whoosh', -0.2, 0.8], ['boom', 0, 0.45]] },
  { id: 'whip-up', len: 0.24, sfx: [['whoosh', -0.2, 0.8], ['boom', 0, 0.45]] },
  { id: 'whip-down', len: 0.24, sfx: [['whoosh', -0.2, 0.8], ['boom', 0, 0.45]] },
  { id: 'slide', len: 0.24, sfx: [['whoosh', -0.2, 0.8], ['boom', 0, 0.45]] },
  { id: 'zoom', len: 0.24, sfx: [['whoosh', -0.2, 0.7], ['impact', 0, 0.45]] },
  { id: 'spin', len: 0.3, sfx: [['swish', -0.22, 0.7], ['boom', 0, 0.4]] },
  { id: 'iris', len: 0.36, sfx: [['swipe', -0.2, 0.6], ['pop', 0, 0.5]] },
  { id: 'wipe', len: 0.34, sfx: [['swipe', -0.2, 0.7], ['thud', 0, 0.35]] },
  { id: 'swipe', len: 0.4, sfx: [['swipe', -0.3, 0.8], ['thud', -0.05, 0.4]] },
  { id: 'glitch', len: 0.3, sfx: [['glitch', -0.22, 0.8]] },
  { id: 'flash', len: 0.3, sfx: [['shutter', -0.12, 0.7], ['impact', 0, 0.4]] },
  { id: 'blinds', len: 0.38, sfx: [['swipe', -0.3, 0.5], ['tick', -0.18, 0.5], ['tick', -0.06, 0.5]] },
  { id: 'drop', len: 0.4, sfx: [['whip', -0.34, 0.6], ['impact', -0.12, 0.55]] },
  { id: 'fade', len: 0.35, sfx: [['swish', -0.3, 0.4]] },
  { id: 'dip', len: 0.45, sfx: [['swish', -0.3, 0.35]] },
  { id: 'blur', len: 0.45, sfx: [['swish', -0.3, 0.4]] },
  { id: 'sambung', len: 0.12, sfx: [] },
  { id: 'none', len: 0, sfx: [] },
];

const DEFAULT_ENERGIK: TransitionName[] = ['whip-left', 'whip-up', 'zoom', 'swipe', 'spin', 'whip-right', 'iris', 'drop', 'whip-down', 'blinds'];
const CALM_TRANSITIONS: TransitionName[] = ['fade', 'blur', 'dip'];

const STYLE_TRANSITIONS: Record<string, TransitionName[]> = {
  futuristik: ['glitch', 'zoom', 'flash', 'whip-left', 'wipe'],
  uiweb: ['swipe', 'glitch', 'whip-left', 'zoom', 'iris'],
  retro: ['glitch', 'blinds', 'whip-left', 'zoom', 'whip-down'],
  popart: ['flash', 'spin', 'swipe', 'drop', 'zoom'],
  infopop: ['swipe', 'drop', 'iris', 'whip-left', 'blinds'],
  kolase: ['wipe', 'fade', 'iris', 'whip-left'],
  papercut: ['wipe', 'drop', 'iris', 'swipe'],
  dither: ['blinds', 'wipe', 'swipe', 'flash'],
  kuas: ['fade', 'blur', 'dip', 'wipe'],
  arsip: ['fade', 'dip', 'wipe', 'blinds'],
  sketsa: ['wipe', 'fade', 'swipe', 'iris'],
  siluet: ['fade', 'dip', 'blur', 'wipe'],
  monofilm: ['fade', 'dip', 'flash', 'blinds'],
  kolab: ['swipe', 'zoom', 'fade', 'whip-left'],
  kilat: ['whip-left', 'whip-up', 'zoom', 'swipe'],
  kapur: ['wipe', 'swipe', 'whip-left', 'blinds'],
  blueprint: ['wipe', 'blinds', 'zoom', 'whip-up'],
  oneline: ['wipe', 'fade', 'iris', 'blur'],
  tenang: ['fade', 'dip', 'blur', 'iris'],
  kinetik: ['flash', 'whip-left', 'glitch', 'zoom', 'blinds'],
  neongame: ['glitch', 'flash', 'zoom', 'whip-left', 'spin'],
  pitch: ['fade', 'wipe', 'dip', 'blinds'],
  pixelbook: ['blinds', 'swipe', 'flash', 'whip-left', 'drop'],
  reel: ['whip-left', 'swipe', 'flash', 'whip-up', 'zoom'],
  ruang: ['wipe', 'fade', 'drop', 'iris'],
  produk: ['swipe', 'fade', 'zoom', 'whip-up', 'blur'],
  heboh: ['flash', 'spin', 'whip-left', 'drop', 'zoom'],
  edukasi: ['wipe', 'drop', 'swipe', 'iris'],
  garis: ['fade', 'blur', 'dip', 'swipe'],
  cahaya: ['swipe', 'fade', 'dip'],
  aurora: ['fade', 'zoom', 'dip', 'iris'],
  rasi: ['fade', 'dip', 'blur'],
  belah: ['wipe', 'swipe', 'whip-left', 'drop'],
  tiket: ['swipe', 'drop', 'whip-up', 'wipe'],
  panduan: ['fade', 'dip', 'blur'],
  lentera: ['fade', 'dip', 'swipe'],
  hitunghari: ['sambung', 'dip', 'fade'],
  kapurmalam: ['fade', 'dip', 'swipe'],
  kotamalam: ['fade', 'dip', 'swipe'],
  garisemas: ['fade', 'dip', 'blur'],
  nurmalam: ['fade', 'dip', 'blur'],
  meteran: ['fade', 'dip', 'blur'],
  sinar: ['fade', 'dip', 'blur'],
  petang: ['fade', 'dip', 'swipe'],
  diari: ['swipe', 'fade', 'dip'],
  relief: ['swipe', 'fade', 'dip'],
  simulasi: ['fade', 'dip', 'swipe'],
  sobekan: ['fade', 'swipe', 'dip'],
  maket: ['fade', 'swipe', 'dip'],
  andai: ['fade', 'dip', 'blur'],
  coretan: ['fade', 'dip', 'swipe'],
  robekan: ['wipe', 'swipe', 'fade', 'drop'],
  pelita: ['fade', 'dip', 'blur'],
  kios: ['fade', 'dip', 'swipe'],
  situs: ['fade', 'dip', 'swipe'],
  'shared:qy0g85m': ['fade', 'dip', 'blur'],
  'auto-new': ['sambung'],
};

export function getTransitionSpec(id: TransitionName): TransitionSpec {
  return SPECS.find((s) => s.id === id) ?? SPECS[SPECS.length - 2];
}

function scenePlace(code?: string): string | undefined {
  if (!code) return undefined;
  const endMarker = code.indexOf('// ===== AKHIR DUNIA =====');
  const slice = endMarker < 0 ? code : code.slice(endMarker);
  const m = /^[ \t]*\/\/[ \t]*tempat:[ \t]*([^\n]*)$/im.exec(slice)?.[1]?.trim().toLowerCase();
  return m && m !== '-' ? m : undefined;
}

export function resolveSceneTransition(
  sceneIndex: number,
  project: Pick<ProjectData, 'transition' | 'pace' | 'scenes'>,
  style: Pick<StyleCard, 'id' | 'continuous'>,
): TransitionName {
  if (project.transition === 'none') return 'none';
  if (style.id === 'auto-new' || (style.continuous && project.transition === 'auto')) return 'sambung';
  const aPlace = scenePlace(project.scenes[sceneIndex]?.code);
  const bPlace = scenePlace(project.scenes[sceneIndex + 1]?.code);
  if (aPlace && aPlace === bPlace) return 'sambung';
  if (project.transition && project.transition !== 'auto' && SPECS.some((s) => s.id === project.transition)) {
    return project.transition === 'slide' ? 'whip-left' : project.transition;
  }
  const pool =
    project.pace === 'santai'
      ? CALM_TRANSITIONS
      : STYLE_TRANSITIONS[style.id] ?? DEFAULT_ENERGIK;
  return pool[sceneIndex % pool.length];
}

const hash01 = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const easeBounce = (e: number) => {
  const t = 7.5625;
  const n = 2.75;
  if (e < 1 / n) return t * e * e;
  if (e < 2 / n) return t * (e -= 1.5 / n) * e + 0.75;
  if (e < 2.5 / n) return t * (e -= 2.25 / n) * e + 0.9375;
  return t * (e -= 2.625 / n) * e + 0.984375;
};

let scratchCanvas: HTMLCanvasElement | null = null;
let blurCanvas: HTMLCanvasElement | null = null;
const sambungPool: HTMLCanvasElement[] = [];
let sambungDepth = 0;

function getScratch(W: number, H: number) {
  scratchCanvas ??= document.createElement('canvas');
  if (scratchCanvas.width !== W || scratchCanvas.height !== H) {
    scratchCanvas.width = W;
    scratchCanvas.height = H;
  }
  const c = scratchCanvas.getContext('2d')!;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, W, H);
  return { canvas: scratchCanvas, ctx: c };
}

function withSave(ctx: CanvasRenderingContext2D, fn: () => void) {
  ctx.save();
  try {
    fn();
  } finally {
    ctx.restore();
  }
}

function centerTransform(ctx: CanvasRenderingContext2D, W: number, H: number, scale: number, rot = 0) {
  ctx.translate(W / 2, H / 2);
  if (rot) ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.translate(-W / 2, -H / 2);
}

function speedLines(ctx: CanvasRenderingContext2D, W: number, H: number, p: number, vertical: boolean) {
  ctx.save();
  ctx.globalAlpha = Math.sin(p * Math.PI) * 0.5;
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    ctx.lineWidth = 2 + hash01(i) * 5;
    ctx.beginPath();
    const a = hash01(i + 1);
    const b = hash01(i + 2);
    const len = 140 + hash01(i + 3) * 200;
    if (vertical) {
      ctx.moveTo(a * W, b * H);
      ctx.lineTo(a * W, b * H + len);
    } else {
      ctx.moveTo(b * W, a * H);
      ctx.lineTo(b * W + len, a * H);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawBlurred(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  draw: (c: CanvasRenderingContext2D) => void,
  blurAmt: number,
  alpha: number,
  scale: number,
) {
  if (alpha <= 0.01) return;
  if (blurAmt < 0.8 || typeof document === 'undefined') {
    withSave(ctx, () => {
      ctx.globalAlpha = alpha;
      centerTransform(ctx, W, H, scale);
      draw(ctx);
    });
    return;
  }
  const { canvas, ctx: sCtx } = getScratch(W, H);
  draw(sCtx);
  const factor = 1 + blurAmt / 2.2;
  const dw = Math.max(1, Math.round(W / factor));
  const dh = Math.max(1, Math.round(H / factor));
  blurCanvas ??= document.createElement('canvas');
  if (blurCanvas.width !== dw || blurCanvas.height !== dh) {
    blurCanvas.width = dw;
    blurCanvas.height = dh;
  }
  const bCtx = blurCanvas.getContext('2d')!;
  bCtx.imageSmoothingQuality = 'high';
  bCtx.clearRect(0, 0, dw, dh);
  bCtx.drawImage(canvas, 0, 0, dw, dh);
  withSave(ctx, () => {
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    centerTransform(ctx, W, H, scale);
    ctx.drawImage(blurCanvas!, 0, 0, W, H);
  });
}

export function renderTransition(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  id: TransitionName,
  progress: number,
  drawFrom: (c: CanvasRenderingContext2D) => void,
  drawTo: (c: CanvasRenderingContext2D) => void,
  accent = '#ff6a13',
  ribbonDark = '#1c1530',
) {
  const t = clamp01(progress);
  const s = easeInOut(t);

  switch (id) {
    case 'whip-left':
    case 'whip-right':
    case 'whip-up':
    case 'whip-down':
    case 'slide': {
      const [dx, dy] =
        id === 'whip-left' || id === 'slide'
          ? [-W, 0]
          : id === 'whip-right'
            ? [W, 0]
            : id === 'whip-up'
              ? [0, -H]
              : [0, H];
      withSave(ctx, () => {
        ctx.translate(dx * s, dy * s);
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.clip();
        drawFrom(ctx);
      });
      withSave(ctx, () => {
        ctx.translate(-dx * (1 - s), -dy * (1 - s));
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.clip();
        drawTo(ctx);
      });
      speedLines(ctx, W, H, t, dy !== 0);
      return;
    }
    case 'zoom': {
      withSave(ctx, () => {
        centerTransform(ctx, W, H, 1 + s * 0.6);
        drawFrom(ctx);
      });
      withSave(ctx, () => {
        ctx.globalAlpha = s;
        centerTransform(ctx, W, H, 0.8 + s * 0.2);
        drawTo(ctx);
      });
      return;
    }
    case 'spin': {
      withSave(ctx, () => {
        ctx.globalAlpha = 1 - s * 0.5;
        centerTransform(ctx, W, H, 1 + s * 0.5, s * 0.6);
        drawFrom(ctx);
      });
      withSave(ctx, () => {
        ctx.globalAlpha = s;
        centerTransform(ctx, W, H, 0.6 + s * 0.4, -(1 - s) * 0.6);
        drawTo(ctx);
      });
      return;
    }
    case 'iris': {
      drawFrom(ctx);
      const rad = s * Math.hypot(W, H) * 0.55;
      withSave(ctx, () => {
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, Math.max(0.1, rad), 0, Math.PI * 2);
        ctx.clip();
        drawTo(ctx);
      });
      withSave(ctx, () => {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 6 + 14 * (1 - s);
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, Math.max(0.1, rad), 0, Math.PI * 2);
        ctx.stroke();
      });
      return;
    }
    case 'wipe': {
      drawFrom(ctx);
      const slant = H * 0.35;
      const edge = -slant + s * (W + slant * 2);
      withSave(ctx, () => {
        ctx.beginPath();
        ctx.moveTo(-10, -10);
        ctx.lineTo(edge + slant, -10);
        ctx.lineTo(edge, H + 10);
        ctx.lineTo(-10, H + 10);
        ctx.closePath();
        ctx.clip();
        drawTo(ctx);
      });
      withSave(ctx, () => {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(edge + slant, -10);
        ctx.lineTo(edge, H + 10);
        ctx.stroke();
      });
      return;
    }
    case 'swipe': {
      const firstHalf = t < 0.5;
      (firstHalf ? drawFrom : drawTo)(ctx);
      const k = easeInOut(clamp01(firstHalf ? t / 0.5 : (t - 0.5) / 0.5));
      const pad = W * 0.14;
      const bar = (col: string, off: number) => {
        const x0 = firstHalf ? W - (W + pad) * k + off : -pad + off;
        const x1 = firstHalf ? W + pad : W + pad - (W + pad * 2) * k + off;
        ctx.fillStyle = col;
        ctx.fillRect(x0, 0, Math.max(0, x1 - x0), H);
      };
      withSave(ctx, () => {
        bar(accent, firstHalf ? 0 : pad);
        bar(ribbonDark, firstHalf ? pad : 0);
      });
      return;
    }
    case 'glitch': {
      const { canvas, ctx: sCtx } = getScratch(W, H);
      (t < 0.5 ? drawFrom : drawTo)(sCtx);
      const amp = Math.sin(t * Math.PI);
      const step = Math.floor(t * 14);
      ctx.drawImage(canvas, 0, 0);
      for (let i = 0; i < 12; i++) {
        const sy = hash01(step * 13 + i) * H;
        const sh = 14 + hash01(step * 7 + i + 0.5) * 70;
        const dx = (hash01(step * 3 + i + 0.2) - 0.5) * 140 * amp;
        ctx.drawImage(canvas, 0, sy, W, sh, dx, sy, W, sh);
      }
      withSave(ctx, () => {
        ctx.globalAlpha = 0.35 * amp;
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i % 2 ? '#00e5ff' : '#ff2bd6';
          ctx.fillRect(0, hash01(step + i * 2.3) * H, W, 6 + hash01(step + i) * 26);
        }
      });
      return;
    }
    case 'flash': {
      withSave(ctx, () => {
        centerTransform(ctx, W, H, 1 + 0.06 * Math.sin(t * Math.PI));
        (t < 0.5 ? drawFrom : drawTo)(ctx);
      });
      withSave(ctx, () => {
        ctx.globalAlpha = Math.min(0.95, 1 - Math.abs(t - 0.5) * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
      });
      return;
    }
    case 'blinds': {
      drawFrom(ctx);
      const bandH = H / 9;
      withSave(ctx, () => {
        ctx.beginPath();
        for (let i = 0; i < 9; i++) {
          const open = easeInOut(clamp01(t * 1.5 - i * 0.055));
          ctx.rect(0, i * bandH + (bandH * (1 - open)) / 2, W, bandH * open);
        }
        ctx.clip();
        drawTo(ctx);
      });
      return;
    }
    case 'drop': {
      drawFrom(ctx);
      withSave(ctx, () => {
        ctx.globalAlpha = 0.45 * s;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, W, H);
      });
      withSave(ctx, () => {
        ctx.translate(0, -H * (1 - easeBounce(t)));
        drawTo(ctx);
      });
      return;
    }
    case 'dip': {
      const firstHalf = t < 0.5;
      (firstHalf ? drawFrom : drawTo)(ctx);
      withSave(ctx, () => {
        ctx.globalAlpha = firstHalf ? easeInOut(clamp01(t * 2)) : 1 - easeInOut(clamp01((t - 0.5) * 2));
        ctx.fillStyle = '#14101f';
        ctx.fillRect(0, 0, W, H);
      });
      return;
    }
    case 'blur': {
      drawBlurred(ctx, W, H, drawFrom, s * 12, 1, 1 + 0.06 * s);
      drawBlurred(ctx, W, H, drawTo, (1 - s) * 12, s, 1.06 - 0.06 * s);
      return;
    }
    case 'sambung': {
      drawFrom(ctx);
      if (typeof document === 'undefined') return;
      const off = (sambungPool[sambungDepth] ??= document.createElement('canvas'));
      if (off.width !== W || off.height !== H) {
        off.width = W;
        off.height = H;
      }
      const oCtx = off.getContext('2d')!;
      oCtx.setTransform(1, 0, 0, 1, 0, 0);
      oCtx.clearRect(0, 0, W, H);
      sambungDepth++;
      try {
        drawTo(oCtx);
      } finally {
        sambungDepth--;
      }
      withSave(ctx, () => {
        ctx.globalAlpha = clamp01(t);
        ctx.drawImage(off, 0, 0);
      });
      return;
    }
    case 'fade':
    default: {
      drawFrom(ctx);
      withSave(ctx, () => {
        ctx.globalAlpha = t;
        drawTo(ctx);
      });
    }
  }
}
