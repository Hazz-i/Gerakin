// Scribble finish: wobbled ink, hatched fills, and shaded solids.
// Clean / glossy / glow stay flat or softly shaded. Scene code stays the same.

export type Pt = [number, number];
type V3 = [number, number, number];

export interface PathOpts {
  fill?: string;
  stroke?: string;
  width?: number;
  alpha?: number;
  draw?: number;
  wobble?: number;
  hatch?: boolean;
  pen?: boolean | string;
}

export interface SolidOpts {
  rx?: number;
  ry?: number;
  rz?: number;
  scale?: number;
  fill?: string;
  stroke?: string;
  alpha?: number;
  draw?: number;
  edges?: 'strong' | 'soft' | 'none';
  round?: number;
  ortho?: boolean;
  ox?: number;
  oy?: number;
}

interface Mesh {
  verts: V3[];
  faces: number[][];
  normals?: V3[];
  concave?: boolean;
}

export function isHandFinish(finish: string): boolean {
  return finish === 'scribble' || finish === 'sketch';
}

export function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const namedCache = new Map<string, [number, number, number]>();

export function rgbOf(color: string): [number, number, number] {
  const raw = color.trim();
  const hex = /^#([0-9a-f]{6})$/i.exec(raw);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const short = /^#([0-9a-f]{3})$/i.exec(raw);
  if (short) {
    const s = short[1];
    return [
      parseInt(s[0] + s[0], 16),
      parseInt(s[1] + s[1], 16),
      parseInt(s[2] + s[2], 16),
    ];
  }
  const rgb = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(raw);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  const hit = namedCache.get(raw);
  if (hit) return hit;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#010101';
      ctx.fillStyle = raw;
      const computed = String(ctx.fillStyle);
      const parsed = computed === raw ? [240, 138, 62] as [number, number, number] : rgbOf(computed);
      namedCache.set(raw, parsed);
      return parsed;
    }
  }
  return [240, 138, 62];
}

export function luma(color: string): number {
  const [r, g, b] = rgbOf(color);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function tone(color: string, amount: number): string {
  const [r, g, b] = rgbOf(color);
  const target = amount >= 0 ? 255 : 0;
  const a = Math.max(0, Math.min(1, Math.abs(amount)));
  const ch = (c: number) => Math.round(c + (target - c) * a);
  return `rgb(${ch(r)},${ch(g)},${ch(b)})`;
}

export function shadeMul(color: string, factor: number): string {
  const [r, g, b] = rgbOf(color);
  if (factor >= 1) {
    const t = Math.min(1, factor - 1);
    return `rgb(${Math.round(r + (255 - r) * t)},${Math.round(g + (255 - g) * t)},${Math.round(b + (255 - b) * t)})`;
  }
  const f = Math.max(0, factor);
  // Satset Motion cool indigo shadow tint [40, 30, 70]
  return `rgb(${Math.round(40 + (r - 40) * f)},${Math.round(30 + (g - 30) * f)},${Math.round(70 + (b - 70) * f)})`;
}

let hatchPat: CanvasPattern | null = null;

function hatchJitter(seed: number): number {
  const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
}

// Same pencil grain as the scribble fill: a 96px tile of short white and ink strokes.
function hatchPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (hatchPat) return hatchPat;
  if (typeof document === 'undefined') return null;
  const tile = document.createElement('canvas');
  tile.width = 96;
  tile.height = 96;
  const g = tile.getContext('2d');
  if (!g) return null;
  let seed = 1;
  const rnd = () => hatchJitter(seed++);
  g.lineCap = 'round';
  for (let n = 0; n < 70; n++) {
    const x = rnd() * 130 - 20;
    const y = rnd() * 130 - 20;
    const len = 18 + rnd() * 40;
    const light = rnd() > 0.5;
    const alpha = light ? 0.25 + rnd() * 0.35 : 0.06 + rnd() * 0.1;
    g.strokeStyle = light ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    g.lineWidth = 1 + rnd() * 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + len * 0.8, y - len * 0.6);
    g.stroke();
  }
  hatchPat = ctx.createPattern(tile, 'repeat');
  return hatchPat;
}

