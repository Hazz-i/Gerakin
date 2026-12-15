# Desain UI/UX — Gerakin

Dokumen ini pasangan `PRD-PLATFORM.md`. PRD menentukan **apa** yang dibangun (fitur, layar, teks, alur bisnis); dokumen ini menentukan **rupanya dan rasanya** (token visual, komponen, layout per layar, state). Agent lokal: baca keduanya sebelum menulis CSS. Bila ada konflik, PRD menang untuk perilaku/teks, dokumen ini menang untuk visual. Dua keputusan pemilik yang mengikat dokumen ini:

1. **Tema visual resmi: glassmorphism "liquid glass"** — seluruh permukaan UI adalah kaca transparan di atas background gradient warna hidup. Bukan neo-brutalist, bukan flat solid.
2. **Pembayaran QRIS GoPay alur SnapClips** (PRD §15). Sebutan Lynk.id di PRD §4.8/§12.4 sudah usang — abaikan, pakai desain checkout QRIS di §3.9 dokumen ini.

Teks UI persis ada di PRD §12. Dokumen ini tidak mengulang semua teks; ia menyebut posisi dan gaya tiap teks. Jangan mengarang teks baru bila PRD sudah menyediakan.

---

## 1. Identitas visual: liquid glass

### 1.1 Konsep

Gerakin terlihat seperti panel-panel kaca bening yang melayang di atas cahaya warna. Di belakang semua UI ada **background gradient hidup** (mesh gradient oranye–koral–teal–lilac yang bergerak sangat pelan); kartu, modal, sidebar, stepper, tombol sekunder adalah **kaca**: semi-transparan, `backdrop-filter: blur + saturate`, tepi terang seperti permukaan cairan, highlight specular di sisi atas, bayangan lembut berwarna. Kesan: modern, ringan, premium, "video yang bergerak" terasa bahkan sebelum video diputar.

Dua varian kaca, satu bahasa:

- **Kaca terang** (landing, login, modal checkout/upgrade): kaca putih susu di atas gradient cerah; teks tinta gelap.
- **Kaca gelap** (studio, admin): kaca arang transparan di atas gradient malam (plum–indigo–teal gelap dengan aksen oranye); teks terang. Preview video adalah elemen paling solid di layar agar warna video tidak terkontaminasi kaca.

Aturan keras keterbacaan: teks tidak pernah ditaruh langsung di atas gradient mentah. Semua teks duduk di atas kaca dengan opasitas cukup (§1.3) atau di atas area gradient yang sudah diredam overlay. Kontras teks body minimal 4.5:1, teks besar/judul minimal 3:1 — uji di titik gradient paling terang dan paling gelap.

### 1.2 Background gradient (di belakang kaca)

Landing/login (siang):

```css
background:
  radial-gradient(60% 50% at 15% 10%, rgba(255,197,49,.55), transparent 70%),
  radial-gradient(55% 45% at 85% 15%, rgba(201,184,255,.60), transparent 70%),
  radial-gradient(65% 55% at 80% 85%, rgba(14,124,123,.45), transparent 70%),
  radial-gradient(50% 40% at 10% 90%, rgba(255,107,26,.50), transparent 70%),
  linear-gradient(160deg, #FFF3DF 0%, #FFE9D6 45%, #F3E9FF 100%);
```

Studio/admin (malam):

```css
background:
  radial-gradient(55% 45% at 12% 8%, rgba(255,107,26,.28), transparent 70%),
  radial-gradient(50% 40% at 88% 12%, rgba(124,92,255,.30), transparent 70%),
  radial-gradient(60% 50% at 82% 88%, rgba(14,124,123,.32), transparent 70%),
  linear-gradient(165deg, #17121F 0%, #14161F 55%, #0E1A1C 100%);
```

Gerak: posisi blob bergeser perlahan via animasi `background-position`/transform layer terpisah, siklus 24–36 detik, amplitudo kecil; matikan pada `prefers-reduced-motion`. Background dipasang `position: fixed; inset: 0; z-index: -1` satu layer saja per halaman (jangan per-section) demi performa. Tambahkan grain sangat halus (opacity .04, SVG noise) di atas gradient agar kaca tidak terlihat banding — opsional, matikan di mobile bila frame drop.

### 1.3 Resep kaca (glass recipe) — pakai persis, jangan improvisasi per komponen

**Kaca terang** (kartu/modal di landing & login):

```css
background: linear-gradient(150deg, rgba(255,255,255,.68), rgba(255,255,255,.42));
backdrop-filter: blur(20px) saturate(160%);
-webkit-backdrop-filter: blur(20px) saturate(160%);
border: 1px solid rgba(255,255,255,.75);
box-shadow:
  inset 0 1px 0 rgba(255,255,255,.9),          /* highlight tepi atas */
  inset 0 -1px 0 rgba(255,255,255,.25),        /* pantulan bawah */
  0 18px 40px rgba(146,64,14,.16);             /* bayangan lembut berwarna */
border-radius: 24px;
```

**Kaca gelap** (chrome studio/admin):

```css
background: linear-gradient(150deg, rgba(255,255,255,.13), rgba(255,255,255,.06));
backdrop-filter: blur(22px) saturate(150%);
-webkit-backdrop-filter: blur(22px) saturate(150%);
border: 1px solid rgba(255,255,255,.16);
box-shadow:
  inset 0 1px 0 rgba(255,255,255,.28),
  inset 0 -1px 0 rgba(255,255,255,.05),
  0 18px 40px rgba(0,0,0,.35);
border-radius: 24px;
```

Varian kepadatan (density) — pilih berdasarkan isi, bukan selera:

| Varian | Opasitas latar | Blur | Pakai untuk |
|---|---|---|---|
| `glass-thin` | terang .38 / gelap .07 | 14px | chip, badge, baris tabel, tombol sekunder, kartu demo landing |
| `glass` (standar) | terang .55 / gelap .10 | 20px | kartu konten, sidebar, panel pengaturan, stepper |
| `glass-thick` | terang .78 / gelap .18 | 26px | modal, checkout, gate, teks panjang, form |
| `glass-solid` (fallback) | terang .94 / gelap .92 | 0 | browser tanpa backdrop-filter, `prefers-reduced-transparency`, mode hemat performa |

Tepi liquid: selain border 1px, tambahkan pseudo-element highlight lengkung di pojok kiri-atas (radial-gradient putih .35 → transparan, ukuran 60% × 40%, `pointer-events:none`) pada kartu besar dan modal. Ini yang membuat kaca terasa "cair", bukan sekadar frosted. Jangan pakai di elemen kecil (chip/tombol) — jadi kotor.

