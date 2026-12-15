// Preview and export SFX. Matches Satset Motion's cinematic WebAudio synthesizer
// (stereo panner, convolver reverb, tanh waveshaper) + all classic synth sounds.

export type SfxKind = 'sinematik' | 'klasik';
export type SfxFlavor = 'default' | '8bit' | 'digital' | 'paper' | 'chalk' | 'soft';

export interface SfxPlayOpts {
  kind?: SfxKind;
  flavor?: SfxFlavor;
  recVolume?: number;
  when?: number;
}

const STYLE_FLAVOR: Record<string, SfxFlavor> = {
  retro: '8bit', dither: '8bit', pixelbook: '8bit',
  futuristik: 'digital', uiweb: 'digital', kilat: 'digital', kinetik: 'digital', neongame: 'digital', produk: 'digital',
  kolase: 'paper', papercut: 'paper', arsip: 'paper', ruang: 'paper', edukasi: 'paper', tiket: 'paper', diari: 'paper', relief: 'paper', sobekan: 'paper', robekan: 'paper', 'shared:shsnyy1': 'paper',
  sketsa: 'chalk', kapur: 'chalk', kapurmalam: 'chalk', coretan: 'chalk',
  kuas: 'soft', siluet: 'soft', kolab: 'soft', oneline: 'soft', tenang: 'soft', garis: 'soft', cahaya: 'soft', rasi: 'soft', panduan: 'soft', lentera: 'soft', hitunghari: 'soft', kotamalam: 'soft', garisemas: 'soft', nurmalam: 'soft', meteran: 'soft', sinar: 'soft', petang: 'soft', simulasi: 'soft', maket: 'soft', andai: 'soft', pelita: 'soft', kios: 'soft', situs: 'soft', 'shared:st6rz69': 'soft', 'shared:qy0g85m': 'soft',
};

const FLAVOR_MAP: Record<SfxFlavor, Record<string, [string, number, number]>> = {
  default: {},
  '8bit': { pop: ['blip', 1, 0.8], tick: ['blip', 1.6, 0.45], click: ['blip', 2, 0.6], ding: ['coin', 1, 1], sparkle: ['coin', 1.5, 0.6], tap: ['blip', 0.8, 0.7] },
  digital: { pop: ['beep', 1, 0.9], tick: ['beep', 1.5, 0.4], click: ['beep', 1.25, 0.7], tap: ['beep', 0.8, 0.7] },
  paper: { pop: ['paper', 1, 1], tick: ['paper', 1.4, 0.45], click: ['paper', 1.2, 0.7], thud: ['paper', 0.7, 1] },
  chalk: { tick: ['chalk', 1, 0.55], click: ['chalk', 1.2, 0.8], pop: ['tap', 1, 0.9] },
  soft: { pop: ['drop', 1, 0.8], tick: ['drop', 1.6, 0.35], click: ['drop', 1.3, 0.6], boom: ['thud', 1, 0.8], impact: ['thud', 1, 0.8], kick: ['thud', 1, 0.7] },
};

export function flavorForStyle(styleId?: string): SfxFlavor {
  if (!styleId) return 'default';
  return STYLE_FLAVOR[styleId] ?? 'default';
}

export function remapSfxForFlavor(
  name: string,
  gain: number,
  pitch: number,
  flavor: SfxFlavor,
): { name: string; gain: number; pitch: number; pitchOverridden: boolean } {
  const remapped = FLAVOR_MAP[flavor]?.[name];
  if (!remapped) {
    return { name, gain, pitch, pitchOverridden: false };
  }
  const [nextName, pMul, gMul] = remapped;
  const nextPitch = name === 'tick' ? pMul : (pitch || 1) * pMul;
  return {
    name: nextName,
    gain: gain * gMul,
    pitch: nextPitch,
    pitchOverridden: pMul !== 1,
  };
}

const AMBIENCE_NAMES = new Set([
  'hujan', 'hujan_deras', 'angin', 'keramaian', 'pasar', 'jalan', 'burung',
  'jangkrik', 'ombak', 'sungai', 'api', 'kereta', 'anak', 'kafe', 'kantor',
]);
const REAL_EVENT_NAMES = new Set([
  'petir', 'pintu', 'pintu_buka', 'ketuk', 'langkah', 'lari', 'jantung', 'tepuk',
  'sorak', 'tawa', 'bayi', 'ayam', 'kucing', 'anjing', 'motor', 'mobil', 'klakson',
  'rem', 'jam', 'alarm', 'telepon', 'notif', 'ketik', 'koin', 'kasir', 'tuang',
  'tetes', 'kaca_pecah', 'goreng', 'bel', 'kamera', 'kertas', 'resleting', 'korek',
  'ledakan', 'pukul', 'napas', 'batuk', 'helaan',
]);
const isRealRecording = (name: string) => AMBIENCE_NAMES.has(name) || REAL_EVENT_NAMES.has(name);
const HIT_GAINS: Record<string, number> = {
  heart: 0.75, step: 0.6, tock: 0.5, type: 0.35, paper: 0.35, drop: 0.6, coin: 1,
};
const CINEMATIC_NAMES = new Set(['whoosh', 'boom', 'impact', 'riser', 'braam']);