function subdivide(pts: Pt[], closed: boolean, step = 14): Pt[] {
  if (pts.length < 2) return pts.slice();
  const out: Pt[] = [pts[0]];
  const segCount = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < segCount; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const parts = Math.max(1, Math.ceil(len / step));
    for (let k = 1; k <= parts; k++) {
      const u = k / parts;
      out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
    }
  }
  return out;
}

function wobble(pts: Pt[], amount: number, seed: number): Pt[] {
  if (amount <= 0.05) return pts;
  return pts.map(([x, y], i) => [
    x + (hash01(seed + i * 1.7) - 0.5) * amount,
    y + (hash01(seed + i * 2.3 + 99) - 0.5) * amount,
  ]);
}

function trim(pts: Pt[], draw: number): Pt[] {
  if (draw >= 1 || pts.length < 2) return pts;
  if (draw <= 0) return [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  let left = total * draw;
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (seg >= left) {
      const u = seg === 0 ? 0 : left / seg;
      out.push([
        pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u,
        pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u,
      ]);
      return out;
    }
    left -= seg;
    out.push(pts[i]);
  }
  return out;
}

function trace(ctx: CanvasRenderingContext2D, pts: Pt[], closed: boolean) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  if (closed) ctx.closePath();
}

export function drawStyledPath(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  closed: boolean,
  opts: PathOpts,
  finish: string,
  time: number,
  ink = '#2b2a28',
  seedOverride?: number,
  dark = false,
) {
  if (pts.length < 2) return;
  const hand = isHandFinish(finish);
  const alpha = Math.max(0, Math.min(1, opts.alpha ?? 1));
  const draw = Math.max(0, Math.min(1, opts.draw ?? 1));
  if (alpha <= 0 || draw <= 0) return;
  const wobbleAmt = opts.wobble ?? (hand ? 1 : 0);
  // Sequential per-frame seed (independent of pts[0] coords) prevents 60 FPS jitter on moving shapes!
  const seed = seedOverride ?? (Math.floor(time * 8) * 0.91 + 13.37);
  const dense = subdivide(pts, closed);
  ctx.save();
  ctx.globalAlpha *= alpha;
  const fill = opts.fill;
  const canFill = closed && fill && fill !== 'none' && fill !== 'transparent';
  if (canFill) {
    const body = wobble(dense, 2.2 * wobbleAmt, seed + 500);
    ctx.save();
    ctx.globalAlpha *= 1 - (1 - draw) ** 3;
    trace(ctx, body, true);
    if (finish === 'glossy') {
      const ys = dense.map((p) => p[1]);
      const grad = ctx.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
      grad.addColorStop(0, tone(fill, 0.28));
      grad.addColorStop(1, tone(fill, -0.12));
      ctx.fillStyle = grad;
      ctx.shadowColor = dark ? 'rgba(0,0,0,0.45)' : 'rgba(30,20,60,0.18)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 10;
    } else if (finish === 'glow') {
      ctx.fillStyle = fill;
      ctx.shadowColor = fill;
      ctx.shadowBlur = 26;
    } else {
      ctx.fillStyle = fill;
    }
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    if (opts.hatch ?? hand) {
      const pat = hatchPattern(ctx);
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fill();
      }
    }
    ctx.restore();
  }
  const stroke = opts.stroke ?? (!hand && canFill ? 'none' : ink);
  if (stroke !== 'none') {
    const width = opts.width ?? 3;
    const passes = hand
      ? [
          [width, 2.4 * wobbleAmt, 1],
          [Math.max(1, width * 0.45), 3.2 * wobbleAmt, 0.45],
        ]
      : [[width, wobbleAmt * 2.4, 1]];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke;
    if (finish === 'glow') {
      ctx.shadowColor = stroke;
      ctx.shadowBlur = 16;
    }
    for (const [w, wob, a] of passes) {
      // Wobble dense points FIRST, then close with wobbled[0] so start & end meet seamlessly!
      const wobbled = wobble(dense, wob, seed + a * 1000);
      const ring = closed ? [...wobbled, wobbled[0]] : wobbled;
      const stroked = trim(ring, draw);
      if (stroked.length < 2) continue;
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.lineWidth = w;
      trace(ctx, stroked, false);
      ctx.stroke();
      ctx.restore();
    }
  }
  if (opts.pen && draw < 1) {
    const ring = closed ? [...dense, dense[0]] : dense;
    const partial = trim(ring, draw);
    const tip = partial[partial.length - 1];
    if (tip) {
      const [px, py] = tip;
      const g = ctx.createRadialGradient(px, py, 0, px, py, 46);
      g.addColorStop(0, 'rgba(255,244,214,0.5)');
      g.addColorStop(1, 'rgba(255,244,214,0)');
      ctx.shadowBlur = 0;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = typeof opts.pen === 'string' ? opts.pen : '#fff4d6';
      ctx.shadowBlur = 14;
      ctx.fillStyle = typeof opts.pen === 'string' ? opts.pen : '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function roundedRectPoints(x: number, y: number, w: number, h: number, r: number, clean = false): Pt[] {
  const rad = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  if (rad <= 0) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const a = Math.PI / 2;
  return [
    ...ellipsePoints(x + w - rad, y + rad, rad, rad, -a, 0, clean),
    ...ellipsePoints(x + w - rad, y + h - rad, rad, rad, 0, a, clean),
    ...ellipsePoints(x + rad, y + h - rad, rad, rad, a, 2 * a, clean),
    ...ellipsePoints(x + rad, y + rad, rad, rad, 2 * a, 3 * a, clean),
  ];
}

export function ellipsePoints(cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = Math.PI * 2, clean = false): Pt[] {
  const span = Math.abs(a1 - a0);
  const n = Math.max(clean ? 36 : 12, Math.ceil((span * Math.max(rx, ry)) / (clean ? 4 : 10)));
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return pts;
}

export function framePoints(kind: string, width: number, height: number): Pt[] {
  if (kind === 'circle') {
    const rx = Math.max(width / 2 * 1.08, height * 0.75);
    const ry = Math.max(height * 0.75, rx * 0.62);
    return ellipsePoints(0, 0, rx, ry).slice(0, -1);
  }
  if (kind === 'burst') {
    const rx = width / 2 * 1.2;
    const ry = height * 0.95;
    return Array.from({ length: 36 }, (_, i) => {
      const a = (i / 36) * Math.PI * 2;
      const s = i % 2 ? 0.8 : 1;
      return [Math.cos(a) * rx * s, Math.sin(a) * ry * s] as Pt;
    });
  }
  if (kind === 'bubble') {
    const base = roundedRectPoints(-width / 2, -height / 2, width, height, height * 0.24);
    const tail: Pt[] = [[-width * 0.08, height / 2], [-width * 0.28, height / 2 + height * 0.36], [-width * 0.24, height / 2]];
    const idx = base.findIndex(([px, py]) => py >= height / 2 - 1 && px < 0);
    return idx > 0 ? [...base.slice(0, idx), ...tail, ...base.slice(idx)] : base;
  }
  const r = kind === 'pill' ? height / 2 : kind === 'ribbon' ? height * 0.08 : height * 0.24;
  return roundedRectPoints(-width / 2, -height / 2, width, height, r);
}

function norm(v: V3): V3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function dot(a: V3, b: V3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function rot(v: V3, rx: number, ry: number, rz: number): V3 {
  const cosRx = Math.cos(-rx);
  const sinRx = Math.sin(-rx);
  const cosRy = Math.cos(ry);
  const sinRy = Math.sin(ry);
  const cosRz = Math.cos(rz);
  const sinRz = Math.sin(rz);
  const x1 = v[0] * cosRy + v[2] * sinRy;
  const z1 = -v[0] * sinRy + v[2] * cosRy;
  const y1 = v[1] * cosRx - z1 * sinRx;
  const z2 = v[1] * sinRx + z1 * cosRx;
  return [x1 * cosRz - y1 * sinRz, x1 * sinRz + y1 * cosRz, z2];
}

function outward(verts: V3[], faces: number[][]): V3[] {
  return faces.map((idx) => {
    let n: V3 = [0, 0, 0];
    for (let i = 0; i < idx.length; i++) {
      const a = verts[idx[i]];
      const b = verts[idx[(i + 1) % idx.length]];
      n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])];
    }
    n = norm(n);
    const c = idx.reduce((acc, i) => [acc[0] + verts[i][0], acc[1] + verts[i][1], acc[2] + verts[i][2]] as V3, [0, 0, 0] as V3);
    return dot(n, c) < 0 ? ([-n[0], -n[1], -n[2]] as V3) : n;
  });
}

