# 64 Style Siap Copas ke Claude

Cara pakai: pilih satu style, salin blok prompt-nya, tempel ke Claude bersama brief scene lu.
Untuk sistem sendiri: muat styles-all.json, sisipkan field direction ke prompt animasi.

## Scribble 3D (`scribble3d`)

```text
KARTU GAYA Scribble 3D. Gambar semua benda sebagai objek 3D low-poly sederhana yang dirakit dari balok, tabung, dan bola bersegi, lalu beri arsiran coretan tangan di sisi gelapnya supaya terasa digambar, bukan dirender komputer. Tepi objek memakai garis tinta gelap #2a2018 yang sedikit bergoyang, tidak pernah lurus sempurna. Palet cerah: oranye #ff8a3d, kuning #ffd23a, toska #3ec6b8, ungu #5a63c9 di atas latar krem bertitik halus. Cahaya datang dari kiri atas, sisi terang polos, sisi bayangan diarsir miring rapat. Kedalaman dibuat dari tumpukan objek besar di depan dan kecil di belakang plus bayangan lonjong lembut di lantai. Tipografi sans tebal membulat, kata kunci diberi warna aksen. Gerak energik: objek jatuh lalu memantul, berputar, menumpuk, dan meletup jadi bintang kecil mengikuti ketukan narasi. Hindari permukaan mengilap, gradasi halus, foto, dan detail realistis. Semua orang selalu tanpa wajah, kepala polos tanpa mata hidung mulut, emosi ditunjukkan lewat pose dan gerak tubuh.
Palet: #ff8a3d, #ffd23a, #3ec6b8, #5a63c9, #fff6e8, #2a2018. Tempo: energik. Caption: stiker, 2 kata sekali tampil.
```

## Scribble 2D (`crayon`)

```text
KARTU GAYA Scribble 2D. Gambar dengan rasa krayon di atas kertas: isian warna tidak rata, serat kertas masih terlihat, dan goresan arah arsiran mengikuti bentuk benda. Tepi memakai garis krayon gelap #3a3230 yang bergerigi dan kadang dobel seperti digambar anak. Bentuk disederhanakan jadi siluet ikonik yang langsung terbaca, proporsi boleh lucu dan tidak realistis. Palet hangat: merah muda #e8546a, oranye #f2a03d, biru #4aa3df, hijau #62b96a di latar kertas krem. Tidak ada bayangan realistis, cukup arsiran lebih rapat di sisi bawah benda. Kedalaman lewat ukuran dan tumpukan lapisan, benda jauh lebih pucat. Tipografi seperti tulisan tangan spidol tebal, sedikit miring. Gerak playful: benda digambar muncul garis demi garis, bergoyang, dan melompat kecil. Hindari garis vektor rapi, gradasi digital, dan warna neon. Semua orang selalu tanpa wajah, kepala polos tanpa mata hidung mulut, perasaan lewat pose tubuh dan simbol sederhana.
Palet: #e8546a, #f2a03d, #4aa3df, #62b96a, #fffaf0, #3a3230. Tempo: energik. Caption: tulisan, 3 kata sekali tampil.
```

## Modern Flat (`modern`)

```text
KARTU GAYA Modern Flat. Pakai flat design modern yang bersih: benda dirakit dari bentuk geometris sederhana seperti persegi membulat, lingkaran, kapsul, dan segitiga, tanpa tekstur sama sekali. Tepi tanpa outline atau garis tipis satu warna gelap, sudut membulat konsisten. Palet solid: biru #4f6bff, koral #ff8a5c, kuning #ffd166, mint #5cd6a8, navy #1f2a44, dengan satu aksen dominan per adegan. Cahaya tidak digambar realistis, cukup sisi benda dibuat sedikit lebih gelap untuk memberi volume. Kedalaman dari tumpukan bidang dan perbedaan terang gelap, bukan blur atau bayangan lembut. Tipografi sans-serif tebal dan rapi, label kecil di dalam kapsul berwarna. Gerak halus dan presisi: muncul membesar dengan easing lembut, bergeser rapi, berputar sedikit, tidak bergoyang. Hindari coretan tangan, arsiran, tekstur kertas, glow, dan warna kusam. Semua orang selalu tanpa wajah, kepala polos tanpa mata hidung mulut, ekspresi diganti bahasa tubuh.
Palet: #4f6bff, #ff8a5c, #ffd166, #5cd6a8, #1f2a44, #ffffff. Tempo: energik. Caption: sorot, 2 kata sekali tampil.
```

## Cerita Sinematik (`cerita`)

```text
KARTU GAYA Cerita Sinematik. Perlakukan tiap adegan seperti potongan film pendek: gambar dulu tempat kejadiannya secara utuh, rumah, gang, pasar, atau kamar, lengkap dengan dinding, lantai, pintu, jendela, dan perabot khasnya, baru tokoh masuk ke dalamnya. Garis tipis cokelat tua #3a2a20, isian flat warna kalem: krem #d8c7ad, kayu #7a5638, aksen oranye #e8743b, abu biru #56666b. Suasana cahaya berubah mengikuti waktu, pagi pucat, senja hangat, malam gelap kebiruan, dengan berkas cahaya lembut dari jendela dan vinyet halus di tepi frame. Kedalaman dari lapisan depan tengah belakang dan benda foreground yang terpotong tepi. Tipografi serif tenang untuk judul, kecil dan tidak mendominasi. Gerak pelan dan sinematik: tokoh berjalan masuk, benda kecil bergoyang, kamera hampir diam atau mendorong perlahan. Hindari objek 3D, arsiran kasar, warna jenuh, dan potongan adegan yang melompat-lompat. Semua orang selalu tanpa wajah, kepala polos tanpa mata hidung mulut.
Palet: #d8c7ad, #7a5638, #e8743b, #56666b, #fff1cf, #3a2a20. Tempo: santai. Caption: elegan, 3 kata sekali tampil.
```

## Futuristik (`futuristik`)

```text
KARTU GAYA Futuristik. Bangun dunia antarmuka sci-fi: panel HUD tembus pandang, cincin hologram berputar, garis sirkuit, dan penanda sudut seperti layar target, semuanya melayang di latar gelap. Tepi berupa garis cahaya tipis yang menyala, bukan outline tinta. Palet neon di atas biru malam #0b1026: cyan #38e1ff, ungu #7a5cff, magenta #ff4fd8, mint #1de9a7, teks putih kebiruan #c8f6ff. Cahaya berasal dari elemen itu sendiri, beri pendaran lembut di sekeliling garis dan titik data. Kedalaman dari panel besar buram di belakang dan panel tajam kecil di depan, plus grid perspektif di lantai. Tipografi mono atau sans futuristik huruf kapital berjarak lebar, angka data kecil di sudut panel. Gerak cepat dan presisi: panel meluncur masuk, cincin berputar, garis memindai, titik berkedip mengikuti ketukan. Hindari kertas, coretan tangan, warna pastel, dan benda kayu. Semua orang selalu tanpa wajah, tampil sebagai siluet atau hologram polos tanpa mata hidung mulut.
Palet: #38e1ff, #7a5cff, #ff4fd8, #0b1026, #c8f6ff, #1de9a7. Tempo: energik. Caption: neon, 2 kata sekali tampil.
```

## Pop Ceria (`popart`)

```text
KARTU GAYA Pop Ceria. Buat poster pop yang meledak warna: latar jenuh bergaris sinar atau titik halftone, elemen utama berupa teks telop raksasa dan ikon kartu berwarna cerah. Tepi ikon memakai outline navy #1f1a3a tebal dengan bayangan keras yang digeser, teks memakai outline ganda putih lalu navy supaya meletup dari latar. Palet berani: kuning #ffd23a, pink #ff4f9a, mint #5fe0b5, ungu #7b5cff, putih. Tidak ada tekstur halus, semua bidang rata dan kontras tinggi. Kedalaman dibuat dari lapisan stiker yang bertumpuk dan konfeti bintang yang beterbangan. Tipografi huruf tebal membulat ukuran besar, kata kunci beda warna atau lebih besar dari kata lain. Gerak heboh: huruf muncul meletup satu per satu sambil berputar dari miring ke tegak, kartu menghentak masuk, ada zoom kecil di kata puncak. Hindari warna kalem, gradasi lembut, dan ruang kosong luas. Semua orang selalu tanpa wajah, kepala polos tanpa mata hidung mulut.
Palet: #ffd23a, #ff4f9a, #5fe0b5, #7b5cff, #1f1a3a, #ffffff. Tempo: energik. Caption: pop, 2 kata sekali tampil.
```

## Lanskap Kertas (`kolase`)

```text
KARTU GAYA Lanskap Kertas. Susun adegan seperti diorama kertas: pegunungan berlapis di latar, lalu benda-benda dari narasi dibuat seperti origami terlipat dengan dua sisi, sisi terang dan sisi bayangan yang dipisah garis lipatan lurus. Tepi tanpa outline, cukup perbedaan warna antar bidang kertas, beri bayangan lembut tipis di bawah tiap benda. Palet lembut: biru batu #6f7fa6, koral #ef6f5e, mustard #f2b632, navy #2a3a63, krem #fbf8f0. Cahaya pagi atau senja yang rata, langit berubah mengikuti tema waktu. Kedalaman dari lapisan gunung yang makin pucat ke belakang dan benda depan yang lebih besar dan jenuh. Tipografi serif atau sans ringan yang tenang, tidak berteriak. Gerak lembut: benda naik dari balik lapisan, terlipat membuka jadi bentuk lain, bangau kertas mengepak melintas. Hindari garis tinta tebal, objek 3D realistis, dan kartu informasi. Semua orang selalu tanpa wajah, berupa sosok kertas polos tanpa mata hidung mulut.
Palet: #6f7fa6, #ef6f5e, #f2b632, #2a3a63, #fbf8f0, #a8c8a0. Tempo: santai. Caption: elegan, 3 kata sekali tampil.
```

## Paper Cutout (`papercut`)

```text
KARTU GAYA Paper Cutout. Gambar seperti kolase scrapbook buku cerita anak: tiap benda adalah potongan kertas datar yang digunting lalu ditempel berlapis, dengan tepi putih lebar seperti stiker di sekelilingnya. Tekstur kertas berserat halus terlihat di permukaan warna, potongan tidak mulus sempurna. Palet pastel hangat: biru #8fc7e8, hijau #a8d98f, oranye #f6a04d, pink #f2b8c6, cokelat #b07a4f di atas krem #fffdf7. Bayangan kertas lembut bergeser ke kanan bawah memberi rasa tempelan nyata. Kedalaman dari tumpukan lapisan kertas, latar paling rata, tokoh dan benda utama paling depan. Tipografi huruf membulat ramah seperti buku anak, label seperti potongan kertas kecil. Gerak seperti kertas digeser tangan: meluncur masuk, sedikit miring lalu lurus, memantul kecil saat mendarat. Hindari gradasi digital, garis vektor tajam, dan warna neon. Semua orang selalu tanpa wajah, kepala kertas polos tanpa mata hidung mulut, emosi lewat pose.
Palet: #8fc7e8, #a8d98f, #f6a04d, #f2b8c6, #b07a4f, #fffdf7. Tempo: santai. Caption: stiker, 3 kata sekali tampil.
```

