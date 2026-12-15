# PRD + Build Spec — Platform Video Pendek AI (nama kerja: "Gerakin")

Dokumen ini siap dilempar ke coding agent lokal. Semua keputusan produk, arsitektur, schema, teks UI, dan urutan build sudah ditentukan di sini — agent tidak perlu bertanya, cukup eksekusi fase demi fase dan berhenti di acceptance criteria tiap fase untuk review pemilik.

Catatan IP: produk ini terinspirasi pola kerja Satset Motion (prompt-handoff + engine Canvas + render di browser), tetapi **seluruh kode, teks prompt, teks UI, dan kartu gaya ditulis original**. Jangan menyalin teks/kode dari situs referensi. Kartu gaya yang dipakai adalah `styles-all.json` (64 kartu original) di folder yang sama dengan dokumen ini.

---

## 1. Ringkasan produk

### 1.1 Satu kalimat
Studio web untuk membuat video vertikal pendek (motivasi, edukasi, dakwah, promo UMKM) dalam 4 langkah — Ide → Narasi → Suara → Animasi + Export MP4 — tanpa skill edit, tanpa biaya AI dari pemilik platform, dan tanpa server render.

### 1.2 Cara kerja inti (yang membuat COGS ≈ 0)
1. **Otak generatif dipinjam dari user.** Ide, naskah, dan kode animasi dihasilkan oleh AI milik user sendiri: mode gratis lewat prompt-handoff (aplikasi meracik prompt, user mengirim ke Claude/ChatGPT/Gemini gratisnya, menempel balik jawabannya), atau mode otomatis lewat API key milik user (BYOK: Claude/Gemini). Pemilik platform tidak membayar token untuk user gratis.
2. **Animasi adalah kode, bukan template video.** AI menulis fungsi Canvas 2D per scene (`function (s, ctx)`) yang deterministik terhadap waktu. Satu renderer yang sama dipakai untuk preview, scrub, thumbnail, demo landing, dan export.
3. **Render di perangkat user.** Export MP4 dilakukan frame-per-frame di browser user (WebCodecs + Mediabunny). **Tidak ada VPS/server render.** Server hanya menyimpan akun, proyek, file, dan memproses pembayaran/webhook.
4. **Suara dari key user / pool terbatas.** Gemini TTS dengan key user sendiri (utama), pool key admin berkuota (cadangan), atau manual lewat Google AI Studio, atau rekaman user sendiri.

### 1.3 Target user
- Kreator akun motivasi/quotes/self-improvement yang harus upload tiap hari.
- Pemilik UMKM/toko online yang butuh video promo tanpa menyewa editor.
- Guru, coach, trainer yang mengubah materi jadi video pendek.
- Akun dakwah/renungan.
- Admin sosmed/agensi yang memegang banyak akun.
- Pemula total yang belum pernah edit video.

### 1.4 Keunggulan vs Satset Motion (wajib dibangun, ini pembedanya)
| # | Keunggulan | Implementasi |
|---|---|---|
| 1 | **BYOK API otomatis tanpa copy-paste** | User memasukkan API key Claude/Gemini sendiri → ide/narasi/animasi jalan di dalam aplikasi. Mode copy-paste tetap ada untuk jalur gratis. Ini menghilangkan gesekan terbesar kompetitor. |
| 2 | **Sandbox iframe untuk kode scene** | Kode hasil AI dieksekusi di iframe `sandbox="allow-scripts"` origin terpisah, komunikasi via postMessage. Kompetitor menjalankan kode di main thread origin sama (XSS penuh bila membuka proyek orang lain). |
| 3 | **Key user terenkripsi, tak terlihat admin** | API key disimpan terenkripsi AES-GCM dengan kunci per-user; admin panel hanya menampilkan status (ada/tidak, 4 digit terakhir), tidak pernah plaintext. |
| 4 | **Gaya khas: paper-collage + 3D motion bongkar-isi** | Dua kartu gaya signature (`papercollage-hazz`, `motion3d-hazz` di styles-all.json) jadi gaya unggulan di landing dan default rekomendasi. |
| 5 | **Automation upload untuk user berbayar** | Auto-posting terjadwal ke YouTube/TikTok milik user sendiri sebagai fitur paket Bulanan/Lifetime (di kompetitor hanya admin). Ini alasan upgrade berulang, bukan sekali bayar lalu selesai. |
| 6 | **Sinkron kata presisi** | Visual scene menerima detik tiap kata diucapkan (`s.kata("...")`), caption karaoke dari word-timestamp asli, audit otomatis bila pergantian scene jatuh di tengah ucapan. |
| 7 | **Kuota export di-reserve sebelum render** | Menutup celah export gratis (kompetitor memotong kuota setelah MP4 jadi). Lihat §8.6. |
| 8 | **Reset password mandiri + hapus akun sendiri** | Kompetitor tidak punya; ini standar kepercayaan dan kepatuhan privasi. |

### 1.5 Model bisnis ringkas
Trial gratis 3 hari (1 proyek, 1 export) → Lifetime sekali bayar / Bulanan / paket Kredit export. Harga publik disembunyikan, dibuka per link iklan (`?o=<kode>`). Affiliate 30% Lifetime, 40% Bulanan. Detail §4.

### 1.6 Non-goals
- Bukan editor video timeline bebas (tidak ada track, keyframe manual, potong klip).
- Bukan generator video AI difusi (tidak ada text-to-video model).
- Tidak menyediakan musik berlisensi (user upload sendiri).
- Tidak render di server, tidak menyimpan MP4 hasil export user (kecuali antrean automation, sementara).

---

## 2. Stack persis

| Lapisan | Pilihan | Catatan |
|---|---|---|
| Frontend | React 19 + Vite (Rolldown) + TypeScript | SPA hash-routing (`#/`, `#/tutorial`, `#/admin`), tanpa SSR |
| Styling | CSS biasa + CSS variables | Tanpa Tailwind agar bundle kecil; tema neo-brutalist kertas |
| Validasi | Zod | Parser jawaban AI sangat longgar (default/catch/clamp) |
| Animasi | Canvas 2D murni | Tanpa WebGL, tanpa library animasi |
| Export | WebCodecs `VideoEncoder` + Mediabunny (+ `@mediabunny/aac-encoder` WASM lazy) | Fallback MediaRecorder |
| Backend API | Cloudflare Pages + Workers (`/api/*` same-origin) | Semua endpoint §3.4 |
| File storage | Cloudflare R2 (signed URL) | Fallback Supabase Storage bucket `project-files` |
| Database/Auth | Supabase (Postgres, Auth Google + email/password, RLS, RPC, Edge Functions) | Edge Function untuk OAuth YouTube/TikTok |
| Pembayaran | QRIS GoPay milik pemilik (alur seperti SnapClips) | Bukan Lynk/Mayar; lihat §15 |
| AI teks | Claude / ChatGPT / Gemini (akun user, handoff) atau API key user (BYOK) | Tanpa key platform untuk user gratis |
| AI suara | Gemini TTS (key user → pool admin → Chirp 3 HD backup) | Manual AI Studio sebagai jalur tanpa key |
| Transkripsi | Gemini listen (utama) + Whisper server (cadangan berkuota) | Untuk word-timestamp subtitle |
| Analytics | Meta Pixel | PageView, ViewContent, CompleteRegistration, StartTrial, Purchase |
| Font | Plus Jakarta Sans, Baloo 2, Patrick Hand (Google Fonts) | Font subtitle tambahan dimuat lazy |

Aturan bundle: code-split per rute (landing / studio / admin / tutorial / automation / exporter / voice). Target bundle awal landing < 150 KB gzip; studio dimuat setelah login.

---

## 3. Arsitektur

### 3.1 Diagram teks
```
[Browser user]
  Landing (demo canvas live) ──CTA trial──▶ /app?trial
  Studio SPA (React)
    ├─ Prompt builder ──handoff──▶ Claude/ChatGPT/Gemini milik user ──paste balik──▶ Parser Zod
    ├─ BYOK client ──API key user──▶ Anthropic/Google API (langsung / via Worker proxy tipis)
    ├─ Engine Canvas (iframe sandbox) ── renderFrame(t) ──▶ Preview / Scrub / Thumbnail
    ├─ Voice: rekam/upload lokal (IndexedDB) + Gemini TTS via /api/gemini/tts
    └─ Exporter: WebCodecs + Mediabunny ──▶ MP4 diunduh user (TIDAK lewat server)
        │  HTTPS, Bearer Supabase JWT
[Cloudflare Pages + Workers /api/*]
    ├─ account / offer / quota / lynk webhook / affiliate / feedback / updates
    ├─ gemini proxy (TTS, listen, style) + voice/hear (Whisper) + sfx/pick
    ├─ projects sync + files signed-URL ──▶ R2
    └─ prompt/share ──▶ /api/p/<id> (halaman prompt untuk mode link)
        │
[Supabase] Auth (Google/email) · Postgres (RLS) · RPC · Edge Functions (youtube-auth, tiktok-auth)
        │
[Lynk.id] checkout eksternal ──webhook──▶ Worker ──▶ aktivasi paket
[Meta Pixel] PageView/ViewContent/CompleteRegistration/StartTrial/Purchase
```

### 3.2 Prinsip arsitektur
- **Local-first:** proyek disimpan di localStorage (`sm-projects`, `sm-project:<id>`) + IndexedDB untuk audio; sync debounce 8 detik ke server. Aplikasi tetap jalan saat offline sesaat.
- **Copy-layer API:** setiap operasi punya endpoint `/api/*`; bila endpoint mengembalikan 404, client fallback ke RPC/tabel Supabase langsung. Ini membuat migrasi backend bertahap aman.
- **Deterministik:** `renderFrame(project, t)` murni dari waktu; tidak ada `Math.random` tanpa seed, tidak ada state antar-frame. Inilah yang membuat preview = export.
- **Satu kontrak scene:** semua gaya, termasuk custom, bermuara ke `function (s, ctx)`.

### 3.3 Data model (Postgres)
Kolom penting saja; semua tabel `id uuid pk`, `created_at`, `updated_at` kecuali disebut lain. RLS: user hanya membaca/menulis baris miliknya; admin via RPC `security definer` dengan cek role.

