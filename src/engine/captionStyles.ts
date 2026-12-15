// Caption looks used by the preview and the style cards.
// Names and timing follow the Satset subtitle set.

export const CAPTION_STYLES = [
  { id: 'tangan', label: 'Tulisan Tangan', hint: 'kecil, kata ditulis seperti pena + coretan di kata kunci' },
  { id: 'ketik', label: 'Mesin Ketik', hint: 'huruf per huruf dengan kursor berkedip' },
  { id: 'sorot', label: 'Sorot Kata', hint: 'kalimat utuh, penanda oranye meluncur ke kata yang diucapkan' },
  { id: 'stiker', label: 'Stiker Kertas', hint: 'baris di atas strip kertas yang ditempel, kata kunci dilingkari' },
  { id: 'pop', label: 'Pop Tebal', hint: 'besar dan tebal, kata meletup satu per satu' },
  { id: 'karaoke', label: 'Karaoke', hint: 'kalimat utuh samar, kata terisi warna saat diucapkan' },
  { id: 'kotak', label: 'Kotak Putih', hint: 'ala TikTok: teks hitam di atas kotak putih yang tumbuh per kata' },
  { id: 'gelap', label: 'Kotak Gelap', hint: 'panel gelap, kata menyala putih saat diucapkan, kata kunci berwarna' },
  { id: 'glitch', label: 'Glitch', hint: 'tebal dengan bayangan cyan & magenta yang bergetar saat kata muncul' },
  { id: 'panduan', label: 'Panduan Atas', hint: 'di atas layar, kata muncul satu per satu, kata terbaru tebal putih, kata kunci dibingkai garis kuning' },
  { id: 'elegan', label: 'Elegan Atas', hint: 'di atas layar, huruf miring tipis, kata kunci tebal, muncul pelan' },
  { id: 'satu', label: 'Satu Kata', hint: 'satu kata besar di tengah, ganti mengikuti suara' },
  { id: 'neon', label: 'Neon', hint: 'papan gelap dengan kata menyala berkedip saat muncul' },
  { id: 'selotip', label: 'Kartu Selotip', hint: 'kartu kertas krem berselotip kuning, kata kunci distabilo kuning' },
  { id: 'garis', label: 'Garis Bawah', hint: 'kapital bersih tanpa panel, kata kunci lebih tegas dengan garis bawah warna aksen' },
  { id: 'redup', label: 'Karaoke Redup', hint: 'rata tengah tanpa panel, kalimat menunggu redup, kata menjadi putih saat diucapkan' },
  { id: 'off', label: 'Tanpa Subtitle', hint: 'video tanpa teks, hanya ilustrasi dan suara' },
] as const;

export type CaptionId = (typeof CAPTION_STYLES)[number]['id'];

const LEGACY: Record<string, CaptionId> = {
  pill: 'gelap',
  bold: 'pop',
  minimal: 'garis',
  outline: 'garis',
  retro: 'ketik',
  editorial: 'elegan',
  mesin: 'ketik',
  tulisan: 'tangan',
  'kotak-putih': 'kotak',
  'kotak-gelap': 'gelap',
  'pill-dark': 'gelap',
  'counter-pill': 'gelap',
  'satu-kata': 'satu',
  kartu: 'selotip',
  'serif-italic': 'elegan',
  'serif-elegant': 'elegan',
  handwritten: 'tangan',
  'handwritten-big': 'tangan',
  'chalk-hand': 'tangan',
  'caps-clean': 'garis',
  'minimal-sans': 'garis',
  'mono-tag': 'ketik',
  typewriter: 'ketik',
  'mono-caps': 'ketik',
  'plate-label': 'ketik',
  'chip-label': 'selotip',
  'label kertas sobek, kata kunci distabilo': 'stiker',
  'karaoke kata per kata, aksen oranye': 'karaoke',
};

const SCALE: Record<CaptionId, number> = {
  pop: 0.62, tangan: 0.8, ketik: 0.9, sorot: 0.8, stiker: 0.85, karaoke: 0.75,
  gelap: 0.75, glitch: 0.75, elegan: 0.9, panduan: 0.9, selotip: 0.9, garis: 0.8,
  redup: 0.9, kotak: 0.8, satu: 0.6, neon: 0.8, off: 0.8,
};

const POP = '"Baloo 2", "Trebuchet MS", system-ui, sans-serif';
const HAND = '"Patrick Hand", "Segoe Print", "Comic Sans MS", cursive';
const MONO = '"Courier New", ui-monospace, monospace';
const SERIF = 'Georgia, "Times New Roman", serif';
const INK = '#1f1a17';
const ACCENT = '#ff6a13';

interface FontDef { family: string; weight: number }
const F_DEFS: Record<string, FontDef> = {
  baloo: { family: '"Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif', weight: 800 },
  patrick: { family: '"Patrick Hand", "Comic Sans MS", cursive', weight: 400 },
  jakarta: { family: '"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif', weight: 800 },
  bricolage: { family: '"Bricolage Grotesque", "Arial Black", sans-serif', weight: 800 },
  archivo: { family: '"Archivo Black", "Arial Black", sans-serif', weight: 400 },
  poppins: { family: '"Poppins", "Segoe UI", sans-serif', weight: 800 },
  montserrat: { family: '"Montserrat", "Segoe UI", sans-serif', weight: 900 },
  rubik: { family: '"Rubik", "Segoe UI", sans-serif', weight: 800 },
  bebas: { family: '"Bebas Neue", Impact, sans-serif', weight: 400 },
  anton: { family: '"Anton", Impact, sans-serif', weight: 400 },
  fredoka: { family: '"Fredoka", "Arial Rounded MT Bold", sans-serif', weight: 700 },
  lilita: { family: '"Lilita One", "Arial Rounded MT Bold", sans-serif', weight: 400 },
  bangers: { family: '"Bangers", Impact, sans-serif', weight: 400 },
  marker: { family: '"Permanent Marker", "Comic Sans MS", cursive', weight: 400 },
  caveat: { family: '"Caveat", "Comic Sans MS", cursive', weight: 700 },
  space: { family: '"Space Grotesk", "Segoe UI", sans-serif', weight: 700 },
  chakra: { family: '"Chakra Petch", "Segoe UI", sans-serif', weight: 700 },
  playfair: { family: '"Playfair Display", Georgia, serif', weight: 900 },
  barlow: { family: '"Barlow Condensed", "Arial Narrow", sans-serif', weight: 700 },
  spacemono: { family: '"Space Mono", "Courier New", monospace', weight: 700 },
  silkscreen: { family: '"Silkscreen", "Courier New", monospace', weight: 700 },
  pixel: { family: '"Press Start 2P", monospace', weight: 400 },
};