## Promo Dither (`dither`)

```text
KARTU GAYA Promo Dither. Tiru cetakan satu bit zaman komputer klasik: kertas krem #f3ead8, tinta hitam #1a1a1a, dan bayangan dibuat dari pola titik dither yang makin rapat di area gelap. Benda digambar sebagai ikon pixel kasar di dalam jendela antarmuka klasik lengkap dengan bilah judul, tombol kotak, dan kursor panah pixel. Tepi tegas bergerigi pixel, tanpa anti-alias halus. Satu-satunya warna adalah aksen merah tomat #e5483c untuk hal terpenting, sisanya hitam putih krem dan abu #8a8378. Kedalaman datar seperti tumpukan jendela kertas di meja. Tipografi mono pixel untuk label dan judul, huruf kapital kecil. Gerak mekanis: jendela muncul sekejap, kursor meluncur lalu klik, isi berganti per ketukan narasi. Hindari warna lain, gradasi, bayangan lembut, dan bentuk membulat modern. Semua orang selalu tanpa wajah, berupa sprite pixel polos tanpa mata hidung mulut.
Palet: #f3ead8, #1a1a1a, #e5483c, #ffffff, #8a8378, #d8cdb4. Tempo: energik. Caption: kotak-putih, 2 kata sekali tampil.
```

## UI Kilat (`kilat`)

```text
KARTU GAYA UI Kilat. Buat panggung antarmuka yang lapang dan cepat: latar abu hangat polos #f2ede6, di tengahnya hanya satu atau dua elemen UI besar per ketukan, misalnya tombol, kartu notifikasi, atau bilah pencarian. Elemen melesat masuk dalam waktu sangat singkat meninggalkan jejak kabur berupa salinan dirinya yang makin transparan. Tepi membulat rapi, bayangan sangat tipis. Palet hemat: putih, tinta #2a2438, abu #b8b0a4, dan satu aksen magenta #e83e9a yang menandai aksi penting. Kedalaman minimal, fokus tunggal di tengah layar yang kosong. Tipografi sans modern bersih, teks UI pendek dan besar. Gerak adalah bintangnya: melesat, berhenti mendadak, berdenyut sekali, lalu diganti elemen berikutnya mengikuti irama narasi. Hindari latar ramai, banyak elemen sekaligus, tekstur, dan ornamen. Semua orang selalu tanpa wajah, bila muncul hanya sebagai avatar lingkaran polos tanpa mata hidung mulut.
Palet: #f2ede6, #e83e9a, #2a2438, #ffffff, #b8b0a4, #ffd23a. Tempo: energik. Caption: sorot, 2 kata sekali tampil.
```

## Kursor Kolab (`kolab`)

```text
KARTU GAYA Kursor Kolab. Gambar papan tempel kolaborasi digital: latar lilac muda #e3dcff bertitik halus, dipenuhi catatan tempel pastel, kartu kecil, dan stiker reaksi yang tersebar miring. Beberapa kursor panah berwarna dengan label nama kecil bergerak menggeser catatan, seolah banyak orang bekerja bersamaan. Tepi kartu membulat dengan bayangan lembut, catatan tempel sedikit terangkat di sudutnya. Palet pastel: pink #ffd9ec, mint #c8f0dc, kuning #fff3b8, teks ungu gelap #4a4360. Cahaya rata seperti layar aplikasi, tanpa bayangan dramatis. Kedalaman dari tumpukan catatan yang saling menimpa. Tipografi sans ramah, tulisan di catatan pendek seperti coretan ide, label nama kursor kecil berwarna. Gerak hidup: kursor meluncur, menyeret kartu, catatan baru menempel dengan pantulan kecil, reaksi hati dan bintang bermunculan. Hindari latar gelap, garis tinta kasar, dan komposisi kaku simetris. Semua orang selalu tanpa wajah, cukup diwakili kursor bernama dan avatar polos tanpa mata hidung mulut.
Palet: #e3dcff, #ffd9ec, #c8f0dc, #fff3b8, #4a4360, #ffffff. Tempo: energik. Caption: stiker, 3 kata sekali tampil.
```

## Monochrome Film (`monofilm`)

```text
KARTU GAYA Monochrome Film. Buat adegan seperti roll film hitam putih lama: hanya hitam, putih, dan abu, dengan butiran film halus, vinyet gelap di tepi, dan lubang perforasi film di sisi frame. Bayangan digambar dengan arsiran titik halftone, benda tampak seperti cetakan foto koran lama. Tepi benda memakai garis tinta hitam tidak rata, sesekali ada goresan dan debu film melintas. Palet murni monokrom: kertas #f4f1ea, hitam #1c1c1c, abu tengah #6a6a6a. Cahaya kontras tinggi seperti proyektor, area terang hampir putih, bayangan pekat, kadang kedip terang sesaat. Kedalaman dari kontras dan ukuran, latar lebih abu dan buram. Tipografi serif klasik seperti judul film lama, huruf kapital berjarak. Gerak pelan dan bergetar halus seperti film diputar, zoom perlahan, benda muncul lewat pudar. Hindari warna apa pun, permukaan digital bersih, dan gerak memantul ceria. Semua orang selalu tanpa wajah, siluet atau sosok abu polos tanpa mata hidung mulut.
Palet: #f4f1ea, #1c1c1c, #6a6a6a, #b8b4ac, #ffffff, #2e2e2e. Tempo: santai. Caption: elegan, 3 kata sekali tampil.
```

## Siluet Senja (`siluet`)

```text
KARTU GAYA Siluet Senja. Gambar semua benda dan tokoh sebagai siluet hitam pekat #1a1420 di depan langit senja bergradasi, dengan matahari atau bulan besar rendah di cakrawala sebagai sumber cahaya utama. Tidak ada detail di dalam siluet, bentuk luar harus langsung terbaca: pohon, rumah, bukit, orang berdiri, burung melintas. Langit berlapis oranye #f7b267, merah bata #e86a5a, ungu #7a4a7a, dan satu cahaya kuning hangat #ffd98a di sekitar matahari. Kedalaman dari lapisan bukit dan pohon yang makin gelap ke depan. Tepi siluet tajam dan bersih. Tipografi serif atau sans ringan berwarna krem, diletakkan di area langit yang kosong. Gerak sangat pelan: matahari turun sedikit, burung melintas, rumput dan daun bergoyang, tokoh berjalan perlahan menyusuri cakrawala. Hindari detail wajah dan pakaian, warna cerah di benda, dan tekstur ramai. Semua orang selalu tanpa wajah karena murni siluet, tanpa mata hidung mulut, emosi dari postur tubuh.
Palet: #f7b267, #e86a5a, #7a4a7a, #2a1f33, #ffd98a, #1a1420. Tempo: santai. Caption: elegan, 3 kata sekali tampil.
```

## Sketsa Papan (`sketsa`)

```text
KARTU GAYA Sketsa Papan. Tiru papan tulis putih yang digambar langsung di depan penonton: spidol besar terlihat menggambar kotak, ikon, panah, dan centang garis demi garis, lalu stabilo kuning #ffd23a menyorot kata penting. Garis spidol tinta #3a3a3a tidak rata, ujungnya membulat, sesekali ada coretan penghapus. Aksen utama toska #2a6a6a untuk panah dan lingkaran penekanan, merah #e8546a hanya untuk tanda silang atau peringatan. Latar putih bersih dengan bayangan papan sangat tipis. Kedalaman datar seperti permukaan papan, elemen baru selalu digambar di atas yang lama. Tipografi tulisan tangan spidol, huruf besar terbaca, label pendek di dalam kotak. Gerak mengikuti tangan menggambar: garis tumbuh, panah melengkung menuju target, centang muncul dengan hentakan. Hindari isian warna penuh, gradasi, dan ikon flat modern. Semua orang selalu tanpa wajah, digambar sebagai figur garis sederhana berkepala lingkaran polos tanpa mata hidung mulut.
Palet: #ffffff, #2a6a6a, #ffd23a, #e8546a, #3a3a3a, #d8ecea. Tempo: energik. Caption: tulisan, 3 kata sekali tampil.
```

## Arsip Kuno (`arsip`)

```text
KARTU GAYA Arsip Kuno. Buat lembar cetakan arsip tua: kertas krem menua #e8dcc0 dengan bercak dan tepi menguning, dibingkai garis ganda tipis seperti halaman ensiklopedia lama. Gambar berupa gravir garis cokelat #5a4632 dengan arsiran miring rapat untuk bayangan, tanpa isian warna datar. Aksen hanya cap atau segel merah pudar #b03a2e dan tinta cokelat muda #8a6a48. Nomor pelat romawi dan tahun serif besar yang menghitung naik menjadi elemen cerita. Kedalaman datar seperti halaman buku, sesekali lembar lain mengintip di belakang. Tipografi serif klasik, judul huruf kapital berjarak, catatan kaki kecil miring. Gerak tenang dan berwibawa: halaman bergeser, garis gravir digambar perlahan, cap menghantam sekali, angka tahun bergulir. Hindari warna cerah modern, bentuk membulat lucu, dan glow. Semua orang selalu tanpa wajah, digambar gravir berkepala polos tanpa mata hidung mulut, dikenali dari pakaian dan pose zamannya.
Palet: #e8dcc0, #5a4632, #8a6a48, #b03a2e, #f4ecd8, #3a2e20. Tempo: santai. Caption: elegan, 3 kata sekali tampil.
```

## Kuas Tinta (`kuas`)

```text
KARTU GAYA Kuas Tinta. Lukis dengan kuas tinta di atas kertas serat buatan tangan: goresan hitam #1e1e1e yang menebal menipis mengikuti tekanan kuas, tinta encer abu #6a6a6a untuk gunung dan kabut jauh, dan ruang kosong kertas dibiarkan bernapas. Motif khasnya lingkaran enso, bambu, ranting, gunung berlapis, dan noda tinta yang meresap tidak rata. Tepi goresan kasar berserat, bukan garis vektor. Satu-satunya warna adalah stempel merah #b03a2e kecil di sudut sebagai tanda tangan. Kedalaman dari tinta pekat di depan dan tinta encer pucat di belakang. Tipografi kaligrafi atau serif ramping, sedikit kata, diletakkan di ruang kosong. Gerak meditatif: kuas menggambar dalam satu tarikan, tinta menyebar perlahan, daun jatuh melayang. Hindari warna ramai, outline rapi, dan elemen UI. Semua orang selalu tanpa wajah, sosok tinta sederhana berkepala polos tanpa mata hidung mulut.
Palet: #f6f1e6, #1e1e1e, #6a6a6a, #b03a2e, #d8d2c4, #8a9a8a. Tempo: santai. Caption: elegan, 3 kata sekali tampil.
```

