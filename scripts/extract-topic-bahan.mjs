import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const styles = JSON.parse(readFileSync(new URL('../src/data/styles-all.json', import.meta.url), 'utf8'))
  .filter((style) => !style.id.endsWith('-hazz'))
  .map((style) => style.id);
const extra = JSON.parse(readFileSync(new URL('../src/data/extra-styles.json', import.meta.url), 'utf8')).map(
  (style) => style.id,
);
const ids = [...styles, ...extra];
const folder = 'D:/satsetmotion/topik/style';
const files = readdirSync(folder)
  .filter((file) => file.endsWith('.md'))
  .sort();
if (ids.length !== files.length) {
  console.log('count', ids.length, files.length);
  process.exit(1);
}
const out = {};
for (let i = 0; i < files.length; i++) {
  const text = readFileSync(folder + '/' + files[i], 'utf8');
  const lines = text.match(/^[1-5]\. .*hook berupa .*$/gm);
  if (!lines || lines.length !== 5) {
    console.log('bad', files[i], lines && lines.length);
    process.exit(1);
  }
  out[ids[i]] = lines;
}
writeFileSync(new URL('../src/prompts/topic-bahan.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log('ok', ids.length, ids[0], ids.at(-1));