| Tabel | Kolom penting | Fungsi |
|---|---|---|
| `profiles` | `user_id fk`, `email`, `name`, `plan_id fk`, `status` (active/disabled), `role` (user/admin), `expires_at`, `credits int`, `ref_code` (affiliate pengikat), `offer_code`, `limits_override jsonb`, `notes` (`[gratis]` = comp) | Akun + paket aktif |
| `plans` | `slug` (trial/lifetime/monthly/credits), `label`, `price_idr`, `duration_days`, `limits jsonb`, `features jsonb`, `styles jsonb` | Definisi paket. `limits`: `max_projects, max_scenes, max_minutes, exports_month, export_credits, ai_day, tts_day, transcribe_min, max_custom_styles` |
| `price_offers` | `code unique`, `headline`, `show_price bool`, `lifetime_price`, `monthly_price`, `credit_packs jsonb`, `lynk_links jsonb`, `promo_mode` (date/evergreen), `promo_ends_at`, `promo_hours`, `active` | Harga per link iklan `?o=` |
| `sales` | `user_id`, `product` (lifetime/monthly/credits), `amount_idr`, `source` (lynk/manual), `lynk_ref`, `status` (active/unclaimed/unknown_product), `buyer_email`, `buyer_phone`, `claimed_by` | Penjualan + klaim |
| `affiliates` | `user_id`, `code unique`, `wa_number`, `bank_name`, `bank_account`, `ewallet`, `status` (pending/approved/rejected), `commission_override jsonb` | Afiliator |
| `affiliate_sales` | `affiliate_id`, `sale_id`, `commission_idr`, `status` (pending/paid), `paid_at` | Komisi |
| `affiliate_promos` | `title`, `video_url`, `caption` | Materi promo untuk afiliator |
| `projects` | `user_id`, `name`, `data jsonb` (ide, scenes, style, settings), `scene_count`, `duration_sec`, `thumb_url`, `deleted_at` | Proyek (stub di client bila banyak) |
| `project_files` | `project_id`, `kind` (voice/music/photo/logo/thumb), `r2_key`, `mime`, `bytes` | File biner di R2 |
| `user_keys` | `user_id`, `provider` (gemini/claude), `ciphertext`, `iv`, `last4`, `status` | BYOK terenkripsi; admin tidak bisa membaca plaintext |
| `usage_events` | `user_id`, `kind` (export/ai/tts/transcribe), `amount`, `meta jsonb`, `day date` | Meter kuota harian/bulanan |
| `quota_reservations` | `user_id`, `kind`, `amount`, `status` (held/committed/released), `expires_at` | Reserve kuota export (§8.6) |
| `shared_arts` | `style jsonb`, `audience` (all/user_id), `curated_by` | Gaya custom kurasi admin |
| `yt_queue` / `tt_queue` | `user_id`, `project_id`, `file_key`, `title`, `description`, `tags`, `scheduled_at`, `status` (queued/uploading/done/failed), `remote_id` | Automation upload user |
| `social_accounts` | `user_id`, `provider` (youtube/tiktok), `channel_name`, `channel_thumb`, `token_ciphertext` | OAuth user, token server-side saja |
| `app_settings` | `id=1`, `lynk_links jsonb`, `wa_admin`, `flags jsonb` | Konfigurasi global |
| `activity_log` | `user_id`, `event`, `meta jsonb` | Feed aktivitas admin (batch 30 dtk dari client) |
| `feedback` | `user_id`, `kind` (saran/masalah/lainnya), `body`, `images jsonb`, `status` (baru/dibaca/direncanakan/selesai), `page`, `ua` | Feedback user |
| `updates` | `kind` (baru/lebih-baik/perbaikan), `title`, `body`, `published_at` | Riwayat update |
| `prompt_shares` | `id short`, `prompt text`, `expires_at` | Mode link prompt `/api/p/<id>` |
| `cleanup_runs` | `kind`, `removed`, `ran_at` | Jejak pembersihan file antrean |

RPC penting: `my_access()`, `claim_trial()`, `consume_quota(kind, meta)`, `reserve_quota(kind, amount)`, `commit_reservation(id)`, `release_reservation(id)`, `claim_lynk(email?, phone?)`, `check_affiliate(code)`, `set_my_ref(code)`, `my_affiliate_dashboard()`, `get_offer(code)`, `admin_*` (create/set-email/set-password/delete user, add credits, record sale, lynk assign, offer stats, affiliate summary/sync, usage summary, capacity).

### 3.4 API endpoints `/api/*` (Worker, same-origin)
Semua kecuali `public/*` dan `lynk/webhook` wajib header `Authorization: Bearer <supabase-jwt>`. Respons error: `{error: string}` dengan pesan Bahasa Indonesia siap tampil.

- **Account:** `GET /api/account/me`, `POST /api/account/trial`, `POST /api/account/claim {what:'ref'|'offer', code}`
- **Public:** `GET /api/public/offer?code=`, `GET /api/public/offer-mine`
- **Quota:** `POST /api/quota/reserve`, `POST /api/quota/commit`, `POST /api/quota/release`, `POST /api/quota/consume {kind, meta}`
- **Lynk:** `POST /api/lynk/webhook` (verifikasi merchant key), `GET /api/lynk/mine` (polling aktivasi)
- **Affiliate:** `GET /api/affiliate/me`, `POST /api/affiliate-apply/submit`, `GET /api/affiliate-apply/mine`, admin: `list`, `decide`
- **Prompt:** `POST /api/prompt/share` → `{id}`, `GET /api/p/<id>` (HTML teks prompt)
- **AI BYOK proxy tipis:** `POST /api/ai/ask {provider, prompt, model}` — meneruskan dengan key user dari `user_keys`, tidak menyimpan prompt
- **Gemini:** `POST /api/gemini/tts`, `GET /api/gemini/ttsget`, `POST /api/gemini/listen`, `POST /api/gemini/style`, `GET /api/gemini/sample?voice=`, `GET /api/gemini/status`, `POST /api/gemini/mykeys`, `POST /api/gemini/check`, `POST /api/gemini/backup`
- **Voice:** `POST /api/voice/hear?lang&for=sync|subtitle`, `GET /api/voice/transcribe-quota`
- **SFX:** `POST /api/sfx/pick {sceneText}` → daftar efek rekaman yang cocok
- **Projects/files:** `PUT /api/projects/put`, `GET /api/projects/list`, `POST /api/projects/drop`, `POST /api/files/sign`, `POST /api/files/set`, `GET /api/files/mode`, `GET /api/projectfile/<id>`
- **Prefs/mirror:** `GET /api/prefs/get`, `PUT /api/prefs/put`, `POST /api/mirror/write`, `GET /api/mirror/list`
- **Saldo Token AI (opsional fase lanjut):** `GET /api/saldo/`, `POST /api/saldo/ai`
- **Feedback/updates:** `POST /api/feedback/send`, `GET /api/feedback/mine`, `GET /api/updates/list`
- **Activity/sync admin:** `POST /api/activity/log`, `GET /api/sync/admin?t=<tabel>`
- **Automation:** `POST /api/yt/enqueue`, `GET /api/yt/queue`, `POST /api/tt/enqueue` (+ Edge Function `youtube-auth`, `tiktok-auth` untuk OAuth callback)

---

## 4. Funnel: landing → login → trial → checkout → affiliate

### 4.1 Landing page (`/`)
Struktur atas ke bawah, tanpa header/nav, tanpa testimoni, tanpa cookie banner:
1. **Hero:** badge "Tanpa skill edit video", H1 besar, subcopy 2 kalimat, CTA primer "Lihat demonya" (anchor `#demo`), CTA sekunder "Cobain Trial Gratis" → `/app?trial`. Kanan: mockup HP berisi demo canvas live (mesin asli, bukan rekaman) + chip melayang "Subtitle otomatis", "Suara narator", "MP4 siap upload".
2. **Demo gaya:** 7 kartu canvas live (Scribble 3D, UI Website, Blueprint, Futuristik, Retro 80-an, Garis Satu, Paper Collage Khas bertanda "baru"), tiap kartu nama + deskripsi 1 baris, diputar adaptif 15/20/30fps sesuai kemampuan device. Di bawahnya kartu lebar "Bisa bikin gaya desain sendiri".
3. **Use-case promo:** cerita orang pertama UMKM (foto produk masuk ke animasi, ajakan beli + kontak di akhir), demo dengan tombol "Putar dengan suara".
4. **Cara kerja:** 4 kartu bernomor (Tulis topik → Dapat naskah → Kasih suara → Animasi & export).
5. **Buat siapa:** 6 kartu audiens (§1.3).
6. **Perbandingan:** cara lama 2–3 jam/video vs cara kita belasan menit/video.
7. **Fitur:** 12 tile (ide & naskah AI, suara narator, subtitle bergaya, banyak gaya, gaya custom, tanpa biaya AI/API, promo produk, warna brand & watermark, SFX otomatis, HP & laptop, export MP4 720×1280, dipandu tiap langkah).
8. **Trial:** kartu "Trial gratis" + daftar centang + batas persis: "Trial 3 hari: 1 proyek dan 1 kali export. Mau lebih? Upgrade kapan saja dari dalam aplikasi." CTA trial + microcopy "Cukup login pakai Google, tanpa nunggu admin."
9. **Section harga — tersembunyi secara default** (`hidden`), hanya tampil bila offer dari `?o=` mengaktifkan `show_price`. Isi: headline lifetime, kartu harga + coretan, countdown promo, tombol beli langsung ke Lynk Lifetime. Mode promo: `date` (berakhir tanggal tertentu) atau `evergreen` (countdown per pengunjung dari kunjungan pertama, disimpan localStorage, default 24 jam).
10. **FAQ:** 7 accordion (tidak bisa edit, biaya AI, HP, gaya custom, jualan, suara AI wajib?, cara trial).
11. **CTA akhir + footer minimal:** "Masuk", "Kebijakan Privasi", "Syarat & Ketentuan". Tanpa alamat/sosmed.

Atribusi landing: `?o=<kode>` → localStorage `sm-offer` (lowercase, min 2 char, tanpa expiry, param dibersihkan dari URL kecuali di webview); `?ref=<kode>` → `sm-ref {code, at}` (uppercase maks 20, berlaku 30 hari, terakhir menang). Offer ter-resolve: `GET /api/public/offer` → terikat akun via `/api/public/offer-mine` setelah login. Pixel `ViewContent` hanya bila harga ditampilkan.

### 4.2 In-app browser redirect
Deteksi UA Instagram/Facebook/TikTok/LINE/Threads/Android WebView. Tampilkan kotak "Buka di Chrome dulu, ya" (Android: tombol intent `intent://…;package=com.android.chrome`, iOS: instruksi manual buka Safari) + tombol salin link. URL yang dibawa **wajib** menyisipkan kembali `?o=` dan `?ref=` dari localStorage agar atribusi tidak hilang. Alasan ditampilkan ke user: login Google tidak jalan di browser dalam aplikasi.

### 4.3 Login / register
- **Tidak ada register mandiri.** Daftar hanya lewat Google OAuth Supabase (`signInWithOAuth({provider:'google', redirectTo: origin + '/app'})`). Email/password (`signInWithPassword`) hanya untuk akun buatan admin. Tambahan kita: reset password mandiri via email Supabase.
- Layar `/app` heading "Masuk", subteks "Pakai Google, atau akun yang dibuatkan admin." Layar `/app?trial` heading "Cobain trial gratis", subteks "Masuk pakai akun Google, trial 3 hari langsung aktif. Tanpa kartu, tanpa nunggu admin." — perbedaan hanya kosmetik judul.
- Isi kartu: tombol "Lanjut dengan Google", divider "atau masuk dengan email", field Email + Password (toggle lihat), tombol "→ Masuk", baris "Belum punya akun? Klik "Lanjut dengan Google" untuk trial gratis.", link Kebijakan Privasi. Tanpa tab register, tanpa nama, tanpa provider lain.
- Error diterjemahkan: "Email atau password salah.", "Email belum dikonfirmasi."
- Sumber login dicatat (`password|google|google-trial`) ke activity log. Session Supabase `persistSession + autoRefreshToken`; tujuan setelah login (mis. `#/tutorial`) dipulihkan dari sessionStorage.

