import { wt, Ct, St } from './genres.js';
import { ht, vt } from './languages.js';
import { y, h, O, t, F, v, r, ae, e, te, f, n, A } from './styles.js';
import { Ft, Vt, zt, Xt, rn, tn, Lt, an, jt, Wt } from './examples.js';

function _i(e, t) {
  return e.replace(RegExp(`([${t}])\\s+`, `g`), `$1\0`).split(`\0`);
}
var vi = (e) => e.split(/\s+/).filter(Boolean);
function yi(e, t) {
  if (vi(e).length <= t) return [e];
  let n = [],
    r = ``;
  for (let i of _i(e, `,;:`)) {
    let e = r ? `${r} ${i}` : i;
    r && vi(e).length > t && vi(r).length > 3 ? (n.push(r), (r = i)) : (r = e);
  }
  return (
    r && n.push(r),
    n.flatMap((e) => {
      let n = vi(e);
      if (n.length <= t + 10) return [e];
      let r = Math.ceil(n.length / t),
        i = Math.ceil(n.length / r);
      return Array.from({ length: r }, (e, t) => n.slice(t * i, (t + 1) * i).join(` `));
    })
  );
}
function bi(e, t, n, r) {
  let i = [...e];
  for (; i.length > Math.max(1, t);) {
    let e = 0;
    for (let t = 1; t < i.length - 1; t++) n(i[t]) + n(i[t + 1]) < n(i[e]) + n(i[e + 1]) && (e = t);
    i.splice(e, 2, r(i[e], i[e + 1]));
  }
  return i;
}
var Si =
  /(?:^|\s)(?:QS|HR|SAW|SWT|RA|Dr|dr|Prof|Ir|Hj?|KH|Ust|Ustadz|Ustaz|Sdr|Bpk|Tn|Ny|Jl|No|Rp|Mr|Mrs|dll|dsb|dst|dkk|vs|cth|mis|yth|[A-Z])\.$/;
