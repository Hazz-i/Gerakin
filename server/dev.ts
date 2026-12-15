import 'dotenv/config';
import { spawn } from 'node:child_process';
import { createConnection } from 'node:net';
import path from 'node:path';

const tsxCli = path.resolve(process.cwd(), 'node_modules/tsx/dist/cli.mjs');
const viteBin = path.resolve(process.cwd(), 'node_modules/vite/bin/vite.js');

const port = Number(process.env.PORT || 4318);
const origin = `http://127.0.0.1:${port}`;
const apiOnly = process.argv.includes('--api-only');

// Check before starting a watcher or running migrations and seed data.
const occupied = await new Promise<boolean>((resolve, reject) => {
  const socket = createConnection({ host: '127.0.0.1', port });
  socket.once('connect', () => { socket.destroy(); resolve(true); });
  socket.once('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'ECONNREFUSED') resolve(false);
    else reject(error);
  });
});

if (occupied) {
  const health = await fetch(origin + '/api/health', {
    signal: AbortSignal.timeout(4000), redirect: 'error',
  }).then(res => res.ok ? res.json() : null).catch(() => null);
  if (!health?.ok || health.db !== 'postgresql' || typeof health.qris_live !== 'boolean') {
    console.error(`[Gerakin] Port ${port} terpakai, tetapi API Gerakin tidak terdeteksi atau belum siap.`);
    process.exit(1);
  }
  console.log(`[Gerakin] API sudah aktif di ${origin}. Tidak perlu menjalankan API kedua.`);
  if (apiOnly) process.exit(0);
}

const api = occupied ? undefined : spawn(process.execPath, [tsxCli, 'watch', 'server/index.ts'], {
  stdio: 'inherit',
});

const web = apiOnly ? undefined : spawn(process.execPath, [viteBin], {
  stdio: 'inherit',
});

function shutdown() {
  api?.kill();
  web?.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

api?.on('exit', (code) => {
  web?.kill();
  process.exit(code ?? 0);
});
web?.on('exit', (code) => {
  api?.kill();
  process.exit(code ?? 0);
});