### 4.4 Trial otomatis
Sesudah login: `GET /api/account/me` (fallback RPC `my_access`). Profil kosong → `POST /api/account/trial` (fallback RPC `claim_trial`) → buat profil plan `trial`, `expires_at = sekarang + 3 hari 23:59`, pixel `CompleteRegistration` + `StartTrial`. Limit trial: **3 hari, 1 proyek, 1 export, durasi preset ≤ 1 menit, Premium Transkrip 3 menit/hari, watermark kredit kecil di video**. Semua akun baru otomatis trial (bukan hanya dari `/app?trial`). Risiko multi-akun Google diterima; penangkalnya hanya limit ketat itu.

### 4.5 Gate states (studio terkunci, proyek tetap aman)
| State | Teks | Aksi |
|---|---|---|
| Gagal memuat akun | "Gagal memuat akun. Coba muat ulang." | Tombol muat ulang |
| Belum terdaftar | "Login berhasil, tapi akun ini belum diaktifkan admin." | Chat admin |
| Dinonaktifkan | "Akun dinonaktifkan. Hubungi admin." | Chat admin |
| Trial habis | "Trial kamu sudah habis. Proyekmu aman, upgrade untuk lanjut export." | Modal upgrade |
| Masa aktif habis | "Masa aktif paketmu habis. Proyekmu aman." | Modal upgrade |
| Bukan admin di `#/admin` | redirect ke studio | — |

Timer kunci tepat di `expires_at`; refresh data akun saat tab kembali visible setelah > 5 menit.

### 4.6 Paket & harga default
Harga bisa dioverride per offer; default bundle:
- **Lifetime Rp99.000** sekali bayar (harga tampil di akun bisa Rp149.000 tergantung offer), export unlimited, proyek maks 10 (base), semua gaya + custom, automation upload.
- **Bulanan Rp57.000 / 30 hari**, export unlimited selama aktif.
- **Kredit:** Rp10.000 = 10+2 bonus = 12 kredit; Rp20.000 = 20+6 = 26 kredit; akun aktif selamanya; export 2 kredit per video.
- **Token AI (opsional, fase lanjut):** saldo rupiah untuk AI server, Rp15.000→15.000 s/d Rp300.000→350.000, 1 token = Rp10.
Limit per plan di `plans.limits` (§3.3), bisa dioverride per user di `profiles.limits_override`. Tag `[gratis]` di notes = akun comped admin.

### 4.7 Modal upgrade
Pemicu (`reason`): `project` (proyek penuh), `export` (kredit/export habis), `expired`, `browse`, `ending` (trial mau habis), `ended`. Isi: judul sesuai reason, mis. "Kreditmu kurang buat export" + "Sisa kreditmu {n}, sekali export butuh {t} kredit."; kartu Lifetime/Bulanan/paket kredit + countdown promo bila offer aktif; tombol WA admin terisi otomatis: "Halo admin, saya {nama} ({email}). Trial saya sudah habis, saya mau tanya soal pembelian paket."

### 4.8 Checkout Lynk.id
1. Layar ringkasan "Pilihanmu" + "Total bayar". Bila user belum terikat affiliate, ada field kode affiliate, divalidasi debounce 400 ms ke `check_affiliate`; bonus pembeli ditampilkan: Lifetime +10 proyek (jadi 20), Bulanan pertama +7 hari (jadi 37 hari), kredit +10.
2. Tombol "Bayar otomatis via Lynk.id", catatan: "QRIS, e-wallet, atau transfer bank. Saat checkout, isi email {email} supaya paketmu langsung aktif tanpa konfirmasi."
3. URL checkout dari offer → fallback `app_settings.lynk_links`; bila kosong tampil "Pembayaran {label} belum dibuka. Chat admin lewat WhatsApp…" Klik bayar langsung mengikat kode ref ke akun.
4. **Polling aktivasi** tiap 10 detik maks 20 menit (`GET /api/lynk/mine` → RPC `claim_lynk()` + fingerprint plan/kredit/expiry) → sukses: "Pembayaran masuk! 🎉" + popup "Selamat, paket {label}-mu aktif! 🎉". Popup juga terpicu deteksi perubahan akun vs snapshot localStorage ≤ 24 jam (kasus bayar di tab lain).
5. Webhook `POST /api/lynk/webhook`: verifikasi merchant key, produk dikenali dari judul mengandung Lifetime/Bulanan/Kredit+jumlah dan harga; email pembeli sama dengan akun → aktif otomatis + pixel `Purchase {content_name, currency:'IDR', value}`; beda email → status `unclaimed`.
6. Klaim email lain: "Sudah bayar di Lynk.id pakai email lain?" + field email + HP (digit ≥ 6) → `claim_lynk(p_email, p_phone)`. Fallback manual: halaman `/konfirmasi?p=&k=LI-XXXXXXXX` + WA admin. Admin bisa assign manual dari panel.

### 4.9 Affiliate lifecycle
Banner "Gabung affiliate" (hanya paket Lifetime/Bulanan) → form nomor WA + bank (12 bank) / e-wallet (DANA/OVO/GoPay/ShopeePay/LinkAja) → approve admin → popup "Ajuan affiliate kamu diterima!" + lengkapi rekening bila belum → dashboard: kode/link `?ref=`, klik/daftar/bayar, komisi pending/terbayar, materi promo video, aturan lengkap di UI. Komisi: **Lifetime 30% sekali, Bulanan 40% tiap pembayaran termasuk perpanjangan, paket kredit 0%**, bisa dioverride per afiliator. Pencairan manual tombol "Cairkan {Rp} via WhatsApp", tanpa minimum. Atribusi: kode saat bayar diutamakan, satu akun satu afiliator, tidak bisa mengikat diri sendiri.

---

## 5. Studio 4 langkah

Navigasi atas: `1. Ide → 2. Narasi → 3. Suara → 4. Animasi`. Export berada di dalam langkah Animasi, bukan langkah terpisah. Sidebar kanan selalu menampilkan daftar proyek (cari, rename, duplikat, indikator titik hijau per langkah selesai, "Tambah Proyek Baru" yang memicu modal upgrade bila jatah penuh). Nama proyek di atas merangkap nama file video. Autosave lokal + sync.

### 5.1 Langkah 1 — Ide
Pengaturan kiri:
- **Mulai dari:** Minta ide dari topik / Saya punya ide sendiri / Saya punya naskah sendiri / Dari video referensi / Dari audio atau video / Dari transkrip.
- **Mode masuk (kartu pilihan di awal proyek):** (1) Minta ide topik — AI usulkan 5 ide; (2) Pakai narasi/naskah sendiri — teks user dipakai persis, AI hanya memecah scene + visual; (3) Promosi produk/jasa — form khusus: nama produk/jasa (wajib), kelebihan/manfaat, harga normal, harga promo, kontak/WA/link, foto produk; AI menulis naskah jualan soft-selling, harga/nama/kontak ditampilkan persis seperti diisi (tidak dikarang), foto produk masuk scene; (4) Dari video/audio/transkrip referensi — transkrip jadi bahan narasi.
- **Jenis konten/genre:** Motivasi, Fakta & Edukasi, Tips Praktis, Cerita, plus daftar 16 jenis di atas; genre mengubah aturan prompt (motivasi wajib metafora, fakta wajib konkret, tips wajib langkah, promo wajib soft-selling).
- **Tombol + "Buat gaya sendiri"** di bawah grid gaya: tiga jalur — (a) tulis sendiri: nama + deskripsi kata, dimensi 2D/3D, palet, latar, gerak, pratinjau langsung; (b) dari foto: upload foto referensi, AI art-director membaca palet/komposisi/tekstur jadi kartu gaya; (c) dari video: upload/link video, ekstraksi frame (perlu key Gemini sendiri), AI meniru grammar gerak + look. Hasil ketiganya kartu gaya schema sama, tersimpan, bisa dipakai ulang/edit/hapus, dibatasi max_custom_styles, peringatan konsistensi tampil.
- **Bahasa:** Indonesia, English, Melayu, العربية, Español, Português, हिन्दी, 中文, 日本語, 한국어, Français, Deutsch.
- **Jenis konten:** Motivasi, Edukasi, Bisnis, Psikologi, Sejarah, Religi, Kesehatan, Parenting, Kuliner, Teknologi, Finansial, Cerita, Berita, Review Produk, Hiburan, Olahraga.
- **Topik video** (teks bebas, boleh kosong = AI bebas memilih), **Durasi** preset 30 dtk–10 mnt + custom slider 15 dtk–10 mnt (di atas 1 menit terkunci untuk trial), **Catatan & ajakan penutup** (terbawa ke video berikutnya), **Gaya video** (64 kartu, kategori + pencarian), **Karakter**, **Warna brand**, **Tempo** (Energik/Santai), **Transisi**, **Ukuran video** (9:16, 16:9, 1:1, 3:4).
Tengah: 5 kartu ide hasil AI (judul, hook, sinopsis), ide terpilih disorot, tombol "Lanjut ke Narasi". Komponen "Kirim ke AI" (§6.1) dipakai di sini dan semua tahap generatif.

### 5.2 Langkah 2 — Narasi
Kartu per scene, semua bisa diedit: teks narasi, arahan visual, "Kata ditebalkan" (kata sorotan subtitle), gerakan kamera (Otomatis, Zoom in/out, Pan kiri/kanan, Tilt atas/bawah, Dolly in, Statis), foto per scene (upload/URL/hapus), durasi otomatis bisa disesuaikan per scene, total durasi tampil. Tombol generate ulang naskah via AI, tombol lanjut ke Suara. Tips tampil: periksa narasi sebelum suara karena suara mengunci timing. Caption + hashtag sosmed sudah ditulis AI di tahap ini.

### 5.3 Langkah 3 — Suara
Pemutar waveform, daftar sinkron per scene (mis. 8/8), transkrip. Pilihan jalur suara §9. Kontrol: 30 voice Gemini dengan pratinjau + label gender/karakter, "Gaya bicara" teks bebas, kecepatan, "Buat ulang suara", kartu "Pakai key Gemini sendiri", panel "Buat manual lewat Google AI Studio", upload/rekam suara sendiri, meter "Premium Transkrip hari ini".