var Ci = (e) => /[.!?…:;"”)'’»]$/.test(e.trim());
var wi = (e) => /\p{Script=Arabic}/u.test(e);
function Ti(e) {
  let t = [];
  for (let n of e.split(/\n+/)) {
    let e = n.trim();
    if (!e) continue;
    let r = t[t.length - 1];
    r !== void 0 && (/,$/.test(r) || (!Ci(r) && /^\p{Ll}/u.test(e)))
      ? (t[t.length - 1] = `${r} ${e}`)
      : t.push(e);
  }
  return t;
}
function Ei(e) {
  let t = [];
  for (let n of _i(e, `.!?…`)) {
    let e = t[t.length - 1];
    e !== void 0 && (Si.test(e) || /^\p{Ll}/u.test(n)) ? (t[t.length - 1] = `${e} ${n}`) : t.push(n);
  }
  return t;
}
function Di(e) {
  let t = [],
    n = ``;
  for (let r of e) {
    let e = t[t.length - 1];
    if (!n && e !== void 0 && wi(r) && /:$/.test(e.trim())) {
      t[t.length - 1] = `${e} ${r}`;
      continue;
    }
    let i = n ? `${n} ${r}` : r;
    ((n = ``), vi(i).length <= 3 ? (n = i) : t.push(i));
  }
  return (n && (t.length ? (t[t.length - 1] = `${t[t.length - 1]} ${n}`) : t.push(n)), t);
}
function Oi(e, t) {
  let n = Di(
    Ti(e)
      .flatMap(Ei)
      .map((e) => e.trim())
      .filter(Boolean),
  );
  if (!n.length) return [];
  for (let e = 14; ; e += 4) {
    let r = n.flatMap((t) => yi(t, e));
    if (!t || r.length <= t) return r;
    if (e > 60 || n.length >= t)
      return bi(
        n,
        t,
        (e) => vi(e).length,
        (e, t) => `${e} ${t}`,
      );
  }
}
var Ni = 1.5;
var Pi = { energik: 2.5, santai: 2 };
function Fi(e) {
  let t = Math.floor(e / 60),
    n = Math.round(e % 60);
  return t ? (n ? `${t} mnt ${n} dtk` : `${t} mnt`) : `${n} dtk`;
}
function zi(e, t) {
  let n = e.trim() ? e.trim().split(/\s+/).length : 0,
    r = e
      .split(/\n+/)
      .flatMap((e) => _i(e, `.!?…`))
      .filter((e) => e.trim()).length;
  return { words: n, sentences: r, seconds: Math.round(n / Pi[t] + r * 0.45) };
}
function Vi(e, t) {
  return Math.max(1, Math.min(e > 60 ? Math.max(t, 60) : t, Math.floor(e / Ni)));
}
var Hi = { 30: 6, 50: 12, 60: 15 };
function Ui(e, t, n) {
  if (Hi[e]) return Math.min(Hi[e], Vi(e, n));
  let r = (e <= 60 ? 3 : e <= 180 ? 4.5 : e <= 300 ? 7 : 10) * (t === `santai` ? 1.3 : 1);
  return Math.max(Math.min(4, Vi(e, n)), Math.min(Vi(e, n), Math.round(e / r)));
}
var ia = 6e4;
var aa = (e) => `https://claude.ai/new?${new URLSearchParams({ q: e })}`;
var oa = (e) => aa(e).length <= ia;
var ma = `// ===== DUNIA =====`;
var ha = `// ===== AKHIR DUNIA =====`;
var ga = (e) => !!y(e.art, e.look).continuous;
var _a = (e) => !1;
var va = (e) => ga(e) || _a(e);
function ya(e) {
  if (!e) return;
  let t = e.indexOf(ma),
    n = e.indexOf(ha);
  return t >= 0 && n > t ? e.slice(t + 20, n).trim() : void 0;
}
function ba(e) {
  let t = e.indexOf(ha);
  return t < 0 ? e : e.slice(t + 26).trim();
}
function Ca(e, t = () => !1) {
  for (let n = 0; n < e.length; n++) {
    if (t(n)) continue;
    let r = ya(e[n].code);
    if (r) return r;
  }
}
var wa = (e, t = () => !1) => e.some((e, n) => !t(n) && !!e.code?.trim() && !ya(e.code));
var Oa = (e) => e.split(/[,(]/)[0].trim().split(/\s+/).slice(0, 4).join(` `);
var ka = () => f.map(([e, t]) => `${e}${/otomatis/.test(t) ? `*` : ``} - ${Oa(t)}`).join(`, `);
function Aa(e, t) {
  let n = ht(e.lang);
  return n === `id`
    ? ``
    : t === `art`
      ? `\n\n## Bahasa tulisan\nTeks yang digambar di dalam animasi (label, papan, kata di layar) ditulis dalam ${vt[n]}.`
      : `\n\n## BAHASA VIDEO\nSemua teks yang tampil dan diucapkan (judul, hook, pesan, "text" dan "emphasis" tiap scene, ajakan penutup) WAJIB ditulis dalam ${vt[n]}. Aturan gaya bahasa dan contoh kalimat di prompt ini ditulis dalam bahasa Indonesia: terapkan rasanya (natural, sederhana, seperti ngobrol, enak didengar) dalam bahasa itu, jangan menerjemahkan contohnya mentah-mentah. Field yang hanya dibaca tim (mis. "visual", "visualStyle", "notes") boleh bahasa Indonesia.`;
}
var ja = { id: `Indonesia`, en: `Inggris (English)`, ms: `Melayu Malaysia` };
var Ma = (e) => ja[ht(e.lang)] ?? e.lang;
function Na(e, t) {
  let n = ht(e.lang);
  return n === `id`
    ? ``
    : `
## WAJIB: BAHASA ${n === `en` ? `INGGRIS (ENGLISH)` : n === `ms` ? `MELAYU MALAYSIA` : n}
${t} ditulis dalam ${vt[n]}, BUKAN bahasa Indonesia, walaupun prompt ini, ide, catatan, atau narasi kasar kreator berbahasa Indonesia: terjemahkan maknanya dengan natural (jangan kata per kata). Cek ulang setiap kalimat sebelum menjawab.
`;
}
var Pa = `Jangan gunakan artifact/canvas dan jangan menambahkan penjelasan di luar format yang diminta.`;
var Fa = {
  scribble3d: `ilustrasi scribble 3D: objek 3D low-poly berwarna cerah dengan garis tinta coretan tangan dan arsiran, teks besar tebal yang muncul kata per kata`,
  crayon: `ilustrasi gambar tangan ala krayon 2D, teks narasi muncul seperti mesin ketik`,
};
var Ia = {
  energik: `energik dan membakar semangat, ritme cepat, potongan scene pendek, banyak gerakan`,
  santai: `tenang dan reflektif, ritme pelan`,
};
var La =
  `game & naik level.dapur & memasak.sepak bola.lari maraton.gym & angkat beban.catur & strategi.perjalanan & peta.gunung & pendakian.laut & ombak.ruang angkasa & roket.cuaca & badai.berkebun & benih.bengkel & mesin.baterai & HP.sinyal & wifi.kode & bug.bangunan & fondasi.lalu lintas & lampu merah.kereta & stasiun.musik & ritme drum.film & sutradara.menggambar & sketsa.uang receh & celengan.pasar & tawar-menawar.sekolah & ujian.jam pasir & waktu.kunci & pintu.puzzle & kepingan.kompas & arah.kamera & fokus.ponsel & notifikasi.es batu & suhu.lilin & korek api.magnet & tarik-menarik.domino.tangga darurat.parasut.pesawat kertas.balon udara.mie instan vs masakan rumahan.ojek online & rute.warung kopi.tukang bangunan`.split(
    `.`,
  );
var Ra = [
  `pertanyaan menohok yang bikin penonton merasa tersindir`,
  `angka atau fakta yang mengejutkan`,
  `kontradiksi tegas ("Berhenti X. Mulai Y.")`,
  `tantangan langsung ke penonton`,
  `pengakuan jujur yang relatable`,
  `perintah singkat 1-3 kata`,
  `skenario "bayangkan kalau..."`,
  `mitos populer yang dipatahkan`,
  `kalimat yang dibalik di akhir (plot twist)`,
  `percakapan imajiner dengan diri sendiri`,
];
var za = [
  `tegas seperti pelatih`,
  `hangat seperti kakak`,
  `jenaka tapi ngena`,
  `serius tapi santai`,
  `blak-blakan tanpa basa-basi`,
  `tenang seperti ngobrol malam`,
];
var Ba = `Bahasa SEDERHANA, harus langsung dipahami sekali dengar oleh siapa saja (anak SMP sampai orang tua):
- Pakai kata sehari-hari yang biasa diucapkan di obrolan. JANGAN pakai kata tinggi/serapan/akademis: esensi, eksistensi, paradigma, manifestasi, resiliensi, validasi, ekspektasi, transformasi, signifikan, fundamental, kontemplasi, hakikat, entitas, persepsi, narasi, fase, momentum, versi terbaik, potensi, makna hidup. Ganti dengan kata biasa (mis. "ekspektasi" -> "harapan", "konsisten" -> "terus-terusan", "validasi" -> "pengakuan orang").
- JANGAN puitis, filosofis, atau berbunga-bunga ("jiwa yang lelah", "langkah kecil menuju cahaya", "dirimu yang sejati"). Katakan maksudnya langsung.
- Satu kalimat satu maksud, pendek, susunan biasa (subjek-kata kerja-objek). Hindari kalimat bertingkat dan kiasan di dalam kiasan.
- Metafora boleh, tapi bendanya sehari-hari dan artinya langsung dijelaskan dengan kata biasa; penonton tidak boleh harus mikir untuk paham.`;
var Va =
  `rasa malas di pagi hari.takut gagal.membandingkan diri dengan orang lain di medsos.quarter-life crisis.burnout kerja.kebiasaan menunda.kecanduan scroll HP.kesepian di kota besar.ditolak kerja/kampus.mulai dari nol lagi.konsisten saat tidak ada yang melihat.mengatur uang gaji pertama.menjaga kesehatan.belajar skill baru di usia 20-an.overthinking sebelum tidur.berani bilang tidak.move on dari kegagalan.kerja keras vs kerja cerdas.memaafkan diri sendiri.lingkungan pertemanan yang toxic.minder dengan kemampuan.impian yang diremehkan keluarga.fokus di tengah distraksi.bangkit setelah usaha bangkrut.sabar menunggu hasil.disiplin tidur dan bangun.keluar dari zona nyaman.berhenti mencari validasi.menghargai proses kecil`.split(
    `.`,
  );
function Ha(e, t) {
  let n = [...e];
  for (let e = n.length - 1; e > 0; e--) {
    let t = Math.floor(Math.random() * (e + 1));
    [n[e], n[t]] = [n[t], n[e]];
  }
  return n.slice(0, t);
}
var Ua = {
  motivasi: {
    writer: `motivasi`,
    subs: Va,
    hooks: Ra,
    tones: za,
    lens: !0,
    idea: `Setiap ide punya pesan yang jelas.`,
    thread: `- Jaga satu benang merah: metafora dari ide dipakai dari awal sampai akhir dan dijelaskan dengan jelas, bukan disebut sekilas lalu ditinggal.`,
    flow: (e) =>
      `- Alur: hook yang langsung kena -> situasi nyata yang relatable -> sudut pandang baru (lewat metafora) -> satu langkah konkret yang bisa dilakukan hari ini -> penutup yang membekas${e ? ` dan bikin orang pengen langsung gerak` : ``}.`,
  },
  cerita: {
    writer: `cerita / kisah pendek (storytelling)`,
    subs: [
      `anak penjual gorengan yang diremehkan teman sekelas`,
      `ayah yang diam-diam kerja dua shift`,
      `sahabat yang menghilang lalu kembali`,
      `kakek dan cucu di warung kopi`,
      `pegawai baru yang disalahkan atasan`,
      `ibu yang menyimpan sesuatu di lemari`,
      `pemuda yang kabur dari rumah`,
      `dua saudara yang lama tidak bicara`,
      `ojol dan penumpang yang ketinggalan barang`,
      `guru honorer di desa`,
      `pedagang kecil yang hampir bangkrut`,
      `surat lama yang ditemukan di buku`,
      `anak kos di akhir bulan`,
      `orang asing yang menolong di jalan`,
      `pertemuan kembali dengan teman SD`,
      `perantau yang pulang kampung setelah 10 tahun`,
    ],
    hooks: [
      `langsung di tengah momen paling genting`,
      `kalimat pertama yang bikin penasaran nasib tokohnya`,
      `pengakuan mengejutkan dari tokoh "aku"`,
      `akhir ceritanya dibocorkan duluan, lalu mundur ke awal`,
      `satu detail kecil yang terasa janggal`,
      `dialog singkat yang menegangkan`,
    ],
    tones: [
      `haru dan pelan`,
      `tegang bikin penasaran`,
      `hangat seperti dongeng sebelum tidur`,
      `jenaka dengan twist di akhir`,
      `sunyi dan merenung`,
    ],
    lens: !1,
    idea: `Setiap ide adalah SATU kisah pendek utuh: tokoh yang jelas (sebut perannya, mis. "seorang ayah ojol"; bukan tokoh atau kisah nyata orang terkenal), satu keinginan, satu konflik, titik balik atau twist, dan pesan yang terasa lewat kejadiannya. Fiksi realistis sehari-hari. "angle" berisi inti cerita + twist-nya dalam 1-2 kalimat.`,
    thread: `- Jaga satu tokoh dan satu konflik dari awal sampai akhir: penonton harus selalu tahu siapa tokohnya, dia mau apa, dan apa yang menghalanginya. Jangan loncat ke cerita lain.`,
    flow: () => `- Alur: hook (momen genting atau rasa penasaran) -> siapa tokohnya dan apa yang dia mau -> masalahnya makin berat -> titik balik atau twist -> akhir yang membekas. Pesannya terasa lewat kejadian, BUKAN ceramah atau nasihat panjang di akhir (maksimal satu kalimat renungan penutup).
- Narasi berupa penutur yang BERCERITA (orang pertama "aku" atau orang ketiga, pilih satu dan konsisten), bukan menasihati penonton. Pakai detail konkret (tempat, jam, benda, kalimat yang diucapkan tokoh) supaya ceritanya hidup. Ucapan tokoh boleh ditulis dalam tanda kutip.`,
  },
  fakta: {
    writer: `fakta unik & edukasi`,
    subs: [
      `tubuh manusia`,
      `luar angkasa`,
      `hewan dengan kemampuan aneh`,
      `sejarah Indonesia`,
      `psikologi sehari-hari`,
      `sains di dapur`,
      `teknologi yang dipakai tiap hari`,
      `uang dan ekonomi sederhana`,
      `asal-usul kata dan kebiasaan`,
      `geografi dunia`,
      `makanan dan minuman`,
      `laut dalam`,
      `cuaca dan alam`,
      `otak dan kebiasaan`,
      `benda sehari-hari yang ternyata punya alasan desain`,
    ],
    hooks: [
      `pertanyaan "kenapa..." tentang hal sehari-hari yang jarang dipikirkan`,
      `fakta mengejutkan langsung di kalimat pertama`,
      `mitos populer yang dipatahkan`,
      `"kamu pasti pernah... tapi gak tahu kenapa"`,
      `perbandingan ukuran atau skala yang bikin kaget`,
      `skenario "bayangkan kalau..."`,
    ],
    tones: [
      `antusias seperti teman yang baru tahu`,
      `santai dan jelas`,
      `misterius bikin penasaran`,
      `jenaka tapi tetap informatif`,
    ],
    lens: !1,
    idea: `Setiap ide membahas SATU fakta atau pertanyaan yang jelas dan BENAR. Pakai hanya fakta yang umum diterima dan bisa dicek; JANGAN mengarang angka, tanggal, nama penelitian, atau kutipan. Kalau ragu soal angka, pakai kata aman ("sekitar", "lebih dari") atau jangan sebut angka. "angle" berisi fakta/jawaban intinya dalam 1-2 kalimat.`,
    thread: `- Jaga satu pertanyaan utama dari awal sampai akhir: tiap scene menambah satu potongan penjelasan, jangan loncat ke fakta lain yang tidak nyambung. Jelaskan hal yang rumit dengan perbandingan benda sehari-hari.`,
    flow: () => `- Alur: hook (pertanyaan atau fakta mengejutkan) -> kenapa ini menarik buat penonton -> penjelasan bertahap yang gampang dibayangkan -> fakta penutup atau "jadi, lain kali..." -> ajakan ringan (simpan atau follow buat fakta lainnya).
- Jujur: hanya fakta yang benar dan umum diterima. JANGAN mengarang angka, tanggal, nama ilmuwan, atau penelitian. Lebih baik tanpa angka daripada angka yang salah.`,
  },
  tips: {
    writer: `tips praktis`,
    subs: [
      `mengatur gaji bulanan`,
      `tidur lebih nyenyak`,
      `fokus kerja atau kuliah`,
      `belajar lebih cepat`,
      `trik HP dan aplikasi`,
      `masak cepat anak kos`,
      `kamar lebih rapi`,
      `badan lebih bugar tanpa gym`,
      `lolos wawancara kerja`,
      `berani ngomong di depan umum`,
      `mulai jualan online`,
      `bikin CV yang dilirik`,
      `bangun pagi tanpa drama`,
      `ngobrol sama orang baru`,
      `hemat belanja bulanan`,
    ],
    hooks: [
      `kesalahan yang sering dilakukan orang`,
      `angka di depan ("3 cara...")`,
      `"berhenti lakukan X, coba Y"`,
      `hasilnya ditunjukkan dulu, baru caranya`,
      `pertanyaan tentang masalah yang dialami penonton`,
      `trik yang jarang orang tahu`,
    ],
    tones: [
      `to the point tanpa basa-basi`,
      `santai seperti kakak`,
      `jenaka tapi praktis`,
      `tegas seperti pelatih`,
    ],
    lens: !1,
    idea: `Setiap ide adalah tips yang bisa LANGSUNG dipraktikkan: satu masalah yang jelas + 2-4 langkah konkret. Jangan tips yang berisiko (kesehatan, obat, investasi spekulatif) atau janji "pasti berhasil". "angle" berisi masalahnya + ringkasan langkahnya dalam 1-2 kalimat.`,
    thread: `- Jaga satu masalah dan satu set langkah dari awal sampai akhir. Tiap langkah jelas apa yang dilakukan, kapan, dan pakai apa.`,
    flow: () =>
      `- Alur: hook (masalah atau hasil yang diinginkan) -> kenapa cara biasa sering gagal -> langkah-langkahnya berurutan (tiap langkah 1-2 scene, pakai "pertama", "kedua", "terakhir") -> hasil yang didapat -> ajakan (simpan biar gak lupa, atau coba hari ini).`,
  },
};
var Wa = {
  writer: `konten (motivasi, cerita, fakta, atau tips, sesuai bahannya)`,
  subs: [],
  hooks: Ra,
  tones: za,
  lens: !1,
  idea: `Setiap ide punya jenis sendiri (lihat "Bahan wajib" di bawah) dan ditulis mengikuti aturan jenisnya:\n${Ct.map(
    (e) => `  - ${e.label} ("${e.id}"): ${Ua[e.id].idea}`,
  ).join(`
`)}\n-`,
  thread: `- Tentukan dulu jenis videonya dari bahannya: motivasi, cerita/kisah, fakta & edukasi, atau tips praktis. Lalu ikuti benang merah dan alur jenis itu (lihat di bawah). JANGAN mengubah jenisnya: cerita tetap cerita (bukan ceramah), tips tetap tips (bukan kata-kata mutiara).`,
  flow: (e) =>
    Ct.map(
      (t) =>
        `- Kalau ${t.label.toLowerCase()}:\n${`${Ua[t.id].thread}\n${Ua[t.id].flow(e)}`.replace(/^/gm, `  `)}`,
    ).join(`
`),
};
var Ga = (e) => (e.promo ? Ua.motivasi : e.genre === `auto` ? Wa : Ua[St(e.genre)]);
function Ka(e) {
  if (e.art === `auto`)
    return `dipilih oleh art director (kamu) dari daftar gaya di bawah, sesuai tema idenya`;
  if (e.art === `auto-new`)
    return `dirancang baru oleh art director (kamu) khusus untuk video ini, sesuai tema idenya (bukan dari daftar gaya yang ada)`;
  let t = y(e.art, e.look);
  return t.direction ? `${t.label} (${t.hint ?? ``})` : Fa[e.look];
}
function qa(e) {
  let t = y(e.art, e.look),
    n = t.bg
      ? [`paper`, `dusk`, `night`]
          .map((e) => `${e}: ${t.bg[e].top} -> ${t.bg[e].bottom}, motif ${t.bg[e].pattern}`)
          .join(`; `)
      : ``,
    r = e.brand?.colors ?? [];
  return `Desain latar khusus untuk video ini (unik, jangan pakai warna generik): 3 versi yang dipakai sebagai tema scene.${r.length ? `\n- Turunkan warnanya dari palet brand ${r.join(`, `)} (versi muda, tua, atau netral yang selaras).` : ``}
- "paper" = versi terang (teks gelap harus terbaca), "dusk" = versi menengah/berwarna, "night" = versi gelap (teks terang harus terbaca).
- Warna "top" dan "bottom" (hex) membentuk gradasi; selaraskan dengan gaya${e.art === `auto` ? ` yang kamu pilih` : e.art === `auto-new` ? ` baru yang kamu rancang (latar ini jadi latar gaya itu)` : ` "${t.label}"`} dan suasana pesan video.${n ? `\n- Acuan gaya ini (variasikan, jangan sama persis): ${n}.` : ``}
- "pattern" salah satu: ${ae.map((e) => e.id).join(`, `)}.`;
}
function Ja() {
  return F().map((e) => `- "${e.id}": ${e.label}${e.hint ? ` - ${e.hint}` : ``}`).join(`
`);
}
function Ya(e, t = !0) {
  let n = y(e.art, e.look),
    r = e.brand?.colors ?? [];
  return [
    n.direction &&
      `Gaya animasi "${n.label}": ${h(n, e.storyMood)} (Apa pun gayanya, setiap orang/tokoh WAJIB faceless: tanpa mata, alis, hidung, mulut, atau ekspresi wajah.)`,
    e.custom?.trim() && `Catatan gaya dari kreator: ${e.custom.trim()}`,
    t
      ? e.cast === `mascot`
        ? Xa(e)
        : e.cast &&
          Za(e.character, e.narrator, !!(e.character?.kit || (!e.character && e.kitPeople)), e.hijab)
      : ``,
    r.length &&
      `Palet warna BRAND (wajib): utama ${r[0]}${r[1] ? `, kedua ${r[1]}` : ``}${r[2] ? `, aksen ${r[2]}` : ``}. Di kode tersedia sebagai \`s.c.brand1\`, \`s.c.brand2\`, \`s.c.brand3\` (warna palet \`s.c.orange/red/pink\`, \`s.c.teal/blue/navy/sky/green/purple\`, dan \`s.c.yellow\` juga otomatis menjadi turunan warna brand). Sekitar 80% warna objek harus dari palet brand (boleh versi lebih terang/gelapnya); sisanya hanya netral (putih, abu, hitam, cokelat). JANGAN menulis warna hex lain untuk objek. Palet ini mengalahkan warna yang disebut gaya.`,
  ].filter(Boolean).join(`
`);
}
function Xa(e) {
  return `TOKOH UTAMA video ini adalah MASKOT gaya ini: ${e.mascot ?? `tokoh di contoh kode gaya`} Maskot ini mewakili narator/"aku" dan tokoh utama di setiap scene yang butuh tokoh. Gambar maskot dengan FUNGSI GAMBAR TOKOH dari contoh kode gaya ini (salin fungsinya PERSIS: bentuk, ukuran, warna, tulisan, aksesori tidak boleh berubah), lalu atur posisi, ukuran, pose lengan/kaki, dan geraknya sesuai kalimat; JANGAN memakai \`s.person\` untuk maskot dan jangan menggantinya dengan tokoh lain. Orang lain di cerita (figuran) boleh \`s.person\` atau digambar dengan gaya yang sama, dan harus terlihat berbeda dari maskot. Tetap tanpa wajah.`;
}
function Za(e, n, r = !1, i) {
  let a = e?.gender ?? n,
    o = e ? [e.description?.trim(), e.hint].filter(Boolean).join(`; `) : ``,
    s = e?.look?.stick,
    c = s === `thin` ? `kurus, figur garis` : s === `side` ? `siluet datar dari samping` : `berbadan bulat`,
    l = !!e?.look && !!(e.look.hijab || e.look.peci || e.look.koko || e.look.niqab || e.look.khimar);
  return [
    `Tokoh TIDAK wajib ada di setiap scene. Tampilkan orang hanya kalau teks scene memang membicarakan orang (aku, kamu, dia, teman, keluarga, pembeli); scene tentang benda, angka, konsep, tempat, waktu, atau metafora cukup dengan bendanya saja. Biasanya sepertiga sampai separuh scene memakai orang.`,
    e
      ? `Tokoh UTAMA (narator / "aku" / tokoh yang paling sering dibicarakan): "${e.label}"${s ? ` (stick man ${c})` : `, seorang ${O[e.gender]}`}${o ? ` (${o})` : ``}. Saat dia muncul, panggil \`s.person\` TANPA opsi pakaian & rambut (shirt, pants, skin, hair, hairColor, hijab, niqab, khimar, peci, dress, jacket, koko, shoes, tie, apron): engine yang memakaikan karakternya. Hanya tokoh utama yang dipanggil begini, dan dia SATU orang yang sama di semua scene. Tokoh utama TIDAK diberi \`who\` (atau cukup \`who: "aku"\`), jangan namanya atau perannya.`
      : r
        ? 'Belum ada tokoh tetap: semua orang dirakit engine dari Character Builder (lihat aturan `who` di bawah).'
        : 'Belum ada tokoh tetap: rancang sendiri setiap orang sesuai peran dan konteks scene-nya, lewat opsi `s.person` (shirt, pants, hair, hairColor, skin, jacket, jacketOpen, dress, hijab, khimar, niqab, peci, koko, shoes, tie, apron, cap, glasses). Pakai pakaian narator yang sama di setiap scene tempat dia muncul. WAJIB beri setiap orang `who` (siapa dia di cerita: "aku", "ayah", "ibu", "kakak", "adik", "bos", "teman") dan `build` ("male"/"female"), dan pakai `who` yang PERSIS SAMA setiap kali orang itu muncul di scene mana pun: engine mengunci rupanya dari `who`, jadi dia tetap orang yang sama walau pakaiannya kamu tulis sedikit berbeda. Orang tua (ayah, ibu, paman) otomatis tampak dewasa, kakek/nenek beruban.',
    a &&
      `Jenis kelamin narator/"aku" WAJIB ${O[a]}, sesuai suara narator, walaupun deskripsi visual scene menyebut sebaliknya (kalau deskripsi menyebut "aku" sebagai ${O[a === `male` ? `female` : `male`]}, abaikan bagian itu).`,
    r &&
      `PENTING, supaya tiap orang SAMA di semua scene: engine merakit SEMUA orang selain tokoh utama dari Character Builder dan MENGUNCI rupanya (wajah, rambut, kulit, baju) dari \`who\`. Jadi setiap orang selain ${e ? `tokoh utama` : `narator`} WAJIB diberi \`who\` (lihat baris "Pemeran" tiap scene: pakai kata itu PERSIS, mis. \`who: "ayah"\`, \`who: "kakak"\`) dan \`build\` ("male"/"female", sama di setiap scene), dan JANGAN beri opsi rupa: hair, hairColor, skin, body, glasses, shirt, pants, jacket, shoes. Perempuan tampil dengan rambut biasa; beri \`hijab: true\` (atau \`khimar: true\` / \`niqab: true\`) HANYA untuk perempuan yang konteksnya religius (pengajian, masjid, ibadah, ustadzah, santri, keluarga muslimah yang memang digambarkan berhijab), selalu sama untuk orang yang sama di setiap scene. Tulis cukup \`s.person(x, y, { who: "ayah", build: "male", size, pose, facing })\`. Opsi rupa yang kamu tulis untuk orang ber-\`who\` diabaikan engine, dan orang TANPA \`who\` bisa berganti rupa antar scene. Hanya orang asing yang muncul sekali (penjual, kurir, orang lewat) boleh tanpa \`who\`; beri \`role\` kalau profesinya jelas.${e ? `` : ' Narator ("aku") juga diberi `who: "aku"` dan `build`.'}`,
    s
      ? `Engine otomatis menggambar SEMUA orang di video ini (figuran dan \`s.crowd\` juga) sebagai stick man ${c} supaya serasi. Figuran dibedakan lewat warna \`shirt\` lain (pakai \`s.c.*\`) dan aksesori (cap, glasses, tie, apron), bukan dengan menggambar manusia detail.`
      : r
        ? ``
        : `Figuran (teman, penagih, pembeli, bos, keluarga) adalah orang LAIN: rancang penampilan baru yang khas untuk perannya, JANGAN meniru tokoh utama${e ? ` (${Qa(e)})` : ` (jangan pakai pakaian & rambut narator)`}. Beri tiap figuran 1-2 ciri khas yang langsung terbaca, misalnya: penjual = kaos + celemek (\`apron\`); bos / orang kantoran = kemeja + dasi (\`tie\`) + jaket gelap; ibu = atasan + rok/gamis (\`dress\`); anak = \`age: "kid"\` + kaos cerah + \`cap\`; kakek/nenek = \`age: "old"\`; teman nongkrong = hoodie (\`jacket\`) + \`cap\`; mahasiswa = kemeja + \`glasses\`. Warnanya selaras dengan palet scene (\`s.c.*\`, satu warna dominan + satu aksen), tidak norak dan tidak sama dengan warna tokoh utama.`,
    e?.kit &&
      `Tokoh utama dibuat di Character Builder, jadi engine juga merakit SEMUA figuran (dan \`s.crowd\`) dengan gaya karakter yang sama: rambut, warna kulit, dan bajunya dipilihkan otomatis dari opsi yang kamu beri. Untuk figuran yang punya profesi/peran jelas, cukup beri \`role\` dan engine memakaikan seragamnya lengkap: ${t.join(`, `)} (mis. \`s.person(520, 900, { role: "dokter", build: "female" })\`). Orang asing tanpa \`who\` boleh diberi opsi biasa (shirt, pants, hijab, dress, tie, koko, peci, cap, glasses, age).`,
    `Pakaian religius (peci, baju koko, hijab, khimar, cadar) HANYA untuk orang yang konteksnya religius atau memang digambarkan begitu, dan TIDAK PERNAH untuk orang yang berperan negatif: yang bersalah, penipu, pencuri, pemalas, yang dimarahi atau diejek, pelaku kesalahan.${l ? ` Tokoh utama berpenampilan religius, jadi adegan orang yang berbuat salah / dikritik diperankan FIGURAN berpakaian biasa, bukan tokoh utama, kecuali teksnya jelas menyebut "aku"/narator sendiri yang melakukannya.` : ``}`,
    i === `on` &&
      `Semua perempuan${e ? ` selain tokoh utama` : ``} berhijab/berjilbab: beri \`hijab\`, KECUALI yang naskahnya jelas tidak berjilbab: beri mereka \`hijab: null\` di setiap scene (juga di \`s.crowd\`).`,
    i === `off` &&
      `Tidak ada perempuan${e ? ` selain tokoh utama` : ``} yang berhijab/berjilbab: jangan beri \`hijab\`, \`khimar\`, \`niqab\`.`,
    `Pakaian mengikuti peran & konteks, bukan kebiasaan. Contoh: orang yang berutang = kaos kusut & celana pendek; penagih = kemeja rapi atau jaket; pekerja kantoran = kemeja + dasi; anak muda = hoodie/kaos.`,
    `Pilih pose yang paling pas dengan emosi kalimatnya dan variasikan antar scene (jangan berdiri/melambai terus).`,
  ].filter(Boolean).join(`
`);
}
function Qa(e) {
  let t = e.look ?? {},
    n = [
      t.hijab && (t.niqab ? `cadar` : t.khimar ? `jilbab panjang` : `hijab`),
      t.peci && `peci`,
      t.koko && `baju koko`,
      !t.hijab && t.hair && `rambut ${t.hair}`,
      t.jacket && `jaket ${t.jacket}`,
      t.shirt && `baju ${t.shirt}`,
      t.dress && `rok/gamis`,
      t.cap && `topi`,
      t.glasses && `kacamata`,
    ].filter(Boolean);
  return n.length
    ? `tokoh utama memakai ${n.join(`, `)}; figuran jangan memakai ciri dan warna ini`
    : `figuran jangan berpakaian seperti tokoh utama`;
}
var $a = (e) => {
  let t = Ya(e, !1);
  return t ? `\n${t}` : ``;
};
function eo(e) {
  let t = y(e.art, e.look);
  return !t.bg && !e.bgSolid
    ? oo[e.look]
    : [`paper`, `dusk`, `night`].map((n) => `"${n}" = latar ${to(n, e) ?? t.bg?.[n].name ?? n}`).join(`, `);
}
function to(e, t) {
  let n = t.bgSolid?.[e];
  return n ? `warna solid ${n} (${r(e, t) ? `gelap` : `terang`})` : void 0;
}
function no(e) {
  let t = Ga(e),
    n = e.cast
      ? `benda nyata yang mudah dikenali atau sosok orang tanpa wajah (siluet berpakaian)`
      : t.lens
        ? `metafora benda nyata yang mudah dikenali`
        : `benda nyata yang mudah dikenali`;
  return `Kamu adalah penulis konten video pendek ${t.writer} berbahasa ${Ma(e)} (TikTok, Reels, Shorts, Threads) yang terkenal karena idenya selalu segar dan tidak pasaran.
Gaya video: ${Ka(e)}. Nuansa: ${Ia[e.pace]}. Durasi 30-45 detik.${$a(e)}${Aa(e, `text`)}

Saat diminta ide:
- ${t.idea} Harus bisa divisualkan dengan ${n}.
- "visualStyle" ditulis lengkap dengan formula: [gaya] + [pencahayaan/suasana] + [palet warna] + [komposisi/kamera] + [${t.lens ? `metafora utama` : `adegan atau objek utama`}]. Contoh: "isometrik pastel, cahaya pagi lembut, mint dan peach, sudut atas 45 derajat, rak buku yang tersusun".${
    e.art === `auto-new`
      ? `
- Kamu art director: setiap ide boleh punya gaya visual sendiri yang segar (gaya animasinya nanti kamu rancang baru saat menulis narasi). Tulis gayanya di "visualStyle" dengan konkret: bentuk, warna (hex boleh), cahaya, tekstur.`
      : e.art === `auto`
        ? `\n- Kamu art director: setiap ide boleh memakai gaya berbeda dari daftar ini, pilih yang paling cocok dengan temanya (teknologi -> gelap menyala, bisnis/produktivitas -> bersih, kehidupan sehari-hari -> hangat):\n${Ja()}`
        : ``
  }
- Hook harus ${e.pace === `energik` ? `menohok dan bikin berhenti scroll dalam 1 detik pertama` : `kuat dan relatable`}, bukan klise kosong.
${
  t.lens
    ? `- HINDARI metafora dan kalimat pasaran: tangga kesuksesan, tetesan air melubangi batu, kepompong jadi kupu-kupu, pohon dari biji kecil, gunung es, "proses tidak mengkhianati hasil", "1% setiap hari". Kalau memakai benda umum, beri sudut yang tak terduga.
- Setiap ide harus berbeda jelas satu sama lain: beda pesan, beda metafora, beda jenis hook.`
    : `- Setiap ide harus berbeda jelas satu sama lain: beda isi, beda sudut, beda jenis hook. Hindari yang pasaran dan sudah sering lewat di FYP.`
}
- ${ht(e.lang) === `id` ? `Bahasa Indonesia` : `Ditulis dalam ${vt[ht(e.lang)]},`} yang natural untuk anak muda, tidak alay. Judul, hook, dan pesan inti ditulis dengan kata-kata sederhana.
${Ba}`;
}
function ro(e, t) {
  let n = ht(t.lang);
  return `## Narasi kasar dari kreator (bahan utama)
"""
${e.trim()}
"""
Ini tulisan kreator sendiri. Pertahankan pesan inti, cerita, contoh/pengalaman pribadi, dan kalimat yang sudah kuat. Rapikan bahasanya, perjelas bagian yang belum nyambung, dan lengkapi bagian alur yang belum ada. JANGAN mengganti pesannya dengan pesan lain.${n === `id` ? `` : ` Videonya dalam ${vt[n]}: kalau narasi ini ditulis dalam bahasa lain, terjemahkan dengan natural ke bahasa video (pesan dan ceritanya tetap, kalimatnya ditulis ulang dalam bahasa video).`}`;
}
function io(e) {
  return `## Narasi kreator: PAKAI PERSIS, JANGAN DIUBAH
Kreator ingin narasinya dipakai kata per kata. Narasinya sudah dipotong jadi ${e.length} scene di bawah ini. Aturan ini MENANG atas semua aturan menulis narasi di atas (hook, gaya bahasa, panjang kalimat, ajakan penutup):
- Tepat ${e.length} scene, urutan sama. "text" tiap scene WAJIB disalin persis seperti di bawah: huruf, tanda baca, dan bahasanya. Jangan merapikan, menambah, membuang, menggabung, memotong, atau menerjemahkan.
- Tugasmu hanya: "title", lalu untuk tiap scene "visual", "theme", "duration" (sesuai panjang teksnya), "emphasis" (satu kata yang memang ada di teks scene itu), dan "camera".

${e.map((e, t) => `${t + 1}. ${e}`).join(`
`)}`;
}
function ao(e, t, n, r, i = [], a) {
  let o = Ga(r),
    s = o === Wa,
    c = Ha(
      Ct.map((e) => e.id),
      Ct.length,
    ),
    l = Array.from({ length: n }, (e, t) => (s ? c[t % c.length] : St(r.promo ? void 0 : r.genre))),
    u = Ha(La, n),
    d = new Map(Ct.map((e) => [e.id, { hooks: Ha(Ua[e.id].hooks, 99), subs: Ha(Ua[e.id].subs, 99) }])),
    f = l.map((t, n) => {
      let r = Ua[t],
        i = d.get(t),
        a = l.slice(0, n).filter((e) => e === t).length;
      return `${n + 1}. ${s ? `jenis "${t}" · ` : ``}${e.trim() ? `` : `${r.lens ? `sub-tema` : `tema`} "${i.subs[a % i.subs.length]}" · `}${r.lens ? `lensa metafora "${u[n]}" · ` : ``}hook berupa ${i.hooks[a % i.hooks.length]} · nada ${Ha(r.tones, 1)[0]}`;
    }).join(`
`);
  return `${no(r)}

## Tugas
Buat ${n} ide video pendek ${o.writer}.
${e.trim() ? `Topik / kata kunci: ${e.trim()}. Dekati topik ini dari sudut yang berbeda di setiap ide.` : `Topik bebas, ikuti ${o.lens ? `sub-tema` : `tema`} di bawah.`}
${t.trim() ? `Target penonton: ${t.trim()}` : ``}
${a ? `Durasi video: ${Fi(a)}. Tiap ide harus punya bahan yang pas untuk durasi itu: video panjang butuh beberapa poin, contoh, atau alur cerita; video pendek cukup satu gagasan yang tajam.` : ``}

Bahan wajib per ide (ide ke-n memakai baris ke-n; boleh ditafsirkan kreatif, tapi jangan diganti):
${f}
${
  i.length
    ? `\n## Sudah pernah dipakai - JANGAN diulang atau dimiripkan (judul, metafora, maupun hook)\n${i.map(
        (e) => `- ${e}`,
      ).join(`
`)}\n`
    : ``
}${Na(r, `"title", "hook", dan "angle"`)}
## Hook thumbnail ("hook")
Judul cover di setengah detik pertama video, di atas gambar adegan. Tugasnya satu: bikin orang BERHENTI scroll dalam sekali lirik. Tiga bagian yang dibaca berurutan jadi satu kalimat utuh: "atas" 2-4 kata pembuka, "besar" 1-3 kata yang jadi pukulannya, "bawah" 3-6 kata penutup yang membuka rasa penasaran.
Cara bikin yang nendang:
- Buka CELAH PENASARAN: sebut kejadian atau fakta yang janggal, tapi sembunyikan jawabannya ("...dan aku baru tahu kenapa", "...ternyata bukan karena malas").
- Spesifik dan konkret mengalahkan umum: angka, waktu, benda, orang dekat (ayah, ibu, kakak, sahabat, bos). "3 TAHUN", "TIAP SUBUH", "UANG 5 RIBU" lebih kuat daripada "lama" atau "sedikit".
- Ada taruhan perasaan atau kontras: rahasia, kebohongan baik, pengorbanan diam-diam, kebiasaan kecil yang mengubah hidup, kesalahan yang hampir semua orang lakukan.
- "besar" = kata PALING mengejutkan dari kalimatnya, bukan kata sambung.
- Untuk motivasi/tips/fakta polanya sama: kontradiksi atau angka yang bikin kaget ("BERHENTI NGEJAR / PRODUKTIF / malah bikin kerjaan beres", "CUMA / 2 MENIT / tiap pagi, hasilnya kerasa sebulan").
DILARANG: kata kosong ("Kisah Inspiratif", "Wajib Tonton", "Bikin Nangis", "Viral"), tanda seru berderet, emoji, membocorkan akhir cerita, janji palsu yang tidak ada di video, dan menyalin judul video orang lain. Bahasa ngobrol sehari-hari, total maksimal 12 kata.
"scene" = nomor scene (mulai 1) yang gambarnya paling menggambarkan suasana ceritanya untuk latar cover (lebih baik adegan dengan tokoh dan tempat kejadiannya, bukan penutup).

## Format jawaban
Jawab HANYA dengan satu blok kode \`\`\`json berisi:
{
  "ideas": [
    {
      "title": "judul singkat",
      "hook": "kalimat pembuka yang bikin berhenti scroll",
      "angle": "${o.lens ? `pesan inti 1-2 kalimat` : `isi inti 1-2 kalimat`}",${s ? `\n      "genre": "jenis dari Bahan wajib: ${Ct.map((e) => e.id).join(` / `)}",` : ``}
      "visualStyle": "gaya + pencahayaan + palet + komposisi + metafora utama"
    }
  ]
}
${Pa}`.replace(
    /\n{3,}/g,
    `

`,
  );
}
var oo = {
  scribble3d: `"paper" = latar kuning-oranye cerah bertitik (default, paling semangat), "dusk" = latar mint segar dengan grid, "night" = latar gelap ungu tinta (dramatis, untuk momen kontras/menohok)`,
  crayon: `"paper" = latar krem (default), "night" = biru malam bertekstur (sunyi/merenung), "dusk" = langit senja (kota/harapan)`,
};
function so(e) {
  return (e.media ?? []).map(
    (e) =>
      `- "${e.id}": ${e.kind === `project` ? `VIDEO HASIL aplikasi ini, diputar di dalam mockup HP - ` : ``}${e.label.trim() || `(tanpa keterangan)`}`,
  ).join(`
`);
}
function co(e) {
  return `- Struktur penahan penonton (berlaku di atas alur tadi, tanpa mengubah jenis videonya):
  - Hook: scene pertama, paling lama sekitar 10% durasi video dan maksimal 12 kata. Langsung sebut topiknya + apa yang dipertaruhkan buat penonton (apa yang didapat atau hilang), objek utamanya langsung bergerak.
  - Lock-in: scene tepat setelah hook menegaskan janji hook dan memberi alasan untuk bertahan sampai akhir: satu bukti atau situasi singkat${e ? `` : `, atau "ada N hal/cara/langkah..." kalau isinya berupa daftar`}. Kalau cerita: pertegas apa yang dipertaruhkan tokohnya. Video 4 scene atau kurang boleh menggabungkannya dengan hook.
  - Kalau ada beberapa poin, alasan, ${e ? `atau keunggulan` : `atau fakta`} yang urutannya bebas: taruh yang terkuat KEDUA di awal, dan yang TERKUAT jadi klimaks menjelang akhir. Langkah yang harus berurutan dan alur cerita tetap mengikuti urutan logisnya.
  - Rehook: di peralihan ke bagian berikutnya, pakai kalimat penghubung yang bikin penasaran lagi (mis. "tapi justru di sini masalahnya,", "dan yang terakhir ini paling sering dilupain:"). Cukup 1-3 kali per video, di peralihan yang penting saja, harus terdengar alami, bukan template.
  - Penutup: satu kalimat yang merangkum pesannya + ajakan yang menyatu dengan isi${e ? ` (kontak persis dari kreator)` : ``}, dengan "duration" scene terakhir minimal 2 detik supaya ajakannya sempat terbaca.`;
}
function lo(e) {
  let t = e.pace === `energik`,
    n = !!e.promo,
    r = Ga(e);
  return `${n ? `Kamu adalah copywriter dan penulis naskah video pendek PROMOSI (soft selling) berbahasa ${Ma(e)} untuk TikTok, Reels, dan Shorts. Videonya harus terasa seperti konten yang enak ditonton, bukan iklan kaku, tapi tetap bikin orang tertarik dan tahu harus menghubungi ke mana.` : `Kamu adalah penulis naskah video pendek ${r.writer} berbahasa ${Ma(e)}.`} Gaya visual: ${Ka(e)}. Nuansa: ${Ia[e.pace]}.${$a(e)}${Aa(e, `text`)}${e.art === `auto-new` ? `\n${ws()}` : e.art === `auto` ? `\nKamu juga art director: pilih SATU gaya animasi untuk seluruh video dari daftar ini, yang paling cocok dengan ide dan "Gaya visual" ide terpilih, lalu tulis id-nya di field "style":\n${Ja()}` : ``}
Kalau ada arahan gaya, pakai untuk CARA menggambar di setiap "visual" (teknik, warna, suasana) dan untuk memilih "theme". ISI "visual" (benda, tempat, aksi, metafora) harus datang dari kalimat scene itu sendiri: benda atau pemandangan yang disebut di arahan gaya hanya contoh rasa gayanya, jangan dimasukkan kalau kalimatnya tidak membutuhkan. Tiap "visual" harus spesifik untuk kalimatnya dan berbeda komposisinya dari scene lain.

${n ? `Ubah info produk di bawah menjadi naskah video promosi scene per scene.` : `Ubah ide yang dipilih menjadi narasi scene per scene.`}

## Cara menulis narasi (paling penting)
Tulis seperti orang yang NGOMONG LANGSUNG ke temannya, bukan seperti poster kata-kata mutiara. Bayangkan seluruh narasi dibaca sekali jalan tanpa melihat layar: harus terdengar seperti satu cerita utuh yang mengalir, jelas maksudnya, dan enak didengar.
- Tulis dulu narasinya sebagai satu monolog utuh di kepala, baru dipotong per scene di jeda napas yang wajar. Scene boleh berisi potongan kalimat yang dilanjutkan scene berikutnya.
- Panjang teks per scene: ${t ? `4-12 kata. Ritmenya cepat, tapi tetap kalimat yang lengkap dan jelas. Kata tunggal ("Sekarang.") hanya sesekali untuk penekanan, maksimal 1-2 kali per video.` : `6-16 kata, tenang dan bersambung.`}
- Bahasa lisan anak muda yang natural: boleh "kamu", "gak", "udah", "aja", "kok", "sih", "tuh", "kan", "ya", "jujur", "padahal". Pakai kata sambung (karena, tapi, padahal, terus, makanya, jadi) supaya antar-scene nyambung.
${Ba.replace(
  /^.*\n/,
  `- Bahasa SEDERHANA, langsung dipahami sekali dengar oleh siapa saja (anak SMP sampai orang tua). Tes: kalau ada kata yang jarang dipakai di obrolan warung kopi, ganti.
`,
)}
- Konkret, bukan abstrak. Ganti kata besar ("kesuksesan", "potensi", "versi terbaik dirimu", "zona nyaman") dengan situasi nyata yang bisa dibayangkan: jam berapa, lagi ngapain, pegang apa, ngerasa apa.
${n ? `- Jaga satu benang merah: satu keinginan atau masalah penonton yang dijawab produk ini, dari awal sampai akhir. Tonjolkan manfaat buat penonton, bukan sekadar daftar fitur.` : r.thread}
- JANGAN: deretan slogan pendek tanpa hubungan, kalimat perintah beruntun ("Bangkit! Lawan! Gas!"), kalimat ala terjemahan, kata baku kaku ("adalah", "merupakan", "oleh karena itu", "sesungguhnya", "dirimu"), atau quote klise.
${
  n
    ? `- Alur: hook yang menyentuh keinginan/masalah penonton -> situasi nyata yang relatable -> produk muncul sebagai jawabannya -> 2-4 keunggulan konkret (apa yang didapat) -> penawaran/harga kalau ada -> ajakan bertindak yang jelas. Scene terakhir WAJIB ajakan + kontak, ditulis persis seperti dari kreator.
- Jujur: hanya pakai fakta yang ditulis kreator. JANGAN mengarang harga, diskon, kuota, testimoni, angka, atau klaim ("terbaik", "termurah", "dijamin", "resmi") yang tidak disebut.`
    : r.flow(t)
}
${co(n)}

Contoh beda kaku vs natural (jangan dipakai mentah-mentah, hanya untuk rasa bahasa):
- Kaku: "Berhenti menunda." / "Waktu terus berjalan." / "Mulai sekarang." / "Raih mimpimu."
- Terlalu tinggi: "Esensi perjalanan ini bukan tentang destinasi, melainkan transformasi dirimu." -> Sederhana: "Yang penting bukan cepat sampai. Tapi kamu jadi lebih kuat di jalan."
- Natural: "Kamu bilang besok aja," / "padahal kemarin juga bilang gitu." / "Masalahnya bukan kamu malas," / "tapi langkah pertamanya kegedean." / "Jadi kecilin aja:" / "buka laptopnya dulu. Itu doang."
- Ayat/hadis/doa: di "text" tulis BACAAN LATIN-nya (mis. "Fa'dzanu biharbim minallahi wa rasulih"), JANGAN huruf Arab, karena "text" dibacakan suara dan jadi subtitle. Teks Arabnya (utuh, persis, berharakat) tulis di awal "visual" scene itu, mis. 'Kaligrafi: "فَأْذَنُوا بِحَرْبٍ مِنَ اللَّهِ وَرَسُولِهِ" ...'.
- "visual": deskripsi ilustrasi KONKRET + gerakannya, untuk kanvas ${No(e)}. ${e.look === `scribble3d` ? `Gerakan dinamis: jatuh lalu membal, terbang masuk dari samping, berputar, menumpuk, pecah jadi burst. Teks 3D besar boleh untuk angka/kata singkat.` : `Gerakan tenang dan jelas.`} Sebut benda NYATA yang dimaksud teks secara spesifik (motor, HP, celengan, laptop, kunci) lengkap dengan ciri khas bentuknya (mis. "motor skuter oranye: dua roda, jok cokelat, stang, lampu depan bulat"), karena objek akan dirakit dari banyak bentuk dasar dan harus langsung dikenali. JANGAN menggantinya dengan bentuk abstrak atau cuma sebagiannya (motor jangan jadi roda saja). Visual harus menggambarkan PERSIS kata kunci kalimatnya sebagai aksi yang terlihat, sampai penonton paham walau suara dimatikan: "satu langkah" = sepasang kaki yang melangkah satu kali, bukan sepatu diam; "menabung" = koin masuk celengan. ${e.cast ? `Kalau teks membicarakan orang (aku, kamu, dia, teman, ibu, keluarga, orang-orang, pembeli), tampilkan SOSOK ORANG tanpa wajah sebagai objek utama: sebut perannya, ${e.cast === `mascot` ? `untuk narator/"aku" cukup tulis "maskot" (maskot gaya ini sudah ditentukan dan selalu sama, jangan merinci penampilannya), untuk orang lain pakaian & rambut yang cocok dengan perannya dan BERBEDA dari maskot` : e.character ? `untuk narator/"aku" cukup tulis "tokoh utama" (karakter "${e.character.label}" sudah ditentukan, jangan merinci pakaiannya), untuk orang lain pakaian & rambut yang cocok dengan perannya dan BERBEDA dari tokoh utama` : `pakaian & rambut yang cocok dengan peran dan konteksnya (misalnya orang berutang berkaos kusut dan penagih berkemeja rapi); tokoh narator/"aku" pakai penampilan yang SAMA persis di setiap scene`}; ${e.narrator ? `narator/"aku" seorang ${O[e.narrator]} (sesuai suara narator)` : `JANGAN menyebut jenis kelamin narator/"aku" (tulis "tokoh aku"), karena suara narator belum dipilih`}; peci/koko/hijab/cadar hanya kalau konteksnya religius dan TIDAK PERNAH untuk orang yang berperan negatif (bersalah, penipu, pemalas, yang dimarahi); dan posenya yang paling pas dengan emosinya (mis. berpikir, bersorak, lesu, memegang kepala, menunjuk, berjalan menjauh, duduk melamun, menelepon, mengetik di laptop, berdoa), ditemani benda pendukung. Variasikan pose antar scene. Selingi dengan scene benda dan metafora visual yang segar supaya bervariasi, jangan setiap scene berisi orang. TANPA WAJAH sama sekali: jangan menggambar mata, hidung, mulut, alis, atau pipi merona pada manusia, hewan, maupun benda (matahari, HP, jam, makanan tidak diberi muka/ekspresi). Perasaan ditunjukkan lewat pose tubuh, gerakan, warna, dan simbol (tanda tanya, awan hujan, hati, garis gerak). Di "visual" jangan menulis wajah, mata, bibir, atau ekspresi wajah; tulis pose, gerak tubuh, dan cahayanya. ` : `Video ini dipilih TANPA KARAKTER: JANGAN menampilkan manusia dalam bentuk apa pun (sosok, siluet, stick man, kerumunan, tangan, kaki, bayangan orang). Kalau teks membicarakan orang atau tindakannya, wujudkan lewat BENDA dan METAFORA visual yang langsung terbaca, misalnya melangkah = jejak kaki yang muncul satu per satu atau sepatu yang bergerak maju; malas = alarm yang terus ditunda; kesepian = kursi kosong di bawah lampu; berusaha = tunas yang menembus tanah; membandingkan diri = dua gelas dengan isi berbeda. TANPA WAJAH: jangan menggambar mata, hidung, atau mulut pada benda apa pun. `}${e.story && v.includes(e.art ?? ``) ? `MODE CERITA: setiap "visual" adalah ADEGAN cerita seperti film pendek: tokoh yang sama berbuat sesuatu dan kejadiannya maju dari scene ke scene. Awali dengan tempat dan waktunya dalam kurung siku, mis. "[Rumah, malam]", lalu jenis shot (lebar / sedang / close-up benda) dan apa yang dilakukan tokoh. Gaya ini sudah punya dunianya sendiri: tempat cukup ditandai 1-2 benda khas di dunia itu (pintu, meja, lampu jalan), bukan latar baru. Tetap tanpa wajah. ` : e.story ? `MODE CERITA: setiap "visual" adalah ADEGAN di tempat kejadian yang utuh, seperti film pendek. Awali dengan lokasi dan waktunya dalam kurung siku, mis. "[Ruang depan rumah, pagi]", "[Gang sempit, sore]", "[Lapak pasar, siang]", "[Kamar kecil, malam]", lalu jenis shot (lebar / sedang / close-up tangan atau benda / mengintip dari balik dinding / tokoh kecil menjauh) dan apa yang dilakukan tokoh. Lokasi yang sama ditulis PERSIS sama setiap kali muncul. Cerita berpindah lokasi mengikuti kejadiannya (3-6 lokasi dalam satu video), latarnya ikut bercerita (jam dinding, kalender, rak sepatu, karung beras, jemuran). Tetap tanpa wajah. ` : `Satu objek utama + maksimal 2-3 objek pendukung.`}
- "theme": ${eo(e)}. Selingi agar tidak monoton.
- "duration": ${t ? `1.5 - 4.5 detik (kira-kira 1 detik + 0.28 detik per kata)` : `2.5 - 6 detik (kira-kira 2 detik + 0.25 detik per kata)`}.
- "emphasis": SATU kata terpenting dari "text" (tulis persis seperti di teks) untuk di-highlight. Kamera akan menghentak/zoom tepat saat kata ini muncul.
- "camera": gerakan kamera scene ini, pilih id yang paling cocok dengan isi dan emosinya:
${Ft.map((e) => `  - "${e.id}": ${e.hint}`).join(`
`)}
  Buat kameranya dinamis: scene berurutan JANGAN memakai gerakan yang sama, pakai banyak variasi sepanjang video. Pakai "shake" atau "crash" untuk momen benturan/kaget/gagal/ledakan, tapi jangan lebih dari sekitar 1 dari 4 scene supaya tetap terasa menghentak.${
    e.media?.length
      ? `
- "photo": id foto asli dari kreator yang tampil di scene ini sebagai kartu foto berbingkai yang melayang di tengah layar (animasi ilustrasi tetap ada di sekelilingnya). Foto yang tersedia:
${so(e)}
  Pasang foto di scene yang isinya paling cocok dengan keterangan foto (produk, tempat, hasil nyata). Pakai setiap foto minimal sekali kalau relevan; sekitar separuh scene berfoto, selingi dengan scene ilustrasi tanpa foto supaya tidak monoton. Scene tanpa foto: hapus field "photo". Tulis id persis. Untuk scene berfoto, "visual" menjelaskan animasi di SEKITAR foto (judul/label di atas atau bawah foto, panah yang menunjuk ke foto, objek kecil yang mengorbit, sparkle), bukan ilustrasi besar baru.`
      : ``
  }`;
}
var uo = `Metadata upload (YouTube, TikTok, Reels) supaya mudah ditemukan lewat pencarian, dalam bahasa video ini. Tentukan dulu 1 KATA KUNCI UTAMA (frasa 2-4 kata yang benar-benar diketik orang, mis. "cara berhenti overthinking", bukan istilah puitis) dan 2-3 kata kunci turunan.
- "title": maks 70 karakter, kata kunci utama di awal + alasan jujur untuk mengklik (manfaat, angka, penasaran). Tanpa kapital semua, tanpa hashtag, maks 1 emoji.
- "description": RAPI, bukan satu paragraf; bagian dipisah baris kosong ("\\n\\n" di string JSON), poin dengan "\\n": 1) pembuka 1-2 kalimat dengan kata kunci utama di kalimat pertama + apa yang didapat penonton; 2) judul bagian (mis. "Di video ini:") lalu 3-4 poin berawalan emoji yang cocok (✅ 💡 🎬), maks ~12 kata, memuat kata kunci turunan secara alami; 3) penutup + ajakan spesifik (promosi: kontak/link persis dari kreator). Maks ~700 karakter, jangan menyalin narasi, jangan menumpuk kata kunci, tanpa hashtag.
- "short": caption TikTok/Reels 1-2 kalimat (maks ~150 karakter), bikin penasaran, boleh 1 emoji, tanpa hashtag, beda dari judul.
- "tags": 10-15 kata kunci (utama, variasi/sinonim, long-tail, 2-3 topik umum), huruf kecil tanpa "#", total < 400 karakter.
- "hashtags": 4-6 yang BENAR-BENAR dipakai orang untuk topik ini, spesifik ke umum: 2-3 dari isi video (mis. "#berhentimenunda"), 1-2 niche/komunitas (mis. "#kontenkreator"), maks 1 umum yang nyambung. Huruf kecil tanpa spasi. DILARANG yang generik tak berhubungan (#viral, #fyp, #foryou, #trending, #explore), yang hampir sama, dan "#shorts"/"#satsetmotion" (ditambahkan otomatis).`;
function fo(e) {
  return `## Produk yang dipromosikan
- Nama: ${e.name.trim()}
- Detail & keunggulan: ${e.details.trim() || `(tidak ditulis)`}
- Harga / promo: ${e.offer.trim() || `(tidak disebut - JANGAN menyebut harga atau diskon)`}
- Ajakan & kontak: ${e.cta.trim() || `(tidak ditulis - tutup dengan ajakan umum seperti follow atau cek bio)`}`;
}
function po(e, t) {
  if (!e) return ``;
  let n = e.wordsPerScene,
    r =
      n <= 6
        ? `- Scene CEPAT (±${e.secondsPerScene} detik): tiap scene SATU frasa pendek yang padat (${Math.max(2, n - 2)}-${n + 1} kata), langsung ke inti, mudah dibaca sekilas. Jangan memadatkan banyak informasi ke satu scene; pecah idenya ke scene berikutnya, dan pastikan rangkaian frasanya tetap nyambung saat dibaca berurutan.
- "visual" tiap scene SATU gambar yang langsung terbaca: satu objek utama dengan satu gerakan tegas, bukan adegan bertahap.`
        : n >= 18
          ? `- Tiap scene berisi 1-3 kalimat utuh (sekitar ${n} kata), bukan potongan frasa pendek.
- Susun seperti video cerita/esai: hook kuat di scene pertama, lalu beberapa bagian yang mengalir (misalnya masalah -> kisah atau contoh nyata -> titik balik -> pelajaran -> ajakan penutup), dengan kalimat penghubung antar-bagian. Jangan mengulang kalimat atau ide yang sama.
- "visual" tiap scene tetap satu adegan yang jelas, tapi berkembang dalam beberapa tahap sepanjang scene (objek muncul, detail menyusul, ada perubahan/puncak), sesuai kalimat yang sedang diucapkan.`
          : `- Tiap scene sekitar ${n} kata (boleh ${Math.max(3, n - 3)}-${n + 3}).`;
  return `
## Panjang video (aturan ini MENANG atas aturan panjang teks per scene di atas)
Target durasi ${Fi(e.seconds)}: ±${e.words} kata narasi total dalam ${t} scene, rata-rata ±${e.secondsPerScene} detik per scene.
${r}
- Total kata harus mendekati target: terlalu sedikit membuat video jauh lebih pendek, terlalu banyak membuatnya kepanjangan.
- Isi "duration" tiap scene sekitar ${e.secondsPerScene} (sesuaikan dengan panjang teks scene itu).
- Aturan bahasa di atas tetap berlaku (natural, sederhana, enak didengar); hanya panjangnya yang berbeda.
`;
}
function mo(e, t, n) {
  let r = !t || t.seconds > e.seconds,
    i = e.scenes.map((e) => ({
      text: e.text,
      visual: e.visual,
      theme: e.theme,
      ...(e.emphasis ? { emphasis: e.emphasis } : {}),
      ...(e.camera ? { camera: e.camera } : {}),
      ...(n && e.photo ? { photo: e.photo } : {}),
    }));
  return `
## Naskah yang sudah ada (SESUAIKAN, jangan tulis dari nol)
Naskah "${e.title}" ini ditulis untuk ±${Fi(e.seconds)} dalam ${e.scenes.length} scene. Sekarang targetnya ${t ? Fi(t.seconds) : `berbeda`}. Kreator mungkin sudah mengedit kalimatnya.
- Pertahankan judul, hook di scene pertama, alur, pesan, gaya bahasa, dan kalimat yang sudah ada sebisa mungkin (boleh dipecah atau digabung antar-scene).
- ${r ? `Lebih panjang: tambahkan isi baru yang memperkaya (contoh nyata, detail, langkah, kisah singkat) di bagian tengah. Jangan mengulang kalimat atau ide yang sama, dan jangan memanjangkan dengan kata-kata pengisi.` : `Lebih pendek: padatkan. Gabungkan scene yang mirip, buang bagian yang paling lemah atau berulang; hook, inti pesan, dan penutupnya tetap ada.`}
- Jumlah scene dan kata ikuti aturan "Panjang video" di atas.
- "visual", "theme", "emphasis", "camera"${n ? `, "photo"` : ``}: pakai yang lama untuk scene yang tetap, buat baru untuk scene tambahan.
- "title", "seo", dan "background" boleh dipakai lagi (perbarui kalau isinya berubah).

\`\`\`json
${JSON.stringify(i, null, 1)}
\`\`\`
`;
}
function ho(e, t, n, r, i = ``, a, o, s, c) {
  return (
    wt(e?.genre) && (r = { ...r, genre: e.genre }),
    s?.length && ((t = s.length), (i = ``), (o = void 0)),
    `${lo({ ...r, promo: r.promo || !!a })}${s?.length ? `\n\n${io(s)}\n` : ``}
${a ? `\n${fo(a)}\n` : ``}
${
  e
    ? `## Ide terpilih
- Judul: ${e.title}
- Hook: ${e.hook}
- ${Ga(r).lens ? `Pesan` : `Isi`}: ${e.angle}
- Gaya visual: ${e.visualStyle}
`
    : ``
}${
      i.trim()
        ? `
${ro(i, r)}
${e ? `Buka dengan hook dari ide terpilih, lalu bawakan narasi kreator dengan aturan "Cara menulis narasi" di atas.` : `Tidak ada ide terpilih: narasi kreator inilah dasarnya. Kalau pembukanya belum menohok, tulis hook baru di scene pertama. ${Ga(r).lens ? `Kalau belum ada metafora, pilih satu benda sehari-hari yang cocok dan pakai dari awal sampai akhir. ` : ``}Bawakan dengan aturan "Cara menulis narasi" di atas.`}
`
        : ``
    }
## Tugas
${c ? `Sesuaikan naskah yang sudah ada (di bawah) menjadi ${t} scene.` : `Tulis narasi sebanyak ${t} scene.`}${po(o, t)}
${c ? mo(c, o, !!r.media?.length) : ``}
${n.trim() ? `Catatan dari kreator (MENANG atas aturan umum; ajakan, nama akun, atau kalimat penutup di sini dipakai persis di scene terakhir): ${n.trim()}` : ``}

## Latar
${qa(r)}

## SEO YouTube ("seo")
${uo}
${Na(r, s?.length ? `"title" dan isi "seo" (judul, deskripsi, tag, hashtag); "text" tetap disalin persis dari narasi kreator,` : `"title", "text" dan "emphasis" setiap scene, serta isi "seo" (judul, deskripsi, tag, hashtag)`)}
## Format jawaban
Jawab HANYA dengan satu blok kode \`\`\`json berisi:
{
  "title": "judul video",${
    r.art === `auto`
      ? `
  "style": "id gaya yang dipilih",`
      : ``
  }${
    r.art === `auto-new`
      ? `
  "newStyle": { "name": "...", "prompt": "...", "colors": ["#hex", "#hex", "#hex"], "pace": "energik" },`
      : ``
  }
  "seo": {
    "title": "judul YouTube yang dicari orang",
    "description": "deskripsi YouTube",
    "short": "caption pendek TikTok/Reels",
    "tags": ["kata kunci", "..."],
    "hashtags": ["#katakunci", "..."]
  },
  "hook": { "atas": "AYAH NGGAK PERNAH", "besar": "MAKAN SIANG", "bawah": "dan aku baru tahu kenapa.", "scene": 5 },
  "background": {
    "paper": { "top": "#hex", "bottom": "#hex", "pattern": "dots" },
    "dusk": { "top": "#hex", "bottom": "#hex", "pattern": "grid" },
    "night": { "top": "#hex", "bottom": "#hex", "pattern": "stars" }
  },
  "scenes": [
    {
      "text": "teks narasi di layar",
      "visual": "deskripsi ilustrasi dan gerakannya",
      "theme": "paper" | "night" | "dusk",
      "duration": ${r.pace === `energik` ? `2.2` : `3.5`},
      "emphasis": "kata",
      "camera": "push"${r.media?.length ? `,\n      "photo": "${r.media[0].id}"` : ``}
    }
  ]
}
${Pa}`.replace(
      /\n{3,}/g,
      `

`,
    )
  );
}
var go =
  '## Kontrak\nTulis HANYA isi body fungsi `function (s, ctx) { ... }`. Fungsi ini dipanggil setiap frame (30fps). Jangan menyimpan state antar frame; semua posisi dihitung dari waktu `s.t`. Jangan pakai `Math.random()` (gunakan `s.rand(i)`), jangan akses DOM/window/fetch, jangan pakai loop tak terbatas. Latar, teks narasi, transisi, dan gerakan kamera sudah diurus engine - jangan digambar.\n\n## Kanvas\n- Ukuran 720 x 1280 (vertikal). Origin kiri atas.\n- Area ilustrasi: y 0 - 800, x 0 - 720. Pusat ilustrasi kira-kira (360, 420).\n- Garis tanah standar di y = 760.\n- Teks narasi (subtitle) tampil DI ATAS gambar, sekitar y 810 - 900. Objek, lantai, dan badan benda BOLEH lewat di belakangnya sampai bawah layar; jangan menyisakan pita kosong untuk subtitle. Yang tidak boleh ada di situ hanya tulisan lain dan titik fokus.\n\n## Waktu & easing\n- `s.t` detik sejak scene mulai, `s.dur` durasi scene, `s.p` = progres 0..1.\n- `s.spring(start = 0, preset = "snappy")` -> 0..1 dengan fisika pegas sungguhan, CARA UTAMA memasukkan dan memindahkan objek. Preset: "smooth" (halus tanpa memantul; UI, teks, suasana tenang), "snappy" (sigap, sedikit melewati target; default), "bouncy" (membal beberapa kali; benda ringan, momen ceria), "heavy" (lambat bertenaga; benda besar/berat). Bisa juga `{ damping, stiffness, mass }`. Pakai dengan `s.lerp`: `const k = s.spring(0.2); s.group({ x: s.lerp(-120, 360, k), scale: s.lerp(0.8, 1, k) }, ...)`.\n- `s.stagger(i, start = 0, gap = 0.06, preset)` -> spring untuk elemen ke-`i` sebuah kelompok, masing-masing `gap` detik setelah yang sebelumnya.\n- `s.keys([[detik, nilai], ...], easing = "inOut")` -> nilai pada saat ini dari beberapa keyframe, ditahan di luar rentang. Untuk masuk-tahan-keluar: `alpha: s.keys([[0.2, 0], [0.5, 1], [2, 1], [2.3, 0]])`.\n- `s.at(start, len = 0.6)` -> 0..1 dengan ease-out, mulai di detik `start` selama `len` detik.\n- `s.pop(start, len = 0.5)` -> 0..~1.1..1 (membal pendek untuk `draw`).\n- `s.ease.out(x)`, `s.ease.inOut(x)`, `s.ease.back(x)`, `s.ease.elastic(x)`, `s.ease.in(x)` (untuk keluar), `s.ease.outExpo(x)`, `s.ease.inOutExpo(x)`.\n- `s.lerp(a, b, k)`, `s.clamp(x, a, b)`, `s.wave(freq = 1, amp = 1, phase = 0)` = sin berbasis waktu, `s.rand(i)` -> 0..1 deterministik.';