let sharedAudioCtx: AudioContext | null = null;
let exportDest: MediaStreamAudioDestinationNode | null = null;
const buffers = new Map<string, AudioBuffer | null>();
const loading = new Map<string, Promise<AudioBuffer | null>>();
const activeNodes = new Set<AudioScheduledSourceNode>();

const reverbBufCache = new WeakMap<BaseAudioContext, AudioBuffer>();
const convolverCache = new WeakMap<BaseAudioContext, WeakMap<AudioNode, ConvolverNode>>();
const shortNoiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();
const noiseBufCache = new WeakMap<BaseAudioContext, AudioBuffer>();

function trackNode(node: AudioScheduledSourceNode, track = true) {
  if (!track) return;
  activeNodes.add(node);
  node.onended = () => {
    activeNodes.delete(node);
  };
}

export function stopAllSfx() {
  for (const node of activeNodes) {
    try {
      node.stop();
    } catch {
      // already stopped
    }
  }
  activeNodes.clear();
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctor) sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx?.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function fileFor(name: string, flavor: SfxFlavor = 'default'): string | null {
  if (isRealRecording(name)) return name;
  if (flavor === 'default' && name in HIT_GAINS) return `hit_${name}`;
  return null;
}

function loadFile(file: string): Promise<AudioBuffer | null> {
  const pending = loading.get(file);
  if (pending) return pending;
  const ctx = getCtx();
  if (!ctx) return Promise.resolve(null);
  const task = fetch(`/sfx/${file}.txt`)
    .then((res) => (res.ok ? res.text() : Promise.reject(new Error(String(res.status)))))
    .then((text) => {
      const raw = atob(text.trim());
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      return ctx.decodeAudioData(bytes.buffer.slice(0));
    })
    .then((buffer) => {
      buffers.set(file, buffer);
      return buffer;
    })
    .catch(() => {
      buffers.set(file, null);
      return null;
    });
  loading.set(file, task);
  return task;
}

export function unlockSfx() {
  getCtx();
}

export function primeSfx(names: string[], kind: SfxKind = 'sinematik') {
  if (kind === 'klasik') return;
  for (const name of names) {
    const file = fileFor(name);
    if (file && !buffers.has(file)) loadFile(file).catch(() => {});
  }
}

export function beginExportAudio(): MediaStream | null {
  const ctx = getCtx();
  if (!ctx) return null;
  exportDest = ctx.createMediaStreamDestination();
  return exportDest.stream;
}

export function endExportAudio() {
  exportDest = null;
}

function getReverbBuffer(ctx: BaseAudioContext): AudioBuffer {
  let buf = reverbBufCache.get(ctx);
  if (!buf) {
    const len = Math.floor(ctx.sampleRate * 3);
    buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let seed = ch ? 91 : 17;
      let prev = 0;
      for (let i = 0; i < len; i++) {
        seed = (seed * 16807) % 2147483647;
        const rnd = (seed / 2147483647) * 2 - 1;
        const t = i / ctx.sampleRate;
        const lp = Math.max(0.04, 0.9 * Math.exp(-t * 2.2));
        prev += lp * (rnd - prev);
        const early = t < 0.08 ? (seed % 9 === 0 ? 1.6 : 0.4) : 1;
        data[i] = prev * early * Math.exp(-t * 2.1) * (t < 0.004 ? t / 0.004 : 1);
      }
    }
    reverbBufCache.set(ctx, buf);
  }
  return buf;
}

function getConvolver(ctx: BaseAudioContext, dest: AudioNode): ConvolverNode {
  let map = convolverCache.get(ctx);
  if (!map) {
    map = new WeakMap();
    convolverCache.set(ctx, map);
  }
  let conv = map.get(dest);
  if (!conv) {
    conv = ctx.createConvolver();
    conv.normalize = true;
    conv.buffer = getReverbBuffer(ctx);
    conv.connect(dest);
    map.set(dest, conv);
  }
  return conv;
}

function getNoiseBuffer(ctx: BaseAudioContext, cinematic = false): AudioBuffer {
  const cache = cinematic ? noiseBufCache : shortNoiseCache;
  let buf = cache.get(ctx);
  if (!buf) {
    buf = ctx.createBuffer(1, ctx.sampleRate * (cinematic ? 4 : 1), ctx.sampleRate);
    const data = buf.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < data.length; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 2147483647) * 2 - 1;
    }
    cache.set(ctx, buf);
  }
  return buf;
}

function makeWaveShaper(ctx: BaseAudioContext, drive: number): WaveShaperNode {
  const ws = ctx.createWaveShaper();
  const curve = new Float32Array(1024);
  const denom = Math.tanh(drive) || 1;
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * drive) / denom;
  }
  ws.curve = curve;
  ws.oversample = '2x';
  return ws;
}

function playBuffer(
  ctx: BaseAudioContext,
  dest: AudioNode,
  file: string,
  buffer: AudioBuffer,
  when: number,
  gainVal: number,
  pitch: number,
  track = true,
) {
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.value = Math.min(1.5, Math.max(0.7, pitch));
  const gain = ctx.createGain();
  const isAmbience = AMBIENCE_NAMES.has(file);
  const peak = Math.max(1e-4, gainVal * (isAmbience ? 0.8 : 0.9));
  const dur = isAmbience ? Math.min(6, buffer.duration) : buffer.duration;
  gain.gain.setValueAtTime(isAmbience ? 1e-4 : peak, when);
  if (isAmbience) {
    gain.gain.exponentialRampToValueAtTime(peak, when + 0.3);
    gain.gain.setValueAtTime(peak, when + Math.max(0.35, dur - 0.7));
    gain.gain.exponentialRampToValueAtTime(1e-4, when + dur);
  }
  src.connect(gain);
  gain.connect(dest);
  trackNode(src, track);
  src.start(when);
  src.stop(when + dur / src.playbackRate.value + 0.05);
}