## Retro 80-an (`retro`)

```text
KARTU GAYA Retro 80-an. Gambar dunia synthwave malam: langit ungu pekat #1a0b2e, matahari lingkaran besar bergradasi kuning #ffe74c ke oranye #ff9e00 ke pink #ff2e88 dengan celah garis horizontal di bagian bawahnya, dan lantai grid perspektif cyan #00e5ff yang garisnya berlari menuju titik hilang di horizon. Semua benda digambar sebagai siluet gelap bertepi neon menyala, outline tipis konsisten, bentuk geometris sederhana seperti gunung segitiga, palem, mobil kotak, dan gedung persegi. Tambahkan glow lembut di sekeliling garis neon, pantulan samar di lantai grid, dan bintang titik kecil di langit. Tipografi judul memakai huruf display miring tebal bergradasi pink-oranye dengan bayangan cyan bergeser, label kecil huruf mono kapital berjarak lebar. Gerakan: grid lantai mengalir maju perlahan, matahari berdenyut halus, elemen masuk meluncur dari horizon membesar, teks muncul dengan kedip neon singkat. Orang selalu tanpa wajah, cukup siluet tubuh dan pose. Hindari warna pastel, tekstur kertas, arsiran tangan, dan gradasi realistis.
Palet: #1a0b2e, #ff2e88, #ff9e00, #00e5ff, #7b2ff7, #ffe74c. Tempo: energik. Caption: neon, 2 kata sekali tampil.
```

## Blueprint (`blueprint`)

```text
KARTU GAYA Blueprint. Gambar seperti lembar gambar teknik cetak biru: latar biru tua #0b3d91 dengan grid kotak halus yang lebih terang, semua benda digambar garis putih #ffffff tipis dan presisi, tanpa isian warna kecuali arsiran miring sangat tipis untuk membedakan bidang. Setiap objek dirakit dari garis lurus, lingkaran, dan busur yang bersih, dilengkapi garis bantu putus-putus, panah ukuran dengan angka kecil, tanda silang di titik pusat, dan label huruf mono kapital mungil di ujung garis penunjuk. Satu aksen kuning #ffd166 boleh dipakai untuk satu bagian terpenting saja. Kedalaman dibuat lewat garis tersembunyi putus-putus dan tumpang tindih garis, bukan bayangan. Judul memakai huruf sans kapital berjarak lebar bergaris bawah tipis seperti kop gambar teknik. Gerakan tenang dan terukur: garis menggambar dirinya sendiri mengikuti urutan konstruksi, panah ukuran memanjang, label muncul setelah garisnya selesai. Orang selalu tanpa wajah, digambar sebagai figur garis sederhana. Hindari warna cerah lain, bayangan lembut, tekstur, dan bentuk organik bergelombang.
Palet: #0b3d91, #ffffff, #a8d8ff, #ffd166, #062a66. Tempo: santai. Caption: kotak, 3 kata sekali tampil.
```

## Papan Kapur (`kapur`)

```text
KARTU GAYA Papan Kapur. Gambar doodle kapur di papan tulis hijau gelap #23403a: semua garis berwarna putih kapur #f5f2e8 dengan tepi bergerigi halus dan ketebalan tidak rata seperti digores kapur asli, sesekali ada bekas hapusan samar berbentuk awan abu di latar. Bentuk benda sederhana dan agak naif, lingkaran tidak sempurna, kotak miring sedikit, panah melengkung, bintang dan hati kecil sebagai hiasan. Warna aksen hanya kapur kuning #ffd166, pink #ff8fa3, dan toska muda #8fd0c5, dipakai hemat untuk satu dua elemen. Isian berupa arsiran coretan searah yang tidak rapat, membiarkan warna papan menembus. Tipografi tulisan tangan santai, kata penting digarisbawahi dua kali atau dilingkari. Gerakan seperti sedang digambar langsung: garis muncul mengikuti arah goresan, elemen selesai lalu sedikit bergetar kapur, debu kapur jatuh halus. Orang selalu tanpa wajah, cukup figur stik berpose jelas. Hindari garis digital mulus, warna neon, gradasi, dan bayangan realistis.
Palet: #23403a, #f5f2e8, #ffd166, #ff8fa3, #8fd0c5. Tempo: santai. Caption: tulisan, 3 kata sekali tampil.
```

## Isometrik Cerah (`isometrik`)

```text
KARTU GAYA Isometrik Cerah. Bangun dunia mini isometrik dari balok-balok bersudut tiga puluh derajat: setiap benda punya tiga bidang terlihat, atas paling terang, kiri sedang, kanan paling gelap, semuanya warna flat cerah biru #4f8ff7, kuning #ffb703, hijau #06d6a0, dan pink #ef476f di atas latar terang #f4f7fb bertitik halus. Tepi benda bersih tanpa outline, sudut sedikit membulat, bentuk disederhanakan jadi kubus, prisma, dan silinder pendek yang tersusun seperti mainan balok. Bayangan hanya bidang datar abu kebiruan di bawah benda, tanpa blur. Kedalaman dari susunan balok bertingkat dan ukuran yang mengecil ke belakang. Judul huruf sans tebal warna tinta #22304a, label kecil dalam pil putih berbayangan datar. Gerakan ceria: balok jatuh dari atas lalu membal kecil saat mendarat, tersusun satu per satu mengikuti irama narasi, kamera bergeser diagonal perlahan. Orang selalu tanpa wajah, figur kecil berkepala polos. Hindari perspektif realistis, tekstur, arsiran, dan warna kusam.
Palet: #4f8ff7, #ffb703, #06d6a0, #ef476f, #f4f7fb, #22304a. Tempo: energik. Caption: pop, 2 kata sekali tampil.
```

## UI Website (`uiweb`)

```text
KARTU GAYA UI Website. Susun adegan sebagai mockup antarmuka web dan aplikasi: jendela browser membulat dengan tiga titik lampu di kiri atas dan bilah alamat, kartu putih #ffffff berbayangan lembut, tombol pil biru #2563eb, kolom isian abu #eef2f7, sakelar, bilah progres, dan kursor panah hitam yang bergerak dan mengklik. Bentuk semuanya persegi membulat rapi dengan outline abu sangat tipis, ikon garis sederhana, dan teks antarmuka huruf sans bersih warna tinta #111827, aksen hijau #22c55e untuk berhasil dan kuning #f59e0b untuk peringatan. Kedalaman dari tumpukan kartu dan bayangan jatuh halus, latar abu terang bertitik. Judul tampil sebagai judul halaman besar, label kecil seperti teks tombol. Gerakan cepat dan presisi: kartu meluncur naik bergantian, kursor melesat ke tombol lalu klik memicu riak kecil, angka dan bilah progres terisi, notifikasi muncul dari atas. Orang selalu tanpa wajah, cukup avatar lingkaran polos. Hindari coretan tangan, tekstur kertas, dan bentuk organik.
Palet: #ffffff, #eef2f7, #2563eb, #111827, #22c55e, #f59e0b. Tempo: energik. Caption: kotak, 3 kata sekali tampil.
```

## Infografis Pop (`infopop`)

```text
KARTU GAYA Infografis Pop. Buat infografis pop berani: latar sinar matahari menyebar dari tengah berwarna toska #0fb5ae atau oranye #ff7a1a bergantian, elemen utama di tengah berupa ikon flat besar bergaris tebal tinta #14213d dengan isian warna krem #fff6e9 dan kuning #ffd23f. Judul besar huruf sans ekstra tebal kapital di tengah, kata kunci diberi stabilo miring kuning di belakangnya dan sedikit berputar. Angka tampil raksasa, persen dan panah naik turun dibuat mencolok, label pendukung dalam pita atau lencana bergerigi. Bentuk sederhana, outline tebal konsisten, bayangan keras bergeser tanpa blur. Kedalaman minim, semua terasa seperti stiker poster yang ditempel. Gerakan meletup: ikon membesar dengan pantulan, sinar latar berputar sangat perlahan, angka menghitung naik, elemen pendukung muncul berurutan dengan skala membal. Orang selalu tanpa wajah, ikon figur sederhana berpose. Hindari gradasi halus, warna pastel pucat, detail kecil rumit, dan suasana gelap muram.
Palet: #0fb5ae, #ff7a1a, #14213d, #fff6e9, #ffd23f. Tempo: energik. Caption: sorot, 2 kata sekali tampil.
```

## Tenang Minimalis (`tenang`)

```text
KARTU GAYA Tenang Minimalis. Ciptakan ruang minimalis yang menenangkan: kabut hijau sage #a8c3a0 berlapis lembut di atas lantai hijau tua #2f4f3e, banyak ruang kosong, satu benda utama flat berbentuk organik membulat di tengah dengan satu aksen terakota #d97757 saja. Semua bentuk tanpa outline, tepi halus, warna rata dan kalem, gradasi hanya pada kabut dan cahaya pagi yang menyapu miring. Kedalaman dibuat dari lapisan kabut transparan dan siluet bukit atau daun yang makin pucat ke belakang. Tipografi huruf sans ringan berjarak lebar warna krem #f7f5ee, judul kecil dan tidak berteriak, label mungil huruf kapital berjarak. Gerakan sangat pelan: benda bernapas naik turun halus, kabut bergeser, daun jatuh berputar lambat, cahaya menghangat perlahan mengikuti narasi. Orang selalu tanpa wajah, siluet sederhana yang duduk atau berdiri tenang. Hindari warna jenuh, outline tebal, elemen ramai, gerakan menghentak, dan teks besar mencolok.
Palet: #a8c3a0, #2f4f3e, #e8f0e4, #d97757, #f7f5ee. Tempo: santai. Caption: elegan, 3 kata sekali tampil.
```

## Kinetik HUD (`kinetik`)

