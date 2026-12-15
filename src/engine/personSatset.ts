import type { DrawOpts, PersonOpts, Point, SceneApiContext } from './sApi';

type RigState = {
  arm: [number, number];
  elbow: [number, number];
  hip: [number, number];
  knee: [number, number];
  fold: number;
  drop: number;
  lift: number;
  nod: number;
  lean: number;
  shift: number;
  spread: number;
  cross: number;
  front: number;
  sink: number;
  aim: [number, number];
  aimNew: [number, number];
  ahead: [number, number];
  turn: number;
  rear: number;
  wide: number;
};

type HandAnchor = { at: Point; along: number };

const UPPER_ARM = 52;
const FOREARM = 50;
const THIGH = 58;
const THIGH_SAT = 18;
const SHIN = 56;
const HIP_Y = -122;
const SHOULDER_Y = -214;
const SHOULDER_X = 40;
const SIT_DROP = 40;
const PE_THINK: Point = [10, -238];

const TURN_POSES = new Set([
  'walk', 'run', 'walksad', 'strut', 'tiptoe', 'climb', 'push', 'pull', 'carry',
  'hammer', 'dig', 'sweep', 'throw', 'kick', 'punch', 'catch', 'read', 'write',
  'drink', 'handshake', 'give', 'receive', 'point', 'stop', 'present', 'look',
  'whisper', 'listen', 'beckon', 'camera', 'stir', 'paint', 'water', 'fish',
  'shop', 'inspect', 'board', 'knock', 'pickup', 'squat', 'march', 'highfive',
  'lean', 'ruku', 'sujud', 'tahiyat', 'skyward', 'bow', 'tired', 'kneel',
  'crouch', 'sittype', 'ride', 'sitthink', 'sleep', 'sitsad', 'lie', 'liethink',
  'sad', 'phone', 'reach', 'nod', 'sigh', 'salute', 'facepalm', 'wipe', 'yawn',
  'hush', 'thumbs', 'idea',
]);

const WIDE_POSES = new Set([
  'shrug', 'open', 'cheer', 'flex', 'proud', 'hips', 'jumpingjack', 'invite', 'stretch',
]);

const LEGACY_POSES = new Set([
  'stand', 'wave', 'walk', 'cheer', 'think', 'sad', 'point', 'pray', 'sit', 'run',
  'jump', 'shrug', 'hips', 'headache', 'cover', 'clap', 'hold', 'phone', 'scared',
  'dance', 'bow', 'open', 'fist', 'reach', 'shout',
]);

const LYING_POSES = new Set(['lie', 'liethink']);
const PRAYER_POSES = new Set(['takbir', 'ruku', 'sujud', 'tahiyat']);
const BAREFOOT_POSES = new Set([...PRAYER_POSES, 'meditate']);

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const mix = (a: number, b: number, x: number) => a + (b - a) * x;
const mixPt = (a: [number, number], b: [number, number], x: number): [number, number] => [
  mix(a[0], b[0], x),
  mix(a[1], b[1], x),
];
const lerpAngle = (a: number, b: number, x: number) =>
  a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * x;
const mixAnglePair = (a: [number, number], b: [number, number], x: number): [number, number] => [
  lerpAngle(a[0], b[0], x),
  lerpAngle(a[1], b[1], x),
];
const smootherstep = (e: number) =>
  e <= 0 ? 0 : e >= 1 ? 1 : e * e * e * (e * (e * 6 - 15) + 10);

function solveArmIK(
  side: -1 | 1,
  tx: number,
  ty: number,
  mode: 'low' | 'fwd' | 'out' = 'low',
): [number, number] {
  const sx = side * SHOULDER_X;
  const sy = SHOULDER_Y;
  let dx = tx - sx;
  let dy = ty - sy;
  let d = Math.hypot(dx, dy);
  if (d > 101) {
    dx *= 101 / d;
    dy *= 101 / d;
    d = 101;
  }
  const safeD = Math.max(0.001, d);
  const l = (UPPER_ARM ** 2 - FOREARM ** 2 + safeD * safeD) / (2 * safeD);
  const h = Math.sqrt(Math.max(0, UPPER_ARM ** 2 - l * l));
  const ux = dx / safeD;
  const uy = dy / safeD;
  const p1: Point = [sx + ux * l - uy * h, sy + uy * l + ux * h];
  const p2: Point = [sx + ux * l + uy * h, sy + uy * l - ux * h];
  const elbow =
    mode === 'fwd'
      ? p1
      : mode === 'low'
        ? p1[1] > p2[1]
          ? p1
          : p2
        : p1[0] * side > p2[0] * side
          ? p1
          : p2;
  const ang = (vx: number, vy: number) => Math.atan2(side * vx, vy);
  const upper = ang(elbow[0] - sx, elbow[1] - sy);
  let fore = ang(sx + dx - elbow[0], sy + dy - elbow[1]) - upper;
  while (fore > Math.PI) fore -= Math.PI * 2;
  while (fore < -Math.PI) fore += Math.PI * 2;
  return [upper, fore];
}

const P_THINK = solveArmIK(1, PE_THINK[0], PE_THINK[1]);
const P_PRAY_L = solveArmIK(-1, -6, -184);
const P_PRAY_R = solveArmIK(1, 6, -184);
const P_SIT_L = solveArmIK(-1, -38, -110, 'out');
const P_SIT_R = solveArmIK(1, 38, -110, 'out');
const P_HIPS: [[number, number], [number, number]] = [
  solveArmIK(-1, -47, -130, 'out'),
  solveArmIK(1, 47, -130, 'out'),
];
const P_HEADACHE: [[number, number], [number, number]] = [
  solveArmIK(-1, -33, -270, 'out'),
  solveArmIK(1, 37, -270, 'out'),
];
const P_COVER: [[number, number], [number, number]] = [
  solveArmIK(-1, -13, -252, 'out'),
  solveArmIK(1, 19, -252, 'out'),
];
const P_SHOUT: [[number, number], [number, number]] = [
  solveArmIK(-1, -11, -244, 'out'),
  solveArmIK(1, 19, -244, 'out'),
];
const P_SCARED: [[number, number], [number, number]] = [
  solveArmIK(-1, -26, -262, 'out'),
  solveArmIK(1, 32, -276, 'out'),
];
const P_HOLD: [[number, number], [number, number]] = [
  solveArmIK(-1, -18, -168),
  solveArmIK(1, 26, -168),
];
const P_CLAP_0: [[number, number], [number, number]] = [
  solveArmIK(-1, -2, -180),
  solveArmIK(1, 8, -180),
];
const P_CLAP_1: [[number, number], [number, number]] = [
  solveArmIK(-1, -30, -186),
  solveArmIK(1, 38, -186),
];
const P_PHONE = solveArmIK(1, 16, -200);
const P_FIST_L = solveArmIK(-1, -44, -150, 'out');

const pairArms = (p: [[number, number], [number, number]]) => ({
  arm: [p[0][0], p[1][0]] as [number, number],
  elbow: [p[0][1], p[1][1]] as [number, number],
  aim: [1, 1] as [number, number],
});

function evalKeys(u: number, pts: Array<[number, number]>): number {
  if (u <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t1, v1] = pts[i];
    const [t0, v0] = pts[i - 1];
    if (u <= t1) {
      const f = t1 > t0 ? (u - t0) / (t1 - t0) : 1;
      return v0 + (v1 - v0) * f;
    }
  }
  return pts[pts.length - 1][1];
}

function shadeColor(hexOrRgb: string, t: number): string {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hexOrRgb ?? '').trim());
  if (!m) return hexOrRgb;
  const raw = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  const n = parseInt(raw, 16);
  const comp = (v: number) => Math.round(t >= 0 ? v * (1 - t) : v + (255 - v) * -t);
  return `rgb(${comp(n >> 16)}, ${comp((n >> 8) & 255)}, ${comp(n & 255)})`;
}

function makeShadeStrip(pts: Point[], offset: number): Point[] {
  const rightPts = pts.filter(([px]) => px > 0).sort((a, b) => a[1] - b[1]);
  return [...rightPts, ...rightPts.slice().reverse().map(([px, py]): Point => [px - offset, py])];
}

function taperedLimb(
  p0: Point,
  p1: Point,
  p2: Point,
  w0: number,
  w1: number,
  w2: number,
): { body: Point[]; shade: Point[] } {
  const ctrl: Point = [2 * p1[0] - (p0[0] + p2[0]) / 2, 2 * p1[1] - (p0[1] + p2[1]) / 2];
  const leftSide: Point[] = [];
  const rightSide: Point[] = [];
  const midShade: Point[] = [];
  let tanStart: Point = [0, 1];
  let tanEnd: Point = [0, 1];

  for (let idx = 0; idx <= 24; idx++) {
    const f = idx / 24;
    const inv = 1 - f;
    const pt: Point = [
      inv * inv * p0[0] + 2 * inv * f * ctrl[0] + f * f * p2[0],
      inv * inv * p0[1] + 2 * inv * f * ctrl[1] + f * f * p2[1],
    ];
    let tx = 2 * inv * (ctrl[0] - p0[0]) + 2 * f * (p2[0] - ctrl[0]);
    let ty = 2 * inv * (ctrl[1] - p0[1]) + 2 * f * (p2[1] - ctrl[1]);
    const mag = Math.hypot(tx, ty) || 1;
    tx /= mag;
    ty /= mag;
    if (idx === 0) tanStart = [tx, ty];
    if (idx === 24) tanEnd = [tx, ty];
    const halfW = (f < 0.5 ? w0 + (w1 - w0) * (f / 0.5) : w1 + (w2 - w1) * ((f - 0.5) / 0.5)) / 2;
    let nx = -ty;
    let ny = tx;
    if (nx + ny * 0.4 < 0) {
      nx = -nx;
      ny = -ny;
    }
    rightSide.push([pt[0] + nx * halfW, pt[1] + ny * halfW]);
    leftSide.push([pt[0] - nx * halfW, pt[1] - ny * halfW]);
    midShade.push([pt[0] + nx * halfW * 0.2, pt[1] + ny * halfW * 0.2]);
  }

  const capArc = (center: Point, dir: Point, rad: number, ref: Point): Point[] => {
    const out: Point[] = [];
    const baseAng = Math.atan2(ref[1] - center[1], ref[0] - center[0]);
    const sign = Math.sign(Math.cos(baseAng + Math.PI / 2) * dir[0] + Math.sin(baseAng + Math.PI / 2) * dir[1] || 1);
    for (let k = 1; k < 14; k++) {
      const a = baseAng + (Math.PI * k * sign) / 14;
      out.push([center[0] + Math.cos(a) * rad, center[1] + Math.sin(a) * rad]);
    }
    return out;
  };

  const endCap = capArc(p2, tanEnd, w2 / 2, rightSide[24]);
  const startCap = capArc(p0, [-tanStart[0], -tanStart[1]], w0 / 2, leftSide[0]);
  return {
    body: [...rightSide, ...endCap, ...leftSide.slice().reverse(), ...startCap],
    shade: [...midShade, ...rightSide.slice().reverse()],
  };
}

function collinearDot(a: Point, b: Point, c: Point): number {
  const x1 = b[0] - a[0];
  const y1 = b[1] - a[1];
  const x2 = c[0] - b[0];
  const y2 = c[1] - b[1];
  return (x1 * x2 + y1 * y2) / (Math.hypot(x1, y1) * Math.hypot(x2, y2) || 1);
}

function bendElbow(shoulder: Point, wrist: Point, currElbow: Point, blendAmt: number): Point {
  const dx = wrist[0] - shoulder[0];
  const dy = wrist[1] - shoulder[1];
  const dist = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / dist;
  const uy = dy / dist;
  const proj = Math.min(dist / 2, UPPER_ARM);
  const perp = Math.sqrt(Math.max(0, 2704 - proj * proj));
  const target: Point = [shoulder[0] + ux * proj - uy * perp, shoulder[1] + uy * proj + ux * perp];
  return [mix(currElbow[0], target[0], blendAmt), mix(currElbow[1], target[1], blendAmt)];
}