### 1.4 Palet warna (hex persis)

Warna aksen tetap sama di kedua dunia; yang berubah hanya kaca dan teksnya.

| Token | Hex / nilai | Pakai untuk |
|---|---|---|
| `--gerak` | `#FF6B1A` | Primer: CTA utama (solid, bukan kaca), state aktif, logo, highlight kata kunci |
| `--gerak-dark` | `#D94F04` | Hover CTA, teks oranye di atas kaca terang |
| `--gerak-glow` | `rgba(255,107,26,.45)` | Bayangan/glow tombol primer & elemen terpilih |
| `--sunny` | `#FFC531` | Badge "baru", stiker, peringatan ringan |
| `--teal` | `#0E7C7B` (terang) / `#2DD4BF` (gelap) | Sukses, selesai, titik indikator |
| `--lilac` | `#C9B8FF` | Aksen dekoratif, chip melayang |
| `--danger` | `#D92D20` (terang) / `#FF7A6B` (gelap) | Error, hapus, trial habis |
| `--ink` | `#211A14` | Teks utama di kaca terang |
| `--ink-muted` | `#6B5D4F` | Teks sekunder di kaca terang |
| `--night-text` | `#FBF6EC` | Teks utama di kaca gelap |
| `--night-muted` | `#B9AC9C` | Teks sekunder di kaca gelap |

Tombol primer adalah satu-satunya permukaan **solid** besar: gradient `linear-gradient(160deg,#FF8A3D,#FF6B1A 55%,#F2540A)`, teks putih bold, `box-shadow: inset 0 1px 0 rgba(255,255,255,.55), 0 10px 24px var(--gerak-glow)`. Di lautan kaca, yang solid adalah yang diklik — hierarki ini jangan dibalik.

### 1.5 Tipografi

| Peran | Font | Bobot | Pakai untuk |
|---|---|---|---|
| Display | **Baloo 2** | 700, 800 | H1/H2 landing, judul modal, angka harga, logo, judul langkah |
| UI/teks | **Plus Jakarta Sans** | 400, 500, 600, 700, 800 | Semua teks antarmuka, tombol, label, body |
| Tulisan tangan | **Patrick Hand** | 400 | Anotasi stiker 2–3 kata ("baru!", "gratis"), jangan untuk kalimat |

Skala (desktop / mobile): Display XL 56/36px lh 1.05 Baloo 800; Display L 40/28 lh 1.1; Display M 26/22 lh 1.15 Baloo 700; judul kartu 18px Jakarta 700; body 16px lh 1.55; label 14px 500–600; caption 12.5px muted; eyebrow 12px 800 uppercase ls 1.5px warna `--gerak-dark` (terang) / `#FFB27A` (gelap); harga 36px Baloo 800; mono 13px untuk kode/order id/kredit. Font subtitle video dimuat lazy terpisah.

### 1.6 Bentuk, spacing, ikon, gerak

- Radius: kartu/modal besar `24px`, kartu biasa `20px`, panel studio `20px`, tombol & input `14px`, chip `999px`, thumbnail scene `12px`, mockup HP `40px`. Radius besar adalah bagian dari bahasa liquid glass — jangan turunkan ke 8px.
- Spacing kelipatan 4: `4,8,12,16,20,24,32,40,56,72,96`. Padding kartu 20px desktop / 16px mobile. Section landing berjarak 96/56px. Kontainer landing maks 1120px, padding samping 24/16px. Target sentuh ≥44px.
- Breakpoint: ≤640 mobile, 641–1024 tablet, >1024 desktop.
- Ikon garis stroke 2px ujung membulat, 18px di tombol, 20px nav, 24px tile; sewarna teks. Emoji hanya yang PRD §12 tulis (🎉, 🎙).
- Logo: "Gerakin" Baloo 800 + panah `→` oranye; favicon kotak radius 24% gradient oranye, G putih.
- Motion UI: transisi 160ms ease-out; modal fade + naik 10px + scale .98→1, 220ms; chip hero melayang ±6px 3.2s; stepper terisi 300ms. `prefers-reduced-motion`: matikan melayang/gradient gerak, sisakan fade ≤100ms.

### 1.7 Performa & fallback kaca (wajib, bukan opsional)

`backdrop-filter` adalah biaya GPU terbesar di aplikasi ini. Aturan:

1. **Blur hanya pada chrome**: kartu besar, sidebar, topbar, modal, stepper, chip. Jangan blur per-baris list panjang (daftar scene, tabel admin >20 baris): baris memakai `glass-thin` tanpa blur (latar rgba saja) di atas panel yang sudah blur satu kali.
2. Maksimal ±6 permukaan blur besar terlihat bersamaan di satu viewport. Grid kartu gaya (64 kartu): kartu memakai latar rgba + border, **tanpa** backdrop-filter; blur hanya pada panel wadahnya. Preview canvas di dalam kartu tidak pernah di-blur.
3. Mobile (≤640px): blur turun ke 12–14px, saturate 140%; matikan grain dan animasi gradient.
4. `will-change` hanya pada elemen yang sedang beranimasi (modal, drawer), dicabut sesudahnya. Jangan `will-change: backdrop-filter` permanen.
5. Fallback `@supports not (backdrop-filter: blur(1px))` dan `@media (prefers-reduced-transparency: reduce)`: semua kaca jadi `glass-solid` (terang `rgba(255,250,240,.96)`, gelap `rgba(24,20,28,.96)`), border tetap, highlight inset tetap. Uji: matikan backdrop-filter di DevTools, semua teks tetap terbaca dan layout tidak berubah.
6. Saat export berjalan atau preview memutar di device lemah: tambah class `perf-mode` pada root — semua blur turun setengah, gradient berhenti bergerak. Render video tidak boleh berebut GPU dengan kaca.

---

## 2. Komponen

Semua komponen memakai resep kaca §1.3. Di bawah ini hanya perbedaan per komponen. State wajib untuk tiap komponen interaktif: default, hover, active/pressed, focus-visible (ring `2px solid var(--gerak)` offset 2px — jangan hilangkan outline demi estetika), disabled (opasitas .45, tanpa glow, kursor not-allowed), loading bila relevan.

### 2.1 Tombol