var _o =
  '## Menggambar 2D\nOpsi `o` (opsional): `{ fill, stroke, width, alpha, draw, wobble, hatch }`\n- `fill` warna isian, `stroke` warna outline (default tinta; `"none"` tanpa outline), `width` tebal (default 3), `alpha` 0..1,\n- `draw` 0..1 menggambar outline progresif (isian ikut muncul), `wobble` goyangan garis (default 1), `hatch` tekstur isian (default true).\n- `pen: true` (atau warna) = titik cahaya di ujung garis selama `draw` < 1, seolah garisnya sedang digambar pena cahaya.\n\n- `s.line(x1, y1, x2, y2, o)`, `s.polyline([[x, y], ...], o)`, `s.shape([[x, y], ...], o)` (poligon tertutup)\n- `s.curve([[x, y], ...], o)` kurva halus (`o.closed = true` untuk tertutup)\n- `s.rect(x, y, w, h, o)` (`o.r` radius), `s.circle(cx, cy, r, o)`, `s.ellipse(cx, cy, rx, ry, o)`, `s.arc(cx, cy, r, a0, a1, o)`\n- `s.text(str, x, y, o)` tulisan tangan (`o.size`, `o.color`, `o.align`)\n- `s.check(x, y, size, o)`, `s.cross(x, y, size, o)`, `s.dash(x1, y1, x2, y2, o)`\n- `s.sparkle(x, y, size, o)`, `s.rays(cx, cy, r1, r2, count, o)`, `s.burst(x, y, r, { draw, count, stroke })`\n- `s.burst` = ledakan garis energi sekilas: tidak terlihat sebelum `draw` naik dari 0, memancar, lalu hilang sendiri saat `draw` = 1. Pasang tepat di momen objeknya mendarat/muncul/meledak, mis. `draw: s.at(0.9, 0.4)` kalau objek mendarat di detik 0.9.\n- `s.rays` (sinar diam) tampil penuh sejak awal scene kalau tidak diberi `draw`/`alpha`. Munculkan bersamaan dengan objek yang bersinar: `draw: s.at(t0, 0.4)` atau `alpha` yang ikut objeknya. Efek tidak boleh muncul lebih dulu dari objeknya.\n- `s.ground(y = 760, x1 = 60, x2 = 660, o)`\n- `s.group({ x, y, rotate, scale, alpha }, () => { ... })` transformasi relatif (koordinat lokal, 0,0 = x,y).\n- `s.words(str, x, y, o)` tipografi kinetik: kata bersih yang masuk satu per satu, otomatis turun baris; (x, y) = pusat blok. Opsi: `{ size=44, color, accent (kata/daftar kata yang disorot), accentColor, mode, start=0, gap=0.07, spring, width, align ("center"|"left"), lineHeight, alpha }`. `mode`: "rise" (naik dari balik garis, default, paling elegan), "pop" (membal), "slide" (geser dari kiri), "fade" (pudar sambil naik sedikit).\n- `s.card(x, y, w, h, o)` panel bersih dengan bayangan lembut berlapis; (x, y) = kiri atas. Opsi: `{ fill (warna, atau [atas, bawah] untuk gradasi), r=28, stroke, width, alpha, shadow=true }`. Bungkus dengan `s.group` untuk menggerakkannya.\n- SEMUA sudut dalam RADIAN, bukan derajat: `rotate` (group, text3d, photo, tag) dan `rx/ry/rz`. 0.1 ≈ 6°, 0.3 ≈ 17°, Math.PI = 180°. Miring kecil: `rotate: -0.08`; goyang halus: `rotate: s.wave(2, 0.06)`; putar masuk sekali: `rotate: (1 - e) * Math.PI * 2`. Jangan menulis `rotate: -8` atau `* 360`.\n\nPalet (`s.c`): ink, paper, red, pink, orange, yellow, green, teal, blue, navy, purple, brown, sky, white, gray, glow. Boleh hex.\n`s.theme` = "paper" | "night" | "dusk". Di tema gelap `s.c.ink` otomatis terang. `ctx` = CanvasRenderingContext2D mentah (jarang perlu).';
