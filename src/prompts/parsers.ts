import { z } from 'zod';
import { CAMERA_MOVES, type IdeaItem, type SceneItem, type SeoMetadata, type StyleCard } from '@/types/gerakin';

function assertAnswerNotPrompt(raw: string) {
  const trimmed = raw.trim();
  if (/=== AKHIR PERINTAH ===/.test(trimmed)) {
    throw new Error('Sepertinya kamu menempelkan prompt, bukan jawaban AI.');
  }
  if (/^perintah terpotong[.!]?$/i.test(trimmed)) {
    throw new Error('PERINTAH_TERPOTONG');
  }
}

function extractJsonBlock(raw: string): string {
  const trimmed = raw.trim();
  assertAnswerNotPrompt(trimmed);
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) return fenced[1].trim();
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) return trimmed;
  const first = trimmed.indexOf('{');
  const last = trimmed.lastIndexOf('}');
  if (first >= 0 && last > first) return trimmed.slice(first, last + 1);
  throw new Error('Tidak ditemukan blok JSON di jawaban AI.');
}

const IdeaSchema = z.object({
  ideas: z
    .array(
      z.object({
        title: z.string().catch('Ide Tanpa Judul'),
        hook: z.string().catch(''),
        angle: z.string().catch(''),
        genre: z.string().catch('Motivasi'),
        visualStyle: z.string().catch(''),
      }),
    )
    .min(1),
});

export function parseIdeasResponse(raw: string): IdeaItem[] {
  const jsonStr = extractJsonBlock(raw);
  const rawJson = JSON.parse(jsonStr);
  const normalized = Array.isArray(rawJson) ? { ideas: rawJson } : rawJson;
  const parsed = IdeaSchema.parse(normalized);
  return parsed.ideas.slice(0, 5).map((item, idx) => ({
    id: `idea-${Date.now()}-${idx}`,
    ...item,
  }));
}

const asId = (value: unknown) => (typeof value === 'string' ? value.trim().toLowerCase() : value);
const ValidTheme = z.preprocess(asId, z.enum(['paper', 'dusk', 'night']).catch('paper'));
const ValidCamera = z.preprocess(asId, z.enum(CAMERA_MOVES).catch('auto'));
const durationValue = z.preprocess((value) => {
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return value;
}, z.number().catch(4).transform((n) => Math.max(0.5, n)));

const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
const gradient = z.object({ top: hex, bottom: hex, pattern: z.string().catch('none') });
const NarrationSchema = z.object({
  background: z.object({ paper: gradient, dusk: gradient, night: gradient }).optional().catch(undefined),
  title: z.string().catch('Video Gerakin'),
  style: z.string().optional().catch(undefined),
  newStyle: z
    .object({
      name: z.string().min(1),
      prompt: z.string().min(1),
      colors: z.array(hex).min(3),
      pace: z.enum(['energik', 'santai']).catch('energik'),
    })
    .optional()
    .catch(undefined),
  hook: z
    .object({
      atas: z.string().catch(''),
      besar: z.string().catch(''),
      bawah: z.string().catch(''),
      scene: z.number().catch(1),
    })
    .optional()
    .catch(undefined),
  seo: z
    .object({
      keyword: z.string().catch(''),
      title: z.string().catch(''),
      description: z.string().catch(''),
      short: z.string().catch(''),
      tags: z.array(z.string()).catch([]),
      hashtags: z.array(z.string()).catch([]),
    })
    .optional()
    .catch(undefined),
  scenes: z
    .array(
      z.object({
        text: z.string().min(1).optional().catch(undefined),
        narration: z.string().min(1).catch('...'),
        visual: z.string().catch('Visual minimalis faceless'),
        theme: ValidTheme,
        duration: durationValue,
        emphasis: z.string().catch(''),
        camera: ValidCamera,
        photo: z.string().nullable().optional().catch(null),
      }),
    )
    .min(1),
});