### 5.4 Langkah 4 — Animasi + Export
- Kiri: batch scene (mis. "Scene 1–3 / 4–6 / 7–8 Selesai"), "Scene per kirim" 1–6, generate ulang per batch, "Revisi animasi", "Edit kode" (kode scene bisa diedit langsung, render-test sebelum simpan).
- Tengah: preview player rasio terpilih + subtitle, timeline thumbnail scene + durasi, editor per scene (narasi, kata sorotan, tema latar Gelap/Terang, detik, arahan visual).
- Tab: **Subtitle** (17 gaya, 23 font, ukuran/posisi/warna, jumlah kata 2–5/kalimat), **Latar** (16 pola + warna custom), **Watermark/Logo** (upload, posisi/ukuran/opacity), **Thumbnail** (upload gambar tampil ±1 detik pertama, atau prompt gambar untuk ChatGPT), **Judul & Deskripsi** (caption+hashtag TikTok/Instagram/Shorts/YouTube/Facebook dengan tombol salin, generate ulang AI).
- Panel **Export video**: resolusi Otomatis/720p/1080p/4K, biaya kredit tampil, peringatan "jadi MP4 di perangkatmu sendiri, jangan tutup tab ini", progres per frame, tombol unduh hasil. Detail §8.

### 5.5 Karakter, brand, gaya custom
- **Karakter:** 14 preset faceless (Tanpa karakter, Cewek berhijab, Cowok muslim, kasual, Ibu/Ayah, anak, Guru, Dokter, Nenek, Kakek, dll) + Character Builder (warna kulit, rambut/hijab, setelan, baju, bawahan, sepatu, aksesori, warna, pratinjau depan/samping/belakang/gerak, nama + kepribadian untuk prompt AI). Karakter konsisten di semua scene.
- **Warna brand:** Otomatis (ikut gaya) atau warna primer/sekunder sendiri, berlaku lintas video.
- **Gaya custom "Buat gaya sendiri":** deskripsi kata (nama, deskripsi, dimensi 2D/3D, palet, latar, gerak) dengan pratinjau langsung; atau tiru foto/video referensi (ekstraksi frame, perlu key Gemini sendiri); ekspansi opsional via AI; gaya tersimpan bisa dipakai ulang, dibatasi `max_custom_styles`. Peringatan UI: gaya custom bisa render tidak konsisten.
- **Transisi:** 18 opsi (Otomatis, Fade, Slide, Zoom, Putar, Iris, Blur, Glitch, Wipe, Flip, dll).

---

## 6. Sistem prompt

Semua teks prompt ditulis original oleh tim kita mengikuti struktur dan aturan kualitas di bawah. Prompt adalah produk inti — perlakukan sebagai kode: versioning, uji dengan akun Claude Free kelas Sonnet, target jawaban pertama langsung terparse tanpa repair.

### 6.1 Komponen "Kirim ke AI" (generik, semua tahap)
Pilihan tersimpan per user: AI `claude|chatgpt|gemini|deepseek|grok` (default Claude, label "Paling cocok. Perintah langsung terisi."), cara kirim `prompt|link|file`, cara jawaban `chat|file`.
- **Claude:** prefill `https://claude.ai/new?q=<prompt>` bila URL ≤ 60.000 char; lebih panjang → prompt disalin, buka `claude.ai/new`, user Ctrl+V, hint "Perintahnya bisa muncul sebagai lampiran, itu normal".
- **ChatGPT:** prefill `https://chatgpt.com/?q=` hanya bila URL ≤ 12.000 char; sisanya copy-paste.
- **Gemini/DeepSeek/Grok:** tanpa prefill; buka aplikasinya, prompt disalin otomatis. Mode link dipaksa jadi prompt untuk Gemini.
- **Mode link:** prompt di-POST ke `/api/prompt/share`, pesan pendek yang dikirim: "Buka link ini dan kerjakan SELURUH perintah di dalamnya persis seperti yang diminta (jangan diringkas, jangan bertanya dulu): {origin}/api/p/<id>". Bila AI menjawab tidak bisa membuka link, UI menyuruh menyalakan web search atau memakai mode file.
- **Mode file:** unduh `perintah-<brand>.md`, user melampirkan manual. Jawaban file: prompt ditambah instruksi menulis seluruh jawaban ke satu file teks `jawaban-<brand>.txt` (bukan untuk Gemini); user upload (maks 5 MB) atau paste jawaban chat ke kotak di bawah.
- **Anti-terpotong:** prompt ≥ 6.000 char dibungkus penanda akhir `=== AKHIR PERINTAH ===`; instruksi: bila penanda tidak ada, jawab hanya `PERINTAH TERPOTONG`. UI mendeteksi jawaban itu dan menyuruh kirim ulang via file/link/chat baru. Paste yang ternyata masih berisi prompt juga ditolak dengan pesan jelas.
- **Mode BYOK otomatis (keunggulan kita):** bila user punya API key tersimpan, tombol utama berubah jadi "Buat otomatis" — prompt dikirim via `/api/ai/ask` dengan key user, jawaban langsung diparse tanpa pindah tab. Kegagalan API (limit/key salah) menampilkan error + tawaran fallback ke mode handoff.
- Semua prompt ditutup kalimat: "Jangan gunakan artifact/canvas dan jangan menambahkan penjelasan di luar format yang diminta."

### 6.2 Prompt Ide
Struktur: role penulis konten video pendek; parameter (genre, bahasa, topik, durasi, gaya, karakter); aturan genre (motivasi wajib metafora; cerita, fakta/edukasi, tips, promo masing-masing punya sub-tema, jenis hook, nada, alur); bahan wajib per ide dirakit acak oleh aplikasi (sub-tema + 1 dari ±40 lensa metafora + jenis hook + nada) agar hasil tidak pasaran; ide lama user dilarang diulang; larangan klise eksplisit (tangga kesuksesan, tetesan air melubangi batu, kepompong jadi kupu-kupu, gunung es, "1% setiap hari", dan sejenisnya — daftar kita sendiri); `visualStyle` wajib formula [gaya]+[pencahayaan]+[palet]+[komposisi]+[metafora/adegan].
Output persis satu blok ```json:
```json
{"ideas":[{"title":"...","hook":"...","angle":"...","genre":"motivasi","visualStyle":"..."}]}
```
Tepat 5 ide.

### 6.3 Prompt Narasi (prompt terbesar, ±10 KB inti + fragmen kondisional)
Aturan kualitas wajib:
- Tulis seperti orang berbicara langsung ke temannya, bukan poster kata mutiara; monolog utuh dulu, baru dipotong per scene.
- Energik 4–12 kata/scene, santai 6–16 kata/scene; bahasa lisan ("gak, udah, kok, sih"); larangan kata tinggi (esensi, paradigma, resiliensi, validasi, dll — daftar kita) dan slogan beruntun.
- Struktur penahan penonton: Hook (≤10% durasi, maks 12 kata) → Lock-in → poin terkuat kedua di awal, terkuat jadi klimaks → Rehook 1–3× → penutup + ajakan.
- Tiap scene wajib `visual` konkret: benda nyata dirinci ciri bentuknya, aksi terlihat, **faceless total** termasuk benda (tanpa mata/hidung/mulut di apa pun); bila tanpa karakter, manusia diganti benda/metafora; `theme` paper/dusk/night; `duration`; `emphasis` 1 kata; `camera` tidak boleh sama berurutan; `photo` opsional untuk promo.
- Varian: promo soft-selling (jujur, jangan mengarang harga/testimoni), narasi kreator dipakai persis kata-per-kata, narasi kasar dirapikan, sesuaikan naskah lama ke durasi baru, scene cepat vs esai panjang, mode cerita kontinu.
- Hook cover tiga bagian dibaca jadi satu kalimat: `atas` 2–4 kata, `besar` 1–3 kata pukulan, `bawah` 3–6 kata membuka penasaran, total maks 12 kata, celah penasaran + spesifik (angka/waktu/orang dekat), dilarang kata kosong/emoji/membocorkan akhir.
- Metadata SEO lahir sekalian (§6.5).
Output persis satu blok ```json:
```json
{"title":"...","style":"<id gaya atau kosong>","newStyle":null,
 "hook":{"atas":"...","besar":"...","bawah":"...","scene":1},
 "background":{"paper":{},"dusk":{},"night":{}},
 "seo":{"keyword":"...","title":"...","description":"...","short":"...","tags":[],"hashtags":[]},
 "scenes":[{"narration":"...","visual":"...","theme":"paper","duration":6,
            "emphasis":"kata","camera":"push","photo":null}]}
```
Mode gaya: `auto` = AI memilih id gaya dari daftar yang diberikan; `auto-new` = AI merancang gaya baru di field `newStyle`.

### 6.4 Prompt Animasi per scene
Dua jalur:
- **Engine bawaan:** role animator motion-graphic + kontrak `function (s, ctx)` + dokumentasi API engine (§7.2, diringkas ke dalam prompt) + `direction` kartu gaya terpilih + maks 2 contoh kode demo gaya itu + brief per scene (teks narasi, visual, tema, durasi, **detik tiap kata diucapkan**, kata sorotan, kamera). Batch 1–6 scene per kirim.
- **Bebas/custom:** role senior motion designer/creative coder menulis Canvas 2D mentah full-screen, melukis latar/subtitle/transisi sendiri, fungsi murni dari `s.t`, tanpa `Math.random`/DOM/fetch, faceless.
Output persis satu blok ```js dipisah penanda:
```js
// ===== SCENE 1 =====
(s, ctx) => { /* ... */ }
// ===== SCENE 2 =====
(s, ctx) => { /* ... */ }
```
Varian: 1 scene, revisi scene ("Revisi animasi" + arahan user), perbaiki-error (kode saat ini + pesan error aplikasi), mode cerita kontinu dengan blok dunia yang ditulis sekali lalu ditempel otomatis ke tiap scene. Aturan keras di prompt: satu blok kode saja tanpa prosa, timing hanya dari `s.t`/`s.dur`, margin aman subtitle, jangan menggambar wajah.

### 6.5 Prompt Metadata + Thumbnail
Metadata disisipkan ke prompt narasi dan juga prompt batch tersendiri. Aturan: 1 kata kunci utama frasa pencarian nyata (2–4 kata yang benar-benar diketik orang) + 2–3 turunan; title maks 70 char kata kunci di awal; description terstruktur ±700 char; short ±150 char; tags 10–15 total < 400 char; hashtags 4–6 spesifik, dilarang #viral/#fyp/#shorts (ditambah otomatis aplikasi). Output JSON per platform (TikTok/Instagram/Shorts/YouTube/Facebook).
Thumbnail gambar: prompt untuk generator gambar ChatGPT — langsung generate, jangan tanya balik; rasio, gaya (14 preset: ikut gaya video, flat, kartun, sketsa, cat air, kertas potong, minimalis, poster, komik, retro, pixel, foto nyata, 3D clay, 3D sinematik), palet hex brand/gaya, maks 2–3 elemen, teks hook 2–5 kata, wajib tanpa wajah.

### 6.6 Prompt Gaya Custom
Art director mengubah ide kasar/foto/video referensi menjadi JSON `{name, prompt, look, finish, colors[3 hex], pace, mascot, background{3 tema}, demo[4 scene]}`; `prompt` 4–7 kalimat formula gaya+cahaya+palet hex+komposisi+gerak+hindari, wajib kalimat faceless. Jawaban satu blok ```js berisi penanda gaya + JSON + 4 scene demo berkode. Varian: deskripsi gaya dari gambar (6–10 kalimat terurut teknik→hindari, JSON saja), tiru video referensi (prompt 8–14 kalimat "kitab gaya" termasuk desain subtitle & transisi), desainer karakter custom (JSON look pakaian/rambut/hijab/dll).

