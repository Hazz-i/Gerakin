import { CAMERA_MOVES, type CameraMove, type ProjectData } from '@/types/gerakin';

const PROJECTS_KEY = 'sm-projects';

export function createEmptyProject(name = 'Proyek Pertamaku'): ProjectData {
  return {
    id: `proj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    updatedAt: new Date().toISOString(),
    step: 1,
    entryMode: 'topic',
    genre: 'Motivasi',
    language: 'Indonesia',
    topic: '',
    rawScript: '',
    sceneCount: 8,
    scenesManual: false,
    batchSize: 3,
    durationSec: 45,
    closingNote: '',
    styleId: 'scribble3d',
    characterId: 'none',
    brandPrimary: '#FF6B1A',
    brandSecondary: '#0E7C7B',
    brandAccent: '#F5C518',
    useBrandColors: false,
    pace: 'energik',
    transition: 'auto',
    ratio: '9:16',
    promo: {
      productName: '',
      benefits: '',
      normalPrice: '',
      promoPrice: '',
      contact: '',
    },
    ideas: [],
    selectedIdeaId: null,
    scenes: [],
    voice: {
      mode: 'gemini',
      voiceName: 'Charon',
      speakingStyle: 'Bicara santai tapi tegas seperti teman dekat',
      speed: 1,
      volume: 1,
    },
    subtitle: {
      style: 'stiker',
      font: 'Baloo 2',
      size: 46,
      yPos: 80,
      wordsPerLine: 2,
      highlightColor: '#FF6B1A',
    },
    watermark: {
      text: '',
      position: 'top-left',
      opacity: 0.65,
    },
    sfxOn: true,
    sfxVolume: 0.85,
    recVolume: 1,
    stepsDone: { 1: false, 2: false, 3: false, 4: false },
  };
}

function normalizeCamera(value: unknown): CameraMove {
  const id = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return (CAMERA_MOVES as readonly string[]).includes(id) ? (id as CameraMove) : 'auto';
}

export function normalizeProject(project: ProjectData): ProjectData {
  const sceneCount = Math.min(60, Math.max(1, Math.round(Number(project.sceneCount) || 8)));
  const batchSize = Math.min(6, Math.max(1, Math.round(Number(project.batchSize) || 3)));
  const removedStyles = new Set(['papercollage-hazz', 'motion3d-hazz', 'auto', 'auto-new']);
  const styleId = removedStyles.has(project.styleId) ? 'scribble3d' : project.styleId;
  const scenes = (project.scenes ?? []).map((scene) => {
    const camera = normalizeCamera(scene?.camera);
    return camera === scene.camera ? scene : { ...scene, camera };
  });
  const sameScenes = scenes.every((scene, index) => scene === project.scenes?.[index]);
  if (
    project.sceneCount === sceneCount &&
    project.batchSize === batchSize &&
    project.styleId === styleId &&
    sameScenes
  ) {
    return project;
  }
  return { ...project, styleId, sceneCount, batchSize, scenes };
}

export function loadLocalProjects(userId?: string): ProjectData[] {
  try {
    const raw = localStorage.getItem(userId ? PROJECTS_KEY + ":" + userId : PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ProjectData[];
    return Array.isArray(parsed) ? parsed.map(normalizeProject) : [];
  } catch {
    return [];
  }
}

export function saveLocalProjects(projects: ProjectData[], userId: string) {
  localStorage.setItem(PROJECTS_KEY + ":" + userId, JSON.stringify(projects));
}

export const GENRES = [
  'Motivasi', 'Tips', 'Edukasi', 'Bisnis', 'Psikologi', 'Sejarah', 'Religi',
  'Kesehatan', 'Parenting', 'Kuliner', 'Teknologi', 'Finansial', 'Cerita',
  'Berita', 'Review Produk', 'Hiburan', 'Olahraga',
];

export const LANGUAGES = [
  'Indonesia', 'English', 'Melayu', 'العربية', 'Español', 'Português',
  'हिन्दी', '中文', '日本語', '한국어', 'Français', 'Deutsch',
];

export interface CharacterLook {
  build?: 'male' | 'female';
  hair?: string;
  hairColor?: string;
  shirt?: string;
  pants?: string;
  jacket?: string;
  jacketOpen?: boolean;
  jacketLong?: boolean;
  shoes?: string;
  koko?: boolean;
  peci?: string | boolean;
  hijab?: string;
  dress?: string;
  khimar?: boolean;
  niqab?: boolean;
  glasses?: boolean | string;
  cap?: string;
  pack?: string;
  stick?: 'thin' | 'round' | 'side';
}

export interface CharacterOption {
  id: string;
  label: string;
  desc: string;
  gender?: 'male' | 'female';
  look?: CharacterLook;
}

export const CHARACTER_PRESETS: CharacterOption[] = [
  {
    id: 'cowok',
    label: 'Cowok biasa',
    desc: 'kaos polos, celana jeans, rambut pendek',
    gender: 'male',
    look: { build: 'male', hair: 'short', shirt: '#4fb3a9', pants: '#3b5b92' },
  },
  {
    id: 'cowok-modis',
    label: 'Cowok modis',
    desc: 'rambut jambul, kaos putih, jaket terbuka, sneakers putih',
    gender: 'male',
    look: {
      build: 'male',
      hair: 'quiff',
      hairColor: '#2b2220',
      shirt: '#f7f4ec',
      jacket: '#8a5a3c',
      jacketOpen: true,
      pants: '#2b2a28',
      shoes: '#f7f4ec',
    },
  },
  {
    id: 'cowok-jaket',
    label: 'Cowok berjaket',
    desc: 'hoodie / jaket tertutup, celana jeans',
    gender: 'male',
    look: { build: 'male', hair: 'short', jacket: '#2d3142', pants: '#3b5b92' },
  },
  {
    id: 'cowok-muslim',
    label: 'Cowok muslim',
    desc: 'baju koko putih, peci hitam, celana gelap',
    gender: 'male',
    look: { build: 'male', hair: 'short', shirt: '#f7f4ec', koko: true, peci: '#2b2a28', pants: '#3d3a36' },
  },
  {
    id: 'cewek',
    label: 'Cewek biasa',
    desc: 'rambut panjang, atasan & rok panjang',
    gender: 'female',
    look: { build: 'female', hair: 'long', hairColor: '#4a2e22', shirt: '#ee93a6', dress: '#8f6bd6' },
  },
  {
    id: 'cewek-modis',
    label: 'Cewek modis',
    desc: 'rambut dicepol, jaket denim terbuka, celana hitam, sneakers putih',
    gender: 'female',
    look: {
      build: 'female',
      hair: 'bun',
      hairColor: '#4a2e22',
      shirt: '#f7f4ec',
      jacket: '#4a78cf',
      jacketOpen: true,
      pants: '#2b2a28',
      shoes: '#f7f4ec',
    },
  },
  {
    id: 'cewek-hijab',
    label: 'Cewek berhijab',
    desc: 'hijab pink, atasan & gamis ungu',
    gender: 'female',
    look: { build: 'female', hijab: '#ee93a6', shirt: '#a58bd9', dress: '#8f6bd6' },
  },
  {
    id: 'cewek-cadar',
    label: 'Cewek bercadar',
    desc: 'jilbab panjang, cadar & gamis serba hitam',
    gender: 'female',
    look: {
      build: 'female',
      hijab: '#1f1d22',
      khimar: true,
      niqab: true,
      shirt: '#26232a',
      dress: '#1f1d22',
      shoes: '#1f1d22',
    },
  },
  {
    id: 'stick',
    label: 'Stick man kurus',
    desc: 'figur garis klasik, kepala bulat; cocok untuk suara cowok atau cewek',
    look: { stick: 'thin' },
  },
  {
    id: 'stick-bulat',
    label: 'Stick man berisi',
    desc: 'badan bulat oranye, tangan & kaki tebal; cocok untuk suara cowok atau cewek',
    look: { stick: 'round', shirt: '#ff8a3d' },
  },
  {
    id: 'stick-samping',
    label: 'Stick man samping',
    desc: 'siluet datar dari samping, topi & tas punggung, gerakan paling luwes',
    look: { stick: 'side', shirt: '#f0643c', cap: '#1f2a44', pack: '#8a5a3c' },
  },
];

export const CHARACTERS: CharacterOption[] = [
  { id: 'none', label: 'Tanpa karakter', desc: 'default: benda & metafora visual, tanpa tokoh orang' },
  { id: 'auto', label: 'Otomatis', desc: 'AI merancang tokoh sesuai peran & konteks tiap scene' },
  ...CHARACTER_PRESETS,
];

const LEGACY_CHARACTER_ALIASES: Record<string, string> = {
  casual: 'cowok',
  ayah: 'cowok',
  peci: 'cowok-muslim',
  hijab: 'cewek-hijab',
  ibu: 'cewek-hijab',
  guru: 'cowok-modis',
  dokter: 'cowok-modis',
};

export function resolveCharacterId(id?: string | null): string {
  if (!id) return 'none';
  if (CHARACTERS.some((c) => c.id === id)) return id;
  return LEGACY_CHARACTER_ALIASES[id] ?? 'none';
}

export function getCharacterById(id?: string | null): CharacterOption | undefined {
  const resolved = resolveCharacterId(id);
  return CHARACTERS.find((c) => c.id === resolved);
}