const STYLE_FONTS: Record<string, [string, string]> = {
  modern: ['poppins', 'poppins'], futuristik: ['chakra', 'chakra'], popart: ['lilita', 'fredoka'],
  kolase: ['rubik', 'caveat'], papercut: ['fredoka', 'caveat'], dither: ['silkscreen', 'spacemono'],
  kuas: ['playfair', 'playfair'], arsip: ['playfair', 'playfair'], sketsa: ['marker', 'caveat'],
  siluet: ['playfair', 'playfair'], monofilm: ['bebas', 'spacemono'], kolab: ['jakarta', 'caveat'],
  kilat: ['jakarta', 'jakarta'], retro: ['anton', 'anton'], blueprint: ['space', 'space'],
  kapur: ['caveat', 'caveat'], isometrik: ['rubik', 'rubik'], uiweb: ['jakarta', 'jakarta'],
  oneline: ['playfair', 'caveat'], infopop: ['bricolage', 'bricolage'], tenang: ['jakarta', 'jakarta'],
  kinetik: ['barlow', 'spacemono'], neongame: ['archivo', 'spacemono'], pitch: ['jakarta', 'spacemono'],
  carakerja: ['jakarta', 'spacemono'], diorama: ['rubik', 'spacemono'], aurora: ['bricolage', 'jakarta'],
  pixelbook: ['pixel', 'pixel'], reel: ['anton', 'spacemono'], ruang: ['lilita', 'caveat'],
  produk: ['poppins', 'poppins'], heboh: ['anton', 'bricolage'], edukasi: ['fredoka', 'rubik'],
  garis: ['montserrat', 'spacemono'], cahaya: ['poppins', 'poppins'], rasi: ['playfair', 'jakarta'],
  belah: ['archivo', 'jakarta'], tiket: ['bricolage', 'spacemono'], panduan: ['poppins', 'spacemono'],
  lentera: ['jakarta', 'spacemono'], hitunghari: ['jakarta', 'spacemono'], kapurmalam: ['playfair', 'playfair'],
  kotamalam: ['jakarta', 'spacemono'], garisemas: ['poppins', 'spacemono'], nurmalam: ['playfair', 'jakarta'],
  meteran: ['poppins', 'playfair'], sinar: ['playfair', 'jakarta'], petang: ['jakarta', 'spacemono'],
  diari: ['patrick', 'jakarta'], relief: ['barlow', 'jakarta'], simulasi: ['jakarta', 'spacemono'],
  sobekan: ['spacemono', 'jakarta'], maket: ['poppins', 'baloo'], andai: ['poppins', 'spacemono'],
  coretan: ['jakarta', 'patrick'], robekan: ['caveat', 'caveat'], pelita: ['jakarta', 'playfair'],
  kios: ['jakarta', 'spacemono'], situs: ['jakarta', 'spacemono'],
};

export function resolveCaptionStyle(id: string | undefined | null): CaptionId {
  if (!id) return 'pop';
  if (CAPTION_STYLES.some((style) => style.id === id)) return id as CaptionId;
  const normalized = id.trim().toLowerCase();
  if (CAPTION_STYLES.some((style) => style.id === normalized)) return normalized as CaptionId;
  return LEGACY[id] ?? LEGACY[normalized] ?? 'pop';
}

export function captionScaleOf(id: string | undefined, stored?: number): number {
  if (stored && stored > 0) return stored;
  return SCALE[resolveCaptionStyle(id)] ?? 0.8;
}

export interface CaptionWord {
  word: string;
  start: number;
  end: number;
}

export interface CaptionDrawOpts {
  w: number;
  h: number;
  text: string;
  emphasis?: string;
  time: number;
  duration?: number;
  pace?: 'energik' | 'santai';
  accent?: string;
  ratio?: '9:16' | '16:9' | '1:1' | '3:4';
  words?: CaptionWord[];
  styleId?: string;
  lookId?: string;
  wordsPerLine?: number;
  scale?: number;
  width?: number;
  yPos?: number;
  x?: number;
  y?: number;
  rotate?: number;
  font?: string;
  night?: boolean;
}