### 6.7 Parser, validasi, repair
- JSON: ambil blok ```json pertama; fallback substring `{` pertama–`}` terakhir. Validasi Zod sangat longgar: banyak default/catch; scene min 1; duration di-clamp 1,2–8 dtk; theme/camera/pattern tak dikenal → default; background/hook/seo rusak dibuang diam-diam; warna hanya hex valid.
- Kode: penanda scene regex longgar; wrapper `function(s,ctx)` dilepas otomatis; cek sintaks `new Function` + render uji runtime di sandbox; error sintaks vs runtime dibedakan di UI.
- Repair manual: parse gagal → UI membuat prompt perbaikan "Jawabanmu sebelumnya tidak bisa diproses aplikasi. Masalah: <error>. Kirim ulang jawaban LENGKAP…" + seksi format jawaban asli; user menempel ke chat AI yang sama. Sukses sebagian (mis. 2 dari 4 demo error) menghasilkan prompt perbaikan hanya untuk scene yang kurang.
- Automation batch (banyak narasi sekaligus di browser user): naskah dicoba maks 2×, animasi maks 3 putaran hanya scene belum jadi/error, batch paralel 2, error limit AI menghentikan antrean untuk dilanjutkan dari akun lain. Di mode BYOK, automation berjalan otomatis penuh.

---

## 7. Engine animasi

### 7.1 Kanvas & kontrak scene
- Rasio + layout: 9:16 **720×1280** (default, area art [40,120,680,800], band caption y 900–1130), 16:9 1280×720, 1:1 960×960, 3:4 768×1024. Preview boleh diskalakan (mis. 540×960), koordinat logis tetap.
- Kode scene = body fungsi / arrow function, di-compile `Function('s','ctx','"use strict";'+code)`, di-cache (maks 400), dipanggil tiap frame dengan `s.t` baru (immediate-mode deterministik), boleh return fungsi cleanup. **Eksekusi di iframe sandbox** (§10.1), bukan main thread.
- Dua mode: normal (engine menggambar background + kamera otomatis + caption, kode scene menggambar isi) vs advanced (penanda komentar di baris pertama; kode memegang kanvas + kamera `s.kamera` sendiri).
- Durasi scene di-time-stretch mengikuti VO: durasi alami ditebak dari pola `s.at/pop/sfx` di kode, faktor clamp ⅓–1,6.
- Error per scene → digambar kartu "kode error" di scene itu, tidak menjatuhkan video/preview.

### 7.2 API `s.*` yang wajib dibangun
- **State:** `s.W, s.H, s.t, s.dur, s.p` (progres 0–1), `s.theme, s.look, s.finish, s.c` (palet), `s.ctx`, `s.caption`.
- **Timing:** `s.at(t, dur)` progres sub-animasi, `s.pop(t, dur)`, `s.spring(t, opts)`, `s.stagger(i, t, gap)`, `s.ease{out,in,inOut,back,elastic,outExpo,…}` (Proxy fallback untuk nama tak dikenal), `s.keys([[t,v],…])` interpolasi keyframe, `s.kamera([[detik,x,y,zoom,rot?],…])`, `s.kata("kata")` → detik kata VO diucapkan, `s.lerp, s.clamp, s.wave, s.rand(seed)` deterministik.
- **2D:** `line, polyline, shape, curve, rect, circle, ellipse, arc, dash, check, cross, sparkle, rays, burst, ground, text, text3d` (frame pill/burst/bubble), `words, card, tag, shadow, photo` (phone/card/polaroid), `group, layer, shapes{star,heart,arrow,bolt,…}` — semua lewat primitif wobble + hatch + draw-on yang bisa dimatikan per gaya (`wobble:0, hatch:false` untuk flat bersih).
- **3D semu (software-render, bukan WebGL):** `box, cube, cylinder, cone, sphere, extrude, iso, isoBox, isoCylinder` dengan shading sisi terang/gelap + garis tepi opsional.
- **Tokoh:** `s.person(x, y, {size, pose, blend, who, hijab/peci/niqab/koko, …})` faceless, (x,y) titik kaki, napas/ayunan/langkah/lambaian otomatis, ±50 pose, props otomatis mengikuti konteks; `s.crowd(...)` untuk kerumunan.
- **SFX:** `s.sfx(name, time, gain=1, pitch)` — tidak berbunyi saat render; **dipanen** dengan menjalankan scene sekali di canvas dummy, dikumpulkan, lalu dimainkan saat preview dan dicampur saat export (§9.4).
- **Engine:** 32 pola background, 10 gerakan kamera otomatis, 17–18 transisi, 14–17 mode caption, hardening anti-ceroboh (wrap save/restore, arc/gradient anti-NaN, cap lebar teks).

### 7.3 Kartu gaya (64)
Sumber: `styles-all.json` — 62 konsep gaya generik yang ditulis ulang original + 2 gaya khas (`papercollage-hazz`, `motion3d-hazz`). Schema tiap kartu: `{id, label, category, look, finish, pace, colors[], background{paper,dusk,night}, caption{style,words}, direction}`. **Style bukan renderer berbeda**: gaya = 2 look × finish × palet/background/caption + teks `direction` yang disisipkan ke prompt animasi + maks 2 kode demo. Menambah gaya = menambah kartu, tanpa mengubah engine. Demo landing dan pratinjau gaya memakai scene demo per kartu (ditulis sendiri, 2–4 scene pendek). Gaya custom user dan `shared_arts` kurasi admin memakai schema yang sama, id berawalan `custom:`.

---

## 8. Render / Export — di browser user, BUKAN di VPS

### 8.1 Penegasan arsitektur
**Tidak ada server/VPS render.** MP4 dibuat sepenuhnya di perangkat user: aplikasi menggambar tiap frame ke canvas, meng-encode dengan WebCodecs, mem-mux dengan Mediabunny, lalu browser mengunduh file-nya. Server tidak pernah menerima frame, tidak menjalankan ffmpeg, tidak menyimpan hasil export (pengecualian: antrean automation upload, file disimpan sementara di R2 lalu dihapus setelah terunggah).
Kenapa: (1) COGS render nol sehingga paket lifetime sekali bayar masuk akal; (2) tidak ada antrean render, user langsung dapat file; (3) privasi — video user tidak meninggalkan perangkatnya; (4) skala tanpa biaya: 10 user atau 10.000 user, biaya render tetap ditanggung device masing-masing.
Batasan yang harus dikomunikasikan di UI: tab harus tetap terbuka selama export; device lemah lebih lambat/diturunkan resolusinya otomatis; baterai dan panas di HP.

### 8.2 Pipeline export
1. **Reserve kuota** (§8.6) dan kunci pengaturan proyek (snapshot) agar edit di tengah export tidak mengubah hasil.
2. **Audio dulu:** mix OfflineAudioContext 48 kHz stereo (VO + musik + SFX hasil panen, chunk 20/30 dtk), normalisasi **−14 LUFS** (pengukuran K-weighted gated BS.1770 implementasi sendiri, boost maks +15 dB) + limiter ceiling −1 dBFS. Encode AAC native bila tersedia → lazy-load `@mediabunny/aac-encoder` WASM → fallback Opus.
3. **Video per frame:** untuk tiap frame pada 30 fps tetap, panggil `renderFrame(t)` (termasuk transisi antar-scene dan caption), bungkus `VideoFrame`, encode `VideoEncoder` AVC (H.264) dengan bitrate sesuai resolusi; fallback VP9/AV1 bila AVC tidak didukung. Skala: 720p (×1), 1080p (×1,5), 4K (×3); auto-1080 hanya device kuat dan durasi ≤ 300 dtk. Motion blur opsional: 5 sub-frame, shutter 0,4.
4. **Mux:** Mediabunny MP4 `fastStart` (moov di depan), StreamTarget chunk 8 MB agar hemat RAM, patch `avcC` manual bila perlu. Hasil berupa Blob → unduh `nama-proyek.mp4`.
5. **Commit kuota** setelah Blob tersimpan/diunduh; catat `usage_events`.

### 8.3 Watchdog & retry ladder
- Watchdog 45 detik tanpa progres frame → batalkan percobaan, turun tangga.
- Tangga retry: encoder hardware → software → mode lean (tanpa motion blur, efek dikurangi) → turun resolusi (4K→1080→720) → **realtime MediaRecorder** (`canvas.captureStream(30)`, 8 Mbps, mp4→webm) sebagai jalan terakhir.
- Crash-flag localStorage saat export mulai, dihapus saat sukses; bila kunjungan berikutnya menemukan flag, masuk mode aman (resolusi diturunkan, motion blur mati) dan beri tahu user.
- WakeLock selama export; cegah tab tidur. Progres ditampilkan per frame + estimasi sisa waktu dari kecepatan frame nyata (bukan tebakan).

### 8.4 Preview = export
Preview memakai `renderFrame` yang sama dengan requestAnimationFrame bebas; demo landing adaptif 15/20/30 fps. Scrub timeline memanggil `renderFrame(t)` langsung. Thumbnail proyek = frame pada t tertentu. Tidak ada jalur render kedua yang bisa berbeda hasil.

### 8.5 Batasan device & pesan
Deteksi kemampuan: `VideoEncoder` ada? codec AVC didukung (`VideoEncoder.isConfigSupported`)? memori device? Bila tidak mendukung sama sekali → jalur MediaRecorder; bila itu pun gagal → pesan jujur "Browser ini belum mendukung export MP4. Coba Chrome terbaru di HP/laptop." Jangan pernah menjanjikan render server sebagai fallback.

### 8.6 Kuota export (perbaikan celah kompetitor)
Kompetitor memotong kuota **setelah** MP4 jadi dengan retry — bila pemotongan gagal total, export gratis. Kita: **reserve dulu sebelum render** (`POST /api/quota/reserve` membuat `quota_reservations` status `held`, mengurangi saldo efektif), **commit** setelah unduhan sukses, **release** bila export dibatalkan/gagal, reservation kedaluwarsa otomatis 30 menit. Cek lokal tetap dilakukan untuk UX cepat (saldo vs `export_credits`, `exports_month` vs usage; trial → modal upgrade, non-trial → modal limit), tetapi server adalah penentu.

---

## 9. Suara

### 9.1 TTS utama: Gemini
- Jalur: `POST /api/gemini/tts` (proxy Worker; hasil diambil dari URL/`ttsget`), bukan langsung dari browser, agar key pool tidak terekspos.
- Model: `gemini-3.8-flash-tts` (default, kualitas terbaik) dan varian lite yang lebih hemat. **30 voice prebuilt** (16 pria, 14 wanita; default Charon), masing-masing label gender + kecocokan bahasa, pratinjau via `/api/gemini/sample`.
- Kontrol gaya = prompt teks (pace energik/santai × gender × bahasa id/en/ms, mis. arahan jeda setengah detik tiap pergantian baris), bukan SSML. Script di-chunk ≤ 900 char, retry anti-terbaca-dobel (rate < 6,5 char/dtk), digabung jeda 0,45 dtk antar chunk.
- Urutan sumber key (`X-Gemini-Source: own|shared|backup`): **key user sendiri dulu** (tidak mengurangi jatah harian), lalu pool admin (key dikelompokkan per Google project, rotasi saat kuota habis, error per-key `suspended|denied|invalid|day|minute|busy` dengan panduan perbaikan), terakhir backup Google Cloud Chirp 3 HD — bila chunk belakangan jatuh ke backup, semua chunk diulang agar suara konsisten.
- Kartu "Pakai key Gemini sendiri": buat di `aistudio.google.com/api-keys`, tempel, simpan terenkripsi (§10.2); teks: "Suara dibuat pakai key kamu dulu, jadi jatah suara harianmu tidak berkurang."
- ElevenLabs hanya jalur copy-paste manual ("Naskah untuk ElevenLabs"), tanpa integrasi API.

### 9.2 Manual & suara sendiri
- **Manual AI Studio:** panel langkah: salin narasi → buka `aistudio.google.com/generate-speech` → buat dialog baru → pilih suara yang sama, 1 pembicara → tempel naskah → unduh → upload; aplikasi memotong otomatis per scene di jeda antar paragraf.
- **Upload:** mp3/wav/m4a/aac/ogg/opus/flac/amr/3gp + file video (audio diekstrak), drag-drop.
- **Rekam:** `getUserMedia` (echoCancellation + noiseSuppression) + MediaRecorder (`webm;opus` → `mp4` → `ogg;opus`).
- Penyimpanan IndexedDB `voice:{projectId}` + mirror ke akun (WAV di-slim ke AAC 48/64 kbps). Fitur: pangkas jeda > 0,35 dtk (tighten), repair baris tak terdengar dengan TTS ulang lalu splice.

### 9.3 Timing subtitle 3 lapis (bukan Whisper di browser)
1. **Gemini listen** `POST /api/gemini/listen` — jalur utama "Subtitle dari suara"; chunk ≤ 120 dtk di jeda senyap, paralel, retry, perbaikan format waktu, anchoring ke region voiced RMS.
2. **Whisper server** `POST /api/voice/hear` — cadangan "Premium Transkrip"; audio dikirim 2× speed Opus 32 kbps (fallback WAV 16 kHz), timestamp dikali balik, cache by hash audio; kuota menit/hari per plan (trial 3, default 20), reset 07.00 WIB.
3. **Estimasi lokal:** RMS 10 ms, deteksi voiced/gap, DP kata↔voiced-run berbobot suku kata (angka diekspansi ke kata Indonesia, mis. "Rp50.000" → "lima puluh ribu rupiah"), kurva caption per 50 ms.
Alignment kata↔naskah fuzzy (LCS/Levenshtein), ejaan/tanda baca naskah dipertahankan, kata tak cocok diinterpolasi, ekor halusinasi transkrip dibuang. `bestSync` mencoba beberapa kandidat pemotongan scene dan memilih yang peringatan auditnya paling sedikit (mis. "pergantian scene jatuh di tengah ucapan"). Caption tampil default 2–3 kata, opsi 3/4/5/kalimat, highlight karaoke dari word-timestamp.

### 9.4 SFX & musik
- `s.sfx(name, t, gain, pitch)` dipanen dari kode scene (§7.2). ±45 efek synth WebAudio (oscillator+noise+filter; set sinematik whoosh/boom/impact/riser/braam memakai convolver reverb + waveshaper), flavour per gaya (8bit/digital/paper/chalk/soft me-remap suara), pitch naik tangga mayor untuk hit beruntun.
- Rekaman asli: 15 ambience loop (hujan, keramaian, pasar, ombak, jangkrik, kafe, …; fade in/out, retrigger 5,5 dtk) + ±38 one-shot (petir, pintu, langkah, jantung, kucing, motor, ledakan, …), dimuat sebagai file audio dari R2/CDN.
- Penempatan otomatis: keyword di teks scene → `POST /api/sfx/pick` → disisipkan ke kode scene pada waktu kata terkait. Toggle "Sinematik + suara asli" vs "Klasik", volume rekaman terpisah. SFX selalu di bawah level VO.
- Musik latar: upload user saja (tanpa library), volume default 0,2 bila ada suara / 0,6 tanpa, loop, fade-out 1,5 dtk terakhir, tanpa ducking (keputusan sadar; ducking boleh jadi peningkatan fase lanjut).

---

## 10. Admin, automation, analytics, keamanan, legal

### 10.1 Keamanan (wajib, pembeda)
- **Sandbox scene:** iframe `sandbox="allow-scripts"` dari origin/subdomain terpisah tanpa akses cookie/storage parent; komunikasi postMessage dengan schema ketat (render frame, panen SFX, error). Kode scene tidak bisa mengakses token, API, atau DOM aplikasi. Proyek orang lain aman dibuka.
- **Enkripsi key user:** AES-GCM, kunci enkripsi per-user diturunkan dari secret server + user_id; plaintext hanya di memori Worker saat panggilan API; admin panel hanya menampilkan `last4` + status. Tidak ada endpoint yang mengembalikan plaintext ke client mana pun.
- **RLS Supabase** di semua tabel; RPC admin cek role; token OAuth YouTube/TikTok terenkripsi server-side, tidak pernah ke client.
- Header keamanan: HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN` (kecuali halaman sandbox), Permissions-Policy `camera=(), geolocation=(), microphone=(self)`, referrer strict-origin.
- Rate limit endpoint AI/voice per user; validasi ukuran file upload; signed URL R2 berumur pendek.

