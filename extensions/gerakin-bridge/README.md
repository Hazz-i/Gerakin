# Gerakin Bridge (Chrome Extension — Manifest V3)

Ekstensi ini menjembatani **Gerakin Studio** dengan tab AI milikmu sendiri (**Claude**, **ChatGPT**, atau **Gemini**) secara 100% client-side (Rp0 biaya API server).

## Cara Install (Load Unpacked)

1. Buka Chrome / Edge / Brave lalu kunjungi `chrome://extensions`.
2. Aktifkan **Developer mode** (pojok kanan atas).
3. Klik **Load unpacked**.
4. Pilih folder `D:\my-projects\Gerakin\extensions\gerakin-bridge`.
5. Pastikan ekstensi **Gerakin Bridge** berstatus aktif, lalu reload tab Gerakin Studio (`http://localhost:5173`).

## Cara Kerja

1. Gerakin Studio membuat **tiket prompt sekali pakai** (TTL 60 detik) di backend `/api/prompts/ticket`.
2. Tab Gerakin mengirim pesan `GERAKIN_BRIDGE_RUN` ke `content-gerakin.js` tanpa menaruh prompt mentah di DOM.
3. `background.js` mengambil prompt langsung dari `ticketUrl` memakai token sesi, membuka atau memilih tab AI tujuan (`claude.ai`, `chatgpt.com`, atau `gemini.google.com`), lalu menjalankan `content-ai.js`.
4. `content-ai.js` mengisi prompt, menekan tombol kirim, memantau `MutationObserver` sampai jawaban selesai, lalu mengembalikan hasilnya ke Gerakin Studio.