const LIGHT = norm([-0.45, -0.65, -0.82]);

function chainEdges(edges: Array<[number, number]>): Array<{ pts: number[]; closed: boolean }> {
  const adj = new Map<number, number[]>();
  edges.forEach(([a, b], idx) => {
    adj.set(a, [...(adj.get(a) ?? []), idx]);
    adj.set(b, [...(adj.get(b) ?? []), idx]);
  });
  const used = new Set<number>();
  const nextEdge = (v: number) => (adj.get(v) ?? []).find((idx) => !used.has(idx));
  const chains: Array<{ pts: number[]; closed: boolean }> = [];
  for (let i = 0; i < edges.length; i++) {
    if (used.has(i)) continue;
    used.add(i);
    const pts = [edges[i][0], edges[i][1]];
    for (let e = nextEdge(pts[pts.length - 1]); e !== undefined; e = nextEdge(pts[pts.length - 1])) {
      used.add(e);
      pts.push(edges[e][0] === pts[pts.length - 1] ? edges[e][1] : edges[e][0]);
    }
    for (let e = nextEdge(pts[0]); e !== undefined; e = nextEdge(pts[0])) {
      used.add(e);
      pts.unshift(edges[e][0] === pts[0] ? edges[e][1] : edges[e][0]);
    }
    const closed = pts.length > 3 && pts[0] === pts[pts.length - 1];
    chains.push({ pts: closed ? pts.slice(0, -1) : pts, closed });
  }
  return chains;
}

