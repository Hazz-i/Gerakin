import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createEmptyProject } from '../src/lib/projectsStore';
import { getStyleById } from '../src/lib/stylesCatalog';
import {
  buildIdeaPrompt,
  buildNarrationPrompt,
  buildAnimationPrompt,
  wrapLongPrompt,
  buildVoiceText,
} from '../src/prompts/builders';
import { parseNarrationResponse } from '../src/prompts/parsers';
const dir = process.argv[2] ?? 'D:/satsetmotion/promosi';
const p = createEmptyProject();
Object.assign(p, {
  entryMode: 'promo',
  styleId: 'scribble3d',
  pace: 'santai',
  sceneCount: 8,
  scenesManual: true,
  durationSec: 60,
  characterId: 'none',
  media: [{ id: 'foto1', label: 'YourClip Transcript Promo 9x16 Thumbnail' }],
});
Object.assign(p.promo, {
  productName: ' snapclips jasa ',
  benefits: 'asdasdasd',
  promoPrice: '123123123',
  contact: 'asasdas',
});
const style = getStyleById(p.styleId);
const actual = Buffer.from(buildIdeaPrompt(p, style));
assert(actual.equals(readFileSync(dir + '/ide.md')));
assert(actual.equals(readFileSync(dir + '/narasi.md')));
assert(actual.equals(Buffer.from(buildNarrationPrompt(p, style))));
console.log('Promosi identik:', actual.length, 'byte');
assert.equal(wrapLongPrompt('a'.repeat(5999)).length, 5999);
const wrapped = wrapLongPrompt('a'.repeat(6000));
assert.equal(wrapLongPrompt(wrapped), wrapped);
const scenes = parseNarrationResponse(
  JSON.stringify({
    scenes: Array.from({ length: 8 }, (_, i) => ({
      ...(i ? { text: ' baru ' } : { narration: ' lama ' }),
      camera: 'orbit',
    })),
  }),
).scenes;
assert.equal(buildVoiceText(scenes.slice(0, 2)), 'lama\n\nbaru');
assert.equal(scenes[0].camera, 'orbit');
assert.equal(p.batchSize, 3);
for (const batchSize of [1, 2, 3, 4, 5, 6]) {
  for (let startIndex = 0; startIndex < scenes.length; startIndex += batchSize) {
    const project = { ...p, scenes, batchSize };
    const prompt = buildAnimationPrompt({ project, style, scenes, startIndex });
    assert.deepEqual(
      [...prompt.matchAll(/^### SCENE (\d+)/gm)].map((m) => +m[1]),
      scenes.slice(startIndex, startIndex + batchSize).map((_, i) => startIndex + i + 1),
    );
  }
}
for (const entryMode of ['topic', 'script', 'tools'] as const) {
  const q = { ...p, entryMode, rawScript: 'Ini kalimat pertama. Ini kalimat kedua.', draftExact: true };
  assert(
    buildIdeaPrompt(q, style).includes(
      entryMode === 'topic' ? 'Buat 5 ide' : entryMode === 'script' ? 'PAKAI PERSIS' : 'Buat pemilik UMKM',
    ),
  );
}
console.log('Mode, parser, wrapper, suara, dan kelompok animasi lulus');
import { BUILTIN_STYLES } from '../src/lib/stylesCatalog';
const files = readdirSync(dir + '/style')
  .filter((f) => f.endsWith('.md'))
  .sort();
const styles = BUILTIN_STYLES.filter((s) => !s.id.endsWith('-hazz'));
let matched = 0;
for (const [i, file] of files.entries()) {
  const expected = readFileSync(dir + '/style/' + file, 'utf8');
  const result = buildNarrationPrompt(p, styles[i]);
  if (result === expected) matched++;
  else {
    let j = 0;
    while (result[j] === expected[j]) j++;
    console.log(file, j, result.slice(j, j + 44), expected.slice(j, j + 44));
  }
}
console.log('Gaya identik', matched, files.length);
assert.equal(matched, 67);
const animationFiles = ['animasi', 'animasi-2', 'animasi-3'].map((name) =>
  readFileSync(dir + '/' + name + '.md', 'utf8'),
);
const sourceScenes = animationFiles.flatMap((file) =>
  [
    ...file.matchAll(
      /^### SCENE (\d+)\n- Teks narasi: "(.*)"\n- Visual: (.*)\n- Tema latar: (\w+)\n- Durasi: ([\d.]+)/gm,
    ),
  ].map(([, id, narration, visual, theme, duration]) => ({
    ...scenes[0],
    id,
    narration,
    visual,
    theme: theme as 'paper',
    duration: +duration,
  })),
);
function compare(label: string, a: string, b: string) {
  if (a === b) return console.log(label, 'identik');
  let i = 0;
  while (a[i] === b[i]) i++;
  assert.fail(label + ' berbeda di posisi ' + i + ' ' + a.slice(i, i + 85) + ' vs ' + b.slice(i, i + 85));
}
const background = Object.fromEntries(
  [...animationFiles[0].matchAll(/"(paper|dusk|night)" = gradasi (#\w+) \(atas\) ke (#\w+)/g)].map(
    ([, key, top, bottom]) => [key, { top, bottom, pattern: 'dots' }],
  ),
);
const parsed = parseNarrationResponse(JSON.stringify({ background, scenes: sourceScenes }));
assert.equal(sourceScenes.length, 8);
animationFiles.forEach((file, i) =>
  compare(
    'Animasi ' + i,
    buildAnimationPrompt({
      project: { ...p, background: parsed.background, scenes: sourceScenes },
      style,
      scenes: sourceScenes,
      startIndex: 3 * i,
    }),
    file,
  ),
);
compare('Suara', buildVoiceText(sourceScenes), readFileSync(dir + '/suara.md', 'utf8'));
for (const entryMode of ['topic', 'script', 'tools'] as const) {
  const folder = { topic: 'topik', script: 'narasi-sendiri', tools: 'tools' }[entryMode];
  const base = dir + '/../' + folder + '/';
  const project = { ...p, entryMode, background: parsed.background, scenes: sourceScenes };
  compare(folder + ' suara', buildVoiceText(project.scenes), readFileSync(base + 'suara.md', 'utf8'));
  for (const [i, file] of ['animasi.md', 'animasi-2.md', 'animasi-3.md'].entries()) {
    compare(
      folder + ' ' + file,
      buildAnimationPrompt({ project, style, scenes: project.scenes, startIndex: 3 * i }),
      readFileSync(base + file, 'utf8'),
    );
  }
}
compare('Tools narasi', buildNarrationPrompt({ ...p, entryMode: 'tools' }, style),
  readFileSync(dir + '/../tools/narasi.md', 'utf8'));
compare(
  'Tools',
  buildNarrationPrompt({ ...p, entryMode: 'tools' }, style),
  readFileSync(dir + '/../tools/ide.md', 'utf8'),
);
const topic = readFileSync(dir + '/../topik/narasi.md', 'utf8');
const [, title, hook, angle, visualStyle] = topic.match(
  /## Ide terpilih\n- Judul: (.*)\n- Hook: (.*)\n- Pesan: (.*)\n- Gaya visual: (.*)/,
)!;
compare(
  'Topik',
  buildNarrationPrompt(
    {
      ...p,
      entryMode: 'topic',
      ideas: [{ id: '1', title, hook, angle, visualStyle, genre: 'motivasi' }],
      selectedIdeaId: '1',
    },
    style,
  ),
  topic,
);
const draft = { ...p, entryMode: 'script' as const };
compare('Draf', buildIdeaPrompt(draft, style), readFileSync(dir + '/../narasi-sendiri/ide.md', 'utf8'));
for (const st of BUILTIN_STYLES) {
  const q = { ...p, characterId: 'casual', scenes: sourceScenes };
  assert(buildNarrationPrompt(q, st).length > 6000);
  assert(
    buildAnimationPrompt({ project: q, style: st, scenes: q.scenes, startIndex: 0 }).includes('### SCENE 1'),
  );
}
compare(
  'Narasi sendiri',
  buildNarrationPrompt(
    {
      ...draft,
      ideas: [{ id: '1', title, hook, angle, visualStyle, genre: 'motivasi' }],
      selectedIdeaId: '1',
    },
    style,
  ),
  readFileSync(dir + '/../narasi-sendiri/narasi.md', 'utf8'),
);
const withoutDraw = (text: string) =>
  text
    .replace(/^\(Perintah ini panjang.*\n\n/, '')
    .replace(/\n\n=== AKHIR PERINTAH ===$/, '')
    .replace(/^[1-5]\. .*hook berupa .*$/gm, '[acak]');
for (const mode of ['topik', 'tools', 'narasi-sendiri']) {
  let count = 0;
  for (const [i, file] of files.entries()) {
    const expected = readFileSync(dir + '/../' + mode + '/style/' + file, 'utf8');
    const q =
      mode === 'topik'
        ? { ...p, topic: 'Disiplin', entryMode: 'topic' as const }
        : mode === 'tools'
          ? { ...p, entryMode: 'tools' as const }
          : draft;
    const result = buildIdeaPrompt(q, styles[i]);
    if (Buffer.from(result).equals(Buffer.from(expected))) count++;
    else {
      let j = 0;
      while (result[j] === expected[j]) j++;
      console.log(mode, file, j, result.slice(j, j + 80), expected.slice(j, j + 80));
    }
  }
  assert.equal(count, 67);
  console.log(mode, count);
}

const topicInput = { ...p, entryMode: 'topic' as const, topic: 'Disiplin' };
compare(
  'Ide topik (bagian tetap)',
  withoutDraw(buildIdeaPrompt(topicInput, style)),
  withoutDraw(readFileSync(dir + '/../topik/ide.md', 'utf8')),
);
const long = buildIdeaPrompt({ ...topicInput, audience: 'a'.repeat(6000) }, style);
assert(long.startsWith('(Perintah ini panjang') && long.endsWith('=== AKHIR PERINTAH ==='));
assert(!buildIdeaPrompt(topicInput, style).includes('=== AKHIR PERINTAH ==='));
const legacy = {
  ...p,
  ideas: [{ id: 'a', title: 'JANGAN SERTAKAN', hook: '', genre: '', visualStyle: '', angle: '' }],
  selectedIdeaId: 'a',
};
assert(!buildNarrationPrompt(legacy, style).includes('JANGAN SERTAKAN'));
assert(buildNarrationPrompt({ ...p, scriptSeconds: 30, scenes }, style).includes('Naskah yang sudah ada'));
assert(buildNarrationPrompt({ ...draft, rawScript: 'Isi draf uji.' }, style).includes('Isi draf uji.'));
for (const camera of ['roll', 'orbit', 'crash', 'handheld', 'shake']) {
  assert.equal(
    parseNarrationResponse(JSON.stringify({ scenes: [{ text: 'baru', camera }] })).scenes[0].camera,
    camera,
  );
}