/** Satset Motion's cinematic layered synthesizer (whoosh, boom, impact, riser, braam). */
function playCinematicSynth(
  ctx: BaseAudioContext,
  dest: AudioNode,
  name: string,
  when: number,
  gainVal = 1,
  pitch = 1,
  track = true,
) {
  const s = Math.max(when, ctx.currentTime);
  const c = Math.min(4, Math.max(0.25, pitch));
  const dry = ctx.createGain();
  dry.gain.value = gainVal;
  dry.connect(dest);
  const wet = ctx.createGain();
  wet.gain.value = gainVal;
  wet.connect(getConvolver(ctx, dest));

  const env = (peak: number, atk: number, hold: number, rel: number, revSend: number, pan: number | [number, number] = 0) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, s);
    g.gain.exponentialRampToValueAtTime(Math.max(2e-4, peak), s + atk);
    if (hold) g.gain.setValueAtTime(Math.max(2e-4, peak), s + atk + hold);
    g.gain.exponentialRampToValueAtTime(1e-4, s + atk + hold + rel);
    const panner = ctx.createStereoPanner();
    if (Array.isArray(pan)) {
      panner.pan.setValueAtTime(pan[0], s);
      panner.pan.linearRampToValueAtTime(pan[1], s + atk + hold + rel * 0.6);
    } else {
      panner.pan.value = pan;
    }
    g.connect(panner);
    panner.connect(dry);
    if (revSend) {
      const send = ctx.createGain();
      send.gain.value = revSend;
      panner.connect(send);
      send.connect(wet);
    }
    return g;
  };
  const stopAt = (d: number) => s + d + 0.05;
  const osc = (type: OscillatorType, f0: number, f1: number, fDur: number, dur: number, target: AudioNode, detune = 0) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.detune.value = detune;
    o.frequency.setValueAtTime(Math.max(1, f0 * c), s);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1 * c), s + fDur);
    o.connect(target);
    trackNode(o, track);
    o.start(s);
    o.stop(stopAt(dur));
    return o;
  };
  const noise = (dur: number, target: AudioNode, rate = 1) => {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx, true);
    src.playbackRate.value = rate;
    src.connect(target);
    trackNode(src, track);
    src.start(s, (s * 0.317) % 2);
    src.stop(stopAt(dur));
    return src;
  };
  const filt = (type: BiquadFilterType, freq: number, q = 0.7) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(Math.max(20, freq * c), s);
    f.Q.value = q;
    return f;
  };
  const chain = (...nodes: AudioNode[]) => {
    for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
    return nodes[0];
  };
  const transient = (peak: number, freq = 3000, rev = 0.2) => noise(0.03, chain(filt('highpass', freq), env(peak, 0.001, 0, 0.03, rev)));

  switch (name) {
    case 'whoosh': {
      const dur = 0.85;
      const bp1 = filt('bandpass', 260, 1.1);
      bp1.frequency.exponentialRampToValueAtTime(1900 * c, s + dur * 0.62);
      bp1.frequency.exponentialRampToValueAtTime(420 * c, s + dur);
      noise(dur, chain(bp1, env(0.9, dur * 0.62, 0, dur * 0.38, 0.35, [-0.85, 0.85])));
      const bp2 = filt('bandpass', 600, 9);
      bp2.frequency.exponentialRampToValueAtTime(3200 * c, s + dur * 0.6);
      bp2.frequency.exponentialRampToValueAtTime(900 * c, s + dur);
      noise(dur, chain(bp2, env(0.5, dur * 0.6, 0, dur * 0.4, 0.45, [-0.6, 0.7])));
      osc('sine', 70, 45, dur, dur, env(0.14, dur * 0.6, 0, dur * 0.45, 0));
      break;
    }
    case 'boom':
      transient(0.5, 2500, 0.3);
      osc('sine', 72, 28, 1.4, 1.9, chain(makeWaveShaper(ctx, 1.8), env(0.8, 0.004, 0.05, 1.8, 0)));
      osc('triangle', 170, 58, 0.4, 0.7, chain(makeWaveShaper(ctx, 4), env(0.85, 0.003, 0, 0.6, 0.25)));
      noise(1.6, chain(filt('lowpass', 380, 0.8), makeWaveShaper(ctx, 2.5), env(0.9, 0.01, 0.05, 1.5, 0.35)), 0.6);
      break;
    case 'impact': {
      transient(0.7, 3500, 0.4);
      osc('sine', 65, 32, 0.9, 1.5, chain(makeWaveShaper(ctx, 1.8), env(0.75, 0.003, 0.03, 1.4, 0)));
      osc('triangle', 160, 60, 0.3, 0.5, chain(makeWaveShaper(ctx, 4), env(0.7, 0.002, 0, 0.45, 0.3)));
      noise(0.35, chain(filt('bandpass', 1100, 0.9), env(0.75, 0.002, 0, 0.32, 0.6)));
      const ring = env(0.3, 0.004, 0, 1.6, 0.9, 0);
      for (const [f, det] of [[196, 0], [311, 7], [467, -6], [702, 4], [1088, -3]]) {
        osc('sine', f, f * 0.985, 1.6, 1.7, ring, det);
      }
      noise(1.4, chain(filt('lowpass', 180), env(0.5, 0.01, 0, 1.3, 0.3)), 0.5);
      break;
    }
    case 'riser': {
      const dur = 2.2;
      const hp = filt('highpass', 300, 0.8);
      hp.frequency.exponentialRampToValueAtTime(4500 * c, s + dur);
      noise(dur, chain(hp, env(0.25, dur * 0.95, 0, 0.06, 0.5, [-0.3, 0.3])));
      const lp = filt('lowpass', 300, 3);
      lp.frequency.exponentialRampToValueAtTime(4000 * c, s + dur);
      const lfoGain = ctx.createGain();
      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(3, s);
      lfo.frequency.exponentialRampToValueAtTime(18, s + dur);
      const lfoAmp = ctx.createGain();
      lfoAmp.gain.value = 0.35;
      lfo.connect(lfoAmp);
      lfoAmp.connect(lfoGain.gain);
      trackNode(lfo, track);
      lfo.start(s);
      lfo.stop(stopAt(dur));
      chain(lp, lfoGain, env(0.5, dur * 0.95, 0, 0.06, 0.55));
      for (const [det, pan] of [[-14, -0.7], [0, 0], [14, 0.7]]) {
        const p = ctx.createStereoPanner();
        p.pan.value = pan;
        p.connect(lp);
        osc('sawtooth', 110, 440, dur, dur, p, det);
      }
      break;
    }
    case 'braam': {
      const dur = 2.8;
      const lp = filt('lowpass', 180, 4);
      lp.frequency.exponentialRampToValueAtTime(1500 * c, s + 0.35);
      lp.frequency.exponentialRampToValueAtTime(260 * c, s + dur);
      const out = env(0.8, 0.07, 0.4, 2.33, 0.45);
      chain(lp, makeWaveShaper(ctx, 2.5), out);
      for (const [f, det, pan] of [[55, -9, -0.6], [55, 9, 0.6], [110, 4, -0.3], [82.4, -5, 0.3], [41.2, 0, 0]]) {
        const p = ctx.createStereoPanner();
        p.pan.value = pan;
        p.connect(lp);
        osc('sawtooth', f, f * 0.97, dur, dur, p, det);
      }
      osc('sine', 55, 52, dur, dur, env(0.6, 0.05, 0.4, 2.3, 0));
      break;
    }
  }
}