function extraPoseRig(pose: string, t: number, n: number, strideDist: number | undefined, base: RigState): RigState {
  const breath = Math.sin(t * 1.9);
  const twoArm = (lx: number, ly: number, rx: number, ry: number, lm: 'low' | 'fwd' | 'out' = 'low', rm: 'low' | 'fwd' | 'out' = 'low') => {
    const l = solveArmIK(-1, lx, ly, lm);
    const r = solveArmIK(1, rx, ry, rm);
    return { arm: [l[0], r[0]] as [number, number], elbow: [l[1], r[1]] as [number, number], aim: [1, 1] as [number, number] };
  };
  const oneArm = (rx: number, ry: number, rm: 'low' | 'fwd' | 'out' = 'low') => {
    const r = solveArmIK(1, rx, ry, rm);
    return { arm: [base.arm[0], r[0]] as [number, number], elbow: [base.elbow[0], r[1]] as [number, number], aim: [0, 1] as [number, number] };
  };
  const crouchLegs = (sinkPx: number) => {
    const th = 2 * Math.acos(clamp((114 - sinkPx) / 114, 0, 1));
    return { sink: sinkPx, hip: [th / 2, th / 2] as [number, number], knee: [-th, -th] as [number, number] };
  };
  const walkCycle = (freq: number, hipAmp: number, kneeAmp: number, strideScale: number) => {
    const ph = strideDist === undefined ? t * freq : strideDist / strideScale;
    const s = Math.sin(ph);
    const knee = (ang: number) => -0.08 - kneeAmp * Math.max(0, -Math.cos(ang));
    return { p: ph, s, hip: [-s * hipAmp, s * hipAmp] as [number, number], knee: [knee(ph), knee(ph + Math.PI)] as [number, number], spread: 9 };
  };
  const sitBase = { fold: 1, spread: 27 };
  const legsOf = (w: { hip: [number, number]; knee: [number, number]; spread: number }) => ({
    hip: w.hip,
    knee: w.knee,
    spread: w.spread,
  });

  switch (pose) {
    case 'walksad': {
      const w = walkCycle(4.2, 0.2, 0.4, 14.4);
      return { ...base, ...legsOf(w), arm: [0.05 - w.s * 0.14, 0.05 - w.s * 0.14], elbow: [-0.05, 0.05], drop: 7, lean: 0.15, nod: 0.34, shift: w.s };
    }
    case 'strut': {
      const w = walkCycle(6.8, 0.42, 0.7, 29.6);
      return { ...base, ...legsOf(w), arm: [0.1 - w.s * 0.6, 0.1 - w.s * 0.6], elbow: [-0.35, 0.35], lift: (1 - Math.cos(w.p * 2)) * 3.5, nod: -0.13, lean: -0.04, shift: w.s * 4 };
    }
    case 'tiptoe': {
      const w = walkCycle(4, 0.22, 0.75, 14);
      return { ...base, ...legsOf(w), ...twoArm(-26 + w.s * 12, -212, 42 - w.s * 12, -205, 'fwd', 'fwd'), ahead: [88, 54], sink: 8, lean: 0.14, nod: -0.04, lift: 4, shift: w.s * 2 };
    }
    case 'climb': {
      const s = Math.sin(n * 3.6);
      return { ...base, ...twoArm(36, -312 + s * 26, 44, -312 - s * 26), front: 1, hip: [0.5 + s * 0.32, 0.5 - s * 0.32], knee: [-0.75 - s * 0.5, -0.75 + s * 0.5], nod: -0.28, lean: 0.06, spread: 10 };
    }
    case 'push': {
      const s = Math.sin(n * 4) * 3;
      return { ...base, ...twoArm(62, -205 + s, 134, -215 - s), ahead: [46, 0], cross: 1, hip: [-0.5, 0.32], knee: [-0.08, -0.42], lean: 0.32, nod: -0.1, spread: 10 };
    }
    case 'pull': {
      const s = Math.sin(n * 4) * 8;
      return { ...base, ...twoArm(34 + s, -176, 104 + s, -176), ahead: [34, 0], cross: 1, hip: [-0.1, 0.48], knee: [-0.42, -0.06], lean: -0.26, nod: 0.05, spread: 10 };
    }
    case 'hammer': {
      const u = (n / 1.35) % 1;
      const hx = evalKeys(u, [[0, 80], [0.32, 8], [0.4, 8], [0.54, 128], [0.68, 122], [0.92, 80], [1, 80]]);
      const hy = evalKeys(u, [[0, -150], [0.32, -305], [0.4, -305], [0.54, -212], [0.68, -205], [0.92, -150], [1, -150]]);
      const hit = evalKeys(u, [[0, 0], [0.4, 0], [0.54, 1], [0.68, 1], [0.92, 0], [1, 0]]);
      const back = evalKeys(u, [[0, 0], [0.32, 1], [0.4, 1], [0.54, 0], [1, 0]]);
      return { ...base, ...oneArm(hx, hy, 'fwd'), front: back > 0.5 ? 1 : 0, lean: -0.1 * back + 0.15 * hit, nod: -0.14 * back + 0.08 * hit, ...crouchLegs(8 * hit), shift: 3 * hit };
    }
    case 'dig': {
      const u = evalKeys((n / 1.6) % 1, [[0, 0], [0.3, 1], [0.45, 1], [0.72, 0.1], [1, 0]]);
      return { ...base, ...twoArm(mix(0, 24, u), mix(-234, -170, u), mix(58, 100, u), mix(-165, -122, u)), ahead: [38, 10], cross: 1, lean: 0.06 + u * 0.28, nod: 0.1 + u * 0.12, ...crouchLegs(10 + u * 22) };
    }
    case 'sweep': {
      const s = Math.sin(n * 3.4);
      return { ...base, ...twoArm(-8 + s * 18, -216, 48 + s * 30, -156, 'fwd', 'fwd'), ahead: [36, 14], cross: 1, lean: 0.08 + s * 0.05, nod: 0.14, shift: s * 4, ...crouchLegs(6) };
    }
    case 'lift': {
      const u = evalKeys((n / 1.8) % 1, [[0, 0], [0.28, 1], [0.6, 1], [0.86, 0], [1, 0]]);
      return { ...base, ...twoArm(-62, mix(-205, -326, u), 70, mix(-205, -326, u)), nod: -0.12 - u * 0.1, lean: 0, shift: 0, spread: 28, ...crouchLegs(14 * (1 - u)) };
    }
    case 'carry': {
      const w = walkCycle(5, 0.26, 0.5, 19);
      return { ...base, ...legsOf(w), ...twoArm(-38, -166, 46, -166), ahead: [82, 46], cross: 1, lean: -0.07, nod: 0.05, shift: w.s * 2, lift: (1 - Math.cos(w.p * 2)) * 1.5 };
    }
    case 'read':
      return { ...base, ...twoArm(-22, -186, 30, -186), ahead: [74, 56], cross: 1, nod: 0.24 + Math.sin(t * 0.9) * 0.02, lean: 0.03 };
    case 'write': {
      const s = Math.sin(n * 11) * 5;
      return { ...base, ...twoArm(-24, -170, 34 + Math.sin(n * 2.3) * 9, -186 + s, 'low', 'fwd'), ahead: [76, 54], cross: 1, nod: 0.24, lean: 0.04 };
    }
    case 'drink': {
      const u = evalKeys((n / 2.6) % 1, [[0, 0], [0.22, 1], [0.7, 1], [0.92, 0], [1, 0]]);
      return { ...base, ...oneArm(mix(82, 26, u), mix(-176, -256, u), 'out'), front: u > 0.4 ? 1 : 0, nod: 0.05 - u * 0.26, lean: -u * 0.05 };
    }
    case 'throw': {
      const u = (n / 1.5) % 1;
      const hx = evalKeys(u, [[0, 54], [0.28, -66], [0.36, -66], [0.5, 118], [0.64, 104], [1, 54]]);
      const hy = evalKeys(u, [[0, -178], [0.28, -268], [0.36, -268], [0.5, -286], [0.64, -160], [1, -178]]);
      const k = evalKeys(u, [[0, 0], [0.3, -1], [0.36, -1], [0.5, 1], [0.72, 0.4], [1, 0]]);
      return { ...base, ...oneArm(hx, hy, 'fwd'), lean: k * 0.17, nod: k * 0.05, hip: [-0.18 * Math.max(0, k), 0.2 * Math.max(0, k)], knee: [0, -0.1 * Math.max(0, k)], shift: k * 7, spread: 12 };
    }
    case 'kick': {
      const u = (n / 1.4) % 1;
      const hip = evalKeys(u, [[0, 0], [0.2, -0.5], [0.34, 1.28], [0.46, 1.28], [0.72, 0], [1, 0]]);
      const kn = evalKeys(u, [[0, -0.06], [0.2, -1.05], [0.34, -0.15], [0.46, -0.15], [0.72, -0.06], [1, -0.06]]);
      const k = -Math.max(0, hip);
      return { ...base, arm: [0.5 + Math.max(0, hip) * 0.5, 0.2 - k * 0.4], elbow: [0.3, 0.4], hip: [0.04, hip], knee: [-0.05, kn], lean: k * 0.26 + 0.04, nod: 0.05, spread: 9 };
    }
    case 'punch': {
      const u = (n * 2.2) % 2;
      const f = evalKeys(u % 1, [[0, 0], [0.25, 1], [0.5, 1], [0.85, 0], [1, 0]]);
      const left = u < 1;
      return { ...base, ...twoArm(left ? mix(-8, 62, f) : -8, -232, left ? 46 : mix(46, 142, f), -232), ahead: [40, 6], cross: 1, lean: 0.1 + f * 0.08, nod: 0, sink: 8, hip: [-0.22, 0.28], knee: [-0.1, -0.28], spread: 12 };
    }
    case 'catch': {
      const u = evalKeys((n / 1.5) % 1, [[0, 0], [0.42, 1], [0.6, 1], [1, 0]]);
      return { ...base, ...twoArm(mix(-24, -38, u), mix(-190, -302, u), mix(34, 46, u), mix(-190, -302, u)), ahead: [mix(76, 114, u), mix(56, 64, u)], cross: 1, front: u > 0.5 ? 1 : 0, nod: -0.22 * u, lean: -0.06 * u, lift: u * 7, ...crouchLegs(10 * (1 - u)) };
    }
    case 'nod':
      return { ...base, nod: 0.03 + Math.max(0, Math.sin(n * 5.4)) * 0.17, lean: 0.015 };
    case 'stop':
      return { ...base, ...oneArm(126, -238), lean: -0.06, nod: -0.04 };
    case 'salute':
      return { ...base, ...oneArm(30, -298, 'out'), front: 1, nod: -0.06, lean: -0.02 };
    case 'thumbs':
      return { ...base, ...oneArm(96, -232), nod: -0.08, lean: -0.02, lift: Math.max(0, Math.sin(n * 5)) * 2 };
    case 'crossarms':
      return { ...base, ...twoArm(24, -172, -2, -180), cross: 1, nod: -0.1 + Math.sin(t * 0.9) * 0.02, lean: -0.03 };
    case 'chest':
      return { ...base, ...oneArm(8, -192), nod: 0.08 + breath * 0.015, lean: 0.015 };
    case 'listen':
      return { ...base, ...oneArm(36, -276, 'out'), ahead: [0, -34], front: 1, nod: 0.12, lean: 0.05 };
    case 'look':
      return { ...base, ...oneArm(34, -298, 'out'), front: 1, nod: -0.07 + Math.sin(t * 1.1) * 0.05, lean: 0.07 };
    case 'hush':
      return { ...base, ...oneArm(20, -258, 'out'), front: 1, nod: 0.04, lean: 0.03 };
    case 'whisper':
      return { ...base, ...oneArm(32, -262, 'out'), front: 1, nod: 0.12, lean: 0.11 };
    case 'handshake':
      return { ...base, ...oneArm(128, -168 + Math.sin(n * 9) * 7 * Math.max(0, 1 - n / 2.4)), lean: 0.05, nod: 0.03 };
    case 'give':
      return { ...base, ...twoArm(-26, -188, 32, -188), ahead: [96, 80], cross: 1, lean: 0.08, nod: 0.1 };
    case 'receive': {
      const s = Math.sin(t * 2.4) * 3;
      return { ...base, ...twoArm(-30, -166 + s, 36, -166 + s), ahead: [96, 72], cross: 1, nod: 0.05, lean: 0.03 };
    }
    case 'idea': {
      const u = Math.min(1, n * 2.6);
      return { ...base, ...oneArm(58, mix(-210, -324, smootherstep(u))), nod: -0.13, lean: -0.03, lift: Math.max(0, Math.sin(u * Math.PI)) * 7 };
    }
    case 'explain': {
      const s = Math.sin(n * 3.2);
      return { ...base, ...twoArm(-74 + s * 10, -172 - s * 10, 82 + s * 14, -184 - s * 14), ahead: [118, 34], nod: s * 0.06, lean: s * 0.03, shift: s * 3 };
    }
    case 'present':
      return { ...base, ...oneArm(122, -298), nod: -0.16, lean: -0.05 };
    case 'angry': {
      const s = Math.sin(t * 24) * 0.015;
      return { ...base, ...twoArm(-54, -150, 66, -150, 'out', 'out'), lean: 0.14 + s, nod: 0.08 - s, drop: 5, spread: 26 };
    }
    case 'laugh': {
      const s = Math.sin(t * 14);
      return { ...base, ...twoArm(-8, -152, 34, -152), cross: 1, nod: -0.18 + s * 0.05, lean: -0.08 + s * 0.03, drop: s * 2.5 };
    }
    case 'sigh': {
      const u = evalKeys((n / 3) % 1, [[0, 0], [0.35, 1], [0.7, 0.8], [1, 0]]);
      return { ...base, arm: [0.05, 0.05], drop: 3 + u * 8 - (1 - u) * 2, nod: 0.08 + u * 0.2, lean: 0.03 + u * 0.05 };
    }
    case 'tired': {
      const s = Math.sin(t * 5) * 0.015;
      return { ...base, ...twoArm(-30, -94, 40, -94), ahead: [94, 56], lean: 0.48 + s, nod: 0.12, ...crouchLegs(20) };
    }
    case 'facepalm':
      return { ...base, ...oneArm(14, -296, 'out'), front: 1, nod: 0.2 + Math.sin(t * 2) * 0.02, lean: 0.07, drop: 3 };
    case 'flex': {
      const s = Math.max(0, Math.sin(n * 4.4));
      return { ...base, arm: [1.55, 1.55], elbow: [1.25 + s * 0.32, 1.25 + s * 0.32], nod: -0.12, lean: -0.02, lift: s * 2, spread: 28 };
    }
    case 'proud':
      return { ...base, ...pairArms(P_HIPS), nod: -0.2 + Math.sin(t * 0.9) * 0.015, lean: -0.08, lift: 2, spread: 26 };
    case 'wipe': {
      const u = evalKeys((n / 1.8) % 1, [[0, 0], [0.5, 1], [0.7, 1], [1, 0]]);
      return { ...base, ...oneArm(mix(40, -8, u), -300 + u * 4, 'out'), front: 1, nod: 0.05, lean: -0.02, drop: 2 };
    }
    case 'yawn': {
      const u = evalKeys((n / 3) % 1, [[0, 0], [0.3, 1], [0.7, 1], [1, 0]]);
      return { ...base, ...oneArm(mix(70, 22, u), mix(-176, -256, u), 'out'), front: u > 0.4 ? 1 : 0, nod: -0.04 - u * 0.2, lean: -u * 0.05 };
    }
    case 'stretch': {
      const s = Math.sin(t * 2);
      return { ...base, arm: [2.75, 2.75], elbow: [0.1, 0.1], nod: -0.2, lean: s * 0.06, lift: 3 + s * 2, shift: s * 4 };
    }
    case 'nervous': {
      const s = Math.sin(t * 8);
      return { ...base, ...twoArm(14 + s * 5, -158, 28 - s * 4, -162), cross: 1, nod: 0.09 + Math.sin(t * 3) * 0.04, lean: 0.04, shift: Math.sin(t * 3) * 3, drop: 3 };
    }
    case 'crouch':
      return { ...base, ...twoArm(-32, -125, 40, -125), ahead: [72, 44], cross: 1, lean: 0.18, nod: -0.05, spread: 22, ...crouchLegs(58) };
    case 'kneel':
      return { ...base, ...oneArm(10, -192), sink: 55, hip: [-0.02, 1.52], knee: [-1.55, -1.5], nod: 0.2, lean: 0.03, spread: 14 };
    case 'sitthink':
      return { ...base, ...sitBase, arm: [P_SIT_L[0], P_THINK[0]], elbow: [P_SIT_L[1], P_THINK[1]], aim: [1, 1], ahead: [96, 0], nod: -0.1, lean: 0.03 };
    case 'sitsad':
      return { ...base, ...sitBase, ...pairArms(P_HEADACHE), ahead: [46, -8], front: 1, nod: 0.3, lean: 0.12, drop: 5 };
    case 'lie': {
      const s = Math.sin(t * 1.25);
      return { ...base, arm: [0.1, 0.12], elbow: [0.2, 0.5], aim: [0, 0], ahead: [0, 0], hip: [0.05, -0.03], knee: [-0.12, -0.05], nod: -0.06, lean: 0, shift: 0, spread: 10, drop: 1.5 + s * 1.5 };
    }
    case 'liethink': {
      const s = Math.sin(t * 1.1);
      return { ...base, arm: [0.1, 0.14], elbow: [0.2, 0.6], aim: [0, 0], ahead: [0, 0], hip: [0.02, 0.95 + s * 0.04], knee: [-0.04, -1.9 - s * 0.08], nod: -0.12 + s * 0.02, lean: 0, spread: 10, drop: 1 + s };
    }
    case 'sleep':
      return { ...base, ...sitBase, arm: [P_SIT_L[0], P_SIT_R[0]], elbow: [P_SIT_L[1], P_SIT_R[1]], aim: [1, 1], ahead: [96, 30], nod: 0.44 + Math.sin(t * 1.1) * 0.03, lean: 0.1, drop: 3 + Math.sin(t * 1.1) };
    case 'sittype': {
      const s = Math.sin(n * 13) * 3;
      return { ...base, ...sitBase, ...twoArm(-22, -138 + s, 28, -138 - s), ahead: [70, 66], cross: 1, nod: 0.16, lean: 0.03 };
    }
    case 'you':
      return { ...base, ...oneArm(34, -214), nod: -0.04, lean: 0.03 + Math.sin(n * 3) * 0.01 };
    case 'love':
      return { ...base, ...twoArm(-4, -200, 12, -200), cross: 1, nod: 0.04, lift: 1 + Math.sin(t * 3), shift: Math.sin(t * 1.5) * 2 };
    case 'selfhug': {
      const s = Math.sin(t * 1.4);
      return { ...base, ...twoArm(30, -200, -22, -196), cross: 1, nod: 0.12, shift: s * 3, lean: s * 0.02 };
    }
    case 'hot': {
      const r = solveArmIK(1, 30 + Math.sin(n * 14) * 10, -252, 'out');
      return { ...base, arm: [P_HIPS[0][0], r[0]], elbow: [P_HIPS[0][1], r[1]], aim: [1, 1], front: 1, nod: -0.08, drop: 2 };
    }
    case 'music': {
      const s = Math.sin(n * 6);
      return { ...base, ...twoArm(-30, -262, 36, -262, 'out', 'out'), front: 1, nod: 0.06 + s * 0.07, shift: s * 3, drop: Math.abs(s) * 2 };
    }
    case 'yes': {
      const u = evalKeys((n / 0.9) % 1, [[0, 0], [0.25, 1], [0.55, 1], [1, 0]]);
      return { ...base, ...oneArm(mix(56, 44, u), mix(-262, -168, u), 'low'), lean: 0.05 * u, nod: 0.06 * u, ...crouchLegs(6 * u) };
    }
    case 'gasp':
      return { ...base, ...twoArm(-8, -244, 16, -244), front: 1, lean: -0.06, nod: -0.05, lift: 2 };
    case 'beckon': {
      const s = (Math.sin(n * 5) + 1) / 2;
      return { ...base, ...oneArm(78 - s * 16, -196 + s * 6), ahead: [0, 20], nod: 0.02 };
    }
    case 'count':
      return { ...base, ...twoArm(10 + Math.sin(n * 4) * 4, -206, 46, -236), cross: 1, nod: 0.08 };
    case 'okay':
      return { ...base, ...oneArm(62, -250, 'out'), nod: -0.03 };
    case 'peace':
      return { ...base, ...oneArm(54, -286, 'out'), nod: -0.04, shift: Math.sin(t * 2) * 2 };
    case 'pointdown':
      return { ...base, ...oneArm(62, -118), nod: 0.12 };
    case 'scratch':
      return { ...base, ...oneArm(26 + Math.sin(n * 9) * 4, -300, 'out'), front: 1, nod: 0.06, lean: -0.02 };
    case 'invite':
      return { ...base, ...oneArm(98, -150, 'out'), lean: 0.06, nod: 0.08, shift: -2 };
    case 'watch':
      return { ...base, ...twoArm(-2, -206, 34, -132), cross: 1, nod: 0.28 };
    case 'call':
      return { ...base, ...oneArm(30, -262, 'out'), front: 1, nod: 0.03, shift: Math.sin(t * 1.4) * 3 };
    case 'selfie': {
      const r = solveArmIK(1, 74, -298, 'out');
      return { ...base, arm: [P_HIPS[0][0], r[0]], elbow: [P_HIPS[0][1], r[1]], aim: [1, 1], nod: -0.1, lean: -0.03 };
    }
    case 'camera':
      return { ...base, ...twoArm(52, -250, 60, -252), ahead: [40, 40], front: 1, nod: 0.02 };
    case 'cash':
      return { ...base, ...twoArm(-6, -172, 22, -176 + Math.sin(n * 9) * 3), cross: 1, nod: 0.22 };
    case 'eat': {
      const u = evalKeys((n / 1.8) % 1, [[0, 0], [0.35, 1], [0.55, 1], [0.85, 0], [1, 0]]);
      return { ...base, ...twoArm(-8, -168, mix(24, 14, u), mix(-170, -242, u)), cross: 1, front: u > 0.6 ? 1 : 0, nod: 0.2 - 0.18 * u };
    }
    case 'stir':
      return { ...base, ...twoArm(40, -160, 70 + Math.sin(n * 5) * 10, -178 + Math.cos(n * 5) * 4), ahead: [40, 40], cross: 1, nod: 0.2 };
    case 'paint': {
      const s = Math.sin(n * 2.5);
      return { ...base, ...oneArm(74, -240 - s * 40), lean: 0.04, nod: -0.06 };
    }
    case 'water':
      return { ...base, ...oneArm(88, -170), lean: 0.08, nod: 0.12 };
    case 'fish':
      return { ...base, ...twoArm(42, -174, 72, -180), ahead: [50, 40], cross: 1, lean: -0.04, nod: 0.04 };
    case 'guitar':
      return { ...base, ...twoArm(-26, -172, 46, -176 + Math.sin(n * 8) * 10), ahead: [50, 40], cross: 1, nod: 0.1 };
    case 'speech':
      return { ...base, ...oneArm(32, -236, 'out'), front: 1, nod: -0.04 + Math.sin(t * 2) * 0.02 };
    case 'drive':
      return { ...base, ...sitBase, ...twoArm(-24, -182, 34, -182), ahead: [60, 60], cross: 1, lean: 0.05, nod: -0.03 };
    case 'shop':
      return { ...base, ...walkCycle(5, 0.26, 0.5, 19), arm: [0.06, -0.35], elbow: [-0.15, -0.1] };
    case 'umbrella':
      return { ...base, ...oneArm(56, -244), nod: -0.04 };
    case 'inspect':
      return { ...base, ...oneArm(76, -218), lean: 0.14, nod: 0.14 };
    case 'board':
      return { ...base, ...oneArm(76, -246 + Math.sin(n * 4) * 14), nod: -0.06 };
    case 'knock':
      return { ...base, ...oneArm(72 + Math.abs(Math.sin(n * 9)) * 12, -238), nod: 0.02 };
    case 'pickup':
      return { ...base, ...twoArm(32, -96, 48, -98), ahead: [60, 40], cross: 1, lean: 0.45, nod: 0.15, ...crouchLegs(32) };
    case 'squat': {
      const s = (Math.sin(n * 2.5) + 1) / 2;
      return { ...base, ...twoArm(-20, -170, 56, -170), ahead: [40, 20], ...crouchLegs(s * 54), nod: 0.04 };
    }
    case 'balance': {
      const s = Math.sin(t * 2);
      return { ...base, arm: [1.45 + s * 0.08, 1.45 - s * 0.08], elbow: [0.05, -0.05], hip: [0, 0.6], knee: [0, -1.3], shift: s * 5, lean: s * 0.04, nod: -0.02 };
    }
    case 'march': {
      const w = walkCycle(5.2, 0.55, 1.1, 22);
      return { ...base, ...legsOf(w), arm: [-w.s * 0.7, -w.s * 0.7], elbow: [0, 0], lift: (1 - Math.cos(w.p * 2)) * 2, nod: -0.05, lean: -0.02 };
    }
    case 'sidebend': {
      const u = (Math.sin(n * 1.6) + 1) / 2;
      return { ...base, arm: [2.7, P_HIPS[1][0]], elbow: [-0.4, P_HIPS[1][1]], aim: [0, 1], lean: -0.1 - 0.16 * u, nod: -0.05 };
    }
    case 'golf': {
      const s = Math.sin(n * 2.2);
      return { ...base, ...twoArm(-2 + s * 4, -138, 8 + s * 4, -140), cross: 1, nod: 0.3, lean: 0.12, shift: s * 2, ...crouchLegs(8) };
    }
    case 'curl': {
      const a = (Math.sin(n * 3) + 1) / 2;
      const b = (Math.sin(n * 3 + Math.PI) + 1) / 2;
      return { ...base, ...twoArm(-46, mix(-110, -196, a), 52, mix(-110, -196, b)), nod: -0.02, spread: 26 };
    }
    case 'highfive': {
      const u = evalKeys((n / 1.2) % 1, [[0, 0], [0.35, 1], [0.5, 1], [1, 0]]);
      return { ...base, ...oneArm(mix(60, 96, u), mix(-250, -300, u)), ahead: [0, 20], lean: 0.08 * u, lift: 3 * u };
    }
    case 'dab':
      return { ...base, ...twoArm(-110, -270, -24, -254, 'out', 'out'), front: 1, nod: 0.3, lean: -0.08 };
    case 'stomp': {
      const u = evalKeys((n / 0.8) % 1, [[0, 0], [0.4, 1], [0.55, 0], [1, 0]]);
      return { ...base, ...twoArm(-50, -150, 56, -150, 'out', 'out'), hip: [0, 0.5 * u], knee: [0, -0.8 * u], lean: 0.05, nod: 0.1, drop: 2 };
    }
    case 'lean':
      return { ...base, ...twoArm(-30, -118, 32, -118, 'out', 'out'), hip: [0.12, -0.1], knee: [0, -0.3], lean: -0.16, nod: -0.04, shift: 6 };
    case 'takbir':
      return { ...base, ...twoArm(-60, -246, 66, -246, 'out', 'out'), nod: 0.02 };
    case 'ruku':
      return { ...base, arm: [-0.25, 0.44], elbow: [0.03, -0.01], aim: [0, 0], lean: 1.35, nod: -0.1 };
    case 'sujud':
      return { ...base, arm: [-1.6, 1.82], elbow: [-1.7, 1.6], aim: [0, 0], sink: 30, hip: [0, 0], knee: [-1.6, -1.6], lean: 1.65, nod: 0.15, spread: 12 };
    case 'tahiyat':
      return { ...base, ...twoArm(26, -96, 34, -100), ahead: [30, 30], sink: 64, hip: [1.45, 1.45], knee: [-2.9, -2.9], nod: 0.12, spread: 12 };
    case 'meditate':
      return { ...base, ...twoArm(-62, -108, 68, -108, 'out', 'out'), sink: 98, hip: [-1.3, 1.3], knee: [2.6, -2.6], spread: 16, nod: -0.04, drop: Math.sin(t * 1.2) };
    case 'laptop': {
      const s = Math.sin(n * 13) * 2.5;
      return { ...base, ...sitBase, ...twoArm(-26, -128 + s, 30, -128 - s), ahead: [70, 66], cross: 1, nod: 0.2 + Math.sin(t * 0.8) * 0.02, lean: 0.02 };
    }
    case 'behind': {
      const s = Math.sin(t * 1.3);
      return { ...base, ...twoArm(-8, -128 + s, 8, -128 - s, 'out', 'out'), ahead: [-40, -34], rear: 1, nod: -0.07 + s * 0.01, lean: -0.02, shift: s * 1.5 };
    }
    case 'skyward': {
      const s = Math.sin(t * 1.1);
      return { ...base, arm: [0.16, 0.16], elbow: [-0.08, -0.08], nod: -0.36 + s * 0.03, lean: -0.07, lift: 1 + s, shift: s * 1.5 };
    }
    case 'pockets': {
      const s = Math.sin(t * 1.2);
      return { ...base, ...twoArm(-30, -118, 32, -118, 'out', 'out'), ahead: [8, 8], nod: -0.02 + s * 0.02, lean: -0.01, shift: s * 4, spread: 26 };
    }
    case 'ride': {
      const s = Math.sin(n * 17) * 1.2;
      return { ...base, ...sitBase, ...twoArm(-16, -172 + s, 26, -176 + s), ahead: [104, 86], cross: 1, lean: 0.2, nod: -0.1, drop: s * 0.5, shift: 0 };
    }
    default:
      return base;
  }
}