| Varian | Rupa | Pakai untuk |
|---|---|---|
| Primer | Solid gradient oranye (§1.4), teks putih 700 16px, radius 14px, padding 14px 24px, glow oranye. Hover: naik 1px, glow membesar. Pressed: turun 0, glow mengecil | Satu CTA utama per layar/modal: "Cobain Trial Gratis", "Lanjut ke Narasi", "Bayar", "Export" |
| Kaca (sekunder) | `glass-thin`, teks ink/night-text 600, border kaca, padding 13px 22px. Hover: opasitas latar naik +.08 | CTA kedua: "Lihat demonya", "Kirim ke AI", "Revisi animasi" |
| Hantu (ghost) | Tanpa latar/border, teks `--gerak-dark`/`#FFB27A` 600, underline saat hover | Tautan aksi kecil: "Salin prompt", "Lupa password?", "Chat admin" |
| Bahaya | Kaca dengan teks/border danger; solid danger hanya di modal konfirmasi hapus | Hapus proyek/akun |
| Ikon | Kotak 40×40 (44 mobile), radius 12px, `glass-thin`, ikon 18px | Putar/jeda, salin, tutup modal, menu proyek |
| Chip-pilih | Pill `glass-thin`, teks 14px 600; terpilih: latar `--gerak` solid teks putih + glow kecil | Genre, tempo, rasio, durasi preset, bahasa |

Tombol loading: teks diganti spinner lingkaran 18px + teks proses ("Memproses…"), lebar tombol tidak berubah (kunci min-width saat loading), tombol nonaktif selama proses. Tombol dengan panah: `→` sesudah teks, bergeser 3px ke kanan saat hover.

### 2.2 Input & form

- Field: `glass-thin` (terang: `rgba(255,255,255,.55)`; gelap: `rgba(255,255,255,.08)`), radius 14px, padding 13px 16px, teks 16px (mencegah zoom iOS), placeholder muted. Fokus: border `rgba(255,107,26,.8)` + ring `0 0 0 4px rgba(255,107,26,.18)` + latar sedikit lebih pekat.
- Label di atas field, 14px 600, jarak 8px. Teks bantuan/error di bawah, 12.5px; error warna danger + ikon segitiga kecil. Field error: border danger, ring danger .15.
- Textarea narasi/topik: min-height 96px, resize vertikal saja, hitungan karakter pojok kanan bawah caption bila ada batas.
- Select: sama seperti field + chevron kanan; dropdown berupa panel `glass-thick` radius 16px, opsi hover latar oranye .12, opsi terpilih centang oranye.
- Slider (durasi custom, ukuran subtitle): track 6px pill `rgba(255,255,255,.25)` (gelap) / `rgba(33,26,20,.15)` (terang), isian oranye, thumb lingkaran 22px putih dengan border kaca + bayangan; nilai tampil sebagai chip mono di kanan label.
- Toggle: track 48×28 pill kaca, thumb 22px putih; on: track gradient oranye.
- Upload (foto produk, logo, audio): zona drop `glass-thin` border putus-putus `1.5px dashed rgba(255,255,255,.5)` (gelap) / `rgba(33,26,20,.3)` (terang), ikon upload 24px + teks "Klik atau seret file ke sini" + batas format/ukuran caption. Drag-over: border oranye solid, latar oranye .08. Sesudah terisi: thumbnail 56px radius 12 + nama file + tombol ganti/hapus.

### 2.3 Kartu gaya (grid 64 gaya + gaya custom)

- Ukuran grid: desktop 4 kolom di panel pengaturan (kartu ±150×190px), tablet 3, mobile 2. Di landing demo: 7 kartu lebih besar (§3.1).
- Struktur: area preview canvas rasio 9:16 mengisi lebar kartu (radius atas mengikuti kartu, tanpa blur), di bawahnya strip kaca berisi nama gaya 14px 700 + kategori caption. Badge "baru" stiker sunny miring -3° pojok kiri atas; badge gaya custom "Punyamu" teal.
- Hover (desktop): kartu naik 3px, preview mulai memutar demo scene gaya itu (fps adaptif), border menebal terang. Di mobile demo jalan saat kartu masuk viewport, berhenti saat keluar (hemat baterai).
- Terpilih: ring `2.5px var(--gerak)` + glow oranye + centang lingkaran oranye 24px pojok kanan atas. Hanya satu terpilih.
- Kartu terakhir selalu **"+ Buat gaya sendiri"**: kaca kosong border putus-putus, ikon plus 28px oranye di tengah, teks 14px 700. Ini pintu gaya custom (§3.8), posisinya tidak pernah berpindah walau ada pencarian — saat filter aktif dan tidak ada hasil, kartu ini tetap tampil.
- Di atas grid: kolom pencarian + chip kategori yang bisa digeser horizontal (scroll tanpa scrollbar terlihat).

### 2.4 Kartu ide & chip genre

- Kartu ide (hasil AI langkah 1): `glass` radius 20px, padding 20px. Eyebrow genre kecil, judul Baloo 700 20px, hook 15px italic-ish (bukan italic asli, warna muted), sinopsis/angle 14px maks 3 baris. Terpilih: ring oranye + latar oranye .10 + label "Dipilih" chip oranye. Hover naik 2px. Seluruh kartu bisa diklik (bukan hanya tombol).
- Chip genre (16 jenis konten): pill `glass-thin` 14px 600, ikon kecil opsional; terpilih solid oranye. Baris chip membungkus (wrap) di panel, bukan scroll horizontal, agar semua terlihat.

### 2.5 Stepper 4 langkah

- Wadah: bar kaca `glass` radius pill (desktop) membentang di bawah topbar studio; mobile: radius 20px dua baris atau pill ringkas berisi "Langkah 2 dari 4 · Narasi" + 4 titik.
- Tiap langkah: lingkaran nomor 32px + label ("Ide/Narasi/Suara/Animasi"). Selesai: lingkaran teal solid centang putih, label night-text. Aktif: lingkaran oranye solid nomor putih + glow, label 700. Belum: lingkaran kaca nomor muted, label muted. Garis penghubung 3px di antara lingkaran terisi teal/oranye sesuai progres.
- Langkah selesai bisa diklik kembali; langkah belum tercapai tidak bisa diklik (tooltip/alasan singkat bila diklik: "Selesaikan langkah ini dulu"). Export bukan langkah kelima — ia panel di langkah 4.

### 2.6 Sidebar proyek & topbar studio

- Topbar studio: bar kaca gelap `glass` menempel atas (sticky), tinggi 64px: kiri logo kecil + nama proyek bisa diedit inline (klik jadi input, Enter simpan, nama ini = nama file video), tengah stepper (desktop), kanan badge paket ("Trial sisa 3 hari" chip sunny kaca / "Lifetime" chip oranye), meter kredit ringkas, avatar + menu akun.
- Sidebar proyek: panel kaca gelap lebar 300px di kanan (desktop ≥1280px) atau drawer geser dari kanan (di bawahnya, dibuka tombol "Proyek"). Isi: kolom cari, tombol "+ Proyek Baru" primer, daftar proyek: kartu kecil `glass-thin` tanpa blur berisi judul 15px 600, tanggal caption, 4 titik indikator langkah (hijau teal = selesai, kaca kosong = belum), menu titik-tiga (rename, duplikat, hapus). Proyek aktif ring oranye.
- Autosave: teks caption di topbar dekat nama proyek: "Menyimpan…" → "Tersimpan ✓" (teal), gagal: "Belum tersinkron — akan dicoba lagi" sunny. Jangan pakai toast untuk autosave.