/** Satset Motion's classic WebAudio synth covering all 38+ SFX names. */
function playSynth(
  ctx: BaseAudioContext,
  dest: AudioNode,
  name: string,
  when: number,
  gainVal: number,
  pitch: number,
  flavor: SfxFlavor = 'default',
  kind: SfxKind = 'sinematik',
  track = true,
) {
  if (kind === 'sinematik' && name !== 'riser' && CINEMATIC_NAMES.has(name) && (flavor === 'default' || flavor === 'digital')) {
    playCinematicSynth(ctx, dest, name, when, gainVal, pitch, track);
    return;
  }
  const c = Math.max(when, ctx.currentTime);
  const l = Math.min(4, Math.max(0.25, pitch));
  const is8bit = flavor === '8bit';
  let outDest: AudioNode = dest;
  let gScale = gainVal;
  if (flavor === 'soft') {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    lp.connect(dest);
    outDest = lp;
    gScale *= 0.8;
  }

  const p = (peak: number, atk: number, rel: number, at = c) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, at);
    g.gain.exponentialRampToValueAtTime(Math.max(2e-4, peak * gScale), at + atk);
    g.gain.exponentialRampToValueAtTime(1e-4, at + atk + rel);
    g.connect(outDest);
    return g;
  };
  const m = (type: OscillatorType, f0: number, f1: number, dur: number, target: AudioNode, at = c) => {
    const o = ctx.createOscillator();
    o.type = is8bit ? 'square' : type;
    o.frequency.setValueAtTime(Math.max(1, f0 * l), at);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1 * l), at + dur);
    if (is8bit) {
      const att = ctx.createGain();
      att.gain.value = 0.45;
      att.connect(target);
      o.connect(att);
    } else {
      o.connect(target);
    }
    trackNode(o, track);
    o.start(at);
    o.stop(at + dur + 0.05);
    return o;
  };
  const h = (dur: number, target: AudioNode, at = c) => {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    src.connect(target);
    trackNode(src, track);
    src.loop = true;
    src.start(at, (at * 0.317) % 0.5);
    src.stop(at + dur + 0.05);
  };
  const g = (type: BiquadFilterType, freq: number, q = 1, at = c) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(Math.max(20, freq * l), at);
    f.Q.value = q;
    return f;
  };
  const fEnv = (type: BiquadFilterType, freq: number, q: number, peak: number, atk: number, rel: number, at = c) => {
    const flt = g(type, freq, q, at);
    flt.connect(p(peak, atk, rel, at));
    return flt;
  };

  switch (name) {
    case 'pop':
      m('sine', 700, 160, 0.12, p(0.55, 0.004, 0.13));
      break;
    case 'tick':
      m('triangle', 1900, 1500, 0.04, p(0.16, 0.002, 0.045));
      break;
    case 'click':
      h(0.03, fEnv('highpass', 2500, 1, 0.35, 0.001, 0.03));
      break;
    case 'whoosh':
    case 'swish': {
      const dur = name === 'whoosh' ? 0.38 : 0.2;
      const bp = g('bandpass', 300, 0.9);
      bp.frequency.exponentialRampToValueAtTime((name === 'whoosh' ? 2600 : 4200) * l, c + dur * 0.55);
      bp.frequency.exponentialRampToValueAtTime(700 * l, c + dur);
      bp.connect(p(name === 'whoosh' ? 0.5 : 0.32, dur * 0.5, dur * 0.5));
      h(dur, bp);
      break;
    }
    case 'boom':
    case 'braam':
      m('sine', 130, 38, 0.4, p(0.85, 0.005, 0.42));
      h(0.14, fEnv('lowpass', 260, 1, 0.4, 0.003, 0.12));
      break;
    case 'ding':
    case 'chime':
      m('sine', 1320, 1310, 0.9, p(0.28, 0.003, 0.9));
      m('sine', 1980, 1975, 0.6, p(0.12, 0.003, 0.6));
      break;
    case 'sparkle':
      for (let i = 0; i < 5; i++) {
        const at = c + i * 0.055;
        const fr = 2200 + ((i * 397) % 5) * 420;
        m('sine', fr, fr, 0.22, p(0.13, 0.004, 0.22, at), at);
      }
      break;
    case 'rise': {
      const bp = g('bandpass', 200, 1.2);
      bp.frequency.exponentialRampToValueAtTime(4500 * l, c + 0.75);
      bp.connect(p(0.45, 0.72, 0.08));
      h(0.8, bp);
      m('sawtooth', 180, 720, 0.78, p(0.06, 0.72, 0.08));
      break;
    }
    case 'thud':
      m('sine', 95, 42, 0.22, p(0.8, 0.003, 0.22));
      h(0.08, fEnv('lowpass', 400, 1, 0.35, 0.002, 0.07));
      break;
    case 'boing': {
      const base = m('sine', 260, 520, 0.38, p(0.4, 0.005, 0.38));
      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      vib.frequency.value = 18;
      vibG.gain.value = 40 * l;
      vib.connect(vibG);
      vibG.connect(base.frequency);
      trackNode(vib, track);
      vib.start(c);
      vib.stop(c + 0.45);
      break;
    }
    case 'tap':
      m('sine', 420, 220, 0.06, p(0.4, 0.002, 0.07));
      h(0.02, fEnv('bandpass', 1800, 1.5, 0.2, 0.001, 0.02));
      break;
    case 'coin':
      m('triangle', 1976, 1976, 0.07, p(0.22, 0.002, 0.07));
      m('triangle', 2637, 2637, 0.38, p(0.22, 0.002, 0.38, c + 0.07), c + 0.07);
      break;
    case 'cash':
      h(0.05, fEnv('bandpass', 3000, 2, 0.35, 0.001, 0.05));
      m('sine', 2093, 2093, 0.7, p(0.2, 0.002, 0.7, c + 0.08), c + 0.08);
      m('sine', 3136, 3136, 0.5, p(0.14, 0.002, 0.5, c + 0.08), c + 0.08);
      for (let i = 0; i < 4; i++) h(0.02, fEnv('bandpass', 5500, 4, 0.12, 0.001, 0.02, c + 0.1 + i * 0.035), c + 0.1 + i * 0.035);
      break;
    case 'type':
      h(0.025, fEnv('bandpass', 2400, 1.2, 0.4, 0.001, 0.025));
      m('triangle', 320, 180, 0.03, p(0.18, 0.001, 0.03));
      break;
    case 'shutter':
      h(0.04, fEnv('bandpass', 2200, 1, 0.5, 0.001, 0.04));
      h(0.05, fEnv('bandpass', 1500, 1, 0.4, 0.001, 0.05, c + 0.07), c + 0.07);
      break;
    case 'heart':
      m('sine', 70, 45, 0.12, p(0.9, 0.005, 0.12));
      m('sine', 62, 40, 0.12, p(0.65, 0.005, 0.12, c + 0.2), c + 0.2);
      break;
    case 'tock':
      m('sine', 950, 760, 0.05, p(0.35, 0.001, 0.06));
      h(0.03, fEnv('bandpass', 1200, 3, 0.2, 0.001, 0.03));
      break;
    case 'rocket': {
      const lp = g('lowpass', 250, 0.8);
      lp.frequency.exponentialRampToValueAtTime(1400 * l, c + 1.1);
      lp.connect(p(0.6, 0.25, 1));
      h(1.3, lp);
      m('sawtooth', 55, 110, 1.2, p(0.12, 0.2, 1));
      break;
    }
    case 'notify':
      m('sine', 880, 880, 0.09, p(0.25, 0.003, 0.09));
      m('sine', 1320, 1320, 0.25, p(0.25, 0.003, 0.25, c + 0.09), c + 0.09);
      break;
    case 'drop':
      m('sine', 1300, 320, 0.09, p(0.35, 0.002, 0.11));
      break;
    case 'paper':
      h(0.07, fEnv('bandpass', 3200, 0.7, 0.3, 0.004, 0.07));
      h(0.09, fEnv('bandpass', 2400, 0.7, 0.22, 0.004, 0.09, c + 0.06), c + 0.06);
      break;
    case 'chalk': {
      const bp = g('bandpass', 3800, 6);
      const env = p(0.35, 0.01, 0.22);
      const mod = ctx.createGain();
      mod.gain.value = 0.5;
      const sq = ctx.createOscillator();
      const sqG = ctx.createGain();
      sq.type = 'square';
      sq.frequency.value = 38;
      sqG.gain.value = 0.5;
      sq.connect(sqG);
      sqG.connect(mod.gain);
      trackNode(sq, track);
      sq.start(c);
      sq.stop(c + 0.3);
      bp.connect(mod);
      mod.connect(env);
      h(0.25, bp);
      break;
    }
    case 'beep':
      m('sine', 1500, 1500, 0.07, p(0.22, 0.002, 0.07));
      m('sine', 2250, 2250, 0.05, p(0.08, 0.002, 0.05));
      break;
    case 'blip':
      m('square', 660, 1320, 0.07, p(0.22, 0.001, 0.08));
      break;
    case 'laser':
      m('sawtooth', 1800, 180, 0.25, p(0.18, 0.002, 0.26));
      break;
    case 'impact':
      m('sine', 140, 34, 0.55, p(0.75, 0.004, 0.55));
      h(0.25, fEnv('lowpass', 900, 0.8, 0.4, 0.002, 0.24));
      h(0.03, fEnv('highpass', 3000, 1, 0.35, 0.001, 0.03));
      break;
    case 'kick':
      m('sine', 160, 45, 0.28, p(1, 0.002, 0.28));
      m('triangle', 900, 200, 0.02, p(0.25, 0.001, 0.02));
      break;
    case 'riser': {
      const bp = g('bandpass', 300, 1.4);
      bp.frequency.exponentialRampToValueAtTime(6000 * l, c + 0.9);
      bp.connect(p(0.4, 0.85, 0.06));
      h(0.95, bp);
      m('sawtooth', 120, 960, 0.9, p(0.07, 0.85, 0.06));
      m('sine', 240, 1920, 0.9, p(0.08, 0.85, 0.06));
      break;
    }
    case 'swipe': {
      const bp = g('bandpass', 1200, 1.1);
      bp.frequency.exponentialRampToValueAtTime(5200 * l, c + 0.14);
      bp.connect(p(0.9, 0.03, 0.15));
      h(0.2, bp);
      break;
    }
    case 'whip':
      h(0.1, fEnv('bandpass', 1800, 0.8, 0.2, 0.06, 0.04));
      h(0.04, fEnv('highpass', 2600, 1, 0.6, 0.001, 0.04, c + 0.09), c + 0.09);
      break;
    case 'glitch':
      for (let i = 0; i < 7; i++) {
        const at = c + i * 0.034;
        const fr = [220, 1760, 440, 2960, 330, 1320, 880][i];
        m('square', fr, fr * 0.94, 0.025, p(0.12, 0.001, 0.025, at), at);
        if (i % 2 === 0) h(0.02, fEnv('highpass', 2000, 1, 0.18, 0.001, 0.02, at), at);
      }
      break;
    case 'stamp':
      m('sine', 110, 48, 0.16, p(0.85, 0.002, 0.16));
      h(0.06, fEnv('lowpass', 1600, 1, 0.45, 0.001, 0.06));
      h(0.05, fEnv('bandpass', 3000, 1, 0.18, 0.001, 0.05, c + 0.04), c + 0.04);
      break;
    case 'snap':
      h(0.025, fEnv('highpass', 2800, 1.2, 0.6, 0.0008, 0.025));
      m('triangle', 2100, 1600, 0.02, p(0.18, 0.0008, 0.02));
      break;
    case 'clap':
      for (const dt of [0, 0.011, 0.023]) h(0.02, fEnv('bandpass', 1400, 1.4, 1.2, 0.001, 0.015, c + dt), c + dt);
      h(0.14, fEnv('bandpass', 1300, 1, 0.7, 0.003, 0.13, c + 0.03), c + 0.03);
      break;
    case 'bubble':
      m('sine', 280, 950, 0.09, p(0.4, 0.004, 0.1));
      break;
    case 'slide': {
      const base = m('sine', 420, 1500, 0.5, p(0.28, 0.04, 0.48));
      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      vib.frequency.value = 7;
      vibG.gain.value = 18 * l;
      vib.connect(vibG);
      vibG.connect(base.frequency);
      trackNode(vib, track);
      vib.start(c);
      vib.stop(c + 0.55);
      break;
    }
    case 'scratch': {
      const bp = g('bandpass', 700, 3);
      bp.frequency.exponentialRampToValueAtTime(2600 * l, c + 0.12);
      bp.frequency.exponentialRampToValueAtTime(500 * l, c + 0.3);
      bp.connect(p(1.6, 0.01, 0.3));
      h(0.32, bp);
      break;
    }
    case 'buzzer': {
      const lp = g('lowpass', 1100, 1);
      lp.connect(p(0.32, 0.01, 0.42));
      m('square', 140, 136, 0.42, lp);
      m('square', 147, 143, 0.42, lp);
      break;
    }
    case 'correct':
      m('sine', 880, 880, 0.12, p(0.26, 0.003, 0.14));
      m('sine', 1318, 1318, 0.3, p(0.26, 0.003, 0.3, c + 0.1), c + 0.1);
      m('sine', 2636, 2636, 0.25, p(0.06, 0.003, 0.25, c + 0.1), c + 0.1);
      break;
    case 'tada':
      [523, 659, 784, 1046].forEach((fr, idx) => {
        const at = c + idx * 0.07;
        const dur = idx === 3 ? 0.7 : 0.2;
        m('triangle', fr, fr, dur, p(0.22, 0.004, dur, at), at);
        m('sine', fr * 2, fr * 2, dur, p(0.07, 0.004, dur, at), at);
      });
      break;
    case 'magic':
      for (let i = 0; i < 9; i++) {
        const at = c + i * 0.045;
        const fr = 1046 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][i] / 12);
        m('sine', fr, fr, 0.3, p(0.11, 0.003, 0.3, at), at);
      }
      h(0.5, fEnv('highpass', 6000, 0.7, 0.06, 0.1, 0.4));
      break;
    case 'step':
      h(0.07, fEnv('lowpass', 700, 1, 0.5, 0.002, 0.07));
      m('sine', 95, 60, 0.06, p(0.35, 0.002, 0.06));
      break;
    case 'pageflip': {
      const bp = g('bandpass', 2800, 0.9);
      const env = p(1, 0.02, 0.24);
      const mod = ctx.createGain();
      mod.gain.value = 0.5;
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.frequency.value = 26;
      lfoG.gain.value = 0.5;
      lfo.connect(lfoG);
      lfoG.connect(mod.gain);
      trackNode(lfo, track);
      lfo.start(c);
      lfo.stop(c + 0.3);
      bp.connect(mod);
      mod.connect(env);
      h(0.28, bp);
      break;
    }
    default:
      m('sine', 700, 160, 0.12, p(0.45, 0.004, 0.12));
      break;
  }
}

