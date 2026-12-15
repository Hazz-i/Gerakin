# Gerakin

Studio video pendek vertikal berbasis AI (React + Vite + TypeScript + Express + PostgreSQL) dengan integrasi **MCP (Model Context Protocol)** untuk menghubungkan AI eksternal langsung ke proyek Gerakin.

## Fitur Utama

- **Studio 4 Langkah**:
  1. **Ide** — Pengaturan topik, audiens, rasio, gaya visual, karakter, durasi, serta generator ide.
  2. **Naskah** — Susunan narasi per scene, kata ditebalkan, latar, dan deskripsi visual.
  3. **Suara** — Pengaturan narator/audio, upload audio, dan sinkronisasi durasi per scene.
  4. **Animasi** — Editor kode animasi per scene, kustomisasi subtitle/latar/watermark/thumbnail, preview player real-time, dan export video MP4.
- **Integrasi MCP (`/mcp`)**:
  - Endpoint Streamable HTTP JSON-RPC 2.0 per akun user (token personal + rate limit + anti-scrape guard + signed `GRK1.` packet).
  - Konfigurasi URL MCP, template prompt, dan link provider melalui panel Admin (**SISTEM → MCP**).
- **Dashboard & Admin**: Manajemen proyek, kredit/langganan (QRIS), pengguna, dan pengaturan sistem.

## Menjalankan Secara Lokal

### Prasyarat

- Node.js 20+
- PostgreSQL

### Instalasi & Konfigurasi

1. Salin `.env.example` menjadi `.env` lalu sesuaikan konfigurasi database dan environment:
   ```bash
   cp .env.example .env
   ```
   - `APP_TYPE=development` & `VITE_APP_TYPE=development`: Login menggunakan username/email + password (`ADMIN_EMAIL` / `ADMIN_PASS`) tanpa Google OAuth.
   - `APP_TYPE=production` & `VITE_APP_TYPE=production`: Login hanya menggunakan Google OAuth.
2. Install dependensi:
   ```bash
   npm install
   ```
3. Jalankan migrasi & seed database (jika diperlukan):
   ```bash
   npm run migrate
   npm run seed
   ```

### Menjalankan Development Server

```bash
npm run dev
```

Atau jalankan terpisah:
- Backend API & MCP: `npm run dev:api` (port `4318`)
- Frontend Vite: `npm run dev:web` (port `5173`, proxy `/api` dan `/mcp` ke `4318`)

## Script Tersedia

- `npm run dev` — Menjalankan backend dan frontend secara bersamaan
- `npm run typecheck` — Pemeriksaan tipe TypeScript (`tsc --noEmit`)
- `npm run build` — Build produksi (`tsc --noEmit && vite build`)
- `npm run migrate` — Menjalankan migrasi PostgreSQL
- `npm run seed` — Mengisi data awal database

## Testing MCP dengan Tunnel (Opsional)

Untuk menguji koneksi MCP dari AI berbasis web (seperti Claude.ai atau ChatGPT) sebelum deploy ke domain publik, arahkan tunnel HTTPS ke port backend `4318`:

```bash
cloudflared tunnel --url http://127.0.0.1:4318
```

Lalu masukkan `<url-tunnel>/mcp` pada menu **Admin → SISTEM → MCP**.