function hatchBox(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  spacing: number,
  alpha: number,
  seed: number,
  phase: number,
  ink: string,
) {
  const angle = -Math.PI / 3;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const diag = Math.hypot(x1 - x0, y1 - y0);
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const step = Math.max(7, spacing);
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = 2;
  ctx.globalAlpha *= alpha;
  for (let d = -diag / 2 + phase, r = 0; d < diag / 2; d += step, r++) {
    const rnd = (k: number) => hash01(seed + r * 7 + k);
    const offset = d + (rnd(1) - 0.5) * step * 0.35;
    const sx = mx - dy * offset;
    const sy = my + dx * offset;
    ctx.setLineDash([18 + rnd(2) * 34, 5 + rnd(3) * 10]);
    ctx.lineDashOffset = rnd(4) * 50;
    ctx.beginPath();
    ctx.moveTo(sx - dx * diag, sy - dy * diag);
    ctx.lineTo(sx + dx * diag, sy + dy * diag);
    ctx.stroke();
  }
  ctx.restore();
}

function hatchFaces(
  ctx: CanvasRenderingContext2D,
  polys: Pt[][],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  spacing: number,
  alpha: number,
  seed: number,
  phase: number,
  ink: string,
) {
  if (!polys.length) return;
  ctx.save();
  ctx.beginPath();
  for (const poly of polys) {
    poly.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
  }
  ctx.clip('evenodd');
  hatchBox(ctx, x0, y0, x1, y1, spacing, alpha, seed, phase, ink);
  ctx.restore();
}