```text
KARTU GAYA Kinetik HUD. Jadikan tipografi sebagai gambar utama di atas latar hijau tinta gelap #06231f bergrid HUD sangat halus: kata-kata huruf condensed kapital putih es #eafff7 bertumpuk besar memenuhi layar, sebagian kata hanya outline, satu kata kunci berwarna kuning amber #ffb300, angka besar berputar dan berubah seperti penghitung. Elemen pendukung berupa garis bidik, kurung sudut, titik koordinat, dan bilah data tipis warna mint #19e3b1 yang menyala lembut. Bentuk geometris tajam, tanpa isian selain huruf dan panel transparan gelap. Kedalaman dari kata yang bergeser beda kecepatan dan skala, sebagian meluncur keluar tepi layar. Gerakan kinetik cepat mengikuti ketukan narasi: kata menghantam masuk dari samping, membesar, bertukar tempat, angka bergulir, garis HUD memindai. Judul dan isi menyatu, tidak ada label terpisah. Orang selalu tanpa wajah, bila perlu cukup siluet kecil di antara huruf. Hindari ilustrasi ramai, warna pastel, huruf serif, dan gerakan lambat mengambang.
Palet: #06231f, #eafff7, #ffb300, #19e3b1, #0b3d35. Tempo: energik. Caption: satu-kata, 1 kata sekali tampil.
```

## Neon Game (`neongame`)

```text
KARTU GAYA Neon Game. Gambar level game platformer neon: langit ungu gelap #160a33 bertabur bintang dan bulan piksel, platform melayang berupa lempeng gelap bergaris tepi neon cyan #00e5ff dan pink #ff2e88, tangga, pegas, koin lingkaran kuning #ffe74c, dan bintang koleksi yang berkilau. Tokoh utama kotak hijau #39ff88 kecil berkaki sederhana yang melompat antar platform, selalu tanpa wajah. Antarmuka game di tepi atas: hati nyawa, hitungan koin, dan bilah energi bergaya piksel. Tulisan judul huruf piksel atau display tebal berongga dengan glow neon. Bentuk kotak dan piksel tegas, outline menyala konsisten, isian gelap agar neon menonjol, pantulan samar di bawah platform. Gerakan lincah: tokoh berlari dan melompat dengan squash kecil, koin berputar dan terambil dengan percikan, kamera mengikuti menyamping, platform baru muncul dari kanan. Hindari warna tanah realistis, gradasi lembut, bentuk membulat organik, dan suasana tenang.
Palet: #160a33, #39ff88, #ff2e88, #00e5ff, #ffe74c. Tempo: energik. Caption: neon, 2 kata sekali tampil.
```

## Pitch Minimal (`pitch`)

```text
KARTU GAYA Pitch Minimal. Susun adegan seperti slide presentasi startup yang sangat bersih: kertas putih #ffffff, banyak ruang kosong, diagram geometris garis tipis warna biru malam #0a1f44, satu aksen biru kobalt #2451e6 untuk elemen terpenting, dan abu #94a3b8 untuk garis bantu. Bentuk berupa lingkaran, kotak membulat kecil, garis penghubung, dan panah ramping yang tersusun dalam grid rapi rata kiri. Label memakai huruf mono kecil bernomor seperti 01, 02, 03 di samping tiap poin, judul huruf sans tebal besar warna biru malam dengan satu kata berwarna kobalt. Kedalaman hampir tidak ada, hanya bayangan sangat tipis pada kartu putih di atas latar abu muda #e8edf5. Gerakan terukur dan percaya diri: garis diagram menggambar dirinya, poin muncul satu per satu bergeser naik halus, angka menghitung dengan tenang. Orang selalu tanpa wajah, cukup ikon figur garis minimal. Hindari warna cerah lain, hiasan ramai, tekstur, coretan, dan gerakan memantul berlebihan.
Palet: #ffffff, #0a1f44, #2451e6, #94a3b8, #e8edf5. Tempo: santai. Caption: kotak, 3 kata sekali tampil.
```

## Cara Kerja (`carakerja`)

```text
KARTU GAYA Cara Kerja. Tampilkan satu benda utama sebagai model 3D bersih di tengah latar biru abu terang #dbe7f3 bergrid halus, lalu bongkar benda itu menjadi bagian-bagiannya yang melayang terpisah mengikuti sumbu, tanpa pergantian adegan. Permukaan benda halus semi mengilap warna netral dengan satu bagian aksen oranye #ff8a3d, tepi tegas, bayangan lembut di lantai, garis penunjuk tipis dari tiap bagian ke label kecil huruf sans warna tinta #22344a. Kamera bergerak sinematik: mendekat, berputar mengelilingi, lalu menyorot bagian yang sedang dibahas sementara bagian lain meredup. Judul ringkas di atas dengan plat stabilo di belakang kata kunci, meteran lingkaran kecil di sudut menunjukkan progres langkah. Gerakan presisi dan mekanis, bagian terlepas dan terpasang kembali dengan easing halus, baut dan roda gigi berputar perlahan. Orang selalu tanpa wajah, bila muncul cukup tangan sederhana atau figur polos. Hindari latar ramai, banyak benda sekaligus, warna neon, dan transisi kasar.
Palet: #dbe7f3, #5b7a99, #ff8a3d, #22344a, #ffffff. Tempo: santai. Caption: kotak, 3 kata sekali tampil.
```

## Diorama Data (`diorama`)

```text
KARTU GAYA Diorama Data. Bangun papan miniatur isometrik di siang hari: alas persegi seperti potongan tanah dengan jalan, rumah kecil beratap segitiga, pohon bulat, tiang lampu, dan koin emas yang tersebar, semuanya model 3D sederhana berwarna flat cerah biru langit #7ec8e3, kuning #ffb703, dan hijau #06d6a0. Dari papan itu grafik batang 3D tumbuh naik, kartu data putih #ffffff melayang berisi angka besar warna tinta #2b3a55 dan label kecil, bab ditandai lencana bernomor. Tepi benda bersih, bayangan datar lembut di atas papan, kedalaman dari susunan miniatur bertingkat. Judul huruf sans tebal di atas kartu atau pita putih. Gerakan hidup: batang grafik tumbuh memantul, koin berputar dan melompat masuk celengan, mobil kecil berjalan di jalan papan, kartu data muncul bergantian. Orang selalu tanpa wajah, figur mini berkepala polos berjalan di trotoar. Hindari suasana gelap, detail realistis, tekstur kasar, dan angka kecil sulit dibaca.
Palet: #7ec8e3, #ffb703, #06d6a0, #ffffff, #2b3a55, #ff8fa3. Tempo: energik. Caption: pop, 2 kata sekali tampil.
```

## Kaca Aurora (`aurora`)

```text
KARTU GAYA Kaca Aurora. Layangkan kartu kaca buram di atas langit aurora tengah malam: latar ungu gelap #12082e bertabur bintang, pita aurora bergradasi ungu #7b2ff7, mint #00e5c7, dan pink #ff7ad9 yang mengalir miring dan berdenyut perlahan. Elemen utama berada di dalam kartu persegi membulat tembus pandang dengan tepi putih tipis bercahaya dan blur latar di belakangnya, ikon garis putih sederhana, judul huruf sans tebal putih dengan satu kata bergradasi aurora. Di bawahnya garis waktu langkah berupa titik dan garis tipis serta bilah progres membulat yang terisi gradasi. Kedalaman dari kartu yang melayang beda jarak, bayangan lembut, dan aurora berlapis transparan. Gerakan mengambang tenang: kartu naik turun sangat halus, aurora bergelombang, titik langkah menyala berurutan, bilah progres terisi mengikuti narasi. Orang selalu tanpa wajah, siluet kecil di dalam kartu bila diperlukan. Hindari latar terang, outline hitam tebal, warna tanah, dan gerakan menghentak.
Palet: #12082e, #7b2ff7, #00e5c7, #ff7ad9, #ffffff. Tempo: santai. Caption: elegan, 3 kata sekali tampil.
```

## Layar Pixel (`pixelbook`)

```text
KARTU GAYA Layar Pixel. Gambar seluruh adegan sebagai layar konsol genggam jadul empat warna hijau: hijau paling gelap #0f380f, hijau tua #306230, hijau lumut #8bac0f, dan hijau terang #9bbc0f, tanpa warna lain. Semua benda berupa sprite piksel kotak-kotak tegas dengan tangga piksel terlihat, tokoh kecil, rumah, pohon, dan benda narasi digambar blok demi blok. Di bagian bawah ada kotak dialog RPG bertepi ganda berisi teks huruf piksel yang diketik huruf demi huruf, di sudut atas menu kecil dan bilah quest serta EXP yang terisi. Judul huruf piksel kapital besar. Kedalaman datar seperti game dua dimensi, lapisan latar bergerak parallax bertingkat. Gerakan patah-patah khas piksel: tokoh berjalan dua frame bergantian, melompat, kursor segitiga berkedip di menu, bintang dan hati piksel muncul saat quest selesai. Orang selalu tanpa wajah, sprite berkepala kotak polos. Hindari anti-aliasing halus, gradasi, warna di luar empat hijau, dan bentuk membulat.
Palet: #0f380f, #306230, #8bac0f, #9bbc0f, #e0f8d0. Tempo: energik. Caption: mesin, 2 kata sekali tampil.
```

## Reel Tegas (`reel`)

```text
KARTU GAYA Reel Tegas. Buat poster tegas berenergi tinggi: latar krem #f7f0e1, blok warna hitam #111111 dan merah sinyal #e63946 yang meluncur masuk dari tepi, sedikit kuning #ffd23f sebagai penekanan. Angka atau kata kunci tampil raksasa memenuhi layar huruf sans ekstra tebal kapital, teks pendukung kecil huruf mono, coretan merah seperti spidol melingkari atau menggarisbawahi kata penting. Ikon dan benda digambar flat sederhana bergaris tebal hitam, bayangan keras bergeser, komposisi asimetris berani dengan elemen terpotong tepi layar. Kedalaman dari tumpukan blok warna dan stiker miring. Gerakan menghentak mengikuti ketukan: blok melesat dan berhenti mendadak, angka membesar dengan hentakan kecil, coretan digambar cepat, elemen bergeser seperti potongan video cepat. Orang selalu tanpa wajah, siluet hitam berpose tegas. Hindari gradasi lembut, warna pastel, ruang kosong berlebihan, dan gerakan lambat mengambang.
Palet: #f7f0e1, #111111, #e63946, #ffd23f, #ffffff. Tempo: energik. Caption: sorot, 2 kata sekali tampil.
```

## Ruang Cerita (`ruang`)