function basePoseRig(pose: string, t: number, n: number, strideDist: number | undefined): RigState {
  const i = Math.sin(t * 1.9);
  const a = Math.sin(t * 0.9) * 0.6 + Math.sin(t * 1.7 + 1.3) * 0.4;
  const o: RigState = {
    arm: [0.09 + i * 0.015 + a * 0.012, 0.09 - i * 0.015 + a * 0.012],
    elbow: [-0.04 + a * 0.015, -0.04 - a * 0.015],
    hip: [0, 0],
    knee: [0, 0],
    fold: 0,
    drop: 0,
    lift: 0,
    nod: a * 0.03,
    lean: a * 0.02,
    shift: a * 2.5,
    spread: 22,
    cross: 0,
    front: 0,
    sink: 0,
    aim: [0, 0],
    aimNew: [0, 0],
    ahead: [0, 0],
    turn: 0,
    rear: 0,
    wide: 0,
  };
  switch (pose) {
    case 'run': {
      const ph = strideDist === undefined ? t * 10 : strideDist / 42;
      const s = Math.sin(ph);
      const knee = (ang: number) => -0.2 - 1.25 * Math.max(0, -Math.cos(ang));
      return { ...o, arm: [0.12 - s * 0.75, 0.12 - s * 0.75], elbow: [-1.35, 1.35], hip: [-s * 0.62, s * 0.62], knee: [knee(ph), knee(ph + Math.PI)], drop: 5, lift: (1 - Math.cos(ph * 2)) * 6, lean: 0.2, nod: -0.04, shift: s * 2, spread: 8 };
    }
    case 'jump': {
      const ph = (t * 1.6) % 1;
      const up = ph < 0.55 ? Math.sin((ph / 0.55) * Math.PI) : 0;
      const dn = ph >= 0.55 ? Math.sin(((ph - 0.55) / 0.45) * Math.PI) : 0;
      return { ...o, arm: [0.3 + up * 2.3 - dn * 0.2, 0.3 + up * 2.3 - dn * 0.2], elbow: [0.15, 0.15], hip: [0.25 * dn + 0.35 * up, 0.25 * dn + 0.35 * up], knee: [-0.6 * dn - 0.8 * up, -0.6 * dn - 0.8 * up], drop: 14 * dn, lift: up * 90, nod: -0.12 * up + 0.06 * dn, lean: 0.05 * dn, shift: 0 };
    }
    case 'shrug': {
      const u = (1 - Math.cos(t * 2.6)) / 2;
      return { ...o, arm: [0.3 + u * 0.12, 0.3 + u * 0.12], elbow: [1.45 + u * 0.2, 1.45 + u * 0.2], drop: -3 - u * 4, nod: -0.04 + u * 0.1, lean: -0.02, shift: 0 };
    }
    case 'hips':
      return { ...o, ...pairArms(P_HIPS), nod: -0.08 + a * 0.03, lean: -0.03, shift: 4 + a * 2, spread: 26 };
    case 'headache': {
      const s = Math.sin(t * 2.2);
      return { ...o, ...pairArms(P_HEADACHE), front: 1, nod: 0.12 + s * 0.06, lean: 0.03 + s * 0.04, drop: 3, shift: s * 3 };
    }
    case 'cover': {
      const s = Math.sin(t * 9) * Math.max(0, Math.sin(t * 1.4));
      return { ...o, ...pairArms(P_COVER), front: 1, nod: 0.24, lean: 0.08, drop: 6 + s * 2, shift: s };
    }
    case 'shout':
      return { ...o, ...pairArms(P_SHOUT), front: 1, nod: -0.16 + Math.sin(t * 6) * 0.03, lean: 0.07, shift: 2 };
    case 'scared': {
      const s = Math.sin(t * 24) * 0.02;
      return { ...o, ...pairArms(P_SCARED), front: 1, nod: -0.1 + s, lean: -0.12, drop: 6, knee: [-0.12, -0.12], hip: [0.06, 0.06], shift: -4 };
    }
    case 'hold':
      return { ...o, ...pairArms(P_HOLD), cross: 1, nod: 0.08 + a * 0.03, lean: 0.03 };
    case 'clap': {
      const u = (1 + Math.sin(t * 10)) / 2;
      return { ...o, arm: [mix(P_CLAP_0[0][0], P_CLAP_1[0][0], u), mix(P_CLAP_0[1][0], P_CLAP_1[1][0], u)], elbow: [mix(P_CLAP_0[0][1], P_CLAP_1[0][1], u), mix(P_CLAP_0[1][1], P_CLAP_1[1][1], u)], cross: 1, aim: [1, 1], nod: -0.08, lift: (1 - u) * 2 };
    }
    case 'phone':
      return { ...o, arm: [0.09 + i * 0.01, P_PHONE[0]], elbow: [-0.04, P_PHONE[1]], aim: [0, 1], ahead: [0, 42], nod: 0.26 + a * 0.03, lean: 0.03, shift: 2 };
    case 'dance': {
      const s = Math.sin(t * 5);
      const ab = Math.abs(s);
      return { ...o, arm: [1.3 + s * 0.9, 1.3 - s * 0.9], elbow: [0.9 - s * 0.4, 0.9 + s * 0.4], hip: [s * 0.12, s * 0.12], knee: [-0.25 * ab, -0.25 * (1 - ab)], drop: 6 * ab, lean: s * 0.07, nod: -s * 0.08, shift: s * 9 };
    }
    case 'bow':
      return { ...o, arm: [0.02, 0.02], elbow: [-0.02, -0.02], lean: 0.42 + i * 0.01, nod: 0.36, drop: 2, shift: -3 };
    case 'open':
      return { ...o, arm: [1.4 + i * 0.04, 1.4 + i * 0.04], elbow: [0.25, 0.25], nod: -0.14, lean: -0.02, shift: 0 };
    case 'fist': {
      const s = Math.max(0, Math.sin(t * 6));
      return { ...o, arm: [P_FIST_L[0], 2.85 - s * 0.3], elbow: [P_FIST_L[1], 0.15 + s * 0.55], aim: [1, 0], lift: s * 4, nod: -0.12, lean: -0.02, shift: 2 };
    }
    case 'reach':
      return { ...o, arm: [0.25, 3 + Math.sin(t * 3) * 0.06], elbow: [-0.1, 0.05], lift: 5 + Math.sin(t * 3) * 2, nod: -0.24, lean: -0.05, shift: 3 };
    case 'wave': {
      const s = Math.sin(t * 7);
      return { ...o, arm: [0.09, 2.3 + Math.sin(t * 7 - 0.6) * 0.07], elbow: [-0.04, 0.5 + s * 0.4], lean: -0.04, nod: -0.06 + s * 0.012, shift: 3 };
    }
    case 'cheer': {
      const u = (1 - Math.cos(t * 7.6)) / 2;
      const s = Math.sin(t * 7.6);
      const r = 1 - u;
      return { ...o, arm: [2.5 + s * 0.12, 2.5 - s * 0.12], elbow: [0.3 + s * 0.15, 0.3 - s * 0.15], hip: [0.18 * r, 0.18 * r], knee: [-0.42 * r, -0.42 * r], drop: 10 * r, lift: u * 20, nod: -0.14 + r * 0.05, lean: 0, shift: 0 };
    }
    case 'point':
      return { ...o, arm: [0.09, 1.5 + i * 0.03], elbow: [-0.04, 0.05], lean: 0.06, nod: -0.05, shift: -3 };
    case 'think':
      return { ...o, arm: [0.09, P_THINK[0]], elbow: [-0.04, P_THINK[1]], aim: [0, 1], nod: -0.14 + a * 0.03, lean: -0.03, shift: 3 + a * 2 };
    case 'pray':
      return { ...o, arm: [P_PRAY_L[0], P_PRAY_R[0]], elbow: [P_PRAY_L[1], P_PRAY_R[1]], aim: [1, 1], nod: 0.2, lean: 0, shift: 0, cross: 1 };
    case 'sad':
      return { ...o, arm: [0.04, 0.04], elbow: [-0.02, -0.02], drop: 8, nod: 0.32 + Math.sin(t * 1.1) * 0.03, lean: 0.07, shift: a };
    case 'walk': {
      const ph = strideDist === undefined ? t * 6.2 : strideDist / 25.5;
      const s = Math.sin(ph);
      const knee = (ang: number) => -0.08 - 0.75 * Math.max(0, -Math.cos(ang));
      return { ...o, arm: [0.06 - s * 0.42, 0.06 - s * 0.42], elbow: [-0.22 - Math.max(0, Math.sin(ph - 0.6)) * 0.38, 0.22 + Math.max(0, -Math.sin(ph - 0.6)) * 0.38], hip: [-s * 0.36, s * 0.36], knee: [knee(ph), knee(ph + Math.PI)], drop: 2, lift: (1 - Math.cos(ph * 2)) * 2.5, lean: 0.06, nod: Math.sin(ph * 2) * 0.015, shift: s * 2, spread: 9 };
    }
    case 'sit':
      return { ...o, arm: [P_SIT_L[0], P_SIT_R[0]], elbow: [P_SIT_L[1], P_SIT_R[1]], aim: [1, 1], fold: 1, lean: -0.02 + a * 0.015, nod: 0.04 + a * 0.03, spread: 27, shift: a };
    default:
      return extraPoseRig(pose, t, n, strideDist, o);
  }
}