interface Placed {
  word: string;
  index: number;
  start: number;
  end: number;
  emph: boolean;
  x: number;
  y: number;
  width: number;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOut(v: number) {
  const u = clamp01(v);
  return 1 - (1 - u) ** 3;
}

function back(v: number) {
  const u = clamp01(v);
  return 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2;
}

// Damped kinetic impact shake ("getar") matching Satset Motion word hit feel
function hitShake(ageSec: number, amp = 5, decay = 16, freq = 78): { dx: number; dy: number; rot: number } {
  if (ageSec < 0 || ageSec > 0.32) return { dx: 0, dy: 0, rot: 0 };
  const env = Math.exp(-ageSec * decay);
  return {
    dx: Math.sin(ageSec * freq) * amp * env,
    dy: Math.cos(ageSec * freq * 1.27) * amp * 0.55 * env,
    rot: Math.sin(ageSec * freq * 0.85) * 0.035 * env,
  };
}

// Stepped hand-drawn boil (8fps) for paper/sticker/hand styles
function handJitter(time: number, seed: number, amp = 1.4): { dx: number; dy: number } {
  const step = Math.floor(time * 8);
  const a = Math.sin(step * 12.9898 + seed * 78.233) * 43758.5453;
  const b = Math.sin(step * 4.1414 + seed * 39.425) * 23421.631;
  return {
    dx: ((a - Math.floor(a)) - 0.5) * 2 * amp,
    dy: ((b - Math.floor(b)) - 0.5) * 2 * amp,
  };
}

function clean(word: string) {
  return word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

function fontFor(id: CaptionId, size: number, emph = false, custom?: string, lookId?: string) {
  const italic = id === 'elegan' && !emph ? 'italic ' : '';
  const stylePair = lookId ? STYLE_FONTS[lookId] : undefined;
  const useHand = id === 'tangan' || id === 'ketik';
  if (custom && custom !== 'auto' && custom !== 'Baloo 2') {
    const def = F_DEFS[custom];
    const fam = def ? def.family : custom;
    const wt = id === 'elegan' ? (emph ? 800 : 400) : def?.weight ?? 800;
    return `${italic}${wt} ${size}px ${fam}`;
  }
  if (stylePair) {
    const def = F_DEFS[useHand ? stylePair[1] : stylePair[0]] ?? F_DEFS.baloo;
    const wt = id === 'elegan' ? (emph ? 800 : 400) : def.weight;
    return `${italic}${wt} ${size}px ${def.family}`;
  }
  const weight = id === 'tangan' ? 400 : id === 'ketik' ? 700 : id === 'elegan' ? (emph ? 700 : 400) : 800;
  if (id === 'tangan') return `400 ${size}px ${HAND}`;
  if (id === 'ketik') return `700 ${size}px ${MONO}`;
  if (id === 'elegan') return `${emph ? 700 : 400} ${emph ? '' : 'italic '}${size}px ${SERIF}`;
  return `800 ${size}px ${POP}`;
}

function timedWords(text: string, words: CaptionWord[] | undefined, durationHint: number): CaptionWord[] {
  if (words && words.length) return words;
  const split = text.split(/\s+/).filter(Boolean);
  if (!split.length) return [];
  const totalDur = Math.max(0.4, durationHint * 0.84);
  const weights = split.map((w) => Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, '').length) + (/[.,!?]$/.test(w) ? 2 : 0));
  const totalW = weights.reduce((a, b) => a + b, 0);
  let cur = 0.04;
  return split.map((word, i) => {
    const span = (weights[i] / totalW) * (totalDur - 0.04);
    const start = cur;
    cur += span;
    return { word, start, end: cur };
  });
}

function takePhrase(all: CaptionWord[], perLine: number, time: number, id: CaptionId): CaptionWord[] {
  if (!all.length || id === 'off') return [];
  if (id === 'satu') {
    const hit = all.findIndex((word) => time >= word.start && time < word.end);
    const idx = hit >= 0 ? hit : all.filter((word) => time >= word.start).length - 1;
    return idx >= 0 ? [all[Math.min(all.length - 1, idx)]] : [];
  }
  const limit = perLine >= 1 && perLine <= 6 ? Math.round(perLine) : 0;
  if (limit > 0) {
    const active = all.findIndex((word) => time < word.end);
    const idx = active < 0 ? all.length - 1 : active;
    const start = Math.floor(idx / limit) * limit;
    return all.slice(start, start + limit);
  }
  // Auto-chunk long narrations (>8 words) into natural phrases like Satset Motion so captions stay large & centered
  if (all.length <= 8) return all;
  const chunks: Array<[number, number]> = [];
  let start = 0;
  let chars = 0;
  for (let i = 0; i < all.length; i++) {
    const w = all[i].word;
    const nextChars = chars + (i > start ? 1 : 0) + w.length;
    const count = i - start + 1;
    const isEndPunct = /[.!?…]$/.test(w);
    const isPausePunct = /[,;:]$/.test(w) && count >= 2;
    if (count > 1 && (nextChars > 34 || count > 5)) {
      chunks.push([start, i]);
      start = i;
      chars = w.length;
    } else {
      chars = nextChars;
      if (isEndPunct || isPausePunct) {
        chunks.push([start, i + 1]);
        start = i + 1;
        chars = 0;
      }
    }
  }
  if (start < all.length) chunks.push([start, all.length]);
  let chosen = 0;
  for (let i = 1; i < chunks.length; i++) {
    const firstWord = all[chunks[i][0]];
    if (firstWord && firstWord.start - 0.12 <= time) chosen = i;
  }
  const [c0, c1] = chunks[chosen] ?? [0, all.length];
  return all.slice(c0, c1);
}

function place(
  ctx: CanvasRenderingContext2D,
  words: CaptionWord[],
  emphasis: string,
  font: string,
  y: number,
  lineH: number,
  maxW: number,
  centerX: number,
  emphExtra = 0,
): Placed[] {
  ctx.font = font;
  const emph = clean(emphasis);
  const pxMatch = /(\d+(?:\.\d+)?)px/.exec(font);
  const fontPx = pxMatch ? Number(pxMatch[1]) : 36;
  const gap = Math.max(ctx.measureText(' ').width, fontPx * 0.28);
  const rows: CaptionWord[][] = [[]];
  let rowW = 0;
  for (const word of words) {
    const isE = Boolean(emph) && clean(word.word).includes(emph);
    const width = ctx.measureText(word.word).width + (isE ? emphExtra : 0);
    if (rows[rows.length - 1].length && rowW + gap + width > maxW && rows.length < 2) {
      rows.push([]);
      rowW = 0;
    }
    rows[rows.length - 1].push(word);
    rowW += (rowW ? gap : 0) + width;
  }
  const placed: Placed[] = [];
  const top = y - ((rows.length - 1) * lineH) / 2;
  rows.forEach((row, rowIndex) => {
    const rawWidths = row.map((word) => ctx.measureText(word.word).width);
    const slotWidths = row.map((word, i) => {
      const isE = Boolean(emph) && clean(word.word).includes(emph);
      return rawWidths[i] + (isE ? emphExtra : 0);
    });
    const total = slotWidths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, row.length - 1);
    let x = centerX - total / 2;
    row.forEach((word, i) => {
      placed.push({
        word: word.word,
        index: words.indexOf(word),
        start: word.start,
        end: word.end,
        emph: Boolean(emph) && clean(word.word).includes(emph),
        x: x + slotWidths[i] / 2,
        y: top + rowIndex * lineH,
        width: rawWidths[i],
      });
      x += slotWidths[i] + gap;
    });
  });
  return placed;
}