export function drawSolid(
  ctx: CanvasRenderingContext2D,
  mesh: Mesh,
  x: number,
  y: number,
  opts: SolidOpts,
  finish: string,
  time: number,
  seedFn?: () => number,
  layerFn?: (alpha: number, fn: (c: CanvasRenderingContext2D) => void) => void,
) {
  const alpha = Math.max(0, Math.min(1, opts.alpha ?? 1));
  const grow = Math.max(0, opts.draw ?? 1) * (opts.scale ?? 1);
  if (alpha <= 0 || grow <= 0.001 || mesh.verts.length < 3) return;
  const run = (targetCtx: CanvasRenderingContext2D) => {
    const hand = isHandFinish(finish);
    const fill = opts.fill || '#f08a3e';
    const rx = opts.rx ?? 0;
    const ry = opts.ry ?? 0;
    const rz = opts.rz ?? 0;
    const scaled = mesh.verts.map((v) => [v[0] * grow, v[1] * grow, v[2] * grow] as V3);
    const baseNormals = mesh.normals ?? outward(scaled, mesh.faces);
    const normals = baseNormals.map((n) => rot(n, rx, ry, rz));
    const view = scaled.map((v) => rot(v, rx, ry, rz));
    const proj = view.map((v) => {
      const f = opts.ortho ? 1 : 900 / Math.max(80, 900 + v[2]);
      return [x + v[0] * f, y + v[1] * f] as Pt;
    });
    const faces = mesh.faces.map((idx, i) => {
      const depth = idx.reduce((sum, vi) => sum + view[vi][2], 0) / idx.length;
      const light = Math.max(0, dot(normals[i], LIGHT));
      const isCap = Boolean(mesh.concave && i < 2);
      return { idx, depth, light, front: normals[i][2] < 0.02, n: normals[i], isCap, fi: i };
    });
    const visible = faces.filter((f) => f.front).sort((a, b) => {
      if (mesh.concave && a.isCap !== b.isCap) return a.isCap ? 1 : -1;
      return b.depth - a.depth;
    });
    if (!visible.length) return;
    const edges = opts.edges ?? (hand ? 'strong' : finish === 'glow' ? 'soft' : 'none');
    const ink = opts.stroke || '#2b2a28';
    const solidSeed = seedFn ? seedFn() : Math.floor(time * 8) * 0.37 + 7.1;

    targetCtx.save();
    for (const face of visible) {
      const poly = face.idx.map((i) => proj[i]);
      const bright = hand
        ? 0.55 + face.light * 0.58
        : (finish === 'glow' ? 0.35 : 0.62) + face.light * (finish === 'glossy' ? 0.55 : 0.45);
      targetCtx.beginPath();
      poly.forEach(([px, py], i) => (i === 0 ? targetCtx.moveTo(px, py) : targetCtx.lineTo(px, py)));
      targetCtx.closePath();
      const baseColor = shadeMul(fill, bright);
      if (finish === 'glossy') {
        const xs = poly.map((p) => p[0]);
        const ys = poly.map((p) => p[1]);
        const grad = targetCtx.createLinearGradient(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
        grad.addColorStop(0, shadeMul(fill, bright + 0.22));
        grad.addColorStop(1, shadeMul(fill, Math.max(0.1, bright - 0.12)));
        targetCtx.fillStyle = grad;
      } else {
        targetCtx.fillStyle = baseColor;
      }
      if (finish === 'glow') {
        targetCtx.shadowColor = fill;
        targetCtx.shadowBlur = 14;
      }
      targetCtx.fill();
      targetCtx.shadowBlur = 0;
      targetCtx.strokeStyle = baseColor;
      targetCtx.lineWidth = hand ? 1.2 : 1;
      targetCtx.lineJoin = 'round';
      targetCtx.stroke();
      if (finish === 'glossy' && face.light > 0.75 && face.isCap) {
        const c = poly.reduce((acc, p) => [acc[0] + p[0] / poly.length, acc[1] + p[1] / poly.length] as Pt, [0, 0] as Pt);
        const rad = Math.max(8, Math.hypot(poly[0][0] - c[0], poly[0][1] - c[1]) * 0.7);
        const rg = targetCtx.createRadialGradient(c[0] - rad * 0.3, c[1] - rad * 0.3, 0, c[0] - rad * 0.3, c[1] - rad * 0.3, rad);
        rg.addColorStop(0, 'rgba(255,255,255,0.45)');
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        targetCtx.save();
        targetCtx.clip();
        targetCtx.fillStyle = rg;
        targetCtx.fillRect(c[0] - rad * 1.4, c[1] - rad * 1.4, rad * 2.8, rad * 2.8);
        targetCtx.restore();
      }
    }
    if (hand) {
      const span = proj.reduce(
        (b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])] as [number, number, number, number],
        [Infinity, Infinity, -Infinity, -Infinity] as [number, number, number, number],
      );
      const spacing = Math.max(9, Math.min(15, (span[2] - span[0]) / 14));
      const dark = (limit: number) =>
        visible.filter((f) => 1 - f.light * 1.35 > limit).map((f) => f.idx.map((i) => proj[i]));
      hatchFaces(targetCtx, dark(0.32), span[0], span[1], span[2], span[3], spacing, 0.32, solidSeed, 0, ink);
      hatchFaces(targetCtx, dark(0.62), span[0], span[1], span[2], span[3], spacing, 0.3, solidSeed, spacing * 0.5, ink);
      const brightest = visible.reduce((best, f) => (!best || f.light > best.light ? f : best), visible[0]);
      if (brightest && brightest.light > 0.8) {
        const poly = brightest.idx.map((i) => proj[i]);
        const c = poly.reduce((acc, p) => [acc[0] + p[0] / poly.length, acc[1] + p[1] / poly.length] as Pt, [0, 0] as Pt);
        const r = Math.min(26, Math.max(8, (span[2] - span[0]) * 0.08));
        drawStyledPath(
          targetCtx,
          [[c[0] - r * 0.6, c[1] + r * 0.1], [c[0] - r * 0.1, c[1] - r * 0.35], [c[0] + r * 0.6, c[1] - r * 0.5]],
          false,
          { fill: 'none', stroke: '#ffffff', width: 3.5, alpha: 0.8, wobble: 0.3, hatch: false },
          finish,
          time,
          ink,
          seedFn?.(),
        );
      }
    }
    if (edges !== 'none') {
      const seen = new Map<string, { a: number; b: number; fronts: V3[] }>();
      for (const face of faces) {
        if (!face.front) continue;
        for (let i = 0; i < face.idx.length; i++) {
          const a = face.idx[i];
          const b = face.idx[(i + 1) % face.idx.length];
          const key = a < b ? `${a},${b}` : `${b},${a}`;
          const row = seen.get(key);
          if (row) row.fronts.push(face.n);
          else seen.set(key, { a, b, fronts: [face.n] });
        }
      }
      const hidden = new Set(faces.filter((f) => !f.front).flatMap((f) => {
        const keys: string[] = [];
        for (let i = 0; i < f.idx.length; i++) {
          const a = f.idx[i];
          const b = f.idx[(i + 1) % f.idx.length];
          keys.push(a < b ? `${a},${b}` : `${b},${a}`);
        }
        return keys;
      }));
      const strong = edges === 'strong';
      const creases: Array<[number, number]> = [];
      const rims: Array<[number, number]> = [];
      for (const [key, edge] of seen) {
        const crease = edge.fronts.length === 2 && dot(edge.fronts[0], edge.fronts[1]) < Math.cos((50 * Math.PI) / 180);
        const rim = hidden.has(key);
        if (rim) rims.push([edge.a, edge.b]);
        else if (crease) creases.push([edge.a, edge.b]);
      }
      const strokeChains = (edgeList: Array<[number, number]>, width: number, edgeAlpha: number, wob: number) => {
        for (const ch of chainEdges(edgeList)) {
          const pts = ch.pts.map((idx) => proj[idx]);
          if (hand) {
            drawStyledPath(
              targetCtx,
              pts,
              ch.closed,
              { fill: 'none', stroke: ink, width, alpha: edgeAlpha, wobble: wob, hatch: false },
              finish,
              time,
              ink,
              seedFn?.(),
            );
          } else {
            targetCtx.save();
            targetCtx.strokeStyle = opts.stroke ?? (finish === 'glow' ? shadeMul(fill, 1.45) : ink);
            targetCtx.lineWidth = width;
            targetCtx.lineJoin = 'round';
            targetCtx.lineCap = 'round';
            targetCtx.globalAlpha *= edgeAlpha;
            if (finish === 'glow') {
              targetCtx.shadowColor = fill;
              targetCtx.shadowBlur = 14;
            }
            trace(targetCtx, pts, ch.closed);
            targetCtx.stroke();
            targetCtx.restore();
          }
        }
      };
      if (hand) {
        strokeChains(creases, strong ? 2.6 : 1.6, strong ? 0.95 : 0.45, 0.7);
        strokeChains(rims, strong ? 3.4 : 2.2, strong ? 1 : 0.6, 0.8);
      } else {
        strokeChains(rims, strong ? 2.5 : 1.6, finish === 'glow' ? 0.9 : strong ? 1 : 0.5, 0);
        strokeChains(creases, strong ? 2 : 1.2, finish === 'glow' ? 0.8 : strong ? 0.85 : 0.4, 0);
      }
    }
    targetCtx.restore();
  };

  if (ctx.globalAlpha * alpha < 0.995 && layerFn) {
    layerFn(ctx.globalAlpha * alpha, run);
  } else {
    ctx.save();
    ctx.globalAlpha *= alpha;
    run(ctx);
    ctx.restore();
  }
}