export function parseNarrationResponse(raw: string): {
  title: string;
  style?: string;
  newStyle?: z.infer<typeof NarrationSchema>['newStyle'];
  background?: StyleCard['background'];
  hook?: { atas: string; besar: string; bawah: string; scene: number };
  seo?: SeoMetadata;
  scenes: SceneItem[];
} {
  const jsonStr = extractJsonBlock(raw);
  const parsed = NarrationSchema.parse(JSON.parse(jsonStr));
  return {
    title: parsed.title,
    style: parsed.style,
    newStyle: parsed.newStyle,
    background: parsed.background,
    hook: parsed.hook,
    seo: parsed.seo,
    scenes: parsed.scenes.map((sc, idx) => ({
      id: `sc-${Date.now()}-${idx}`,
      narration: sc.text ?? sc.narration,
      visual: sc.visual,
      theme: sc.theme,
      duration: sc.duration,
      emphasis: sc.emphasis,
      camera: sc.camera,
      photo: sc.photo ?? null,
    })),
  };
}

export function parseAnimationResponse(raw: string): Map<number, string> {
  const trimmed = raw.trim();
  assertAnswerNotPrompt(trimmed);
  const fencedBlocks = [...trimmed.matchAll(/```(?:js|javascript)?\s*([\s\S]*?)```/gi)]
    .map((m) => m[1]?.trim() ?? '')
    .filter(Boolean);
  const codeBlock = fencedBlocks.length > 0 ? fencedBlocks.join('\n\n') : trimmed;
  const result = new Map<number, string>();

  const regex = /\/\/\s*=+\s*SCENE\s+(\d+)\s*=+/gi;
  const matches = [...codeBlock.matchAll(regex)];
  if (matches.length === 0) {
    // Single scene fallback
    if (/(\(s\s*,\s*ctx\)|function\s*\(\s*s)/.test(codeBlock)) {
      result.set(1, codeBlock);
      return result;
    }
    throw new Error('Penanda // ===== SCENE n ===== tidak ditemukan di jawaban AI.');
  }

  // Preserve shared DUNIA / helper prelude before the first SCENE marker
  const firstIdx = matches[0].index ?? 0;
  const prelude = codeBlock.slice(0, firstIdx).trim();
  const hasSharedCode = /\b(function|const|let|var)\b/.test(prelude);

  for (let i = 0; i < matches.length; i++) {
    const num = Number(matches[i][1]);
    const start = (matches[i].index ?? 0) + matches[i][0].length;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? codeBlock.length) : codeBlock.length;
    const snippet = codeBlock.slice(start, end).replace(/```+\s*$/g, '').trim();
    if (snippet) {
      result.set(num, hasSharedCode ? `${prelude}\n\n${snippet}` : snippet);
    }
  }
  return result;
}

const CustomStyleSchema = z.object({
  label: z.string().min(1).catch('Gaya Custom'),
  category: z.string().catch('Gaya Custom'),
  look: z.enum(['2d', '3d']).catch('2d'),
  finish: z.string().catch('flat'),
  pace: z.enum(['energik', 'santai']).catch('energik'),
  colors: z.array(z.string()).min(3).catch(['#FF6B1A', '#FFC531', '#0E7C7B', '#211A14']),
  background: z
    .object({
      paper: z.object({ top: z.string(), bottom: z.string(), pattern: z.string() }),
      dusk: z.object({ top: z.string(), bottom: z.string(), pattern: z.string() }),
      night: z.object({ top: z.string(), bottom: z.string(), pattern: z.string() }),
    })
    .catch({
      paper: { top: '#FFF6E8', bottom: '#FFE3C2', pattern: 'dots' },
      dusk: { top: '#FFB37A', bottom: '#7A5AA0', pattern: 'dots' },
      night: { top: '#231B36', bottom: '#11131F', pattern: 'stars' },
    }),
  caption: z.object({ style: z.string(), words: z.number() }).catch({ style: 'stiker', words: 3 }),
  direction: z.string().min(10).catch('Gaya visual custom faceless bersih.'),
});

export function parseCustomStyleResponse(raw: string): StyleCard {
  const jsonStr = extractJsonBlock(raw);
  const parsed = CustomStyleSchema.parse(JSON.parse(jsonStr));
  return {
    id: `custom:${Date.now().toString(36)}`,
    ...parsed,
    isCustom: true,
  };
}