function getPoseState(pose: string, t: number, n = t, strideDist?: number): RigState {
  const s = basePoseRig(pose, t, n, strideDist);
  if (!LEGACY_POSES.has(pose)) s.aimNew = s.aim;
  s.turn = TURN_POSES.has(pose) ? 1 : 0;
  s.wide = WIDE_POSES.has(pose) ? 1 : 0;
  return s;
}

function poseNow(pose: PersonOpts['pose'], t: number): string {
  if (!pose) return 'stand';
  if (typeof pose === 'string') return pose;
  const list = pose.filter((p): p is [string, number] => Array.isArray(p) && typeof p[0] === 'string').slice().sort((a, b) => a[1] - b[1]);
  let cur = list[0]?.[0] ?? 'stand';
  for (const [name, at] of list) {
    if (at <= t) cur = name;
  }
  return cur;
}

function poseElapsed(pose: PersonOpts['pose'], t: number): number {
  if (!pose || typeof pose === 'string') return t;
  let last = 0;
  for (const item of pose) {
    if (Array.isArray(item) && item[1] <= t && item[1] >= last) last = item[1];
  }
  return Math.max(0, t - last);
}

function rigAt(pose: PersonOpts['pose'], t: number, phaseT: number, blend: number, strideDist?: number): RigState {
  if (!pose || typeof pose === 'string') return getPoseState(pose || 'stand', phaseT, phaseT, strideDist);
  const list = pose.filter((p): p is [string, number] => Array.isArray(p) && typeof p[0] === 'string').slice().sort((a, b) => a[1] - b[1]);
  if (!list.length) return getPoseState('stand', phaseT, phaseT, strideDist);
  let idx = 0;
  while (idx + 1 < list.length && list[idx + 1][1] <= t) idx++;
  const since = Math.max(0, t - list[idx][1]);
  const cur = getPoseState(list[idx][0], phaseT, since, strideDist);
  if (idx === 0 || t < list[0][1] || since >= blend * 1.4) return cur;
  const prev = getPoseState(list[idx - 1][0], phaseT, t - list[idx - 1][1], strideDist);
  const u = smootherstep(since / blend);
  const d = smootherstep((since - blend * 0.15) / blend);
  const f = smootherstep((since - blend * 0.3) / blend);
  return {
    arm: mixAnglePair(prev.arm, cur.arm, d),
    elbow: mixAnglePair(prev.elbow, cur.elbow, smootherstep((since - blend * 0.22) / blend)),
    hip: mixPt(prev.hip, cur.hip, u),
    knee: mixPt(prev.knee, cur.knee, u),
    fold: mix(prev.fold, cur.fold, u),
    drop: mix(prev.drop, cur.drop, u),
    lift: mix(prev.lift, cur.lift, u),
    nod: mix(prev.nod, cur.nod, f),
    lean: mix(prev.lean, cur.lean, f),
    shift: mix(prev.shift, cur.shift, u),
    spread: mix(prev.spread, cur.spread, u),
    cross: mix(prev.cross, cur.cross, d),
    front: mix(prev.front, cur.front, d),
    sink: mix(prev.sink, cur.sink, u),
    aim: mixPt(prev.aim, cur.aim, d),
    aimNew: mixPt(prev.aimNew, cur.aimNew, d),
    ahead: mixPt(prev.ahead, cur.ahead, d),
    turn: mix(prev.turn, cur.turn, u),
    rear: mix(prev.rear, cur.rear, d),
    wide: mix(prev.wide, cur.wide, d),
  };
}