### 2.7 Player preview & timeline scene

- Player: wadah rasio terpilih (9:16 default; 16:9/1:1/3:4 menyesuaikan), radius 20px, border kaca 1px, bayangan besar `0 24px 56px rgba(0,0,0,.45)`. Canvas solid di dalam — tidak ada blur di atas video. Di bawahnya bar kontrol kaca: putar/jeda, waktu `0:12 / 1:03` mono, scrub bar (track kaca, isian oranye, thumb putih), volume, layar penuh. Caption subtitle tampil di dalam canvas sesuai gaya terpilih (bukan overlay HTML) agar preview = export.
- Timeline scene: strip horizontal thumbnail scene (tiap thumbnail canvas mini rasio proyek, lebar 72px 9:16, radius 12px) + durasi caption di bawah tiap thumbnail + nomor scene. Scene aktif ring oranye; scene error overlay danger transparan + ikon peringatan. Klik thumbnail = lompat + buka editor scene itu. Bisa digeser horizontal; di desktop tambah panah geser bila overflow.
- Editor scene (di bawah/samping player): kartu kaca berisi narasi (textarea), kata ditebalkan (input chip), arahan visual (textarea), kamera (select), tema latar (toggle Gelap/Terang), durasi (slider + angka), foto (upload kecil). Perubahan langsung terlihat di preview.

### 2.8 Modal, drawer, toast, banner, gate

- Modal: overlay `rgba(20,14,10,.45)` + `backdrop-filter: blur(8px)` (satu-satunya blur layar-penuh yang diizinkan), panel `glass-thick` radius 28px, maks lebar 560px (upgrade/checkout 640px), padding 28px, judul Baloo 700 26px, tombol tutup ikon pojok kanan atas. Mobile: modal jadi bottom-sheet radius atas 28px, geser bawah untuk tutup.
- Modal upgrade: judul sesuai reason (PRD §4.7), subteks alasan, 3 kartu paket berjajar (desktop) / bertumpuk (mobile): Lifetime ditonjolkan (ring oranye, badge "Paling laris" stiker sunny, skala 1.03), tiap kartu nama, harga Baloo, coretan harga lama muted, daftar centang limit, tombol pilih. Countdown promo chip sunny bila offer aktif. Di bawah: tautan "Chat admin" ghost.
- Modal checkout QRIS: lihat §3.9.
- Toast: pill `glass-thick` gelap melayang bawah-tengah (mobile di atas tombol aksi), ikon status + teks 14px 600, masuk naik 12px fade, hilang otomatis 4 detik (error 6 detik + tombol tutup). Maksimal 2 toast bertumpuk. Toast untuk: tersalin, tersimpan manual, pembayaran masuk, error ringan. Bukan untuk autosave/progres export.
- Banner: strip `glass` radius 16px di atas konten: info teal-soft, peringatan sunny, error danger — ikon + teks + aksi opsional kanan. Untuk: trial mau habis, koneksi terputus, kuota habis.
- Gate (studio terkunci): layar penuh gradient malam + kartu `glass-thick` tengah maks 480px: ikon gembok/jam 40px oranye, judul Baloo, teks state persis PRD §4.5, tombol primer sesuai aksi (Upgrade / Muat ulang / Chat admin), tautan keluar akun ghost. Proyek user tidak ditampilkan tapi ditegaskan aman di teks.

### 2.9 Komponen khas Gerakin

- **Kirim ke AI** (dipakai semua tahap generatif): kartu kaca berisi baris pilihan AI (chip Claude/ChatGPT/Gemini/DeepSeek/Grok, Claude berlabel "Paling cocok"), pilihan cara kirim (segmented control kaca: Prompt langsung / Link / File .md), tombol primer "Kirim ke Claude →", tombol kaca "Salin prompt" (berubah "Tersalin! ✓" 2 detik), lalu area tempel jawaban: textarea besar placeholder PRD §12.3 + tombol primer "Buat {ide/naskah/animasi} dari jawaban ini". Mode BYOK: tombol primer berubah "Buat otomatis pakai key saya" + caption nama provider; jalur manual tetap tersedia sebagai tautan ghost di bawah. Error parse: banner danger di dalam kartu + tombol "Salin prompt perbaikan".
- **Meter kuota**: label + bar 8px pill (track kaca, isian oranye; <20% isian danger) + angka mono "1/1 export", "Sisa kredit 12", "Premium Transkrip 0/3 menit". Dipakai di menu akun, langkah Suara, panel Export.
- **Kartu paket** (upgrade/checkout/landing harga): lihat modal upgrade; harga coret, badge bonus affiliate ("+10 proyek") chip teal.
- **Waveform suara**: bar kaca berisi gelombang (batang vertikal oranye untuk bagian terputar, kaca putih .3 sisanya), penanda batas scene garis putus-putus + nomor, klik untuk lompat. Daftar scene sinkron di samping: baris scene + ikon status suara (centang teal / belum muted), mis. "8/8".
- **Segmented control**: wadah pill kaca, opsi terpilih pill oranye solid teks putih meluncur (transisi transform 200ms). Untuk: tempo Energik/Santai, rasio, cara kirim, tema latar.

---

## 3. Layout per layar

Urutan konten dan teks mengikuti PRD §4, §5, §12. Di sini posisi dan proporsinya.

### 3.1 Landing (`/`)

Gradient siang full-page, tanpa header/nav (PRD §4.1). Semua section di kontainer 1120px.