export function scheduleSfxToContext(
  ctx: BaseAudioContext,
  dest: AudioNode,
  shots: Array<{ name: string; time: number; gain: number; pitch: number; alreadyRemapped?: boolean }>,
  opts: { kind?: SfxKind; flavor?: SfxFlavor; volume?: number; recVolume?: number; track?: boolean } = {},
) {
  const kind = opts.kind ?? 'sinematik';
  const flavor = opts.flavor ?? 'default';
  const vol = opts.volume ?? 0.6;
  const recVol = opts.recVolume ?? 1;
  const track = opts.track ?? false;
  if (vol <= 0) return;

  for (const shot of shots) {
    let finalName = shot.name;
    let finalPitch = shot.pitch || 1;
    let finalGain = Math.min(0.95, shot.gain * vol);
    if (!shot.alreadyRemapped) {
      const remapped = FLAVOR_MAP[flavor]?.[shot.name];
      if (remapped) {
        finalName = remapped[0];
        finalPitch = shot.name === 'tick' ? remapped[1] : (shot.pitch || 1) * remapped[1];
        finalGain *= remapped[2];
      }
    }
    if (finalGain <= 0) continue;
    const when = Math.max(0, shot.time);
    const file = kind === 'klasik' ? null : fileFor(finalName, flavor);
    const ready = file ? buffers.get(file) : null;
    if (ready && file) {
      const recGain = file === finalName ? finalGain * recVol : finalGain * (HIT_GAINS[finalName] ?? 0.7);
      playBuffer(ctx, dest, file, ready, when, recGain, finalPitch, track);
    } else if (file && file === finalName) {
      // Real recording not yet loaded: skip instead of playing a synthetic fallback
      continue;
    } else if (finalName === 'riser' && (flavor === 'default' || flavor === 'digital')) {
      continue;
    } else {
      playSynth(ctx, dest, finalName, when, finalGain, finalPitch, flavor, kind, track);
    }
  }
}