var vo = `## Orang siap pakai
- \`s.person(x, y, o)\` orang TANPA WAJAH, (x, y) = titik kaki di tanah; napas, ayunan, langkah, lambaian otomatis. Opsi: \`{ size=300 (tinggi px), pose, blend (dtk transisi pose, 0.4), who ("aku"/"ayah"/"ibu"...: \`who\` sama = orang sama di semua scene), build ("male"|"female"), age ("kid"|"teen"|"adult"|"old"), body ("slim"|"average"|"big"), shirt, pants, dress (gamis/rok), jacket, jacketOpen, koko, peci, hijab, khimar (jilbab panjang), niqab (cadar, perlu hijab), tie, apron, shoes, cap, glasses, hair ("short"|"long"|"bun"|"curly"|"quiff"|"none"), hairColor, skin, stick ("thin"|"round"|"side" = stick man), pack (tas, untuk "side"), stride, prop (\`(s) => {...}\` benda di tangan depan; 0,0 = tangan, +x searah lengan bawah), facing (1 kanan / -1 kiri), turn, view, draw (\`s.pop(...)\`), alpha }\`. Contoh: \`s.person(360, 760, { size: 460, pose: "think", draw: s.pop(0, 0.4) })\`.
- Pose: ${ka()}. * = bendanya digambar engine, jangan digambar lagi. \`pose\` boleh timeline \`[["walk", 0], ["stand", 1.1], ["shrug", 1.4]]\` (berpindah mulus): berakting per kalimat (datang, berhenti, melihat, beraksi), bukan satu pose. Duduk: pinggul ~82px x size/300 di atas kaki, dudukan ~78px x size/300 di belakangnya. "hold": benda di depan dada (y - size*0.56).
- Pose bergerak/mengerjakan sesuatu menghadap samping ke \`facing\`, pose bicara ke penonton menghadap kamera; WAJIB \`facing: -1\` kalau bergerak/menghadap kiri. \`turn\` (0 kamera, 1 samping) mengubah bawaan itu. \`view: "back"\` = dari BELAKANG untuk merenung/menatap tujuan (walk/run menjauh, behind, skyward, pockets, stand, open/cheer/stretch, sit/sitsad, pray, kneel); benda di depan dada jadi tertutup. Sholat: takbir, ruku, sujud, tahiyat berurutan; perempuan otomatis bermukena, laki-laki pakaikan peci + koko/sarung.
- Berpindah tempat: \`stride: true\` + x digerakkan \`s.ease.inOut\` (walk, run, walksad, strut, tiptoe, carry); tanpa \`stride\` melangkah di tempat. Momen aksi dari awal posenya: hammer mendarat 0.7 dtk (ulang 1.35), throw lepas 0.68 (ulang 1.5), kick kena 0.48 (ulang 1.4), dig masuk 0.48 (ulang 1.6): pasang \`s.sfx\`/\`s.burst\` tepat di situ.
- \`ride\` (motor/sepeda): (x, y) = pijakan, dudukan \`size * 0.24\` di atasnya, stang di \`x + facing * size * 0.37, y - size * 0.40\`; gambar kendaraan dulu, miring/wheelie: satu \`s.group\` yang di-\`rotate\`.
- \`s.crowd(x, y, n, o)\` n orang beragam berjajar (opsi person + \`gap\`) untuk "orang-orang", "keluarga", "tim". Orang juga boleh digambar sendiri bila lebih cocok (siluet, close-up tangan, bayangan), tetap tanpa wajah.`;
var yo =
  '## Objek 3D scribble (gaya utama)\nSemua objek 3D digambar dengan perspektif, sisi gelap diberi arsiran coretan, dan siluetnya bertinta. Sudut balok dan bentuk extrude otomatis sedikit membulat (tidak tajam kaku), bola mulus. Titik (x, y) = pusat objek di layar.\nOpsi `o3`: `{ rx, ry, rz, scale, fill, stroke, alpha, draw, edges, round }`\n- `rx/ry/rz` rotasi radian (`rx: -0.35` agar sisi atas terlihat; `ry: -0.5 + s.wave(1, 0.15)` untuk menoleh pelan). Putaran terus-menerus (`ry: s.t * 1.2`) hanya untuk benda yang memang berputar (koin, roda, bintang hadiah), maksimal satu benda kecil per scene, bukan objek utama,\n- `fill` warna dasar (bayangan dihitung otomatis), `draw` 0..1(+) skala tumbuh (pakai `s.pop(...)` untuk efek membal),\n- `edges`: "strong" (siluet tebal + tepi utama, default) | "soft" (siluet tipis) | "none",\n- `round` kelengkungan sudut balok/extrude 0..1 (default 0.35; 0 = sudut tajam untuk benda yang memang tajam seperti buku/kartu tipis, 0.6-0.9 = empuk seperti bantal, tombol, permen).\n\n- `s.box(x, y, w, h, d, o3)` balok, `s.cube(x, y, size, o3)`\n- `s.cylinder(x, y, r, h, o3)` (sumbu vertikal), `s.cone(x, y, r, h, o3)` (puncak di atas)\n- `s.sphere(x, y, r, o3)` bola mulus\n- `s.extrude(x, y, points, depth, o3)` - bentuk 2D (titik relatif ke 0,0) diberi ketebalan. Bentuk siap pakai:\n  `s.shapes.star(n=5, r1=100, r2=45)`, `s.shapes.heart(size=100)`, `s.shapes.arrow(length=200, width=60)` (menunjuk ke kanan),\n  `s.shapes.bolt(size=120)`, `s.shapes.roundRect(w, h, r)`, `s.shapes.polygon(sides, r)`\n- `s.text3d(str, x, y, { size=72, color, side, depth, rotate, alpha, draw, frame, frameColor })` - teks tebal bervolume (untuk angka/kata singkat seperti "1%", "GAS!", "STOP"). Outline-nya otomatis kontras dengan warna huruf (huruf gelap = outline terang).\n  - `frame`: bingkai stiker di belakang kata: "pill" (kapsul), "box" (kotak membulat), "ribbon" (pita dengan ekor), "burst" (ledakan bergerigi, cocok untuk angka/promo/kejutan), "bubble" (balon ucapan), "circle". `frameColor` opsional (default otomatis kontras dengan huruf). Bingkai ikut membal saat `draw` naik. Pakai sesekali, kira-kira 1 dari 3 scene, untuk kata yang paling penting, bukan di setiap teks.\n- WARNA TEKS HARUS KONTRAS dengan latar: di tema gelap ("night", latar gelap) pakai huruf terang (`s.c.yellow`, `s.c.white`, `s.c.orange`, `s.c.pink`), jangan navy/hitam/ungu tua; di tema terang huruf gelap atau berwarna jenuh boleh. Teks gelap di latar gelap (atau putih di latar putih) dilarang.\n- `s.shadow(x, y, rx)` - bayangan lonjong di tanah; taruh di bawah objek yang berdiri/membal.\n- Grid isometrik (untuk diorama): `s.isoBox(i, j, base, w, h, d, o3)`, `s.isoCylinder(i, j, base, r, h, o3)` (objek berdiri di grid, sudut isometrik otomatis, saling pas), `s.iso(i, j, z)` -> titik layar [x, y]. `i` ke kanan-bawah, `j` ke kiri-bawah, pusat (360, 600). Opsi 3D lain: `ortho: true` = tanpa perspektif.\n\nFungsi 2D tetap tersedia untuk detail (garis gerak, burst, sparkle, centang).';