function lyingAmount(pose: PersonOpts['pose'], t: number, blend: number): number {
  if (!pose || typeof pose === 'string') return LYING_POSES.has(pose || 'stand') ? 1 : 0;
  const list = pose.filter((p): p is [string, number] => Array.isArray(p) && typeof p[0] === 'string').slice().sort((a, b) => a[1] - b[1]);
  if (!list.length) return 0;
  let idx = 0;
  while (idx + 1 < list.length && list[idx + 1][1] <= t) idx++;
  const cur = LYING_POSES.has(list[idx][0]) ? 1 : 0;
  if (idx === 0 || t < list[0][1]) return cur;
  const prev = LYING_POSES.has(list[idx - 1][0]) ? 1 : 0;
  return mix(prev, cur, smootherstep((t - list[idx][1]) / (blend * 2.2)));
}

function radGroup(ctx: CanvasRenderingContext2D, opts: { x?: number; y?: number; rotate?: number; scale?: number; alpha?: number }, fn: () => void) {
  const a = opts.alpha ?? 1;
  const sc = opts.scale ?? 1;
  if (a <= 0 || sc <= 0) return;
  ctx.save();
  if (opts.x || opts.y) ctx.translate(opts.x ?? 0, opts.y ?? 0);
  if (opts.rotate) ctx.rotate(opts.rotate);
  if (sc !== 1) ctx.scale(sc, sc);
  if (a !== 1) ctx.globalAlpha *= clamp(a, 0, 1);
  try {
    fn();
  } finally {
    ctx.restore();
  }
}

const HELD_NONE: DrawOpts = { stroke: 'none', wobble: 0, hatch: false };
const WOOD = '#8a5a35';
const STEEL = '#7d8791';

function drawHeldProp(
  api: SceneApiContext,
  r: PersonOpts,
  poseVal: PersonOpts['pose'],
  hands: Record<number, HandAnchor>,
  facing: number,
  skin: string,
  outlineOpts: DrawOpts,
) {
  const s = poseNow(poseVal, api.t);
  const c = hands[0];
  const l = hands[1];
  if (!l) return;
  const u = poseElapsed(poseVal, api.t);
  const [d, f] = l.at;
  const ctx = api.ctx;

  const pole = (len: number, back: number, tip: () => void) => {
    if (!c) return;
    const ang = Math.atan2(f - c.at[1], d - c.at[0]);
    radGroup(ctx, { x: d, y: f, rotate: ang }, () => {
      api.rect(-back, -4, len + back, 8, { r: 4, fill: WOOD, ...HELD_NONE });
      radGroup(ctx, { x: len, y: 0 }, tip);
    });
  };
  const mid: Point = c ? [(c.at[0] + d) / 2, (c.at[1] + f) / 2] : [d, f];

  switch (s) {
    case 'hammer':
      radGroup(ctx, { x: d, y: f, rotate: l.along - 0.5 * facing }, () => {
        api.rect(-8, -4.5, 76, 9, { r: 4, fill: WOOD, ...HELD_NONE });
        api.rect(62, -19, 19, 38, { r: 3, fill: STEEL, ...HELD_NONE });
        api.rect(62, -19, 19, 10, { r: 3, fill: '#a9b2ba', ...HELD_NONE });
      });
      break;
    case 'dig':
      pole(112, 58, () => api.shape([[-6, -9], [24, -19], [46, 0], [24, 19], [-6, 9]], { fill: STEEL, ...HELD_NONE }));
      break;
    case 'sweep':
      pole(122, 62, () => api.shape([[-4, -10], [30, -22], [30, 22], [-4, 10]], { fill: '#d9a441', ...HELD_NONE }));
      break;
    case 'lift': {
      const yMid = (f + (c?.at[1] ?? f)) / 2;
      const mx = mid[0];
      api.rect(mx - 112, yMid - 4, 224, 8, { r: 4, fill: '#4a4f55', ...HELD_NONE });
      for (const side of [-1, 1]) {
        api.rect(mx + side * 96 - 7, yMid - 32, 14, 64, { r: 4, fill: '#2b2a28', ...HELD_NONE });
        api.rect(mx + side * 81 - 5, yMid - 23, 10, 46, { r: 3, fill: '#d9503f', ...HELD_NONE });
      }
      break;
    }
    case 'carry':
    case 'give': {
      const col = s === 'give' ? '#e86f68' : '#c99a63';
      const w = s === 'give' ? 58 : 78;
      const h = s === 'give' ? 50 : 62;
      radGroup(ctx, { x: mid[0], y: mid[1] - h * 0.32 }, () => {
        api.rect(-w / 2, -h / 2, w, h, { r: 4, fill: col, ...HELD_NONE });
        api.rect(-5, -h / 2, 10, h, { fill: s === 'give' ? '#f7d774' : '#e3c08d', ...HELD_NONE });
        if (s === 'give') api.rect(-w / 2, -5, w, 10, { fill: '#f7d774', ...HELD_NONE });
      });
      break;
    }
    case 'read':
      radGroup(ctx, { x: mid[0], y: mid[1] - 8, rotate: 0.12 * facing }, () => {
        api.shape([[-42, -24], [0, -18], [0, 26], [-42, 20]], { fill: '#f7f4ec', ...HELD_NONE });
        api.shape([[42, -24], [0, -18], [0, 26], [42, 20]], { fill: '#e8e2d4', ...HELD_NONE });
        api.shape([[-46, 20], [0, 26], [46, 20], [46, 25], [0, 32], [-46, 25]], { fill: '#d9503f', ...HELD_NONE });
      });
      break;
    case 'write':
      if (c) {
        radGroup(ctx, { x: c.at[0] + 22 * facing, y: c.at[1] - 16, rotate: 0.2 * facing }, () => {
          api.rect(-27, -35, 54, 70, { r: 4, fill: WOOD, ...HELD_NONE });
          api.rect(-22, -28, 44, 58, { r: 2, fill: '#f7f4ec', ...HELD_NONE });
          api.rect(-9, -39, 18, 8, { r: 2, fill: STEEL, ...HELD_NONE });
        });
      }
      radGroup(ctx, { x: d, y: f, rotate: l.along + 0.8 * facing }, () => api.rect(0, -2.5, 30, 5, { r: 2, fill: '#2b2a28', ...HELD_NONE }));
      break;
    case 'drink':
      radGroup(ctx, { x: d + 8 * facing, y: f - 8, rotate: -0.25 * facing }, () => {
        api.rect(-13, -24, 26, 42, { r: 4, fill: '#dff2fb', ...HELD_NONE });
        api.rect(-13, -8, 26, 26, { r: 4, fill: '#6bb9e0', ...HELD_NONE });
      });
      break;
    case 'throw':
      if ((u / 1.5) % 1 < 0.45) api.circle(d, f - 9, 15, { fill: '#e86f68', ...HELD_NONE });
      break;
    case 'thumbs':
    case 'idea':
      radGroup(ctx, { x: d, y: f }, () => api.rect(-4, -27, 8, 24, { r: 4, fill: skin, ...HELD_NONE }));
      break;
    case 'pull':
      api.line(d, f, d + 170 * facing, f + 12, { stroke: '#b08a4f', width: 6, wobble: 0 });
      break;
    case 'you':
    case 'pointdown':
      radGroup(ctx, { x: d, y: f, rotate: s === 'pointdown' ? Math.PI : 0.9 * facing }, () => api.rect(-4, -24, 8, 21, { r: 4, fill: skin, ...HELD_NONE }));
      break;
    case 'love':
      radGroup(ctx, { x: mid[0], y: mid[1] - 18, scale: 1 + Math.max(0, Math.sin(u * 6)) * 0.12 }, () =>
        api.shape([[0, 14], [-16, -2], [-16, -12], [-8, -18], [0, -11], [8, -18], [16, -12], [16, -2]], { fill: '#f06b8a', ...HELD_NONE }),
      );
      break;
    case 'tahiyat':
      radGroup(ctx, { x: d, y: f, rotate: l.along }, () => api.rect(0, -3, 18, 6, { r: 3, fill: skin, ...HELD_NONE }));
      break;
    case 'count':
      radGroup(ctx, { x: d, y: f }, () => {
        api.rect(-9, -26, 7, 22, { r: 3.5, fill: skin, ...HELD_NONE });
        api.rect(1, -28, 7, 24, { r: 3.5, fill: skin, ...HELD_NONE });
      });
      break;
    case 'peace':
      radGroup(ctx, { x: d, y: f }, () => {
        radGroup(ctx, { rotate: -0.25 }, () => api.rect(-4, -27, 7, 24, { r: 3.5, fill: skin, ...HELD_NONE }));
        radGroup(ctx, { rotate: 0.25 }, () => api.rect(-3, -27, 7, 24, { r: 3.5, fill: skin, ...HELD_NONE }));
      });
      break;
    case 'okay':
      api.circle(d, f - 15, 8, { stroke: skin, width: 5, fill: 'none', wobble: 0, hatch: false });
      break;
    case 'call':
      radGroup(ctx, { x: d + 2 * facing, y: f - 4, rotate: 0.15 * facing }, () => api.rect(-7, -18, 14, 34, { r: 4, fill: '#2b2a28', ...HELD_NONE }));
      break;
    case 'selfie':
      radGroup(ctx, { x: d, y: f - 6 }, () => {
        api.rect(-11, -20, 22, 38, { r: 5, fill: '#2b2a28', ...HELD_NONE });
        api.circle(-4 * facing, -13, 3, { fill: '#55524f', ...HELD_NONE });
      });
      break;
    case 'camera':
      radGroup(ctx, { x: mid[0] + 8 * facing, y: mid[1] + 2 }, () => {
        api.rect(-24, -15, 48, 30, { r: 5, fill: '#2b2a28', ...HELD_NONE });
        api.rect(-10, -21, 16, 8, { r: 2, fill: '#2b2a28', ...HELD_NONE });
        api.circle(4 * facing, 0, 10, { fill: '#55524f', ...HELD_NONE });
        api.circle(4 * facing, 0, 5, { fill: '#8fb8d8', ...HELD_NONE });
      });
      break;
    case 'cash':
      if (c) {
        radGroup(ctx, { x: c.at[0], y: c.at[1] - 6, rotate: -0.15 * facing }, () => {
          api.rect(-20, -11, 40, 22, { r: 2, fill: '#5aa86a', ...HELD_NONE });
          api.rect(-17, -9, 34, 18, { r: 2, fill: '#7cc489', ...HELD_NONE });
        });
      }
      radGroup(ctx, { x: d, y: f - 4, rotate: 0.3 * facing + Math.sin(u * 9) * 0.25 }, () => api.rect(-18, -10, 36, 20, { r: 2, fill: '#7cc489', ...HELD_NONE }));
      break;
    case 'eat':
      if (c) {
        radGroup(ctx, { x: c.at[0] + 4 * facing, y: c.at[1] + 4 }, () => {
          api.shape([[-26, -6], [26, -6], [18, 14], [-18, 14]], { fill: '#f3efe6', ...HELD_NONE });
          api.rect(-26, -9, 52, 6, { r: 3, fill: '#e8b04a', ...HELD_NONE });
        });
      }
      radGroup(ctx, { x: d, y: f, rotate: l.along - 0.4 * facing }, () => {
        api.rect(0, -2, 26, 4, { r: 2, fill: STEEL, ...HELD_NONE });
        api.ellipse(29, 0, 6, 4, { fill: STEEL, ...HELD_NONE });
      });
      break;
    case 'stir':
      radGroup(ctx, { x: mid[0] + 10 * facing, y: Math.max(f, c?.at[1] ?? f) + 30 }, () => {
        api.rect(-34, -18, 68, 36, { r: 6, fill: '#5d6670', ...HELD_NONE });
        api.rect(-38, -22, 76, 8, { r: 4, fill: '#767f89', ...HELD_NONE });
      });
      api.line(d, f, d + 4 * facing, f + 40, { stroke: WOOD, width: 5, wobble: 0 });
      break;
    case 'paint':
      radGroup(ctx, { x: d, y: f }, () => {
        api.rect(-2.5, -58, 5, 60, { r: 2, fill: STEEL, ...HELD_NONE });
        api.rect(-26 * facing, -72, 52, 16, { r: 7, fill: '#f2c94c', ...HELD_NONE });
      });
      break;
    case 'water': {
      const drop = (Math.sin(u * 3) + 1) / 2;
      radGroup(ctx, { x: d + 10 * facing, y: f + 12, rotate: 0.35 * facing }, () => {
        api.rect(-20, -14, 40, 30, { r: 5, fill: '#5b9bd5', ...HELD_NONE });
        api.shape([[20 * facing, -6], [46 * facing, -22], [48 * facing, -18], [20 * facing, 2]], { fill: '#5b9bd5', ...HELD_NONE });
      });
      for (let k = 0; k < 3; k++) api.circle(d + (58 + k * 4) * facing, f + 2 + k * 14 + drop * 6, 3, { fill: '#8ecbf0', ...HELD_NONE });
      break;
    }
    case 'fish':
      radGroup(ctx, { x: d, y: f, rotate: -1 * facing }, () => api.rect(-10, -2.5, 170, 5, { r: 2, fill: WOOD, ...HELD_NONE }));
      api.line(d + Math.cos(-1) * 160 * facing, f + Math.sin(-1) * 160, d + Math.cos(-1) * 160 * facing, f + 70 + Math.sin(u * 1.6) * 4, { stroke: '#9aa3ab', width: 1.5, wobble: 0 });
      break;
    case 'guitar':
      radGroup(ctx, { x: d - 8 * facing, y: f + 4, rotate: -0.45 * facing }, () => {
        api.rect(-96 * facing, -4, 96, 8, { r: 3, fill: '#6b4428', ...HELD_NONE });
        api.ellipse(0, 0, 30, 24, { fill: '#c98a4b', ...HELD_NONE });
        api.ellipse(-16 * facing, 0, 20, 17, { fill: '#c98a4b', ...HELD_NONE });
        api.circle(0, 0, 7, { fill: '#4a2f1c', ...HELD_NONE });
      });
      break;
    case 'speech':
      radGroup(ctx, { x: d, y: f, rotate: -0.2 * facing }, () => {
        api.rect(-4, -4, 8, 34, { r: 3, fill: '#3d4349', ...HELD_NONE });
        api.circle(0, -10, 9, { fill: '#6c747c', ...HELD_NONE });
      });
      break;
    case 'drive':
      api.circle(mid[0], mid[1] + 26, 32, { stroke: '#2b2a28', width: 7, fill: 'none', wobble: 0, hatch: false });
      api.rect(mid[0] - 3, mid[1] + 26, 6, 30, { fill: '#2b2a28', ...HELD_NONE });
      break;
    case 'shop':
      radGroup(ctx, { x: d, y: f + 4, rotate: Math.sin(u * 5) * 0.06 }, () => {
        api.rect(-20, 10, 40, 44, { r: 4, fill: '#e8964e', ...HELD_NONE });
        api.arc(0, 10, 12, Math.PI, 0, { stroke: '#7a5638', width: 3, wobble: 0 });
      });
      break;
    case 'umbrella':
      radGroup(ctx, { x: d + 4 * facing, y: f }, () => {
        api.line(0, 20, 0, -110, { stroke: '#3d4349', width: 4, wobble: 0 });
        api.arc(0, -110, 68, Math.PI, 0, { fill: '#e0564c', stroke: '#2b2a28', width: 2.5, wobble: 0 });
      });
      break;
    case 'inspect':
      radGroup(ctx, { x: d, y: f, rotate: 0.4 * facing }, () => {
        api.line(0, 0, 26, 0, { stroke: '#6b4428', width: 6, wobble: 0 });
        api.circle(42, 0, 18, { fill: '#d8f0ff', stroke: '#3d4349', width: 4, wobble: 0 });
      });
      break;
    case 'board':
      radGroup(ctx, { x: d, y: f, rotate: l.along }, () => api.rect(0, -3, 28, 6, { r: 2, fill: '#2b2a28', ...HELD_NONE }));
      break;
    case 'sittype':
    case 'laptop':
      radGroup(ctx, { x: mid[0] + 12 * facing, y: mid[1] + 6 }, () => {
        api.rect(-34, -2, 68, 8, { r: 3, fill: '#7d8791', ...HELD_NONE });
        api.shape([[-28, -2], [18, -2], [32, -46], [-14, -46]], { fill: '#4a525b', ...HELD_NONE });
      });
      break;
    default:
      break;
  }

  if (s === 'phone' && hands[1]) {
    const p = hands[1].at;
    radGroup(ctx, { x: p[0] + facing * 4, y: p[1] - 22, rotate: -0.12 * facing }, () => {
      api.rect(-13, -24, 26, 46, { r: 6, fill: '#2b2a28', stroke: outlineOpts.stroke, width: (outlineOpts.width ?? 3) * 0.8, wobble: 0 });
      api.rect(-9, -19, 18, 34, { r: 3, fill: '#9fd8ff', ...HELD_NONE });
    });
  }
}