export async function preloadSfxBuffers(
  names: string[],
  kind: SfxKind = 'sinematik',
  flavor: SfxFlavor = 'default',
): Promise<void> {
  if (kind === 'klasik') return;
  const tasks: Promise<unknown>[] = [];
  for (const name of new Set(names)) {
    const remapped = FLAVOR_MAP[flavor]?.[name];
    const finalName = remapped ? remapped[0] : name;
    const file = fileFor(finalName, flavor);
    if (file && !buffers.has(file)) tasks.push(loadFile(file).catch(() => null));
  }
  await Promise.all(tasks);
}

export const scheduleSfxInContext = scheduleSfxToContext;

export function playSfx(name: string, gainVal = 0.25, pitch = 1, opts: SfxPlayOpts = {}) {
  const ctx = getCtx();
  if (!ctx || gainVal <= 0) return;
  const dest = exportDest ?? ctx.destination;
  const when = Math.max(ctx.currentTime, opts.when ?? ctx.currentTime);
  const kind = opts.kind ?? 'sinematik';
  const flavor = opts.flavor ?? 'default';
  const remapped = FLAVOR_MAP[flavor]?.[name];
  const finalName = remapped ? remapped[0] : name;
  const finalPitch = remapped && name === 'tick' ? remapped[1] : (pitch || 1) * (remapped?.[1] ?? 1);
  const finalGain = gainVal * (remapped ? remapped[2] : 1);
  const file = kind === 'klasik' ? null : fileFor(finalName, flavor);
  if (file) {
    if (!buffers.has(file)) loadFile(file).catch(() => {});
    const ready = buffers.get(file);
    if (ready) {
      const recGain = file === finalName ? finalGain * (opts.recVolume ?? 1) : finalGain * (HIT_GAINS[finalName] ?? 0.7);
      playBuffer(ctx, dest, file, ready, when, recGain, finalPitch);
      return;
    }
    if (file === finalName) return;
  }
  if (finalName === 'riser' && (flavor === 'default' || flavor === 'digital')) return;
  playSynth(ctx, dest, finalName, when, finalGain, finalPitch, flavor, kind);
}