export function boxMesh(w: number, h: number, d: number, round = 0): Mesh {
  if (round > 0 && w > 0 && h > 0) {
    const radius = Math.min(w, h) * Math.min(1, round) * 0.42;
    return extrudeMesh(roundedRectPoints(-w / 2, -h / 2, w, h, radius), d);
  }
  const x = w / 2;
  const y = h / 2;
  const z = d / 2;
  return {
    verts: [
      [-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z],
      [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z],
    ],
    faces: [
      [0, 1, 2, 3],
      [5, 4, 7, 6],
      [4, 0, 3, 7],
      [1, 5, 6, 2],
      [4, 5, 1, 0],
      [3, 2, 6, 7],
    ],
  };
}

export function latheMesh(rTop: number, rBottom: number, h: number, segs = 24): Mesh {
  const verts: V3[] = [];
  const ring = (r: number, y: number) => {
    const start = verts.length;
    if (r <= 0.01) {
      verts.push([0, y, 0]);
      return { start, count: 1 };
    }
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      verts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
    }
    return { start, count: segs };
  };
  const top = ring(rTop, -h / 2);
  const bot = ring(rBottom, h / 2);
  const faces: number[][] = [];
  for (let i = 0; i < segs; i++) {
    const t0 = top.count === 1 ? top.start : top.start + i;
    const t1 = top.count === 1 ? top.start : top.start + ((i + 1) % segs);
    const b0 = bot.count === 1 ? bot.start : bot.start + i;
    const b1 = bot.count === 1 ? bot.start : bot.start + ((i + 1) % segs);
    if (top.count === 1) faces.push([t0, b1, b0]);
    else if (bot.count === 1) faces.push([t0, t1, b0]);
    else faces.push([t0, t1, b1, b0]);
  }
  if (top.count > 2) faces.push(Array.from({ length: top.count }, (_, i) => top.start + i));
  if (bot.count > 2) faces.push(Array.from({ length: bot.count }, (_, i) => bot.start + bot.count - 1 - i));
  return { verts, faces };
}