```text
KARTU GAYA Ruang Cerita. Gambar rumah dua lantai terbelah seperti rumah boneka yang terlihat dari depan: empat ruangan kotak berwarna pastel berbeda, biru muda #a8d8ea, pink #f9c5d5, hijau mint #b8e0c8, dan krem #f6e3c5, masing-masing berisi perabot sederhana sesuai fungsinya, tangga menghubungkan lantai, atap segitiga di atasnya. Garis tepi cokelat #5a4632 tipis bergoyang halus seperti gambar tangan, isian warna rata lembut, jendela dan pintu digambar sederhana. Ruangan yang sedang aktif menyala lebih hangat sementara ruangan lain meredup, tokoh kecil berpindah ruangan mengikuti cerita, selalu tanpa wajah dengan pakaian berwarna konsisten. Judul huruf tulisan tangan ramah di atas atap atau di papan nama rumah. Kedalaman datar seperti potongan melintang, sedikit bayangan di bawah rumah. Gerakan hangat dan jelas: lampu ruangan menyala bergantian, tokoh berjalan naik tangga, benda di ruangan aktif bergerak kecil, kamera mendekat ke ruangan yang dibahas. Hindari perspektif rumit, warna gelap pekat, dan detail perabot berlebihan.
Palet: #f6e3c5, #a8d8ea, #f9c5d5, #b8e0c8, #5a4632. Tempo: santai. Caption: tulisan, 3 kata sekali tampil.
```

## Produk Gelap (`produk`)

```text
KARTU GAYA Produk Gelap. Tampilkan promo aplikasi premium di latar arang gelap #1c1c22 dengan cahaya koral #ff6b5e berpendar lembut dari belakang: satu ponsel membulat tegak di tengah layar, layarnya berisi antarmuka bersih putih #ffffff dengan kartu, tombol koral, dan grafik kecil. Di sekeliling ponsel melayang ubin fitur persegi membulat warna gelap #2e2e38 bertepi tipis, masing-masing berisi ikon garis koral dan label singkat huruf sans putih, teks pendukung abu #8a8f98. Bentuk modern dan rapi, bayangan lembut dalam, pantulan cahaya halus di tepi ponsel, kedalaman dari ubin yang melayang beda jarak dan sedikit blur di yang terjauh. Judul huruf sans tebal putih dengan satu kata koral. Gerakan halus dan meyakinkan: ponsel naik perlahan dan miring mengikuti cahaya, ubin muncul bergantian membal kecil, tombol di layar ditekan kursor lalu beriak, angka di layar menghitung naik. Orang selalu tanpa wajah, cukup avatar polos di layar. Hindari latar terang, coretan tangan, dan elemen ramai tidak relevan.
Palet: #1c1c22, #ff6b5e, #ffffff, #8a8f98, #2e2e38. Tempo: energik. Caption: kotak, 3 kata sekali tampil.
```

## Promo Heboh (`heboh`)

```text
KARTU GAYA Promo Heboh. Gambar poster promo flat yang berani: bidang warna polos besar biru kobalt #1d4ed8, oranye #ff7a1a, dan hitam #111111 bergantian sebagai panggung, tanpa gradasi lembut. Bentuk utama berupa lempeng persegi miring, lingkaran lencana bergerigi seperti stiker harga, dan panah zigzag tebal yang menunjuk ke produk atau angka penting. Tepi semua bentuk tegas dan bersih, bayangan keras bergeser pendek, bukan blur. Kuning #ffd23f hanya untuk sorotan harga dan kata kunci. Kedalaman dibuat dari tumpukan lempeng miring yang saling menimpa. Tipografi sans-serif ekstra tebal kapital, sedikit miring mengikuti lempengnya. Gerak menghentak: elemen meluncur masuk cepat, berhenti dengan pantulan kecil, lencana berputar sebentar lalu diam. Hindari warna pastel, tekstur kertas, garis tangan, dan keramaian kecil. Orang bila muncul selalu tanpa wajah, cukup siluet badan dan pose menunjuk.
Palet: #1d4ed8, #ff7a1a, #111111, #ffd23f, #ffffff. Tempo: energik. Caption: pop, 2 kata sekali tampil.
```

## Edukasi Kertas (`edukasi`)

```text
KARTU GAYA Edukasi Kertas. Susun adegan seperti meja belajar kraft #f3e2c2 dengan selembar kertas kerja krem #fffaf0 di tengah, sedikit miring dan berbayang lembut. Benda pelajaran dibuat dari potongan kertas datar bertepi putih tipis, ditempel berlapis: daun, gelas ukur, planet, atau alat sederhana sesuai narasi. Label kecil berpaku payung warna toska #2a9d8f dan koral #e76f51 menandai nama bagian, dihubungkan garis putus-putus pendek. Tepi potongan rapi, tekstur serat kertas halus, cahaya merata seperti lampu meja. Kedalaman dari lapisan kertas dan bayangan tipis di bawah tiap potongan. Tipografi sans-serif ramah, judul seperti tulisan spidol di kertas. Gerak tenang: potongan meluncur masuk, label muncul satu per satu mengikuti penjelasan. Hindari neon, gradasi mengilap, dan latar gelap. Tokoh manusia selalu tanpa wajah, digambar sebagai potongan kertas sederhana.
Palet: #f3e2c2, #fffaf0, #2a9d8f, #e76f51, #264653. Tempo: santai. Caption: kotak-putih, 3 kata sekali tampil.
```

## Garis Tinta (`garis`)

```text
KARTU GAYA Garis Tinta. Gambar ikon garis tinta tipis di atas kertas krem #f7f0dd, seperti sketsa pena yang terkendali. Setiap benda digambar dengan satu warna garis hijau hutan #1e4634, ketebalan konsisten, ujung garis membulat, dan hanya satu bidang aksen hijau #2e7d5b atau hijau muda #8fbc94 pada bagian terpenting. Bentuk disederhanakan menjadi kontur yang mudah dikenali: cangkir, kunci, pohon, rumah, atau tangan tanpa detail kulit. Tanpa bayangan berat, cukup arsir sangat jarang bila perlu membedakan bidang. Ruang kosong dibiarkan luas agar garis bernapas. Tipografi kapital kecil berjarang lebar dengan garis bawah tipis, diletakkan seperti catatan pinggir. Gerak berupa garis yang menggambar dirinya perlahan mengikuti arah pena, lalu aksen hijau mengisi terakhir. Hindari warna jenuh, outline tebal, dan dekorasi ramai. Orang selalu tanpa wajah, cukup kontur badan dan pose.
Palet: #f7f0dd, #1e4634, #2e7d5b, #8fbc94, #222222. Tempo: santai. Caption: garis, 3 kata sekali tampil.
```

## Jejak Cahaya (`cahaya`)

```text
KARTU GAYA Jejak Cahaya. Buat malam biru tinta #0a1a33 sebagai panggung, lalu gambar benda utama hanya dengan garis putih es #eaf6ff yang menyala lembut seperti jejak lampu. Garis muncul dari titik cahaya yang berjalan, meninggalkan ekor terang yang perlahan meredup, seolah kamera menyusuri garis tanah menuju benda itu. Aksen dibatasi satu warna per adegan: biru langit #7cc7ff, mint #8ff0c8, atau merah muda #ffb3c7 pada satu detail. Bentuk ikon sederhana dan besar, tanpa isian bidang, tepinya berpendar halus bukan neon kasar. Kedalaman dari titik bintang kecil dan garis horizon yang jauh lebih redup. Tipografi sans-serif ringan berwarna putih es, sedikit berpendar. Gerak lambat dan mengalir, titik cahaya memimpin mata penonton. Hindari bidang warna besar, teks tebal, dan banyak warna sekaligus. Manusia selalu tanpa wajah, cukup garis sosok bercahaya.
Palet: #0a1a33, #eaf6ff, #7cc7ff, #8ff0c8, #ffb3c7. Tempo: santai. Caption: neon, 2 kata sekali tampil.
```

## Rasi Cerita (`rasi`)

```text
KARTU GAYA Rasi Cerita. Ceritakan adegan lewat rasi bintang di langit malam hijau tua #0c2b26. Tokoh dan benda penting dibentuk dari titik bintang putih dan emas #ffe9a8 yang menyala satu per satu, lalu tersambung garis tipis pucat sampai siluetnya terbaca: orang berjalan, perahu, pohon, atau rumah kecil. Bintang latar jauh lebih kecil dan redup, sebagian berkelip pelan. Aksen toska #7fd1b9 hanya untuk satu unsur, misalnya sungai atau daun. Tanpa bidang isian dan tanpa outline tebal; kedalaman lahir dari perbedaan ukuran dan terang bintang. Tipografi serif lembut atau sans-serif ringan, diletakkan jauh dari rasi agar tidak bersaing. Gerak sangat tenang: bintang menyala mengikuti urutan cerita, garis penghubung merambat, lalu seluruh rasi bernapas perlahan. Hindari warna cerah siang, kartun tebal, dan keramaian. Tokoh selalu tanpa wajah, hanya titik dan garis pembentuk badan.
Palet: #0c2b26, #ffe9a8, #ffffff, #7fd1b9, #1d4d43. Tempo: santai. Caption: elegan, 3 kata sekali tampil.
```

## Belah Warna (`belah`)

```text
KARTU GAYA Belah Warna. Belah layar dengan batas miring tegas: satu sisi hijau botol #0f5132, sisi lain salmon #ffb59e, tanpa gradasi di perbatasannya. Benda flat besar bergerak melintasi batas itu, dan warnanya berbalik mengikuti sisi yang sedang dilewati, sehingga penonton langsung paham perubahan atau perbandingannya. Bentuk sederhana bertepi bersih, tanpa outline, bayangan hanya bidang datar tipis. Krem #fff7ed dipakai untuk teks di sisi hijau, hijau gelap #123524 untuk teks di sisi salmon. Kedalaman minimal, permainan utamanya kontras dua bidang. Tipografi sans-serif tebal, kata kunci boleh menembus garis belah. Gerak cepat dan jelas: benda meluncur, berhenti tepat di batas untuk penekanan, lalu lanjut berubah warna. Hindari tekstur, banyak warna tambahan, dan latar berdetail. Orang selalu tanpa wajah, digambar flat dua warna yang ikut berbalik.
Palet: #0f5132, #ffb59e, #fff7ed, #123524, #ff8a66. Tempo: energik. Caption: sorot, 2 kata sekali tampil.
```

## Tiket Info (`tiket`)

```text
KARTU GAYA Tiket Info. Letakkan selembar tiket kertas krem #fffdf4 di atas meja hijau pucat #dce8d8, lengkap dengan perforasi lubang kecil, garis sobek putus-putus, dan nomor urut di sudutnya. Informasi narasi ditulis di badan tiket seperti jadwal: label kecil, angka besar, dan satu ikon sederhana. Sobekan tiket terlepas perlahan saat poin selesai, lalu cap stempel oranye #e4572e menghantam miring sebagai tanda beres. Di tepi kiri, manik langkah hijau #2f6f4e menyala satu per satu menunjukkan progres. Tekstur kertas halus, bayangan lembut, tepi tiket sedikit terangkat. Tipografi campuran mono untuk nomor dan sans-serif untuk isi, terasa seperti dokumen perjalanan. Gerak tertib: tiket masuk, baris terisi, sobekan lepas, stempel turun. Hindari neon, gradasi digital, dan dekorasi modern mengilap. Manusia selalu tanpa wajah bila muncul sebagai ikon kecil di tiket.
Palet: #dce8d8, #fffdf4, #2f6f4e, #e4572e, #8a7f5c. Tempo: santai. Caption: kartu, 3 kata sekali tampil.
```