function halo(ctx: CanvasRenderingContext2D, word: string, x: number, y: number, size: number, night?: boolean) {
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, size * 0.14);
  ctx.strokeStyle = night ? 'rgba(10,10,20,0.78)' : 'rgba(255,255,255,0.88)';
  ctx.strokeText(word, x, y);
  ctx.restore();
}

function strokeFill(
  ctx: CanvasRenderingContext2D,
  word: string,
  x: number,
  y: number,
  size: number,
  fill: string,
  stroke = INK,
) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, size * 0.14);
  ctx.strokeStyle = stroke;
  ctx.strokeText(word, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(word, x, y);
}

const RATIO_CAP: Record<'9:16' | '16:9' | '1:1' | '3:4', { capYFrac: number; capScale: number; capWidth: number }> = {
  '9:16': { capYFrac: 1010 / 1280, capScale: 1, capWidth: 1 },
  '16:9': { capYFrac: 615 / 720, capScale: 0.8, capWidth: 1.6 },
  '1:1': { capYFrac: 785 / 960, capScale: 0.9, capWidth: 1.25 },
  '3:4': { capYFrac: 860 / 1024, capScale: 0.9, capWidth: 1.05 },
};

export function defaultCaptionPosition(
  _styleId?: string,
  _ratio: '9:16' | '16:9' | '1:1' | '3:4' = '9:16',
): { x: number; y: number } {
  return { x: 0.5, y: 0.8 };
}

function hexLuma(hex: string): number {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return 0.5;
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  const rgb = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function shadeHex(hex: string, amount: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const shift = (c: number) => Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount);
  return `rgb(${shift(n >> 16)}, ${shift((n >> 8) & 255)}, ${shift(n & 255)})`;
}

export function drawSatsetCaption(ctx: CanvasRenderingContext2D, opts: CaptionDrawOpts) {
  const id = resolveCaptionStyle(opts.styleId);
  const text = opts.text.trim();
  if (!text || id === 'off') return;
  const ratioMeta = RATIO_CAP[opts.ratio ?? '9:16'] ?? RATIO_CAP['9:16'];
  const scale = captionScaleOf(id, opts.scale) * ratioMeta.capScale;
  const widthMul = Math.min(1.15, Math.max(0.45, opts.width ?? 1)) * ratioMeta.capWidth;
  const base = Math.round((id === 'pop' ? 66 : id === 'karaoke' || id === 'glitch' ? 54 : 44) * scale * (opts.w / 720));
  const size = Math.max(18, base);
  const defaultYFrac = 0.8;
  const yFrac = opts.y != null ? opts.y : opts.yPos != null ? opts.yPos / 100 : defaultYFrac;
  const y = opts.h * yFrac;
  const centerX = (opts.x ?? 0.5) * opts.w;
  const maxW = Math.min(opts.w * 0.92, 600 * widthMul * (opts.w / 720));
  const durHint = Math.max(1, opts.duration ?? 4);
  const all = timedWords(text, opts.words, durHint);
  const phraseRaw = takePhrase(all, opts.wordsPerLine ?? 2, opts.time, id);
  if (!phraseRaw.length) return;
  const phrase = id === 'kotak'
    ? phraseRaw.map((w) => ({ ...w, word: w.word.toUpperCase() }))
    : phraseRaw;
  let drawSize = size;
  let font = fontFor(id, drawSize, false, opts.font, opts.lookId);
  const accent = opts.accent || ACCENT;
  ctx.save();
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px';
  }
  if (opts.rotate) {
    ctx.translate(centerX, y);
    ctx.rotate((opts.rotate * Math.PI) / 180);
    ctx.translate(-centerX, -y);
  }
  ctx.font = font;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  const emphPad = (s: number) =>
    id === 'pop' ? s * 0.78 : id === 'stiker' || id === 'kotak' || id === 'sorot' ? s * 0.42 : 0;
  let line = place(ctx, phrase, opts.emphasis || '', font, y, drawSize * 1.28, maxW, centerX, emphPad(drawSize));
  const minFont = id === 'tangan' ? Math.round(30 * scale * (opts.w / 720)) : 20;
  for (let pass = 0; pass < 5; pass++) {
    const rows = new Map<number, number>();
    for (const word of line) rows.set(word.y, (rows.get(word.y) ?? 0) + word.width + (word.emph ? emphPad(drawSize) : 0));
    const widest = Math.max(0, ...rows.values());
    if (widest <= maxW || drawSize <= minFont) break;
    drawSize = Math.max(minFont, Math.floor(drawSize * 0.9));
    font = fontFor(id, drawSize, false, opts.font, opts.lookId);
    line = place(ctx, phrase, opts.emphasis || '', font, y, drawSize * 1.28, maxW, centerX, emphPad(drawSize));
  }
  const sizeUsed = drawSize;
  const ink = opts.night ? '#f4f1e6' : '#2b2a28';
  const age = (word: Placed) => opts.time - word.start;

  if (id === 'tangan' || id === 'ketik' || id === 'sorot') {
    ctx.shadowColor = opts.night ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.85)';
    ctx.shadowBlur = 7 * scale;
  }

  if (id === 'pop') drawPop(ctx, line, sizeUsed, age, accent);
  else if (id === 'stiker') drawStiker(ctx, line, sizeUsed, age, opts.time);
  else if (id === 'tangan') drawTangan(ctx, line, sizeUsed, age, opts.time, ink, accent, opts.night, opts.pace, opts.font, opts.lookId);
  else if (id === 'ketik') drawKetik(ctx, phrase, sizeUsed, opts, y, maxW, ink, accent);
  else if (id === 'sorot') drawSorot(ctx, line, sizeUsed, opts.time, ink, accent, opts.night);
  else if (id === 'karaoke') drawKaraoke(ctx, line, sizeUsed, opts.time, accent);
  else if (id === 'kotak') drawKotak(ctx, line, sizeUsed, age, accent);
  else if (id === 'gelap' || id === 'neon') drawGelap(ctx, line, sizeUsed, opts.time, id === 'neon', accent);
  else if (id === 'glitch') drawGlitch(ctx, line, sizeUsed, age, opts.night);
  else if (id === 'elegan' || id === 'panduan') drawAtas(ctx, line, sizeUsed, age, id, opts.night, opts.time, accent, opts.font, opts.lookId);
  else if (id === 'satu') drawSatu(ctx, line[line.length - 1], sizeUsed, age, accent);
  else if (id === 'selotip') drawSelotip(ctx, line, sizeUsed, age, opts.time);
  else if (id === 'garis') drawGaris(ctx, line, sizeUsed, opts.time, ink, opts.night, accent);
  else drawRedup(ctx, line, sizeUsed, opts.time, opts.night, accent);

  ctx.restore();
}

