export type AspectRatio = '9:16' | '16:9' | '1:1' | '3:4';
export type SceneTheme = 'paper' | 'dusk' | 'night';
export const CAMERA_MOVES = [
  'auto',
  'push',
  'pull',
  'pan-left',
  'pan-right',
  'tilt-up',
  'tilt-down',
  'roll',
  'orbit',
  'crash',
  'handheld',
  'shake',
  'static',
] as const;
export type CameraMove = (typeof CAMERA_MOVES)[number];
export type CaptionStyleName =
  | 'tangan'
  | 'ketik'
  | 'sorot'
  | 'stiker'
  | 'pop'
  | 'karaoke'
  | 'kotak'
  | 'gelap'
  | 'glitch'
  | 'panduan'
  | 'elegan'
  | 'satu'
  | 'neon'
  | 'selotip'
  | 'garis'
  | 'redup'
  | 'off'
  | 'pill'
  | 'bold'
  | 'minimal'
  | 'outline'
  | 'retro'
  | 'editorial';
export type WatermarkPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'middle-center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';
export const TRANSITION_OPTIONS = [
  { id: 'auto', label: 'Otomatis', hint: 'bervariasi sesuai gaya video' },
  { id: 'whip-left', label: 'Geser kiri', hint: 'whip-pan cepat ke kiri dengan garis laju' },
  { id: 'whip-right', label: 'Geser kanan', hint: 'whip-pan cepat ke kanan' },
  { id: 'whip-up', label: 'Geser atas', hint: 'whip-pan cepat ke atas' },
  { id: 'whip-down', label: 'Geser bawah', hint: 'whip-pan cepat ke bawah' },
  { id: 'zoom', label: 'Zoom tembus', hint: 'menerobos ke scene berikutnya' },
  { id: 'spin', label: 'Putar', hint: 'berputar sambil zoom' },
  { id: 'iris', label: 'Lingkaran', hint: 'lingkaran membuka dari tengah' },
  { id: 'wipe', label: 'Sapu miring', hint: 'garis miring menyapu layar' },
  { id: 'swipe', label: 'Sapuan warna', hint: 'pita warna menutup lalu membuka' },
  { id: 'glitch', label: 'Glitch', hint: 'layar rusak digital' },
  { id: 'flash', label: 'Kilat kamera', hint: 'kilatan putih' },
  { id: 'blinds', label: 'Tirai', hint: 'garis-garis membuka bergantian' },
  { id: 'drop', label: 'Jatuh membal', hint: 'scene baru jatuh dari atas lalu membal' },
  { id: 'fade', label: 'Memudar', hint: 'pelan, saling berganti' },
  { id: 'dip', label: 'Celup gelap', hint: 'redup sebentar lalu terang' },
  { id: 'blur', label: 'Blur lembut', hint: 'kabur lalu tajam kembali' },
  { id: 'sambung', label: 'Menyambung', hint: 'tanpa transisi: gambar mengalir terus, untuk satu adegan yang berlanjut' },
] as const;
export type TransitionName = (typeof TRANSITION_OPTIONS)[number]['id'] | 'slide' | 'none';

export interface StyleCard {
  id: string;
  label: string;
  category: string;
  look: '2d' | '3d';
  finish: string;
  pace: 'energik' | 'santai';
  colors: string[];
  accent?: string;
  calmCamera?: boolean;
  continuous?: boolean;
  free?: boolean;
  background: {
    paper: { top: string; bottom: string; pattern: string; mark?: string; dark?: boolean };
    dusk: { top: string; bottom: string; pattern: string; mark?: string; dark?: boolean };
    night: { top: string; bottom: string; pattern: string; mark?: string; dark?: boolean };
  };
  caption: {
    style: string;
    words: number;
  };
  hint?: string;
  direction: string;
  isCustom?: boolean;
  isNew?: boolean;
}

export interface WordTimestamp {
  word: string;
  start: number;
  end: number;
  spoken?: boolean;
}

export interface IdeaItem {
  id: string;
  title: string;
  hook: string;
  angle: string;
  genre: string;
  visualStyle: string;
}

export interface SceneItem {
  id: string;
  narration: string;
  visual: string;
  theme: SceneTheme;
  duration: number;
  codeDuration?: number;
  emphasis: string;
  camera: CameraMove;
  photo?: string | null;
  code?: string;
  codeStyleId?: string;
  codeError?: string | null;
  words?: WordTimestamp[];
  sfx?: Array<{ name: string; time: number; gain: number; pitch: number }>;
}

export interface SeoMetadata {
  keyword: string;
  title: string;
  description: string;
  short: string;
  tags: string[];
  hashtags: string[];
}