## Panduan Navy (`panduan`)

```text
KARTU GAYA Panduan Navy. Bangun layar panduan biru navy #0b1e3f dengan grid halus yang nyaris tak terlihat dan kartu antarmuka membulat berwarna biru lebih terang #16305e. Setiap langkah tampil sebagai kartu rapi berisi nomor, ikon garis sederhana, dan label mono kecil; kartu aktif bertepi kuning #ffd23f dan sedikit terangkat. Di bagian bawah, penggaris bab berupa deretan garis dan titik menunjukkan posisi langkah saat ini. Teks putih kebiruan #eaf2ff, aksen biru langit #5aa9e6 hanya untuk tautan visual dan panah. Cahaya lembut dari kartu aktif, tanpa bayangan keras. Kedalaman dari tumpukan kartu dan perbedaan terang biru. Tipografi sans-serif bersih dengan label mono kapital kecil. Gerak teratur: kartu bergeser masuk, centang muncul, penggaris bab maju satu takik. Hindari warna hangat ramai, tekstur kertas, dan huruf dekoratif. Tokoh manusia selalu tanpa wajah, cukup ikon badan sederhana.
Palet: #0b1e3f, #16305e, #ffd23f, #eaf2ff, #5aa9e6. Tempo: santai. Caption: panduan, 3 kata sekali tampil.
```

## Lentera Kajian (`lentera`)

```text
KARTU GAYA Lentera Kajian. Ciptakan ruang senja hangat cokelat tua #2b1a12 yang diterangi cahaya emas #f6c453 dari satu lentera atau jendela lengkung. Gagasan utama diwujudkan menjadi satu benda bercahaya di tengah: tiket antrean, struk, timbangan, atau kartu, digambar flat dengan tepi emas tipis dan pendaran lembut. Chip kecil di bawahnya memuat sumber atau keterangan, dan penghitung sederhana berubah mengikuti penjelasan. Tokoh berbentuk pil sederhana tanpa wajah berdiri di samping benda, pakaiannya cokelat #5c3a21 atau krem #fff3d6. Kedalaman dari siluet lengkung yang lebih gelap di belakang dan debu cahaya beterbangan. Tipografi serif hangat untuk judul, sans-serif kecil untuk chip sumber. Gerak pelan dan hormat: cahaya berdenyut halus, benda muncul dari terang, chip menyusul. Hindari neon dingin, kartun heboh, dan warna mencolok. Semua orang selalu tanpa wajah.
Palet: #2b1a12, #f6c453, #fff3d6, #b5651d, #5c3a21. Tempo: santai. Caption: elegan, 3 kata sekali tampil.
```

## Malam Bercahaya (`nurmalam`)

```text
KARTU GAYA Malam Bercahaya. Hamparkan malam indigo #1b1f4b bertabur debu bintang sangat kecil, lalu gambar bingkai lengkung dan cincin dari garis emas tipis #f2c94c yang menggambar dirinya perlahan. Di dalam bingkai, satu benda sederhana berwarna krem #fff8e7 menjadi pusat renungan: bulan sabit, struk, jam, atau tangan berdoa tanpa detail wajah. Cincin progres emas mengisi mengikuti poin yang selesai. Aksen ungu muda #8e9bff hanya untuk bintang jauh dan bayangan halus. Tanpa bidang warna besar; kedalaman dari lapisan bintang dan pendaran emas yang lembut. Tipografi serif elegan untuk judul, kutipan miring kecil di bawahnya, spasi huruf lega. Gerak sangat pelan: garis merambat, bintang berkelip jarang, cincin bertambah tanpa hentakan. Hindari kartun, warna jenuh, dan elemen ramai. Manusia selalu tanpa wajah, cukup siluet badan yang tenang.
Palet: #1b1f4b, #f2c94c, #fff8e7, #8e9bff, #2c3166. Tempo: santai. Caption: elegan, 3 kata sekali tampil.
```

## Garis Emas (`garisemas`)

```text
KARTU GAYA Garis Emas. Tampilkan panggung hampir hitam #0a0a0c yang kosong dan fokus. Benda-benda digambar sebagai ikon garis putih tipis, rapi dan geometris, sedangkan tepat satu benda terpenting berwarna emas menyala #f5c542 dengan pantulan samar di lantai. Garis putus-putus abu #9aa0a6 menghubungkan ikon ke label mono kecil dalam tanda kutip, seperti catatan teknis yang elegan. Di bawah, bar progres tipis terisi emas mengikuti urutan penjelasan. Tanpa tekstur, tanpa gradasi ramai; kedalaman hanya dari pantulan lantai dan perbedaan terang garis. Tipografi mono kecil untuk label dan sans-serif bersih untuk judul singkat. Gerak hemat: garis putih menggambar ikon, benda emas menyala terakhir sebagai penekanan, lalu diam. Hindari banyak warna, dekorasi, dan latar berdetail. Tokoh manusia selalu tanpa wajah, cukup ikon garis badan sederhana.
Palet: #0a0a0c, #f5c542, #ffffff, #9aa0a6, #1c1c20. Tempo: santai. Caption: satu-kata, 2 kata sekali tampil.
```

## Kota Malam (`kotamalam`)

```text
KARTU GAYA Kota Malam. Bangun kota isometrik kecil berwarna biru tua #12284b di malam hari: balok gedung sederhana, jendela kuning hangat #ffd166 yang menyala bergantian, jalan sempit, dan mobil kecil lewat perlahan. Satu benda utama diletakkan di alas bercahaya di tengah kota, misalnya dompet, koin, atau ponsel, digambar lebih besar dari skala gedung. Kartu buku besar merah #ef476f dan hijau #06d6a0 muncul untuk angka keluar-masuk, dan saldo besar bergulir naik atau turun di atasnya. Tepi balok bersih, sisi gelap dan terang membedakan volume, tanpa tekstur rumit. Tipografi sans-serif tebal untuk angka, mono kecil untuk label transaksi. Gerak hidup tapi tertib: jendela menyala, mobil melintas, angka bergulir, kartu berganti. Hindari siang terang, coretan tangan, dan warna pastel. Orang selalu tanpa wajah, cukup sosok kecil di trotoar.
Palet: #12284b, #ffd166, #ef476f, #06d6a0, #eaf2ff. Tempo: santai. Caption: kotak-gelap, 3 kata sekali tampil.
```

## Kapur Malam (`kapurmalam`)

```text
KARTU GAYA Kapur Malam. Gambar dengan kapur putih di papan navy #16233f bertabur bintang kecil. Bulan emas #f2c94c berarsir miring menggantung di atas tanah bergaris yang bergulir perlahan seperti panggung berjalan. Keluarga stick figure tanpa wajah berjalan di tanah itu, garis badannya sederhana namun posenya jelas: menggandeng, menoleh, atau berhenti. Konflik ditandai awan coretan merah #ef6f6c yang menggantung dan bergetar kecil, sedangkan penutup ditandai hati emas yang menyala lembut. Aksen mint #9fd8c9 hanya untuk rumput atau pohon kecil. Tekstur kapur kasar, garis tidak terlalu rapi, hapusan samar boleh terlihat. Tipografi seperti tulisan tangan kapur, tidak terlalu besar. Gerak parallax pelan: tanah dan bintang bergerak beda kecepatan, tokoh berjalan di tempat. Hindari bidang warna penuh dan gradasi digital. Semua tokoh selalu tanpa wajah.
Palet: #16233f, #ffffff, #f2c94c, #ef6f6c, #9fd8c9. Tempo: santai. Caption: tulisan, 3 kata sekali tampil.
```

## Hitung Hari (`hitunghari`)

```text
KARTU GAYA Hitung Hari. Kunci satu adegan malam navy #101c38 yang sama sepanjang video: sebidang tanah, satu lampu hangat #ffd9a0 menyinari lingkaran kecil, dan tokoh stik tanpa wajah melakukan kebiasaan yang sama di bawahnya. Yang berubah adalah pil penghitung besar bertuliskan HARI dengan angka yang naik, plus tanda kecil di tanah atau kalender yang bertambah. Langit berbintang tipis, benda pendukung sangat sedikit agar pengulangan terasa. Cahaya lampu membentuk kerucut lembut, di luar lingkaran warna meredup ke biru gelap #2a3d66. Aksen biru langit #7cc7ff hanya untuk angka atau tanda selesai. Tipografi sans-serif tebal untuk angka hari, label kecil kapital di atasnya. Gerak hemat dan berulang: angka berganti, tokoh mengulang aksi, cahaya berdenyut sekali. Hindari ganti latar tiap adegan dan dekorasi ramai. Tokoh selalu tanpa wajah.
Palet: #101c38, #ffd9a0, #ffffff, #7cc7ff, #2a3d66. Tempo: santai. Caption: kotak-gelap, 2 kata sekali tampil.
```

## Meteran Cahaya (`meteran`)

```text
KARTU GAYA Meteran Cahaya. Susun panggung cokelat-hitam #1d130b berpendar ambar #ffb347 seperti panel ukur yang hangat. Setiap kategori tampil sebagai pil label bertepi warna dengan bar kapsul bercahaya di bawahnya; bar terisi titik-titik terang sampai batas takaran, dan rentang ideal ditandai garis putus-putus. Satu warna per kategori, misalnya biru #4cc9f0 untuk waktu dan merah muda #ef476f untuk biaya, jangan dicampur dalam satu bar. Penggaris angka kecil di bawah bar membantu membaca nilai, angka besar krem #fff3e0 berubah mengikuti isian. Kedalaman dari pendaran bar dan panel yang sedikit terangkat. Tipografi mono untuk angka dan sans-serif kecil untuk label kategori. Gerak bertahap: bar mengisi, angka bergulir, pil berikutnya menyala. Hindari latar terang ramai, ikon kartun, dan banyak warna dalam satu takaran. Manusia selalu tanpa wajah bila muncul sebagai ikon kecil.
Palet: #1d130b, #ffb347, #fff3e0, #4cc9f0, #ef476f. Tempo: santai. Caption: panduan, 3 kata sekali tampil.
```

## Sinar Kutipan (`sinar`)