1. **Hero** (desktop dua kolom 55/45, mobile bertumpuk): kiri badge pill kaca "✦ Tanpa skill edit video", H1 Display XL dengan kata kunci highlight oranye (teks oranye + garis bawah lengkung SVG sunny), subcopy 17px maks 52ch, baris CTA: primer "Cobain Trial Gratis →" + kaca "▶ Lihat demonya". Di bawah CTA caption "Cukup login pakai Google, tanpa nunggu admin." Kanan: mockup HP (lebar 300px, radius 40px, border kaca tebal, notch pill) berisi demo canvas live 9:16; tiga chip kaca melayang di sekelilingnya ("Subtitle otomatis", "Suara narator 🎙", "MP4 siap upload") animasi melayang bergantian. Mobile: mockup di bawah CTA, lebar 240px tengah, chip menempel di tepi mockup.
2. **Demo gaya** (`#demo`): eyebrow + H2 + sub (PRD §12.1). Grid 7 kartu demo live: desktop 4+3, tablet 3, mobile 2 (kartu terakhir lebar penuh). Kartu = preview canvas 9:16 + strip kaca nama/deskripsi. Di bawahnya kartu lebar `glass` "Bisa bikin gaya desain sendiri" + tombol kaca.
3. **Use-case promo**: kartu besar `glass-thick` dua kolom: kiri cerita UMKM + daftar centang + CTA trial; kanan demo promo + tombol "🔊 Putar dengan suara" (suara hanya sesudah diklik).
4. **Cara kerja**: 4 kartu `glass` berjajar (mobile 2×2 lalu 1 kolom): nomor besar Baloo oranye transparan di latar kartu, judul, teks PRD §12.1, panah `→` kaca di antara kartu (desktop).
5. **Buat siapa**: 6 kartu audiens `glass-thin` grid 3×2, ikon 24px + judul + 1 baris.
6. **Perbandingan**: dua kartu besar: kiri kaca redup (opasitas lebih rendah, teks muted) "😩 Cara lama" daftar silang + "2–3 jam per video" besar muted; kanan `glass-thick` ring oranye "⚡ Pakai Gerakin" daftar centang teal + "Belasan menit per video" Baloo oranye.
7. **Fitur**: 12 tile `glass-thin` grid 4×3 (tablet 3, mobile 2): ikon + label 15px 600. Tanpa blur per-tile (§1.7), panel wadah yang blur.
8. **Trial**: kartu tengah `glass-thick` maks 640px: eyebrow "Gratis", H2, daftar centang dua kolom, batas trial persis PRD, CTA primer besar, caption.
9. **Harga** (hanya bila offer `show_price`, selain itu `hidden` total — bukan sekadar transparan): H2 + countdown chip sunny + kartu harga Lifetime menonjol + Bulanan/Kredit; tombol beli membuka alur checkout QRIS sesudah login (PRD §15), bukan tautan eksternal.
10. **FAQ**: accordion 7 item, tiap item bar kaca radius 16px, chevron berputar, satu terbuka dalam satu waktu.
11. **CTA akhir + footer**: H2 tengah + CTA primer; footer bar kaca tipis: © tahun Gerakin · Masuk · Kebijakan Privasi · Syarat & Ketentuan.

### 3.2 Login / trial (`/app`, `/app?trial`)

Gradient siang. Tengah layar kartu `glass-thick` maks 440px padding 32px: logo di atas kartu (tengah), judul Baloo 28px ("Masuk" / "Cobain trial gratis"), subteks, tombol Google lebar penuh (kaca putih pekat, logo G resmi, teks 600), divider garis + "atau masuk dengan email", field Email, field Password + toggle mata, tautan "Lupa password?" kanan kecil, tombol primer "→ Masuk" lebar penuh, baris bantuan trial, tautan privasi caption tengah. Error login: banner danger di dalam kartu di atas form. Mobile: kartu hampir selebar layar (margin 16px), logo lebih kecil. Layar in-app browser (PRD §4.2): kartu sama berisi judul "Buka di Chrome dulu, ya", penjelasan, tombol primer "Buka di Chrome" (Android) / instruksi Safari (iOS), tombol kaca "Salin link".

### 3.3 Kerangka studio (semua langkah)

Gradient malam fixed. Grid desktop ≥1280px: topbar 64px (sticky) / di bawahnya tiga kolom: **panel pengaturan kiri 360px** (kaca gelap, scroll sendiri), **area kerja tengah fleksibel** (scroll sendiri), **sidebar proyek kanan 300px**. 1024–1279px: sidebar proyek jadi drawer; panel kiri 320px. Tablet 641–1023px: panel pengaturan jadi baris atas yang bisa dilipat (accordion "Pengaturan"), area kerja di bawahnya. Mobile ≤640px: satu kolom — topbar ringkas (logo, nama proyek, avatar), stepper ringkas, area kerja, panel pengaturan sebagai bottom-sheet dibuka tombol kaca melayang "Pengaturan" di atas tombol lanjut; tombol lanjut primer sticky di bawah layar (bar kaca). Semua panel scroll independen; halaman tidak scroll ganda di desktop (`height:100dvh`, overflow hidden di root studio).

### 3.4 Langkah 1 — Ide

Panel kiri (urutan persis): "Mulai dari" 4 kartu mode kecil 2×2 (Minta ide topik / Narasi sendiri / Promosi produk / Dari referensi) — mode terpilih ring oranye; form kondisional mode: promosi menampilkan field nama produk (wajib), manfaat, harga normal, harga promo, kontak, upload foto produk; narasi sendiri menampilkan textarea besar; referensi menampilkan upload/link. Lalu chip genre (16, wrap), select bahasa, textarea topik, durasi (chip preset 30dtk–10mnt + slider custom; preset >1 menit berlabel gembok untuk trial), catatan penutup, grid gaya (§2.3) + pencarian/kategori + kartu "+ Buat gaya sendiri", karakter (grid avatar faceless kecil + nama), warna brand (swatch + pemilih), tempo segmented, transisi select, ukuran video segmented (9:16/16:9/1:1/3:4 dengan ikon rasio).
Area tengah: kartu Kirim ke AI di atas; hasil 5 kartu ide grid 2 kolom (mobile 1); tombol primer sticky bawah area tengah "Lanjut ke Narasi →" nonaktif sampai ide dipilih (atau naskah sendiri terisi). Keadaan kosong sebelum generate: ilustrasi kaca + teks ajakan + contoh topik chip yang bisa diklik mengisi kolom topik.

### 3.5 Langkah 2 — Narasi

Area tengah lebar maks 820px: banner tips (PRD §12.3) di atas, daftar kartu scene vertikal: nomor scene lingkaran oranye, textarea narasi, baris kontrol kecil (kata ditebalkan, kamera select, durasi, foto), textarea arahan visual lipat ("Arahan visual" accordion). Total durasi chip mono sticky atas daftar. Panel kiri: ringkasan ide terpilih, gaya, tombol kaca "Generate ulang naskah" (Kirim ke AI), kartu caption+hashtag hasil AI dengan tombol salin. Tombol primer "Lanjut ke Suara →" sticky bawah. Scene yang narasinya diubah sesudah suara dibuat: badge sunny "Suara perlu dibuat ulang".

### 3.6 Langkah 3 — Suara

