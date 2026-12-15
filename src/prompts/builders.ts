import type { ProjectData, SceneItem, StyleCard } from '@/types/gerakin';
import { CHARACTERS } from '../lib/projectsStore';
import { ao, ho, Oi, zi, Ui, resolveStyle, gs, ms } from './templates/index.js';
import { toolDetails } from './tools';
import topicBahan from './topic-bahan.json';

const end = '=== AKHIR PERINTAH ===';
const warning =
  '(Perintah ini panjang dan diakhiri baris "=== AKHIR PERINTAH ===". Kalau baris itu TIDAK ada di bagian paling akhir, berarti perintahnya terpotong saat ditempel: jangan kerjakan apa pun, jawab hanya dengan kalimat "PERINTAH TERPOTONG".)';
export function wrapLongPrompt(prompt: string) {
  return prompt.length < 6000 || prompt.includes(end) ? prompt : [warning, prompt, end].join('\n\n');
}

function options(p: ProjectData, style: StyleCard) {
  const builtin = resolveStyle(style.id);
  const look = builtin?.look ?? (style.look === '2d' ? 'crayon' : 'scribble3d');
  const art = builtin || style.id.startsWith('auto') ? style.id : { ...style, look, bg: style.background };
  const genre = p.entryMode === 'script' ? 'auto' : p.genre.toLowerCase();
  const cast = p.characterId !== 'none' && p.characterId !== 'auto' && !!p.characterId;
  const charMeta = cast ? CHARACTERS.find((c) => c.id === p.characterId) : undefined;
  return {
    art,
    look,
    pace: p.pace,
    ratio: p.ratio,
    cast,
    character: charMeta
      ? {
          ...charMeta,
          gender: charMeta.gender ?? (['ibu', 'hijab'].includes(p.characterId) ? 'female' : 'male'),
        }
      : undefined,
    genre: ['motivasi', 'cerita', 'tips', 'fakta', 'auto'].includes(genre) ? genre : 'fakta',
    lang:
      p.language === 'English'
        ? 'en'
        : p.language === 'Melayu'
          ? 'ms'
          : p.language === 'Indonesia'
            ? 'id'
            : p.language,
    media: p.media ?? (p.promo.photoDataUrl ? [{ id: 'foto1', label: p.promo.productName }] : []),
    brand: p.useBrandColors
      ? {
          colors: [p.brandPrimary, p.brandSecondary, p.brandAccent].filter((color): color is string => !!color),
          ...(p.brandBackground ? { bg: true } : {}),
        }
      : undefined,
  };
}
export function resolvedSceneCount(p: ProjectData) {
  const cap = 60;
  if (p.scenesManual !== false) return Math.max(1, Math.min(cap, Math.round(Number(p.sceneCount) || 8)));
  const draft = p.entryMode === 'script' ? p.rawScript : '';
  const seconds =
    p.draftExact && draft.trim()
      ? Math.max(10, zi(draft, p.pace).seconds)
      : Math.max(10, Math.round(p.durationSec || 60));
  return Ui(seconds, p.pace, cap);
}
export function usesIdeas(p: ProjectData) {
  return p.entryMode === 'topic' || p.entryMode === 'reference';
}
const topicLines = topicBahan as Record<string, string[]>;
function lockTopicBahan(body: string, styleId: string, genre: string, topic: string) {
  const lines = topicLines[styleId];
  if (!lines || genre.toLowerCase() !== 'motivasi' || !topic.trim()) return body;
  const found = body.match(/^[1-5]\. .*hook berupa .*$/gm);
  if (!found || found.length !== lines.length) return body;
  let index = 0;
  return body.replace(/^[1-5]\. .*hook berupa .*$/gm, () => lines[index++]);
}
export function buildIdeaPrompt(p: ProjectData, style: StyleCard) {
  if (!usesIdeas(p)) return buildNarrationPrompt({ ...p, selectedIdeaId: null }, style);
  const body = ao(p.topic, p.audience ?? '', 5, options(p, style), [], p.durationSec);
  return wrapLongPrompt(p.entryMode === 'topic' ? lockTopicBahan(body, style.id, p.genre, p.topic) : body);
}
function asScene(s: SceneItem) {
  return { ...s, text: s.narration };
}
export function buildNarrationPrompt(p: ProjectData, style: StyleCard) {
  const tools = p.entryMode === 'tools',
    promo = p.promo;
  const product =
    tools || p.entryMode === 'promo'
      ? {
          name: promo.productName.trim() || (tools ? 'Satset Motion' : ''),
          details: tools ? toolDetails(p.angle ?? '') : promo.benefits,
          offer: [promo.normalPrice.trim(), promo.promoPrice.trim()].filter(Boolean).join(' → '),
          cta: promo.contact,
        }
      : undefined;
  const selected = p.ideas.find((i) => i.id === p.selectedIdeaId);
  const idea = usesIdeas(p)
    ? (selected ?? null)
    : p.entryMode === 'script' && !p.rawScript.trim() && selected
      ? { ...selected, genre: 'auto' }
      : null;
  const draft = p.entryMode === 'script' ? p.rawScript : '';
  const seconds = p.durationSec;
  const count = resolvedSceneCount(p);
  const average = seconds / count;
  const pause = average < 2.6 ? 0.2 : p.pace === 'santai' ? 0.8 : 0.45;
  const words = Math.max(count * 2, Math.round((seconds - count * pause) * (p.pace === 'santai' ? 2 : 2.5)));
  const length = {
    seconds,
    words,
    secondsPerScene: Math.round(average * 10) / 10,
    wordsPerScene: Math.max(2, Math.round(words / count)),
  };
  const exact =
    p.draftExact && draft.trim()
      ? Oi(draft, count)
      : undefined;
  const previous =
    p.scriptSeconds && p.scriptSeconds !== seconds && p.scenes.length && !exact
      ? { title: p.name, seconds: p.scriptSeconds, scenes: p.scenes.map(asScene) }
      : undefined;
  return wrapLongPrompt(
    ho(idea, count, p.closingNote, options(p, style), draft, product, length, exact, previous),
  );
}
export function buildVoiceText(scenes: SceneItem[]) {
  return scenes.map((s) => s.narration.trim()).join('\n\n');
}
export function batchSize(p: ProjectData) {
  return Math.max(1, Math.min(6, Math.round(p.batchSize || 3)));
}
export function buildAnimationPrompt({
  project,
  style,
  scenes,
  startIndex,
  revisionNote,
}: {
  project: ProjectData;
  style: StyleCard;
  scenes: SceneItem[];
  startIndex: number;
  revisionNote?: string;
}) {
  const script = project.scenes.map(asScene);
  const group = (scenes.length === project.scenes.length ? scenes.slice(startIndex) : scenes)
    .slice(0, batchSize(project))
    .map((scene, i) => ({ scene: asScene(scene), n: startIndex + i + 1 }));
  if (!group.length) return '';
  const prompt = ms((limit) =>
    gs(
      group,
      script[startIndex - 1],
      { ...options(project, style), bgSpec: project.background },
      script,
      limit,
    ),
  );
  return wrapLongPrompt(revisionNote ? prompt + '\n\n' + revisionNote : prompt);
}
export function buildRepairPrompt(errorMsg: string, expectedFormat: string): string {
  return `Jawabanmu sebelumnya belum bisa diproses aplikasi.
Masalah: ${errorMsg}

Tolong kirim ulang jawaban LENGKAP yang valid sesuai format ini tanpa penjelasan tambahan:
${expectedFormat}`;
}