export interface PromoInfo {
  productName: string;
  benefits: string;
  normalPrice: string;
  promoPrice: string;
  contact: string;
  photoDataUrl?: string;
}

export interface ProjectData {
  id: string;
  name: string;
  updatedAt: string;
  step: 1 | 2 | 3 | 4;
  entryMode: 'topic' | 'script' | 'promo' | 'tools' | 'reference';
  audience?: string;
  angle?: string;
  draftExact?: boolean;
  sceneCount?: number;
  scenesManual?: boolean;
  batchSize?: number;
  media?: Array<{ id: string; label: string; kind?: string }>;
  background?: StyleCard['background'];
  scriptSeconds?: number;
  genre: string;
  language: string;
  topic: string;
  rawScript: string;
  durationSec: number;
  closingNote: string;
  styleId: string;
  characterId: string;
  brandPrimary: string;
  brandSecondary: string;
  brandAccent?: string;
  brandBackground?: boolean;
  useBrandColors: boolean;
  pace: 'energik' | 'santai';
  transition: TransitionName;
  ratio: AspectRatio;
  promo: PromoInfo;
  ideas: IdeaItem[];
  selectedIdeaId: string | null;
  hook?: { atas: string; besar: string; bawah: string; scene: number; layout?: string; colors?: string[]; bare?: boolean };
  hookCover?: boolean;
  thumbnail?: {
    dataUrl?: string;
    durationSec?: number;
    stylePreset?: string;
    textMode?: 'auto' | 'custom' | 'none';
    customText?: string;
    colorMode?: 'video' | 'custom';
    customColor?: string;
    customColors?: [string, string, string];
  };
  captionBy?: 'claude' | 'satset' | 'off';
  seo?: SeoMetadata;
  scenes: SceneItem[];
  voice: {
    mode: 'gemini' | 'manual' | 'record' | 'upload';
    voiceName: string;
    speakingStyle: string;
    speed: number;
    volume?: number;
    audioUrl?: string;
    durationSec?: number;
    stale?: boolean;
  };
  subtitle: {
    style: CaptionStyleName;
    font: string;
    size: number;
    yPos: number;
    wordsPerLine: number;
    highlightColor: string;
    scale?: number;
    width?: number;
    x?: number;
    y?: number;
    rotate?: number;
  };
  watermark: {
    enabled?: boolean;
    text: string;
    logoDataUrl?: string;
    position: WatermarkPosition;
    opacity: number;
    x?: number;
    y?: number;
    scale?: number;
    logoSize?: number;
    logoPosition?: WatermarkPosition;
    color?: string;
    outline?: boolean;
    invert?: boolean;
    textPosition?: 'bottom' | 'right' | 'left' | 'top';
    gap?: number;
  };
  bgMusic?: {
    name: string;
    url: string;
    volume: number;
  };
  sfxOn?: boolean;
  sfxVolume?: number;
  sfxKind?: 'sinematik' | 'klasik';
  recVolume?: number;
  stepsDone: {
    1: boolean;
    2: boolean;
    3: boolean;
    4: boolean;
  };
}

export interface AccountInfo {
  user_id: string;
  email: string;
  name: string;
  role: 'admin' | 'member' | 'user';
  status: 'active' | 'disabled';
  plan_slug: string;
  plan_label: string;
  limits: {
    max_projects: number;
    max_scenes: number;
    max_minutes: number;
    exports_month: number;
    export_credits: number;
    ai_day: number;
    tts_day: number;
    transcribe_min: number;
    max_custom_styles: number;
    automation: boolean;
    watermark: boolean;
  };
  expires_at: string | null;
  expired: boolean;
  credits: number;
  token_balance: number;
  ref_code: string | null;
  offer_code: string | null;
  usage: {
    exportsMonth: number;
    aiToday: number;
    ttsToday: number;
    transcribeMinToday: number;
  };
  keys: Array<{ provider: 'gemini' | 'claude' | 'elevenlabs'; last4: string; status: string }>;
  wa_admin: string;
}

export interface PriceOffer {
  code: string;
  headline: string;
  show_price: boolean;
  lifetime_price: number;
  lifetime_strike: number;
  monthly_price: number;
  weekly_price: number;
  daily_price: number;
  credit_packs: Array<{ slug: string; label: string; credits: number; price_idr: number }>;
  promo_mode: 'date' | 'evergreen';
  promo_ends_at: string | null;
  promo_hours: number;
  active: boolean;
}

export const RATIO_DIMS: Record<AspectRatio, { w: number; h: number }> = {
  '9:16': { w: 720, h: 1280 },
  '16:9': { w: 1280, h: 720 },
  '1:1': { w: 960, h: 960 },
  '3:4': { w: 768, h: 1024 },
};