function drawPop(ctx: CanvasRenderingContext2D, line: Placed[], size: number, age: (w: Placed) => number, accent: string) {
  for (const word of line) {
    const t = age(word);
    if (t < 0) continue;
    const p = Math.min(1, t / 0.19);
    const sc = back(p) * (word.emph ? 1.12 : 1);
    const sh = hitShake(t, word.emph ? 6.5 : 2.8, 17, 82);
    ctx.save();
    ctx.globalAlpha = Math.min(1, t / 0.05);
    ctx.translate(word.x + sh.dx, word.y + (1 - p) * 20 + sh.dy);
    ctx.rotate(((word.index % 5) - 2) * 0.018 + sh.rot);
    ctx.scale(sc, sc);
    if (word.emph) {
      const w = word.width / 2 + size * 0.3;
      const h = size * 0.6;
      const r = size * 0.24;
      const d = size * 0.13;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.roundRect(-w + d * 0.6, -h + d, w * 2, h * 2, r);
      ctx.fillStyle = shadeHex(accent, -0.32);
      ctx.fill();
      ctx.lineWidth = size / 11;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-w, -h, w * 2, h * 2, r);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-w + size * 0.18, -h + size * 0.12, w * 2 - size * 0.36, size * 0.16, size * 0.08);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fill();
    }
    if (!word.emph) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillText(word.word, 3, 6);
    }
    ctx.lineJoin = 'round';
    ctx.lineWidth = size / (word.emph ? 8 : 6.5);
    ctx.strokeStyle = INK;
    ctx.strokeText(word.word, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(word.word, 0, 0);
    ctx.restore();
  }
}