export function buildCustomStylePrompt(
  name: string,
  description: string,
  look: '2d' | '3d',
  colors: string[],
): string {
  return wrapLongPrompt(`Kamu adalah Art Director untuk studio animasi Gerakin.
Ubah ide gaya berikut menjadi kartu gaya JSON yang siap dipakai engine Canvas 2D:
- Nama gaya: ${name}
- Deskripsi: ${description}
- Dimensi: ${look}
- Palet awal: ${colors.join(', ')}

Balas HANYA dengan satu blok \`\`\`json:
\`\`\`json
{
  "label": "${name}",
  "category": "Gaya Custom",
  "look": "${look}",
  "finish": "flat",
  "pace": "energik",
  "colors": ${JSON.stringify(colors)},
  "background": {
    "paper": {"top": "#FFF6E8", "bottom": "#FFE3C2", "pattern": "dots"},
    "dusk": {"top": "#FFB37A", "bottom": "#7A5AA0", "pattern": "dots"},
    "night": {"top": "#231B36", "bottom": "#11131F", "pattern": "stars"}
  },
  "caption": {"style": "stiker", "words": 3},
  "direction": "4-6 kalimat arahan gaya + cahaya + palet hex + komposisi + gerak + hindari. Wajib sebut semua karakter tanpa wajah (faceless)."
}
\`\`\``);
}