var bo = `## Efek suara
\`s.sfx(name, time, gain = 1, pitch)\` = efek suara di detik \`time\`. Panggil di level atas kode (tanpa if/kondisi waktu): dikumpulkan sekali, bukan per frame. \`pitch\` = pengali nada (0.5 benda besar/berat, 1.5-2 benda kecil/ringan). Pilih yang sesuai bendanya, bukan selalu "pop":
- Gerak: pop (muncul/membal), tick (detail kecil), click (centang/tombol), tap, thud (benda berat mendarat), boing (memantul), swish, whoosh, boom, rise (ketegangan ~0.8 dtk sebelum klimaks), ding (pencapaian), sparkle.
- Benda: coin, cash (transaksi/harga), type (ketikan, panggil berurutan), shutter (foto), heart (detak jantung), tock (jam), rocket (~1.2 dtk), notify (pesan HP), drop (tetes air), paper, chalk, beep (layar digital), blip (game 8-bit), laser, step (langkah), pageflip, bubble, snap (jentik jari/ide), clap.
- Hentakan: impact (momen besar), kick (bass pendek untuk angka/teks), braam (dentuman berat ala trailer film untuk pengungkapan besar), swipe (kartu masuk), whip, glitch, stamp, slide (peluit lucu), scratch (plot twist), buzzer (salah/larangan), correct (benar), tada (pengumuman), magic (transformasi).
- Rekaman suara ASLI, untuk adegan yang punya tempat atau kejadian nyata. Suasana latar: ${Object.keys(tn).join(`, `)}; panggil di detik 0 dengan gain 0.3-0.6 (berbunyi ±6 dtk, ulangi tiap 6 dtk kalau scene lebih panjang), paling banyak 1 per scene dan hanya kalau tempatnya jelas. Kejadian: ${Object.keys(Lt).join(`, `)}; pasang tepat saat terjadi di gambar. Contoh scene hujan malam: \`s.sfx("hujan", 0, 0.5); s.sfx("petir", 1.4);\`.
Suara sama yang diulang cepat otomatis naik nada seperti tangga nada. Whoosh transisi, boom awal scene, dan tick saat kata muncul SUDAH otomatis: jangan ditambah di detik 0. Pakai 1-4 efek per scene, selaras dengan gerakan.`;
var xo = {
  scribble: ``,
  clean:
    '## Finishing: RAPI (bukan coretan)\nEngine otomatis menggambar rapi: garis lurus tanpa goyangan, isian polos tanpa arsiran, bentuk berisi tanpa outline (beri `stroke` kalau mau outline), objek 3D flat-shaded tanpa tepi tinta, bola mulus, dan `s.text` memakai font sans. Jangan meniru efek coretan atau krayon.',
  glossy: `## Finishing: MENGILAP
Engine otomatis memberi isian 2D gradasi + bayangan lembut, objek 3D gradasi dengan highlight, dan bola mulus mengilap; tanpa garis coretan. Pakai warna jenuh, biarkan engine yang memberi kilau.`,
  glow: `## Finishing: MENYALA
Engine otomatis membuat garis dan isian memancarkan cahaya sesuai warnanya, objek 3D bertepi bercahaya, tanpa efek coretan. Pakai warna terang agar cahayanya terlihat: palet dari arahan gaya kalau ada, kalau tidak warna jenuh (cyan, magenta, ungu, kuning); isian boleh transparan (alpha 0.3-0.7).`,
};
var So = (e) => `## Kualitas gerak (standar motion designer profesional)
- Objek, panel, label, dan judul masuk/pindah WAJIB dengan \`s.spring\`/\`s.stagger\` (preset utama ${e ? `"snappy" dan "bouncy"` : `"smooth" dan "heavy"`}), bukan \`s.lerp\` dengan \`s.p\`; contoh gaya di bawah yang memakai \`s.at\`/\`s.pop\`: tiru tampilannya, bukan geraknya. \`s.at\` hanya untuk detail kecil (garis, sparkle); gerak linear hanya untuk yang memang konstan (roda, awan). Judul pakai \`s.words\` kecuali arahan gaya minta tulisan sendiri.
- Satu nilai \`k\` menggerakkan posisi + skala + sedikit rotasi (hanya memudarkan alpha terasa murah); masuk dari 40-160px atau luar layar, skala dari 0.8-0.9. Kelompok masuk ber-\`s.stagger\` jeda ${e ? `0.04-0.08` : `0.08-0.14`} dtk, satu arah.
- Satu gerakan besar dan satu fokus pada satu waktu: saat fokus pindah, yang lama mengecil/meredup/keluar lewat \`s.keys\` (keluar \`s.ease.in\`, lebih cepat dari masuk). Follow-through (bagian menempel menyusul 0.03-0.08 dtk) dan antisipasi kecil sebelum gerak besar.
- Setelah masuk tetap hidup tapi kecil: \`s.wave\` 3-8px atau 0.01-0.04 rad. Hierarki: objek utama jauh lebih besar, aksen warna hanya untuk yang terpenting, lapisan depan bergerak lebih jauh. Rasa yang diminta arahan gaya (coretan, retro) menang, prinsip gerak ini tetap dipakai.`;
var Co = `## Contoh pola gerak (ambil polanya, bukan warna atau bentuknya)
\`\`\`js
// judul masuk per kata, tiga kartu menyusul, lalu kartu lain meredup saat fokus pindah ke yang terakhir
s.sfx("swipe", 0.1, 0.7);
[0, 1, 2].forEach((i) => s.sfx("pop", 0.55 + i * 0.12, 0.6, 1 + i * 0.1));
s.sfx("ding", 1.7);
s.words("Tiga langkah kecil", 360, 210, { size: 46, start: 0.05, accent: "kecil", accentColor: s.c.orange });
const focus = s.keys([[1.6, 0], [1.95, 1]]);
["Bangun", "Bergerak", "Ulangi"].forEach((label, i) => {
  const k = s.stagger(i, 0.5, 0.12, "snappy");
  if (k <= 0) return;
  const last = i === 2;
  s.group({
    x: 360 + s.lerp(140, 0, k),
    y: 370 + i * 135 + s.wave(0.5, 4, i),
    scale: s.lerp(0.88, 1, k) * (last ? 1 + 0.08 * focus : 1 - 0.05 * focus),
    alpha: s.clamp(k * 2, 0, 1) * (last ? 1 : 1 - 0.55 * focus),
  }, () => {
    s.card(-250, -52, 500, 104, { fill: last ? [s.c.orange, s.c.red] : s.c.white, r: 26 });
    s.text(label, 0, 0, { size: 30, color: last ? s.c.white : s.c.navy });
  });
});
\`\`\``;
function wo(t) {
  let n = e(t.ratio),
    r = n.W * (an + 0.03),
    i = Math.ceil((n.W / 2 - (n.W / 2 - r) / rn(t).zoom) / 10) * 10;
  return `x ${i}-${n.W - i}`;
}
function To(t) {
  if (t.captionPos) return `jauhkan semua tulisan dari kotak subtitle yang disebut di bagian Kanvas`;
  if (zt(t)) return `semua tulisan di dalam gambar berada di bawah y 340, tidak di area subtitle di atas`;
  let n = e(t.ratio),
    r = n.art[3] + (n.capY - 70 * n.capScale - n.floor) / n.zoom;
  return `semua tulisan di dalam gambar, termasuk bagian bawah hurufnya, berada di atas y ${Math.round(r - 10)}`;
}
function Eo(t) {
  let n = e(t.ratio),
    r = n.ratio === `9:16` && zt(t) ? 360 : n.ratio === `9:16` ? 0 : n.art[1],
    i = n.ratio === `9:16` && zt(t) ? 930 : n.art[3],
    a = n.art[2] - n.art[0],
    o = i - r,
    s = (e) => Math.round(n.art[0] + a * e),
    c = (e) => Math.round(r + o * e);
  return `kira-kira x ${s(0.2)}-${s(0.8)}, y ${c(0.3)}-${c(0.7)}`;
}
var Do = (e) => /tanpa objek 3D/i.test(y(e.art, e.look).direction ?? ``);
function Oo(e) {
  let t = e.pace === `energik`,
    n = y(e.art, e.look).finish ?? `scribble`,
    r = [`## Arahan gaya`];
  (e.look === `scribble3d` && n !== `scribble` && !Do(e)
    ? r.push(
        `- Objek utama besar di area ilustrasi, boleh 3D (box/cylinder/sphere/extrude/text3d) atau 2D, sesuai arahan gaya.`,
        '- Beri sedikit kemiringan pada objek 3D (`rx: -0.3` s.d. `-0.5`) agar volumenya terasa, dan selalu ada gerakan halus.',
        '- Tambahkan `s.shadow` di bawah objek yang berdiri.',
      )
    : e.look === `scribble3d`
      ? r.push(
          `- WAJIB ada minimal satu objek 3D sebagai objek utama (box/cube/cylinder/cone/sphere/extrude/text3d), besar di area ilustrasi.`,
          `- Warna isian cerah dan jenuh (orange, yellow, teal, pink, blue, purple). Satu warna dominan + satu aksen.`,
          '- Beri sedikit kemiringan (`rx: -0.3` s.d. `-0.5`) agar volume 3D terasa, dan selalu ada gerak halus: melayang (`s.wave`), membal, atau menoleh sedikit. Objek utama TIDAK boleh berputar terus-menerus; penonton harus bisa membaca bentuknya.',
          '- Tambahkan `s.shadow` di bawah objek yang berdiri, dan aksen energi (`s.burst`, `s.sparkle`, garis gerak) saat momen puncak.',
          '- Jangan pakai `s.glow` dan jangan meniru gaya krayon/kertas.',
          ``,
          `## Objek 3D yang keren (bukan kotak polos)`,
          '- Rakit dari BANYAK bagian 3D bertebal nyata: badan box/extrude, roda/tombol/koin cylinder, lampu/kepala sphere, ujung cone. Benda pipih (HP, buku, kartu) tetap box dengan `d` 20-40. Bentuk khas: `s.extrude` siluet 8-16 titik, `depth` 40-90; ikon: `s.shapes` + depth.',
          '- Semua bagian satu objek di satu `s.group` dengan `rx`/`ry` SAMA (boleh `ry: 0.6 + s.wave(1, 0.12)`). Beri detail: strip warna kedua, tombol, jendela, label, lapisan, aksen kontras. Pendukung lebih kecil di kedalaman lain. Benda berdiri pakai `s.shadow`; melayang: bayangan kecil pudar.',
        )
      : r.push(
          `- Komposisi bersih, objek utama besar, isian lembut dengan outline tinta.`,
          '- Jangan pakai `s.glow` (titik hijau pemandu mata); arahkan perhatian lewat ukuran, warna aksen, dan gerakan objek.',
        ),
    t && !e.story
      ? r.push(
          '- RITME ENERGIK: objek utama sudah MASUK dalam 0.0-0.35 dtk (`s.spring` "snappy"/"bouncy": jatuh dari atas, terbang dari samping, atau membesar).',
          `- Sebar momen gerakan di SEPANJANG durasi scene, jangan dihabiskan di awal. Kalau ada "Waktu kata diucapkan", taruh aksen (pop, burst, centang, perubahan) tepat saat kata pentingnya terdengar.`,
          `- Tidak boleh ada momen diam: selalu ada rotasi, bounce, pulsa, atau getar. Klimaks/aksen di sekitar 55-80% durasi.`,
          '- Hitung waktu relatif terhadap `s.dur` bila perlu (mis. `s.at(s.dur * 0.6)`). Semua animasi masuk selesai sebelum `s.dur - 0.25`.',
        )
      : r.push(
          `- Animasi berurutan dan tenang: objek utama muncul 0 - 0.8 dtk, lalu detail menyusul MENGIKUTI narasi dan tersebar sampai sekitar 80% durasi. Jangan semua selesai di 2 detik pertama lalu diam.`,
          `- Kalau ada "Waktu kata diucapkan", munculkan tiap detail tepat saat kata yang membicarakannya terdengar.`,
          '- Hitung waktu relatif terhadap `s.dur` bila perlu (mis. `s.at(s.dur * 0.6)`). Semua animasi masuk selesai sebelum `s.dur - 0.4`.',
        ),
    r.push(
      ``,
      ...(e.story && v.includes(e.art ?? ``)
        ? [
            `## Mode cerita (di dunia gaya ini)`,
            `- Tiap scene = ADEGAN: ${e.cast === `main` ? 'tokoh utama kreator (`s.person`)' : `tokoh (fungsi tokoh dari contoh gaya, disalin persis)`} berbuat sesuatu dan kejadiannya maju dari scene ke scene. Latar tetap dari engine dan arahan gaya: JANGAN melukis set penuh di atasnya. Tempat dari awal "visual" cukup ditandai 1-2 benda khas dengan teknik gaya ini; tempat yang sama digambar sama di setiap scene.`,
            `- Shot seperti film (lebar, sedang, close-up benda), gerak tenang, kamera hampir diam. Komposisi, warna, dan batas dari arahan gaya tetap berlaku.`,
            ``,
          ]
        : e.story
          ? [
              `## Mode cerita (adegan di latar lengkap)`,
              '- Tiap scene = adegan di TEMPAT KEJADIAN UTUH: gambar SET-nya dulu sampai memenuhi seluruh frame (juga di bawah subtitle; bukan latar polos atau cuma `s.ground()`), baru tokoh di dalamnya dengan kaki di lantai set. Lokasi dari awal "visual" (mis. "[Ruang depan rumah, pagi]"); lokasi yang sudah digambar di scene sebelumnya: SALIN kode set-nya persis, yang berubah hanya shot, cahaya, dan tokoh.',
              '- Shot seperti film: lebar, sedang (tokoh ±35-40% tinggi layar), close-up terpotong tepi, bingkai depan (tokoh mengintip dari balik tiang/pintu), tokoh kecil menjauh (`view: "back"`); perspektif satu titik untuk gang/lorong/jalan. Cahaya mengikuti waktu (berkas pucat alpha 0.1-0.3 dari jendela, sore jingga, malam kebiruan dengan satu lampu hangat lewat gradasi radial `ctx`). Gerak tenang (`stride: true`, benda kecil bergoyang, debu di cahaya), kamera hampir diam.',
              ``,
            ]
          : []),
      `## Orang & wajah`,
      ...(e.cast === `mascot`
        ? [
            '- TOKOH UTAMA = MASKOT gaya ini: gambar dengan fungsi tokoh dari contoh kode gaya (disalin persis), BUKAN `s.person`. `s.person` hanya untuk figuran.',
          ]
        : []),
      e.cast
        ? '- Kalau brief menyebut orang, gambar orangnya dengan `s.person` / `s.crowd` sebagai objek utama, bukan diganti benda. Kalau brief tidak menyebut orang, JANGAN menambahkan orang: cukup benda/simbolnya.'
        : '- Video ini TANPA KARAKTER: DILARANG memakai `s.person` / `s.crowd` dan DILARANG merakit manusia sendiri (badan, kepala, tangan, kaki, siluet, stick man, bayangan orang), walaupun brief menyebut orang. Fokus pada OBJEK dan METAFORA: tindakan orang diwujudkan lewat benda yang bergerak (jejak kaki yang muncul berurutan, sepatu melangkah, pena yang menulis sendiri, barbel yang terangkat, kursi kosong, pintu yang terbuka). Kalau brief tetap meminta orang, ganti dengan benda yang mewakilinya. Aturan ini MENANG atas arahan gaya.',
      ...(e.cast
        ? [
            '- Gerakan orang harus mulus: dengan `s.person`, kalau posenya berubah dalam satu scene, pakai timeline pose (mis. `pose: [["walk", 0], ["wave", 1.2]]`) supaya engine memadukannya halus, jangan mengganti `pose` dengan if/else per waktu. Pindah tempat pakai `s.ease.inOut` atau `s.ease.out`, bukan lompat.',
          ]
        : []),
      `- TANPA WAJAH sama sekali (MENANG atas arahan gaya DAN brief): tanpa mata, hidung, mulut, alis, pipi merona, atau emoji/smiley pada manusia, hewan, maupun benda, juga pada tokoh yang kamu gambar sendiri, pantulan di cermin/kaca, foto, dan close-up. Kalau brief menyebut wajah, mata, atau ekspresi, wujudkan lewat pose, gerak, cahaya, bayangan, warna, dan simbol (tanda tanya, awan hujan, hati); "tersenyum"/"imut" lewat warna, bentuk, dan gerak.`,
      ``,
      `## Objek harus langsung dikenali`,
      '- Benda yang disebut digambar sebagai benda itu sendiri (motor terlihat motor, HP terlihat HP), BUKAN bola/kubus polos atau sebagiannya. Rakit dari 5-15 bentuk dasar sesuai bagian khasnya, dari sudut paling mudah dikenali (samping atau 3/4), semua bagian di satu `s.group({ x, y, rotate, scale }, ...)`.',
      '- Bagian-bagian MENEMPEL seperti benda sungguhan (tali sepatu di atas sepatu, roda menempel di bodi), tidak melayang atau menembus. Bentuk lengkung rumit (sepatu, tangan, hewan) pakai siluet `s.curve`/`s.shape`, bukan balok. Sedikit benda yang digarap teliti lebih baik daripada banyak benda polos. Pakai helper untuk bentuk berulang.',
      ``,
      `## Komposisi (bawaan; boleh dilanggar DENGAN SENGAJA kalau memperkuat kalimat)`,
      `- Isi layar seperti poster: adegan utama mengisi sebagian besar lebar layar, bukan objek kecil di latar kosong. Komposisi berani boleh kalau dirancang (benda raksasa terpotong tepi, close-up ekstrem, benda kecil di ruang luas, sudut atas/bawah), asal bendanya tetap dikenali. Variasikan antar scene.`,
      `- Titik fokus (yang sedang dibicarakan) mudah ditemukan mata, biasanya di ${Eo(e)}. Kalau bagian yang dibahas ada di pinggir objek besar, geser/perbesar objeknya dengan \`s.spring\`.`,
      `- TULISAN tidak menutupi bagian objek yang dibahas: judul size 30-44, label 14-20, kata efek maks 44, angka/kata yang jadi objek utama maks size 90 & 60% lebar layar; sedikit tulisan sekaligus. ${To(e)[0].toUpperCase() + To(e).slice(1)}, dan jangan mengulang kalimat subtitle besar-besar di dekatnya. Lantai, latar, dan bagian bawah benda boleh lewat di belakang subtitle.`,
      `- MARGIN WAJIB: tulisan, label, angka, panel, kartu, ikon, stiker, dan tokoh (termasuk tangan & kepalanya saat berpose) utuh di ${wo(e)} sepanjang waktu; rata kiri/kanan tepat di batas itu, jarak antar elemen seragam. Yang boleh lewat hanya benda besar dan latar. Lebar huruf kapital tebal ≈ 0.65 x size (7 huruf size 44 ≈ 200px).`,
      `- Contoh kode di bawah kadang menggambar lebih kecil/rendah: pakai polanya, ukurannya ikuti aturan ini.`,
      ``,
      `## Bebas berkreasi (bikin keren, jangan template)`,
      `- GAMBAR MENJELASKAN KATA-KATANYA: yang sedang diucapkan, terutama kata kuncinya, tampil sebagai AKSI. Tes: suara dimatikan, penonton tetap paham. "Satu langkah" = kaki yang benar-benar melangkah, "menulis" = tangan menulis, "menabung" = koin masuk celengan. Metafora hanya kalau kalimatnya bermetafora.`,
      '- Ganti komposisi, skala, dan arah gerak antar scene. Bangun kedalaman (lapisan depan/tengah/belakang, bayangan, parallax kecil, partikel, cahaya); `ctx` mentah boleh untuk gradient/`shadowBlur`/blend, dibungkus `ctx.save()`/`ctx.restore()`. Kata kunci boleh jadi tipografi bergerak (`s.words`/text3d/tag), jangan menggandakan subtitle.',
      ``,
      So(t),
    ),
    xo[n] && r.push(``, xo[n]));
  let i = Ya(e);
  return (
    i
      ? r.push(
          ``,
          `## Arahan gaya: CARA menggambar (PRIORITAS UTAMA)`,
          i,
          ``,
          Ro(e.cast === `main`),
          ``,
          `Ikuti arahan ini untuk warna, bentuk, tekstur, suasana, dan cara gerak; kalau bertentangan dengan arahan gaya di atas, arahan kreator yang menang. Kontrak dan batas kanvas tetap wajib dipatuhi. ` +
            (y(e.art, e.look).paintsBackdrop
              ? `Latar dasar diwarnai engine dan latar tempat kejadian boleh kamu lukis (lihat bagian Latar); benda utama harus kontras dengan latarnya.`
              : `Latar tetap digambar engine, jadi pilih warna objek yang kontras dengan tema latar scene.`) +
            ' Boleh memakai warna hex sendiri dan `ctx` mentah (gradient, `shadowBlur` untuk glow, pola, `globalCompositeOperation`) kalau arahan ini membutuhkannya; selalu bungkus dengan `ctx.save()`/`ctx.restore()`.',
        )
      : r.push(``, Ro(e.cast === `main`)),
    r.join(`
`)
  );
}
var ko = `## Contoh (scene "naik satu langkah tiap hari" - gaya 3D energik)
\`\`\`js
const cols = [s.c.orange, s.c.yellow, s.c.teal, s.c.pink];
for (let i = 0; i < 4; i++) {
  const t0 = 0.05 + i * 0.16;
  s.sfx("pop", t0 + 0.12, 0.8);
  const fall = s.ease.out(s.clamp((s.t - t0) / 0.22, 0, 1));
  if (fall <= 0) continue;
  const h = 60 + i * 55, x = 170 + i * 120;
  const y = 740 - h / 2 - (1 - fall) * 420;
  s.shadow(x, 748, 55 * fall);
  s.box(x, y, 100, h, 90, { rx: -0.42, ry: -0.55, fill: cols[i], draw: s.pop(t0, 0.35) });
}
s.sfx("sparkle", 0.85);
const k = s.pop(0.8, 0.4);
s.extrude(530, 330 + s.wave(1.5, 8), s.shapes.star(5, 62, 28), 26, { rx: -0.3, ry: s.t * 2.4, fill: s.c.yellow, draw: k });
s.burst(530, 330, 105, { draw: s.at(0.85, 0.45), stroke: s.c.orange, width: 5 });
\`\`\``;
var Ao = `## Contoh (scene "kebiasaan kecil" - kalender dicentang)
\`\`\`js
const cx = 360;
s.ground();
const k = s.pop(0, 0.6);
s.group({ x: cx, y: 470, scale: k }, () => {
  s.rect(-190, -170, 380, 330, { fill: s.c.white, r: 10 });
  s.rect(-190, -170, 380, 70, { fill: s.c.red, r: 10 });
  s.text("kebiasaan", 0, -125, { size: 30, color: s.c.white });
  const cols = [s.c.yellow, s.c.green, s.c.sky, s.c.pink, s.c.orange];
  for (let i = 0; i < 14; i++) {
    const col = i % 7, row = Math.floor(i / 7);
    const x = -170 + col * 50, y = -80 + row * 55;
    const a = s.at(0.6 + i * 0.12, 0.3);
    if (a <= 0) continue;
    s.rect(x, y, 42, 42, { fill: cols[i % cols.length], alpha: a, r: 4 });
    s.check(x + 21, y + 22, 26, { draw: s.at(0.75 + i * 0.12, 0.25) });
  }
});
s.sfx("click", 0.8, 0.6);
\`\`\``;
var jo = `## Contoh objek rakitan (motor skuter dari bentuk dasar)
\`\`\`js
// motor skuter dari bentuk dasar, masuk dari kiri lalu berhenti dan membal
s.sfx("whoosh", 0.1); s.sfx("pop", 0.85);
const drive = s.ease.out(s.clamp(s.t / 0.9, 0, 1));
const x = s.lerp(-260, 360, drive), bounce = Math.abs(s.wave(3, 6)) * (1 - drive * 0.6);
s.shadow(x, 758, 230 * s.clamp(drive * 2, 0, 1));
// garis gerak di belakang
for (let i = 0; i < 3; i++) s.line(x - 330, 560 + i * 45, x - 230 - i * 30, 560 + i * 45, { width: 4, alpha: 1 - drive, stroke: s.c.gray });
s.group({ x, y: -bounce }, () => {
  const spin = -s.t * 9 * (1 - drive * 0.8);
  for (const wx of [-150, 145]) {
    s.cylinder(wx, 690, 62, 34, { rx: 1.45, ry: 0.25, rz: spin, fill: "#2b2a28" });
    s.cylinder(wx, 690, 28, 40, { rx: 1.45, ry: 0.25, fill: s.c.gray });
  }
  // bodi samping: buritan bulat, dek kaki, perisai depan
  s.extrude(0, 600, [[-210, 10], [-200, -70], [-130, -110], [-40, -100], [-10, -40], [70, -40], [110, -230], [150, -235], [160, -60], [150, 40], [-200, 45]], 70, { rx: -0.12, ry: 0.35, fill: s.c.orange });
  s.box(-105, 482, 160, 26, 70, { rx: -0.25, ry: 0.35, fill: s.c.brown }); // jok
  s.box(150, 345, 18, 70, 18, { rx: -0.2, ry: 0.35, fill: s.c.gray }); // stang
  s.box(150, 310, 130, 14, 14, { rx: -0.2, ry: 0.35, fill: "#2b2a28" });
  s.sphere(175, 375, 24, { fill: s.c.yellow }); // lampu depan
  s.circle(95, 270, 14, { fill: s.c.sky }); s.circle(205, 268, 14, { fill: s.c.sky }); // spion
  s.arc(145, 690, 82, Math.PI * 1.05, Math.PI * 1.95, { width: 8, stroke: s.c.orange }); // spakbor
});
s.burst(x, 700, 160, { draw: s.at(0.85, 0.4), stroke: s.c.orange });
\`\`\``;
var Mo =
  '## Foto asli & label\n- `s.photo(id, o)` menggambar foto kreator atau video hasil (id dari daftar) dalam bingkai; video hasil otomatis diputar di mockup HP (`frame: "phone"`). Opsi: `{ x, y, w, h, frame, r, rotate, scale, alpha, draw, zoom, fx, fy }`. `frame`: "card" (default foto, sudut bulat bertepi putih), "polaroid", "circle", "phone" (default video), "none". `draw` 0..1 = muncul membal (pakai `s.at(...)`), `zoom` >= 1 = zoom pelan di dalam bingkai (mis. `1 + s.p * 0.15`), `fx/fy` titik fokus 0..1. Default di (360, 470), lebar 460.\n- `s.tag(teks, x, y, o)` label pil tebal yang selalu terbaca (harga, promo, kontak, "DAFTAR SEKARANG"). Opsi: `{ size, fill, color, rotate, alpha, draw }`. Warna teks otomatis kontras dengan `fill`. Teks panjang otomatis dipadatkan; tetap usahakan maksimal ~22 huruf per label.\n- Harga, nomor WA, link, dan nama produk ditulis PERSIS sama dengan yang ada di narasi; tampilkan dengan `s.tag` atau `s.text3d`, jangan dengan tulisan tangan kecil.';
