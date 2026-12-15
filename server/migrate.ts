import { pool, runMigrations } from './db.ts';

async function main() {
  await runMigrations();
  console.log('[Gerakin Migrate] Semua migrasi PostgreSQL berhasil dijalankan.');
  await pool.end();
}

main().catch((err) => {
  console.error('[Gerakin Migrate] Gagal:', err);
  process.exit(1);
});