Area tengah: kartu player waveform + daftar sinkron scene (8/8) berdampingan desktop, bertumpuk mobile. Panel kiri: pilihan jalur suara sebagai kartu radio kaca (Suara AI Gemini / Manual AI Studio / Rekam sendiri / Upload audio); jalur AI: grid voice (30, chip nama + label gender/karakter + tombol dengar contoh), field gaya bicara, slider kecepatan, tombol primer "Buat suara"/"Buat ulang suara"; kartu "Pakai key Gemini sendiri" (input key password + status last4 + tautan cara dapat key); meter Premium Transkrip. Jalur rekam: tombol rekam lingkaran merah besar + timer + waveform langsung + putar ulang. Transkrip tampil di bawah player, kata yang sedang diucapkan highlight oranye mengikuti putaran.

### 3.7 Langkah 4 — Animasi + Export

Tiga zona: panel kiri berisi batch scene (daftar "Scene 1–3 ✓" dst.), select "Scene per kirim" 1–6, kartu Kirim ke AI versi animasi, tombol kaca "Revisi animasi" dan "Edit kode" (editor kode modal besar mono + tombol render-test + simpan). Area tengah: player preview (§2.7) di atas, timeline scene di bawahnya, editor scene terpilih di bawah timeline. Panel kanan di bawah sidebar proyek (atau tab di area tengah pada layar sempit): tab kaca Subtitle / Latar / Watermark / Thumbnail / Judul & Deskripsi — isi sesuai PRD §5.4, tiap tab panel `glass` dengan kontrolnya; tab Judul & Deskripsi berisi kartu per platform + tombol salin.
**Panel Export** menonjol di bawah player (bukan tersembunyi di tab): kartu `glass-thick` ring oranye tipis: select resolusi (Otomatis/720p/1080p/4K), biaya kredit + meter, peringatan PRD §12.3 dengan ikon, tombol primer besar "Export MP4". Saat berjalan: panel berubah jadi progres (§4.4). Selesai: tombol primer "Unduh MP4" + tombol kaca "Jadwalkan upload" (paket berbayar) + "Buat video lain".

### 3.8 Gaya custom (modal/sheet dari kartu "+")

Modal besar maks 720px, tiga tab segmented: **Tulis sendiri** (nama, deskripsi textarea + contoh chip, dimensi 2D/3D segmented, palet 3 swatch bisa diganti, latar, gerak, pratinjau canvas langsung kanan/bawah), **Dari foto** (upload foto → status "Gemini membaca foto…" → deskripsi terisi otomatis bisa diedit → lanjut Kirim ke AI; bila belum ada key Gemini: banner + field key), **Dari video** (upload/link video, penjelasan biaya Token AI + saldo, tombol primer "Buat gaya dari video"; progres membaca frame; hasil kartu gaya + demo tampil untuk disimpan). Kaki modal: peringatan konsistensi caption + tombol primer "Simpan gaya" + kaca "Batal". Batas paket tercapai (trial `max_custom_styles=0`): modal langsung menampilkan gate mini + tombol upgrade, form tidak ditampilkan.

### 3.9 Checkout QRIS GoPay (modal)

Dari modal upgrade pilih paket → modal checkout `glass-thick` maks 640px dua kolom desktop (kiri ringkasan, kanan QR), satu kolom mobile (ringkasan atas, QR bawah):

- Kiri: "Pilihanmu" nama paket + daftar limit singkat, field kode affiliate opsional (validasi debounce, bonus tampil chip teal bila valid), baris "Total bayar" harga Baloo 32px, caption masa berlaku order.
- Kanan: kartu putih solid radius 20px berisi kode QRIS (gambar QR di atas putih murni — jangan di atas kaca/gradient, demi keterbacaan scan), logo/teks "QRIS · GoPay", nominal mono besar di bawah QR, countdown kedaluwarsa chip sunny "Berlaku 14:59", status polling: spinner kecil + "Menunggu pembayaran masuk… halaman ini mengecek otomatis."
- Order kedaluwarsa: QR diredupkan + overlay "Kode kedaluwarsa" + tombol primer "Buat kode baru". Gagal membuat order: banner danger + tombol coba lagi + tautan chat admin. Sukses: seluruh modal berganti layar sukses — centang teal besar animasi, "Pembayaran masuk! 🎉", "Selamat, paket {label}-mu aktif! 🎉", tombol primer "Mulai bikin video". Polling berhenti; tidak ada refresh halaman.
- Di HP yang sama dengan e-wallet: tambah tombol kaca "Simpan gambar QR" agar bisa scan dari galeri.

### 3.10 Affiliate

Banner "Gabung affiliate" kartu `glass` gradient oranye tipis di menu akun/dashboard (hanya Lifetime/Bulanan). Form ajuan modal: nomor WA, pilihan bank/e-wallet (select 12 bank + 5 e-wallet), nomor rekening, tombol primer "Ajukan jadi affiliate". Dashboard affiliate (halaman `#/affiliate` kaca gelap seperti studio): kartu link `?ref=` + tombol salin, 4 kartu statistik kaca (klik/daftar/bayar/komisi pending), komisi terbayar, tombol primer "Cairkan {Rp} via WhatsApp", daftar materi promo (thumbnail video + tombol salin caption), aturan komisi dalam accordion. Status ajuan menunggu/ditolak: banner info dengan teks jelas.

### 3.11 Admin (`#/admin`)

Dunia malam, kepadatan lebih tinggi dari studio: sidebar kiri 240px kaca gelap berisi menu (Pengguna, Usage, Paket, Pricing/Offer, Order QRIS, Affiliate, Keuangan, Token AI, YouTube/TikTok, Gemini Pool, Kesehatan, Feedback, Updates, Data), konten kanan tabel/kartu. Tabel: wadah `glass` radius 20px, header baris teks caption uppercase muted, baris tanpa blur (§1.7) pemisah garis `rgba(255,255,255,.07)`, hover latar putih .04, angka mono rata kanan, badge status pill kaca (aktif teal, trial sunny, habis danger, admin oranye). Aksi berbahaya selalu modal konfirmasi ketik-ulang untuk hapus permanen. Kartu statistik atas: angka Baloo 28px + label caption + delta kecil. Pencarian + filter di atas tabel; paginasi bawah. Mobile admin: sidebar jadi drawer, tabel jadi kartu bertumpuk per baris (label:nilai) — admin mobile untuk cek cepat, bukan operasi penuh. Role bukan admin: redirect studio tanpa pesan (PRD §4.5). Key user hanya tampil `••••last4` + status, tidak ada tombol lihat plaintext di mana pun.

### 3.12 Tutorial, akun, legal