function No(e) {
  let t = e.ratio ?? `9:16`;
  return t === `16:9`
    ? `horizontal 16:9 (landscape, seperti video YouTube biasa)`
    : t === `1:1`
      ? `persegi 1:1`
      : t === `3:4`
        ? `potret 3:4 (feed Instagram/Facebook)`
        : `vertikal 9:16`;
}
function Po(t) {
  let n = t.captionPos,
    r = e(t.ratio),
    i = Io({ ...t, captionPos: void 0, caption: zt(t) ? `pop` : t.caption }),
    a = te(t.ratio, () => Xt(t)),
    o = rn(t),
    s = Math.round(r.W / 2 + (n.x * r.W - r.W / 2) / o.zoom),
    c = Math.round(o.from + (n.y * r.H - o.to) / o.zoom),
    l = Math.round((a.w * r.W) / 2 / o.zoom),
    u = Math.round((a.h * r.H) / 2 / o.zoom),
    d = `x ${Math.max(0, s - l)} - ${Math.min(r.W, s + l)}, y ${Math.max(0, c - u)} - ${Math.min(r.H, c + u)}`,
    f = `- Teks narasi (subtitle) dipindah kreator ke sekitar (${s}, ${c})${n.rotate ? `, miring ${n.rotate} derajat` : ``}: JANGAN menaruh tulisan lain atau titik fokus di kotak ${d}; objek dan latar boleh lewat di belakangnya. Seluruh layar, termasuk bagian bawah, boleh dipakai ilustrasi.`;
  return i
    .replace(/- Teks narasi \(subtitle\) tampil DI ATAS gambar[^\n]*/, f)
    .replace(/- Teks narasi tampil di ATAS layar:[^\n]*/, f);
}
function Fo(e) {
  let t = (t) => Math.round(e.art[3] + (t - e.floor) / e.zoom);
  return `${t(e.capY - 50 * e.capScale)} - ${t(e.capY + 50 * e.capScale)}`;
}
function Io(t) {
  if (t.captionPos) return Po(t);
  let n = e(t.ratio);
  if (n.ratio === `9:16` && zt(t))
    return go
      .replace(
        `- Area ilustrasi: y 0 - 800, x 0 - 720. Pusat ilustrasi kira-kira (360, 420).`,
        `- Area ilustrasi: y 360 - 930, x 40 - 680. Pusat ilustrasi kira-kira (360, 640).`,
      )
      .replace(
        `- Garis tanah standar di y = 760.`,
        `- Garis tanah standar di y = 930 (lantai latar mulai sekitar y 960).`,
      )
      .replace(
        `- Teks narasi (subtitle) tampil DI ATAS gambar, sekitar y 810 - 900. Objek, lantai, dan badan benda BOLEH lewat di belakangnya sampai bawah layar; jangan menyisakan pita kosong untuk subtitle. Yang tidak boleh ada di situ hanya tulisan lain dan titik fokus.`,
        `- Teks narasi tampil di ATAS layar, sekitar y 130 - 330. Objek besar boleh lewat di belakangnya, tapi tulisan lain dan titik fokus jangan di situ. Di bawah y 960 (lantai) hanya boleh label kecil atau pantulan samar.`,
      );
  if (n.ratio === `9:16`) return go;
  let [r, i, a, o] = n.art,
    s = n.ratio === `16:9`,
    c = `## Kanvas
- Ukuran ${n.W} x ${n.H} (${s ? `HORIZONTAL / landscape 16:9` : n.ratio === `3:4` ? `POTRET 3:4, sedikit lebih tinggi daripada lebar` : `PERSEGI 1:1`}). Origin kiri atas.
- Area ilustrasi: y ${i} - ${o}, x ${r} - ${a}. Pusat ilustrasi kira-kira (${n.cx}, ${n.cy}).
- Garis tanah standar di y = ${n.ground}.
- Teks narasi (subtitle) tampil DI ATAS gambar, sekitar y ${Fo(n)}. Objek, lantai, dan badan benda BOLEH lewat di belakangnya sampai bawah layar; jangan menyisakan pita kosong untuk subtitle. Yang tidak boleh ada di situ hanya tulisan lain dan titik fokus.
- ${s ? `Kanvas ini lebar dan pendek: susun adegan MENYAMPING (kiri - tengah - kanan), objek berdampingan atau berurutan dari kiri ke kanan, bukan bertumpuk ke bawah. Manfaatkan lebarnya: tokoh di kiri, objek/teks di kanan, atau sebab di kiri dan akibat di kanan.` : n.ratio === `3:4` ? `Kanvas ini potret pendek: susun adegan di tengah, boleh sedikit bertumpuk ke atas, tapi lebih pendek daripada adegan vertikal 9:16.` : `Kanvas ini persegi: susun adegan padat di tengah, jangan terlalu tinggi atau terlalu lebar.`} Ukuran objek menyesuaikan tinggi area ilustrasi (${o - i}px): objek utama sekitar ${Math.round((o - i) * 0.65)}-${Math.round((o - i) * 0.95)}px.
- Default posisi: \`s.photo\` di (${n.cx}, ${n.cy}), pusat grid isometrik (${n.cx}, ${n.cy + 130}), \`s.ground()\` di y ${n.ground}.
- Contoh kode di bawah ditulis untuk kanvas vertikal 720 x 1280. Pakai idenya, tapi HITUNG ULANG semua koordinat dan ukuran untuk kanvas ${n.W} x ${n.H}; jangan menyalin angka posisinya.`;
  return go.replace(/## Kanvas[\s\S]*?(?=\n\n## Waktu)/, c);
}
var Lo = `## Gaya = CARA menggambar, bukan ISI gambar
- Dari arahan gaya dan contoh kodenya ambil TEKNIKNYA saja: garis, isian, tekstur, palet, cahaya, kedalaman, tipografi, cara gerak, dan larangannya. Jangan menyalin objek, komposisi, atau urutan gerak contohnya.
- ISI gambar (benda, tempat, tokoh, metafora) SELALU dari narasi scene ini; benda/pemandangan yang disebut di arahan gaya hanya contoh rasa, digambar hanya kalau narasinya butuh. Tes: kalau gambarnya cocok ditempel ke video bertopik lain, isinya belum dari narasi.
- Pengecualian: tokoh/maskot tetap yang jadi identitas gaya (disebut di arahan, atau fungsi gambar tokoh di contoh kode) adalah bagian GAYA: kalau scene butuh tokoh, salin fungsi gambarnya persis, lalu atur pose, posisi, ukuran, dan geraknya.`;
var Ro = (e) =>
  Lo +
  (e
    ? '\n- Kreator sudah memilih tokoh utama: tokoh itu MENANG. Gambar dia dengan `s.person`, JANGAN pakai fungsi tokoh dari contoh gaya untuknya; dari tokoh gaya cukup tiru tekniknya (garis, warna, tekstur).'
    : ``);
var zo = `## Kerahkan kemampuan terbaikmu
- Rancang tiap scene seperti art director yang ingin videonya diingat: metafora visual orisinal untuk kalimatnya (hindari ide pertama yang paling umum: lampu untuk "ide", tangga untuk "sukses"), komposisi tak terduga (sudut, skala ekstrem, terpotong tepi, ruang kosong disengaja), dan detail kecil yang bikin menonton ulang.
- Gerakan berlapis: aksi utama, gerak sekunder (benda bereaksi, bayangan, partikel), dan puncak tepat di kata kunci. Satu dunia untuk semua scene, tapi tidak ada dua komposisi yang sama. Kode boleh panjang selama rapi dan semua posisi dihitung dari waktu.`;
function Bo(t) {
  let r = e(t.ratio),
    i = y(t.art, t.look);
  return `## Latar tempat kejadian: SET YANG HIDUP (gaya ini: kamu yang melukis)
- Engine sudah mewarnai dasar layar sesuai tema scene: ${[`paper`, `dusk`, `night`]
    .flatMap((e) => {
      let r = n(e, t);
      return r ? [`"${e}" = gradasi ${r.top} (atas) ke ${r.bottom} (bawah)`] : [];
    })
    .join(`; `)}. Itu WARNA DASAR video ini.
- Tiap scene = ADEGAN DI TEMPAT KEJADIAN yang mengikuti narasi (disebut atau tersirat). Lukis SET LENGKAP di AWAL kode, di bawah semua benda, dengan TEKNIK GAYA INI (${i.backdrop ?? `teknik yang sama dengan benda-bendanya`}): dalam ruangan dinding, lantai, pintu/jendela, 2-4 perabot khas; luar ruangan langit, tanah/jalan, latar jauh berlapis. ${i.backdropArea ?? `Set memenuhi seluruh frame (juga di bawah subtitle), sedikit MELEWATI tepi kanvas (x -80 sampai ${r.W + 80}, y -200 sampai ${r.H}) karena kamera bergerak.`} Hanya kalimat yang benar-benar abstrak boleh tanpa tempat (warna dasar + bidang besar).
- CAHAYA bercerita: sumber cahaya yang terasa (jendela, lampu, layar, matahari) dengan berkas/pendarnya (${i.light ?? `dalam teknik gaya ini, tembus pandang`}), sudut frame sedikit gelap, waktu & suasana ikut kalimat. Set BERNAPAS: 2-4 detail kecil bergerak pelan (jarum jam, tirai/daun bergoyang, debu di cahaya, uap kopi), tidak mencuri perhatian.
- KEDALAMAN: lapisan jauh pucat, tengah tempat aksi, sesekali lapisan DEPAN membingkai terpotong tepi (kusen, tiang, tanaman), paralaks kecil (jauh 2-8px). Variasikan shot: lebar, sedang, dekat.
- SATU SUASANA WARNA sepanjang video (turunan warna dasar tema + palet gaya); tempat yang sama digambar dengan susunan yang sama (salin kodenya). Set lebih pucat/kontras rendah, benda utama paling terang atau paling dekat cahaya.
- RINGAN DI HP: bidang luas pakai bentuk besar, tekstur secukupnya, bukan ratusan goresan kecil. Di belakang subtitle (y ${Fo(r)}) cukup bidang tenang tanpa pola ramai, garis tegas, atau benda kecil.`;
}
function Vo(t) {
  let n = e(t.ratio);
  return `## Kamera: KAMU sutradaranya
- Panggil \`s.kamera(keys)\` SEKALI di baris PALING AWAL kode: \`keys\` = \`[[detik, x, y, zoom], ...]\` (opsional rotasi kecil di posisi ke-5), dihaluskan antar keyframe. (x, y) = titik kanvas di TENGAH shot; zoom 1 = seluruh frame (x ${n.W / 2}, y ${n.H / 2}), 1.5-2.5 = dekat. Engine menjaga shot di dalam kanvas.
- \`s.kata("kasur")\` = detik kata itu diucapkan di scene ini: \`const k = s.kata("kasur");\` lalu keyframe \`[k - 0.3, ...]\` ke \`[k + 0.3, x, y, 1.8]\`. Kamera PINDAH KE YANG SEDANG DIBICARAKAN tepat saat diucapkan (zoom in, geser ke benda berikutnya, zoom out saat kalimat menyimpulkan), lalu TAHAN shot.
- 1-3 gerakan per scene, 0.35-0.8 dtk masing-masing; variasikan (lebar lalu masuk, dekat lalu mundur, geser antar benda); hentakan zoom 0.15-0.25 dtk hanya untuk kata kejutan. Simpan koordinat benda penting di konstanta (\`const KASUR = [200, 760];\`) dan pakai untuk keyframe & menggambarnya.
- Tempat SAMA dengan scene sebelumnya: mulai dari bidikan akhirnya. Benda yang dibidik utuh di dalam shot; teks dan subtitle tidak ikut ter-zoom.`;
}
function Ho(e, t = !0, n = 1 / 0) {
  let r = y(e.art, e.look),
    i = r.demo?.length ? r.demo.slice(0, 2).map((e) => [`demo "${e.text}"`, e.code]) : void 0,
    a = (Vt(r.id) ?? i)?.slice(0, Math.max(1, n));
  return [
    (r.finish && r.finish !== `scribble`
      ? `Kamu adalah animator motion graphics yang menulis kode JavaScript untuk menggambar satu scene animasi procedural di HTML Canvas dengan gaya ${r.label}: ${r.hint ?? ``}. Hasilnya harus terlihat profesional dan rapi, bukan coretan tangan.`
      : e.look === `scribble3d`
        ? `Kamu adalah animator motion graphics yang menulis kode JavaScript untuk menggambar satu scene animasi procedural di HTML Canvas dengan gaya SCRIBBLE 3D: objek 3D low-poly berwarna cerah, arsiran coretan tangan, garis tinta bergoyang, gerakan yang hidup.`
        : `Kamu adalah animator motion graphics yang menulis kode JavaScript untuk menggambar satu scene animasi procedural di HTML Canvas, gaya ilustrasi krayon gambar tangan (outline tinta bergoyang, isian krayon bertekstur).`) +
      Aa(e, `art`),
    r.paintsBackdrop
      ? Io(e).replace(
          `Latar, teks narasi, transisi, dan gerakan kamera sudah diurus engine - jangan digambar.`,
          'Teks narasi dan transisi diurus engine. Warna dasar latar dari engine; latar tempat kejadian boleh kamu lukis (lihat bagian Latar). KAMERA kamu yang pegang lewat `s.kamera` (lihat bagian Kamera); tanpa itu engine memberi gerak kamera bawaan.',
        )
      : Io(e),
    e.look === `scribble3d` && !Do(e) ? yo : ``,
    _o,
    e.cast ? vo : ``,
    bo,
    e.media?.length || e.promo ? Mo : ``,
    e.media?.length ? `## Foto yang tersedia\n${so(e)}` : ``,
    Oo(e),
    r.paintsBackdrop ? Bo(e) : ``,
    r.paintsBackdrop ? Vo(e) : ``,
    ...(t
      ? a
        ? a.map(
            ([e, t]) =>
              `## Contoh TEKNIK gaya ${r.label} (${e}; tiru cara menggambarnya, BUKAN isi adegannya)\n\`\`\`js\n${t}\n\`\`\``,
          )
        : [e.look === `scribble3d` ? ko : Ao, e.look === `scribble3d` ? jo : ``]
      : []),
    Co,
  ].filter(Boolean).join(`

`);
}
function Uo(e, t) {
  if (!e.captionCurve) return ``;
  let n = e.text.split(/\s+/).filter(Boolean),
    r = jt(e, t);
  return `
- Waktu kata diucapkan (detik dari awal scene): ${n.map((e, t) => `${e} ${Math.max(0, r[t]).toFixed(1)}`).join(` · `)}`;
}
function Wo(t, n) {
  let r = t.photo ? n.media?.find((e) => e.id === t.photo) : void 0;
  if (!r) return ``;
  let i = Wt(r.id, n.ratio),
    a = e(n.ratio);
  if (r.kind === `project`) {
    let e = Math.round(i.y - i.h / 2 - 20),
      t = Math.round(i.y + i.h / 2 + 20);
    return `
- VIDEO HASIL: "${r.id}" (${r.label}) sudah diputar engine di dalam mockup HP yang melayang di tengah, kira-kira x ${Math.round(i.x - i.w / 2 - 20)}-${Math.round(i.x + i.w / 2 + 20)}, y ${e}-${t}. JANGAN menggambar HP atau video lagi dan jangan menutupi layarnya. Kodemu meramaikan sekelilingnya: label/\`s.tag\` di kiri-kanan atau atas HP (mis. "HASILNYA", "OTOMATIS", "TANPA EDIT"), panah coretan ke layar HP, sparkle, burst, ikon kecil yang mengorbit, tanda centang. Elemen di kiri dan kanan HP muat di x ${a.art[0]}-${Math.round(i.x - i.w / 2 - 30)} dan x ${Math.round(i.x + i.w / 2 + 30)}-${a.art[2]}.`;
  }
  let o = Math.round(i.y - i.h / 2 - 20),
    s = Math.round(i.y + i.h / 2 + 20),
    c = Math.round(i.x - i.w / 2 - 20),
    l = Math.round(i.x + i.w / 2 + 20);
  return `
- FOTO: "${r.id}" (${r.label.trim() || `foto kreator`}) digambar engine sebagai kartu foto berbingkai yang melayang dan bergoyang pelan, kira-kira di kotak x ${c}-${l}, y ${o}-${s} (pusat ${i.x}, ${i.y}), DI ATAS gambar kodemu. Latar dan set boleh tetap dilukis penuh, tapi apa pun yang kamu taruh di dalam kotak itu akan tertutup foto. JANGAN menggambar foto itu lagi. Kodemu menghidupkan sekelilingnya: judul atau \`s.tag\` di atas (y < ${Math.max(a.art[1] + 20, o)}) atau di bawah foto (y ${s}-${a.art[3] + 20}), panah coretan yang menunjuk ke tepi foto, stiker/label kecil miring yang menempel di sudut foto, objek 3D kecil, sparkle, dan burst di pinggir. Label dan stiker yang "menempel" di foto taruh tepat di luar tepi bingkai, karena bagian di dalam kotak tertutup foto.`;
}
function Go(e, t, n) {
  return `### SCENE ${t}
- Teks narasi: "${e.text}"
- Visual: ${e.visual || `(bebas, sesuaikan dengan teks)`}
- Tema latar: ${e.theme}${to(e.theme, n) ? ` = ${to(e.theme, n)}; pilih warna objek yang kontras dengan latar ini` : ``}
- Durasi: ${e.duration} detik (gerakan harus mengisi seluruh durasi ini)${qo(e.duration)}${Uo(e, n)}${Wo(e, n)}${Ko(e, n)}`;
}
function Ko(e, t) {
  if (!t.cast || t.character?.look?.stick) return ``;
  let n = A(`${e.text} ${e.visual ?? ``}`);
  return n.length
    ? `
- Pemeran (kalau tampil): ${n.map((e) => `${e} = \`who: "${e}"\``).join(`, `)}. Tulis \`who\` ini PERSIS setiap kali orangnya digambar.`
    : ``;
}
function qo(e) {
  return e < 2.6
    ? `
- Scene SINGKAT: satu objek utama yang langsung terbaca, masuk tegas di 0-0.25 dtk, satu aksen (pop/burst/centang) di sekitar 50-70% durasi, lalu gerak halus sampai habis. JANGAN rangkaian gerakan bertahap atau banyak objek yang muncul bergantian: tidak akan sempat terlihat.`
    : e > 8
      ? `
- Scene PANJANG: bangun dalam 3-5 tahap yang tersebar sampai ±85% durasi (objek utama muncul, detail menyusul, ada perubahan atau puncak, lalu penutup), ikuti kalimat yang sedang diucapkan. Di sela tahap tetap ada gerak halus (melayang, bernapas, kamera pelan); tidak boleh diam lama.`
      : ``;
}
function Jo(e, t, n) {
  if (!n || !va(t)) return;
  let r = _a(t),
    i = new Set(e.map((e) => e.n - 1)),
    a = (e) => i.has(e),
    o = Ca(n, a);
  if (o) return { world: o, set: r };
  if (!wa(n, a)) return { set: r, script: n.map((e, t) => ({ n: t + 1, text: e.text, visual: e.visual })) };
}
var Yo = `Kode bersama ini DITEMPEL OTOMATIS oleh aplikasi di depan setiap scene, jadi objeknya pasti sama persis di seluruh video. Aturan ini menggantikan perintah "salin world di semua scene" dalam arahan gaya.`;
var Xo =
  'Aplikasi menempel blok DUNIA ini OTOMATIS di depan kode setiap scene, jadi tempatnya pasti SAMA PERSIS di seluruh video (blok dan kode scene jadi satu body fungsi: `s`, `ctx`, dan semua nama di blok terlihat di scene).';