```text
KARTU GAYA Sinar Kutipan. Gambarlah seperti kartu kutipan malam yang hangat: latar arang slate #2b2f36 atau krem #f3e7d3 bergantian antar scene, satu bingkai lengkung tipis emas #d9a441 mengelilingi area tengah. Benda utama digambar flat sederhana dengan garis bersih dan isian rata, lalu diberi sorotan cahaya lembut dari belakang agar terasa bercahaya. Kata kunci narasi tampil besar memakai serif miring berwarna emas, kata pendukung kecil berwarna krem, dan kutipan muncul huruf demi huruf seolah diketik dengan kursor karang #e2725b yang berkedip. Tambahkan sinar matahari berputar sangat pelan di sudut, kartu centang kecil, dan bar progres tipis di bawah sebagai penanda urutan. Kedalaman cukup dari bayangan lembut dan lapisan cahaya, tanpa perspektif rumit. Gerak serba perlahan: memudar masuk, sinar berotasi, centang digambar sekali. Hindari warna neon, keramaian ornamen, dan foto realistis. Setiap orang selalu tanpa wajah, cukup siluet atau sosok polos tanpa mata hidung dan mulut.
Palet: #2b2f36, #f3e7d3, #d9a441, #e2725b, #fffaf0. Tempo: santai. Caption: serif-italic, 3 kata sekali tampil.
```

## Kamar Petang (`petang`)

```text
KARTU GAYA Kamar Petang. Bangun satu ruangan petang yang sama di semua scene: dinding tembaga hangat #b87347, lantai terakota #c96f4a dengan garis perspektif menuju titik hilang, dan jendela atau celah langit ungu #6b4a8f di belakang. Di tengah ruangan letakkan satu benda penjelas gagasan, misalnya mesin antrean, ponsel navy #1d2440 bergaris cahaya emas, atau tiket oranye ungu, digambar flat dengan outline gelap tipis dan bayangan lantai yang jelas. Plakat hitam bertepi emas #d9a441 memuat judul singkat dengan huruf kapital rapi. Matahari kecil bergerak mengikuti busur titik titik di langit sebagai penanda waktu dan sebab akibat. Kedalaman terasa dari lantai miring, benda depan lebih besar, dan cahaya senja miring dari satu arah. Geraknya tenang: tiket keluar perlahan, angka berubah, matahari bergeser. Hindari latar berganti ganti, warna pastel cerah, dan detail realistis. Tokoh manusia selalu tanpa wajah, hanya postur dan pakaian yang bercerita.
Palet: #b87347, #c96f4a, #1d2440, #d9a441, #6b4a8f. Tempo: santai. Caption: pill-dark, 2 kata sekali tampil.
```

## Diari Krem (`diari`)

```text
KARTU GAYA Diari Krem. Gambarlah di atas kertas petak krem #faf3e3 seperti halaman diari anak sekolah, dengan bercak warna pastel #f2c9d8 dan #a8c8b8 yang menyebar lembut di sudut. Tokoh berbentuk pil sederhana beroutline tipis cokelat #5a4a3a, pakaian polos satu warna, dan balon pikiran bergaris putus putus melayang di atas kepalanya. Catatan kecil bergaris ditempel miring dengan selotip transparan, kadang diganti layar ponsel berisi aplikasi Catatan. Kata kunci distabilo merah muda #e88ca0 seolah digores spidol, judul ditulis tangan santai, label kecil memakai huruf cetak mungil. Teksturnya kertas berserat halus, bayangan sangat tipis, kedalaman datar seperti kolase buku catatan. Gerak ringan dan akrab: catatan menempel dengan pantulan kecil, balon pikiran membesar, stabilo menyapu kata. Hindari kesan gelap, neon, dan gambar teknis. Semua orang wajib tanpa wajah, emosi ditunjukkan lewat pose, balon pikiran, dan simbol kecil.
Palet: #faf3e3, #f2c9d8, #a8c8b8, #5a4a3a, #e88ca0. Tempo: santai. Caption: handwritten, 3 kata sekali tampil.
```

## Relief Kertas (`relief`)

```text
KARTU GAYA Relief Kertas. Bayangkan dinding tosca kusam #5f7f7a matte, lalu setiap benda dipahat dari beberapa lembar kertas krem #f3ead8 yang ditumpuk berlapis sehingga tepinya terlihat bertingkat. Hati, bulan, matahari, jam, atau awan dibuat dari siluet kertas polos dengan bayangan lembut jatuh ke kanan bawah, memberi rasa relief timbul tanpa gradasi mengilap. Tokoh memakai kurta navy #22304f berbentuk sederhana, berdiri tenang di samping benda utama. Judul putih kapital tebal di bagian atas, satu kata kunci berwarna emas #d9a441 dan sedikit lebih timbul dari kata lain. Cahaya datang miring dari kiri atas secara konsisten, kedalaman murni dari tumpukan lapisan dan bayangan. Geraknya sangat pelan: lapisan kertas menyusun diri satu per satu, benda berdenyut halus, cahaya bergeser tipis. Hindari outline hitam keras, warna jenuh, dan tekstur foto. Manusia selalu tanpa wajah, kepala polos tanpa mata hidung mulut, ketenangan dibaca dari postur.
Palet: #5f7f7a, #f3ead8, #d9a441, #22304f, #ffffff. Tempo: santai. Caption: caps-clean, 2 kata sekali tampil.
```

## Papan Simulasi (`simulasi`)

```text
KARTU GAYA Papan Simulasi. Susun papan navy gelap #16213d berkisi isometrik halus sebagai lantai simulasi, lalu sorot satu ubin bercahaya tempat gagasan utama berdiri. Di atas ubin itu tumpuk balok balok sederhana berwarna biru muda #3ec6e0, kuning #ffd166, dan putih #f5f7fa yang bisa bertambah, berkurang, atau berpindah untuk menunjukkan perbandingan dua pilihan. Tag oranye #f07f2e bertuliskan EPISODE dan nomor menempel di sudut atas, judul rata kiri memakai sans tebal putih, angka besar memakai huruf mono yang bergulir naik turun. Buku besar mini atau bar porsi muncul sebagai kartu data melayang dengan bayangan tegas. Kedalaman isometrik konsisten, cahaya dari atas, tepi balok bersih tanpa coretan. Gerak cepat dan mekanis: balok jatuh menumpuk, angka berputar, ubin berpindah sorotan. Hindari ornamen organik, tekstur kertas, dan warna kusam. Bila ada orang, gambar sosok kecil tanpa wajah, cukup bentuk tubuh dan pakaian polos.
Palet: #16213d, #f07f2e, #3ec6e0, #f5f7fa, #ffd166. Tempo: energik. Caption: mono-tag, 2 kata sekali tampil.
```

## Kertas Sobek (`sobekan`)

```text
KARTU GAYA Kertas Sobek. Mulai dari kertas krem berserat #f6ecd9, lalu tempel lapisan kertas robek berwarna navy #22304f, pasir #d9c29a, dan oranye #e07a3f di tepi atas atau bawah dengan pinggiran tidak rata seperti sobekan tangan. Ikon utama berupa potongan kertas datar, misalnya jalan berkelok, kalender, hati, atau matahari, digambar siluet polos dengan bayangan kertas lembut di belakangnya. Label kecil memakai huruf mesin ketik cokelat #8a6d4f di atas sobekan label putih, judul santai tidak terlalu besar. Tekstur serat kertas terlihat tipis, cahaya rata seperti meja dekat jendela, kedalaman dari tumpukan lapisan robek saja. Geraknya hangat dan manual: lapisan sobek bergeser masuk, ikon menempel dengan sedikit goyangan, label diketik huruf demi huruf. Hindari garis digital sempurna, gradasi mengilap, dan warna neon. Tokoh manusia selalu tanpa wajah, cukup siluet kertas atau sosok polos yang melakukan aksinya.
Palet: #f6ecd9, #22304f, #d9c29a, #e07a3f, #8a6d4f. Tempo: santai. Caption: typewriter, 3 kata sekali tampil.
```

## Maket (`maket`)

```text
KARTU GAYA Maket. Buat model miniatur tanah liat isometrik di atas plaza bundar berwarna krem #e8dcc8, seperti maket pameran yang dilihat dari sudut atas. Bangunan, pohon, jalan, dan benda sejarah dibentuk dari balok dan silinder sederhana berwarna terakota #b5563c, hijau lembut #7fae7a, dan putih tulang #f5f0e6, dengan tepi membulat dan permukaan matte. Pil bab berisi progres melayang di atas, pelat tahun miring menancap di tanah, chip label kecil navy #2e4a7a atau merah menunjuk bagian yang sedang dibahas. Orang orang kecil berdiri sebagai penanda skala, pakaian satu warna. Cahaya siang lembut dari satu arah, bayangan pendek dan rapi, kedalaman isometrik yang konsisten di semua scene. Geraknya seperti kamera mengelilingi maket perlahan, bagian baru muncul terangkat, label menempel. Hindari detail realistis, tekstur foto, dan warna mencolok. Semua orang kecil wajib tanpa wajah, kepala bulat polos tanpa mata hidung dan mulut.
Palet: #e8dcc8, #b5563c, #2e4a7a, #7fae7a, #f5f0e6. Tempo: santai. Caption: chip-label, 2 kata sekali tampil.
```

## Andai Saja (`andai`)

```text
KARTU GAYA Andai Saja. Letakkan adegan di panggung hitam pekat #0d0d10 dengan lantai berpantulan samar di bagian bawah. Benda benda digambar tampak samping memakai garis neon tipis putih #e8e8ec yang menyala halus, bentuknya sederhana dan mudah dikenali, berdiri berjajar seperti diagram perbandingan. Tepat satu benda pembanding diberi warna amber #f0a832 menyala lebih terang agar mata langsung tertuju ke sana. Garis pandang putus putus menghubungkan dua pilihan, lampu sinyal kecil merah #e5484d dan hijau #3ec97a menandai buruk dan baik. Kutipan atau judul memakai huruf mono kapital berjarak lebar, kecil dan tenang. Kedalaman hanya dari pantulan lantai dan perbedaan terang garis, tanpa latar ramai. Gerak minim: garis menggambar dirinya, benda amber berdenyut, sinyal berganti warna. Hindari isian warna penuh, ornamen, dan keramaian teks. Bila manusia muncul, cukup siluet garis tanpa wajah, tanpa mata hidung mulut sama sekali.
Palet: #0d0d10, #e8e8ec, #f0a832, #e5484d, #3ec97a. Tempo: santai. Caption: mono-caps, 2 kata sekali tampil.
```

## Coretan Malam (`coretan`)