Tutorial (`#/tutorial`): gradient malam, 3 kartu panduan besar `glass` (nomor langkah, judul, teks, tombol mulai) + FAQ accordion seperti landing. Menu akun (dropdown kaca dari avatar): nama/email, badge paket + masa aktif, meter kredit/export/transkrip, tautan Tutorial, Affiliate, Riwayat update (badge titik oranye bila ada baru), Feedback, Keluar. Halaman legal `/privacy` `/terms`: gradient siang, kartu `glass-thick` maks 760px, teks body 16px, judul Baloo, tanggal berlaku caption di atas.

---

## 4. UX flow & state

### 4.1 Flow utama

Landing → CTA trial → login Google → trial aktif otomatis (toast "Trial 3 hari aktif 🎉") → studio langkah 1 dengan proyek pertama kosong siap diisi → Ide (Kirim ke AI / BYOK otomatis) → pilih ide → Narasi (edit) → Suara (generate) → Animasi (Kirim ke AI per batch) → preview → Export (reserve kredit) → unduh MP4 / jadwalkan upload. Setiap langkah selesai: titik stepper berubah teal, toast kecil, tombol lanjut berdenyut glow sekali. User boleh mundur ke langkah selesai kapan pun; mengubah narasi sesudah suara menandai suara basi (badge sunny), mengubah gaya sesudah animasi menandai batch perlu generate ulang — jangan pernah menghapus hasil user diam-diam.

Gate upgrade muncul hanya pada pemicu PRD §4.7, selalu dengan alasan spesifik di judul modal, dan selalu bisa ditutup kembali ke pekerjaan (kecuali trial/paket habis total = gate layar §2.8). Jangan tampilkan modal upgrade saat user sedang mengetik/export berjalan.

### 4.2 State kosong

Setiap daftar punya kosong yang mengajak bertindak, bukan halaman hampa: proyek kosong (ilustrasi kaca + "Belum ada proyek…" PRD §12.5 + tombol primer), ide belum digenerate (contoh topik chip), scene belum ada suara (ikon mic + tombol ke jalur suara), animasi belum digenerate (thumbnail scene berupa placeholder kaca bernomor + tombol Kirim ke AI), affiliate belum ada komisi, admin tabel kosong. Pola sama: ikon/ilustrasi 48px muted-oranye, judul 17px 700, satu kalimat bantuan, satu tombol aksi.

### 4.3 Loading

- Muat awal studio: skeleton kaca (blok rgba berdenyut opacity .5→.8, 1.2s) berbentuk topbar/panel/player — bukan spinner layar penuh. Maksimal tampil; bila >8 detik tampilkan teks "Koneksi lambat, masih memuat…" + tombol muat ulang.
- Generate AI (BYOK): tombol loading + kartu hasil skeleton + teks tahap berganti ("Menghubungi AI…", "Menyusun naskah…", "Memeriksa format…"). Handoff manual: tidak ada loading palsu; area tempel menunggu dengan petunjuk langkah 1-2-3 kecil.
- Generate suara: progres per scene pada daftar sinkron (spinner per baris → centang), waveform terisi bertahap.
- Simpan/sync: indikator teks topbar (§2.6), bukan overlay.

### 4.4 Export berjalan (state paling kritis)

Panel Export berubah in-place: bar progres besar (track kaca, isian gradient oranye, persen mono besar Baloo), teks "Merender frame {a} dari {b}…" + estimasi sisa waktu bila bisa dihitung jujur, peringatan tetap "Jangan tutup tab ini sampai selesai" banner sunny, tombol kaca "Batalkan export" (konfirmasi; kredit kembali). Selama export: root `perf-mode` (§1.7), WakeLock aktif, navigasi langkah dikunci dengan tooltip alasan, modal upgrade tidak boleh menyela. Gagal: banner danger teks PRD §12.3 + tombol "Coba resolusi lebih rendah" (satu klik menurunkan tangga retry) + kredit otomatis kembali + toast. Sukses: panel sukses §3.7 + toast; kredit terpotong tepat sekali dan meter langsung berubah.

### 4.5 Error & pemulihan

Pola error selalu: apa yang terjadi (bahasa manusia, teks PRD §12.5) + apa yang aman (proyek tersimpan/kredit kembali) + satu aksi pemulihan. Error parse AI: banner di kartu Kirim ke AI + prompt perbaikan siap salin, jawaban user tidak dihapus dari textarea. Error scene: thumbnail + player menampilkan kartu error di scene itu saja, video lain tetap jalan, tombol "Revisi animasi" menunjuk scene bermasalah. Koneksi putus: banner sunny sticky atas studio, kerja lokal lanjut, sync otomatis saat online + toast "Tersinkron lagi". Kuota habis: banner + meter merah + waktu aktif lagi (07.00 WIB) + tombol upgrade. Error tak terduga: toast danger + tombol "Muat ulang" — jangan layar putih.

### 4.6 Trial habis & masa aktif

Badge topbar berubah sunny "Trial sisa 1 hari" → danger "Trial habis hari ini". Saat `expires_at` lewat: gate layar (§2.8) dengan proyek ditegaskan aman + modal upgrade terbuka dari tombolnya. Export terakhir trial yang sedang berjalan tidak diputus di tengah. Sesudah upgrade dari gate: kembali persis ke proyek/langkah terakhir, bukan ke awal.

### 4.7 Aksesibilitas & sentuh

Fokus keyboard terlihat di semua kontrol (ring oranye §2); urutan tab mengikuti urutan visual; modal memerangkap fokus dan Esc menutup (kecuali export/checkout polling — Esc hanya menutup tampilan, proses lanjut dan status bisa dibuka lagi); label `aria-label` untuk tombol ikon; kontras §1.1; teks tidak dikunci ukuran (zoom 200% layout tidak pecah); target sentuh ≥44px; jangan andalkan warna saja untuk status (selalu ikon/teks pendamping: centang, gembok, "habis").

---

## 5. CSS variables siap copas

Tempel sebagai fondasi `src/styles/tokens.css`. Komponen hanya boleh memakai token ini — hex/rgba mentah di luar file ini dianggap bug review.

