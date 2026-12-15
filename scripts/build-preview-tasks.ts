import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAnimationPrompt } from '../src/prompts/builders';
import { createEmptyProject } from '../src/lib/projectsStore';
import { getAllStyles } from '../src/lib/stylesCatalog';
import type { SceneItem, SceneTheme } from '../src/types/gerakin';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'preview-tasks');
const stories = JSON.parse(readFileSync(join(root, 'narasi.json'), 'utf8')) as Record<
  string,
  [string, string, SceneTheme][]
>;

const outDir = join(root, 'prompts');
mkdirSync(outDir, { recursive: true });

const index: { id: string; label: string; chars: number; file: string }[] = [];

for (const style of getAllStyles()) {
  const beats = stories[style.id];
  if (!beats || beats.length < 2) {
    console.error('narasi kosong', style.id);
    continue;
  }
  const project = createEmptyProject(`Demo ${style.label}`);
  project.characterId = 'none';
  project.genre = 'Motivasi';
  project.language = 'Indonesia';
  project.pace = style.pace === 'santai' ? 'santai' : 'energik';
  project.ratio = '9:16';
  project.styleId = style.id;
  project.sceneCount = beats.length;
  project.scenesManual = true;
  project.batchSize = beats.length;
  project.durationSec = beats.length * 4;
  project.topic = beats[0][0];
  project.scenes = beats.map((beat, i): SceneItem => ({
    id: `${style.id}-${i + 1}`,
    narration: beat[0],
    visual: beat[0],
    theme: beat[2],
    duration: 4,
    emphasis: beat[1],
    camera: 'auto',
  }));
  const prompt = buildAnimationPrompt({
    project,
    style,
    scenes: project.scenes,
    startIndex: 0,
  });
  const file = `${style.id}.txt`;
  writeFileSync(join(outDir, file), prompt, 'utf8');
  index.push({ id: style.id, label: style.label, chars: prompt.length, file });
  console.log(style.id, prompt.length);
}

writeFileSync(join(root, 'index.json'), JSON.stringify(index, null, 2));
console.log('styles', index.length);