export function extrudeMesh(pts: Pt[], depth: number, round = 0): Mesh {
  // Round polygon corners before extrusion so caps and side walls share vertices.
  if (round > 0 && pts.length >= 3) {
    const corners = pts;
    pts = corners.flatMap(([x, y], i): Pt[] => {
      const a = corners[(i + corners.length - 1) % corners.length];
      const b = corners[(i + 1) % corners.length];
      const la = Math.hypot(a[0] - x, a[1] - y);
      const lb = Math.hypot(b[0] - x, b[1] - y);
      const cut = Math.min(la, lb) * Math.min(1, round) * 0.42;
      if (cut < 1) return [[x, y]];
      return [0, 0.33, 0.67, 1].map((t): Pt => {
        const u = (1 - t) ** 2 * cut / la, v = t ** 2 * cut / lb;
        return [x + (a[0] - x) * u + (b[0] - x) * v, y + (a[1] - y) * u + (b[1] - y) * v];
      });
    });
  }
  const n = pts.length;
  let area2 = 0;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % n];
    area2 += x0 * y1 - x1 * y0;
  }
  const ccw = area2 >= 0;
  const verts: V3[] = [
    ...pts.map(([x, y]) => [x, y, -depth / 2] as V3),
    ...pts.map(([x, y]) => [x, y, depth / 2] as V3),
  ];
  const faces: number[][] = [
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => n + (n - 1 - i)),
  ];
  const normals: V3[] = [
    [0, 0, -1],
    [0, 0, 1],
  ];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    faces.push([i, j, n + j, n + i]);
    const dx = pts[j][0] - pts[i][0];
    const dy = pts[j][1] - pts[i][1];
    normals.push(norm(ccw ? [dy, -dx, 0] : [-dy, dx, 0]));
  }
  return { verts, faces, normals, concave: true };
}