```css
:root{
  /* aksen */
  --gerak:#FF6B1A; --gerak-dark:#D94F04; --gerak-glow:rgba(255,107,26,.45);
  --gerak-grad:linear-gradient(160deg,#FF8A3D,#FF6B1A 55%,#F2540A);
  --sunny:#FFC531; --teal:#0E7C7B; --teal-bright:#2DD4BF; --lilac:#C9B8FF;
  --danger:#D92D20; --danger-bright:#FF7A6B;
  /* teks */
  --ink:#211A14; --ink-muted:#6B5D4F;
  --night-text:#FBF6EC; --night-muted:#B9AC9C; --eyebrow-dark:#FFB27A;
  /* kaca terang */
  --glass-light-thin:linear-gradient(150deg,rgba(255,255,255,.50),rgba(255,255,255,.34));
  --glass-light:linear-gradient(150deg,rgba(255,255,255,.68),rgba(255,255,255,.42));
  --glass-light-thick:linear-gradient(150deg,rgba(255,255,255,.84),rgba(255,255,255,.66));
  --glass-light-border:rgba(255,255,255,.75);
  --glass-light-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(255,255,255,.25),0 18px 40px rgba(146,64,14,.16);
  /* kaca gelap */
  --glass-dark-thin:linear-gradient(150deg,rgba(255,255,255,.09),rgba(255,255,255,.04));
  --glass-dark:linear-gradient(150deg,rgba(255,255,255,.13),rgba(255,255,255,.06));
  --glass-dark-thick:linear-gradient(150deg,rgba(255,255,255,.20),rgba(255,255,255,.11));
  --glass-dark-border:rgba(255,255,255,.16);
  --glass-dark-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(255,255,255,.05),0 18px 40px rgba(0,0,0,.35);
  /* blur */
  --blur-thin:blur(14px) saturate(150%);
  --blur:blur(20px) saturate(160%);
  --blur-thick:blur(26px) saturate(160%);
  /* bentuk & jarak */
  --r-xl:28px; --r-lg:24px; --r-md:20px; --r-sm:14px; --r-pill:999px;
  --sp-1:4px; --sp-2:8px; --sp-3:12px; --sp-4:16px; --sp-5:20px; --sp-6:24px;
  --sp-7:32px; --sp-8:40px; --sp-9:56px; --sp-10:72px; --sp-11:96px;
  /* tipe */
  --font-display:"Baloo 2",system-ui,sans-serif;
  --font-ui:"Plus Jakarta Sans",system-ui,sans-serif;
  --font-hand:"Patrick Hand",cursive;
  --font-mono:ui-monospace,"SF Mono",Menlo,monospace;
  /* gerak */
  --ease:cubic-bezier(.22,.61,.36,1); --t-fast:160ms; --t-med:240ms;
  --focus-ring:0 0 0 2px var(--gerak);
  /* background */
  --bg-day:
    radial-gradient(60% 50% at 15% 10%,rgba(255,197,49,.55),transparent 70%),
    radial-gradient(55% 45% at 85% 15%,rgba(201,184,255,.60),transparent 70%),
    radial-gradient(65% 55% at 80% 85%,rgba(14,124,123,.45),transparent 70%),
    radial-gradient(50% 40% at 10% 90%,rgba(255,107,26,.50),transparent 70%),
    linear-gradient(160deg,#FFF3DF,#FFE9D6 45%,#F3E9FF);
  --bg-night:
    radial-gradient(55% 45% at 12% 8%,rgba(255,107,26,.28),transparent 70%),
    radial-gradient(50% 40% at 88% 12%,rgba(124,92,255,.30),transparent 70%),
    radial-gradient(60% 50% at 82% 88%,rgba(14,124,123,.32),transparent 70%),
    linear-gradient(165deg,#17121F,#14161F 55%,#0E1A1C);
}
/* utilitas kaca */
.glass{border-radius:var(--r-lg);border:1px solid var(--glass-light-border);
  background:var(--glass-light);box-shadow:var(--glass-light-shadow);
  backdrop-filter:var(--blur);-webkit-backdrop-filter:var(--blur)}
.glass-thin{background:var(--glass-light-thin);backdrop-filter:var(--blur-thin);-webkit-backdrop-filter:var(--blur-thin)}
.glass-thick{background:var(--glass-light-thick);backdrop-filter:var(--blur-thick);-webkit-backdrop-filter:var(--blur-thick)}
.dark .glass,.glass-dark{border-color:var(--glass-dark-border);background:var(--glass-dark);box-shadow:var(--glass-dark-shadow)}
.dark .glass-thin{background:var(--glass-dark-thin)} .dark .glass-thick{background:var(--glass-dark-thick)}
.btn-primary{background:var(--gerak-grad);color:#fff;font:700 16px var(--font-ui);
  border:0;border-radius:var(--r-sm);padding:14px 24px;cursor:pointer;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 10px 24px var(--gerak-glow);
  transition:transform var(--t-fast) var(--ease),box-shadow var(--t-fast) var(--ease)}
.btn-primary:hover{transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 14px 30px var(--gerak-glow)}
:focus-visible{outline:none;box-shadow:var(--focus-ring)}
@media (max-width:640px){:root{--blur-thin:blur(10px) saturate(140%);--blur:blur(13px) saturate(145%);--blur-thick:blur(16px) saturate(145%)}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){
  .glass,.glass-thin,.glass-thick{background:rgba(255,250,240,.96)}
  .dark .glass,.dark .glass-thin,.dark .glass-thick{background:rgba(24,20,28,.96)}}
@media (prefers-reduced-transparency:reduce){
  .glass,.glass-thin,.glass-thick{background:rgba(255,250,240,.96);backdrop-filter:none;-webkit-backdrop-filter:none}
  .dark .glass,.dark .glass-thin,.dark .glass-thick{background:rgba(24,20,28,.96)}}
@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:100ms!important}}
.perf-mode .glass,.perf-mode .glass-thin,.perf-mode .glass-thick{
  backdrop-filter:blur(8px) saturate(130%);-webkit-backdrop-filter:blur(8px) saturate(130%)}
```

---

## 6. Checklist penerimaan desain (agent lokal)

- [ ] Semua permukaan UI kaca di atas gradient; tidak ada panel solid selain tombol primer, QR checkout, dan canvas preview.
- [ ] Token §5 dipakai di mana-mana; tidak ada hex mentah di komponen.
- [ ] Kontras teks lulus 4.5:1 (body) di titik gradient terburuk, terang dan gelap.
- [ ] Matikan `backdrop-filter`: layout utuh, teks terbaca (fallback solid).
- [ ] Mobile 360px: tidak ada scroll horizontal, target sentuh ≥44px, blur versi mobile, export tetap lancar (`perf-mode`).
- [ ] Grid 64 gaya tanpa blur per-kartu; demo hanya jalan saat terlihat.
- [ ] Semua state §4 ada: kosong, skeleton, error+recover, trial habis, export berjalan/gagal/sukses, checkout pending/expired/sukses.
- [ ] Keyboard: tab order masuk akal, fokus terlihat, modal trap + Esc.
- [ ] Teks persis PRD §12; pembayaran QRIS GoPay (§3.9), bukan Lynk.