```text
KARTU GAYA Coretan Malam. Gambarlah seperti coretan kapur anak di kertas navy #1e2a4a bertabur bintang kecil putih. Semua garis putih kapur #f5f0e6 agak bergetar dan tidak sempurna, arsiran kasar mengisi bulan dan hati berwarna emas #e8b84b. Tokoh berupa gambar garis sederhana berkepala lingkaran, badan dan anggota tubuh berupa garis, melakukan aksi sehari hari di tanah bergaris datar. Masalah atau konflik ditandai coretan merah #e5484d yang kusut di dekat tokoh, lalu perlahan terurai saat solusi datang. Judul ditulis tangan memakai huruf kapur besar, label kecil biru muda #8fb8d8. Teksturnya berdebu kapur, cahaya berasal dari bulan dan bintang, kedalaman datar seperti gambar di buku tulis. Geraknya polos dan jujur: garis digambar ulang sedikit bergoyang, bintang berkelip, tokoh berjalan langkah kecil. Hindari kerapian vektor, gradasi halus, dan warna pastel. Tokoh garis selalu tanpa wajah, tanpa mata hidung dan mulut.
Palet: #1e2a4a, #f5f0e6, #e8b84b, #e5484d, #8fb8d8. Tempo: santai. Caption: chalk-hand, 3 kata sekali tampil.
```

## Siluet Kertas (`robekan`)

```text
KARTU GAYA Siluet Kertas. Dominasi layar dengan lembar kertas robek toska #3f8f86 bertepi putih berserat, menempel miring di atas latar krem #f6f1e6. Di atas lembar itu, tokoh siluet navy pekat #22304f berbuat sesuatu yang jelas terbaca: duduk, berjalan, mengangkat tangan, atau memegang benda, tanpa detail pakaian berlebihan. Benda pendukung cukup satu dua, berwarna emas #e8b84b atau terakota #c96f4a agar kontras dengan toska. Tulisan tangan besar gaya Caveat berwarna navy atau putih menjadi judul, diletakkan di ruang kosong lembar kertas, tidak menutupi tokoh. Bayangan kertas tipis di bawah lembar robek memberi kedalaman kolase sederhana, cahaya rata. Geraknya seperti kertas ditempel dan digeser tangan: lembar masuk miring, siluet bergerak halus, tulisan muncul goresan demi goresan. Hindari latar penuh detail, warna neon, dan gambar realistis. Siluet manusia selalu tanpa wajah, bentuk kepala polos tanpa mata hidung dan mulut.
Palet: #22304f, #3f8f86, #f6f1e6, #e8b84b, #c96f4a. Tempo: santai. Caption: handwritten-big, 3 kata sekali tampil.
```

## Rumah Pelita (`pelita`)

```text
KARTU GAYA Rumah Pelita. Lukis desa malam yang sunyi berwarna indigo gelap #1a2340, dengan satu rumah kecil di tengah yang pintu dan jendelanya menyala hangat emas #f0b84b. Tanah, pagar, dan pohon digambar siluet sederhana berwarna hijau tua #5a7a5f dan cokelat #8a5a3c, langit bertabur bintang tipis. Tokoh berdiri dekat rumah dengan tepi tubuh bercahaya emas tipis seolah diterangi pelita, dan satu benda emas mewakili gagasan utama, misalnya timbangan, deret bulan, atau ponsel. Judul memakai serif elegan berwarna krem #f6ecd9 di ruang langit yang kosong. Cahaya hanya berasal dari rumah dan benda emas itu, sisanya redup, kedalaman dari lapisan bukit dan rumah yang makin gelap ke belakang. Gerak sangat tenang: cahaya pintu berdenyut, bintang berkelip, tokoh melangkah pelan. Hindari keramaian kota, warna cerah siang, dan detail ramai. Manusia selalu tanpa wajah, cukup siluet bertepi cahaya tanpa mata hidung mulut.
Palet: #1a2340, #f0b84b, #f6ecd9, #5a7a5f, #8a5a3c. Tempo: santai. Caption: serif-elegant, 3 kata sekali tampil.
```

## Kios Malam (`kios`)

```text
KARTU GAYA Kios Malam. Fokuskan satu kios kecil di tepi jalan malam navy #1c2438, rana setengah naik, rak berisi barang sederhana, dan lampu amber #f0a832 menyinari bagian dalam serta trotoar di depannya. Penjaga berdiri di balik etalase sebagai sosok sederhana, sesekali bergerak melayani. Dua pil penghitung melayang di atas kios: satu bertuliskan HARI dengan angka yang naik, satu lagi hitungan topik yang dibahas. Antrean sosok stik abu #7a8a9a bertambah satu per satu di depan kios untuk menunjukkan proses dan konsistensi, aksen terakota #b5563c pada atap atau papan nama. Jalanan gelap dan sepi, kedalaman dari tiang lampu dan bangunan samar di belakang. Geraknya ritmis dan sabar: rana naik, pelanggan datang, angka penghitung berganti. Hindari keramaian pasar, warna siang, dan detail realistis. Semua sosok, penjaga maupun antrean, selalu tanpa wajah, kepala polos tanpa mata hidung dan mulut.
Palet: #1c2438, #f0a832, #e8dcc8, #7a8a9a, #b5563c. Tempo: santai. Caption: counter-pill, 2 kata sekali tampil.
```

## Maket Situs (`situs`)

```text
KARTU GAYA Maket Situs. Bangun bangunan bersejarah sebagai model batu isometrik di tengah padang hijau #7fae7a, langit berkabut biru pucat #b9c8d8 di belakangnya. Struktur seperti piramida bertingkat, candi, atau benteng disusun dari balok batu krem #d8cfc0 dan cokelat pasir #8a7a5f, sebagian terpotong berlapis agar bagian dalamnya terlihat, lengkap dengan tanjakan dan denah biru kecil di sampingnya. Pelat label putih #ffffff menancap miring menunjuk bagian yang sedang dijelaskan, judul ringkas di atas. Pohon dan jalan setapak mini memberi skala, bayangan lembut jatuh konsisten, permukaan matte seperti model museum. Kedalaman isometrik stabil, kamera seolah mengelilingi maket perlahan dan mendekat ke bagian penting. Geraknya edukatif: lapisan bangunan terangkat terpisah, label menempel, denah menyala. Hindari kesan foto udara realistis, warna jenuh, dan ornamen modern. Orang penanda skala bila ada selalu kecil dan tanpa wajah, tanpa mata hidung mulut.
Palet: #d8cfc0, #7fae7a, #b9c8d8, #8a7a5f, #ffffff. Tempo: santai. Caption: plate-label, 2 kata sekali tampil.
```

## Garis Satu (`oneline`)

```text
KARTU GAYA Garis Satu. Gambar seluruh adegan dengan satu garis hitam #161616 yang mengalir tanpa putus di atas kertas krem #faf6ec, seperti sketsa pena yang tidak pernah diangkat. Garis itu membentuk benda, tokoh, dan latar secara bergantian: melengkung jadi bukit, naik jadi rumah, berputar jadi matahari, lalu turun menjadi jalan. Ketebalan garis konsisten sedang, tanpa isian warna, tanpa arsiran, ruang kosong dibiarkan luas dan bernapas. Tepat satu aksen oranye #f07f2e dipakai untuk benda atau kata terpenting, misalnya titik matahari, hati, atau garis bawah judul, dan abu #8a8a8a hanya untuk label kecil. Judul memakai sans minimalis hitam, kecil dan berjarak lebar. Kedalaman datar sepenuhnya, cahaya tidak digambar. Geraknya mengikuti ujung garis yang menggambar dirinya dari awal sampai akhir scene, aksen oranye muncul terakhir. Hindari warna lain, bayangan, dan detail ramai. Tokoh garis selalu tanpa wajah, kepala berupa lingkaran polos tanpa mata hidung dan mulut.
Palet: #161616, #f6f1e6, #f07f2e, #8a8a8a. Tempo: santai. Caption: minimal-sans, 2 kata sekali tampil.
```

## Paper Collage Khas (`papercollage-hazz`)

```text
KARTU GAYA Paper Collage Khas. Teknik: kolase kertas robek dan gunting tempel, setiap benda adalah potongan kertas berwarna dengan tepi tidak rata seperti dirobek tangan, ditempel berlapis di atas latar kertas krem berserat. Tepi: garis putih tipis tidak beraturan mengelilingi tiap potongan, bayangan lembut jatuh ke kanan bawah seolah kertas sedikit terangkat. Bentuk: sederhana dan terbaca dari siluetnya, detail digambar sebagai potongan kertas yang lebih kecil, bukan garis tinta. Palet: krem #f3e9d2, terakota #e2725b, tosca gelap #2e6f73, kuning kunyit #f2c14e, cokelat tinta #3b2f2f. Tekstur: serat kertas halus, selotip washi tembus pandang sesekali di sudut elemen penting. Kedalaman: tumpukan lapisan kertas, elemen depan lebih besar dan bayangannya lebih tegas. Tipografi: huruf sans tebal di atas label kertas sobek, kata kunci diberi stabilo kuning. Gerak: elemen meluncur masuk seperti digeser tangan, berhenti dengan goyangan kertas sangat kecil, tanpa zoom kamera. Hindari: gradasi mengilap, neon, garis vektor rapi, foto realistis. Semua tokoh tanpa wajah, perasaan lewat pose dan benda pendukung.
Palet: #f3e9d2, #e2725b, #2e6f73, #f2c14e, #3b2f2f, #fdfaf2. Tempo: santai. Caption: label kertas sobek, kata kunci distabilo, 2 kata sekali tampil.
```

## 3D Motion Bongkar Isi (`motion3d-hazz`)

```text
KARTU GAYA 3D Motion Bongkar Isi. Teknik: objek 3D low-poly bersih di atas meja kerja terang, benda utama tampil utuh dulu dalam posisi aslinya, lalu kamera mendorong masuk dan benda terurai jadi komponen-komponennya yang melayang terpisah dengan garis penunjuk dan label. Tepi: garis tepi tipis gelap pada tiap bidang, sudut sedikit membulat, permukaan matte dengan satu sisi lebih terang mengikuti arah cahaya dari kiri atas. Bentuk: proporsi nyata dan langsung dikenali, bagian dalam digambar sebagai blok 3D sederhana berwarna kontras. Palet: oranye aksen #ff7a1a, navy #1c2433, putih kebiruan #f4f6fb, biru #4dabf7, kuning #ffd43b, abu #868e96. Kedalaman: bayangan kontak lembut di bawah objek, komponen yang dibahas maju dan membesar, sisanya meredup. Tipografi: sans tebal, label kecil di pil putih dengan garis penunjuk ke komponen. Gerak: push-in, explode, isolasi satu komponen, rakit ulang, lalu cutaway, semua halus dengan easing dan jeda mengikuti kata narasi. Hindari: coretan tangan, tekstur kertas, neon berlebihan, benda melayang tanpa konteks di awal. Tokoh bila muncul selalu tanpa wajah.
Palet: #ff7a1a, #1c2433, #f4f6fb, #4dabf7, #ffd43b, #868e96. Tempo: energik. Caption: karaoke kata per kata, aksen oranye, 3 kata sekali tampil.
```