### 10.2 Admin panel (`#/admin`, role admin)
Pengguna (cari, buat akun email+password acak anti-ambigu, set email/password, hapus permanen dengan konfirmasi, edit plan + override limits, top-up kredit yang memindahkan ke plan Kredit, comp `[gratis]`, lihat status key user — bukan plaintext), Usage (export/AI/TTS/transkrip per user & global), Paket (edit plans/limits), Pricing (offer per link iklan + statistik signups/paid/revenue per offer), Lynk (pembelian, unclaimed, assign manual), Affiliate (approve, ringkasan, sync, tandai cair), Keuangan (sales manual + komisi), Token AI (margin vs biaya penyedia, bila fase itu dibangun), YouTube/TikTok (kesehatan antrean), Gemini pool (status key per project, kuota), Kesehatan (kapasitas Supabase/R2, migrasi file, log), Feedback (triage status), Updates (CRUD riwayat update), Data (ekspor). Data via `/api/sync/admin?t=…` dengan fallback Supabase langsung.

### 10.3 Automation upload untuk user berbayar (keunggulan)
- User menghubungkan YouTube (scope `youtube.upload` + `youtube.readonly`) dan/atau TikTok (Login Kit, `video.upload` ke inbox draft; `video.publish` bila app lolos review) miliknya sendiri via OAuth; token terenkripsi di `social_accounts`.
- Alur: selesai export → "Jadwalkan upload" → MP4 diunggah sementara ke R2 → `yt_queue`/`tt_queue` dengan judul/deskripsi/tags dari metadata AI + jadwal → Worker/cron mengunggah pada waktunya → file dihapus → status + link hasil tampil di aplikasi.
- Batch production: antrean banyak topik/narasi diproses berurutan di browser user (mode handoff berhenti sopan saat limit AI habis; mode BYOK jalan otomatis), hasil masuk antrean upload.
- Batas: hanya paket Bulanan/Lifetime; kuota antrean per plan; kegagalan upload tidak menghapus video dari proyek.

### 10.4 Analytics
Meta Pixel events: `PageView` (landing+app), `ViewContent` (harga ditampilkan via offer), `CompleteRegistration` + `StartTrial` (trial ter-claim), `Purchase {content_name, currency:'IDR', value}` (aktivasi pembayaran). Tanpa InitiateCheckout (checkout eksternal). Atribusi utama tetap offer/ref di database, pixel hanya pendukung iklan. Activity log client batch 30 dtk, backlog localStorage maks 1000, untuk feed admin dan debugging funnel.

### 10.5 Legal & privasi (halaman `/privacy`, `/terms`)
Tulis original, mencakup: data akun (email, nama, plan, masa aktif, catatan pemakaian) di Supabase tidak dijual; proyek/file milik user, hapus proyek menghapus dari akun+semua perangkat, hapus akun mandiri tersedia; prompt dikirim ke penyedia AI pilihan user (Anthropic/Google) hanya untuk menghasilkan yang diminta; API key user terenkripsi dan tidak dibaca admin; data YouTube/TikTok user (baca nama/foto channel, upload terjadwal, token server-side, file sementara dihapus, patuh Google API Services User Data Policy/Limited Use dan ketentuan TikTok, izin bisa dicabut); konten hasil milik user termasuk untuk jualan, tanggung jawab hak foto/musik/merek di user; larangan konten melanggar hukum/menipu/kebencian, membobol/membebani layanan, menjual ulang akses; paket & batas mengikuti plan, trial sesuai ketentuan; layanan apa adanya; kontak email admin. Perbarui tanggal berlaku setiap perubahan.

---

## 11. Roadmap build untuk agent lokal

Urutan modul yang disarankan: `src/engine/` (s API, renderer, sandbox host) → `src/prompts/` (builder+parser) → `src/studio/` (4 langkah) → `src/voice/` → `src/exporter/` → `src/landing/` → `worker/` (API) → `src/admin/` → `src/automation/`. Data gaya dimuat dari `styles-all.json`.

### Fase 0 — Fondasi
Repo React+Vite+TS, routing hash, tema CSS, Supabase project (auth Google+email, tabel §3.3 inti: profiles/plans/projects/usage_events, RLS), Cloudflare Pages deploy, Worker `/api/account/me|trial`, login screen, gate states, trial otomatis.
**Acceptance:** user baru login Google → trial aktif 3 hari tampil; logout/login lagi data sama; akun dinonaktifkan terkunci dengan pesan benar.

### Fase 1 — Engine + preview
API `s.*` lengkap §7.2, iframe sandbox + postMessage, renderFrame deterministik, preview player + scrub, 64 kartu gaya dimuat, demo landing 7 gaya, scene demo per gaya, caption/transisi/background.
**Acceptance:** scene contoh tiap kategori gaya tampil identik di preview dan scrub; kode scene jahat (coba baca localStorage/cookie parent) gagal; error scene menampilkan kartu error tanpa menjatuhkan player.

