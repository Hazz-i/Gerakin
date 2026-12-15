import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Pool } from 'pg';

const DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://gerakin:dev-only-password@127.0.0.1:5435/gerakin';

export const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 15,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(`gerakin:pw:${password}`).digest('hex');
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function runMigrations(): Promise<void> {
  const migDir = path.resolve(process.cwd(), 'server', 'migrations');
  const files = fs
    .readdirSync(migDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const client = await pool.connect();
  try {
    for (const file of files) {
      const sql = fs.readFileSync(path.join(migDir, file), 'utf8');
      await client.query('BEGIN');
      await client.query(sql);
      await client.query(
        'INSERT INTO _migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
        [file]
      );
      await client.query('COMMIT');
    }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function seedDatabase(): Promise<void> {
  const adminEmail = (process.env.ADMIN_EMAIL || 'wahidh697@gmail.com').trim().toLowerCase();
  const adminPass = process.env.ADMIN_PASS || 'admin123';
  const memberEmail = (process.env.MEMBER_EMAIL || 'member@gerakin.id').trim().toLowerCase();
  const memberPass = process.env.MEMBER_PASS || 'member123';
  const adminWa = process.env.ADMIN_WA || '6281234567890';

  const plans = [
    {
      slug: 'free',
      label: 'Gratis',
      price_idr: 0,
      strike_price_idr: null,
      duration_days: null,
      limits: {
        max_projects: 3,
        max_scenes: 12,
        max_minutes: 1,
        exports_month: 2,
        export_credits: 2,
        ai_day: 10,
        tts_day: 5,
        transcribe_min: 3,
        max_custom_styles: 0,
        automation: false,
        watermark: true,
      },
      features: ['Gratis 2 kredit awal', 'Maks 3 proyek', 'Durasi maksimal 1 menit', '64 gaya bawaan'],
    },
    {
      slug: 'trial',
      label: 'Trial Gratis',
      price_idr: 0,
      strike_price_idr: null,
      duration_days: 3,
      limits: {
        max_projects: 3,
        max_scenes: 12,
        max_minutes: 1,
        exports_month: 1,
        export_credits: 0,
        ai_day: 10,
        tts_day: 5,
        transcribe_min: 3,
        max_custom_styles: 0,
        automation: false,
        watermark: true,
      },
      features: ['Maks 3 proyek', '1 kali export MP4', 'Durasi maksimal 1 menit', '64 gaya bawaan'],
    },
    {
      slug: 'daily',
      label: 'Harian',
      price_idr: 9000,
      strike_price_idr: null,
      duration_days: 1,
      limits: {
        max_projects: 10,
        max_scenes: 24,
        max_minutes: 3,
        exports_month: 5,
        export_credits: 0,
        ai_day: 30,
        tts_day: 20,
        transcribe_min: 10,
        max_custom_styles: 1,
        automation: false,
        watermark: false,
      },
      features: ['Maks 10 proyek', '5 export MP4', 'Durasi maks 3 menit', '1 gaya custom'],
    },
    {
      slug: 'weekly',
      label: 'Mingguan',
      price_idr: 29000,
      strike_price_idr: null,
      duration_days: 7,
      limits: {
        max_projects: 15,
        max_scenes: 40,
        max_minutes: 5,
        exports_month: 20,
        export_credits: 0,
        ai_day: 60,
        tts_day: 40,
        transcribe_min: 20,
        max_custom_styles: 3,
        automation: false,
        watermark: false,
      },
      features: ['Maks 15 proyek', '20 export MP4', 'Durasi maks 5 menit', '3 gaya custom'],
    },
    {
      slug: 'monthly',
      label: 'Bulanan',
      price_idr: 57000,
      strike_price_idr: null,
      duration_days: 30,
      limits: {
        max_projects: 30,
        max_scenes: 80,
        max_minutes: 10,
        exports_month: 100,
        export_credits: 0,
        ai_day: 150,
        tts_day: 80,
        transcribe_min: 45,
        max_custom_styles: 10,
        automation: true,
        watermark: false,
      },
      features: [
        'Maks 30 proyek',
        'Export unlimited (fair-use 100/bln)',
        'Durasi maks 10 menit',
        '10 gaya custom',
        'Automation upload YT/TikTok',
      ],
    },
    {
      slug: 'lifetime',
      label: 'Lifetime',
      price_idr: 149000,
      strike_price_idr: 499000,
      duration_days: null,
      limits: {
        max_projects: 50,
        max_scenes: 120,
        max_minutes: 10,
        exports_month: 9999,
        export_credits: 0,
        ai_day: 300,
        tts_day: 150,
        transcribe_min: 60,
        max_custom_styles: 25,
        automation: true,
        watermark: false,
      },
      features: [
        'Sekali bayar, pakai selamanya',
        'Maks 50 proyek',
        '25 gaya custom',
        'Export unlimited',
        'Automation upload + prioritas fitur baru',
      ],
    },
    {
      slug: 'credits',
      label: 'Kredit',
      price_idr: 10000,
      strike_price_idr: null,
      duration_days: null,
      limits: {
        max_projects: 10,
        max_scenes: 60,
        max_minutes: 10,
        exports_month: 9999,
        export_credits: 20,
        ai_day: 60,
        tts_day: 30,
        transcribe_min: 20,
        max_custom_styles: 3,
        automation: false,
        watermark: false,
      },
      features: ['Kredit tidak kedaluwarsa', '720p = 2 kredit, 1080p = 3 kredit', 'Tanpa langganan'],
    },
  ];

  for (const p of plans) {
    await pool.query(
      `INSERT INTO plans (slug, label, price_idr, strike_price_idr, duration_days, limits, features)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb)
       ON CONFLICT (slug) DO UPDATE SET
         label = EXCLUDED.label,
         price_idr = EXCLUDED.price_idr,
         strike_price_idr = EXCLUDED.strike_price_idr,
         duration_days = EXCLUDED.duration_days,
         limits = EXCLUDED.limits,
         features = EXCLUDED.features,
         updated_at = now()`,
      [
        p.slug,
        p.label,
        p.price_idr,
        p.strike_price_idr,
        p.duration_days,
        JSON.stringify(p.limits),
        JSON.stringify(p.features),
      ]
    );
  }

  const creditPacks = JSON.stringify([
    { slug: 'credits_20', label: '20 Kredit', credits: 20, price_idr: 10000 },
    { slug: 'credits_50', label: '50 Kredit', credits: 50, price_idr: 20000 },
    { slug: 'credits_150', label: '150 Kredit', credits: 150, price_idr: 50000 },
  ]);

  await pool.query(
    `INSERT INTO price_offers (code, headline, show_price, lifetime_price, lifetime_strike, monthly_price, weekly_price, daily_price, credit_packs, promo_mode, promo_hours, active)
     VALUES
       ('default', 'Sekali bayar. Pakai selamanya.', FALSE, 149000, 499000, 57000, 29000, 9000, $1::jsonb, 'evergreen', 24, TRUE),
       ('promo', 'Sekali bayar. Pakai selamanya.', TRUE, 149000, 499000, 57000, 29000, 9000, $1::jsonb, 'evergreen', 24, TRUE)
     ON CONFLICT (code) DO NOTHING`,
    [creditPacks]
  );

  await pool.query(
    `INSERT INTO app_settings (id, wa_admin, flags)
     VALUES (1, $1, '{"byok_enabled":true,"qris_enabled":true}'::jsonb)
     ON CONFLICT (id) DO UPDATE SET wa_admin = EXCLUDED.wa_admin, updated_at = now()`,
    [adminWa]
  );

  await pool.query(
    `INSERT INTO profiles (email, name, password_hash, plan_slug, status, role, expires_at, credits, token_balance, notes)
     VALUES ($1, 'Admin Pemilik', $2, 'lifetime', 'active', 'admin', NULL, 999999, 9999999, '[admin] no limit')
     ON CONFLICT (email) DO UPDATE SET
       role = 'admin',
       plan_slug = 'lifetime',
       status = 'active',
       expires_at = NULL,
       credits = GREATEST(profiles.credits, 999999),
       token_balance = GREATEST(profiles.token_balance, 9999999),
       password_hash = COALESCE(profiles.password_hash, EXCLUDED.password_hash),
       updated_at = now()`,
    [adminEmail, hashPassword(adminPass)]
  );

  const memberExpiry = new Date(Date.now() + 30 * 86_400_000).toISOString();
  await pool.query(
    `INSERT INTO profiles (email, name, password_hash, plan_slug, status, role, expires_at, credits, token_balance, notes)
     VALUES ($1, 'Member Kreator', $2, 'monthly', 'active', 'user', $3, 50, 10000, '[member] akun member standar')
     ON CONFLICT (email) DO UPDATE SET
       role = 'user',
       status = 'active',
       password_hash = COALESCE(profiles.password_hash, EXCLUDED.password_hash),
       updated_at = now()`,
    [memberEmail, hashPassword(memberPass), memberExpiry]
  );

  const updates = [
    ['upd-1', 'baru', 'Peluncuran Gerakin Studio & 64 Gaya Animasi', 'Bikin video vertikal dari ide sampai MP4 di browser dengan 64 gaya animasi termasuk Paper Collage & 3D Motion khas Gerakin.'],
    ['upd-2', 'lebih-baik', 'Pembayaran QRIS GoPay Otomatis', 'Upgrade paket Harian, Mingguan, Bulanan, Lifetime, dan Kredit kini langsung aktif otomatis setelah scan QRIS.'],
    ['upd-3', 'perbaikan', 'Sandbox Iframe untuk Kode Animasi', 'Kode scene berjalan di iframe terisolasi tanpa akses cookie atau storage parent.'],
  ];
  for (const [id, kind, title, body] of updates) {
    await pool.query(
      `INSERT INTO updates (id, kind, title, body) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING`,
      [id, kind, title, body]
    );
  }

  const tutorials: Array<[string, string, string, string, string, string, number, boolean]> = [
    [
      'tut-1',
      'Mulai dari topik atau naskah sendiri',
      'Mulai Cepat',
      'Pilih mode Ide atau Naskah, tentukan gaya animasi, lalu hasilkan draft scene otomatis.',
      'Pilih mode di Langkah 1 (Ide), atur gaya animasi dari 67 pilihan (coba Paper Collage atau 3D Motion khas Gerakin), lalu klik Kirim ke AI atau pakai API key sendiri (BYOK) agar langsung jadi otomatis.',
      '',
      1,
      true,
    ],
    [
      'tut-2',
      'Rapikan narasi, kamera & tambahkan suara',
      'Produksi',
      'Edit teks tiap scene, sorotan kata, gerakan kamera, dan pilih suara AI atau rekaman sendiri.',
      'Di Langkah 2 kamu bisa edit teks tiap scene, sorotan kata, dan gerakan kamera. Lanjut ke Langkah 3 untuk memilih 30 suara Gemini, rekam suara sendiri, atau upload audio.',
      '',
      2,
      true,
    ],
    [
      'tut-3',
      'Generate animasi & Export MP4 di browser',
      'Export',
      'Kirim batch scene ke AI, cek preview live, atur subtitle/watermark, lalu render MP4 lokal.',
      'Di Langkah 4 kirim batch scene ke AI (atau pakai animasi bawaan), cek preview live, atur subtitle/watermark, lalu klik Export MP4. Video dirender langsung di perangkatmu tanpa antrean server.',
      '',
      3,
      true,
    ],
    [
      'tut-4',
      'Pakai API Key sendiri (BYOK) & kelola proyek',
      'Lanjutan',
      'Hubungkan API key Gemini, Claude, atau ElevenLabs secara aman terenkripsi untuk workflow otomatis.',
      'Buka pengaturan API Key di Studio untuk menambahkan key Gemini, Claude, atau ElevenLabs milikmu. Semua key dienkripsi dengan AES-256-GCM sebelum disimpan dan dapat dihapus kapan saja.',
      '',
      4,
      true,
    ],
  ];
  for (const [id, title, category, summary, content, videoUrl, sortOrder, published] of tutorials) {
    await pool.query(
      `INSERT INTO tutorials (id, title, category, summary, content, video_url, sort_order, published)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO NOTHING`,
      [id, title, category, summary, content, videoUrl, sortOrder, published]
    );
  }
}