var Zo =
  'Kode tiap scene: baris PERTAMA `// tempat: kamar` (nama tempatnya, atau `// tempat: -` kalau tanpa tempat), lalu `s.kamera(...)`, lalu panggil set tempatnya (mis. `kamar();`), lalu benda, tokoh, dan aksi scene itu. JANGAN mendeklarasikan ulang nama apa pun dari blok DUNIA (tanpa const/let/function untuk nama yang sama).\nSATU DUNIA, SATU SHOT: dua scene berurutan dengan `// tempat:` yang sama tampil TANPA transisi, seperti satu shot panjang. Karena itu keyframe PERTAMA `s.kamera` scene itu = keyframe TERAKHIR scene sebelumnya (x, y, zoom sama persis), lalu kamera bergerak ke bagian tempat yang sedang dibicarakan. Benda yang sudah ada di tempat itu tetap di posisinya (pakai konstanta posisi dari blok DUNIA). Ganti tempat = engine memberi transisi biasa.';
function Qo(e) {
  return `
## Dunia video ini: tulis SEKALI untuk seluruh video
${Xo}
Sebelum scene pertama, tulis blok yang diawali \`${ma}\` dan diakhiri \`${ha}\`, berisi HANYA definisi (tidak menggambar apa pun, tanpa \`s.sfx\`, tanpa \`s.kamera\`):
- Kelompokkan naskah lengkap di bawah menurut TEMPAT kejadian (kalimat berurutan yang terjadi di tempat yang sama = satu tempat; kalimat yang benar-benar abstrak boleh tanpa tempat). Biasanya 1-3 tempat per video.
- Untuk tiap tempat SATU fungsi yang melukis SET LENGKAP-nya sesuai bagian Latar (dinding/langit, lantai/tanah, perabot, cahaya, detail yang bergerak dengan \`s.t\`), mis. \`const kamar = () => { ... };\`. Rancang tempatnya cukup luas dan kaya supaya kamera bisa menjelajah ke beberapa bagiannya di scene-scene berbeda.
- Konstanta POSISI benda penting tiap tempat, untuk dibidik kamera dan untuk menaruh benda, mis. \`const KAMAR = { kasur: [190, 820], meja: [530, 790], jendela: [520, 380] };\`.
- Helper teknik gaya (lembar kertas, goresan, warna) yang dipakai semua scene.
${Zo}
Naskah lengkap:
${e.map((e) => `${e.n}. "${e.text}"${e.visual ? ` (visual: ${e.visual})` : ``}`).join(`
`)}
`;
}
function $o(e, t) {
  let n = t?.code ? ba(t.code) : ``;
  return `
## Dunia video ini: SUDAH ADA, jangan ditulis ulang
${Xo}
Pakai fungsi tempat, konstanta posisi, dan helper di blok ini; JANGAN menulis ulang atau mengubahnya, dan jangan menulis blok DUNIA baru. Tempat yang belum ada di blok ini: lukis langsung di kode scene dengan helper yang sama.
\`\`\`js
${e}
\`\`\`
${Zo}
${
  n
    ? `
## Kode scene sebelumnya (untuk menyambung shot)
Kalau tempat scene pertamamu sama dengan \`// tempat:\` di kode ini, mulai \`s.kamera\`-mu dari keyframe TERAKHIR-nya.
\`\`\`js
${n}
\`\`\`
`
    : ``
}`;
}
function es(e, t) {
  return t
    ? Qo(e)
    : `