export function drawSphere(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  opts: SolidOpts,
  finish: string,
  time: number,
  seedFn?: () => number,
  layerFn?: (alpha: number, fn: (c: CanvasRenderingContext2D) => void) => void,
) {
  const alpha = Math.max(0, Math.min(1, opts.alpha ?? 1));
  const r = radius * Math.max(0, opts.draw ?? 1) * (opts.scale ?? 1);
  if (alpha <= 0 || r <= 0.5) return;
  const run = (targetCtx: CanvasRenderingContext2D) => {
    const hand = isHandFinish(finish);
    const fill = opts.fill || '#f08a3e';
    const ink = opts.stroke || '#2b2a28';
    targetCtx.save();
    if (finish === 'glow') {
      targetCtx.shadowColor = fill;
      targetCtx.shadowBlur = r * 0.6;
    }
    const grad = targetCtx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r);
    grad.addColorStop(0, shadeMul(fill, finish === 'glossy' ? 1.55 : 1.25));
    grad.addColorStop(finish === 'glossy' ? 0.35 : 0.5, shadeMul(fill, 1));
    grad.addColorStop(1, shadeMul(fill, finish === 'glow' ? 0.45 : hand ? 0.62 : 0.7));
    targetCtx.fillStyle = grad;
    targetCtx.beginPath();
    targetCtx.arc(x, y, r, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.shadowBlur = 0;
    if (hand) {
      targetCtx.save();
      targetCtx.beginPath();
      targetCtx.arc(x, y, r, 0, Math.PI * 2);
      targetCtx.clip();
      targetCtx.beginPath();
      targetCtx.rect(x - r * 2, y - r * 2, r * 4, r * 4);
      targetCtx.arc(x - r * 0.32, y - r * 0.36, r * 1.02, 0, Math.PI * 2);
      targetCtx.clip('evenodd');
      hatchBox(targetCtx, x - r, y - r, x + r, y + r, Math.max(9, Math.min(15, r / 7)), 0.38, seedFn ? seedFn() : Math.floor(time * 8) * 0.37 + 7.1, 0, ink);
      targetCtx.restore();
      drawStyledPath(
        targetCtx,
        [[x - r * 0.55, y - r * 0.18], [x - r * 0.42, y - r * 0.45], [x - r * 0.15, y - r * 0.6]],
        false,
        { fill: 'none', stroke: '#ffffff', width: Math.max(3, r * 0.06), alpha: 0.85, wobble: 0.3, hatch: false },
        finish,
        time,
        ink,
        seedFn?.(),
      );
      if (opts.edges !== 'none') {
        const segs = Math.max(24, Math.round(r / 4));
        const pts: Pt[] = Array.from({ length: segs }, (_, i) => [
          x + Math.cos((i / segs) * Math.PI * 2) * r,
          y + Math.sin((i / segs) * Math.PI * 2) * r,
        ]);
        drawStyledPath(targetCtx, pts, true, {
          fill: 'none',
          stroke: ink,
          width: opts.edges === 'soft' ? 2.2 : 3.4,
          alpha: opts.edges === 'soft' ? 0.6 : 1,
          wobble: 0.8,
          hatch: false,
        }, finish, time, ink, seedFn?.());
      }
    } else {
      if (finish === 'glossy') {
        targetCtx.strokeStyle = 'rgba(255,255,255,0.25)';
        targetCtx.lineWidth = r * 0.06;
        targetCtx.beginPath();
        targetCtx.arc(x, y, r * 0.94, Math.PI * 0.15, Math.PI * 0.75);
        targetCtx.stroke();
      }
      if (opts.edges && opts.edges !== 'none') {
        targetCtx.strokeStyle = ink;
        targetCtx.lineWidth = opts.edges === 'strong' ? 2.5 : 1.4;
        targetCtx.beginPath();
        targetCtx.arc(x, y, r, 0, Math.PI * 2);
        targetCtx.stroke();
      }
    }
    targetCtx.restore();
  };

  if (ctx.globalAlpha * alpha < 0.995 && layerFn) {
    layerFn(ctx.globalAlpha * alpha, run);
  } else {
    ctx.save();
    ctx.globalAlpha *= alpha;
    run(ctx);
    ctx.restore();
  }
}