function drawStiker(ctx: CanvasRenderingContext2D, line: Placed[], size: number, age: (w: Placed) => number, time: number) {
  const shown = line.filter((word) => age(word) >= -0.02);
  if (!shown.length) return;
  const lead = age(shown[0]);
  const p = easeOut(Math.min(1, Math.max(0, lead) / 0.26));
  const j = handJitter(time, 1, 1.3);
  const sh = hitShake(lead, 4.2, 16, 74);
  const pad = 22 * (size / 44);
  const left = Math.min(...shown.map((word) => word.x - word.width / 2)) - pad;
  const right = Math.max(...shown.map((word) => word.x + word.width / 2)) + pad;
  const topY = Math.min(...shown.map((word) => word.y));
  const botY = Math.max(...shown.map((word) => word.y));
  const midX = (left + right) / 2;
  const midY = (topY + botY) / 2;
  const bw = right - left;
  const bh = (botY - topY) + size * 1.35;
  ctx.save();
  ctx.translate(midX + j.dx + sh.dx, midY + j.dy + sh.dy);
  ctx.rotate((1 - p) * 0.12 + sh.rot * 0.7);
  ctx.scale(1 + (1 - p) * 0.2, 1 + (1 - p) * 0.2);
  ctx.globalAlpha = Math.min(1, Math.max(0, lead) / 0.08);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(-bw / 2 + 5, -bh / 2 + 7, bw, bh);
  ctx.fillStyle = '#fffdf6';
  ctx.beginPath();
  ctx.moveTo(-bw / 2, -bh / 2);
  for (let i = 0; i <= 10; i++) ctx.lineTo(-bw / 2 + (bw * i) / 10, -bh / 2 + Math.sin(i + time) * 2);
  ctx.lineTo(bw / 2, bh / 2);
  for (let i = 10; i >= 0; i--) ctx.lineTo(-bw / 2 + (bw * i) / 10, bh / 2 + Math.sin(i * 1.3) * 2.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,190,90,0.8)';
  ctx.save();
  ctx.translate(-bw / 2 + 8, -bh / 2 + 2);
  ctx.rotate(-0.5);
  ctx.fillRect(-18, -7, 36, 14);
  ctx.restore();
  ctx.restore();
  for (const word of shown) {
    const t = age(word);
    if (t < 0) continue;
    const pop = back(Math.min(1, t / 0.16));
    const wsh = hitShake(t, word.emph ? 4.5 : 1.8, 18, 84);
    ctx.save();
    ctx.translate(word.x + wsh.dx, word.y + wsh.dy);
    ctx.rotate(wsh.rot * 0.6);
    ctx.scale(pop, pop);
    ctx.fillStyle = word.emph ? '#e8452c' : INK;
    ctx.fillText(word.word, 0, 2);
    if (word.emph && t > 0.08) {
      const circProg = easeOut(Math.min(1, (t - 0.08) / 0.24));
      ctx.strokeStyle = '#e8452c';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(0, 2, word.width / 2 + 10, size * 0.55, -0.04, -Math.PI * 0.6, -Math.PI * 0.6 + Math.PI * 2.08 * circProg);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawSparkleStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function drawTangan(
  ctx: CanvasRenderingContext2D,
  line: Placed[],
  size: number,
  age: (w: Placed) => number,
  time: number,
  ink: string,
  accent: string,
  night?: boolean,
  pace?: 'energik' | 'santai',
  customFont?: string,
  lookId?: string,
) {
  ctx.font = fontFor('tangan', size, false, customFont, lookId);
  ctx.textAlign = 'left';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const drawSpan = pace === 'energik' ? 0.16 : 0.24;
  for (const word of line) {
    const t = age(word);
    if (t < 0) continue;
    const p = easeOut(Math.min(1, t / drawSpan));
    const j = handJitter(time, word.index + 3, 0.9);
    const x = word.x - word.width / 2;
    const color = word.emph ? accent : ink;
    ctx.save();
    ctx.translate(word.x + j.dx, word.y + Math.sin(time * 2 + word.index * 0.7) * 1.5 + j.dy);
    ctx.rotate(((word.index % 3) - 1) * 0.025);
    ctx.translate(-word.x, -word.y);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 4, word.y - size, Math.max(2, (word.width + 8) * p), size * 2);
    ctx.clip();
    halo(ctx, word.word, x, word.y, size, night);
    ctx.fillStyle = color;
    ctx.fillText(word.word, x, word.y);
    ctx.restore();
    if (p < 1) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x + word.width * p, word.y + size * 0.18, Math.max(2.4, size * 0.075), 0, Math.PI * 2);
      ctx.fill();
    }
    if (word.emph) {
      const up = easeOut(Math.min(1, (t - drawSpan * 0.6) / 0.35));
      if (up > 0) {
        const uy = word.y + size * 0.48;
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(2.5, size * 0.08);
        ctx.beginPath();
        const steps = 12;
        for (let i = 0; i <= Math.floor(steps * up); i++) {
          const u = i / steps;
          const px = x - 6 + (word.width + 12) * u;
          const py = uy + Math.sin(u * 9 + word.index) * 2.2;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      const spAge = t - drawSpan - 0.2;
      if (spAge > 0 && spAge < 0.9) {
        const alpha = 1 - spAge / 0.9;
        ctx.fillStyle = '#ffc93c';
        ctx.globalAlpha *= alpha;
        drawSparkleStar(ctx, x + word.width + 12, word.y - size * 0.55 - spAge * 14, size * 0.22 * (0.6 + alpha * 0.4));
        drawSparkleStar(ctx, x - 10, word.y - size * 0.35 - spAge * 10, size * 0.15 * (0.6 + alpha * 0.4));
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }
}

function drawKetik(
  ctx: CanvasRenderingContext2D,
  phrase: CaptionWord[],
  size: number,
  opts: CaptionDrawOpts,
  y: number,
  maxW: number,
  ink: string,
  accent: string,
) {
  const text = phrase.map((word) => word.word).join(' ');
  const start = phrase[0]?.start ?? 0;
  const span = Math.max(0.4, (phrase[phrase.length - 1]?.end ?? start + 1) - start);
  const progress = clamp01((opts.time - start) / span);
  const exact = text.length * progress;
  const count = Math.floor(exact);
  const frac = exact - count;
  const keyJolt = progress > 0 && progress < 1 && frac < 0.35 ? (1 - frac / 0.35) * 1.4 : 0;
  const drawSize = Math.round(size * 0.85);
  ctx.font = fontFor('ketik', drawSize, false, opts.font, opts.lookId);
  ctx.textAlign = 'left';
  const width = Math.min(maxW, ctx.measureText(text).width);
  const startX = opts.w / 2 - width / 2;
  const emph = clean(opts.emphasis || '');
  const parts = text.split(/(\s+)/);
  let cursorX = startX;
  let charIdx = 0;
  let caretX = startX;
  for (const part of parts) {
    if (!part) continue;
    const isEmph = Boolean(emph) && !/^\s+$/.test(part) && clean(part).includes(emph);
    const col = isEmph ? accent : ink;
    const take = Math.max(0, Math.min(part.length, count - charIdx));
    const fullPart = part.slice(0, take);
    if (fullPart) {
      halo(ctx, fullPart, cursorX, y + keyJolt, drawSize, opts.night);
      ctx.fillStyle = col;
      ctx.fillText(fullPart, cursorX, y + keyJolt);
    }
    const partialHere = count >= charIdx && count < charIdx + part.length && frac > 0;
    if (partialHere) {
      const doneW = ctx.measureText(fullPart).width;
      const ch = part[take] ?? '';
      ctx.save();
      ctx.globalAlpha *= frac * 0.75;
      ctx.fillStyle = col;
      ctx.fillText(ch, cursorX + doneW, y + keyJolt);
      ctx.restore();
      caretX = cursorX + doneW + ctx.measureText(ch).width * frac;
    } else if (count >= charIdx + part.length) {
      caretX = cursorX + ctx.measureText(part).width;
    }
    cursorX += ctx.measureText(part).width;
    charIdx += part.length;
  }
  if (progress < 1 || Math.floor(opts.time * 2.2) % 2 === 0) {
    ctx.fillStyle = accent;
    ctx.fillRect(caretX + 3, y - drawSize * 0.42 + keyJolt, Math.max(3, drawSize * 0.08), drawSize * 0.84);
  }
}

function drawSorot(
  ctx: CanvasRenderingContext2D,
  line: Placed[],
  size: number,
  time: number,
  ink: string,
  accent: string,
  night?: boolean,
) {
  const activeIdx = Math.max(0, line.reduce((acc, w, i) => (time >= w.start ? i : acc), 0));
  const active = line[activeIdx];
  const prev = activeIdx > 0 ? line[activeIdx - 1] : active;
  if (active) {
    const slideT = activeIdx === 0 ? 1 : easeOut(clamp01((time - active.start) / 0.16));
    const px = prev.x + (active.x - prev.x) * slideT;
    const py = prev.y + (active.y - prev.y) * slideT;
    const pw = prev.width + (active.width - prev.width) * slideT;
    const popScale = activeIdx === 0 ? back(Math.min(1, (time - active.start) / 0.22)) : 1;
    const sh = hitShake(time - active.start, active.emph ? 4 : 2, 18, 76);
    ctx.save();
    ctx.translate(px + sh.dx, py + sh.dy);
    ctx.rotate(-0.025);
    ctx.scale(popScale, popScale);
    ctx.fillStyle = active.emph ? '#ffd23c' : accent;
    ctx.beginPath();
    ctx.roundRect(-pw / 2 - 13, -size * 0.56, pw + 26, size * 1.12, size * 0.35);
    ctx.fill();
    ctx.restore();
  }
  for (const word of line) {
    const on = time >= word.start;
    const isAct = word === active;
    const jump = isAct ? Math.sin(clamp01((time - word.start) / 0.18) * Math.PI) * 5 : 0;
    ctx.globalAlpha = on ? 1 : 0.32;
    if (!isAct) halo(ctx, word.word, word.x, word.y - jump, size, night);
    ctx.fillStyle = isAct ? (word.emph ? INK : '#ffffff') : word.emph && on ? accent : ink;
    ctx.fillText(word.word, word.x, word.y - jump);
  }
  ctx.globalAlpha = 1;
}

function drawKaraoke(ctx: CanvasRenderingContext2D, line: Placed[], size: number, time: number, accent: string) {
  ctx.textAlign = 'left';
  for (const word of line) {
    const x = word.x - word.width / 2;
    const span = Math.max(0.08, word.end - word.start);
    const p = clamp01((time - word.start) / span);
    const hitAge = time - word.start;
    const bounce = hitAge >= 0 && hitAge < 0.2 ? 1 + Math.sin((hitAge / 0.2) * Math.PI) * (word.emph ? 0.12 : 0.06) : 1;
    ctx.save();
    ctx.translate(word.x, word.y);
    ctx.scale(bounce, bounce);
    ctx.translate(-word.x, -word.y);
    strokeFill(ctx, word.word, x, word.y, size, 'rgba(255,255,255,0.5)');
    if (p > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 4, word.y - size, (word.width + 8) * p, size * 2);
      ctx.clip();
      ctx.fillStyle = word.emph ? accent : '#ffe14d';
      ctx.fillText(word.word, x, word.y);
      ctx.restore();
    }
    ctx.restore();
  }
}

function drawKotak(ctx: CanvasRenderingContext2D, line: Placed[], size: number, age: (w: Placed) => number, accent: string) {
  const accentDarkText = hexLuma(accent) >= 0.45;
  for (const pass of ['box', 'text'] as const) {
    for (const word of line) {
      const t = age(word);
      if (t < 0) continue;
      const p = back(Math.min(1, t / 0.16));
      const sh = hitShake(t, word.emph ? 4.5 : 2, 18, 84);
      const w = word.width + 20;
      ctx.save();
      ctx.translate(word.x + sh.dx, word.y + sh.dy);
      ctx.rotate(sh.rot * 0.5);
      ctx.scale(p, p);
      if (pass === 'box') {
        ctx.fillStyle = word.emph ? accent : '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-w / 2, -size * 0.64, w, size * 1.28, 10);
        ctx.fill();
      } else {
        ctx.fillStyle = word.emph ? (accentDarkText ? '#111111' : '#ffffff') : '#111111';
        ctx.fillText(word.word, 0, 1);
      }
      ctx.restore();
    }
  }
}

function drawGelap(ctx: CanvasRenderingContext2D, line: Placed[], size: number, time: number, neon: boolean, accent: string) {
  const pad = size * 0.5;
  const left = Math.min(...line.map((word) => word.x - word.width / 2)) - pad;
  const right = Math.max(...line.map((word) => word.x + word.width / 2)) + pad;
  const top = Math.min(...line.map((word) => word.y)) - size * 0.7;
  const bottom = Math.max(...line.map((word) => word.y)) + size * 0.7;
  ctx.fillStyle = neon ? 'rgba(8,10,24,0.9)' : 'rgba(22,17,34,0.86)';
  ctx.beginPath();
  ctx.roundRect(left, top, right - left, bottom - top, size * 0.32);
  ctx.fill();
  ctx.textAlign = 'left';
  const emphCol = hexLuma(accent) > 0.35 ? accent : '#ffe14d';
  for (const word of line) {
    const on = time >= word.start;
    ctx.globalAlpha = on ? 1 : 0.38;
    if (neon && on) {
      ctx.shadowColor = word.emph ? '#ff4ad2' : '#7af7ff';
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = on ? (word.emph ? emphCol : '#ffffff') : 'rgba(255,255,255,0.7)';
    ctx.fillText(word.word, word.x - word.width / 2, word.y);
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
}

function drawGlitch(ctx: CanvasRenderingContext2D, line: Placed[], size: number, age: (w: Placed) => number, night?: boolean) {
  ctx.textAlign = 'center';
  for (const word of line) {
    const t = age(word);
    if (t < 0) continue;
    const sh = hitShake(t, word.emph ? 8 : 5.5, 13, 118);
    const split = t < 0.3 ? (1 - t / 0.3) * 7 : 1.5;
    ctx.globalAlpha = Math.min(1, t / 0.16);
    ctx.fillStyle = 'rgba(0,234,255,0.85)';
    ctx.fillText(word.word, word.x + sh.dx - split, word.y + sh.dy * 0.5);
    ctx.fillStyle = 'rgba(255,43,214,0.85)';
    ctx.fillText(word.word, word.x + sh.dx + split, word.y - sh.dy * 0.5);
    halo(ctx, word.word, word.x + sh.dx, word.y + sh.dy, size, night);
    ctx.fillStyle = night ? (word.emph ? '#ffe14d' : '#ffffff') : word.emph ? '#d4119f' : '#0b1220';
    ctx.fillText(word.word, word.x + sh.dx, word.y + sh.dy);
  }
  ctx.globalAlpha = 1;
}

function drawAtas(
  ctx: CanvasRenderingContext2D,
  line: Placed[],
  size: number,
  age: (w: Placed) => number,
  id: CaptionId,
  night: boolean | undefined,
  time: number,
  accent: string,
  customFont?: string,
  lookId?: string,
) {
  const ink = night ? '#ffffff' : id === 'panduan' ? '#13203d' : '#1d2b44';
  const latest = [...line].reverse().find((word) => age(word) >= 0);
  ctx.textAlign = 'center';
  if (id === 'panduan') {
    const marks = line.filter((word) => word.emph && age(word) > 0);
    if (marks.length) {
      const left = Math.min(...marks.map((word) => word.x - word.width / 2)) - 8;
      const right = Math.max(...marks.map((word) => word.x + word.width / 2)) + 8;
      ctx.fillStyle = night ? 'rgba(255,255,255,0.07)' : 'rgba(19,32,61,0.06)';
      ctx.fillRect(left, marks[0].y - size * 0.6, right - left, size * 1.2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(left, marks[0].y - size * 0.6, right - left, size * 1.2);
    }
  }
  for (const word of line) {
    const t = age(word);
    if (t < 0) continue;
    const p = easeOut(Math.min(1, t / 0.25));
    ctx.globalAlpha = id === 'elegan' ? 0.28 + 0.72 * p : p;
    ctx.font = fontFor(id, size, word.emph || word === latest, customFont, lookId);
    const dy = (1 - p) * (id === 'elegan' ? 4 : 10);
    halo(ctx, word.word, word.x, word.y + dy, size, night);
    ctx.fillStyle = word.emph || word === latest ? ink : night ? 'rgba(255,255,255,0.55)' : 'rgba(19,32,61,0.5)';
    ctx.fillText(word.word, word.x, word.y + dy);
  }
  ctx.globalAlpha = 1;
  void time;
}

function drawSatu(ctx: CanvasRenderingContext2D, word: Placed | undefined, size: number, age: (w: Placed) => number, accent: string) {
  if (!word) return;
  const t = age(word);
  if (t < 0) return;
  const p = back(Math.min(1, t / 0.14));
  const sh = hitShake(t, word.emph ? 7.5 : 4.2, 16, 86);
  ctx.save();
  ctx.translate(word.x + sh.dx, word.y + sh.dy);
  ctx.rotate(sh.rot);
  ctx.scale(p * 1.35, p * 1.35);
  strokeFill(ctx, word.word, 0, 0, size, word.emph ? accent : '#ffffff');
  ctx.restore();
}

function drawSelotip(ctx: CanvasRenderingContext2D, line: Placed[], size: number, age: (w: Placed) => number, time: number) {
  const padX = 28;
  const padY = 18;
  const left = Math.min(...line.map((word) => word.x - word.width / 2)) - padX;
  const right = Math.max(...line.map((word) => word.x + word.width / 2)) + padX;
  const top = Math.min(...line.map((word) => word.y)) - size * 0.7 - padY;
  const bottom = Math.max(...line.map((word) => word.y)) + size * 0.7 + padY;
  const lead = Math.max(0, age(line[0]));
  const j = handJitter(time, 7, 0.9);
  const sh = hitShake(lead, 3.2, 16, 72);
  ctx.save();
  ctx.translate((left + right) / 2 + j.dx + sh.dx, (top + bottom) / 2 + (1 - Math.min(1, lead / 0.2)) * 16 + j.dy + sh.dy);
  ctx.rotate(-0.008 + sh.rot * 0.5);
  ctx.globalAlpha = Math.min(1, lead / 0.12);
  ctx.save();
  ctx.shadowColor = 'rgba(40,30,10,0.22)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#fbf3df';
  ctx.beginPath();
  ctx.roundRect(-(right - left) / 2, -(bottom - top) / 2, right - left, bottom - top, 6);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(246,196,64,0.92)';
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * ((right - left) / 2 - 14), -(bottom - top) / 2 + 2);
    ctx.rotate(side * 0.62);
    ctx.fillRect(-24, -8, 48, 16);
    ctx.restore();
  }
  ctx.restore();
  for (const word of line) {
    const wt = age(word);
    if (word.emph && wt > 0) {
      const sw = easeOut(wt / 0.3);
      ctx.fillStyle = '#f7c948';
      ctx.fillRect(word.x - word.width / 2 - 5, word.y - size * 0.42, (word.width + 10) * sw, size * 0.86);
    }
    ctx.globalAlpha = wt > 0 ? 0.35 + 0.65 * Math.min(1, wt / 0.15) : 0.35;
    ctx.fillStyle = '#2b2a28';
    ctx.fillText(word.word, word.x, word.y);
  }
  ctx.globalAlpha = 1;
}

function drawGaris(ctx: CanvasRenderingContext2D, line: Placed[], size: number, time: number, ink: string, night: boolean | undefined, accent: string) {
  const muted = night ? '#c3cbdc' : '#555c6b';
  const strong = night ? '#ffffff' : '#141a26';
  for (const word of line) {
    const wt = time - word.start;
    if (wt <= 0) continue;
    const p = easeOut(wt / 0.28);
    const dy = (1 - p) * 10;
    ctx.globalAlpha = p;
    const up = word.word.toUpperCase();
    halo(ctx, up, word.x, word.y + dy, size, night);
    ctx.fillStyle = word.emph ? strong : muted;
    ctx.fillText(up, word.x, word.y + dy);
    if (word.emph) {
      const ul = easeOut((wt - 0.1) / 0.35);
      if (ul > 0) {
        ctx.fillStyle = accent;
        ctx.fillRect(word.x - word.width / 2 - 2, word.y + size * 0.58, (word.width + 4) * ul, Math.max(3, size * 0.1));
      }
    }
  }
  ctx.globalAlpha = 1;
  void ink;
}

function drawRedup(ctx: CanvasRenderingContext2D, line: Placed[], size: number, time: number, night: boolean | undefined, accent: string) {
  const lit = night ? '#ffffff' : '#1f1a17';
  const dim = night ? 'rgba(255,255,255,0.22)' : 'rgba(31,26,23,0.25)';
  for (const word of line) {
    const r = clamp01((time - word.start) / 0.12);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    ctx.fillStyle = dim;
    ctx.fillText(word.word, word.x, word.y);
    if (r > 0) {
      ctx.globalAlpha = r;
      halo(ctx, word.word, word.x, word.y, size, night);
      ctx.shadowColor = word.emph ? accent : night ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0)';
      ctx.shadowBlur = word.emph ? 14 : 5;
      ctx.fillStyle = word.emph ? accent : lit;
      ctx.fillText(word.word, word.x, word.y);
    }
  }
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}