## Kode bersama: tulis SEKALI untuk seluruh video
${Yo}
Tulis dulu blok kode bersama: semua helper 3D, \`world(st, yaw)\`, \`aim\`, \`move\`, \`shoot\`, \`toScreen\`, helper judul dan meteran, warna, dan kamera bernama. Isinya hanya definisi: tidak menggambar apa pun dan tanpa \`s.sfx\`.
\`world\` harus sudah memuat SEMUA bagian yang dibutuhkan SELURUH video, termasuk scene yang belum ditulis sekarang, dan tiap perubahannya diatur lewat \`st\`. Lihat naskah lengkapnya:
${e.map((e) => `${e.n}. "${e.text}"${e.visual ? ` (visual: ${e.visual})` : ``}`).join(`
`)}

Kode tiap scene di bawah tidak boleh menulis ulang apa pun dari blok ini: cukup \`const st = ...\`, kamera scene itu, \`shoot(...)\`, tulisan, dan \`s.sfx\`.
`;
}
function ts(e, t, n) {
  if (n) return $o(e, t);
  let r = t?.code ? ba(t.code) : ``;
  return `
## Kode bersama: SUDAH ADA, jangan ditulis ulang
${Yo}
Pakai apa yang ada di blok ini, dan JANGAN menulis ulang atau mengubah \`world\` maupun helper lainnya. Kalau butuh benda tambahan yang tidak ada, gambar di kode scene setelah \`shoot(...)\` memakai helper yang tersedia, dengan warna dan garis yang sama.
\`\`\`js
${e}
\`\`\`
${
  r
    ? `
## Kode scene sebelumnya (hanya untuk menyambung)
Mulai kamera scene pertamamu dari kamera AKHIR kode ini (lihat komentar \`// kamera: ... -> ...\`), dengan keadaan \`st\` yang sama supaya gambarnya menyambung tanpa loncatan.
\`\`\`js
${r}
\`\`\`
`
    : ``
}`;
}
function ns(e, t) {
  return !y(t.art, t.look).continuous || !e?.code
    ? ``
    : `
## Kode scene sebelumnya (shot bersambung)
Ini kode scene tepat sebelum kelompok ini. SALIN fungsi \`world\` dan semua helper gambarnya PERSIS dari sini (bentuk, ukuran, warna, koordinat dunia tidak boleh berubah), dan mulai kamera scene pertamamu dari kamera AKHIR kode ini (lihat komentar \`// kamera: ... -> ...\` di baris awalnya), supaya gambar menyambung tanpa loncatan.
\`\`\`js
${e.code.trim()}
\`\`\`
`;
}
function ms(e) {
  let t = e(2);
  for (let n = 1; n >= 1 && !oa(t); n--) t = e(n);
  return t;
}
function gs(e, t, n, r, i) {
  let a = t?.visual,
    o = Jo(e, n, r);
  return `${Ho(n, !o?.world, i)}

${zo}

## Tugas
Tulis kode animasi untuk ${e.length} scene berikut. ${o ? 'Kode tiap scene melihat `s`, `ctx`, dan kode bersama.' : 'Setiap scene berdiri sendiri (kode tiap scene hanya bisa melihat `s` dan `ctx`).'} Variasikan gerakan dan komposisi antar scene.
${a ? `Scene sebelum kelompok ini: ${a} (jaga kesinambungan, jangan diulang persis).\n` : ``}${o?.world ? ts(o.world, t, o.set) : o?.script ? es(o.script, o.set) : ns(t, n)}
${e.map(({ scene: e, n: t }) => Go(e, t, n)).join(`

`)}

## Format jawaban (penting)
Tulis SEMUA scene di dalam SATU blok kode \`\`\`js saja, supaya bisa disalin sekali klik. Pisahkan tiap scene dengan baris penanda persis seperti ini:

\`\`\`js
${o?.script ? `${ma}\n// ...${o.set ? `set tiap tempat, konstanta posisi, helper gaya` : `kode bersama`}...\n${ha}\n\n` : ``}${e.map(
    ({ n: e }) => `// ===== SCENE ${e} =====\n// ...kode scene ini...`,
  ).join(`

`)}
\`\`\`

Jangan memecah jawaban menjadi beberapa blok kode. Pakai nomor scene persis seperti di atas. ${Pa}`.replace(
    /\n{3,}/g,
    `

`,
  );
}
function ws() {
  return `## Gaya animasi baru (kamu art director, bebas penuh)
Rancang SATU gaya visual BARU khusus untuk video ini, yang paling kuat untuk ide, "Gaya visual" ide terpilih, dan catatan kreator. Setiap scene nanti dilukis bebas dengan Canvas 2D asli di seluruh layar (gradasi, cahaya, bayangan, transparansi, pola, tipografi, partikel, apa saja yang bisa dibuat dengan kode), jadi kamu TIDAK terikat gaya, finishing, atau tokoh bawaan aplikasi. Kamu juga yang menentukan tempo, desain subtitle, dan cara pergantian scene.
Gaya bawaan aplikasi ini (JANGAN mirip satu pun): ${F()
    .filter((e) => !e.id.startsWith(`custom:`))
    .map((e) => e.label)
    .join(`, `)}. Hindari terutama coretan/scribble, krayon, sketsa tangan, garis bergoyang, dan arsiran.
Batas: tanpa foto atau gambar dari luar (semua dilukis kode), dan setiap orang/tokoh WAJIB faceless (kepala polos tanpa mata, alis, hidung, mulut).
Isi field "newStyle":
- "name": nama gaya singkat (1-3 kata).
- "prompt": "kitab gaya" untuk animator, 6-10 kalimat, bahasa Indonesia, konkret: [teknik visual & bentuk objek] + [pencahayaan, kedalaman, tekstur] + [palet dengan kode hex] + [komposisi/kamera] + [cara gerak & tempo] + [desain subtitle: font sistem, warna, panel/outline, cara kata muncul, sorotan kata kunci; TANPA ukuran huruf atau lebar, karena itu diatur kreator] + [cara masuk/keluar tiap scene] + [cara menggambar tokoh faceless]. Sebutkan juga yang HARUS dihindari.
- "colors": 3 warna hex khas gaya ini.
- "pace": "energik" atau "santai", yang paling cocok dengan gaya dan isinya.
Field "background" jadi warna dasar gaya ini (dipakai saat scene belum digambar): rancang selaras. Tulis setiap "visual" dalam gaya baru ini.`;
}
export { ho, ao, gs, ms, Oi, zi, Ui };
export { y as resolveStyle };