export function drawSatsetPerson(
  api: SceneApiContext,
  x: number,
  y: number,
  rawOpts: PersonOpts = {},
  _lyingOverride?: number,
) {
  const drawAmt = rawOpts.draw ?? 1;
  if (drawAmt <= 0) return;

  let opts = rawOpts;
  const blend = opts.blend ?? 0.45;
  const activePose = poseNow(opts.pose, api.t);

  if (_lyingOverride === undefined) {
    const lieMix = lyingAmount(opts.pose, api.t, blend);
    if (lieMix > 0.001) {
      const f = opts.facing ?? 1;
      const ageScale = opts.age === 'kid' ? 0.62 : opts.age === 'teen' ? 0.9 : opts.age === 'old' ? 0.96 : 1;
      const sc = ((opts.size ?? 300) / 300) * ageScale;
      const c = smootherstep(lieMix);
      const len = 122 * sc;
      const ang = (Math.PI / 2) * c;
      const px = x + f * 18 * sc * c;
      const py = y - Math.max(mix(len, 24 * sc, c), len * Math.cos(ang) + 4 * sc);
      radGroup(api.ctx, { x: px, y: py, rotate: -f * ang }, () => {
        drawSatsetPerson(api, 0, len, { ...opts, turn: opts.turn ?? 1 }, 1);
      });
      return;
    }
  }

  if (PRAYER_POSES.has(activePose) && (opts.build === 'female' || opts.hijab || opts.dress || opts.hair === 'long' || opts.hair === 'bun')) {
    opts = { ...opts, hijab: '#f7f4ee', khimar: true, niqab: false, dress: '#f3f0e8', shirt: '#f3f0e8', jacket: undefined };
  }
  if (BAREFOOT_POSES.has(activePose)) {
    opts = { ...opts, shoes: opts.skin ?? '#efc39c' };
  }

  const finish = api.finish;
  const R: DrawOpts =
    finish === 'scribble'
      ? { stroke: '#2b2a28', width: 3, wobble: 0.35 }
      : finish === 'glow'
        ? { stroke: '#fff4dc', width: 2.6, wobble: 0 }
        : finish === 'glossy'
          ? { stroke: '#2b2a28', width: 2.8, wobble: 0 }
          : { stroke: '#2b2a28', width: 3.4, wobble: 0 };
  const bt = R.wobble ?? 0;

  const facing = opts.facing ?? 1;
  const phaseT = api.t + (opts.phase ?? 0);
  const s = (v: number) => v * facing;
  const skin = opts.skin ?? '#efc39c';
  const shirtCol = opts.shirt ?? opts.color ?? '#4fb3a9';
  const pantsCol = opts.pants ?? '#22337a';
  const shoeCol = opts.shoes ?? '#33302e';
  const age = opts.age ?? 'adult';
  const hairCol = opts.hairColor ?? (age === 'old' ? '#c9c6c1' : '#3b2a20');
  const bodyMul = opts.body === 'big' ? 1.2 : opts.body === 'slim' ? 0.87 : 1;
  const ageMul = age === 'kid' ? 0.62 : age === 'teen' ? 0.9 : age === 'old' ? 0.96 : 1;
  const headAgeMul = age === 'kid' ? 1.25 : age === 'teen' ? 1.06 : 1;
  const hijabCol = typeof opts.hijab === 'string' ? opts.hijab : opts.who === 'hijab' ? shadeColor(shirtCol, 0.25) : undefined;
  const peciCol = opts.peci === true ? '#1e1b18' : typeof opts.peci === 'string' ? opts.peci : opts.who === 'peci' ? '#1e1b18' : undefined;
  const dressCol = opts.dress ? (typeof opts.dress === 'string' ? opts.dress : shirtCol) : null;
  const jacketCol = opts.jacket || null;
  const topCol = jacketCol ?? shirtCol;
  const hasKhimar = !!hijabCol && opts.khimar !== false && !!(opts.khimar || opts.niqab);
  const isFemale = (opts.build ?? (hijabCol || dressCol || opts.hair === 'long' || opts.hair === 'bun' ? 'female' : 'male')) === 'female';

  const strideDist = opts.stride ? x * facing * (300 / (opts.size ?? 300)) : undefined;
  const S = rigAt(opts.pose, api.t, phaseT, blend, strideDist);
  const breathY = Math.sin(phaseT * 1.9) * 1.6;
  const E = S.fold;
  const thighLen = mix(THIGH, THIGH_SAT, E);

  const clampedTurn = Math.min(
    1,
    Math.max(
      0,
      opts.turn ??
        (opts.stick === 'side' || opts.view === 'side' ? 1 : opts.view === 'front' ? 0 : S.turn),
    ),
  );
  const D = Math.min(clampedTurn, mix(1, 0.25, S.wide));
  const O = D > 0.5;
  const k = 1 - D * 0.42;
  const te = 1 - D * 0.93;
  const legFoldScale = dressCol && S.sink < 20 ? 0.45 : 1;
  const baseHipY = HIP_Y + E * SIT_DROP + S.sink;
  const footY = (idx: 0 | 1) => {
    const h = -S.hip[idx] * legFoldScale;
    const kn = h - S.knee[idx] * legFoldScale;
    return baseHipY + THIGH * Math.cos(h) + SHIN * Math.cos(kn);
  };
  const standCorr = D > 0 ? (-8 - Math.max(footY(0), footY(1))) * (1 - E) * D : 0;
  const hipY = baseHipY + standCorr - S.lift;
  const torsoOffset = E * SIT_DROP + S.sink + standCorr + S.drop - S.lift + breathY;
  const shoulderY = SHOULDER_Y + torsoOffset;
  const headY = -277 + torsoOffset - (headAgeMul - 1) * 34;
  const leanRad = (S.lean + (age === 'old' ? 0.06 : 0)) * facing;
  const shiftX = S.shift * (isFemale ? 1.5 : 1) * (1 - D * 0.7);
  const X = (v: number) => v * k + s(D * 15);
  const fillStroke = (col: string): DrawOpts => ({ fill: col, ...R });
  const fillOnly = (col: string): DrawOpts => ({ fill: col, stroke: 'none', wobble: bt, hatch: false });
  const paintPart = (pts: Point[], col: string, shade?: Point[], curved = false) => {
    const drawFn = curved ? api.curve : api.shape;
    const closedOpt = curved ? { closed: true } : {};
    drawFn(pts, { ...fillOnly(col), ...closedOpt });
    if (shade) api.shape(shade, fillOnly(shadeColor(col, 0.16)));
    drawFn(pts, { ...R, ...closedOpt });
  };
  const dirVec = (ang: number): Point => [-Math.sin(ang), Math.cos(ang)];
  const adv = (pt: Point, dir: Point, dist: number): Point => [pt[0] + dir[0] * dist, pt[1] + dir[1] * dist];
  const backTint = (col: string, sideIdx: number) => (sideIdx === 0 && D > 0 ? shadeColor(col, 0.2 * D) : col);
  const drawLimb = (p0: Point, p1: Point, p2: Point, w0: number, w1: number, w2: number, col: string) => {
    if (collinearDot(p0, p1, p2) < 0.5) {
      const pts: Point[] = [p0, p1, p2];
      const avgW = (w0 + w1 + w2) / 3;
      api.polyline(pts, { stroke: R.stroke, width: avgW + (R.width ?? 3) * 2, wobble: 0 });
      api.polyline(pts, { stroke: col, width: avgW, wobble: 0 });
    } else {
      const limb = taperedLimb(p0, p1, p2, w0, w1, w2);
      paintPart(limb.body, col, limb.shade);
    }
  };

  const hands: Record<number, HandAnchor> = {};
  const ctx = api.ctx;

  const drawArm = (sideIdx: 0 | 1) => {
    const lr = sideIdx === 0 ? -1 : 1;
    const sh: Point = [s(lr * (isFemale ? 37 : 42) * bodyMul * te), shoulderY];
    const uAng = -lr * S.arm[sideIdx] * facing;
    const lAng = uAng - lr * S.elbow[sideIdx] * facing;
    let elb = adv(sh, dirVec(uAng), UPPER_ARM);
    let wr = adv(elb, dirVec(lAng), 44);
    const aimAmt = S.aim[sideIdx] * D;
    if (aimAmt > 0) {
      const shFull: Point = [s(lr * SHOULDER_X), SHOULDER_Y + torsoOffset];
      const wrTgt = adv(adv(shFull, dirVec(uAng), UPPER_ARM), dirVec(lAng), 44);
      wrTgt[0] += s(S.ahead[sideIdx] * D);
      wr = [mix(wr[0], wrTgt[0], aimAmt), mix(wr[1], wrTgt[1], aimAmt)];
      const dx = wr[0] - sh[0];
      const dy = wr[1] - sh[1];
      const d = Math.hypot(dx, dy);
      if (d > 95) wr = [sh[0] + (dx * 95) / d, sh[1] + (dy * 95) / d];
      elb = bendElbow(sh, wr, elb, aimAmt);
    }
    drawLimb(sh, elb, wr, (isFemale ? 22 : 26) * bodyMul, (isFemale ? 19 : 23) * bodyMul, (isFemale ? 16 : 20) * bodyMul, backTint(topCol, sideIdx));
    const handAng = aimAmt > 0 ? Math.atan2(wr[1] - elb[1], wr[0] - elb[0]) : Math.atan2(dirVec(lAng)[1], dirVec(lAng)[0]);
    const hand: Point = [wr[0] + Math.cos(handAng) * 9, wr[1] + Math.sin(handAng) * 9];
    api.ellipse(hand[0], hand[1], isFemale ? 11 : 13, isFemale ? 12 : 13.5, fillStroke(sideIdx === 0 && D > 0 ? shadeColor(skin, 0.1 * D) : skin));
    hands[sideIdx] = { at: hand, along: Math.atan2(hand[1] - elb[1], hand[0] - elb[0]) };
    if (sideIdx === 1 && activePose === 'phone') {
      radGroup(ctx, { x: hand[0] + facing * 4, y: hand[1] - 22, rotate: -0.12 * facing }, () => {
        api.rect(-13, -24, 26, 46, { r: 6, fill: '#2b2a28', stroke: R.stroke, width: (R.width ?? 3) * 0.8, wobble: 0 });
        api.rect(-9, -19, 18, 34, { r: 3, fill: '#9fd8ff', ...HELD_NONE });
      });
    }
  };

  const drawLeg = (sideIdx: 0 | 1, col: string) => {
    const lr = sideIdx === 0 ? -1 : 1;
    const tint = backTint(col, sideIdx);
    const hipAng = S.hip[sideIdx] * legFoldScale * (1 - E);
    const kneeAng = S.knee[sideIdx] * legFoldScale * (1 - E);
    const hipPt: Point = [s(lr * S.spread * bodyMul * (1 - D * 0.9)) + (D > 0 ? shiftX : 0), hipY];
    const h = -hipAng * facing;
    const kn = h - kneeAng * facing;
    let kneePt = adv(hipPt, dirVec(h), thighLen);
    let anklePt = adv(kneePt, dirVec(kn), SHIN);

    if (E > 0 && O) {
      kneePt = [mix(kneePt[0], hipPt[0] + s(THIGH * 0.95), E), mix(kneePt[1], hipPt[1] + 3, E)];
      anklePt = [mix(anklePt[0], kneePt[0] + s(3), E), mix(anklePt[1], -8, E)];
      drawLimb(hipPt, kneePt, anklePt, 34 * bodyMul, 30 * bodyMul, 27 * bodyMul, tint);
    } else if (E > 0.5) {
      const sh = taperedLimb(kneePt, [kneePt[0], (kneePt[1] + anklePt[1]) / 2], anklePt, 26, 23, 19);
      paintPart(sh.body, tint, sh.shade);
      api.ellipse(kneePt[0], kneePt[1] - 2, 19, 15, fillStroke(tint));
    } else {
      drawLimb(hipPt, kneePt, anklePt, 34 * bodyMul, 30 * bodyMul, 27 * bodyMul, tint);
    }
    const liftFoot = Math.max(0, -8 - anklePt[1]);
    const strideFoot = Math.max(0, (anklePt[0] - hipPt[0]) * facing);
    const footRot =
      D > 0 ? (Math.min(0.9, liftFoot * 0.026) - Math.min(0.28, strideFoot * 0.006) * (liftFoot < 16 ? 1 : 0)) * facing * (1 - E) * D : 0;
    radGroup(ctx, { x: anklePt[0], y: anklePt[1], rotate: footRot }, () => {
      const shoePts: Point[] = [[s(-17), -5], [s(6), -8], [s(21), -3], [s(26), 6], [s(19), 12], [s(-15), 12], [s(-19), 4]];
      paintPart(shoePts, shoeCol, undefined, true);
    });
  };

  const torsoGroup = (fn: () => void) =>
    radGroup(ctx, { x: shiftX, y: hipY, rotate: leanRad }, () => radGroup(ctx, { x: 0, y: -hipY }, fn));

  const torsoPts = (ty: number, th: number): Point[] => {
    let raw: Point[];
    if (!isFemale && !hasKhimar) {
      raw = [
        [-33, ty], [33, ty], [43, ty + 5], [46, ty + 20], [44, ty + th * 0.5],
        [40, ty + th], [-40, ty + th], [-44, ty + th * 0.5], [-46, ty + 20], [-43, ty + 5],
      ];
    } else {
      const jLong = !!(jacketCol && opts.jacketLong && dressCol);
      const jDress = !!(jacketCol && dressCol);
      const midW = hasKhimar ? 40 : jLong ? 39 : jDress ? 35 : 28;
      const botW = hasKhimar ? 41 : jLong ? 47 : jDress ? 40 : dressCol ? 43 : 37;
      raw = [
        [-25, ty], [25, ty], [35, ty + 7], [37, ty + 24], [33, ty + th * 0.45],
        [midW, ty + th * 0.68], [botW, ty + th], [-botW, ty + th], [-midW, ty + th * 0.68],
        [-33, ty + th * 0.45], [-37, ty + 24], [-35, ty + 7],
      ];
    }
    return raw.map(([px, py]) => [px * bodyMul * k, py]);
  };

  radGroup(ctx, { x, y, scale: ((opts.size ?? 300) / 300) * drawAmt * ageMul, alpha: opts.alpha ?? 1 }, () => {
    if (_lyingOverride === undefined) {
      api.ellipse(shiftX * 0.5, 6, 62 - S.lift * 0.8, 8, { fill: '#000000', stroke: 'none', alpha: 0.12, wobble: 0, hatch: false });
    }

    if (opts.stick) {
      const stKind = opts.stick;
      const isThin = stKind === 'thin';
      const isRound = stKind === 'round';
      const isSide = stKind === 'side';
      const inkCol = R.stroke ?? '#2b2a28';
      const bodyCol = isThin ? inkCol : shirtCol;
      const limbW = isThin ? 8.5 : isRound ? 17 : 15;
      const outlineW = isThin ? 0 : (R.width ?? 3) * 2;
      const drawStickPoly = (pts: Point[], col: string, w: number) => {
        if (outlineW > 0) api.polyline(pts, { stroke: inkCol, width: w + outlineW, wobble: bt });
        api.polyline(pts, { stroke: col, width: w, wobble: bt });
      };
      const drawStickLeg = (sideIdx: 0 | 1) => {
        const lr = sideIdx === 0 ? -1 : 1;
        const rawHipAng = S.hip[sideIdx] * legFoldScale * (1 - E);
        const kneeAng = S.knee[sideIdx] * legFoldScale * (1 - E);
        const spreadX = isSide ? 7 : isRound ? 22 : 16;
        const hipPt: Point = [s(lr * spreadX * (1 - D * 0.72)) + (D > 0 ? shiftX : 0), hipY];
        const splay = isThin && Math.abs(rawHipAng) < 0.14 && D < 0.4 ? -lr * 0.18 : 0;
        const h = -rawHipAng * facing + splay;
        const kn = h - kneeAng * facing;
        let kneePt = adv(hipPt, dirVec(h), thighLen);
        let anklePt = adv(kneePt, dirVec(kn), SHIN);
        if (E > 0 && O) {
          kneePt = [mix(kneePt[0], hipPt[0] + s(THIGH * 0.92), E), mix(kneePt[1], hipPt[1] + 3, E)];
          anklePt = [mix(anklePt[0], kneePt[0] + s(3), E), mix(anklePt[1], -6, E)];
        }
        const legCol = isSide && sideIdx === 0 ? shadeColor(bodyCol, 0.22) : bodyCol;
        const legPts: Point[] = isThin ? [[0, hipY], hipPt, kneePt, anklePt] : [hipPt, kneePt, anklePt];
        drawStickPoly(legPts, legCol, limbW);
        if (!isThin) {
          api.ellipse(anklePt[0] + s(isSide ? 8 : 4), anklePt[1] + 2, isSide ? 14 : 11, 6, {
            fill: isSide ? shadeColor(bodyCol, sideIdx === 0 ? 0.3 : 0.14) : inkCol,
            stroke: inkCol,
            width: 2.2,
            wobble: bt,
          });
        }
      };
      const drawStickArm = (sideIdx: 0 | 1) => {
        const lr = sideIdx === 0 ? -1 : 1;
        const shX = isSide ? s(lr * 6) : s(lr * (isRound ? 34 : 18) * te);
        const sh: Point = [shX, shoulderY + 6];
        const rawArm = S.arm[sideIdx];
        const isRestArm = isThin && Math.abs(rawArm) < 0.28 && D < 0.4;
        const restFlare = isRestArm ? 0.42 : rawArm;
        const uAng = -lr * restFlare * facing;
        const lAng = uAng - lr * (isRestArm ? -0.14 : S.elbow[sideIdx]) * facing;
        let elb = adv(sh, dirVec(uAng), UPPER_ARM);
        let wr = adv(elb, dirVec(lAng), 44);
        const aimAmt = S.aim[sideIdx] * D;
        if (aimAmt > 0) {
          const wrTgt = adv(adv([s(lr * 24), SHOULDER_Y + torsoOffset], dirVec(uAng), UPPER_ARM), dirVec(lAng), 44);
          wrTgt[0] += s(S.ahead[sideIdx] * D);
          wr = [mix(wr[0], wrTgt[0], aimAmt), mix(wr[1], wrTgt[1], aimAmt)];
          elb = bendElbow(sh, wr, elb, aimAmt);
        }
        const armCol = isSide && sideIdx === 0 ? shadeColor(bodyCol, 0.22) : bodyCol;
        const armPts: Point[] = isThin ? [[0, shoulderY + 4], sh, elb, wr] : [sh, elb, wr];
        drawStickPoly(armPts, armCol, isThin ? limbW : limbW * 0.88);
        if (!isThin) {
          api.circle(wr[0], wr[1], limbW * 0.52, { fill: armCol, stroke: inkCol, width: 2.2, wobble: bt });
        }
        hands[sideIdx] = { at: wr, along: Math.atan2(wr[1] - elb[1], wr[0] - elb[0]) };
      };

      drawStickLeg(0);
      torsoGroup(() => drawStickArm(0));

      torsoGroup(() => {
        if (opts.pack) {
          const packCol = opts.pack;
          api.rect(facing < 0 ? 12 : -42, shoulderY + 4, 30, 74, {
            r: 12,
            fill: packCol,
            stroke: inkCol,
            width: 3,
            wobble: bt,
          });
        }
        if (isThin) {
          // Connect neck/spine cleanly to the bottom rim of the head circle (no floating gap)
          drawStickPoly([[0, headY + 35], [0, hipY + 2]], inkCol, limbW);
        } else if (isRound) {
          api.ellipse(0, (shoulderY + hipY) / 2 + 2, 40, 62, fillStroke(bodyCol));
        } else {
          api.ellipse(s(2), (shoulderY + hipY) / 2 + 2, 24, 60, fillStroke(bodyCol));
        }

        radGroup(ctx, { x: s(-D * 6), y: headY + 6, rotate: -leanRad * 0.7 - S.nod * facing * 0.35 }, () => {
          api.circle(0, 0, isRound ? 35 : isThin ? 30 : 31, {
            fill: isThin ? '#fffdf8' : bodyCol,
            stroke: inkCol,
            width: isThin ? 5 : 3.4,
            wobble: bt,
          });
          if (opts.cap) {
            paintPart([[-32, -10], [-30, -28], [-16, -40], [0, -43], [16, -40], [30, -28], [32, -10], [0, -13]], opts.cap, undefined, true);
            paintPart([[s(12), -14], [s(48), -15], [s(54), -10], [s(45), -6], [s(12), -8]], shadeColor(opts.cap, 0.15), undefined, true);
          }
        });
      });

      drawStickLeg(1);
      torsoGroup(() => {
        drawStickArm(1);
        drawHeldProp(api, opts, opts.pose, hands, facing, isThin ? '#fffdf8' : bodyCol, R);
      });
      return;
    }

    if (!hijabCol && opts.hair === 'long') {
      torsoGroup(() =>
        radGroup(ctx, { x: s(-D * 14), y: headY, rotate: -leanRad * 0.8 - S.nod * facing * 0.3 }, () => {
          if (O) {
            paintPart([[-22, -12], [-26, 30], [-24, 84], [0, 90], [24, 84], [26, 30], [-22, -12], [0, -36]], hairCol, undefined, true);
          } else {
            paintPart(
              [[-30, -12], [-36, 30], [-34, 86], [0, 92], [34, 86], [36, 30], [30, -12], [0, -36]],
              hairCol,
              [[18, -10], [34, 30], [32, 84], [14, 88], [22, 30]],
              true,
            );
          }
        }),
      );
    }

    if (jacketCol && !opts.jacketOpen) {
      torsoGroup(() => api.ellipse(s(-D * 14), -234 + torsoOffset, 34 * k, 15, fillStroke(jacketCol)));
    }

    const armsCross = S.cross > 0.5;
    const armsFront = S.front > 0.5;
    if (O || (!armsCross && !armsFront)) torsoGroup(() => drawArm(0));

    if (dressCol) {
      for (const idx of [0, 1] as const) drawLeg(idx, D > 0 || S.sink > 20 ? dressCol : skin);
      const legSep = (S.hip[1] - S.hip[0]) * 6 * (1 - E);
      const flare = ((hasKhimar ? 70 : jacketCol && opts.jacketLong ? 56 : 62) + E * 6) * (1 - D * 0.38);
      const topY = hipY - 16;
      const hemY = -8 - S.lift;
      const wL = s(-33 * k + shiftX);
      const wR = s(33 * k + shiftX);
      const skirt: Point[] = [
        [wL, topY], [wR, topY],
        [s(flare * 0.86 + legSep), hemY - 30], [s(flare + legSep), hemY],
        [s(flare * 0.5 + legSep), hemY + 4], [s(legSep), hemY + 2],
        [s(-flare * 0.5 + legSep), hemY + 4], [s(-flare + legSep), hemY], [s(-flare * 0.86 + legSep), hemY - 30],
      ];
      const skShade: Point[] = [
        [s(14 + shiftX), topY], [wR, topY],
        [s(flare * 0.86 + legSep), hemY - 30], [s(flare + legSep), hemY], [s(flare * 0.42 + legSep), hemY + 3],
      ];
      paintPart(skirt, dressCol, facing === 1 ? skShade : skShade.map(([px, py]) => [px, py]), true);
      api.curve([[s(-4 + shiftX), topY + 30], [s(-12 + legSep * 0.6), (topY + hemY) / 2], [s(-20 + legSep), hemY - 6]], { stroke: shadeColor(dressCol, 0.22), width: 2.4, wobble: bt });
    } else {
      drawLeg(0, pantsCol);
      drawLeg(1, pantsCol);
    }

    torsoGroup(() => {
      const ty = -230 + torsoOffset;
      const th = (isFemale ? 114 : 120) - E * 14;
      api.rect(-10, ty - 22, 20, 28, { fill: skin, stroke: 'none' });
      api.line(-10, ty - 20, -10, ty + 2, R);
      api.line(10, ty - 20, 10, ty + 2, R);

      const dPts = torsoPts(ty, th);
      paintPart(dPts, jacketCol ?? shirtCol, makeShadeStrip(dPts, 12), true);

      if (jacketCol && opts.jacketOpen) {
        paintPart([[X(-14), ty + 1], [X(14), ty + 1], [X(11), ty + th - 3], [X(-11), ty + th - 3]], shirtCol);
        api.line(X(-14), ty + 1, X(-7), ty + 30, R);
        api.line(X(14), ty + 1, X(7), ty + 30, R);
      } else if (jacketCol) {
        api.line(X(0), ty + 4, X(0), ty + th - 3, { ...R, width: 2.4 });
        api.line(X(-9), ty + 4, X(-10), ty + 28, { ...R, width: 2.2 });
        api.line(X(9), ty + 4, X(10), ty + 28, { ...R, width: 2.2 });
      } else if (opts.koko) {
        for (const lr of [-1, 1]) {
          paintPart([[X(lr * 2), ty - 12], [X(lr * 15), ty - 10], [X(lr * 17), ty + 3], [X(lr * 2), ty + 5]], shirtCol);
        }
        api.line(X(-4), ty + 5, X(-4), ty + 50, { ...R, width: 2 });
        api.line(X(4), ty + 5, X(4), ty + 50, { ...R, width: 2 });
        api.line(X(-4), ty + 50, X(4), ty + 50, { ...R, width: 2 });
      } else if (!hijabCol) {
        api.arc(X(0), ty - 2, 11 * k, 0.15 * Math.PI, 0.85 * Math.PI, { ...R, width: 2.4 });
      }

      if (opts.tie && (!jacketCol || opts.jacketOpen)) {
        paintPart([[X(-6), ty + 2], [X(6), ty + 2], [X(4), ty + 12], [X(-4), ty + 12]], opts.tie);
        paintPart(
          [[X(-4), ty + 12], [X(4), ty + 12], [X(9), ty + 62], [X(0), ty + 74], [X(-9), ty + 62]],
          opts.tie,
          [[X(2), ty + 12], [X(4), ty + 12], [X(9), ty + 62], [X(0), ty + 74]],
        );
      }

      if (opts.apron) {
        const apronCol = typeof opts.apron === 'string' ? opts.apron : '#ffffff';
        api.line(X(-14), ty + 2, X(-16), ty + 26, { ...R, width: 2.4 });
        api.line(X(14), ty + 2, X(16), ty + 26, { ...R, width: 2.4 });
        paintPart(
          [[X(-22), ty + 26], [X(22), ty + 26], [X(26), ty + th - 6], [X(34), ty + th + 50 - E * 40], [X(-34), ty + th + 50 - E * 40], [X(-26), ty + th - 6]],
          apronCol,
        );
        api.line(X(-30), ty + th - 8, X(30), ty + th - 8, { ...R, width: 2.2 });
      }

      if (!O && armsCross && !hasKhimar && !armsFront) drawArm(0);

      const farArmAlreadyFront = O || armsFront || (S.elbow[1] < -1.2 && S.arm[1] < 1.2);
      if (!farArmAlreadyFront) drawArm(1);

      if (hasKhimar && hijabCol) {
        const bottomY = -132 + torsoOffset;
        const sway = Math.sin(phaseT * 1.6) * 2 - leanRad * 30;
        const khPts: Point[] = [
          [s(-40), headY + 2], [s(-38), headY - 32], [s(-20), headY - 50], [s(20), headY - 50],
          [s(38), headY - 32], [s(40), headY + 2], [s(54), headY + 50], [s(76 + sway), bottomY - 22],
          [s(70 + sway), bottomY], [s(sway), bottomY + 12], [s(-70 + sway), bottomY], [s(-76 + sway), bottomY - 22], [s(-54), headY + 50],
        ];
        const khMapped: Point[] = D > 0 ? khPts.map(([px, py]) => [px * (1 - D * 0.35) + s(-D * 6), py]) : khPts;
        paintPart(khMapped, hijabCol, makeShadeStrip(khMapped, 16), true);
        api.curve([[s(-14), headY + 46], [s(-18 + sway * 0.5), bottomY - 30], [s(-16 + sway), bottomY + 4]], {
          stroke: shadeColor(hijabCol, -0.18),
          width: 2.2,
          wobble: bt,
        });
      }

      if (!O && armsCross && hasKhimar && !armsFront) drawArm(0);

      // Head (faceless, crisp Satset proportions)
      radGroup(ctx, { x: 0, y: headY, rotate: (S.nod + (age === 'old' ? 0.05 : 0)) * facing, scale: headAgeMul }, () => {
        if (hijabCol) {
          if (!hasKhimar) {
            const hjPts: Point[] = [
              [s(-40), 4], [s(-38), -30], [s(-20), -50], [s(18), -50], [s(38), -30], [s(41), 4],
              [s(44), 40], [s(62), 66], [s(50), 82], [s(0), 90], [s(-50), 82], [s(-62), 66], [s(-44), 40],
            ];
            const hMapped: Point[] = O ? hjPts.map(([px, py]) => [px * 0.86 + s(-6), py]) : hjPts;
            paintPart(hMapped, hijabCol, makeShadeStrip(hMapped, 14), true);
            if (!O) {
              api.curve([[s(-30), 34], [s(-6), 58], [s(26), 52], [s(10), 70], [s(-16), 66]], { ...fillOnly(shadeColor(hijabCol, 0.14)), closed: true });
            }
          }
          if (opts.view === 'back') return;
          const fx = O ? 15 : 3;
          if (opts.niqab) {
            const w = O ? 28 : 44;
            api.rect(s(fx) - w / 2, -17, w, 15, { r: 7, ...fillStroke(skin) });
            const nCol = shadeColor(hijabCol, -0.08);
            const scX = O ? 0.55 : 1;
            const nPts: Point[] = [[s(fx - 28 * scX), 0], [s(fx + 26 * scX), 0], [s(fx + 27 * scX), 60], [s(fx + 28 * scX), 104]];
            for (let m = 1; m < 8; m++) {
              const a = (Math.PI * m) / 8;
              nPts.push([s(fx + Math.cos(a) * 28 * scX), 104 + Math.sin(a) * 14]);
            }
            nPts.push([s(fx - 28 * scX), 104], [s(fx - 29 * scX), 60]);
            paintPart(nPts, nCol);
            return;
          }
          api.ellipse(s(fx), 2, O ? 15 : 22, O ? 26 : 28, fillStroke(skin));
          return;
        }

        if (opts.view === 'back') {
          const hr = opts.hair ?? 'short';
          if (hr === 'long') {
            paintPart([[-32, -20], [-34, 30], [-28, 60], [0, 66], [28, 60], [34, 30], [32, -20], [0, -42]], hairCol, undefined, true);
          }
          api.ellipse(0, -2, 31, 37, fillStroke(hr === 'none' ? skin : hairCol));
          if (hr === 'bun') api.circle(0, -40, 14, fillStroke(hairCol));
          if (peciCol) {
            paintPart([[-35, -9], [-36, -30], [-35, -51], [0, -54], [35, -51], [36, -30], [35, -9], [0, -7]], peciCol);
          } else if (opts.cap) {
            paintPart([[-32, -12], [-31, -30], [-17, -42], [0, -45], [17, -42], [31, -30], [32, -12], [0, -15]], opts.cap, undefined, true);
          }
          return;
        }

        const hr = opts.hair ?? 'short';
        if (hr === 'curly') {
          for (let q = 0; q < 7; q++) {
            api.circle(Math.cos(Math.PI * (1 + q / 6)) * 29 + (O ? s(-7) : 0), Math.sin(Math.PI * (1 + q / 6)) * 29 - 6, 12, fillStroke(hairCol));
          }
          if (O) api.circle(s(-27), 8, 12, fillStroke(hairCol));
        }

        if (!O && !isFemale && hr !== 'curly') {
          for (const lr of [-1, 1]) {
            api.ellipse(lr * 30, 4, 7, 10, fillStroke(skin));
            api.arc(lr * 30, 4, 4, lr > 0 ? -0.5 * Math.PI : 0.5 * Math.PI, lr > 0 ? 0.5 * Math.PI : 1.5 * Math.PI, {
              stroke: shadeColor(skin, 0.3),
              width: 2,
              wobble: bt,
            });
          }
        }

        const facePts: Point[] = [
          [-30, -26], [-30, 4], [-25, 21], [-13, 32], [0, 35], [13, 32],
          [25, 21], [30, 4], [30, -26], [21, -36], [0, -39], [-21, -36],
        ];
        api.curve(facePts, { ...fillOnly(skin), closed: true });
        api.curve([[s(16), -32], [s(29), -10], [s(26), 18], [s(12), 31], [s(21), 8], [s(21), -14]], {
          ...fillOnly(shadeColor(skin, 0.08)),
          closed: true,
        });
        api.curve(facePts, { ...R, closed: true });

        if (O) {
          const sideHair: Point[] = [
            [s(-22), 22], [s(-33), 2], [s(-33), -22], [s(-20), -38], [s(4), -43],
            [s(26), -36], [s(31), -22], [s(14), -25], [s(0), -19], [s(-6), -2], [s(-12), 16],
          ];
          if (hr === 'quiff') {
            paintPart([...sideHair.slice(0, 5), [s(14), -52], [s(36), -46], [s(34), -24], [s(14), -25], [s(0), -19], [s(-6), -2], [s(-12), 16]], hairCol, undefined, true);
          } else if (hr === 'long' || hr === 'bun' || hr === 'short') {
            paintPart(sideHair, hairCol, undefined, true);
          }
          if (hr === 'bun') api.circle(s(-30), -30, 14, fillStroke(hairCol));
        } else {
          if (hr === 'quiff') {
            paintPart([[s(-31), -6], [s(-29), -30], [s(-12), -42], [s(10), -50], [s(32), -44], [s(32), -24], [s(30), -8], [s(18), -22], [s(-4), -24], [s(-22), -18]], hairCol, undefined, true);
          } else if (hr === 'long') {
            paintPart([[s(-32), 10], [s(-30), -24], [s(-12), -38], [s(14), -38], [s(30), -24], [s(32), 10], [s(19), -14], [s(-2), -22], [s(-22), -14]], hairCol, undefined, true);
          } else if (hr !== 'none' && hr !== 'curly') {
            paintPart([[s(-31), 0], [s(-32), -24], [s(-22), -38], [s(0), -42], [s(22), -38], [s(32), -24], [s(31), 0], [s(27), -4], [s(25), -18], [s(10), -24], [s(-10), -24], [s(-25), -18], [s(-27), -4]], hairCol, undefined, true);
          }
          if (hr === 'bun') api.circle(s(-4), -42, 14, fillStroke(hairCol));
        }

        if (peciCol) {
          const pPts: Point[] = [[-35, -9], [-36, -30], [-35, -51], [-30, -53], [0, -54], [30, -53], [35, -51], [36, -30], [35, -9], [0, -7]];
          paintPart(pPts, peciCol, makeShadeStrip(pPts, 12));
          api.ellipse(0, -51, 33, 3, { fill: shadeColor(peciCol, -0.18), stroke: 'none' });
        } else if (opts.cap) {
          paintPart([[-32, -12], [-31, -30], [-17, -42], [0, -45], [17, -42], [31, -30], [32, -12], [0, -15]], opts.cap, undefined, true);
          paintPart([[s(14), -16], [s(46), -17], [s(52), -12], [s(44), -8], [s(14), -10]], shadeColor(opts.cap, 0.15), undefined, true);
        }

        if (opts.glasses) {
          const gCol = typeof opts.glasses === 'string' ? opts.glasses : '#2b2a28';
          if (O) {
            api.circle(s(19), -2, 9, { stroke: gCol, width: 2.6, wobble: bt });
            api.line(s(10), -3, s(-4), -2, { stroke: gCol, width: 2.4, wobble: bt });
          } else {
            for (const lr of [-1, 1]) api.circle(s(4) + lr * 12, -2, 9, { stroke: gCol, width: 2.6, wobble: bt });
            api.line(s(4) - 3, -3, s(4) + 3, -3, { stroke: gCol, width: 2.4, wobble: bt });
          }
        }
      });

      if (!O && armsFront) drawArm(0);
      if (farArmAlreadyFront) drawArm(1);
      drawHeldProp(api, opts, opts.pose, hands, facing, skin, R);
    });
  });
}