### Fase 2 — Prompt handoff + studio Ide/Narasi/Animasi
Komponen Kirim ke AI (prefill/link/file, anti-terpotong), 4 prompt builder + parser Zod longgar + repair, langkah Ide/Narasi/Animasi lengkap dengan semua setting §5, edit kode + render-test, revisi batch, gaya custom, karakter, brand, watermark, thumbnail, metadata.
**Acceptance:** dengan akun Claude Free, satu video 8 scene selesai dari topik kosong sampai preview animasi tanpa repair manual lebih dari 1×; paste jawaban rusak menghasilkan prompt perbaikan yang benar.

### Fase 3 — Suara + subtitle
Gemini TTS BYOK + pool + backup, manual AI Studio, rekam/upload, timing 3 lapis, caption karaoke, SFX synth+rekaman+pick otomatis, musik upload, meter Premium Transkrip.
**Acceptance:** narasi 60 dtk jadi suara + subtitle sinkron kata; ganti jalur suara tidak menggeser scene; SFX terdengar di bawah VO.

### Fase 4 — Export + kuota
Exporter §8 lengkap (WebCodecs→Mediabunny, audio −14 LUFS, watchdog, retry ladder, MediaRecorder fallback, WakeLock, crash-flag), reserve/commit/release kuota, modal upgrade, watermark trial.
**Acceptance:** export 720×1280 60 dtk jadi MP4 fastStart yang bisa diputar di HP; batal di tengah mengembalikan kredit; export sukses mengurangi tepat 2 kredit (paket kredit) satu kali walau jaringan putus sesudahnya.

### Fase 5 — Bisnis
Landing penuh + offer harga hidden + in-app browser redirect + atribusi `?o=`/`?ref=`, checkout Lynk + webhook + polling + klaim email lain, affiliate lifecycle + dashboard, panel akun (meter, tutorial, riwayat update, feedback), pixel events, halaman privacy/terms.
**Acceptance:** bayar Lynk dengan email sama → paket aktif < 1 menit tanpa admin; email beda → klaim berhasil; link `?o=` menampilkan harga, tanpa offer harga tidak tampil; komisi affiliate tercatat benar untuk Lifetime dan perpanjangan Bulanan.

### Fase 6 — Admin + automation + BYOK otomatis
Admin panel §10.2, mode BYOK API otomatis (Claude/Gemini) + enkripsi key, automation upload YouTube/TikTok untuk user berbayar + batch production, shared_arts kurasi.
**Acceptance:** user Bulanan menjadwalkan upload YouTube dan video terbit tanpa membuka aplikasi; key user tidak pernah tampil plaintext di mana pun termasuk admin; automation berhenti sopan saat limit AI.

### Yang TIDAK dibangun di MVP (fase 0–4)
Token AI saldo, automation upload, batch production, Character Builder penuh (cukup preset), tiru gaya dari video referensi, ducking musik, ekspor 4K di HP (cukup desktop), aplikasi mobile native, multi-bahasa UI (UI Bahasa Indonesia saja; bahasa konten tetap 12).

---

## 12. Teks UI siap pakai (original)

### 12.1 Landing
- Badge: "✦ Tanpa skill edit video"
- H1: "Video pendek yang enak ditonton, jadi tanpa ribet." (kata kunci diberi highlight oranye)
- Subcopy: "Tulis satu topik. Kami bantu susun idenya, naskahnya, suara naratornya, subtitlenya, sampai animasinya. Hasilnya MP4 vertikal siap upload ke TikTok, Reels, dan Shorts."
- CTA: "▶ Lihat demonya" · "Cobain Trial Gratis"
- Chip demo: "Subtitle otomatis" · "Suara narator 🎙" · "MP4 siap upload"
- Demo: eyebrow "Demo", H2 "Ini hasilnya, diputar langsung di sini.", sub: "Semua contoh di bawah dijalankan mesin animasi kami saat itu juga, bukan rekaman layar. Pilih gaya yang paling cocok sama kontenmu."
- Gaya custom: "Bisa bikin gaya desain sendiri." / "Ceritakan referensi gayamu, misalnya kolase kertas, komik jadul, atau warna brand-mu. Kami racik jadi gaya animasi yang bisa kamu pakai berulang kali."
- Promo: eyebrow "Bisa buat promosi jualan", H2 "Video promo usaha, selesai dalam sekali duduk.", centang: "Foto produk aslimu tampil di dalam animasi" · "Ajakan beli dan info kontak di akhir video" · "Cocok buat UMKM, toko online, atau jasa", tombol "🔊 Putar dengan suara".
- Cara kerja: eyebrow "Cara kerja", H2 "4 langkah. Gak perlu buka aplikasi edit." Kartu: 1 "Tulis topik" — "Misalnya disiplin, overthinking, atau produk jualanmu. AI kasih beberapa ide, kamu tinggal pilih." 2 "Dapat naskah" — "Naskah pendek per scene langsung jadi. Mau ganti kata? Edit aja langsung." 3 "Kasih suara" — "Pakai suara narator AI, atau rekam suaramu sendiri. Subtitle otomatis mengikuti ucapan." 4 "Animasi & export" — "Animasi tiap scene dibuat otomatis. Cek preview-nya, klik Export, dapat MP4 siap upload."
- Audiens: eyebrow "Buat siapa?", H2 "Buat kamu yang butuh konten tiap hari." (6 kartu §1.3)
- Perbandingan: eyebrow "Bandingin", H2 "Cara lama vs cara cepat." Kiri "😩 Cara lama": mikir ide sampai pusing, nulis naskah dari nol, rekam suara berkali-kali, cari aset gambar & musik, edit dan subtitle manual, "2–3 jam per video". Kanan "⚡ Pakai kami": tulis topik pilih ide, naskah langsung jadi, suara tinggal klik, animasi otomatis, subtitle mengikuti suara, "Belasan menit per video".
- Fitur: eyebrow "Fitur", H2 "Semua yang kamu butuhin, satu tempat." (12 tile §4.1)
- Trial: eyebrow "Gratis", H2 "Cobain dulu, gratis.", sub: "Rasakan bikin video dari nol sampai jadi MP4. Masuk pakai akun Google, trial 3 hari langsung aktif.", kartu "Trial gratis" + centang §4.1 + "Trial 3 hari: 1 proyek dan 1 kali export. Mau lebih? Upgrade kapan saja dari dalam aplikasi." + CTA + "Cukup login pakai Google, tanpa nunggu admin."
- Harga (hanya bila offer): eyebrow "Harga", H2 "Sekali bayar. Pakai selamanya.", sub: "Bayar sekali, akunmu aktif seumur hidup. Tanpa langganan.", "Promo berakhir dalam {hari} hari {jam} jam {menit} menit {detik} detik", tombol "Ambil Sekarang", catatan "Setelah bayar, masuk pakai Google dengan email yang sama: paket langsung aktif otomatis."
- FAQ: eyebrow "FAQ", H2 "Yang sering ditanyain." Jawaban ringkas: (1) tidak bisa edit → ikuti 4 langkah, ada panduan di aplikasi; (2) biaya AI → tidak perlu beli API key/langganan, ide/naskah/animasi lewat akun AI gratismu, suara lewat Google AI Studio gratis, atau pakai key sendiri biar otomatis; (3) HP → jalan di browser HP/laptop, proyek tersimpan di akun; (4) gaya sendiri → ceritakan referensinya, tersimpan untuk semua videomu; (5) jualan → boleh, bebas upload akun pribadi/bisnis; (6) suara AI → tidak wajib, rekam sendiri bisa, subtitle tetap otomatis; (7) trial → klik tombol, pilih Lanjut dengan Google, langsung aktif.
- CTA akhir: "Konten tiap hari, tanpa begadang ngedit." Footer: "© {tahun} {brand}" · "Masuk" · "Kebijakan Privasi" · "Syarat & Ketentuan".

### 12.2 Login / trial / gate
- "Masuk" / "Pakai Google, atau akun yang dibuatkan admin."
- "Cobain trial gratis" / "Masuk pakai akun Google, trial 3 hari langsung aktif. Tanpa kartu, tanpa nunggu admin."
- "Lanjut dengan Google" · "atau masuk dengan email" · "Email" (placeholder nama@email.com) · "Password" · "→ Masuk" · "Belum punya akun? Klik "Lanjut dengan Google" untuk trial gratis." · "Lupa password?"
- "Buka di Chrome dulu, ya" / "Login Google tidak bisa jalan di browser dalam aplikasi. Buka link ini di Chrome supaya trial-mu bisa aktif." / tombol "Buka di Chrome" · "Salin link"
- Gate: lihat tabel §4.5. Badge akun: "Trial sisa {n} hari", "Paket {label}", "s/d {tanggal}", meter "Sisa kredit", "Export bulan ini {a}/{b}", "Generate AI hari ini {n}", "Premium Transkrip hari ini {a}/{b} menit".

### 12.3 Studio
- Langkah: "1. Ide" "2. Narasi" "3. Suara" "4. Animasi"; tombol "Lanjut ke Narasi", "Lanjut ke Suara", "Lanjut ke Animasi".
- Kirim ke AI: "Kirim ke {AI}", menu "Prompt langsung / Link prompt / File .md", "Salin prompt" → "Tersalin!", "Sudah dapat jawaban dari AI? Tempel di sini", placeholder "Tempel jawaban AI di sini…", tombol "Buat {ide/naskah/animasi} dari jawaban ini", mode BYOK "Buat otomatis pakai key saya".
- Error parse: "Jawaban AI belum bisa diproses: {masalah}. Salin prompt perbaikan ini ke chat AI yang sama, lalu tempel jawaban barunya." tombol "Salin prompt perbaikan".
- Terpotong: "Sepertinya perintahnya terpotong di tengah. Kirim ulang lewat file atau link, ya."
- Narasi tips: "Periksa narasi dulu sebelum bikin suara, karena suara akan mengunci timing tiap scene."
- Suara: "Pakai key Gemini sendiri" / "Suara dibuat pakai key kamu dulu, jadi jatah suara harianmu tidak berkurang." / "Buat manual lewat Google AI Studio" / "Gaya bicara" / "Buat ulang suara" / "Rekam suaramu" / "Upload audio".
- Animasi: "Scene {a}–{b} Selesai", "Scene per kirim", "Revisi animasi", "Edit kode", tab "Subtitle / Latar / Watermark/Logo / Thumbnail / Judul & Deskripsi".
- Export: "Export video", "Jadi MP4 di perangkatmu sendiri. Jangan tutup tab ini sampai selesai.", "Biaya: {n} kredit", progres "Merender frame {a} dari {b}…", selesai "Video jadi! 🎉" + "Unduh MP4", gagal "Export gagal di perangkat ini. Coba turunkan resolusi atau pakai Chrome terbaru."

