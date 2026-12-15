const { createCanvas, Path2D, ImageData } = require('@napi-rs/canvas');
const { OfflineAudioContext } = require('node-web-audio-api');
const fs = require('fs');
const tmp = fs.mkdtempSync(require('os').tmpdir() + '/gerakin-video-');
fs.mkdirSync('public/style-videos', { recursive: true });
Object.assign(globalThis, {
  Path2D,
  ImageData,
  document: { createElement: () => createCanvas(1, 1) },
  window: { devicePixelRatio: 1 },
});
const { renderFrame, getTotalDuration } = require('../src/engine/renderer.ts');
const { makeDemoProject } = require('../src/engine/demoScenes.ts');
const { buildStyleDemoScenes } = require('../src/engine/styleDemoCatalog.ts');
const { buildSfxTimeline } = require('../src/voice/sfxTimeline.ts');
const { scheduleSfxToContext, flavorForStyle, preloadSfxBuffers } = require('../src/voice/sfxSynth.ts');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
async function main() {
  for (const style of require('../src/data/styles-all.json').filter((s) =>
    ['scribble3d', 'crayon', 'modern', 'futuristik', 'popart', 'kolase'].includes(s.id),
  )) {
    const project = makeDemoProject(style);
    project.scenes = buildStyleDemoScenes(style);
    const c = createCanvas(540, 960),
      ctx = c.getContext('2d');
    const f = ctx.fillText.bind(ctx);
    ctx.fillText = (str, ...args) => {
      if (str === 'Kode scene ini error') throw Error(style.id + ' scene');
      return f(str, ...args);
    };
    const offline = new OfflineAudioContext(2, Math.ceil(48000 * getTotalDuration(project)), 48000);
    const shots = buildSfxTimeline(project, style);
    window.AudioContext = function () {
      return { state: 'running', decodeAudioData: (bytes) => offline.decodeAudioData(bytes) };
    };
    globalThis.fetch = async (path) => ({
      ok: true,
      text: async () => fs.readFileSync('public' + path, 'utf8'),
    });
    await preloadSfxBuffers(
      shots.map((s) => s.name),
      'sinematik',
      flavorForStyle(style.id),
    );
    scheduleSfxToContext(offline, offline.destination, shots, {
      volume: 0.6,
      flavor: flavorForStyle(style.id),
    });
    const buf = await offline.startRendering(),
      pcm = new Float32Array(buf.length * 2);
    for (let j = 0; j < 2; j++) {
      const samples = buf.getChannelData(j);
      for (let k = 0; k < samples.length; k++) pcm[k * 2 + j] = samples[k];
    }
    fs.writeFileSync(tmp + '/reel.raw', Buffer.from(pcm.buffer));
    const ff = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgba',
        '-s',
        '540x960',
        '-r',
        '30',
        '-i',
        '-',
        '-f',
        'f32le',
        '-ar',
        '48000',
        '-ac',
        '2',
        '-i',
        tmp + '/reel.raw',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-af',
        'alimiter=limit=0.94:latency=1:level=0',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '19',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        tmp + '/' + style.id + '.mp4',
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    for (let i = 0; i < getTotalDuration(project) * 30; i++) {
      ctx.setTransform(0.75, 0, 0, 0.75, 0, 0);
      renderFrame({ ctx, project, style, timeSec: i / 30, showTrialWatermark: false });
      if (!ff.stdin.write(Buffer.from(c.data()))) await once(ff.stdin, 'drain');
    }
    ff.stdin.end();
    if ((await once(ff, 'close'))[0]) throw Error(style.id);
    console.log(style.id, shots.length);
    fs.copyFileSync(tmp + '/' + style.id + '.mp4', 'public/style-videos/' + style.id + '.mp4');
  }
}
main()
  .finally(() => fs.rmSync(tmp, { recursive: true, force: true }))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
