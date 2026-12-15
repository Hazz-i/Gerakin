import { pool, runMigrations, seedDatabase } from './db.ts';

async function main() {
  await runMigrations();
  await seedDatabase();
  const adminEmail = (process.env.ADMIN_EMAIL || 'wahidh697@gmail.com').trim().toLowerCase();
  const memberEmail = (process.env.MEMBER_EMAIL || 'member@gerakin.id').trim().toLowerCase();
  console.log('[Gerakin Seed] PostgreSQL berhasil di-seed.');
  console.log(`[Gerakin Seed] Akun admin (no limit): ${adminEmail} (Google OAuth)`);
  console.log(`[Gerakin Seed] Akun member: ${memberEmail}`);
  await pool.end();
}

main().catch((err) => {
  console.error('[Gerakin Seed] Gagal:', err);
  process.exit(1);
});