### 12.4 Upgrade / checkout / affiliate
- Modal: "Proyekmu sudah penuh" / "Trial kamu sudah habis" / "Kreditmu kurang buat export" + "Sisa kreditmu {n}, sekali export butuh {t} kredit." Kartu: "Lifetime — sekali bayar, akses selamanya", "Bulanan — 30 hari, berhenti kapan saja", "Kredit — bayar sesuai kebutuhan". Tombol "Chat admin" dengan pesan WA terisi (§4.7).
- Checkout: "Pilihanmu", "Total bayar", "Punya kode affiliate? (opsional)", bonus "+10 proyek (jadi 20)" / "+7 hari masa aktif (jadi 37 hari)" / "+10 kredit", "Bayar otomatis via Lynk.id", "QRIS, e-wallet, atau transfer bank. Saat checkout, isi email {email} supaya paketmu langsung aktif tanpa konfirmasi.", menunggu: "Menunggu pembayaran masuk… halaman ini mengecek otomatis.", sukses: "Pembayaran masuk! 🎉" / "Selamat, paket {label}-mu aktif! 🎉", klaim: "Sudah bayar pakai email lain?" + "Email saat checkout" + "Nomor HP saat checkout" + "Klaim paket saya".
- Affiliate: "Gabung affiliate", "Dapatkan komisi 30% Lifetime dan 40% Bulanan dari setiap pembelian lewat link-mu.", form "Nomor WhatsApp", "Bank / e-wallet", "Nomor rekening / nomor e-wallet", "Ajukan jadi affiliate", diterima: "Ajuan affiliate kamu diterima! 🎉", dashboard: "Link affiliate kamu", "Cairkan {Rp} via WhatsApp".

### 12.5 Error & keadaan kosong
- "Email atau password salah." · "Email belum dikonfirmasi." · "Gagal memuat akun. Coba muat ulang." · "Koneksi terputus. Proyekmu tersimpan di perangkat ini dan akan tersinkron saat online lagi." · "Kuota {jenis} hari ini sudah habis. Aktif lagi besok pukul 07.00 WIB." · "File terlalu besar (maks {n} MB)." · "Format file belum didukung." · Proyek kosong: "Belum ada proyek. Tulis topik pertamamu, sisanya biar kami yang urus." · Scene error: "Kode scene ini error. Klik Revisi animasi untuk memperbaikinya."

---

## Lampiran: berkas pendamping
- `styles-all.json` — 64 kartu gaya original siap muat (schema §7.3).
- `styles-copas.md` — versi blok prompt per gaya untuk uji manual ke Claude.
- `LAPORAN-SATSET-MOTION.md`, `auth-funnel-notes.md`, `business-notes.md`, `engine-notes.md`, `voice-notes.md` — hasil analisis referensi (baca untuk konteks perilaku, jangan salin teks/kodenya).

## 13. Referensi motion tambahan: Lemo-Opuscar (99 style, MIT)
Sumber: lemoopuscar.com (guide tidak resmi) + repo github.com/lemomo-ai/lemo-opuscar. Library style film untuk coding agent (Claude Code plugin/skill): tiap style = STYLE.md (grammar visual+suara) + film demo berkode; DIRECTOR.md mengatur cerita, kamera, ritme, audio Q-map, self-check. Agent menggambar tiap frame canvas/WebGL, musik dari sample library gratis, narasi TTS, output MP4 1920x1080 24fps, tanpa model video/stock. Install: `claude plugin marketplace add lemomo-ai/lemo-opuscar` lalu `claude plugin install lemo-opuscar@lemolab`. Butuh Node 20+, ffmpeg, Python 3.11+/uv, tanpa GPU/akun/API key; render lokal 30-60 menit per film. Lisensi kode+dokumen MIT (demo CC BY 4.0) — boleh dipakai/diimpor ke Gerakin dengan atribusi lisensi.
15 kategori: Edit & Documentary (8), Painting & Illustration (5), Sketch & Board (7), Traditional Crafts (7), Print & Printmaking (8), Graphic & Type (8), Line Diagrams (8), Cartoons (6), Games (4), Film & Tape (5), Screens & Interfaces (6), Light & Lines (5), 3D & Miniature (8), Instruments & Evidence (8), Data & Maps (6). 3 style butuh image generator (Text Flash Cuts, Comic History, Manga Panels), 96 murni kode.
Cara Gerakin memakainya: (1) impor STYLE.md terpilih sebagai kartu gaya tambahan di atas 64 kartu styles-all.json, diadaptasi vertikal 9:16 + caption kata-per-kata + tempo Shorts (bukan landscape 24fps); (2) pinjam grammar DIRECTOR (beat timeline, camera grammar, audio Q-map sinkron kata) untuk prompt animasi Gerakin; (3) untuk agent lokal: install plugin-nya sebagai referensi render offline kualitas tinggi (mode "film" 16:9), sementara jalur utama Gerakin tetap render browser cepat; (4) style baru yang belum ada di 64 dan layak ditambah: ukiyoe, ink-wash, shadow-puppet, risograph, swiss-motion, bauhaus, exploded-teardown, silent-film, thermal-camera, lidar, transit-map, stained-glass, brick-toy, paper pop-up.
Catatan impor Lemo: STYLE.md Lemo TIDAK plug-and-play ke engine Gerakin (asumsinya agent menulis film utuh canvas/WebGL landscape 1080p24 dengan DIRECTOR sendiri), sedangkan Gerakin memakai kontrak scene function(s,ctx). Impor = ekstrak palet/komposisi/grammar gerak/suara dari STYLE.md (MIT, atribusi), tulis ulang jadi kartu gaya Gerakin + demo scene, uji render. Semua kartu gaya wajib ratio-aware (layout relatif s.W/s.H, safe-zone caption) agar satu gaya jalan di portrait 9:16, landscape 16:9, 1:1, 3:4; durasi custom (preset + detik bebas) menentukan jumlah scene/beat, gaya tidak mengunci durasi.
Detail gaya custom (hasil bedah bundle): batas jumlah per paket `max_custom_styles` (trial 0). Jalur foto: Gemini membaca foto via /api/gemini/style (perlu key Gemini sendiri) dan menuliskan deskripsi gaya ke kotak deskripsi; user lanjut "Kirim ke AI", Claude art-director mengubah deskripsi jadi kartu gaya lengkap JSON {name,prompt,look,finish,colors[3],pace,mascot,background{3},demo[4 scene berkode]}. Jalur video: video diunggah, server mengekstrak frame + membaca gaya, hasil kartu + demo masuk akun otomatis, berbayar Token AI (saldo rupiah, model kie.ai, tercatat di Riwayat Token AI); bila demo gagal, gaya disimpan tanpa demo. Jalur tulis sendiri gratis lewat Kirim ke AI. Gerakin meniru persis pembagian ini: tulis+foto = gratis/BYOK, video = Token AI.

## 14. Role, seeder, dan paket member
Role di `profiles.role`: `admin` dan `user` (member). Seeder wajib saat setup awal (script `seed.sql` / `npm run seed`): (1) buat akun admin pemilik (email dari env `ADMIN_EMAIL`) dengan role=admin, paket Lifetime, expires_at=null, semua limit tak terbatas (proyek, scene, export, gaya custom, AI, TTS, transkrip), kredit tak terbatas, akses panel #/admin + semua prompt/fitur untuk mencoba; (2) seed tabel `plans`: Trial (3 hari, 1 proyek, 1 export, maks 1 menit, gaya custom 0), Bulanan (30 hari), Lifetime (selamanya, 10 proyek dasar), paket Kredit (top-up export), Token AI (saldo rupiah); tiap plan berisi limits JSON {max_projects, max_scenes, max_minutes, exports_month, export_credits, ai_day, tts_day, transcribe_min, max_custom_styles, automation, watermark}; (3) seed price_offers default + app_settings. Member baru otomatis Trial; upgrade mengubah plan_id+expires_at via webhook; admin bisa override limit per user (`limits_override`) dan memberi paket gratis (`[gratis]`). Cek akses selalu server-side (RPC my_access + RLS), UI hanya menampilkan gate. Admin tidak bisa membaca API key member (terenkripsi).

## 15. Pembayaran: QRIS GoPay (alur SnapClips) — instruksi untuk agent lokal
JANGAN pakai Lynk.id/Mayar. Pembayaran Gerakin memakai QRIS GoPay milik pemilik, mengikuti alur pembayaran yang sudah berjalan di SnapClips (snapclips.agency, paket sekali bayar via QRIS). Agent lokal: baca/ikuti implementasi payment SnapClips yang ada di proyek pemilik (endpoint, format order, verifikasi, aktivasi) dan terapkan pola yang sama di Gerakin — jangan mengarang gateway baru.
Alur: user pilih paket (Bulanan/Lifetime/Kredit/Token AI) → server buat order {order_id unik, user_id, plan, amount persis, status=pending, expired_at} → tampilkan QRIS GoPay (kode QR + nominal + batas waktu) di modal checkout → user scan & bayar dari e-wallet/bank apa pun → verifikasi pembayaran masuk (webhook/callback atau polling status sesuai pola SnapClips, cocokkan order_id+nominal, idempotent) → status=paid → aktivasi otomatis: plan_id/expires_at/kredit/saldo Token AI terisi, catat sales + komisi affiliate bila ada ref → UI polling status order tiap beberapa detik sampai paid/expired lalu tampilkan sukses tanpa refresh. Order expired bisa dibuat ulang; pembayaran dobel tidak mengaktifkan dua kali; semua perubahan paket hanya server-side. Admin panel: daftar order, tandai manual bila verifikasi gagal, refund manual.

## 16. Harga paket Gerakin (rekomendasi, dikunci pemilik 2026-12-13)
Infrastruktur: VPS pemilik sudah ada, tinggal beli domain; render tetap di browser user sehingga biaya per user ~0 (VPS hanya API/DB/file), harga bisa agresif. Trial gratis 3 hari (1 proyek, 1 export, maks 1 menit, gaya custom 0).
| Paket | Harga | Isi |
|---|---|---|
| Harian (Daily) | Rp9.000 / 1 hari | 3 proyek, export 5, maks 3 menit, gaya custom 1 |
| Mingguan (Weekly) | Rp29.000 / 7 hari | 5 proyek, export 20, maks 5 menit, gaya custom 3 |
| Bulanan (Monthly) | Rp57.000 / 30 hari | 10 proyek, export tak terbatas wajar (fair-use 100/bln), maks 10 menit, gaya custom 10, automation upload |
| Lifetime | Rp149.000 sekali (harga coret Rp499.000) | Semua Bulanan selamanya, 20 proyek, gaya custom 25, automation, prioritas fitur baru |
Kredit export (top-up, tidak kedaluwarsa): Rp10.000 = 20 kredit, Rp20.000 = 50 kredit, Rp50.000 = 150 kredit; 1 export = 2 kredit (720p), 1080p = 3, 4K = 6. Token AI (saldo untuk gaya dari video + AI server): Rp15.000 = 15.000 token s.d. Rp300.000 = 350.000 token, 1 token = Rp10 nilai pakai. Affiliate: Lifetime 30% sekali, Bulanan/Mingguan 40% tiap pembayaran, Harian/kredit 0%. Semua harga bisa diubah dari admin (price_offers), pembayaran QRIS GoPay §15.