/** Schedule the entire SFX timeline immediately against Web Audio hardware time (exact Satset Motion `$n` pattern). */
export type SfxPlaybackHandle = (() => void) & {
  restart: (atSec: number) => void;
};

export function startSfxPlayback(
  shots: Array<{ name: string; time: number; gain: number; pitch: number; alreadyRemapped?: boolean }>,
  position: () => number,
  opts: SfxPlayOpts & { volume: number; manualLoop?: boolean },
): SfxPlaybackHandle {
  const noop = Object.assign(() => {}, { restart: () => {} });
  if (!shots.length || opts.volume <= 0) return noop;
  const ctx = getCtx();
  if (!ctx) return noop;
  const kind = opts.kind ?? 'sinematik';
  const flavor = opts.flavor ?? 'default';
  const recVol = opts.recVolume ?? 1;
  let disposed = false;
  let bus: GainNode | undefined;
  let lastT = position();
  let timer: ReturnType<typeof setInterval> | undefined;

  const fadeOutAndDisconnect = (oldBus?: GainNode) => {
    if (!oldBus) return;
    try {
      const now = ctx.currentTime;
      oldBus.gain.cancelScheduledValues(now);
      oldBus.gain.setValueAtTime(Math.max(0.0001, oldBus.gain.value), now);
      oldBus.gain.linearRampToValueAtTime(0.0001, now + 0.045);
      window.setTimeout(() => {
        try {
          oldBus.disconnect();
        } catch {
          // already disconnected
        }
      }, 65);
    } catch {
      try {
        oldBus.disconnect();
      } catch {
        // ignore
      }
    }
  };

  const scheduleFrom = (startSec: number) => {
    if (disposed) return;
    const prevBus = bus;
    fadeOutAndDisconnect(prevBus);
    bus = ctx.createGain();
    bus.gain.value = Math.max(0, Math.min(2, opts.volume));
    bus.connect(ctx.destination);
    const localBus = bus;
    const audioStart = ctx.currentTime + 0.015;
    lastT = startSec;

    for (const shot of shots) {
      if (shot.time < startSec - 0.01) continue;
      let finalName = shot.name;
      let finalPitch = shot.pitch || 1;
      let finalGain = Math.min(0.95, shot.gain);
      if (!shot.alreadyRemapped) {
        const remapped = FLAVOR_MAP[flavor]?.[shot.name];
        if (remapped) {
          finalName = remapped[0];
          finalPitch = shot.name === 'tick' ? remapped[1] : (shot.pitch || 1) * remapped[1];
          finalGain *= remapped[2];
        }
      }
      if (finalGain <= 0) continue;
      const scheduledAt = audioStart + (shot.time - startSec);
      const file = kind === 'klasik' ? null : fileFor(finalName, flavor);
      if (file && !buffers.has(file)) {
        // Load asynchronously per-file without delaying t=0 synth/opening sounds!
        void loadFile(file).then((buf) => {
          if (disposed || bus !== localBus) return;
          if (ctx.currentTime - scheduledAt > 0.6) return;
          if (buf) {
            const g = file === finalName ? finalGain * recVol : finalGain * (HIT_GAINS[finalName] ?? 0.7);
            playBuffer(ctx, localBus, file, buf, Math.max(ctx.currentTime, scheduledAt), g, finalPitch, true);
          } else if (file !== finalName) {
            playSynth(ctx, localBus, finalName, Math.max(ctx.currentTime, scheduledAt), finalGain, finalPitch, flavor, kind, true);
          }
        });
      } else {
        scheduleSfxToContext(
          ctx,
          localBus,
          [
            {
              name: finalName,
              gain: finalGain,
              pitch: finalPitch,
              time: Math.max(ctx.currentTime, scheduledAt),
              alreadyRemapped: true,
            },
          ],
          {
            ...opts,
            volume: 1,
            track: true,
          },
        );
      }
    }
  };

  scheduleFrom(lastT);
  if (!opts.manualLoop) {
    // Only re-schedule on explicit loop-back (t jumped backwards)
    timer = setInterval(() => {
      if (disposed) return;
      const cur = position();
      if (Number.isFinite(cur) && cur < lastT - 0.5) {
        scheduleFrom(cur);
      }
      lastT = cur;
    }, 150);
  }

  const stop = (() => {
    disposed = true;
    if (timer) clearInterval(timer);
    fadeOutAndDisconnect(bus);
    bus = undefined;
  }) as SfxPlaybackHandle;
  stop.restart = (atSec: number) => {
    if (!disposed) scheduleFrom(atSec);
  };
  return stop;
}
