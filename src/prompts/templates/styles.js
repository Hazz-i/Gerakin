import extra from '../../data/extra-styles.json' with { type: 'json' };
var de = new Map();
var fe = new Map();
var he = null;
var ge = null;
function be(e, t) {
  if (he) {
    let t = he.get(e);
    return t ? { src: t, w: t.naturalWidth, h: t.naturalHeight, live: !1 } : void 0;
  }
  let n = de.get(e);
  if (n) return { src: n, w: n.naturalWidth, h: n.naturalHeight, live: !1 };
  let r = fe.get(e);
  if (!r || !ge) return;
  let i = r.scenes.reduce((e, t) => e + t.duration, 0) || 1,
    a = ((((r.start ?? 0) + (t ?? 0)) % i) + i) % i;
  if (t !== void 0 && a !== r.last) {
    let e = r.canvas.getContext(`2d`);
    (e.setTransform(0.5, 0, 0, 0.5, 0, 0), e.clearRect(0, 0, 720, 1280), (he = r.photos));
    try {
      ge(e, r.scenes, a, void 0, r.style);
    } catch {
    } finally {
      he = null;
    }
    r.last = a;
  }
  return { src: r.canvas, w: r.canvas.width, h: r.canvas.height, live: !0 };
}
var we = [
  [`stand`, `berdiri`],
  [`wave`, `melambai`],
  [`walk`, `berjalan`],
  [`run`, `berlari`],
  [`jump`, `melompat girang`],
  [`cheer`, `bersorak, dua tangan ke atas`],
  [`fist`, `kepalkan tangan ke atas, semangat`],
  [`clap`, `bertepuk tangan`],
  [`dance`, `berjoget`],
  [`open`, `merentangkan tangan, menyambut / lega`],
  [`point`, `menunjuk`],
  [`reach`, `meraih ke atas (mimpi, target)`],
  [`hold`, `memegang / menyodorkan sesuatu di depan dada`],
  [`phone`, `main HP sambil menunduk (HP-nya digambar otomatis)`],
  [`think`, `berpikir, tangan di dagu`],
  [`shrug`, `angkat bahu, bingung / masa bodoh`],
  [`hips`, `tangan di pinggang, percaya diri / kesal`],
  [`headache`, `memegang kepala, pusing / stres`],
  [`cover`, `menutup muka, malu / menangis`],
  [`scared`, `kaget / takut, tangan di depan muka`],
  [`shout`, `berteriak, tangan di mulut`],
  [`sad`, `lesu, kepala tertunduk`],
  [`bow`, `membungkuk, minta maaf / hormat`],
  [`pray`, `berdoa`],
  [`sit`, `duduk`],
  [`walksad`, `berjalan lesu, kepala tertunduk`],
  [`strut`, `berjalan percaya diri, dada tegak`],
  [`tiptoe`, `mengendap-endap berjinjit`],
  [`climb`, `memanjat, kedua tangan bergantian ke atas`],
  [`push`, `mendorong benda berat ke depan`],
  [`pull`, `menarik tali sekuat tenaga`],
  [`hammer`, `memukul dengan palu (palunya digambar otomatis)`],
  [`dig`, `menggali dengan sekop (sekopnya digambar otomatis)`],
  [`sweep`, `menyapu (sapunya digambar otomatis)`],
  [`lift`, `angkat barbel ke atas kepala (barbelnya digambar otomatis)`],
  [`carry`, `berjalan membawa kardus (kardusnya digambar otomatis)`],
  [`read`, `membaca buku (bukunya digambar otomatis)`],
  [`write`, `mencatat di papan jalan (papannya digambar otomatis)`],
  [`drink`, `minum dari gelas (gelasnya digambar otomatis)`],
  [`throw`, `melempar bola (bolanya digambar otomatis)`],
  [`kick`, `menendang ke depan`],
  [`punch`, `meninju bergantian`],
  [`catch`, `menangkap sesuatu dari atas`],
  [`nod`, `mengangguk setuju`],
  [`stop`, `tangan ke depan, stop / menolak`],
  [`salute`, `hormat`],
  [`thumbs`, `acungkan jempol`],
  [`crossarms`, `melipat tangan di dada`],
  [`chest`, `tangan di dada, tulus / berterima kasih`],
  [`listen`, `tangan di telinga, mendengarkan`],
  [`look`, `tangan di atas mata, mencari / melihat jauh`],
  [`hush`, `telunjuk di mulut, jangan berisik`],
  [`whisper`, `berbisik, tangan di samping mulut`],
  [`handshake`, `mengulurkan tangan, bersalaman`],
  [`give`, `menyerahkan kado (kadonya digambar otomatis)`],
  [`receive`, `menadahkan dua tangan, menerima / meminta`],
  [`idea`, `telunjuk ke atas, dapat ide`],
  [`explain`, `menjelaskan dengan dua tangan`],
  [`present`, `menunjuk ke papan atau layar di atas`],
  [`angry`, `marah, tangan mengepal dan badan bergetar`],
  [`laugh`, `tertawa, memegang perut`],
  [`sigh`, `menghela napas, bahu turun`],
  [`tired`, `kelelahan, membungkuk dengan tangan di lutut`],
  [`facepalm`, `menepuk dahi, menyesal`],
  [`flex`, `pamer otot, merasa kuat`],
  [`proud`, `bangga, dada busung dan tangan di pinggang`],
  [`wipe`, `mengusap keringat di dahi`],
  [`yawn`, `menguap, mengantuk`],
  [`stretch`, `peregangan, dua tangan ke atas`],
  [`nervous`, `gugup, tangan saling meremas`],
  [`crouch`, `jongkok`],
  [`kneel`, `berlutut satu kaki`],
  [`sitthink`, `duduk sambil berpikir`],
  [`sitsad`, `duduk sedih, kepala di tangan`],
  [`sleep`, `tertidur sambil duduk`],
  [
    `lie`,
    `tidur berbaring telentang di kasur/lantai: (x, y) = titik tengah badan DI PERMUKAAN kasur/lantai, kepala di sisi belakang (facing 1 = kepala di kiri, taruh bantal di sana), panjang badan ±size`,
  ],
  [
    `liethink`,
    `berbaring melamun / tidak bisa tidur, tangan di perut, satu lutut ditekuk; (x, y) seperti lie`,
  ],
  [`sittype`, `duduk mengetik di laptop (laptopnya digambar otomatis)`],
  [`ride`, `naik motor atau sepeda, badan condong dan dua tangan memegang stang`],
  [`behind`, `tangan bertaut di belakang punggung, menatap jauh (paling bagus dari belakang)`],
  [`skyward`, `menatap ke langit, kepala mendongak (paling bagus dari belakang)`],
  [`pockets`, `tangan di saku, santai (bagus dari belakang)`],
  [`laptop`, `duduk menghadap depan sambil mengetik di laptop di pangkuan (laptopnya digambar otomatis)`],
  [`you`, `menunjuk ke penonton`],
  [`love`, `tangan membentuk hati di depan dada`],
  [`selfhug`, `memeluk diri sendiri`],
  [`hot`, `kepanasan, mengipas wajah`],
  [`music`, `menikmati musik, tangan di telinga`],
  [`yes`, `tinju ditarik ke bawah, yes!`],
  [`gasp`, `kaget, dua tangan menutup mulut`],
  [`beckon`, `memanggil dengan tangan`],
  [`count`, `menghitung dengan jari`],
  [`okay`, `tanda OK dengan jari`],
  [`peace`, `tanda damai (jari V)`],
  [`pointdown`, `menunjuk ke bawah`],
  [`scratch`, `menggaruk kepala, bingung`],
  [`invite`, `mempersilakan`],
  [`watch`, `melihat jam tangan, terlambat`],
  [`call`, `menelepon (HP-nya digambar otomatis)`],
  [`selfie`, `swafoto (HP-nya digambar otomatis)`],
  [`camera`, `memotret (kameranya digambar otomatis)`],
  [`cash`, `menghitung uang (uangnya digambar otomatis)`],
  [`eat`, `makan pakai sendok (mangkuknya digambar otomatis)`],
  [`stir`, `mengaduk panci (pancinya digambar otomatis)`],
  [`paint`, `mengecat dinding dengan roller (rollernya digambar otomatis)`],
  [`water`, `menyiram tanaman (gemboranya digambar otomatis)`],
  [`fish`, `memancing (jorannya digambar otomatis)`],
  [`guitar`, `main gitar (gitarnya digambar otomatis)`],
  [`speech`, `pidato pakai mikrofon (miknya digambar otomatis)`],
  [`drive`, `menyetir mobil, duduk (setirnya digambar otomatis)`],
  [`shop`, `berjalan menenteng belanjaan (tasnya digambar otomatis)`],
  [`umbrella`, `memegang payung (payungnya digambar otomatis)`],
  [`inspect`, `memeriksa dengan kaca pembesar (kacanya digambar otomatis)`],
  [`board`, `menulis di papan (spidolnya digambar otomatis)`],
  [`knock`, `mengetuk pintu`],
  [`pickup`, `memungut sesuatu dari lantai`],
  [`skip`, `lompat tali (talinya digambar otomatis)`],
  [`jumpingjack`, `lompat bintang`],
  [`squat`, `squat olahraga`],
  [`balance`, `berdiri satu kaki, menjaga keseimbangan`],
  [`march`, `berjalan baris-berbaris`],
  [`sidebend`, `peregangan menyamping`],
  [`golf`, `bersiap memukul bola golf (stiknya digambar otomatis)`],
  [`curl`, `angkat dumbel (dumbelnya digambar otomatis)`],
  [`highfive`, `tos, high five`],
  [`dab`, `gaya dab`],
  [`stomp`, `menghentak kaki, kesal`],
  [`lean`, `bersandar santai`],
  [`takbir`, `takbir, tangan di samping telinga`],
  [`ruku`, `rukuk`],
  [`sujud`, `sujud`],
  [`tahiyat`, `duduk tahiyat`],
  [`meditate`, `duduk bersila, meditasi`],
];
var mn = (e, t = [], n) => ({
  m: { set: `m-set-${e}`, acc: t.map((e) => `m-acc-${e}`), shoes: n && `m-shoes-${n}` },
  f: {
    set: `f-set-${e}`,
    acc: t.map((e) => `f-acc-${e}`),
    shoes: n && `f-shoes-${n === `pantofel` ? `loafers` : n}`,
  },
});
var hn = {
  dokter: mn(`dokter`, [`stetoskop`], `loafers`),
  perawat: mn(`perawat`, [], `slipon`),
  polisi: mn(`polisi`, [`dinas`], `boots`),
  tni: mn(`tni`, [`baret`], `boots`),
  pemadam: mn(`pemadam`, [`helmpemadam`], `boots`),
  chef: mn(`chef`, [`koki`], `slipon`),
  asn: mn(`asn`, [`idcard`], `pantofel`),
  satpam: mn(`satpam`, [`dinas`], `boots`),
  proyek: mn(`proyek`, [`helmproyek`], `boots`),
  mekanik: mn(`mekanik`, [], `boots`),
  petani: mn(`petani`, [`caping`], `sandal`),
  kurir: mn(`kurir`, [`topi`], `sneakers`),
  barista: mn(`barista`, [], `sneakers`),
  hakim: mn(`toga`, [], `pantofel`),
  wisuda: mn(`wisuda`, [`toptoga`], `pantofel`),
  pilot: {
    m: { set: `m-set-pilot`, acc: [`m-acc-dinas`], shoes: `m-shoes-pantofel` },
    f: { set: `f-set-pramugari`, shoes: `f-shoes-heels` },
  },
  pramugari: {
    m: { set: `m-set-pilot`, acc: [`m-acc-dinas`], shoes: `m-shoes-pantofel` },
    f: { set: `f-set-pramugari`, shoes: `f-shoes-heels` },
  },
  bola: {
    m: { set: `m-set-bola`, shoes: `m-shoes-running` },
    f: { top: `f-top-kaos`, bottom: `f-bottom-jogger`, shoes: `f-shoes-running` },
  },
  olahraga: {
    m: { set: `m-set-training`, shoes: `m-shoes-running` },
    f: { top: `f-top-hoodie`, bottom: `f-bottom-jogger`, shoes: `f-shoes-running` },
  },
  siswa: {
    m: { set: `m-set-sma`, shoes: `m-shoes-sneakers` },
    f: { set: `f-set-sma`, shoes: `f-shoes-sneakers` },
  },
  kantor: {
    m: { top: `m-top-kemeja`, bottom: `m-bottom-bahan`, acc: [`m-acc-idcard`], shoes: `m-shoes-pantofel` },
    f: { top: `f-top-blazer`, bottom: `f-bottom-span`, acc: [`f-acc-idcard`], shoes: `f-shoes-loafers` },
  },
  bos: {
    m: { set: `m-set-setelanjas`, shoes: `m-shoes-pantofel` },
    f: { top: `f-top-blazer`, bottom: `f-bottom-bahan`, shoes: `f-shoes-heels` },
  },
  guru: {
    m: { top: `m-top-batik`, bottom: `m-bottom-bahan`, shoes: `m-shoes-pantofel` },
    f: { top: `f-top-tunikbatik`, bottom: `f-bottom-span`, shoes: `f-shoes-loafers`, hijab: !0 },
  },
  ustadz: {
    m: { set: `m-set-jubah`, acc: [`m-acc-peci-haji`], shoes: `m-shoes-sandal` },
    f: { set: `f-set-gamis`, shoes: `f-shoes-sandal`, hijab: !0 },
  },
  santri: {
    m: { top: `m-top-koko`, bottom: `m-bottom-sarung`, acc: [`m-acc-peci`], shoes: `m-shoes-sandal` },
    f: { set: `f-set-gamis`, shoes: `f-shoes-sandal`, hijab: !0 },
  },
  pedagang: {
    m: { top: `m-top-kaos`, bottom: `m-bottom-pendekkain`, acc: [`m-acc-topi`], shoes: `m-shoes-sandal` },
    f: { top: `f-top-kaos`, bottom: `f-bottom-batik`, shoes: `f-shoes-sandal` },
  },
  pelayan: mn(`barista`, [], `sneakers`),
  tukang: mn(`proyek`, [`helmproyek`], `boots`),
  nelayan: {
    m: { top: `m-top-kaos`, bottom: `m-bottom-pendek`, acc: [`m-acc-caping`], shoes: `m-shoes-sandal` },
    f: { top: `f-top-kaos`, bottom: `f-bottom-kulot`, acc: [`f-acc-caping`], shoes: `f-shoes-sandal` },
  },
};
var _n = Object.keys(hn);
var Tn = [
  [`ayah`, /\b(ayah|bapak|bapa|papa|papah|abi|abah|bokap)(ku|mu|nya)?\b/],
  [`ibu`, /\b(ibu|mama|mamah|umi|bunda|nyokap|emak|mak)(ku|mu|nya)?\b/],
  [`kakek`, /\b(kakek|opa|mbah kakung|engkong)(ku|mu|nya)?\b/],
  [`nenek`, /\b(nenek|oma|mbah putri|eyang putri)(ku|mu|nya)?\b/],
  [`kakak`, /\b(kakak|abang|kak)(ku|mu|nya)?\b/],
  [`adik`, /\b(adik|adek)(ku|mu|nya)?\b/],
  [`suami`, /\bsuami(ku|mu|nya)?\b/],
  [`istri`, /\bistri(ku|mu|nya)?\b/],
  [`anak`, /\banak(ku|mu)\b/],
  [`paman`, /\b(paman|om|pakde)(ku|mu|nya)?\b/],
  [`tante`, /\b(tante|bibi|budhe)(ku|mu|nya)?\b/],
  [`sahabat`, /\b(sahabat|teman|temen)(ku|mu|nya)?\b/],
  [`guru`, /\bguru(ku|mu|nya)?\b/],
  [`bos`, /\b(bos|atasan)(ku|mu|nya)?\b/],
];
function En(e) {
  let t = e.toLowerCase();
  return Tn.filter(([, e]) => e.test(t)).map(([e]) => e);
}
var Zn = { male: `laki-laki`, female: `perempuan` };
var ya = {
  '9:16': {
    ratio: `9:16`,
    W: 720,
    H: 1280,
    cx: 360,
    cy: 470,
    art: [40, 120, 680, 800],
    ground: 760,
    capY: 1010,
    capBand: [900, 1130],
    capScale: 1,
    capWidth: 1,
    zoom: 1.06,
    floor: 940,
  },
  '16:9': {
    ratio: `16:9`,
    W: 1280,
    H: 720,
    cx: 640,
    cy: 285,
    art: [60, 40, 1220, 510],
    ground: 470,
    capY: 615,
    capBand: [545, 700],
    capScale: 0.8,
    capWidth: 1.6,
    zoom: 1.05,
    floor: 535,
  },
  '1:1': {
    ratio: `1:1`,
    W: 960,
    H: 960,
    cx: 480,
    cy: 345,
    art: [40, 60, 920, 640],
    ground: 600,
    capY: 785,
    capBand: [690, 890],
    capScale: 0.9,
    capWidth: 1.25,
    zoom: 1.05,
    floor: 675,
  },
  '3:4': {
    ratio: `3:4`,
    W: 768,
    H: 1024,
    cx: 384,
    cy: 380,
    art: [36, 70, 732, 700],
    ground: 660,
    capY: 860,
    capBand: [770, 960],
    capScale: 0.9,
    capWidth: 1.05,
    zoom: 1.05,
    floor: 755,
  },
};
var ba = (e) => ya[e ?? `9:16`] ?? ya[`9:16`];
var xa = ya[`9:16`];
function Sa(e, t) {
  let n = xa;
  ((xa = ba(e)), (H = xa.W), (U = xa.H));
  try {
    return t();
  } finally {
    ((xa = n), (H = n.W), (U = n.H));
  }
}
function Va(e, t) {
  return t === `crayon` ? e !== `paper` : e === `night`;
}
function eo(e) {
  if (!e) return {};
  let [t, n, r] = e.split(`|`);
  return { mood: t || void 0, place: n || void 0, weather: r || void 0 };
}
var to = {
  semangat: { hue: 22, sat: 0.15 },
  tenang: { hue: 188, sat: -0.1 },
  sedih: { hue: 222, sat: -0.25 },
  cinta: { hue: 345, sat: 0.1 },
  uang: { hue: 140, sat: 0.05 },
  religi: { hue: 158, sat: 0 },
  ilmu: { hue: 250, sat: 0.05 },
  sehat: { hue: 100, sat: 0.12 },
};
var G = (e, t, n, r, i, a) => ({ name: e, top: t, bottom: n, pattern: r, mark: i, dark: a });
var lo = [
  `lentera`,
  `nurmalam`,
  `garisemas`,
  `kotamalam`,
  `kapurmalam`,
  `hitunghari`,
  `meteran`,
  `sinar`,
  `petang`,
  `diari`,
  `relief`,
  `simulasi`,
  `sobekan`,
  `maket`,
  `andai`,
  `coretan`,
  `robekan`,
  `pelita`,
  `kios`,
  `situs`,
];
var po = [
  {
    id: `senja`,
    name: `senja hangat`,
    wall: `#d8c7ad`,
    wood: `#7a5638`,
    floor: `#b4a184`,
    cool: `#56666b`,
    accent: `#e8743b`,
    ink: `#3a2a20`,
    light: `cahaya sore keemasan yang hangat`,
    bg: { paper: [`#e6d8bf`, `#d4c2a3`], dusk: [`#e9c9a4`, `#cfa982`], night: [`#2b2a3a`, `#1b1a26`] },
  },
  {
    id: `pagi`,
    name: `pagi teduh`,
    wall: `#c9d3c0`,
    wood: `#8a6a4a`,
    floor: `#b9b39a`,
    cool: `#4f7a7a`,
    accent: `#e2b84b`,
    ink: `#2f3a33`,
    light: `cahaya pagi putih kehijauan yang lembut, bayangan pendek`,
    bg: { paper: [`#dfe5d6`, `#c7d0bd`], dusk: [`#e6dcb8`, `#cdc39b`], night: [`#24302e`, `#161e1d`] },
  },
  {
    id: `hujan`,
    name: `hujan biru`,
    wall: `#b9c3cc`,
    wood: `#6b5a4e`,
    floor: `#9aa3a8`,
    cool: `#3d4f63`,
    accent: `#f2c14e`,
    ink: `#263240`,
    light: `cahaya mendung kebiruan, rintik hujan di jendela, lampu bohlam kuning hangat yang kontras`,
    bg: { paper: [`#cdd5dc`, `#b3bdc6`], dusk: [`#b8bfcc`, `#9aa3b4`], night: [`#1f2633`, `#121722`] },
  },
  {
    id: `mawar`,
    name: `mawar pudar`,
    wall: `#e3c9c1`,
    wood: `#7d5a50`,
    floor: `#c4a99c`,
    cool: `#6e5470`,
    accent: `#c8614a`,
    ink: `#3b2830`,
    light: `cahaya lembut kemerahan seperti menjelang magrib`,
    bg: { paper: [`#ecd6ce`, `#d9bcb2`], dusk: [`#e6bfae`, `#c99c8c`], night: [`#2e2430`, `#1d1720`] },
  },
  {
    id: `sepia`,
    name: `sepia kenangan`,
    wall: `#b8a98c`,
    wood: `#58432c`,
    floor: `#8c7a5c`,
    cool: `#5c5446`,
    accent: `#9c3d2e`,
    ink: `#2e2418`,
    light: `cahaya redup kecokelatan seperti foto lama yang pudar, sedikit berbutir, vinyet tebal`,
    bg: { paper: [`#c4b597`, `#a99878`], dusk: [`#bda686`, `#9e8768`], night: [`#28221a`, `#17130e`] },
  },
  {
    id: `tropis`,
    name: `tropis`,
    wall: `#d6d2a6`,
    wood: `#7a5a36`,
    floor: `#a89f6e`,
    cool: `#5e7d4a`,
    accent: `#d9a02b`,
    ink: `#34301c`,
    light: `cahaya siang terik yang tersaring daun, bayangan dedaunan di dinding`,
    bg: { paper: [`#e1dcb2`, `#c9c393`], dusk: [`#e2c98f`, `#c6a96c`], night: [`#1f2a22`, `#121a15`] },
  },
];
var mo = {
  senja: `sore hari, pulang, kehangatan keluarga, nostalgia ringan`,
  pagi: `pagi hari, awal baru, harapan, segar`,
  hujan: `hujan, mendung, sedih, sepi, malam yang dingin`,
  mawar: `haru, kasih sayang, momen lembut, menjelang magrib`,
  sepia: `kilas balik, masa lalu, kenangan`,
  tropis: `siang terik di luar ruangan, taman, sawah, pantai, ceria`,
};
var ho = (e) => po.find((t) => t.id === e) ?? po[0];
function vo(e, t) {
  if (e.id !== `cerita` || !t) return e.direction;
  let n = ho(t),
    r = po
      .map(
        (e) =>
          `"${e.name}" (${mo[e.id]}: bidang ${e.wall}, kayu ${e.wood}, dasar ${e.floor}, sejuk ${e.cool}, aksen ${e.accent}, garis ${e.ink}; ${e.light})`,
      )
      .join(`; `);
  return e.direction
    .replace(
      /isian rata warna hangat yang kalem \(krem #d8c7ad, kayu #7a5638, lantai #b4a184, abu biru #56666b, aksen oranye #e8743b\), outline TIPIS cokelat tua \(`stroke: "#3a2a20"/,
      `isian rata, dan WARNA & CAHAYA MENGIKUTI NARASI tiap scene: pilih palet suasana yang paling cocok dengan waktu, cuaca, dan perasaan adegannya: ${r}. Kalau adegannya netral, pakai palet dasar video ini: "${n.name}". Scene di tempat dan waktu yang sama memakai palet yang sama; ganti palet hanya saat waktu/cuaca/perasaan cerita berubah (mis. kilas balik = sepia). Palet mengatur nuansa dinding/langit jauh, kayu, lantai/tanah, dan cahaya, bukan mengecat ulang benda alami (rumput & daun tetap hijau, langit siang cerah tetap biru muda, laut tetap biru). Outline TIPIS memakai warna garis palet yang dipilih (palet dasar: \`stroke: "${n.ink}"`,
    )
    .replace(`Cahaya sinematik:`, `Cahaya sinematik sesuai suasana yang dipilih:`);
}
var yo = [
  {
    id: `scribble3d`,
    paintsBackdrop: !0,
    backdrop: `bidang warna lembut berarsir coretan tipis untuk dinding/lantai/langit, perabot dan bangunan sebagai objek 3D low-poly sederhana bergaris coretan`,
    light: `berkas cahaya = bidang kuning pucat tembus pandang dengan arsiran coretan miring, pendar lampu = lingkaran kuning alpha rendah`,
    label: `Scribble 3D`,
    look: `scribble3d`,
    colors: [`#ffd8a8`, `#ff6a13`, `#2b2a28`],
    direction: ``,
    hint: `objek 3D low-poly, arsiran coretan, latar cerah bertitik`,
  },
  {
    id: `crayon`,
    paintsBackdrop: !0,
    backdrop: `isian krayon pucat dengan arsiran coretan dan garis tangan yang goyah untuk dinding, lantai, jendela, langit, pohon`,
    light: `berkas cahaya = arsiran krayon kuning tipis yang menyebar dari jendela/lampu, pendar = coretan melingkar kuning pucat`,
    label: `Scribble 2D`,
    look: `crayon`,
    colors: [`#f3efe4`, `#3d5a9e`, `#c9b48f`],
    direction: ``,
    hint: `gambar tangan krayon 2D, latar kertas`,
  },
  {
    id: `modern`,
    paintsBackdrop: !0,
    backdrop: `bidang-bidang flat besar dengan sudut membulat: dinding, lantai, jendela, langit, gedung, dari palet gaya yang lebih muda/pucat`,
    light: `berkas cahaya = bidang flat putih/kuning tembus pandang bersudut tegas, pendar lampu = lingkaran flat bertingkat alpha rendah, bayangan flat panjang`,
    finish: `clean`,
    hint: `flat design bersih, warna solid, tanpa coretan`,
    label: `Modern Flat`,
    look: `scribble3d`,
    colors: [`#f5f7fb`, `#4f6bff`, `#ff8a5c`],
    bg: {
      paper: G(`putih bersih abu muda`, `#ffffff`, `#e9edf5`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`biru lembut`, `#eef2ff`, `#c9d4ff`, `none`, `rgba(0,0,0,0)`, !1),
      night: G(`biru tua elegan`, `#1c2240`, `#0e1226`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'KARTU GAYA (hanya cara menggambar; isi gambar SELALU dari narasi). TEKNIK: ilustrasi vektor flat design modern; setiap benda dirakit dari bentuk geometris bersih (persegi membulat, lingkaran, kapsul, segitiga). TEPI: tanpa outline, atau outline tipis rapi satu warna gelap; sudut membulat konsisten (radius 12-28px). Untuk bentuk 2D pakai `wobble: 0, hatch: false`; objek 3D pakai `edges: "none"`. BENTUK: disederhanakan, proporsi rapi, sedikit detail; benda rumit = beberapa bidang flat bertumpuk. WARNA: biru royal #4f6bff, coral #ff8a5c, kuning lembut #ffd166, hijau mint #5cd6a8, navy #1f2a44, abu muda #e9edf5, putih. Satu warna aksen dominan per scene. TEKSTUR & CAHAYA: warna rata tanpa tekstur; bayangan hanya bidang flat sedikit lebih gelap (bayangan panjang 45 derajat atau sisi gelap), tanpa gradasi mengilap. KEDALAMAN: lewat tumpukan bidang dan perbedaan terang-gelap warna yang sama, bukan blur. TIPOGRAFI: sans-serif tebal bersih, label kecil di kapsul/badge warna (aksen sesekali). GERAK: halus dan presisi: muncul dengan skala ease-out, geser rapi, berputar sedikit; tidak bergoyang. HINDARI: coretan, arsiran, tekstur kertas, garis tangan, glow, neon, warna kusam.',
  },
  {
    id: `cerita`,
    finish: `clean`,
    hint: `cerita sinematik: tokoh di tempat kejadian yang utuh (rumah, gang, pasar), warna kalem dengan suasana berbeda tiap video (senja, pagi, hujan, mawar, sepia, tropis), garis tipis, cahaya film`,
    label: `Cerita Sinematik`,
    look: `scribble3d`,
    colors: [`#d8c7ad`, `#e8743b`, `#3a2a20`],
    caption: `pop`,
    accent: `#e8743b`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`krem hangat`, `#e6d8bf`, `#d4c2a3`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`senja jingga kalem`, `#e9c9a4`, `#cfa982`, `none`, `rgba(0,0,0,0)`, !1),
      night: G(`malam biru gelap`, `#2b2a3a`, `#1b1a26`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'Cerita sinematik seperti animasi pendek: setiap scene adalah ADEGAN DI TEMPAT KEJADIAN YANG UTUH, dan latarnya ikut bercerita. TEMPATNYA MENGIKUTI NARASI: lokasi yang disebut atau tersirat di teks scene, di dalam maupun di luar ruangan (narasi di taman = taman, di sawah = sawah, di pantai = pantai). Gambar SET LENGKAP lebih dulu sampai memenuhi seluruh frame (juga di bawah subtitle) dengan benda khas tempatnya. Dalam ruangan: dinding, lantai, pintu, jendela, perabot (ruang depan: jam dinding, kalender, rak sepatu; kamar: kasur, lemari, jemuran; dapur: kompor, rak piring; kantor: meja, rak arsip; kelas: papan tulis, bangku; masjid: sajadah, mimbar, jendela lengkung; kamar mandi: keramik, cermin). Luar ruangan: langit, tanah/rumput/jalan, dan latar jauh berlapis (taman: pohon rindang, rumput, bangku, jalan setapak, lampu taman, kolam; sawah/kebun: petak padi, pematang, gubuk, gunung jauh; pantai: laut, pasir, perahu, nyiur; jalan/trotoar: ruko, tiang listrik, kendaraan lewat; gang: dua dinding perspektif satu titik; pasar: tenda bergerigi, lampu gantung, karung; teras/halaman: pagar, pot bunga, sandal). Baru tokoh `s.person` di dalamnya. Gaya flat: isian rata warna hangat yang kalem (krem #d8c7ad, kayu #7a5638, lantai #b4a184, abu biru #56666b, aksen oranye #e8743b), outline TIPIS cokelat tua (`stroke: "#3a2a20", width: 1.2-2, wobble: 0, hatch: false`), tanpa arsiran dan tanpa objek 3D. Cahaya sinematik: berkas cahaya pucat tembus pandang dari jendela/pintu/lampu (`s.shape` isian #fff1cf alpha 0.1-0.3), cahaya bohlam lewat gradasi radial `ctx`, vinyet gelap di tepi frame, malam benar-benar gelap kebiruan. Variasikan SHOT seperti film: wide (tokoh kecil di set besar), medium (tokoh setinggi 450-500px), close-up (kepala/bahu sangat besar terpotong tepi, atau tangan dan benda), mengintip dari balik tiang/dinding di depan kamera, sosok kecil berjalan menjauh di ujung gang. Lokasi yang muncul lagi digambar PERSIS sama (salin kodenya dari scene sebelumnya). Gerakan tenang: tokoh berjalan masuk/keluar, benda kecil bergoyang, debu melayang di cahaya; kamera hampir diam. Tanpa wajah.',
  },
  {
    id: `futuristik`,
    paintsBackdrop: !0,
    backdrop: `ruangan atau kota sebagai HOLOGRAM wireframe garis tipis cyan/ungu alpha 0.25-0.45 tanpa isian: dinding, lantai bergrid perspektif, jendela, perabot, gedung`,
    light: `cahaya = pendar cyan/ungu (shadowBlur) pada garis, garis scan yang menyapu ruangan, titik data berkelip`,
    finish: `glow`,
    hint: `HUD sci-fi, hologram menyala, latar gelap`,
    label: `Futuristik`,
    look: `scribble3d`,
    colors: [`#0a0f24`, `#29e7ff`, `#7c5cff`],
    bg: {
      paper: G(`navy gelap dengan grid`, `#122042`, `#0a1328`, `grid`, `rgba(41,231,255,0.10)`, !0),
      dusk: G(`teal gelap dengan grid`, `#0f2b3a`, `#071820`, `grid`, `rgba(41,231,255,0.12)`, !0),
      night: G(
        `luar angkasa biru gelap berbintang`,
        `#0a0f24`,
        `#03050d`,
        `stars`,
        `rgba(160,220,255,0.7)`,
        !0,
      ),
    },
    direction:
      'Futuristik sci-fi (HUD hologram): objek utama digambar sebagai WIREFRAME/hologram dari garis tipis presisi (`s.circle`, `s.ellipse`, `s.arc`, `s.polyline`, `s.line`) berwarna cyan #29e7ff, ungu #b26bff, dan magenta #ff3fd1, isian kosong atau sangat transparan (alpha <= 0.1). Wajib ada elemen HUD: bracket sudut, cincin/gauge bersegmen, garis scan yang menyapu, dan teks data kecil (`s.text` ukuran 16-22, mis. "SYS.ONLINE", "LV 08", angka berjalan). JANGAN pakai objek 3D berisi warna solid (box/cylinder/sphere/extrude berwarna), `s.shadow`, atau warna hangat. Gerakan seperti antarmuka digital: muncul berkedip, garis tergambar cepat, cincin berputar, glitch singkat (teks digeser acak beberapa frame).',
  },
  {
    id: `popart`,
    ref: `ayumi-t820 (skillry.dev)`,
    finish: `clean`,
    hint: `pop ceria: latar warna jenuh bergaris & halftone, teks telop tebal outline ganda yang meletup, konfeti`,
    label: `Pop Ceria`,
    look: `crayon`,
    colors: [`#ffd23a`, `#ff4f9a`, `#1f1a3a`],
    caption: `pop`,
    accent: `#ffd23a`,
    calmCamera: !0,
    bg: {
      paper: G(`kuning bergaris diagonal`, `#ffd84a`, `#ffc928`, `stripes`, `rgba(255,255,255,0.32)`, !1),
      dusk: G(`pink terang halftone`, `#ff63a8`, `#ff3f8e`, `dotsup`, `rgba(255,255,255,0.28)`, !1),
      night: G(`navy halftone`, `#262046`, `#18132f`, `dotsup`, `rgba(140,120,255,0.3)`, !0),
    },
    direction:
      'Pop ceria ala telop video kekinian: warna jenuh dan riang (kuning #ffd23a, pink #ff4f9a, mint #5fe0b5, ungu #7b5cff, navy #1f1a3a, putih). Elemen utama adalah TEKS TELOP besar di tengah (2-6 kata inti, size 90-150): huruf tebal bulat dengan outline GANDA dan bayangan, digambar dengan `ctx` per huruf: `ctx.font = \'400 \' + size + \'px "Lilita One", "Arial Rounded MT Bold", sans-serif\'`, `ctx.lineJoin = "round"`, lalu bayangan (fill + stroke navy digeser 5-7px), stroke navy lebar size*0.22, stroke putih lebar size*0.11, lalu fill warna (kuning/pink/putih); tiap huruf meletup bergantian (`s.pop` dengan jeda 0.05-0.07 dtk) sambil sedikit berputar dari miring ke tegak. Kata kunci diberi warna berbeda atau ukuran lebih besar. Hiasan: cincin tipis besar yang mengembang lalu memudar (`s.circle` stroke saja, width 5-8), konfeti bintang kecil berwarna yang berputar dan jatuh, kilau. Ikon pendukung berupa kartu persegi membulat warna cerah dengan outline navy tebal (width 6) dan bayangan keras navy (rect sama digeser 6px), berisi ikon sederhana. Gerakan cepat, membal, ceria; boleh hentakan zoom kecil pada kata puncak. Tanpa objek 3D, tanpa arsiran, tanpa tokoh/maskot manusia.',
  },
  {
    id: `kolase`,
    paintsBackdrop: !0,
    backdrop: `potongan kertas origami terlipat (dua sisi terang-bayangan, tanpa outline): rumah lipat, pohon, jalan, pagar di padang depan dan di depan gunung; dalam ruangan = dinding kertas lipat yang menutup sebagian gunung dengan jendela besar yang memperlihatkan gunung`,
    light: `cahaya = lembar kertas pucat tembus pandang dari jendela/matahari, sisi terang lipatan menghadap sumber cahaya`,
    backdropArea: `Gunung kertas dari engine JANGAN digambar ulang: set berdiri di padang depan (y 950 ke bawah) dan di depan gunung, atau berupa dinding kertas yang menutup sebagian gunung.`,
    ref: `t4k1ra-cg (skillry.dev), teknik diorama kertas`,
    finish: `clean`,
    hint: `lanskap kertas: gunung kertas berlapis di langit pagi/senja/malam, benda origami terlipat, bangau kertas`,
    label: `Lanskap Kertas`,
    look: `crayon`,
    colors: [`#cdd6ea`, `#6f7fa6`, `#ef6f5e`],
    caption: `stiker`,
    accent: `#ef6f5e`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`pagi biru di gunung kertas`, `#e8eef8`, `#b9c6e2`, `peaks`, `rgba(0,0,0,0)`, !1),
      dusk: G(`senja persik di gunung kertas`, `#fbe3cf`, `#e9b49a`, `peaks`, `rgba(0,0,0,0)`, !1),
      night: G(`malam ungu di gunung kertas`, `#3b3a63`, `#5a5487`, `peaks`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'Lanskap kertas ORIGAMI: diorama potongan kertas matte di depan GUNUNG KERTAS BERLAPIS dari engine (padang depan mulai sekitar y 950; jangan gambar ulang gunung latar). Benda yang dibutuhkan narasi (apa saja: ponsel, dompet, rumah, kalender, tokoh, kendaraan) dibuat seperti kertas TERLIPAT: setiap bentuk punya dua sisi, sisi terang dan sisi bayangan yang sedikit lebih gelap, dipisah garis lipatan lurus (contoh rasa lipatannya: rumah lipat, perahu kertas, bintang lipat). Semua dari `s.shape` warna flat lembut TANPA outline, dengan bayangan lembut di bawahnya (bentuk sama, #000 alpha 0.12, digeser 5-6px). Palet: biru batu #6f7fa6 / #56648a, salju #e9eef5, koral #ef6f5e, kuning mustard #f2b632, navy #2a3a63, krem #fbf8f0. Gunung latar hanya panggung: isi tiap scene datang dari kalimatnya, dan cara bercerita boleh apa saja (benda kertas yang terlipat terbuka jadi bentuk lain, potongan yang tersusun, kertas yang tertiup). Motif perjalanan (jejak, bendera di puncak, bangau kertas) hanya cocok kalau narasinya memang tentang perjalanan atau tujuan. Gerakan lembut: naik dari balik padang, muncul membal kecil, mengepak, berkelip; tanpa kartu informasi, tanpa objek 3D, tanpa garis tinta tebal, tanpa arsiran.',
  },
  {
    id: `papercut`,
    finish: `clean`,
    paintsBackdrop: !0,
    backdrop: `lembar-lembar kertas besar berlapis dengan tepi dan bayangan yang sama`,
    light: `berkas cahaya = lembar kertas kalkir kuning/putih tembus pandang (alpha 0.15-0.3) bertepi gunting, lampu = lingkaran kertas kuning dengan pendar kertas pucat`,
    hint: `paper cutout: kolase scrapbook gunting kertas ala buku cerita anak, tepi putih seperti stiker, tekstur kertas berserat`,
    label: `Paper Cutout`,
    look: `crayon`,
    colors: [`#8fc7e8`, `#a8d98f`, `#ffd35c`],
    caption: `selotip`,
    accent: `#f6a04d`,
    calmCamera: !0,
    bg: {
      paper: G(`terang bermotif serat kertas`, `#cfe9f7`, `#fff4d9`, `grain`, `rgba(0,0,0,0.10)`, !1),
      dusk: G(`tengah bermotif serat kertas`, `#8fc7e8`, `#b5e0a0`, `grain`, `rgba(0,0,0,0.10)`, !1),
      night: G(`gelap bermotif bintang`, `#3d5f8a`, `#2b4466`, `stars`, `rgba(255,255,255,0.12)`, !0),
    },
    direction: `KARTU GAYA (hanya cara menggambar; isi gambar SELALU dari narasi). TEKNIK: kolase gunting kertas ala buku kerajinan anak; setiap benda adalah lembar kertas datar yang digunting, ditempel berlapis. TEPI: garis tepi putih kertas #fffaf0 selebar 8-12px yang sedikit tidak rata seperti stiker yang digunting tangan; TANPA garis tinta. BENTUK: sederhana dan membulat, sedikit tidak simetris, dirakit dari beberapa lembar (benda rumit = beberapa potongan bertumpuk, bukan detail kecil). WARNA: palet lembut alami: biru muda #8fc7e8, hijau muda #a8d98f, tosca #6cc0a8, cokelat hangat #b07a4f, kuning #ffd35c, oranye #f6a04d, merah muda #f3a6c0, putih kertas #fffaf0; tinta biru tua #2c4a78 hanya untuk tulisan tangan. Satu-dua warna dominan per scene, sisanya aksen kecil. TEKSTUR & CAHAYA: setiap isian bertekstur kertas kerajinan (serat pendek sedikit lebih gelap alpha rendah, bintik halus, kesan felt); cahaya merata tanpa kilap; setiap lembar punya bayangan tipis terangkat di bawah-kanan. KEDALAMAN: lapisan belakang, tengah, depan seperti diorama kertas, tiap lapis dengan bayangannya sendiri. TIPOGRAFI: tulisan tangan biru tua di atas potongan kertas bergaris bertepi sobek, ditempel selotip kuning miring (aksen sesekali, bukan di tiap scene). GERAK: ala stop-motion kertas: lembar masuk dengan pop kecil atau geser dari samping, bergoyang 2-4 derajat, tepi bergetar sedikit tiap 3-4 frame; tempo lembut. HINDARI: garis tinta, arsiran coretan, gradasi mengilap, glow, neon, objek 3D bervolume, warna gelap pekat.`,
  },
  {
    id: `dither`,
    finish: `clean`,
    hint: `promo dither: kertas krem dan tinta hitam ala cetakan 1-bit, gambar ber-dither titik, jendela klasik & kursor pixel, satu aksen merah tomat`,
    label: `Promo Dither`,
    look: `crayon`,
    colors: [`#f4f0e6`, `#1b1b1f`, `#ff5a36`],
    caption: `ketik`,
    accent: `#ff5a36`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`kertas krem bertitik`, `#f4f0e6`, `#ece6d8`, `dither`, `rgba(27,27,31,0.55)`, !1),
      dusk: G(`kertas tomat pucat`, `#ffe2d6`, `#f9d0bf`, `dither`, `rgba(255,90,54,0.5)`, !1),
      night: G(`tinta gelap bertitik`, `#17161a`, `#0f0e11`, `dither`, `rgba(241,236,224,0.35)`, !0),
    },
    direction:
      'Promo produk bergaya CETAKAN 1-BIT: semua gambar hanya tinta #1b1b1f di atas kertas krem (di latar gelap dibalik: krem #f1ece0 di atas tinta), plus SATU aksen MERAH TOMAT #ff5a36 untuk tombol, harga, rute, dan kursor. Bayangan dan gradasi dibuat dengan DITHER titik pixel berpola Bayer 4x4 (kotak 6-10px yang muncul sesuai tingkat gelap: `const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]`, gambar kotak di sel (i, j) kalau `BY[(i % 4) + (j % 4) * 4] / 16 < gelap`), dengan tepi bentuk berupa garis tinta tebal 5-6px. Elemen khas: benda produk sederhana ber-dither (oval, kotak, lingkaran) yang dilihat dari kiri atas, JENDELA KLASIK (bingkai tinta, bilah judul bergaris-garis dengan judul di tengah dan kotak tutup kecil, bayangan tinta pekat digeser 8px), kursor panah pixel yang meluncur lalu mengklik tombol (tombol turun 4px saat ditekan), bar progres yang terisi dither, peta kotak-kotak ber-dither dengan rute titik merah, stempel lingkaran. JUDUL pixel besar rata kiri di x 70 (`s.text3d`, depth 0, size 80-100, font pixel otomatis) yang DIKETIK huruf per huruf dengan kursor blok merah berkedip di ujungnya. Gerakan patah-patah tapi rapi: ketik, meletup, meluncur, klik, terisi; tanpa gradasi halus, tanpa glow, tanpa objek 3D, tanpa tokoh.',
  },
  {
    id: `kilat`,
    finish: `clean`,
    hint: `UI kilat: abu hangat yang lapang, satu elemen antarmuka per ketukan yang melesat masuk dengan jejak kabur, aksen magenta`,
    label: `UI Kilat`,
    look: `crayon`,
    colors: [`#f2f0ee`, `#18161a`, `#e0218a`],
    caption: `kotak`,
    accent: `#e0218a`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`abu hangat lapang`, `#f3f1ef`, `#ebe8e4`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`merah muda pucat`, `#fbeef4`, `#f4e1ea`, `none`, `rgba(0,0,0,0)`, !1),
      night: G(`arang lapang`, `#19171b`, `#111013`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction: `Sting antarmuka yang CEPAT dan lapang: tiap scene hanya SATU sampai DUA elemen UI besar di tengah layar yang kosong, dan setiap elemen MELESAT masuk dalam 0.25-0.35 detik dengan JEJAK KABUR: gambar 3-4 salinan elemen yang sama di belakang arah geraknya dengan alpha 0.05-0.15, lalu berhenti tajam (ease out). Palet: latar abu hangat, kartu putih (#ffffff, sudut membulat r 22-50, garis tipis #e4dfda, bayangan sangat lembut alpha 0.06), teks tinta #18161a, abu #8d8790 untuk keterangan, dan SATU aksen MAGENTA #e0218a untuk tombol, logo, centang, dan angka yang sudah mendarat. Elemen khas: logo berupa kotak membulat magenta, kolom input kapsul yang mengetik dengan kursor magenta, kartu baris tugas yang dicentang lalu dicoret, angka raksasa (size 180-240) yang menghitung naik sambil kabur vertikal lalu mendarat, avatar bulat berinisial yang melesat dari kiri-kanan, tombol kapsul magenta yang ditekan (mengecil sebentar) lalu berubah teksnya. Irama tegas: satu ketukan, satu elemen. Tanpa ilustrasi kartun, tanpa objek 3D, tanpa pola latar.`,
  },
  {
    id: `kolab`,
    finish: `clean`,
    hint: `kursor kolab: papan tempel lilac bertitik, catatan tempel warna pastel yang digeser beberapa kursor bernama, reaksi dan suara`,
    label: `Kursor Kolab`,
    look: `crayon`,
    colors: [`#eef0ff`, `#3b6cff`, `#ff7a3d`],
    caption: `kotak`,
    accent: `#3b6cff`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`papan lilac bertitik`, `#eef0ff`, `#e4e7fb`, `dots`, `rgba(60,70,140,0.14)`, !1),
      dusk: G(`papan persik bertitik`, `#fff1e8`, `#fbe4d6`, `dots`, `rgba(140,80,50,0.14)`, !1),
      night: G(`papan malam bertitik`, `#1c1d2e`, `#14152a`, `dots`, `rgba(200,205,255,0.10)`, !0),
    },
    direction:
      'Kerja bareng di PAPAN TEMPEL online: latar papan bertitik (sudah ada), di atasnya catatan tempel persegi (190px, sudut r 6, warna pastel kuning #ffe27a, merah muda #ffc2d6, mint #b9f0d5) berisi satu-dua kata tulisan tangan (`s.text` size 30-36, tinta #23233a), dengan bayangan lembut yang membesar saat catatan diangkat. Pemerannya adalah KURSOR BERNAMA: panah berwarna dengan tepi putih dan label kapsul nama di bawahnya (biru #3b6cff "Dina", oranye #ff7a3d "Bayu", hijau #14a37a "Sari" atau nama lain yang cocok), yang bergerak luwes (ease inOut) ke catatan, menyeret catatan ke kolom, memberi reaksi (bulatan warna kursor berisi ♥ atau angka suara), dan berkumpul di akhir. Elemen pendukung: kotak kolom bergaris tipis abu #7d7f9a dengan judul kapital kecil, penghitung suara, konfeti kotak kecil. Gerakan seperti layar kerja sungguhan: catatan meletup masuk, kursor meluncur, angkat-geser-taruh, reaksi meletup. Tanpa tokoh manusia, tanpa objek 3D, tanpa arsiran.',
  },
  {
    id: `monofilm`,
    paintsBackdrop: !0,
    backdrop: `set halftone abu (dinding, lantai, jendela, jalan, gedung) bergaris putih tebal di tepinya, seperti foto film lama`,
    light: `cahaya = bagian halftone yang titiknya mengecil/hilang, berkas proyektor putih tembus pandang, vinyet titik halftone di tepi`,
    backdropArea: `Set dilukis HANYA di antara lubang film (x 44-676, seluruh tinggi layar); jangan menutup lubang film di tepi kiri-kanan.`,
    finish: `clean`,
    hint: `monochrome film: roll film hitam putih berbintik dengan lubang di tepi, arsiran titik halftone, cetakan foto, kedip proyektor`,
    label: `Monochrome Film`,
    look: `crayon`,
    colors: [`#2a2927`, `#f2f0ea`, `#9a9893`],
    caption: `kotak`,
    accent: `#141414`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`abu film terang`, `#bdbab3`, `#a19e97`, `film`, `rgba(0,0,0,0)`, !1),
      dusk: G(`abu film sedang`, `#77756f`, `#5d5b56`, `film`, `rgba(0,0,0,0)`, !0),
      night: G(`hitam film`, `#2a2927`, `#171615`, `film`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'Film HITAM PUTIH lawas: SEMUA gambar hanya nada abu (hitam #141414, abu tua #5e5c58, abu #9a9893, putih kertas #f2f0ea), tanpa warna lain. Latar sudah berupa roll film berbintik dengan lubang di tepi kiri-kanan (x 0-44 dan 676-720): taruh semua isi di antara keduanya. Bayangan dan volume dibuat dengan ARSIRAN TITIK HALFTONE: titik-titik di grid berselang yang ukurannya mengikuti gelap-terangnya (makin gelap makin besar), bukan gradasi halus. Benda dan tempat dari narasi scene itu, digambar halftone dengan garis putih tebal di tepinya; cara menyajikan yang khas (pakai bergantian, jangan semua di tiap scene): cetakan foto berbingkai putih yang dijatuhkan menumpuk miring, peta halftone dengan rute titik putih, close-up benda besar. Efek film: kedip proyektor (persegi seluruh layar putih/hitam alpha 0.03-0.07 yang berganti tiap 1/24 detik), sorotan lingkaran putih tipis, kilatan terbakar putih krem di akhir. Teks besar `s.text3d` putih atau hitam, size 56-80. Gerakan seperti montase film: jatuh, geser, membesar, kilat. Tanpa warna, tanpa glow, tanpa objek 3D.',
  },
  {
    id: `siluet`,
    paintsBackdrop: !0,
    backdrop: `SILUET hitam pekat #0b0a0f di garis daratan y 845: deretan rumah dan atap, pohon, tiang listrik dan kabelnya, pagar; dalam ruangan = siluet bingkai jendela besar/kusen pintu dengan langit senja di baliknya, perabot siluet`,
    light: `cahaya = jendela, lampu jalan, dan lentera amber #ffb347/#ffd98a yang menyala dengan pendar lembut (2-3 lingkaran amber alpha 0.1)`,
    backdropArea: `Langit dan daratan dari engine JANGAN digambar ulang: set berupa siluet yang berdiri di daratan atau membingkai langit, sisa langit tetap kosong dan lapang.`,
    finish: `clean`,
    hint: `siluet senja: langit senja/fajar dengan matahari besar di cakrawala, semua benda siluet hitam pekat, satu cahaya kuning hangat`,
    label: `Siluet Senja`,
    look: `crayon`,
    colors: [`#ff9a6b`, `#0b0a0f`, `#ffb347`],
    caption: `elegan`,
    accent: `#ffd98a`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`senja jingga`, `#5b4a8a`, `#ff9a6b`, `sunset`, `rgba(255,210,170,0.22)`, !0),
      dusk: G(`fajar merah muda`, `#3c5a8f`, `#f6a6a0`, `sunset`, `rgba(255,220,220,0.22)`, !0),
      night: G(`malam biru bulan`, `#0f1630`, `#2c3d6e`, `sunset`, `rgba(180,200,255,0.12)`, !0),
    },
    direction:
      'Ilustrasi SILUET SINEMATIK: latar sudah berupa langit senja dengan matahari/bulan besar di cakrawala dan DARATAN HITAM mulai sekitar y 845 (jangan gambar ulang langit atau daratan). Semua benda dan tokoh digambar sebagai SILUET HITAM PEKAT #0b0a0f tanpa garis tepi dan tanpa detail di dalamnya (hanya bentuk luar yang jelas dan mudah dikenali), berdiri di garis daratan y 845, dan bendanya dari narasi scene itu (orang `s.person` dengan semua warna #0b0a0f tanpa wajah, kendaraan, bangunan, perabot, alat, hewan; burung V atau pohon hanya bila cocok). SATU-SATUNYA warna lain adalah CAHAYA HANGAT kuning amber #ffb347 / #ffd98a: jendela dan pintu yang menyala, lampu, lentera, lampu kendaraan, selalu dengan pendar lembut (2-3 lingkaran amber alpha 0.1 di belakangnya). Asap atau uap boleh abu gelap transparan. Komposisi lebar dan tenang dengan banyak langit kosong; cerita lewat gerak siluet: berjalan, berpelukan, kendaraan melintas, lampu menyala. Gerakan pelan dan sinematik; tanpa warna terang lain, tanpa garis tinta, tanpa objek 3D. Jangan gambar teks besar di bagian atas (y 130-330), itu tempat subtitle.',
  },
  {
    id: `sketsa`,
    finish: `clean`,
    hint: `sketsa papan: papan tulis putih, spidol besar yang terlihat menggambar kotak, ikon, panah dan centang, stabilo kuning, aksen toska`,
    label: `Sketsa Papan`,
    look: `crayon`,
    colors: [`#f6f7f5`, `#1d1f22`, `#0f9b8e`],
    caption: `tangan`,
    accent: `#0f9b8e`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`papan tulis putih`, `#f7f8f6`, `#eef0ec`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`papan krem`, `#faf6ec`, `#f1ebdc`, `none`, `rgba(0,0,0,0)`, !1),
      night: G(`papan hitam`, `#202326`, `#181a1c`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'Penjelasan yang DIGAMBAR LANGSUNG DI PAPAN TULIS dengan SPIDOL: semua garis spidol tebal yang sedikit goyah (`stroke: tinta #1d1f22 (atau #f1f3f2 di latar gelap), width: 5-8, wobble: 1.4, hatch: false`), muncul DENGAN DIGAMBAR (`draw: s.at(t0, len)`) berurutan satu per satu. SPIDOL-nya ikut terlihat: badan putih panjang miring dengan tutup berwarna, ujungnya selalu menempel di ujung garis yang sedang digambar (hitung titik ujung dari panjang polyline × draw), hilang setelah garis selesai. Warna: tinta hitam untuk kotak, tulisan, dan bingkai; TOSKA #0f9b8e untuk ikon, panah, dan centang; STABILO kuning transparan (rgba(255,221,64,0.75)) yang disapukan di belakang judul atau kata penting. Bahasa visualnya: judul tulisan tangan kapital dengan sapuan stabilo, kotak-kotak tangan berlabel, ikon garis, panah melengkung, checklist, lingkaran penanda; susun ulang sesuai isi kalimat (diagram alur, perbandingan dua kolom, peta pikiran, gambar benda yang dijelaskan, grafik tangan), jangan pola yang sama di tiap scene. Teks pakai `s.text` (font tulisan tangan otomatis) yang muncul seperti ditulis. Gerakan seperti guru menjelaskan di papan: menggambar, menulis, menyapu stabilo, mencentang. Tanpa warna lain, tanpa isian penuh, tanpa objek 3D.',
  },
  {
    id: `arsip`,
    paintsBackdrop: !0,
    backdrop: `gravir garis tinta coklat tua dengan arsiran miring rapat di sisi gelap: dinding, jendela, lantai papan, gedung, jalan, lanskap, seperti ilustrasi buku tua`,
    light: `cahaya = bidang yang sengaja tanpa arsiran, berkas cahaya berupa garis-garis sejajar tipis yang menyebar dari jendela/lampu`,
    backdropArea: `Set dilukis HANYA di dalam bingkai halaman (x 100-620, y 150-1100); jangan menutup bingkai garis ganda, nomor pelat, dan judul halaman.`,
    finish: `clean`,
    hint: `arsip kuno: lembar cetakan tua berbingkai garis ganda, gambar gravir garis dengan arsiran miring, tahun serif yang menghitung, nomor pelat romawi`,
    label: `Arsip Kuno`,
    look: `crayon`,
    colors: [`#efe6cf`, `#2b2418`, `#2f5d46`],
    caption: `garis`,
    accent: `#2f5d46`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`kertas gading tua`, `#f1e8d0`, `#e6d9b8`, `plate`, `rgba(43,36,24,0.7)`, !1),
      dusk: G(`kertas hijau pudar`, `#e6e8d4`, `#d4d8bd`, `plate`, `rgba(47,93,70,0.7)`, !1),
      night: G(`kertas hitam arang`, `#1e1c18`, `#151411`, `plate`, `rgba(233,224,200,0.55)`, !0),
    },
    direction:
      'Lembar ARSIP / cetakan tua: latar sudah berupa kertas tua dengan bingkai garis ganda dan kotak kecil di sudutnya (isi berada di dalam bingkai, x 100-620, y 150-1100). Semua gambar bergaya GRAVIR: garis tinta coklat tua #2b2418 (krem #e9e0c8 di latar gelap) width 2-4 yang tergambar pelan (`draw`), tanpa isian warna, dengan bayangan berupa ARSIRAN garis-garis miring sejajar yang rapat (width 1-1.5) di sisi gelap benda. Aksen: hijau tua #2f5d46 untuk ombak, uap, dan label tempat; karat #9a4a2a untuk buah, bendera, stempel lilin, dan nomor pelat. Ciri halamannya: NOMOR PELAT romawi kecil di kiri atas (\\"No. I\\") dan judul kapital kecil di kanan atas (y 170). Isinya digambar gravir dari kalimat scene itu (benda, orang tanpa wajah, peta, mesin, bangunan, uang, dokumen, apa pun yang disebut), boleh satu benda besar, beberapa benda kecil berlabel seperti lembar katalog, atau potongan detail yang diperbesar; variasikan susunannya antar scene. TAHUN atau angka besar serif (`s.text3d` size 90-100) yang menghitung naik hanya kalau kalimatnya menyebut tahun atau angka. Gerakan tenang seperti halaman buku sejarah: garis tergambar, arsiran muncul, angka berputar, stempel lilin menghentak. Tanpa warna cerah, tanpa objek 3D, tanpa tokoh kartun.',
  },
  {
    id: `kuas`,
    paintsBackdrop: !0,
    backdrop: `sapuan tinta encer yang pucat dan hemat: siluet dinding, jendela, atap, gunung, pohon; lebih banyak kertas kosong daripada isi`,
    light: `cahaya = kertas yang sengaja dibiarkan kosong/terang di antara tinta encer, kabut pucat; sumber hangat boleh satu sapuan merah sangat encer`,
    finish: `clean`,
    hint: `kuas tinta: kertas serat buatan tangan, lukisan kuas tinta hitam (enso, bambu, gunung bertinta encer), noda tinta meresap, stempel merah`,
    label: `Kuas Tinta`,
    look: `crayon`,
    colors: [`#f5f0e6`, `#17140f`, `#c8302c`],
    caption: `redup`,
    accent: `#c8302c`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`kertas serat gading`, `#f6f1e7`, `#ede5d6`, `washi`, `rgba(120,100,80,0.10)`, !1),
      dusk: G(`kertas serat abu`, `#ecebe6`, `#dfddd5`, `washi`, `rgba(90,90,90,0.10)`, !1),
      night: G(`kertas tinta gelap`, `#1d1b18`, `#141310`, `washi`, `rgba(239,233,220,0.06)`, !0),
    },
    direction:
      'KARTU GAYA (hanya cara menggambar; isi gambar SELALU dari narasi). TEKNIK: lukisan kuas tinta sumi-e di atas kertas serat; semua benda, tokoh, dan tempat diterjemahkan jadi goresan kuas yang hemat. GORESAN: dilukis pelan mengikuti arah goresan, tebal di tengah, meruncing di kedua ujung, sedikit kering dan tidak rata (rangkaian lingkaran kecil berurutan sampai titik `s.at(t0, len)`); TANPA garis tepi kaku yang rata. BENTUK: siluet sederhana, banyak bagian dibiarkan terbuka/tak selesai; satu goresan tebal untuk massa, goresan tipis untuk detail. WARNA: tinta hitam #17140f (krem #efe9dc di latar gelap) dalam beberapa kepekatan; bidang luas dari tinta encer (isian alpha 0.15-0.35). SATU-SATUNYA warna lain: merah stempel #c8302c, hemat. TEKSTUR & CAHAYA: noda tinta meresap (gradasi radial abu transparan) di dekat goresan; kabut pucat memisahkan lapisan; tanpa bayangan jatuh, tanpa kilap. KEDALAMAN: yang jauh tinta encer dan pucat, yang dekat pekat; ruang kosong kertas adalah bagian gambar. TIPOGRAFI: hampir tanpa teks; sesekali stempel merah persegi kecil dengan satu kata pendek putih, ditekan di akhir. GERAK: pelan dan meditatif: goresan tergambar mengikuti arah kuas, tinta meresap, kabut bergeser pelan. HINDARI: warna selain hitam/merah, outline rata, isian solid pekat yang luas, objek 3D, huruf kaligrafi asing, komposisi penuh sesak.',
  },
  {
    id: `retro`,
    paintsBackdrop: !0,
    backdrop: `kota synthwave: siluet gedung gelap #1b0b2e berjendela neon, jalan dan grid yang menuju horizon, palem; dalam ruangan = dinding gelap dengan garis neon pink/cyan, poster, jendela ke langit senja`,
    light: `cahaya = garis dan pendar neon pink #ff3fd1/cyan #29e7ff (shadowBlur), lampu jalan neon, matahari bergaris di jendela/horizon`,
    finish: `glow`,
    hint: `synthwave 80-an, matahari dan grid horizon`,
    label: `Retro 80-an`,
    look: `scribble3d`,
    colors: [`#ff7a18`, `#af002d`, `#319197`],
    bg: {
      paper: G(
        `senja oranye dengan grid horizon`,
        `#ffcf8a`,
        `#ff6f61`,
        `horizon`,
        `rgba(140,0,80,0.35)`,
        !1,
      ),
      dusk: G(
        `magenta ungu dengan grid horizon`,
        `#ff5fa2`,
        `#4a1a7a`,
        `horizon`,
        `rgba(255,220,255,0.35)`,
        !0,
      ),
      night: G(
        `ungu malam dengan grid horizon`,
        `#2b0b4f`,
        `#0a0420`,
        `horizon`,
        `rgba(255,80,200,0.45)`,
        !0,
      ),
    },
    direction:
      'Retro 80-an synthwave: matahari bergaris (lingkaran gradasi kuning-oranye-pink yang dipotong garis horizontal; pakai `ctx.save(); ctx.beginPath(); ctx.arc(...); ctx.clip();` lalu `s.rect` per pita, `ctx.restore()`), outline neon pink #ff3fd1 dan cyan #29e7ff pada bentuk berisi gelap #1b0b2e, siluet benda dari narasi (contoh rasa 80-an: palem, mobil sport, kaset, joystick; pakai hanya bila cocok), pixel art dari kotak-kotak `s.rect`, dan teks arcade/chrome (`s.text3d`, mis. "PLAY", "1UP", "HIGH SCORE"). JANGAN objek 3D low-poly berwarna cerah biasa atau gaya coretan. Gerakan meluncur mulus, garis kecepatan horizontal, kedip skor seperti mesin arcade.',
  },
  {
    id: `blueprint`,
    paintsBackdrop: !0,
    backdrop: `gambar teknik garis tanpa isian: tampak depan ruangan/gedung (dinding, lantai, jendela, pintu, perabot) atau denah dari atas, garis latar biru muda #9cc3ff lebih tipis daripada benda utama yang putih, lengkap dengan garis ukur`,
    light: `cahaya = garis putus-putus kuning yang menyebar dari sumber cahaya, bayangan = arsiran garis tipis putih alpha rendah`,
    finish: `clean`,
    hint: `gambar teknik garis putih tipis`,
    label: `Blueprint`,
    look: `scribble3d`,
    colors: [`#0b3d91`, `#ffffff`, `#9cc3ff`],
    bg: {
      paper: G(`biru blueprint cerah`, `#2a6fd6`, `#1d58b3`, `bigGrid`, `rgba(255,255,255,0.18)`, !0),
      dusk: G(`biru blueprint terang`, `#1f5fbf`, `#174a99`, `bigGrid`, `rgba(255,255,255,0.16)`, !0),
      night: G(`biru blueprint tua`, `#0b3d91`, `#072a66`, `bigGrid`, `rgba(255,255,255,0.14)`, !0),
    },
    direction:
      'Blueprint teknik: SEMUA objek digambar sebagai gambar teknik dari garis 2D: `s.polyline`, `s.rect`, `s.circle`, `s.arc`, `s.line` dengan `stroke: s.c.white` (detail sekunder biru muda "#9cc3ff"), width 2-4, TANPA isian. JANGAN pakai objek 3D berisi (box, cube, cylinder, cone, sphere, extrude, text3d), `s.shadow`, `s.burst`, atau warna cerah lain. Tambahkan garis ukur kuning (`s.dash` + label angka kecil seperti "4,2 m" dengan `s.text`), garis sumbu putus-putus, garis penunjuk berlabel, dan titik sambungan. Aksen hanya kuning (`s.c.yellow`). Gerakan seperti sedang digambar arsitek: tiap bagian tergambar garis demi garis (animasikan `draw` 0..1 berurutan), lalu boleh bergerak halus.',
  },
  {
    id: `kapur`,
    paintsBackdrop: !0,
    backdrop: `gambar kapur garis tipis yang pucat (alpha 0.5-0.7) tanpa isian: dinding, lantai, jendela, pintu, perabot, langit dan bukit, digambar tangan seperti guru menggambar suasana di papan`,
    light: `cahaya = arsiran kapur kuning tipis yang menyebar dari jendela/lampu, pendar = coretan melingkar kuning`,
    finish: `scribble`,
    hint: `doodle kapur di papan tulis`,
    label: `Papan Kapur`,
    look: `crayon`,
    colors: [`#2f3e36`, `#f1f1e6`, `#ffd27f`],
    bg: {
      paper: G(`papan kapur abu kebiruan`, `#3a4650`, `#283139`, `chalk`, `rgba(255,255,255,0.06)`, !0),
      dusk: G(`papan kapur hijau`, `#3b5146`, `#2a3a32`, `chalk`, `rgba(255,255,255,0.06)`, !0),
      night: G(`papan kapur hitam`, `#2a2d2e`, `#1b1d1e`, `chalk`, `rgba(255,255,255,0.06)`, !0),
    },
    direction:
      'Doodle papan kapur: SEMUA 2D, digambar dengan garis kapur (putih #f1f1e6, kuning #ffd27f, pink #f6a6b2, biru muda #9fd3f0) tanpa isian solid (paling banyak arsiran tipis alpha 0.3). Banyak tulisan tangan (`s.text` dengan `draw` agar tertulis huruf demi huruf), panah melengkung, lingkaran penanda, centang, coretan silang, dan garis bawah ganda. Visualkan pesan seperti catatan guru: rumus, daftar, peta pikiran, kalender. JANGAN pakai objek 3D, warna jenuh, glow, atau `s.shadow`. Gerakan seperti guru menulis di papan: satu bagian tergambar setelah bagian lain.',
  },
  {
    id: `isometrik`,
    paintsBackdrop: !0,
    backdrop:
      'diorama RUANGAN isometrik: ubin lantai lebih besar plus dua dinding belakang tipis dan tinggi (`s.isoBox`) berjendela, perabot dari `s.isoBox`/`s.isoCylinder`; luar ruangan = petak jalan, rumput, gedung balok',
    light:
      'berkas cahaya = jajaran genjang isometrik kuning tembus pandang dari jendela ke lantai, lampu = `s.isoCylinder` kecil dengan pendar lingkaran alpha rendah',
    backdropArea: `Gaya ini diorama yang melayang: set cukup sebesar dioramanya (ubin dan dinding isometrik), sisa layar tetap warna dasar engine; tidak perlu memenuhi layar.`,
    finish: `clean`,
    hint: `blok isometrik warna flat cerah`,
    label: `Isometrik Cerah`,
    look: `scribble3d`,
    colors: [`#5b5bf0`, `#ffb84d`, `#3ad1a0`],
    bg: {
      paper: G(`lavender muda`, `#f1f0ff`, `#dcdafc`, `dots`, `rgba(91,91,240,0.12)`, !1),
      dusk: G(`mint segar`, `#e3fbf2`, `#b8f0dc`, `dots`, `rgba(20,140,100,0.14)`, !1),
      night: G(`indigo tua`, `#25235c`, `#141238`, `dots`, `rgba(255,255,255,0.08)`, !0),
    },
    direction:
      'Isometrik cerah: diorama kecil di grid isometrik. Pakai `s.isoBox(i, j, base, w, h, d, o)` untuk balok dan `s.isoCylinder(i, j, base, r, h, o)` untuk silinder (koin, menara, pohon); keduanya otomatis bersudut isometrik dan pas satu sama lain. `i` ke kanan-bawah, `j` ke kiri-bawah, `base` = tinggi alas (0 = lantai), pusat grid di (360, 600). Untuk menumpuk, `base` balok atas = `base + h` balok bawah. Selalu mulai dengan ubin dasar tipis (`s.isoBox(0, 0, -24, 320, 24, 320, { fill: ... })`). Gambar dari belakang ke depan: urutkan menurut `i + j` kecil dulu, lalu `base` rendah dulu. `s.iso(i, j, z)` memberi titik layar untuk menaruh teks, bendera, atau `s.sphere`. Warna flat cerah: indigo #5b5bf0, oranye #ffb84d, mint #3ad1a0, pink #ff6b8b, dengan ubin lavender/mint muda. JANGAN pakai `s.box`/`s.cylinder` biasa, garis coretan, `s.burst`, atau objek yang berputar bebas. Gerakan seperti mainan: balok jatuh dari atas (tambahkan ke `base` lalu turun dengan ease-out) dan tersusun satu per satu, membal kecil.',
  },
  {
    id: `uiweb`,
    finish: `clean`,
    hint: `mockup layar web/aplikasi: kartu, tombol, kursor`,
    label: `UI Website`,
    look: `scribble3d`,
    colors: [`#f4f6fb`, `#3b5bfd`, `#111827`],
    bg: {
      paper: G(`abu-abu UI terang`, `#f6f7fb`, `#e8ebf3`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`biru UI lembut`, `#eef3ff`, `#dbe5ff`, `dots`, `rgba(59,91,253,0.10)`, !1),
      night: G(`dark mode UI`, `#151821`, `#0d0f15`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'UI website / aplikasi: visualkan pesan sebagai antarmuka digital. Jendela browser atau layar HP (rect sudut membulat `r` 18-28, bar atas dengan 3 titik), kartu putih dengan bayangan lembut, tombol pill biru (#3b5bfd), toggle, progress bar, checklist, notifikasi, grafik batang sederhana, ikon garis, dan kursor panah yang bergerak lalu mengklik (tombol mengecil sedikit saat diklik, lalu muncul riak). Teks UI pendek pakai `s.text` (font sans otomatis). Warna netral (putih, abu, hitam) + satu aksen biru. Gerakan halus seperti micro-interaction: slide-in, fade, ease-out.',
  },
  {
    id: `infopop`,
    ref: `@engineer.fit25 (Threads), teknik infografis flat`,
    finish: `clean`,
    hint: `infografis pop: latar sinar toska/oranye/tinta, judul tengah dengan stabilo miring, ikon flat bergaris tebal`,
    label: `Infografis Pop`,
    look: `crayon`,
    colors: [`#1fc2a7`, `#ff8a3d`, `#1d2340`],
    caption: `gelap`,
    accent: `#ffd23f`,
    calmCamera: !0,
    bg: {
      paper: G(`toska bersinar`, `#2cc9ad`, `#1fb79c`, `sunburst`, `rgba(10,120,100,0.30)`, !1),
      dusk: G(`oranye jeruk bersinar`, `#ff9a4d`, `#ff8a3d`, `sunburst`, `rgba(200,80,10,0.28)`, !1),
      night: G(`biru tinta bersinar`, `#25305a`, `#1a2244`, `sunburst`, `rgba(255,255,255,0.05)`, !0),
    },
    direction:
      'Infografis pop yang ceria: ilustrasi 2D FLAT dengan isian warna solid dan outline gelap tebal (`stroke: "#1d2340", width: 5-6, wobble: 0, hatch: false`), sudut membulat, plus bayangan keras: bentuk yang sama digeser 6-8px ke kanan-bawah dengan warna #1d2340 di belakangnya. Palet terbatas: toska #1fc2a7, oranye #ff8a3d, tinta #1d2340, krem #fff6e6, kuning #ffd23f, putih. Tiap scene punya JUDUL besar RATA TENGAH di atas (x 360): baris pertama `s.text3d` size 54-62 di y 190, baris kedua (kata kunci) size 70-80 di y 282 yang berdiri di atas CORETAN STABILO miring: `s.group({ x: 360, y: 282, rotate: -0.04 }, () => s.rect(-230, -38, 460, 76, { r: 10, fill: kuning/krem/oranye, stroke: tinta, width: 5 }))` yang memanjang dari tengah. Isi di bawah judul (y 420-820) dari kalimat scene itu: benda flat sesuai topiknya tanpa mata atau wajah, dengan susunan yang berganti antar scene (satu benda besar, perbandingan kiri-kanan, deret, diagram, close-up), ditambah elemen infografis bila membantu: kartu krem, cincin progres yang melingkar penuh, rak/deret yang terisi satu per satu, angka besar di kartu yang menghitung naik, checklist dengan centang toska, tanda silang oranye, pil label kecil yang miring. Gerakan: muncul membal (pop) satu per satu mengikuti narasi, benda jatuh menumpuk, cincin mengisi, angka menghitung; selalu ada gerak halus (melayang kecil). Jangan pakai objek 3D, arsiran, atau tekstur coretan.',
  },
  {
    id: `tenang`,
    paintsBackdrop: !0,
    backdrop: `set yang sangat sedikit dan lapang dengan bentuk flat lembut bergaris tipis hijau tua: satu jendela besar, garis lantai, satu-dua perabot, tanaman pot; luar ruangan = bukit lembut dan satu pohon`,
    light: `cahaya pagi = bidang krem/terakota sangat pucat tembus pandang dari jendela, tirai tipis bergoyang pelan`,
    ref: `@dhanyindraswara (Threads), teknik flat minimalis`,
    finish: `clean`,
    hint: `minimalis tenang: kabut hijau sage di atas lantai hijau tua, bentuk flat lembut, satu aksen terakota`,
    label: `Tenang Minimalis`,
    look: `crayon`,
    colors: [`#eef0e6`, `#2f4a3a`, `#d9734e`],
    caption: `elegan`,
    accent: `#d9734e`,
    calmCamera: !0,
    bg: {
      paper: G(`kabut sage terang`, `#f1f2ea`, `#d6dfcf`, `mist`, `rgba(110,140,110,0.22)`, !1),
      dusk: G(`pagi persik`, `#f6e9dc`, `#e4d6c4`, `mist`, `rgba(150,120,90,0.22)`, !1),
      night: G(`malam hijau tua`, `#22382c`, `#16261e`, `mist`, `rgba(170,200,170,0.14)`, !0),
    },
    direction:
      'Minimalis tenang & lembut: ilustrasi 2D FLAT yang sederhana, sedikit objek, banyak ruang kosong, nuansa pagi yang segar. Palet hijau sage: #6f8f72, #a9bfa5, hijau tua #2f4a3a, krem #f5f2ea, putih; HANYA SATU aksen TERAKOTA #d9734e untuk hal terpenting (matahari, hari yang terisi, napas, buah). Outline tipis hijau tua (`stroke: "#2f4a3a", width: 3, wobble: 0, hatch: false`) atau bentuk tanpa outline, sudut membulat. Benda berdiri di atas lantai: garis tanah y 930, lantai gelap dari latar mulai y 960. Isinya dari kalimat scene itu, digambar sesederhana mungkin dengan sedikit benda dan banyak ruang kosong; rasa yang dicari: tenang, organik, ritme harian (contoh rasanya: lingkaran napas yang mengembang, deret titik hari yang terisi, daun yang melayang), bukan daftar benda wajib. Aksen penting diberi cahaya lembut (2-3 lingkaran terakota alpha 0.08-0.15 di belakangnya). Gerakan PELAN & halus: fade in, naik sedikit, melayang, berayun (ease inOut); hindari membal keras, guncangan, dan objek 3D. Jangan gambar teks besar di bagian atas (y 130-330), itu tempat subtitle.',
  },
  {
    id: `kinetik`,
    ref: `tankazunori0914 (skillry.dev), teknik tipografi kinetik`,
    finish: `clean`,
    hint: `tipografi kinetik: latar hijau-tinta gelap, huruf condensed putih es, aksen kuning amber, kata bertumpuk & angka berputar`,
    label: `Kinetik HUD`,
    look: `crayon`,
    colors: [`#0b1416`, `#e6f4f1`, `#ffb000`],
    caption: `ketik`,
    accent: `#ffb000`,
    calmCamera: !0,
    bg: {
      paper: G(`hijau tinta gelap`, `#10201f`, `#081110`, `grain`, `rgba(230,244,241,0.05)`, !0),
      dusk: G(`biru petrol gelap`, `#0f1d26`, `#070e13`, `grain`, `rgba(230,244,241,0.05)`, !0),
      night: G(`hitam kehijauan`, `#0a1010`, `#040707`, `grain`, `rgba(230,244,241,0.04)`, !0),
    },
    direction:
      'Tipografi kinetik: TULISAN adalah visual utama, ilustrasi minimal. Palet: putih es #e6f4f1 untuk teks utama, aksen kuning amber #ffb000, abu kehijauan #4d6461 untuk yang tidak aktif. Teks besar pakai `s.text3d` (font condensed tebal otomatis) RATA KIRI di x 70 untuk kalimat yang BERTUMPUK: tiap kata/frasa satu baris (size 90-120), naik dari bawah sambil memudar masuk satu per satu mengikuti narasi, frasa terpenting warna aksen lalu diberi garis bawah aksen tebal yang memanjang. Angka dan jam dibuat seperti ODOMETER: tiap digit berputar vertikal sampai berhenti di nilainya. Elemen khas lain: coretan bar aksen yang mencoret kata satu per satu, huruf raksasa (size 150-200, `depth: 10-12, side: "#b37a00"`) yang jatuh masuk huruf demi huruf, stempel kotak bergaris aksen yang menghentak miring, deret blok kecil yang menyala satu per satu sebagai penghitung. Tanpa label pojok atau bingkai layar. Gerakan tegas & berirama: naik, berputar, coret, hentak; tanpa objek 3D, tanpa arsiran, tanpa gambar kartun.',
  },
  {
    id: `neongame`,
    ref: `mappletour (skillry.dev), teknik cahaya neon`,
    finish: `clean`,
    hint: `game platformer neon: latar ungu gelap berbintang, platform bergaris neon, tokoh kotak hijau, tulisan neon berongga, nyawa & bintang`,
    label: `Neon Game`,
    look: `crayon`,
    colors: [`#140d2a`, `#39ff88`, `#ff8a1f`],
    caption: `glitch`,
    accent: `#39ff88`,
    calmCamera: !0,
    bg: {
      paper: G(`ungu tua berbintang`, `#1c1236`, `#0f0920`, `stars`, `rgba(179,140,255,0.5)`, !0),
      dusk: G(`biru malam berbintang`, `#101a38`, `#080d1f`, `stars`, `rgba(120,200,255,0.45)`, !0),
      night: G(`hitam keunguan`, `#0c0818`, `#05030b`, `stars`, `rgba(179,140,255,0.35)`, !0),
    },
    direction:
      'Game PLATFORMER neon: dunia gelap berbintang tempat cerita dijalankan seperti level game. Objek dan garis MENYALA (`ctx.shadowColor` warna garis, `ctx.shadowBlur` 14-22, lalu gambar), palet hijau neon #39ff88, oranye #ff8a1f, ungu muda #b38cff, merah #ff4d6d, putih. TOKOH: kotak hijau neon POLOS bersudut membulat (~52px) dengan bingkai dalam tipis yang lebih terang, TANPA mata atau wajah, yang berlari, melompat dalam lengkung, gepeng saat mendarat, dan meninggalkan jejak kotak kecil yang memudar. Dunia: platform persegi panjang berGARIS neon ungu (isian hampir transparan), duri segitiga merah, koin oranye bulat yang melayang, pintu/bendera akhir level. TEKS BESAR berupa tulisan NEON BERONGGA: `ctx.strokeText` tebal 6px warna neon dengan glow, lalu garis putih tipis 1.5px di atasnya, berkedip sebentar saat menyala ("STAGE 1", "STAGE CLEAR!", "ERROR!"). Elemen game: nyawa berbentuk hati (`s.shape(s.shapes.heart(58))`), bintang penilaian (`s.shapes.star(5, 56, 24)`) yang menghentak satu per satu, angka "+1" yang melayang naik, kilatan layar merah singkat saat kena. Gerakan lincah seperti game: lari, lompat, hentak, ledakan kotak kecil; tanpa objek 3D, tanpa arsiran.',
  },
  {
    id: `pitch`,
    ref: `ik-builds (skillry.dev), teknik presentasi minimal`,
    finish: `clean`,
    hint: `presentasi minimal: kertas putih & biru malam, diagram geometris garis tipis, satu aksen biru kobalt, label mono bernomor`,
    label: `Pitch Minimal`,
    look: `crayon`,
    colors: [`#f6f5f1`, `#2b59ff`, `#16171c`],
    caption: `sorot`,
    accent: `#2b59ff`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`kertas putih bersih`, `#f7f6f2`, `#ecebe6`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`abu hangat`, `#efede8`, `#e2dfd8`, `none`, `rgba(0,0,0,0)`, !1),
      night: G(`biru malam`, `#121a33`, `#0a0f20`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'Presentasi minimal ala slide keynote: sangat sedikit objek, rapi, banyak ruang kosong. Pesan dijelaskan dengan DIAGRAM GEOMETRIS garis tipis: lingkaran yang tergambar lalu saling beririsan (irisan diisi biru kobalt), titik-titik di grid yang tersambung garis, batang perbandingan polos, garis waktu dengan titik, panah lurus tipis, kotak yang membelah jadi dua. Garis tinta #16171c width 2-3 (putih #eef0f7 di latar gelap), isian lembut biru alpha 0.14, dan HANYA SATU aksen BIRU KOBALT #2b59ff untuk bagian yang paling penting. Label kecil mono abu #9097a8 (`s.text` size 15-18) bernomor ("01  IDE", "02  BERDUA") dengan garis pendek di depannya. Angka atau kata kunci besar boleh berdiri sendiri (`s.text3d` size 120-160, tanpa ekstrusi). Gerakan tenang dan presisi: garis tergambar, bentuk bergeser ke posisinya (ease out), isian menyebar pelan; tanpa objek 3D, tanpa arsiran, tanpa tulisan tangan, tanpa tokoh manusia.',
  },
  {
    id: `carakerja`,
    ref: `@haadziq_f (Threads), teknik video cara kerja satu shot`,
    finish: `clean`,
    hint: `cara kerja 3D: satu benda 3D dibongkar tanpa transisi, kamera zoom & berputar ke tiap bagian, latar biru-abu, judul ringkas dengan plat stabilo & meteran bulat kecil`,
    label: `Cara Kerja`,
    look: `scribble3d`,
    colors: [`#eef2f7`, `#3b5bdb`, `#1c2433`],
    caption: `pop`,
    accent: `#4dabf7`,
    calmCamera: !0,
    continuous: !0,
    plainBg: !0,
    bg: {
      paper: G(`biru-abu terang`, `#eef2f7`, `#e3e9f1`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`biru-abu terang`, `#eef2f7`, `#e3e9f1`, `none`, `rgba(0,0,0,0)`, !1),
      night: G(`biru malam`, `#151b26`, `#0e131c`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'Video penjelas CARA KERJA dalam SATU SHOT 3D TANPA TRANSISI: seluruh video membahas SATU benda yang cocok dengan topiknya (laptop, ponsel, kulkas, celengan, mesin kopi, jam, sepeda, pompa, otak/jantung sebagai model) yang dibuka dan dibongkar pelan-pelan. Engine tidak memberi transisi dan tidak menggerakkan kamera, jadi KAMU kameranya. WAJIB 3D SUNGGUHAN, bukan gambar datar: salin helper 3D dari contoh gaya ini (`view`, `P`, `box`, `quad`, `ring`, `shade`, `mixHex`), lalu rakit benda dari banyak `box` (alas, dinding, tutup, komponen) dengan koordinat dunia x kanan, y belakang, z atas; tiap box otomatis menampilkan sisi atas/depan/samping yang menghadap kamera dengan terang-gelap dari arah cahaya. Bagian yang bergerak diputar di 3D lewat opsi `T` (mis. tutup berputar di engsel, pintu membuka, roda berputar), detail permukaan (layar, tombol, label, bilah kipas) pakai `quad`/`ring` di bidang 3D. Gambar dari belakang ke depan dan dari bawah ke atas. Warna box selalu hex (#rrggbb), jangan rgb(). CARA MENULIS: (a) tulis fungsi `world(st, yaw)` yang menggambar benda LENGKAP; SALIN persis di semua scene supaya bentuk, ukuran, dan warnanya tidak berubah; `st` berisi keadaan yang berubah (tutup 0..1, layar menyala, casing terangkat 0..1, suhu, putaran). (b) kamera `{ x, y, z, yaw }` dibuat dengan `aim([x, y, z], zoom, yaw)` (titik 3D di tengah layar), definisikan kamera bernama di atas (`CAM_WHOLE`, `CAM_BASE`, ...) dan gambar lewat `shoot(cam, st)` TANPA clip: benda boleh mengisi layar sampai ke atas dan berada di belakang judul. (c) KESINAMBUNGAN: kamera scene ini DIMULAI persis dari kamera akhir scene sebelumnya lalu bergerak halus dengan `move(a, b, t0, t1)` ke bagian yang sedang dibahas dan BERHENTI TEPAT di kamera akhirnya: lihat utuh sambil berputar pelan (yaw berubah 0.3-0.5), mendekat ke komponen (zoom 1.8-2.5), geser ke komponen lain. Tulis kamera awal dan akhir di komentar baris pertama (`// kamera: CAM_WHOLE -> CAM_BASE`). (d) BONGKAR: casing/penutup terangkat lurus ke atas dan memudar sehingga komponen di dalamnya terlihat, lalu komponen itu bekerja (memanas jadi oranye, kipas berputar, cairan mengalir, roda gigi berputar). TATA LETAK LAYAR (tidak ikut zoom, DIGAMBAR TERAKHIR di atas benda): (1) JUDUL RINGKAS DUA BARIS di kiri atas: label langkah mono kecil tinta "02 / 05" size 16 dengan garis pendek di y 66 (x 72); baris pertama `s.text3d` size 38 depth 0 `align: "left"` tinta #1c2433 di y 104 (x 70) dengan pendar terang di sekitarnya (`ctx.shadowColor = "rgba(238,242,247,0.95)"`, `ctx.shadowBlur = 22`, gambar dua kali); baris kedua size 34 huruf PUTIH di atas PLAT STABILO biru kobalt #3b5bdb (rect r 10 bergaris tepi putih tebal 3, x 62, y 126, tinggi 46, lebar mengikuti teks dan memanjang masuk) di y 149. Judul berganti per bagian. Judul boleh sedikit kena benda, tapi tidak boleh menutupi bagian yang sedang dibahas. (2) METERAN BULAT KECIL di kanan atas (pusat 596, 104, r 45): lingkaran putih di belakangnya, busur 270° abu #dbe2eb yang TERISI warna keadaan sesuai angka, angka `s.text3d` size 26 di tengah yang MENGHITUNG mengikuti gerakan, satuan kecil abu di bawahnya ("°C prosesor", "sudut layar", "% terbuka"), dan kapsul putih kecil di bawah meteran berisi titik warna + kata keadaan kapital: abu #6b7685 "MATI"/"TERTUTUP", biru #3b5bdb "BEKERJA"/"TERBUKA", hijau #12b886 "MENYALA"/"DINGIN", oranye #ff7a45 "PANAS", merah #e03131 "BAHAYA". DETAIL: label komponen `s.tag("← KIPAS", x, y, { size: 16, fill: "#1c2433" })` yang menempel di komponennya (posisi layar dari `toScreen(cam, [x, y, z])`); kata efek stiker miring `s.text3d("WUUSH!", x, y, { size: 40, color: "#4dabf7", side: "#1c2433", depth: 6, rotate: -0.1, draw: s.pop(t0, 0.4) })` hanya di momen puncak; boleh kartu perbesaran (kotak putih r 12 dengan judul mono kecil "DIPERBESAR") untuk detail kecil. Palet dingin dan bersih: aluminium #c3ccd8 / #aeb8c6, permukaan terang #d5dce6, gelap #2a3140 / #1c2433, papan sirkuit biru #22577a, aksen biru kobalt #3b5bdb dan biru langit #4dabf7, hijau #12b886 untuk yang aktif/aman, oranye #ff7a45 untuk panas, tembaga #d08850 untuk pipa/kabel. Outline tinta tipis #1c2433. Gerakan mekanis sebab-akibat yang tenang dan presisi; tanpa burst energi, tanpa coretan, tanpa tokoh kartun, tanpa wajah. Pakai tema "paper" untuk semua scene agar latarnya menyambung.',
  },
  {
    id: `diorama`,
    finish: `clean`,
    hint: `diorama data: papan miniatur 3D siang hari (rumah, pohon, jalan, koin), grafik batang 3D tumbuh dari papan, kartu data putih, bab bernomor`,
    label: `Diorama Data`,
    look: `scribble3d`,
    colors: [`#bfe6b8`, `#f06c64`, `#253041`],
    caption: `kotak`,
    accent: `#f06c64`,
    calmCamera: !0,
    continuous: !0,
    plainBg: !0,
    bg: {
      paper: G(`langit pagi pastel`, `#d9eefb`, `#fbf1e4`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`langit pagi pastel`, `#d9eefb`, `#fbf1e4`, `none`, `rgba(0,0,0,0)`, !1),
      night: G(`langit senja lembut`, `#c9d6f2`, `#f7d9cf`, `none`, `rgba(0,0,0,0)`, !1),
    },
    direction:
      'DIORAMA DATA: seluruh video terjadi di SATU papan miniatur 3D siang hari (seperti mainan di atas meja) yang difilmkan dalam satu shot bersambung tanpa transisi; engine tidak menggerakkan kamera, KAMU kameranya. Papan persegi berumput mint di atas tanah cokelat muda; di atasnya benda-benda kecil yang mewakili cerita: rumah beratap (dompet, keluarga, diri sendiri), toko/kedai, pabrik, sekolah, bank, pohon kerucut, kolam, jalan, mobil, koin emas, bendera. Angka dan perbandingan ditampilkan sebagai BATANG 3D yang tumbuh langsung dari papan, tumpukan koin yang meninggi, atau bangunan baru yang jatuh dan berdiri. WAJIB 3D SUNGGUHAN: salin renderer dari contoh gaya ini (`view`, `P`, `depth`, `solid`, `cuboid`, `roofSolid`, `cylSolid`, `coneSolid`, `decal`, `disc`, `put`/`flush`, `shadow`, `shade`) dan rakit semua benda dari solid itu; benda berdiri didaftarkan lewat `put([x, y, z], () => ...)` lalu `flush(yaw)` supaya tergambar dari jauh ke dekat, beri `shadow` di bawahnya, jalan/kolam pakai `decal` di permukaan papan. Warna solid selalu hex (#rrggbb). CARA MENULIS: (a) fungsi `world(st, yaw)` menggambar papan LENGKAP; SALIN persis di semua scene, keadaan yang berubah lewat `st` (tumbuh, aliran koin, tinggi batang, tumpukan, bangunan baru). (b) kamera bernama dari `aim([x, y, z], zoom, yaw)` (`CAM_TOWN`, `CAM_ROAD`, ...), digambar lewat `shoot(cam, st)` yang meng-clip ke jendela y 250-874. (c) kamera scene DIMULAI persis dari kamera akhir scene sebelumnya lalu `move(a, b, t0, t1)` ke bagian yang dibahas dan berhenti tepat di sana: lihat seluruh papan sambil berputar pelan (yaw), mendekat ke satu bangunan (zoom 1.2-1.6), mundur dan berputar ke deretan batang. Tulis kamera awal dan akhir di komentar baris pertama. TATA LETAK LAYAR (tidak ikut zoom): (1) HEADER BAB di atas: kartu putih r 26 (x 40-672, y 126-230) dengan bayangan lembut, bulatan koral #f06c64 berisi nomor bab putih, teks kecil abu mono "BAB 2 DARI 5", dan judul bab `s.text3d` size 36-40 depth 0 rata kiri warna tinta #253041. Satu bab per bagian cerita, bab boleh berlanjut beberapa scene. (2) KARTU DATA putih r 20 berbayang yang naik masuk: label kecil abu kapital, angka besar `s.text3d` (koral #f06c64 untuk biaya/masalah, toska #2a9d8f untuk hasil baik) yang MENGHITUNG, catatan kecil di bawahnya; letakkan di pojok yang tidak menutupi benda yang dibahas. (3) label benda `s.tag("KEDAI KOPI", x, y, { size: 19, fill: "#253041" })` di atas bendanya (posisi dari `toScreen`). Kata efek stiker `s.text3d("NAIK!", ..., { color: "#ffc23d", side: "#253041", depth: 6 })` hanya di momen puncak. Palet pastel siang: rumput #bfe6b8, tanah #cdb08a, krem dinding #fff6e8, koral #f06c64 / #f7b2ad, toska #2a9d8f / #9fd8d2, biru langit #5aa9e6, emas koin #ffc23d, pohon #5fb376, tinta #253041. Gerakan seperti mainan yang hidup: bangunan jatuh lalu berdiri, koin menggelinding di jalan, batang tumbuh berurutan, tumpukan meninggi; tenang dan jelas, tanpa coretan, tanpa wajah, tanpa tokoh kartun (orang cukup bidak kecil silinder + bola bila perlu). Pakai tema "paper" untuk semua scene agar latarnya menyambung.',
  },
  {
    id: `aurora`,
    finish: `clean`,
    hint: `kaca aurora: kartu kaca buram melayang di atas aurora ungu tengah malam, judul dengan kata bergradasi, garis waktu langkah & bilah progres`,
    label: `Kaca Aurora`,
    look: `crayon`,
    colors: [`#1d1336`, `#b197fc`, `#8ce0ff`],
    caption: `garis`,
    accent: `#b197fc`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`ungu tengah malam`, `#1d1336`, `#0f0a20`, `none`, `rgba(0,0,0,0)`, !0),
      dusk: G(`ungu nila gelap`, `#1a1840`, `#0c0b22`, `none`, `rgba(0,0,0,0)`, !0),
      night: G(`hitam keunguan`, `#120c22`, `#08060f`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'KACA AURORA: tampilan antarmuka modern yang tenang dan mewah, cocok untuk tutorial, tips produktivitas, perbandingan cara lama vs cara baru, dan langkah-langkah. Latar ungu tengah malam polos sudah ada; di setiap scene SELALU gambar dulu pita aurora yang bergerak pelan (fungsi `aurora(warm)` dari contoh: 2-3 gradasi radial besar dengan `globalCompositeOperation = "screen"`, lilac #b197fc dan biru es #8ce0ff; versi hangat peach #ffb38a dan merah muda #ff8fc7 untuk "cara lama" / masalah). Salin helper dari contoh gaya ini (`aurora`, `glass`, `txt`, `kicker`, `headline`, `task`) dan gambar dengan `ctx` mentah, selalu di dalam `ctx.save()`/`ctx.restore()`. ELEMEN: (1) KICKER kecil kapital berjarak huruf lebar di y 150 ("CARA LAMA", "CARA BARU", "LANGKAH 2"). (2) HEADLINE besar `headline(a, b, c1, c2)` di y 222: kata pertama putih, kata kunci diisi GRADASI (lilac ke biru es, atau peach ke merah muda untuk masalah) dengan pendar lembut; turun ke baris kedua sendiri kalau kepanjangan. (3) KARTU KACA buram (`glass`): isian putih transparan bergradasi, garis tepi tipis, kilau di tepi atas, bayangan lembut; berisi ikon kotak warna membulat, judul putih tebal, keterangan abu lilac #a79fc4. Bentuk isi kartu: daftar tugas, notifikasi/toast, kartu rencana, panel progres dengan bilah gradasi yang terisi dan persen yang menghitung, checklist yang tercentang satu per satu, GARIS WAKTU VERTIKAL dengan titik yang menyala berurutan, perbandingan dua kolom. Gerakan halus dan premium: kartu meluncur/naik sambil memudar masuk, kartu berserakan miring terbang ke tengah lalu melebur jadi satu, titik menyala, bilah terisi, toast turun dari atas; kartu yang diam melayang pelan. Tanpa objek 3D, tanpa coretan, tanpa tokoh kartun, tanpa wajah, tanpa warna hijau mint/toska sebagai warna utama.',
  },
  {
    id: `pixelbook`,
    paintsBackdrop: !0,
    backdrop: `pixel art empat nada hijau: dinding berbata/ubin, lantai, jendela, pintu, perabot (kasur, meja, rak) seperti peta game RPG, tampak samping atau dari atas, dari kotak-kotak 10-26px`,
    light: `cahaya = blok nada terpucat #cadc9f yang jatuh dari jendela/lampu, bayangan = blok nada gelap, berkedip patah-patah`,
    ref: `henritoivar (skillry.dev), teknik pixel art`,
    finish: `clean`,
    hint: `layar pixel: layar LCD hijau empat warna, sprite pixel, kotak dialog & menu RPG, quest dan EXP`,
    label: `Layar Pixel`,
    look: `crayon`,
    colors: [`#9bbc0f`, `#0f380f`, `#306230`],
    caption: `ketik`,
    accent: `#306230`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`layar LCD hijau`, `#a7c414`, `#8bac0f`, `grid`, `rgba(15,56,15,0.10)`, !1),
      dusk: G(`layar LCD pucat`, `#c4d48a`, `#a9bd62`, `grid`, `rgba(15,56,15,0.10)`, !1),
      night: G(`layar LCD gelap`, `#306230`, `#1d461d`, `grid`, `rgba(202,220,159,0.10)`, !0),
    },
    direction: `Layar game genggam pixel 4 warna: SEMUA gambar hanya memakai empat nada hijau LCD: tergelap #0f380f, gelap #306230, terang #8bac0f, terpucat #cadc9f. Benda utama digambar sebagai PIXEL ART: kotak-kotak persegi (10-26px) dari peta warna (array string, satu karakter = satu nada, "." = kosong), tanpa outline tambahan, tanpa gradasi. Cerita disajikan seperti GAME RPG: kotak dialog berbingkai ganda (rect pucat, garis tergelap 6px, garis dalam gelap 3px) yang mengetik teks huruf per huruf, menu pilihan dengan kursor segitiga pixel yang berkedip dan berpindah, bar EXP yang terisi blok demi blok, deret bintang/hari yang menyala, sprite benda sesuai topik (jam weker, matahari, buku, koin, kunci, pintu, peta) yang bergetar atau muncul pixel demi pixel. Teks pakai font pixel (\`ctx.font = '400 30px "Press Start 2P"'\`) warna tergelap. Gerakan patah-patah seperti game lama: muncul per pixel, berkedip, bergeser per kotak; tanpa objek 3D, tanpa arsiran, tanpa warna di luar empat nada hijau.`,
  },
  {
    id: `reel`,
    ref: `genelab-999 (skillry.dev), teknik motion tipografi`,
    finish: `clean`,
    hint: `poster tegas: krem, hitam, merah sinyal & sedikit kuning, blok warna yang meluncur, angka raksasa, coretan merah`,
    label: `Reel Tegas`,
    look: `crayon`,
    colors: [`#f2efe8`, `#111111`, `#e63323`],
    caption: `pop`,
    accent: `#e63323`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`krem poster`, `#f2efe8`, `#e9e4d9`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`merah sinyal`, `#e63323`, `#d42b1c`, `none`, `rgba(0,0,0,0)`, !0),
      night: G(`hitam pekat`, `#121212`, `#0a0a0a`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'Poster bergerak yang tegas ala Swiss: komposisi bersih, kontras tinggi, rata kiri, setiap scene satu ide besar. Palet ketat: krem #f2efe8, hitam #111111, merah sinyal #e63323, dan sedikit kuning #ffd400 hanya untuk angka. Komposisi dibangun dari BLOK WARNA persegi panjang tanpa sudut membulat yang meluncur masuk dari tepi layar (membelah layar, balok daftar, pita miring), lalu ANGKA atau KATA raksasa (`s.text3d`, depth 0, size 100-420, font condensed otomatis) JATUH ke tempatnya dan diam. Elemen khas: angka besar sebagai pusat perhatian, daftar bernomor berupa balok bertumpuk, pita merah miring yang mencoret, lingkaran pie yang terisi searah jarum jam, garis tebal hitam. Gerakan presisi dengan easing tajam (cepat lalu berhenti mati), berirama; tanpa bayangan, tanpa gradasi, tanpa label teknis, tanpa objek 3D, tanpa tokoh.',
  },
  {
    id: `ruang`,
    ref: `garmdotcom (skillry.dev), teknik gambar tangan`,
    finish: `clean`,
    hint: `rumah cerita gambar tangan: rumah dua lantai terbelah dengan empat ruangan berwarna pastel, ruangan aktif menyala, tokoh pindah ruangan`,
    label: `Ruang Cerita`,
    look: `crayon`,
    colors: [`#e8f1f4`, `#d9654c`, `#bfe3dd`],
    caption: `tangan`,
    accent: `#d9654c`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`langit pagi, rumah terbelah`, `#e8f1f4`, `#d6e7ee`, `house`, `rgba(59,47,42,0.85)`, !1),
      dusk: G(`langit sore, rumah terbelah`, `#fbe6d2`, `#f3d2b6`, `house`, `rgba(59,47,42,0.85)`, !1),
      night: G(`malam, rumah berlampu`, `#232a44`, `#1a1f33`, `house`, `rgba(230,220,200,0.6)`, !0),
    },
    direction:
      'Rumah cerita gambar tangan: latar sudah berupa RUMAH DUA LANTAI TERBELAH (seperti rumah boneka) dengan empat ruangan, jangan gambar ulang rumahnya. Ruangan: 0 kiri atas (x 60-360, y 300-560, lantai y 552), 1 kanan atas (x 360-660, y 300-560, lantai y 552), 2 kiri bawah (x 60-360, y 560-840, lantai y 832), 3 kanan bawah (x 360-660, y 560-840, lantai y 832, pintu depan di dinding luar). Tiap scene pilih SATU ruangan sebagai panggung: ruangan lain diredupkan dengan persegi #1b1626 alpha 0.42 di atasnya, sehingga ruangan aktif terlihat menyala. Tokoh `s.person` kecil (size 170-200) berdiri/duduk dengan kaki di lantai ruangan itu, dan pindah ruangan mengikuti cerita. Perabot sederhana sesuai kegiatan (kasur, wastafel dan cermin, meja makan, rak buku, sofa, meja kerja) dengan garis tinta coklat tua yang sedikit goyah (`stroke: "#3b2f2a", width: 2.5-3, wobble: 1.2, hatch: false`) dan isian rata: krem #fbf6ea, kayu #b77a4c, kuning #f3c94f, terakota #d9764a, biru #4a7ab7. Bunyi dan reaksi ditulis tangan kecil miring ("kring!", "segar!") tanpa bingkai ledakan atau stempel. Di luar rumah boleh ada matahari/bulan gambar tangan di langit atas (y 80-250). Gerakan lembut seperti buku cerita: ruangan menyala, benda bergetar kecil, uap mengepul, tokoh berjalan. Tanpa objek 3D dan tanpa arsiran.',
  },
  {
    id: `produk`,
    ref: `qinelke (skillry.dev), teknik promo aplikasi`,
    finish: `clean`,
    hint: `promo aplikasi gelap: latar arang dengan cahaya koral, ponsel di tengah, ubin fitur membulat, tombol yang ditekan`,
    label: `Produk Gelap`,
    look: `crayon`,
    colors: [`#18181b`, `#ff6a4d`, `#ffb38a`],
    caption: `sorot`,
    accent: `#ff6a4d`,
    calmCamera: !0,
    bg: {
      paper: G(`arang dengan cahaya koral`, `#1d1b1c`, `#121113`, `wash`, `rgba(255,106,77,0.16)`, !0),
      dusk: G(`coklat gelap hangat`, `#2a1d1a`, `#151010`, `wash`, `rgba(255,179,138,0.16)`, !0),
      night: G(`hitam pekat`, `#111113`, `#08080a`, `wash`, `rgba(255,106,77,0.10)`, !0),
    },
    direction:
      'Promo aplikasi bergaya gelap dan hangat: latar arang dengan cahaya koral lembut (sudah ada di latar). Palet: krem #f5efe6 untuk teks utama, KORAL #ff6a4d untuk kata kunci, tombol dan angka penting, persik #ffb38a sebagai aksen kedua, abu hangat #8c8780 untuk label, permukaan #26262b. PONSEL di tengah sebagai panggung utama: badan hitam membulat (r 46) dengan layar arang dan poni kecil, naik dari bawah; isi layar berganti sesuai kalimat (kartu yang membalik, api dengan angka beruntun, daftar pelajaran, grafik kecil, pesan masuk). Fitur ditampilkan sebagai UBIN membulat berwarna (112px, r 28) dengan ikon flat sederhana di dalamnya yang melayang keluar di sekitar ponsel. Judul besar rata kiri di x 60 (`s.text3d`, depth 0, size 90-120), 1-2 kata per baris, baris terakhir koral. Ajakan bertindak berupa tombol kapsul koral besar yang DITEKAN (mengecil sebentar, riak cincin persik), lalu berubah jadi tanda selesai. Gerakan halus dan meyakinkan: naik + fade, membalik, menghitung, meletup; tanpa tabel data, tanpa kolom pencarian, tanpa stempel neon, tanpa objek 3D, tanpa tokoh kartun.',
  },
  {
    id: `heboh`,
    ref: `als-link (skillry.dev), teknik promo pop`,
    finish: `clean`,
    hint: `promo heboh: latar biru kobalt/oranye/hitam polos, lempeng warna miring yang menghentak, lencana harga bergerigi, panah zigzag`,
    label: `Promo Heboh`,
    look: `crayon`,
    colors: [`#1f3cff`, `#ff7a00`, `#b8ff3c`],
    caption: `karaoke`,
    accent: `#b8ff3c`,
    calmCamera: !0,
    bg: {
      paper: G(`biru kobalt polos`, `#2341ff`, `#1a33e0`, `bigGrid`, `rgba(255,255,255,0.07)`, !0),
      dusk: G(`oranye menyala`, `#ff8a1a`, `#ff6a00`, `bigGrid`, `rgba(0,0,0,0.06)`, !1),
      night: G(`hitam pekat`, `#121212`, `#0a0a0a`, `bigGrid`, `rgba(255,255,255,0.05)`, !0),
    },
    direction:
      'Promo heboh yang berani dan padat: semuanya besar, tebal, sedikit miring. Palet ketat: biru kobalt #1f3cff, oranye #ff7a00, hijau stabilo #b8ff3c, hitam #0d0d0d, putih. Komposisi dibangun dari LEMPENG WARNA miring (persegi panjang tajam tanpa outline, rotate ±0.04-0.08) yang MENGHENTAK masuk dari ukuran lebih besar ke ukurannya (scale 1.5 → 1 dalam 0.2 dtk), masing-masing berisi kata kapital tebal (`s.text3d`, depth 0, size 60-90) berkontras tinggi. Elemen khas: LENCANA HARGA bergerigi banyak (`s.shape(s.shapes.star(18, r, r * 0.84))`) yang berputar pelan berisi angka raksasa, garis-garis ledakan pendek tebal di sekelilingnya, PANAH ZIGZAG tebal yang tergambar menunjuk sesuatu, papan angka yang membalik (flip) menghitung mundur, kapsul tombol stabilo berbingkai hitam tebal yang memantul, kursor tangan/panah yang mengklik. Gerakan energik: hentak, putar, balik, pantul, klik. Tanpa pita teks berjalan, tanpa kartu stiker bertumpuk, tanpa objek 3D, tanpa arsiran.',
  },
  {
    id: `edukasi`,
    ref: `@hanum_nonadigital (Threads), teknik potongan kertas`,
    finish: `clean`,
    hint: `edukasi kertas: potongan kertas di atas lembar kerja & meja kraft, label berpaku payung, cocok untuk materi sains`,
    label: `Edukasi Kertas`,
    look: `crayon`,
    colors: [`#d9b98c`, `#fbf6ea`, `#2a9d8f`],
    caption: `kotak`,
    accent: `#f07a5a`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`meja kertas kraft`, `#dcbd90`, `#caa676`, `craft`, `rgba(0,0,0,0)`, !1),
      dusk: G(`meja kraft hangat`, `#e3b98a`, `#cf9d6c`, `craft`, `rgba(0,0,0,0)`, !1),
      night: G(`meja gelap`, `#2c2a35`, `#1d1c24`, `craft`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'Video edukasi bergaya PROYEK KERAJINAN SEKOLAH: semua benda berupa potongan kertas berwarna rata tanpa garis tepi (`stroke: "none", wobble: 0, hatch: false`), masing-masing dengan bayangan kertas lembut (bentuk yang sama digeser 4px ke kanan dan 6px ke bawah, warna #2b2a28 alpha 0.16, di belakangnya). Latar sudah berupa MEJA KRAFT dengan LEMBAR KERJA krem di tengah (x 43-677, y 90-860): taruh semua potongan di atas lembar kerja itu, jangan gambar ulang meja atau kertasnya. Palet: koral #f07a5a, toska #2a9d8f, kuning #f6c143, navy #26355d, biru #4f8fd9, hijau #5cb85c, krem #fffaf0, putih. Jelaskan konsep di kalimat scene itu dengan model potongan kertas yang bisa bergerak, seperti alat peraga di kelas yang dibuat KHUSUS untuk topik ini (contoh rasanya: tata surya, timbangan, irisan tanah, roda gigi; untuk topik uang bisa celengan dan grafik kertas, untuk kesehatan diagram tubuh, untuk waktu jam kertas). Beri nama bagian penting dengan TAG KERTAS (persegi warna dengan teks kapital putih, atau krem dengan teks gelap) yang ditempel PAKU PAYUNG bulat koral di tengah atasnya, sedikit miring. Panah tebal koral yang melengkung untuk menunjukkan gerak. Tokoh manusia tidak wajib; kalau perlu, satu tokoh potongan kertas kecil di pinggir. Gerakan seperti alat peraga digerakkan tangan: potongan meletup masuk, berputar, bergeser, jarum berputar.',
  },
  {
    id: `garis`,
    ref: `@hanum_nonadigital (Threads), teknik ikon garis`,
    finish: `clean`,
    hint: `garis tinta: kertas krem & hijau hutan, ikon garis tinta tipis dengan satu aksen hijau, teks kapital bergaris bawah`,
    label: `Garis Tinta`,
    look: `crayon`,
    colors: [`#f6f1e7`, `#12a37f`, `#24201a`],
    caption: `garis`,
    accent: `#12a37f`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`kertas krem`, `#f7f2e8`, `#efe8da`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`krem hangat`, `#f8eedf`, `#f0e1cb`, `none`, `rgba(0,0,0,0)`, !1),
      night: G(`hijau hutan gelap`, `#14231d`, `#0b1612`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'Minimalis dengan GARIS TINTA: ilustrasi digambar dengan garis tipis rapi warna tinta (#24201a di latar terang, #eef2ea di latar gelap) `width: 3-5, wobble: 0, hatch: false`, dan SATU aksen HIJAU #12a37f untuk bagian yang jadi jawaban/harapan (jalur yang berhasil, titik yang naik, cahaya di balik pintu), dengan hijau pucat #d5f2e8 sebagai isian lembut. Ceritakan pesan sebagai METAFORA GARIS yang kamu rancang dari kalimat scene itu (contoh cara berpikirnya: jalan terputus lalu tersambung, dua rute yang berbeda nasib, pintu yang terbuka; cari metafora sendiri yang paling pas, jangan mengulang contoh ini). Satu metafora besar per scene, letaknya bebas di area ilustrasi, garisnya MUNCUL DENGAN DIGAMBAR (`draw: s.at(...)`), lalu aksen hijau datang belakangan sebagai jawabannya. Latar krem dipakai untuk kebanyakan scene; latar gelap (night, hijau hutan) untuk momen penegasan. Gerakan pelan dan tenang: garis tergambar, titik melompat lembut, bentuk berayun. Tanpa label pojok, tanpa tokoh manusia kecuali benar-benar perlu, tanpa objek 3D dan tanpa arsiran.',
  },
  {
    id: `cahaya`,
    ref: `@pikiranliarr (TikTok), teknik garis tergambar`,
    finish: `glow`,
    hint: `jejak cahaya: ikon garis putih es menyala di malam biru tinta, digambar titik cahaya, kamera menyusuri garis tanah, aksen biru langit/mint/merah muda`,
    label: `Jejak Cahaya`,
    look: `crayon`,
    colors: [`#101828`, `#e9f0ff`, `#6fd3ff`],
    caption: `redup`,
    accent: `#6fd3ff`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(
        `biru tinta, bintang & cakrawala putus-putus`,
        `#15203a`,
        `#090e1c`,
        `ridge`,
        `rgba(200,220,255,0.10)`,
        !0,
      ),
      dusk: G(`ungu malam`, `#1f1733`, `#0d0918`, `ridge`, `rgba(220,200,255,0.10)`, !0),
      night: G(`hitam kebiruan`, `#0c111c`, `#04060b`, `ridge`, `rgba(200,220,255,0.07)`, !0),
    },
    direction:
      'Penjelasan bergaya JEJAK CAHAYA: ilustrasi ikon garis tipis putih es yang menyala di latar malam biru tinta, tanpa isian solid. Garis `width: 3`, `wobble: 0, hatch: false`, warna utama putih es #e9f0ff; cahayanya otomatis dari engine. Tiga warna MAKNA: biru langit #6fd3ff untuk angka, data, waktu, uang; mint #7ef0b0 untuk hal baik, solusi, pertumbuhan; merah muda #ff6f91 untuk masalah, bahaya, kerugian. Pilih benda dan contoh dari topik scene itu sendiri, jangan pakai adegan bawaan. CARA ANIMASI (wajib): (1) setiap objek MUNCUL DENGAN DIGAMBAR, bukan membal: `draw: s.at(t0, 0.3-0.9)` ditambah `pen: true` supaya ada titik cahaya yang menelusuri ujung garisnya; objek digambar berurutan mengikuti kalimat, bagian demi bagian. (2) GARIS TANAH: satu garis horizontal putih es di y 760 (`s.line(-40, 760, 760 + pan, 760, { draw, pen: true })`), digambar dari kiri ke kanan di awal scene; benda berdiri di atasnya. (3) Boleh KAMERA MENYUSURI: bungkus gambar dalam `s.group({ x: -pan }, ...)` dengan `pan` naik halus (mis. `pan = s.ease.inOut(s.clamp((s.t - 1) / 1.2, 0, 1)) * 320`) supaya objek baru digambar di kanan dan objek lama keluar layar. Tokoh berupa figur garis dengan KEPALA LINGKARAN (`s.circle` r 18-26) dan badan garis melengkung lembut (bukan kepala kotak), tinggi 120-260, boleh melambai atau melangkah dengan `s.wave`. Ikon garis sederhana sesuai topik: jam, dompet, ponsel, kalender, rumah, buku, grafik garis yang tergambar naik/turun, tangga, gembok, bola lampu, panah melengkung, centang besar. Untuk persentase/porsi pakai BATANG atau LINGKARAN progres yang terisi TITIK-TITIK kecil (kisi titik r 3-4 yang muncul satu per satu), bukan isian solid. Angka penting besar warna makna (`s.text` size 70-100) dan label kecil di atas objek (`s.text` size 26-30). Hiasan: bintang kecil empat sudut yang berkelip di sekitar momen baik, garis putus-putus melengkung untuk alur. Pakai `s.sfx("swish")` saat garis besar digambar dan `s.sfx("tick")` saat titik muncul. Tanpa isian solid, tanpa objek 3D, tanpa arsiran, tanpa wajah, jangan gambar latar.',
  },
  {
    id: `rasi`,
    finish: `clean`,
    hint: `rasi cerita: tokoh dan benda dari bintang yang menyala lalu tersambung garis tipis, malam hijau tua, cocok untuk cerita reflektif dan motivasi`,
    label: `Rasi Cerita`,
    look: `crayon`,
    colors: [`#06211f`, `#dfeee8`, `#7fe3c0`],
    caption: `redup`,
    accent: `#7fe3c0`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`malam hijau tua`, `#08302c`, `#031312`, `none`, `rgba(0,0,0,0)`, !0),
      dusk: G(`malam biru hijau`, `#0a2a34`, `#041116`, `none`, `rgba(0,0,0,0)`, !0),
      night: G(`hitam kehijauan`, `#051a18`, `#010807`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'RASI CERITA: cerita hening yang digambar sebagai RASI BINTANG, cocok untuk motivasi, renungan, kisah hidup, dan pelajaran. SEMUA tokoh dan benda dibentuk dari BINTANG (titik bercahaya) yang menyala satu per satu lalu tersambung GARIS TIPIS, bukan dari garis utuh atau bentuk terisi. Salin helper dari contoh gaya ini (`sky`, `star`, `link`, `rasi`, `person`, `POSES`, `BODY`, `word`) dan gambar dengan `ctx` mentah di dalam `ctx.save()`/`ctx.restore()`. Setiap scene: mulai dengan `sky()`, lalu SATU gagasan visual saja dengan banyak ruang kosong. Warna MAKNA: putih bulan #dfeee8 untuk hal biasa, jade #7fe3c0 untuk harapan, hasil, kemajuan; merah muda #ff8fa3 untuk luka, kegagalan, kehilangan; hijau redup #6f9a93 untuk yang jauh atau belum berarti. Tokoh memakai `person(x, y, skala, "stand"|"reach"|"sit", t0)` dan boleh menambah pose sendiri dengan titik yang sama. MAKNA DATANG DARI SAMBUNGAN: bintang berserakan = bingung atau belum berarti; garis yang gagal menyambung lalu pudar = usaha yang belum berhasil; bintang yang akhirnya tersambung jadi bentuk (gunung, rumah, pohon, kunci, hati, jalan) = puncak cerita. Bentuk digambar dengan sedikit titik di sudut-sudutnya, 5-16 bintang, tiap bentuk harus tetap mudah dikenali. Gerakan pelan dan tenang: `s.pop` untuk bintang, garis tumbuh, bintang jatuh atau padam, tidak membal besar. Kata di layar maksimal 1-3 kata (`word`, serif besar di y 110-170 atau di y 800), sisanya biarkan narasi. Pakai `s.sfx("tick")` saat bintang menyala dan `s.sfx("sparkle")` di puncak. JANGAN memakai figur garis bercahaya utuh, pantulan di lantai, garis lantai, lampu emas, atau angka penghitung di atas layar. Tanpa isian solid besar, tanpa objek 3D, tanpa wajah, jangan gambar latar selain `sky()`.',
  },
  {
    id: `belah`,
    finish: `clean`,
    hint: `belah warna: layar terbelah batas miring hijau botol & salmon, benda flat yang warnanya terbalik saat menembus batas, cocok untuk tips dan edukasi cepat`,
    label: `Belah Warna`,
    look: `crayon`,
    colors: [`#0d4a3c`, `#ff8c69`, `#fff1dc`],
    caption: `kotak`,
    accent: `#fff1dc`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`hijau botol`, `#0d4a3c`, `#0d4a3c`, `none`, `rgba(0,0,0,0)`, !0),
      dusk: G(`hijau botol`, `#0d4a3c`, `#0d4a3c`, `none`, `rgba(0,0,0,0)`, !0),
      night: G(`hijau botol`, `#0d4a3c`, `#0d4a3c`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'BELAH WARNA: layar dibelah SATU BATAS MIRING jadi dua warna keras, hijau botol #0d4a3c di atas dan salmon #ff8c69 di bawah, cocok untuk tips, keuangan, produktivitas, dan penjelasan cepat. Salin helper dari contoh gaya ini (`side`, `field`, `both`, `slab`, `disc`, `word`) dan gambar dengan `ctx` mentah. ATURAN UTAMA: (1) Setiap scene dimulai `field(a, b)`, batas berjalan dari (0, a) ke (720, b); selalu miring, a dan b berbeda minimal 120, jangan pernah datar. (2) BATAS ITU PEMAIN UTAMA: animasikan a dan b di setiap scene, misalnya menyapu, naik seperti air, atau menukik mengikuti benda. (3) SEMUA benda digambar lewat `both(a, b, (main, shade, back) => { ... })`, sehingga bagian benda di atas batas berwarna salmon dan bagian di bawahnya hijau: warnanya TERBALIK tepat di garis batas. Inilah ciri gaya ini, jadi tiap scene wajib punya benda yang menembus batas. Pakai warna dari argumen `main`, `shade`, `back`, bukan warna tetap. (4) Benda FLAT geometris tanpa outline dan tanpa gradasi: lingkaran, kotak membulat, dan `slab` (kotak dengan sisi tebal di bawahnya), dirakit jadi koin, toples, ponsel, batang grafik, kalender, tas, kunci sesuai topik scene. (5) Kata besar kapital font tebal warna krem #fff1dc (`word`), maksimal 1-2 kata, muncul setelah benda mendarat. Gerakan tegas dan cepat: jatuh, memantul, menyapu, `s.ease.back`. Pakai `s.sfx("whoosh")`, `s.sfx("thud")`, dan `s.sfx("pop")`. Tanpa warna biru tua atau kuning, tanpa barcode, tanpa objek 3D, tanpa coretan, tanpa wajah, tanpa bayangan lembut. Letakkan benda utama di y 150-820; warna batas boleh sampai bawah.',
  },
  {
    id: `tiket`,
    finish: `clean`,
    hint: `tiket info: tiket kertas berlubang di meja hijau pucat, sobekan yang lepas, cap stempel yang menghantam, manik langkah di tepi kiri`,
    label: `Tiket Info`,
    look: `crayon`,
    colors: [`#e7eedb`, `#2b1d3f`, `#0f8b8d`],
    caption: `sorot`,
    accent: `#0f8b8d`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`hijau pucat`, `#eef3e4`, `#dfe8d0`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`krem hijau`, `#f3f1df`, `#e4e4c8`, `none`, `rgba(0,0,0,0)`, !1),
      night: G(`ungu tua`, `#2b1d3f`, `#1a1128`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'TIKET INFO: informasi disusun sebagai TIKET KERTAS di atas meja hijau pucat polos, cocok untuk tips, langkah-langkah, daftar, panduan, dan pengumuman. Salin helper dari contoh gaya ini (`txt`, `outline`, `ticket`, `stamp`, `rail`) dan gambar dengan `ctx` mentah. ELEMEN: (1) TIKET (`ticket`): isian krem atau warna, tanpa outline tebal, ada bayangan lembut. Pakai `tear` dan `stub` untuk SOBEKAN berwarna di sisi kiri dengan garis lubang-lubang dan takik di kedua tepinya; nomor atau kode kecil ditaruh di sobekan. Isi tiket: label mono kecil kapital ("TARGET", "LANGKAH 2", "BULAN 3"), judul font tebal, keterangan abu. (2) SOBEK: gerakan khas gaya ini, sobekan lepas di garis lubangnya lalu jatuh atau terbang dengan sedikit miring, membawa angka atau hal yang dipisahkan. (3) CAP (`stamp`): cap karet berbingkai ganda yang menghantam dari atas, sedikit miring, tembus pandang seperti tinta ("GAGAL", "BENAR", "BERHASIL"). Maksimal satu cap per scene, di momen penegasan. (4) MANIK LANGKAH (`rail`): deret manik vertikal di x 40 yang terisi sesuai kemajuan video; selalu gambar di tiap scene, dan taruh tiket di x 84 ke kanan. Warna: tinta ungu tua #2b1d3f, toska #0f8b8d untuk positif, plum #b23a7a untuk masalah, kuning #f4b41a hanya sebagai aksen kecil. Gerakan: tiket meluncur masuk dengan `s.ease.back`, dibagikan satu per satu, kipas beberapa tiket. Pakai `s.sfx("paper")` dan `s.sfx("thud")` untuk cap. JANGAN memakai kertas kotak-kotak atau garis grid, outline tebal, bayangan keras, bar judul atau penunjuk waktu di atas layar, lingkaran hiasan besar, dan warna oranye. Tanpa objek 3D, tanpa coretan, tanpa wajah.',
  },
  {
    id: `panduan`,
    finish: `clean`,
    hint: `panduan navy: layar biru tua bercahaya dengan grid halus, kartu UI rapi, label mono kecil, aksen kuning, penanda langkah dan penggaris bab di bawah; cocok untuk tutorial, langkah-langkah, panduan ibadah, dan edukasi`,
    label: `Panduan Navy`,
    look: `crayon`,
    colors: [`#0b224f`, `#fed509`, `#f4f7ff`],
    caption: `panduan`,
    accent: `#fed509`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`navy bercahaya`, `#0a1f47`, `#050f21`, `navy`, `rgba(40,96,200,0.42)`, !0),
      dusk: G(`biru malam`, `#0c2350`, `#06122a`, `navy`, `rgba(60,110,220,0.45)`, !0),
      night: G(`navy gelap`, `#071733`, `#030915`, `navy`, `rgba(30,80,180,0.32)`, !0),
    },
    direction:
      'PANDUAN NAVY: penjelasan langkah demi langkah yang tampil seperti LAYAR PANDUAN digital yang tenang dan rapi, di atas latar navy bercahaya dengan grid halus (latar sudah digambar engine). Cocok untuk tutorial, cara, urutan langkah, panduan ibadah, dan edukasi. Salin helper dari contoh gaya ini (`txt`, `enter`, `step`, `tag`, `card`, `check`, `row`, `tiles`, `ruler`) dan gambar dengan `ctx` mentah. SUSUNAN TETAP setiap scene: (1) PENANDA LANGKAH `step(n, "Judul")` di kiri atas area ilustrasi (kotak kuning kecil berisi nomor + judul putih tebal), kalau scene membahas langkah tertentu. (2) LABEL MONO `tag("MASJIDIL HARAM · TAMPAK ATAS")`: huruf kapital mono kecil dalam bingkai tipis, menerangkan apa yang sedang dilihat. (3) SATU elemen utama di tengah: KARTU UI (`card`) berisi daftar langkah (`row` dengan centang kuning `check` yang muncul saat kalimatnya diucapkan), kartu doa/kutipan, kartu penghitung (`tiles` 1..n yang terisi kuning satu per satu dengan angka besar "3 / 7"), garis waktu titik-titik bernomor yang tersambung garis kuning, peta/diagram tampak atas dari garis tipis (lingkaran putus-putus, titik kuning bergerak di jalurnya, label mono kecil), atau ilustrasi sederhana flat (siluet tanpa wajah, benda dengan isian gelap dan tepi tipis). (4) PENGGARIS BAB `ruler("Langkah 2 · Tawaf", ["Ihram", "Tawaf", "Sa\'i"])` di bawah: judul bab putih, garis tick, nama bab sekarang kuning di tengah dan bab sebelum/sesudahnya redup; pakai di SETIAP scene dengan nama bab yang konsisten sepanjang video. WARNA: navy kartu #0b224f, tepi tipis rgba(150,180,240,0.3), teks putih #f4f7ff, teks kedua abu biru #8e9bb8, kuning #fed509 HANYA untuk aksen (nomor langkah, centang, titik aktif, angka penting, garis progres). Huruf: Poppins tebal untuk judul, Space Mono kecil kapital untuk label. GERAK tenang dan presisi: elemen masuk dengan `enter` (pudar sambil naik 12-20px), berurutan mengikuti kalimat, centang dan angka muncul tepat saat kata itu diucapkan, titik kuning bergerak halus di jalurnya; tanpa membal besar, tanpa goyang. Pakai `s.sfx("click")` untuk centang, `s.sfx("tick")` untuk angka/tile, `s.sfx("swipe")` untuk kartu masuk. Kartu putih (`card(..., { fill: "#ffffff" })` dengan judul biru #1d4fd8) hanya untuk ajakan seperti "Simpan video ini". JANGAN memakai warna lain yang mencolok, gradasi pelangi, objek 3D, coretan, wajah, logo atau nama merek, dan jangan gambar latar. Jangan taruh apa pun di y 120-330 (tempat subtitle di atas).',
  },
  {
    id: `lentera`,
    added: `2026-11-21`,
    ref: `14 reel dakwah & edukasi Indonesia (IG/YouTube/FB), teknik ruang senja + metafora benda`,
    finish: `clean`,
    hint: `lentera kajian: ruang senja hangat bercahaya emas, ide jadi satu benda bercahaya (tiket antrean, struk, timbangan, kartu hukum), chip sumber, penghitung, tokoh pil tanpa wajah; cocok untuk kajian, fiqh, hadis, tips, dan cerita reflektif`,
    label: `Lentera Kajian`,
    look: `crayon`,
    colors: [`#5a3a44`, `#f5c04a`, `#fff3e0`],
    caption: `gelap`,
    accent: `#f5c04a`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`ruang senja mauve`, `#7a4f58`, `#3e2830`, `lentera`, `rgba(255,190,120,0.42)`, !0),
      dusk: G(`ungu magrib`, `#5b3f7a`, `#241a38`, `lentera`, `rgba(255,170,120,0.38)`, !0),
      night: G(`malam indigo`, `#25264a`, `#0e0e1e`, `lentera`, `rgba(140,150,255,0.22)`, !0),
    },
    direction:
      'LENTERA KAJIAN: penjelasan hangat dan premium di RUANG SENJA (dinding bercahaya lampu, lantai lebih gelap mulai y 950, debu melayang; latar sudah digambar engine, JANGAN gambar latar). Cocok untuk kajian, fiqh, hadis, tips, keuangan, dan cerita reflektif. Salin helper dari contoh gaya ini (`txt`, `enter`, `glow`, `card`, `ticket`, `chip`, `check`, `person`, `counter`, `title`) dan gambar dengan `ctx` mentah. SALIN helper PERSIS, jangan ganti warna bawaannya: `title` default krem CREAM #fff3e0 (kata kunci saja yang berwarna), semua teks di dinding krem atau emas, TIDAK PERNAH gelap/coklat/INK di atas dinding (dinding ini mauve GELAP, bukan terang; jangan buat konstanta INK, jangan beri `title` parameter warna dasar; angka besar seperti 2,5% juga krem atau emas, bukan oranye redup). PRINSIP UTAMA: setiap gagasan abstrak dijadikan SATU BENDA NYATA yang bercahaya, yang kamu pilih sendiri dari kalimatnya (urutan = tiket nomor antrean, kewajiban = struk dengan cap, pertimbangan = timbangan, hukum = kartu "wajib/sunnah", waktu = matahari di lintasan busur titik-titik, kebiasaan = penghitung hari); benda yang sama boleh berlanjut ke scene berikutnya supaya terasa satu cerita. SUSUNAN: (1) Scene pertama = HOOK: `title(["Baru gajian.", "Bayar utang dulu", "atau nabung dulu?"], {utang: ORANGE, nabung: PURPLE})` di y 200-330 dengan kata kunci berwarna, dan benda utama di bawahnya. (2) Benda utama di tengah (y 380-900), selalu dengan `glow` hangat di belakangnya; benda flat dengan gradasi lembut, sudut membulat, tepi atas lebih terang (rim light), bayangan lembut di lantai. (3) Kalau kalimat menyebut dalil/riwayat/data, tampilkan `chip("HR. Bukhari 596")` kecil di kiri atas (y 150); jangan mengarang nomor riwayat, tulis sumber umum saja kalau ragu. (4) Angka atau kemajuan pakai `counter("HARI", n)` atau tiket bernomor. (5) Scene terakhir = AJAKAN: chip putih `chip("Tulis \'lanjut\' di komen", ..., { light: true })` dan tanda tanya/centang. WARNA MAKNA, konsisten sepanjang video: emas #f5c04a untuk cahaya dan kata kunci, oranye #f08a3c untuk pilihan/hal pertama, ungu #8a5ad8 untuk pilihan/hal kedua, toska #5ad0c0 untuk benar/berhasil, merah #f05a4a untuk salah/masalah, krem #fff3e0 untuk teks, panel gelap #2a1c24. TOKOH: `person` = sosok PIL putih krem tanpa wajah dan tanpa leher (kepala bulat menempel di badan), boleh peci/jilbab; pose berdiri, rukuk, sujud, duduk. GERAK tenang tapi hidup: benda masuk dengan `s.ease.back` (pop sedikit miring lalu lurus), kartu meluncur 20-40px sambil pudar, centang muncul tepat saat kata diucapkan, angka menghitung naik, matahari bergerak di busurnya, cahaya berdenyut pelan `s.wave`. Pakai `s.sfx("pop")` untuk benda, `s.sfx("tick")` untuk angka, `s.sfx("correct")` untuk centang, `s.sfx("stamp")` untuk cap. JANGAN: panel/kartu besar yang membingkai seluruh scene (dinding tetap terlihat polos, benda berdiri langsung di dinding dan lantai), teks gelap di dinding, wajah, leher, outline hitam tebal, objek 3D, coretan, warna neon, teks panjang di dalam gambar (maksimal 4 kata per benda), dan apa pun di y 1000 ke bawah (tempat subtitle).',
  },
  {
    id: `nurmalam`,
    added: `2026-11-21`,
    ref: `2 reel dakwah Indonesia (IG), teknik garis emas setLineDash + glow shadowBlur di malam indigo`,
    finish: `clean`,
    hint: `malam bercahaya: malam indigo bertabur debu bintang, garis emas tipis (bingkai lengkung, cincin) yang menggambar dirinya pelan, judul serif elegan, kutipan miring, struk dan cincin progres; cocok untuk renungan, hadis, kutipan, dan cerita menenangkan`,
    label: `Malam Bercahaya`,
    look: `crayon`,
    colors: [`#141a45`, `#e8c978`, `#f6ecd8`],
    caption: `redup`,
    accent: `#e8c978`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`indigo pekat`, `#141a45`, `#070a1f`, `nurmalam`, `rgba(90,100,210,0.30)`, !0),
      dusk: G(`ungu malam`, `#241a4e`, `#0b0a24`, `nurmalam`, `rgba(150,100,210,0.28)`, !0),
      night: G(`hitam kebiruan`, `#0b1129`, `#03050f`, `nurmalam`, `rgba(60,90,170,0.22)`, !0),
    },
    direction:
      'MALAM BERCAHAYA: renungan yang tenang dan premium di MALAM INDIGO PEKAT bertabur debu bintang dengan pendar biru-ungu di tengah (latar sudah digambar engine, JANGAN gambar latar). Salin helper dari contoh gaya ini (`txt`, `enter`, `pop`, `glow`, `sparkle`, `dust`, `archPts`, `ringPts`, `trace`, `lab`, `title`, `chip`, `card`, `check`, `stamp`) dan gambar dengan `ctx` mentah. PRINSIP UTAMA: hampir semuanya GARIS EMAS TIPIS (lebar 3, glow `shadowBlur` 14) yang MENGGAMBAR DIRINYA PELAN lewat `trace(pts, p)`: bingkai lengkung masjid (`archPts`), cincin (`ringPts`), atau bentuk lain yang kamu susun dari titik-titik (timbangan, hati); p dianimasikan 0..1 selama 1.2-1.6 detik dengan `s.ease.inOut` dan ujung garis diberi kepala bercahaya (`head: true`). Garis kedua yang lebih tipis dan redup menemani garis utama. Setiap gagasan jadi SATU benda atau bentuk garis. SUSUNAN: (1) `lab("RENUNGAN SABAR", 360, 170)`: label kapital kecil berjarak dengan garis tipis di kiri-kanan. (2) JUDUL serif tebal krem lewat `title([...], { kata: CORAL })` di y 280-380 (hook) dengan kata kunci miring berwarna; KUTIPAN lewat `title(lines, { kata: GOLD }, t0, y, 40, true)` yang serba miring. (3) Benda utama di y 340-800: cincin progres (angka serif besar di tengah, busur coral dengan kepala bercahaya), struk kertas krem bergerigi di bawah dengan baris teks dan cap `stamp`, bingkai lengkung berisi kutipan dengan tanda kutip besar coral. BINGKAI LENGKUNG selalu BESAR seperti contoh: `archPts(360, 195, 470, 745)` + garis dalam `archPts(360, 219, 430, 721)` (bukan kecil), isinya HANYA tanda kutip coral di y 400, kutipan `title(lines, {kata: GOLD}, t0, 560, 40, true)` maksimal 2 baris, dan chip di y 780; JANGAN taruh gambar/ikon lain di dalam bingkai (tumpang tindih dengan kutipan). Scene hook: label + judul di atas, SATU benda garis besar (cincin atau bentuk) berpusat di y 600 berdiameter 300-380 dengan `glow` di belakangnya; bentuk garis buatanmu harus tebal dan jelas (stroke 3.5 + glow), bukan kecil dan samar. (4) `chip("KUTIPAN BIJAK", 360, 850)` kecil di tepi bawah bingkai atau di atas sebagai sumber; jangan mengarang nomor riwayat, tulis sumber umum saja kalau ragu. (5) Scene penutup boleh MEKAR: matahari putih membesar dari tengah lalu seluruh scene menjadi krem #f6ecd8 dengan teks tinta #10163a (lapisan krem memudar habis di y 880-1000 supaya subtitle tetap terbaca), dengan chip ajakan di bawah teks. WARNA MAKNA: emas #e8c978 untuk garis, cahaya, dan kata kunci positif; coral #e8705f untuk tanda kutip, amarah, masalah, dan cap; krem #f6ecd8 untuk teks dan kertas; tinta #10163a untuk teks di atas krem; panel #171d4c. Huruf: Playfair Display untuk judul dan kutipan, Plus Jakarta Sans kapital kecil untuk label, Space Mono untuk struk. GERAK pelan dan sinematik: garis menggambar, teks naik 14-20px sambil pudar kata demi kata, benda masuk dengan `s.ease.back` miring sedikit lalu lurus, angka menghitung naik. SFX: `sparkle` saat garis mulai, `pop` benda, `tick` angka, `stamp` cap, `rise` cincin. Tokoh bila perlu: sosok pil krem tanpa wajah dan tanpa leher (kepala bulat menempel di badan). JANGAN: wajah, leher, warna neon, outline hitam tebal, objek 3D, coretan, isian warna terang besar kecuali saat mekar, teks panjang di dalam gambar (maksimal 4 kata per benda; kutipan maksimal dua baris), gambar latar atau bintang sendiri, dan apa pun di y 1000 ke bawah (tempat subtitle).',
  },
  {
    id: `garisemas`,
    added: `2026-11-21`,
    ref: `2 reel IG (ikon garis putih + satu benda emas, pantulan lantai; bar progres bercahaya), teknik panggung hitam`,
    finish: `clean`,
    hint: `garis emas: panggung hampir hitam, ikon garis putih tipis dengan SATU benda emas menyala, pantulan lantai, garis putus-putus, bar progres emas, label mono dalam tanda kutip; cocok untuk edukasi, teknologi, refleksi, dan penjelasan singkat`,
    label: `Garis Emas`,
    look: `crayon`,
    colors: [`#0b0b0f`, `#f2c14e`, `#f3f1ea`],
    caption: `redup`,
    accent: `#f2c14e`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`hitam arang`, `#0b0b0f`, `#050507`, `garisemas`, `rgba(255,236,190,0.10)`, !0),
      dusk: G(`hitam hangat`, `#120e09`, `#070504`, `garisemas`, `rgba(255,200,120,0.11)`, !0),
      night: G(`hitam biru`, `#080b12`, `#030408`, `garisemas`, `rgba(170,190,255,0.08)`, !0),
    },
    direction:
      'GARIS EMAS: penjelasan tenang dan mewah di PANGGUNG HAMPIR HITAM (pendar tipis di tengah, garis cakrawala di y 800, lantai gelap di bawahnya, vinyet; latar sudah digambar engine, JANGAN gambar latar). Cocok untuk edukasi, teknologi, refleksi, dan penjelasan singkat. Salin helper dari contoh gaya ini (`txt`, `enter`, `pen`, `mono`, `quote`, `pill`, `link`, `bar`, `stand`) beserta ikon yang kamu butuhkan, dan gambar dengan `ctx` mentah. PRINSIP: setiap gagasan jadi IKON GARIS TIPIS (stroke 3px, tanpa isian padat, sudut membulat) yang kamu rancang sendiri dari kalimatnya (HP, baterai, matahari, termometer, mobil, kunci, jam, rumah). SUSUNAN TETAP tiap scene: (1) `pill("TOPIK · KATA", 360, 165)` pil gelap bertepi emas di atas. (2) `quote(...)` label mono KAPITAL berjarak lebar dalam tanda kutip di y 245 (maksimal 2 baris, tiap baris <= 30 karakter), kata kunci emas. (3) Teks kecil mono emas + `bar(...)`: bar progres terisi emas sampai nilai tertentu, dengan rentang bayangan putus-putus sampai batas, tick dan angka kecil di bawahnya; di y 390-420. (4) Dua atau tiga ikon berdiri di cakrawala lewat `stand(x, t0, (act, r) => ..., act)`: ikon digambar dari titik 0,0 ke atas, dan `stand` otomatis membuat PANTULAN LANTAI (salinan terbalik alpha 0.16) di bawah garis. Tinggi ikon 200-300 supaya ujung atasnya di bawah y 480. (5) `link(...)` garis emas putus-putus yang menyambung ikon satu ke ikon lain. ATURAN EMAS: SATU benda emas aktif per scene (stroke emas + pendar, `act` true), sisanya putih krem #f3f1ea; di scene berikutnya benda emas boleh pindah. WARNA: latar #0b0b0f, putih krem #f3f1ea, emas #f2c14e, emas isian rgba(242,193,78,0.2-0.5), abu redup rgba(243,241,234,0.5) untuk tick; boleh satu aksen merah redup untuk bahaya. TOKOH: kalau perlu orang, sosok garis tipis tanpa wajah dan tanpa leher (kepala bulat menempel di badan). GERAK pelan dan presisi: ikon muncul naik 18px sambil pudar (`stand`), kata kunci dan label muncul dengan `enter`, bar terisi atau terkuras dengan `s.ease.inOut`, angka menghitung, garis putus-putus merayap, benda emas berdenyut halus `s.wave`. Pakai `s.sfx("pop")` untuk ikon, `s.sfx("tick")` untuk angka, `s.sfx("whoosh", t, 0.25)` untuk garis. JANGAN: wajah, leher, isian padat besar (grafik atau kurva juga cukup garis emas tipis, isian maksimal alpha 0.12), ikon kecil atau pucat (tiap ikon utama WAJIB 200-300 tinggi, stroke jelas, di scene mana pun, termasuk saat topiknya abstrak: pilih benda nyata), grafik yang lebih lebar dari 2 ikon, wajah, objek 3D, coretan, warna neon selain emas, gradasi pelangi, teks panjang di gambar, gambar latar, dan apa pun di y 1000 ke bawah (tempat subtitle).',
  },
  {
    id: `kotamalam`,
    added: `2026-11-21`,
    ref: `reel cerita keuangan Indonesia (IG), teknik kota isometrik malam + kartu buku besar`,
    finish: `clean`,
    hint: `kota malam: kota isometrik biru tua dengan jendela hangat dan mobil lewat, satu benda di alas bercahaya, kartu buku besar merah/hijau, saldo besar yang bergulir; cocok untuk keuangan, harga, bisnis, dan cerita berseri`,
    label: `Kota Malam`,
    look: `crayon`,
    colors: [`#2A3358`, `#F2762E`, `#F2C46B`],
    caption: `gelap`,
    accent: `#F2762E`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`malam biru`, `#1b2244`, `#0a0f24`, `kotamalam`, `rgba(242,196,107,0.30)`, !0),
      dusk: G(`senja ungu`, `#3a2f5e`, `#13122e`, `kotamalam`, `rgba(255,170,120,0.30)`, !0),
      night: G(`tengah malam`, `#10152e`, `#05081a`, `kotamalam`, `rgba(242,196,107,0.22)`, !0),
    },
    direction:
      'KOTA MALAM: cerita angka dan uang di atas KOTA ISOMETRIK malam hari (latar sudah digambar engine: gedung kotak 3 sisi biru tua, jendela hangat #F2C46B, pendar lampu jalan; JANGAN gambar latar). Cocok untuk keuangan, harga, bisnis, ke mana uang pergi, dan cerita berseri. Salin helper dari contoh gaya ini (`txt`, `enter`, `out`, `pop`, `glow`, `box`, `lot`, `L`, `car`, `tag`, `title`, `card`, `ledger`, `balance`, `pill`, `sign`, `awning`) dan gambar dengan `ctx` mentah. PROYEKSI TETAP: `P(i, j)` = (360+(i-j)*60, -60+(i+j)*30); sumbu i turun ke kanan, sumbu j turun ke kiri. SUSUNAN TETAP tiap scene: (1) `tag("BAB 1 · KOPI SUSU")` kotak oranye kecil di kiri atas (y 178), nama bab sama sepanjang video. (2) `title([...], {kata: ORANGE})` putih tebal, MAKSIMAL 2 baris di y 252-300, satu atau dua kata kunci oranye. (3) BENDA UTAMA di atas `lot()` (alas gelap bergaris putus, pusat 360,570, benda di y 400-700): rakit dari `box(cx, cy, a, b, h, ...)` (a dan b dalam sel, h piksel; sisi atas #2a3358, kiri #222a4a, kanan #1a2140, warna lain lewat `tone(warna)`), atap bergaris `awning`, papan `sign("KEDAI")`, kardus, semak, cerobong berasap; taruh dengan `L(di, dj)` (di dan dj antara -1,5 dan 1,5). Benda yang sama boleh berlanjut ke scene berikutnya. (4) `car("i", 8.5, dari, ke, t0, t1, warna)` mobil kecil lewat di jalan BELAKANG alas (lajur 8.5, sumbu "i" atau "j"; jangan lajur 12.5, tertutup kartu); 1-2 mobil per scene, van pakai opsi {a: 1, b: 0.46, h: 24, cargo}. (5) `ledger("JUDUL MONO", [["Sewa", "−7 rb"], ...], t0)`: kartu buku besar gelap tembus pandang di y 620-810 (default, jangan diturunkan), 2-3 baris yang muncul saat disebut; selisih "−" merah, "+" hijau. (6) `balance("label", dari, ke, muncul, mulaiGulir, selesaiGulir)`: angka saldo "Rp 25.000" rata kiri tepat di bawah judul (label y 358, angka y 408; JANGAN di bawah y 820, itu tempat subtitle; jangan ubah y default), putih lalu bergulir dan berubah MERAH kalau turun, HIJAU kalau naik. Scene terakhir = AJAKAN: `out()` menghilangkan ledger lalu kartu voting (`card`, label oranye "VOTING EPISODE 2", dua `pill` hijau dan merah). WARNA MAKNA: oranye #f2762e untuk kata kunci dan tag, merah #ff6b5e untuk uang keluar atau rugi, hijau #4fd6a0 untuk untung atau benar, kuning hangat #f2c46b hanya untuk jendela dan lampu, putih #f4f6ff untuk teks, abu biru #8e9bb8 untuk label. Huruf: Plus Jakarta Sans tebal untuk judul dan angka, Space Mono kecil kapital untuk tag dan label. GERAK tenang dan presisi: benda `pop` dengan `s.ease.back`, kartu naik 20px sambil pudar, angka bergulir `s.ease.out`, mobil meluncur lurus, asap dan pendar berdenyut pelan `s.wave`; tanpa goyang besar. Pakai `s.sfx("pop")` untuk benda, `s.sfx("tick")` untuk baris dan angka, `s.sfx("whoosh")` untuk mobil, `s.sfx("correct")` untuk untung. Kalau perlu tokoh: sosok pil tanpa wajah dan tanpa leher. JANGAN: wajah, leher, outline hitam tebal, warna neon, teks panjang di dalam gambar, latar baru, benda utama kecil (benda utama WAJIB tinggi >= 130 px dan lebar >= 200 px, rakit dari beberapa `box`), dan apa pun di y 820 ke bawah (tempat subtitle).',
  },
  {
    id: `kapurmalam`,
    added: `2026-11-21`,
    ref: `reel cerita keluarga IG (stick figure kapur, papan navy, tanah bergulir parallax)`,
    finish: `clean`,
    hint: `kapur malam: papan tulis navy bertabur bintang, bulan emas berarsir, stick figure keluarga tanpa wajah berjalan di tanah yang bergulir (parallax), awan coretan merah untuk konflik, penutup hati emas bersinar; cocok untuk cerita keluarga, motivasi, dan renungan`,
    label: `Kapur Malam`,
    look: `crayon`,
    colors: [`#13213f`, `#f2c14e`, `#eef0f4`],
    caption: `redup`,
    accent: `#f2c14e`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`navy papan malam`, `#16274a`, `#101c38`, `kapurmalam`, `rgba(242,193,78,0.14)`, !0),
      dusk: G(`biru malam senja`, `#1b2650`, `#10183a`, `kapurmalam`, `rgba(242,193,78,0.14)`, !0),
      night: G(`navy pekat`, `#0d1730`, `#070d1c`, `kapurmalam`, `rgba(242,193,78,0.10)`, !0),
    },
    direction:
      'KAPUR MALAM: cerita bergulir di papan tulis navy malam (latar, bintang, dan butiran kapur sudah digambar engine, JANGAN gambar latar). Salin helper dari contoh gaya ini (`R`, `K`, `L`, `P`, `E`, `ink`, `hatch`, `tw`, `moon`, `world`, `tree`, `lamp`, `man`, `bike`, `rider`, `storm`, `heart`) dan gambar dengan `ctx` mentah. SEMUA garis lewat `ink(titik, warna, lebar, seed, draw)`: goresan kapur GANDA yang goyah dengan offset ber-seed (tetap sama tiap frame, JANGAN pakai Math.random atau acak per frame); `draw` 0..1 membuat garis tergambar goresan demi goresan: gambar tiap benda baru dari 0 ke 1 dalam 0,4-0,9 detik (`K(t0, len)`). Isian hanya arsiran miring tipis (`hatch`), tanpa isian solid. SUSUNAN TETAP: (1) `moon(350, 250, 60, GOLD)` di langit setiap scene (bulan emas berarsir; saat konflik `RD` merah redup, tutup dulu bulan lama dengan lingkaran #13213F) dan beberapa bintang berkedip `tw([...])`. (2) `world(sc, { warm })` menggambar garis tanah miring yang BERGULIR, bukit dan pohon jauh yang bergerak LEBIH LAMBAT (parallax), pohon dan tiang lampu dekat sama cepat dengan tanah. `sc` = jarak tempuh dalam piksel, naikkan terus (misalnya `s.t * 95`) selama tokoh berjalan; berhenti pelan dengan `sc = 140 * s.ease.out(K(0, 1.4))` saat cerita tertahan. Tanah ada di y 720 (`gY(x + sc)` untuk tinggi tanah di x), semua tokoh berdiri di atasnya (subtitle ada di bawah tanah, jangan menimpanya); ruang di atas tanah (y 150-480) untuk langit, bulan, awan, dan hati. SETIAP scene, juga cerita di dalam rumah, tetap memanggil `tw`, `moon`, dan `world` (rumah/meja/jendela digambar dengan `ink` kecil di atas tanah, di kiri atau kanan, JANGAN menimpa bulan di 350,250; di scene rumah pakai `world(sc, { trees: false })` supaya pohon dekat tidak menumpuk benda). (3) Tokoh dengan `man(x, y, tinggi, { ph, cap, robe, hands })`: stick figure keluarga tanpa wajah dan tanpa leher (kepala menempel di badan), `ph` fase jalan, `cap` peci emas untuk kakek/bapak, `robe` + jilbab untuk ibu/nenek, `hands` posisi tangan (null = mengayun); anak lebih pendek (tinggi 130-150), dewasa 205-250, ibu berjubah `robe` 200-215; JANGAN lebih tinggi dari 260 dan jangan skala ulang `man`. Sepeda: `bike`, dan `rider` untuk anak yang mengayuh. Pakai tokoh yang sama di tiap scene. WARNA MAKNA: putih kapur #eef0f4 untuk garis utama, emas #f2c14e untuk hal hangat (kasih sayang, harapan, bulan, peci, hati), merah redup #d9566a hanya untuk konflik (awan coretan `storm`, bulan merah, benda yang jatuh), biru pucat #8fa6cf untuk latar jauh. GERAK: tokoh berjalan terus di tengah layar sementara dunia bergulir; konflik = awan coretan digambar, gulir melambat sampai berhenti, bulan memerah; penyelesaian = emas kembali, pegangan tangan, gulir jalan lagi. Scene PENUTUP: `heart(x, y, 105, K(0.8, 1.2))` hati emas besar berarsir dengan sinar, di atas kepala tokoh (y 340-560). Pakai `s.sfx("chalk")` saat garis mulai tergambar, `s.sfx("thud")` saat jatuh, `s.sfx("heart")` dan `s.sfx("sparkle")` untuk momen hangat. JANGAN: wajah, leher, isian solid, garis mulus tanpa goyang, warna selain putih/emas/merah redup/biru pucat, objek 3D, bayangan lembut, teks di dalam gambar, dan apa pun di y 1000 ke bawah. Jangan menulis baris komentar yang diawali kata "SCENE" selain penanda scene (merusak pembaca jawaban) dan jangan ganti warna menurut tema; salin helper contoh persis. `P(titik, seed)` = poligon tertutup dari titik [[x,y],...] untuk jendela, meja, atap. Maks sekitar 300 goresan per frame.',
  },
  {
    id: `hitunghari`,
    added: `2026-11-21`,
    ref: `reel IG 'garis hidup' (hitung hari): satu adegan malam terkunci, HUD pil penghitung, satu lampu hangat`,
    finish: `clean`,
    hint: `hitung hari: satu adegan malam navy yang terkunci, satu lampu hangat menyinari tanah, tokoh stik tanpa wajah, pil penghitung HARI yang naik, waktu berjalan lewat angka; cocok untuk kebiasaan, proses, perjalanan 1-30-100 hari, dan kutipan penutup`,
    label: `Hitung Hari`,
    look: `crayon`,
    colors: [`#1c2330`, `#f5a640`, `#fff4e2`],
    caption: `redup`,
    accent: `#f5a640`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`malam navy`, `#1c2330`, `#121820`, `hitunghari`, `rgba(245,166,64,0.13)`, !0),
      dusk: G(`senja biru`, `#262a42`, `#161826`, `hitunghari`, `rgba(245,140,90,0.14)`, !0),
      night: G(`malam pekat`, `#10151f`, `#080b11`, `hitunghari`, `rgba(245,166,64,0.09)`, !0),
    },
    direction:
      'HITUNG HARI: perjalanan waktu diceritakan dalam SATU ADEGAN MALAM YANG TERKUNCI, hampir tanpa kata, cocok untuk kebiasaan, latihan, proses, usaha, dan cerita \'hari 1 / hari 30 / hari 100\'. Latar sudah digambar engine (langit navy datar, tanah gelap mulai y 840, bintang redup, vinyet): JANGAN gambar latar. SALIN SEMUA helper dari contoh gaya ini APA ADANYA (`txt`, `enter`, `glow`, `pill`, `cnt`, `tag`, `moon`, `lamp`, `limb`, `ik`, `stick`, `note`, `typed`, `lampK`, `FY`, `scene`) lalu rakit scene dari helper itu; jangan menulis ulang `stick` atau `lamp` dan jangan menggambar tokoh dari garis sendiri. SUSUNAN TETAP setiap scene: BARIS PERTAMA = `scene({ day: n, stat: ["LABEL", angka, warna?], tag: ["NAMA KEGIATAN", x], u: tinggi tokoh utama, sit: true kalau duduk, lamp: { x, top, arm }, moon: [x, y], flick: true })`. Ini menggambar bulan, SATU lampu hangat (kerucut + kolam cahaya di tanah), dua pil HUD di y 200 (HARI kiri, statistik topik kanan, mis. NYERI, DETAK, LAGU, TEMAN, MENIT; angka dihitung naik lewat `cnt(a, b, t0)`) dan papan krem maksimal 3 kata yang otomatis jatuh tepat di atas kepala tokoh utama (x tag = x tokoh; WAJIB isi u dan sit sesuai `stick`). Lampu SELALU ada di setiap scene; `flick: true` hanya di scene pembuka. Waktu berjalan LEWAT ANGKA dan perubahan kecil, bukan potongan atau lokasi baru. Lantai tokoh dan lampu = `FY` (800): seni penting hanya di y 140-820, subtitle menutup y 850 ke bawah, jadi JANGAN pakai y 905 dan jangan taruh apa pun di bawah FY kecuali bayangan. Tokoh `stick(x, FY, u, opts)` (kepala menempel, TANPA wajah dan leher): `main: true` krem bercahaya, lainnya abu; u 300-400; `pose: "sit"` (bangku), `walk` (s.t * 9 jalan, s.t * 13 lari), `amp` langkah, `lean` miring badan (0.15 lari, 0.9 membungkuk), `knees` 0..1 tangan di lutut (capek), `dir: -1` menghadap kiri, `guitar: { ang }` + `play`. Topik apa pun (lari, buku, warung) tetap pakai `stick`; benda tambahan digambar sederhana, datar, hangat. Tokoh baru masuk dari tepi layar lalu diam di tepi kolam cahaya, tidak menimpa tokoh utama. (5) PENUTUP: scene terakhir = KUTIPAN PENDEK yang diketik `typed([[["teks"]], [["bagian "], ["frasa kunci", ORANGE]]], 0.3, 34, 360, 46, 66)` di y 360-525, 3 baris maksimal, frasa kunci oranye #f5a640, sisanya krem; tokoh duduk kecil (u 300) di bawahnya, `lamp: { top: 600 }` supaya tidak menabrak teks. WARNA: langit navy #1c2330, oranye #f5a640 HANYA untuk cahaya, frasa kunci, dan angka yang berhasil, putih krem #fff4e2 tokoh utama dan angka, abu #9aa3b0 tokoh lain, merah #f05a4a hanya untuk masalah (angka nyeri/gagal). Huruf: Plus Jakarta Sans tebal. GERAK pelan dan presisi: lampu berkedip sebentar lalu menyala (`lampK`), pil muncul dengan `enter`, angka menghitung naik lalu berhenti, tokoh baru berjalan masuk dari tepi layar lalu diam, nada/percikan naik pelan; tanpa membal besar, tanpa goyang kamera. Pakai `s.sfx("click")` saat lampu menyala, `s.sfx("tick")` untuk angka, `s.sfx("step")` untuk langkah, `s.sfx("correct")` saat target tercapai, `s.sfx("type")` saat kutipan. JANGAN: menulis ulang `stick`, tidak memanggil `scene`, melepas lampu, tokoh/kaki di bawah y 840, papan atau teks yang menimpa kepala tokoh, wajah, leher, outline tebal berwarna, objek 3D, coretan, warna neon, lebih dari satu sumber cahaya, latar yang diganti-ganti, teks panjang di gambar, dan bayangan keras.',
  },
  {
    id: `meteran`,
    added: `2026-11-21`,
    ref: `1 reel edukasi IG (tajwid mad), teknik bar kapsul bercahaya + penggaris di panggung coklat-hitam`,
    finish: `clean`,
    hint: `meteran: panggung coklat-hitam berpendar ambar, pil label bertepi warna, bar kapsul bercahaya bertitik dengan rentang putus-putus, penggaris angka, satu warna per kategori; cocok untuk takaran, durasi, perbandingan tingkat, dan penjelasan bertahap`,
    label: `Meteran Cahaya`,
    look: `crayon`,
    colors: [`#1a1109`, `#f6cf6a`, `#f29a3c`],
    caption: `redup`,
    accent: `#f6cf6a`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`coklat gelap`, `#1a1109`, `#060403`, `meteran`, `rgba(255,160,50,0.20)`, !0),
      dusk: G(`kopi bara`, `#22140b`, `#0a0604`, `meteran`, `rgba(255,120,60,0.18)`, !0),
      night: G(`arang hangat`, `#0c0a0a`, `#030202`, `meteran`, `rgba(255,200,120,0.12)`, !0),
    },
    direction:
      'METERAN CAHAYA: penjelasan takaran yang tenang dan premium di PANGGUNG COKLAT-HITAM dengan pendar ambar di tengah dan debu hangat (latar sudah digambar engine, JANGAN gambar latar). Cocok untuk durasi, takaran, tingkat, perbandingan, dan penjelasan bertahap. Salin helper dari contoh gaya ini (`txt`, `enter`, `sub`, `tag`, `chip`, `hero`, `gauge`, `ruler`) PERSIS, jangan ganti warnanya, dan gambar dengan `ctx` mentah. PRINSIP: setiap angka atau tingkat jadi BAR KAPSUL BERCAHAYA yang terisi pelan (`gauge(x, y, w, v, span, warna, t0, nilai, label)`: isi 0..v dengan titik-titik gelap di tiap seperenam, rentang putus-putus sampai `span`, nilai berwarna di kanan, label krem di atasnya), lalu `ruler(...)` penggaris tipis dengan angka kecil dan angka penting yang tebal krem. SUSUNAN TETAP (semua di y 160-790, tengah x 360, bar x 110 lebar 420): (1) `tag("Topik", 360, 175, WARNA)` pil bertepi warna kategori. (2) `sub("keterangan singkat", 232)` miring serif redup. (3) Scene HOOK: `hero("8 jam", 420, 150)` kata atau angka besar krem berpendar emas (maksimal 10 huruf), `chip("keterangan · satuan", 360, 525)`, lalu satu `gauge` di y 640 dan `ruler` di y 700. (4) Scene DAFTAR: 3-5 `gauge` bertingkat, jarak 100px mulai y 345, tiap bar satu warna dan satu label, tanpa hero. (5) Scene PERBANDINGAN: hero + dua gauge (benar dan salah) + ruler. (6) Scene PENUTUP: tiga gauge, ruler, lalu `hero("Pertanyaan?", 740, 66)`. Skala ruler harus sama dengan skala bar (enam ruas = enam label setelah nol). WARNA MAKNA, konsisten sepanjang video: emas #f6cf6a untuk hal utama dan kata kunci, ambar #f29a3c untuk tingkat sedang, toska #7ed8c8 untuk dasar/aman, merah #ff6b4a untuk berat/bahaya/berlebihan, biru pucat #9ab8e6 untuk pilihan khusus, krem #f7ecd5 untuk teks, redup rgba(247,236,213,0.5). Huruf: Poppins tebal untuk label dan angka, Playfair Display miring untuk keterangan. TOKOH: biasanya tidak perlu; bila perlu, sosok pil krem tanpa wajah dan tanpa leher (kepala menempel di badan). GERAK pelan dan presisi: pil dan teks naik 8-16px sambil pudar (`enter`), bar terisi 0.9 detik dengan `s.ease.out`, bar demi bar berjarak 0.2-0.3 detik, hero berdenyut halus lewat `s.wave`. SFX: `s.sfx("pop")` untuk pil, `s.sfx("tick")` tiap bar terisi, `s.sfx("ding")` untuk hero. RINGAN: pendar bar dibuat dari kapsul lebih lebar yang transparan, BUKAN `shadowBlur`; `shadowBlur` hanya untuk satu `hero` per scene, tanpa `ctx.filter`, tanpa loop partikel, tanpa gradasi baru tiap frame, maksimal 60 gambar per frame. JANGAN: wajah, leher, ikon atau ilustrasi besar, objek 3D, coretan, outline hitam tebal, warna neon di luar palet, bar lebih dari 5 sekaligus, teks panjang (label maksimal 3 kata, hero maksimal 10 huruf), gambar latar, dan apa pun di y 820 ke bawah (tempat subtitle).',
  },
  {
    id: `sinar`,
    added: `2026-11-21`,
    ref: `1 reel dakwah Indonesia (IG), teknik sinar baji berputar + bloom radial, kutipan ketik, kartu centang`,
    finish: `clean`,
    hint: `sinar kutipan: malam slate arang atau krem hangat, kata kunci serif miring emas, kutipan diketik dengan kursor karang, bingkai lengkung emas, sinar matahari berputar, kartu centang dan bar progres; cocok untuk kutipan, hadis, nasihat, dan tips singkat`,
    label: `Sinar Kutipan`,
    look: `crayon`,
    colors: [`#232c3b`, `#e8c07a`, `#f4ecdd`],
    caption: `elegan`,
    accent: `#e8c07a`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`krem hangat`, `#f6ead8`, `#efdcc2`, `sinar`, `rgba(255,190,140,0.45)`, !1),
      dusk: G(`slate arang`, `#222b3a`, `#151b27`, `sinar`, `rgba(120,140,190,0.20)`, !0),
      night: G(`navy pekat`, `#10162a`, `#060a16`, `sinar`, `rgba(70,90,160,0.22)`, !0),
    },
    direction:
      'SINAR KUTIPAN: satu kalimat bermakna disajikan tenang dan premium. Latar sudah digambar engine (dusk/night = slate arang, paper = krem hangat). Salin helper dari contoh gaya ini (`txt`, `enter`, `title`, `quote`, `brand`, `star`, `glow`, `rays`, `card`, `row`, `bubble`, `bar`, `arch`, `glass`, `heart`) dan gambar dengan `ctx` mentah. Baris PERTAMA kode: `const LIGHT = true;` (tema paper krem, UTAMAKAN: hook, sinar, kartu) atau `false` (dusk/night, khusus scene kutipan). WARNA: slate #232c3b, krem #f4ecdd (teks di latar gelap), tinta #2a2f3a (teks di latar krem), emas #e8c07a (kata kunci, garis, bar), karamel #b8743a (kata kunci di latar krem), karang #e0594a (tanda kutip besar, kursor, kata penting), hijau #7fae6a (centang). TIPOGRAFI: kata kunci = serif miring (Playfair, italic 700) berwarna emas, sisanya sans tebal (Plus Jakarta 800) krem; label kecil kapital berjarak lebar. SUSUNAN: (1) `brand("CATATAN", "SINAR", 150)` kecil di atas tiap scene. (2) HOOK: `title(["Satu", "kebiasaan kecil..."], { satu: true })` dengan 3 gelembung `bubble` di pinggir. (3) Kutipan = `quote(lines, { kata: true }, t0, y, 44, 28)`: tanda kutip karang besar lalu teks serif ketik huruf demi huruf dengan kursor karang, maksimal 3 baris. Boleh di dalam `arch(120, 200, 480, 600)` (bingkai lengkung emas tipis yang menggambar diri) dengan bar `bar(190, 715, 340, "LABEL", 0.9, t0)`. (4) Momen penting = `rays(360, 330, g)`: sinar 16 baji berputar pelan dari bola cahaya putih, g naik 0..1 dalam 0.9 detik; teks di BAWAH bola (y 520+), bukan di atasnya. (5) Daftar langkah (paper): `card` krem lalu 3 `row`, centang hijau satu per satu selang 0.6 detik. (6) Benda = ikon flat gaya kertas-potong tanpa outline tebal: `heart(x, y, r, c)`, gelas `glass(x, y, w, h, level, t0)`, buku, jam, pintu bercahaya; warna ikon navy #2c4a78, oranye #e8913a, toska #3a9a9a (di bola `rays`, ikon berukuran ~110 px, BUKAN ikon foto). GERAK: semua lewat `enter` (selang 0.15-0.25 detik). SFX: pop, rise+sparkle, type, correct, swipe. JANGAN: gambar latar, teks gelap di slate atau krem di krem, wajah/leher (tokoh siluet pil), lebih dari 2 warna aksen per scene, gradient baru di loop, shadowBlur besar, ctx.filter, loop partikel, teks di bawah y 790; maks ~150 primitif per frame. ATURAN: LAPANG, sedikit elemen, teks kecil (judul maks 58px, isi 30-46px). Kartu centang = kartu 60,320,600,380, 3 `row` di y 460/560/660, judul kecil 22px y 372; TANPA bar di scene kartu. Scene sinar: satu ikon flat di bola (360,330), teks 2 baris y 560-625. Scene kutipan: `arch(120, 200, 480, 600)` tinggi penuh, tengahnya KOSONG: hanya `quote` 1-2 baris pendek (maks 14 huruf per baris, 40px, y 480, cps 40, selesai sebelum 1.8 detik) dan satu bar y 715; tanpa label atau sumber. Hook: judul 2 baris 58px y 430.',
  },
  {
    id: `petang`,
    added: `2026-11-21`,
    ref: `reel kajian & tanya-jawab Indonesia (IG), teknik kamar senja, lantai terakota perspektif, plakat hitam-emas, matahari di busur titik`,
    finish: `clean`,
    hint: `kamar petang: dinding tembaga hangat dengan lantai terakota berperspektif, plakat hitam bertepi emas, mesin antrean dan ponsel navy bergaris cahaya emas, tiket oranye-ungu, matahari di busur titik-titik pada langit ungu; cocok untuk tanya-jawab, tips, urutan, dan sebab-akibat`,
    label: `Kamar Petang`,
    look: `crayon`,
    colors: [`#6b4452`, `#f7c548`, `#7b4fd0`],
    caption: `gelap`,
    accent: `#f7c548`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`ruang senja tembaga`, `#6b4452`, `#3a2230`, `petang`, `rgba(255,190,130,0.42)`, !0),
      dusk: G(`ungu fajar`, `#4a3478`, `#1e1636`, `petang`, `rgba(255,170,130,0.45)`, !0),
      night: G(`malam jendela`, `#232552`, `#0d0d20`, `petang`, `rgba(150,140,255,0.22)`, !0),
    },
    direction:
      'KAMAR PETANG: penjelasan hangat dan premium di KAMAR SENJA: dinding mauve-tembaga bercahaya lampu, dasar dinding gelap di y 820, lantai terakota berpetak perspektif di bawahnya (latar sudah digambar engine, JANGAN gambar latar; teks dan benda hanya di y 120-790). Tema dusk = langit ungu fajar dengan bukit (matahari dan busur digambar scene); night = kamar indigo. Salin helper dari contoh PERSIS (`txt`, `enter`, `pop`, `glow`, `drop`, `plaque`, `device`, `ticket`, `chip`, `check`, `phone`, `person`, `title`, `jendela`, `hookDua`). CIRI KHAS: (1) PLAKAT = papan hitam #0e0f20 bertepi emas #f7c548, satu baris kecil krem + satu baris besar emas (`plaque(x,y,w,h,"nomor dipanggil","01 · SARAPAN")`). (2) GADGET = badan NAVY #1d2358, garis emas di tepi kanan, tombol kuning (`device`, `phone`). (3) TIKET (`ticket`): oranye #f28c38 untuk hal pertama, ungu #7b4fd0 untuk kedua. (4) LANGIT FAJAR untuk waktu: matahari #ffe58a naik di BUSUR TITIK-TITIK dengan label kecil. SUSUNAN: scene pertama = HOOK `title([...],{kata:ORANGE})` di y 200-330 (sisanya krem #fff1dc); tiap scene berikutnya satu ide = satu benda (urutan = mesin antrean + tiket bernomor, waktu = matahari di busur, pilihan = plakat, kebiasaan = ponsel); scene terakhir = ajakan `chip("Tulis \'lanjut\' di komen",360,170,t,{light:true,align:"center"})`. Sumber pakai `chip` emas di kiri atas (y 170). Toska #4fd1b0 untuk centang; teks di dinding selalu krem. KATA KUNCI UNGU di teks (judul, subtitle) WAJIB lilac terang LILAC #c3a6ff, JANGAN #7b4fd0 (hilang di dinding gelap); #7b4fd0 hanya untuk badan tiket. WAJIB: HOOK scene pertama = `title(...)` lalu `hookDua("A","B","06.45",rows)` (jendela senja di belakang, ponsel dipegang dua tangan, dua tiket kiri-kanan tidak bertumpuk, JANGAN ubah koordinatnya, JANGAN taruh titik/bulatan/bintang di atas tiket); scene malam/akhir = `jendela(430,340,210,330)` (jangan diganti ukurannya) dengan tokoh x 250; scene waktu = busur pusat (360,770) R 300 dengan plakat di (180,270,360,110), matahari tidak melewati plakat; label busur di luar busur dan jauh dari tiket/plakat hasil (tengah y 520-620). Plakat judul di y 130-230, benda utama di y 330-760, tokoh tinggi maks 330; tiap scene minimal 2 benda selain teks. TOKOH: `person` = pil krem tanpa wajah dan leher, boleh peci, kaki di y 805. GERAK tenang: `pop` untuk benda, `enter` untuk plakat, centang saat kata diucapkan, matahari s.ease.inOut ~2,4 dtk. SFX: pop, swipe, correct, rise. RINGAN: bayangan `drop` (bukan shadowBlur), maksimal satu `glow` per scene. JANGAN: gambar latar, kartu besar yang membingkai scene, teks gelap di dinding, wajah, leher, outline hitam tebal, 3D, neon, teks di benda lebih dari 4 kata, filter, loop partikel, apa pun di y 820 ke bawah.',
  },
  {
    id: `diari`,
    added: `2026-11-21`,
    ref: `1 reel diary IG (Indonesia), teknik kertas petak + bercak pastel, tokoh pil beroutline, balon pikiran, catatan selotip`,
    finish: `clean`,
    hint: `diari krem: kertas petak hangat dengan bercak pastel, tokoh pil tanpa wajah beroutline tipis, balon pikiran putus-putus, catatan bergaris berselotip, layar HP Catatan, kata kunci distabilo merah muda; cocok untuk cerita rumah tangga, parenting, kesehatan, belajar, dan tips ringan`,
    label: `Diari Krem`,
    look: `crayon`,
    colors: [`#fdf6dc`, `#f4bfcb`, `#3b2f33`],
    caption: `selotip`,
    accent: `#e58aa0`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`krem kertas petak`, `#fdf6dc`, `#fbf0d0`, `diari`, `rgba(244,191,203,0.75)`, !1),
      dusk: G(`krem persik`, `#fcebdc`, `#f6dccf`, `diari`, `rgba(250,170,160,0.6)`, !1),
      night: G(`ungu malam`, `#3b3046`, `#241b2e`, `diari`, `rgba(190,120,170,0.4)`, !0),
    },
    direction:
      'DIARI KREM: halaman diari bergaya buku catatan lucu, hangat, rapi. Latar sudah digambar engine (kertas krem berpetak, bercak pastel, garis lantai tipis di y 800): JANGAN gambar latar, JANGAN gambar apa pun di y 800 ke bawah. Salin helper dari contoh gaya ini PERSIS (`txt`, `enter`, `pop`, `ink`, `head`, `words`, `heart`, `note`, `memo`, `phone`, `cells`, `bubble`, `bowl`, `person`), jangan gambar tokoh/kartu/HP sendiri dan jangan ganti warnanya (krem, kertas putih, merah muda, mint, kayu, coklat #8a5a48, tinta #3b2f33). Teks tinta di atas kertas, balon, catatan, atau layar HP; hanya kata kunci coklat dengan stabilo merah muda. Outline tinta tipis rata, isi datar pastel tanpa gradasi. Tokoh pil TANPA wajah dan TANPA leher. `person(x, y, h, {hijab, man, kid})`: tanpa opsi = perempuan bergamis mint dengan sanggul gelap; {hijab:true} = berhijab merah muda; {man:true} = pria berkemeja kayu dengan tas; {kid:true} = anak berkaus kuning. Pakai hijab kalau narasi/tokoh perempuannya berhijab; campur tokoh supaya tidak semua sama. SUSUNAN: SELALU mulai dengan `head("diari <topik>", i)` (i = nomor scene mulai 0). (1) Dua tokoh berdiri di kaki y 780 tinggi 380 (x 180 dan 550) dengan `bubble` pikiran di y 190-380 (balon kiri putih, kanan merah muda, nama pembicara tulisan tangan, maksimal 2 baris x 26 karakter). (2) Fakta utama di kartu `note` berselotip di tengah (y 300-620), isi pakai `memo(judul, teks, [kata kunci])`, stiker kecil (hati, `bowl`, bintang) menyusul di sudutnya. (3) Tips/daftar di `phone(0,0,420,560, ...)` aplikasi Catatan (tengah y 460): isi `words` lalu `cells(judul, sub, [label], [0..1])` untuk sel hari/langkah (maks 7). (4) Penutup kutipan: tanda petik besar merah muda di y 330, kalimat serif miring `SERIF` italic warna INK (BUKAN putih), WAJIB maks 3 baris: lebih dari 4 kata pakai `words(teks, 80, 400, 600, 54, 0.5, INK, {it:true, font:SERIF, weight:600, hot:[..]})` (lebar 600, ukuran 54, jangan lebih sempit atau lebih besar), pil putih "Simpan buat dicoba" dan hati di y 700. Teks per kata lewat `words`, kartu/balon lewat `pop`, benda kecil menyusul 0,4 dtk; gerak pelan. SFX: `s.sfx("pop")` balon dan stiker, `"paper"` kartu, `"heart"` hati, `"tick"` tiap sel. RINGAN: tanpa partikel, loop besar, ctx.filter, gradient baru tiap frame, shadowBlur. JANGAN: wajah, leher, outline tebal hitam, gradasi mengilap, objek 3D, neon, latar gelap penuh, teks gelap di latar gelap,teks lebih dari 18 kata,pil/kotak putih di belakang `head` (head sudah terbaca di tema malam), kartu atau kotak di belakang kutipan penutup (kutipan polos langsung di latar, tanpa kotak), pil "Simpan" yang menimpa hati (hati di kanan pil, jarak 40 px), stiker menimpa tepi HP/kartu, teks bertumpuk di HP, gambar kosong tanpa isi di kartu atau HP.',
  },
  {
    id: `relief`,
    added: `2026-11-21`,
    ref: `reel refleksi Indonesia, teknik pahatan kertas berlapis (paper sculpture) di dinding tosca kusam`,
    finish: `clean`,
    hint: `relief kertas: dinding tosca kusam matte, benda dipahat dari lembar kertas berlapis dengan bayangan lembut (hati, bulan, matahari, jam, awan), tokoh kurta navy tanpa wajah, judul putih kapital dengan kata kunci emas timbul; cocok untuk refleksi, doa, kesehatan, kebiasaan, dan cerita tenang`,
    label: `Relief Kertas`,
    look: `crayon`,
    colors: [`#8fbac6`, `#2e3f66`, `#e2b455`],
    caption: `garis`,
    accent: `#e2b455`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`dinding tosca kusam`, `#a5ccd6`, `#7ba9b8`, `relief`, `rgba(255,255,255,0.28)`, !1),
      dusk: G(`dinding biru senja`, `#a9b4cf`, `#7e8bb0`, `relief`, `rgba(255,255,255,0.24)`, !1),
      night: G(`dinding biru malam`, `#1f3446`, `#12202d`, `relief`, `rgba(120,170,200,0.18)`, !0),
    },
    direction:
      'RELIEF KERTAS: setiap benda dipahat dari lembar kertas matte berlapis dengan bayangan lembut, di dinding tosca kusam (latar sudah digambar engine). Salin helper dari contoh gaya ini (`txt`, `enter`, `pop`, `shade`, `lay`, `stack`, `circP/heartP/cloudP/starP/rectP`, `moonP`, `hero(jenis,r)`, `window_`, `plant`, `ground()`, `book`, `pen`, `cup`, `gshadow`, `rug`, `person`, `title`) PERSIS. TEKNIK: `lay(path, warna)` = satu lembar kertas berbayang lembut; `stack(path, [warna luar, ..., warna dalam], 0.2)` = lembar bersarang yang makin kecil untuk kesan pahatan; benda rumit = lembar bertumpuk, bukan detail kecil. WARNA (hex tetap, matte, tanpa gradasi mengilap): dinding TEAL #8fbac6, navy kurta #2e3f66, emas #e2b455 dan emas muda #f3d283 untuk kata kunci/cahaya/bulan/matahari/bintang, anggur #7b2a3e dan #a23f55 untuk hati dan hal penting, putih kertas #f5f2ea untuk judul, jam, dan awan terang, abu slate #4a5568 untuk awan dan bayangan, hijau #4a6b55, biru layar #7fd0f0 hanya untuk layar. SUSUNAN: (1) judul `title(["baris 1", "baris 2"], ["kata", "kunci"])` di y 200-330: kapital condensed putih, kata kunci emas timbul, otomatis muat 620px, maksimal 2 baris. (2) satu benda utama BESAR berlapis (lebar 380-520, minimal 3 lapis) di y 400-780: pakai `hero("heart"|"moon"|"shield"|"clock"|"sun", r)` di dalam `ctx.translate` (r 130-170, pusat y 540 supaya bawahnya di atas y 700, TIDAK ketutup bukit; tokoh tinggi 400-430), atau rakit sendiri dengan `stack`/`lay` (ponsel, buku); ditemani 2-4 benda kecil yang masuk bergantian. SCENE PERTAMA WAJIB ada tokoh, `window_(x,y,w,h)` (x 170-200, y 460-520, lebar 150-170) dan `plant(x,y,h)` (x 600, y 700) di belakang, benda utama tidak menutupinya; bukit hanya lewat `ground()` (y 705-790). (3) Tokoh `person(x, y, h, {pose: "stand"|"sit", arm: "down"|"hold"|"up"|"knee"})` = pria kurta navy, kepala polos menempel di badan, TANPA wajah, jenggot, dan leher; duduk di `rug`; tinggi 380-430, di scene dengan window_ tokoh WAJIB x 430-490 (JANGAN menutupi window_ di kiri), selain itu di tengah atau samping; boleh tidak muncul. Benda tidak boleh menimpa tokoh: JANGAN tokoh di dalam matahari, JANGAN awan di dalam bulan, JANGAN menggambar bukit sendiri, tangan tokoh jangan menyentuh judul (y > 340). (4) Bayangan lantai `gshadow` di bawah benda berdiri. GERAK: benda masuk dengan `pop` bergantian tiap 0.2-0.3 dtk, judul naik kata per kata. SFX: `s.sfx("pop")` tiap benda. JANGAN: wajah, leher, outline/tinta hitam, coretan, neon, gradasi mengilap, shadowBlur, ctx.filter, partikel banyak (maksimal ~150 primitif per frame), gradient baru tiap frame, teks panjang di dalam gambar (maksimal 3 kata per benda), dan apa pun di y 820 ke bawah (tempat subtitle).',
  },
  {
    id: `simulasi`,
    added: `2026-11-21`,
    ref: `reel cerita keuangan berseri Indonesia (IG), teknik papan simulasi: tag episode, balok isometrik, buku besar, saldo mono bergulir`,
    finish: `clean`,
    hint: `papan simulasi: papan navy gelap berkisi isometrik, satu ubin bercahaya berisi tumpukan balok, tag EPISODE oranye, judul rata kiri, buku besar atau bar porsi, angka mono besar yang bergulir; cocok untuk waktu, biaya, kesehatan, belajar, dan perbandingan dua pilihan`,
    label: `Papan Simulasi`,
    look: `crayon`,
    colors: [`#18204a`, `#f08a3c`, `#7ee0b0`],
    caption: `gelap`,
    accent: `#f08a3c`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`papan navy`, `#18204a`, `#0a0e24`, `simulasi`, `rgba(246,196,90,0.26)`, !0),
      dusk: G(`senja ungu`, `#2e2658`, `#120f2c`, `simulasi`, `rgba(255,160,120,0.26)`, !0),
      night: G(`tengah malam`, `#0d1230`, `#04060f`, `simulasi`, `rgba(120,140,255,0.2)`, !0),
    },
    direction:
      'PAPAN SIMULASI: cerita angka berseri ala permainan simulasi di atas PAPAN NAVY GELAP bertabur pendar bokeh jauh dan garis kisi isometrik tipis (latar sudah digambar engine, JANGAN gambar latar, kota, atau kisi). Salin helper dari contoh gaya ini (`txt`, `enter`, `pop`, `mix`, `rp`, `tag`, `title`, `ticker`, `ledger`, `vote`, `segbar`, `P`, `poly`, `box`, `roof`, `plat`, `drop`, `tokoh`, `rumah`) dan gambar dengan `ctx` mentah. SEMUA RATA KIRI di x 48 (bukan tengah). SUSUNAN TETAP tiap scene: (1) `tag("EPISODE 1")` kotak oranye kecil di kiri atas (y 148), teks sama sepanjang video. (2) `title([...], {kata: CORAL})` putih tebal rata kiri, MAKSIMAL 2 baris di y 218-270, satu atau dua kata kunci koral. (3) BENDA UTAMA di atas `plat()` (ubin isometrik, pusat 360,430, benda di y 290-540): rakit dari `box(i, j, a, b, h, warna, z)` (i, j antara -1,4 dan 1,4; h, z piksel) dan `roof`; TINGGI TOTAL tumpukan (h+z balok teratas) MAKSIMAL 100 px agar tidak menabrak judul; balok h 24-36, 2-3 balok; benda turun dengan `drop(t0, fn)` atau muncul dengan `pop`. (4) Di bawah benda, SALAH SATU: `ledger("JUDUL MONO", [["Tidur", "\\u22128 jam"], ...], t0)` kartu gelap tembus pandang di y 545-670 dengan 2-3 baris yang muncul saat disebut ("\\u2212" koral, "+" mint), ATAU `segbar([["PAGI 3.000", 3, VIOLET], ...], t0)` bar porsi yang terisi segmen demi segmen, ATAU dua `vote(...)` pil pilihan. (5) `ticker("label kecil", dari, ke, mulai, selesai, format)` angka mono besar rata kiri di y 706-752 berguling; putih saat jalan, mint di akhir kalau hasil baik. WARNA: oranye #f08a3c tag dan pilihan pertama, koral #f2705a kata kunci dan pengeluaran, mint #7ee0b0 hasil baik, ungu #7a6ae0 bagian ketiga, emas #f6c45a cahaya, krem #f4f1ea teks. Tiap tumpukan minimal 2 balok. Balok pertama `drop(0.05, ...)` dan kedua `drop(0.25, ...)` supaya tumpukan sudah ada di frame awal. WAJIB di SEL TETAP (tidak tertutup tumpukan): `rumah(0.1, 0.8, -1.45, 0.7, 0.7, 34)` di belakang kanan dan `tokoh(0.3, -1.4, 1.0)` (pil krem tanpa wajah/leher) di kiri depan; tumpukan utama tetap di i,j -0,7..0,7. Bukan kota. GERAK: benda turun 60px sambil pudar (`drop`) atau pop miring (`s.ease.back`), baris buku besar muncul saat kata diucapkan, angka berguling 1,2-1,6 detik (`s.ease.inOut`). SFX: `s.sfx("pop")` benda, `s.sfx("tick")` angka, `s.sfx("cash")` hasil akhir, `s.sfx("sparkle")` benda emas. Huruf: Plus Jakarta Sans judul, Space Mono label dan angka. JANGAN: gambar latar, kota, atau kisi sendiri, teks di tengah layar, wajah, leher, outline hitam tebal, warna neon, lebih dari 8 kotak per benda, loop partikel, `ctx.filter`, `shadowBlur`/gradasi baru di dalam loop, teks panjang di gambar (maks 4 kata per baris buku besar), dan apa pun di y 790 ke bawah (tempat subtitle).',
  },
  {
    id: `sobekan`,
    added: `2026-11-21`,
    ref: `1 reel renungan Indonesia (IG), teknik kolase kertas sobek berlapis + label mesin ketik`,
    finish: `clean`,
    hint: `kertas sobek: kertas krem berserat dengan lapisan kertas robek navy/pasir/oranye di tepi, ikon kertas datar (jalan, kalender, hati, matahari) berbayangan, label mesin ketik; cocok untuk renungan, kebiasaan, tips, dan cerita yang hangat`,
    label: `Kertas Sobek`,
    look: `crayon`,
    colors: [`#f3ebd8`, `#2d4468`, `#e07a3f`],
    caption: `stiker`,
    accent: `#e07a3f`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`krem berserat`, `#f3ebd8`, `#ebe0c8`, `sobekan`, `#2d4468`, !1),
      dusk: G(`krem senja`, `#f1dfc4`, `#e8cba6`, `sobekan`, `#3d4268`, !1),
      night: G(`navy malam`, `#26365a`, `#1a2640`, `sobekan`, `#d9803f`, !0),
    },
    direction:
      'KERTAS SOBEK: kolase kertas kerajinan di atas KERTAS KREM berserat (latar sudah digambar engine: lembar kertas robek berlapis di pojok kanan atas dan di y 800-860, bayangan daun, area bawah polos; JANGAN gambar latar). Salin helper dari contoh gaya ini (`txt`, `enter`, `pop`, `piece`, `strip`, `rip`, `fold`, `disc`, `heart`, `star`, `leaf`, `flower`, `cloud`, `tick`) dan gambar dengan `ctx` mentah. SALIN helper PERSIS. WAJIB: benda utama BESAR (lebar 420-600, pusat sekitar y 540, jangan kecil di sudut) dan BERLAPIS: taruh `pop(t, 360, 540, () => rip(600, 440, SAND))` (lembar sobek pasir) atau `disc` cincin kertas bertumpuk di belakangnya, dan panggil `fold(w, h)` tepat setelah `rip` di dalam pop yang sama (garis lipat + serat), lalu benda navy/krem di atasnya; SETIAP scene punya lembar/cincin belakang (scene malam: `disc` cincin di belakang matahari); batas bawah benda dan lembar y <= 760; tidak ada ruang kosong besar di y 300-760. Pemandangan (gunung/bukit/jalan) HARUS mengisi lebar lembar dari tepi ke tepi, alasnya rata di tepi bawah lembar, bukan sepotong kecil di pojok. PRINSIP: setiap gagasan dari kalimat dijadikan SATU BENDA KERTAS DATAR besar yang kamu pilih sendiri (jalan, kalender, baterai/jam, matahari terbit, hati, buku, rumah, tanaman). Setiap potongan lewat `piece(build, fill)`: warna flat tanpa outline, bayangan datar 4-6px kanan-bawah (alpha 0.2), sudut membulat. SUSUNAN: (1) satu label `strip("teks", x, y)` di y 190-290 (kertas krem di atas latar, huruf mesin ketik Space Mono 26-30px warna INK; maksimal 3-5 kata, boleh dua strip bertumpuk miring berlawanan); (2) benda utama besar di tengah (y 300-760); (3) 3-6 hiasan kecil di sekitarnya (bunga, daun toska, bintang 8 sudut, awan, tanda tanya, centang) yang muncul satu per satu; (4) scene malam: matahari oranye berlapis di balik bukit robek; (5) semua di y 120-790, JANGAN gambar apa pun di y >= 820. WARNA MAKNA: navy #2d4468 untuk benda utama dan tepi, oranye #e07a3f untuk hati/sorotan/energi, toska #4f9a98 untuk daun dan hal baik, kuning #f2b04e untuk bintang/pusat bunga, krem #fbf6e9 untuk kertas, pasir #d4c8ae untuk lapisan belakang, INK #2b2a2e hanya untuk huruf strip. TOKOH: kalau perlu orang, sosok pil kertas krem/navy tanpa wajah dan tanpa leher (kepala bulat menempel di badan). GERAK pelan: benda masuk dengan `pop`, hiasan muncul berurutan tiap 0.12-0.2 dtk, jalan tumbuh dengan `s.ease.inOut`. SFX: `pop`, `pageflip`, `tick`, `whoosh`, `sparkle`. RINGAN: maks ~150 path per frame, tanpa partikel, `ctx.filter`, `shadowBlur`, gradien baru tiap frame. JANGAN: kalimat penuh di gambar, wajah, leher, outline hitam tebal, objek 3D, neon, glow, gradasi mengilap, dan apa pun di y 820 ke bawah (subtitle).',
  },
  {
    id: `maket`,
    added: `2026-11-21`,
    ref: `1 reel sejarah Indonesia (YouTube), model tanah liat 3D di plaza bundar, teknik blok isometrik canvas 2D`,
    finish: `clean`,
    hint: `maket: model miniatur tanah liat isometrik di plaza bundar, pil bab dengan progres, pelat tahun miring, chip label navy/merah/oranye, orang kecil tanpa wajah; cocok untuk sejarah, bangunan, sains, dan sebelum-sesudah`,
    label: `Maket`,
    look: `crayon`,
    colors: [`#a98a5e`, `#1c2a6b`, `#ffd23f`],
    caption: `sorot`,
    accent: `#ffd23f`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`tanah pasir`, `#d9bf98`, `#a98a5e`, `maket`, `rgba(255,226,170,0.45)`, !1),
      dusk: G(`lavender senja`, `#b4aed8`, `#6f689e`, `maket`, `rgba(255,235,220,0.3)`, !1),
      night: G(`indigo malam`, `#3b3667`, `#1b1a3b`, `maket`, `rgba(150,150,255,0.2)`, !0),
    },
    direction:
      'MAKET: sejarah dan penjelasan dengan MODEL MINIATUR 3D dari tanah liat yang berdiri di atas lantai plaza bundar (tampak miring dari atas; latar sudah digambar engine: tanah, plaza bundar di y 700, orang kecil; JANGAN gambar latar). Salin helper dari contoh gaya ini (`txt`, `enter`, `pop`, `shade`, `mix`, `P`, `box`, `dR`, `dL`, `house`, `sun`, `chapter`, `stamp`, `tag`, `air`, `list`, `peep`) dan gambar dengan `ctx` mentah. PRINSIP: SATU benda utama BESAR (lebar 380-520, tinggi 260-330, mengisi plaza, bukan mungil) = model isometrik yang dirakit dari BALOK (`box(fx, fy, a, b, h, warna)`: atas terang, sisi kiri sedang, sisi kanan gelap, bayangan lembut ke kanan; gunakan `dR`/`dL` untuk pintu dan jendela di sisi balok), berdiri di plaza di tengah (kaki depan di y 740-800, tinggi total maksimal sekitar 330 supaya puncaknya di bawah y 420), tanpa garis tepi hitam. Benda yang SAMA berubah antar scene (dibongkar, ditinggikan, dicat); ganti rumah dengan benda topik (menara, jembatan, kapal) dari balok. SUSUNAN TETAP tiap scene: (1) `chapter(n, "Nama Bab")` di kiri atas (30,130): pil navy dengan 7 batang progres kuning, nomor dan nama bab; nomor bab NAIK tiap scene (scene 1 = bab 1, scene 2 = bab 2, dst.). (2) `tag("label", 30, 250, t0, kind)`: chip pil di bawah chapter untuk penjelasan 2-4 kata: navy untuk sumber atau keterangan, red untuk masalah, orange untuk tindakan. (3) Benda utama di tengah, masuk dengan pop miring sedikit lalu lurus. (4) `stamp("60°C", x, y, t0)`: pelat navy miring (tepi dan huruf kuning, Baloo 2) untuk tahun atau angka penting, di kiri atas benda. (5) `air(...)` panah aliran putus-putus untuk arah, `list(...)` daftar centang, `sun` untuk cahaya. Maksimal 1 stamp dan 1 tag per scene. WARNA: navy #1c2a6b untuk pil, kuning #ffd23f untuk angka dan aksen, merah #f0505a untuk bahaya atau panas, oranye #f58a2a untuk tindakan, putih untuk teks, cyan pucat #cfeeff untuk udara dan air; benda bernuansa tanah (dinding #c4ad92, kayu #6e4b33, batu abu #8c93a0, kaca #8fb8e0), panas = campur ke merah dengan `mix`. TOKOH: `peep` = sosok tanah liat krem tanpa wajah dan tanpa leher, kecil di samping benda. Huruf: Poppins tebal untuk pil dan chip, Baloo 2 tebal untuk stamp. GERAK pelan: benda pop dengan `s.ease.back`, chip dan pil naik 12-18px sambil pudar, panah merayap, daftar dicentang saat kata diucapkan. SFX: `s.sfx("pop")` benda dan stamp, `whoosh` matahari/angin, `tick` centang, `thud` balok mendarat. RINGAN: maksimal sekitar 120 path per frame, bentuk datar, tanpa filter atau partikel. JANGAN: gambar latar atau plaza sendiri, wajah, leher, outline hitam tebal, teks panjang di gambar (maksimal 4 kata per chip), dua benda sejenis menumpuk (SATU truk/benda saja), neon, logo atau merek, dan apa pun di y 820 ke bawah (tempat subtitle).',
  },
  {
    id: `andai`,
    added: `2026-11-21`,
    ref: `1 reel IG (ikon neon tipis tampak samping + satu benda amber, garis pandang putus-putus, pantulan lantai), teknik tabung neon dua goresan`,
    finish: `clean`,
    hint: `andai saja: panggung hitam, benda bergaris neon tipis tampak samping berdiri di lantai berpantulan, SATU benda amber sebagai pembanding, garis pandang putus-putus, lampu sinyal merah/hijau, kutipan mono kapital; cocok untuk perbandingan sebelum-sesudah, tips hemat, refleksi, dan syukur`,
    label: `Andai Saja`,
    look: `crayon`,
    colors: [`#08090c`, `#ffc233`, `#f4f3ee`],
    caption: `redup`,
    accent: `#ffc233`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`indigo malam`, `#0c0f1e`, `#03040a`, `andai`, `rgba(190,200,255,0.05)`, !0),
      dusk: G(`hitam hangat`, `#130d08`, `#050302`, `andai`, `rgba(255,200,120,0.05)`, !0),
      night: G(`hitam biru`, `#070b14`, `#020308`, `andai`, `rgba(170,190,255,0.045)`, !0),
    },
    direction:
      'ANDAI SAJA: perbandingan tenang dan premium di PANGGUNG HITAM dengan cakram cincin samar di atas dan LANTAI di y 700 (latar sudah digambar engine, JANGAN gambar latar, lantai, atau bintang). Semua benda digambar sebagai TABUNG NEON TIPIS tampak samping/depan yang berdiri di lantai. Salin helper PERSIS dari contoh gaya ini (`txt`, `enter`, `tube`, `line`, `rrect`, `circ`, `reflect`, `stand`, `pair`, `quote`, `gaze`, `lamp`, `bar`, `person`, plus benda `bulb`, `plug`, `fan`, `fridge`, `ac`; buat benda baru dengan `tube` dan pola yang sama) dan gambar dengan `ctx` mentah. PRINSIP UTAMA: tiap scene = dua benda sepadan yang dibandingkan: yang LAMA/boros/kurang = PUTIH krem #f4f3ee, yang LEBIH BAIK/dituju = SATU benda AMBER #ffc233 (satu-satunya yang menyala). Keduanya WAJIB lewat `pair((c, good) => benda(c, {on: good}), {sc: 1.4})`: putih kiri x 185 dan amber kanan x 535 muncul BERSAMA di t 0,3, besar, dengan pantulan dan `gaze` otomatis (benda maks setinggi 200 sebelum skala; `stand` hanya untuk barisan). SUSUNAN: (1) KUTIPAN lewat `quote(["“BARIS SATU,", "BARIS DUA.”"], "KATA")` di y 200 (maks 2 baris, kata kunci amber). (2) Dua benda di y 700 (x kira-kira 190 dan 520, skala 1,1-1,5), label mono 26px di atas tiap benda (y 470-500) maksimal 2 kata. (3) Hasil/angka besar `txt("-30%", 360, 340-400, 70-130, QA, { font: QSANS, weight: 800 })` dan `bar(160, 410-570, 400, k)` yang terisi, muncul setelah garis pandang. (4) Scene penutup boleh BARISAN: 5 benda kecil (skala 0,6-0,7) sejajar di x 100-620 yang menyala amber satu per satu setiap 0,28 dtk, lalu angka besar amber. LAMPU SINYAL: `lamp(x, y, QR)` merah berkedip untuk masalah/standby, `lamp(x, y, QG)` hijau untuk beres. TOKOH: `person` = figur garis dengan titik kepala menempel di badan (tanpa wajah dan tanpa leher), lengan `down`, `hug` (kedinginan), atau `up`. WARNA: putih #f4f3ee lama/teks, amber #ffc233 pilihan baik/kata kunci, merah #e5483c masalah, hijau #3ddc97 beres.GERAK: benda meluncur 50-70px sambil pudar, kutipan naik 14px, garis pandang tumbuh 0,6 dtk.SFX: `pop` benda, `sparkle` amber, `tick` angka, `correct` lampu hijau, `cash` hasil. WAJIB: tiap scene isi (kecuali penutup barisan) = PASANGAN putih + amber dengan garis pandang, utuh di x 60-660 (tidak terpotong tepi), skala minimal 1,2; JANGAN scene dengan satu benda atau satu tokoh saja, dan JANGAN benda tanpa pasangan di t awal (pasangan muncul bersama kutipan). JANGAN: isian warna besar, panel, wajah, leher, outline hitam tebal, objek 3D, warna selain 4 warna makna, lebih dari satu benda amber per sisi, teks panjang (label maks 2 kata), `shadowBlur`, `ctx.filter`, gradasi baru berulang selain `lamp`, partikel, dan apa pun di y 800 ke bawah.',
  },
  {
    id: `coretan`,
    added: `2026-11-21`,
    ref: `1 reel dakwah/parenting Indonesia (IG), teknik garis goyang per frame (jitter sin tujuh kali per detik) + arsir clip`,
    finish: `clean`,
    hint: `coretan malam: gambar kapur ala anak di kertas navy bertabur bintang, tokoh garis tanpa wajah, bulan dan hati emas berarsir, coretan merah untuk masalah; cocok untuk tips harian, kesehatan, belajar, parenting, dan cerita hangat`,
    label: `Coretan Malam`,
    look: `crayon`,
    colors: [`#0f1a3c`, `#f2b632`, `#f1eee4`],
    caption: `redup`,
    accent: `#f2b632`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`navy kertas`, `#16224a`, `#0a1230`, `coretan`, `rgba(120,150,255,0.22)`, !0),
      dusk: G(`navy ungu`, `#1b2150`, `#0d1030`, `coretan`, `rgba(150,140,255,0.22)`, !0),
      night: G(`navy pekat`, `#0d1735`, `#050a1c`, `coretan`, `rgba(100,130,230,0.20)`, !0),
    },
    direction:
      'CORETAN MALAM: cerita doodle ala gambar kapur anak di kertas navy tua bertabur bintang (latar sudah digambar engine, JANGAN gambar latar). Salin helper dari contoh gaya ini (`txt`, `enter`, `prog`, `wl`, `circ`, `moon`, `spark`, `ground`, `person`, `bike`, `rider`, `tree`, `heart`, `storm`, `tag`, `title`, `hatch`, `arcPts`, `house`, `lampost`, `kite`, `props`, `land`, `crew`, `moonAll`) dan gambar dengan `ctx` mentah. PRINSIP: SEMUA digambar sebagai GARIS TANGAN GOYANG lewat `wl(pts, warna, lebar, p)` (garis krem WH lebar 4-5, bergetar tujuh kali per detik); p 0..1 menggambar pelan lewat `prog(t0, len)`. Isian bukan warna rata, tapi ARSIR miring tipis lewat `hatch`. Tiap gagasan jadi SATU benda sederhana dari garis (jam, ponsel, sepeda, pohon, hati, matahari); benda boleh berlanjut ke scene berikutnya. WARNA: krem #f1eee4 untuk garis dan tokoh, EMAS #f2b632 untuk satu hal penting per scene (benda utama, kata kunci, centang, bulan), MAWAR #e0506e HANYA untuk hal buruk (`storm` coretan merah) yang hilang saat masalah selesai; tidak ada warna lain. SUSUNAN: (1) `tag("BELAJAR · SEPEDA")` label mono emas kecil di kiri atas y 150. (2) `title([baris1, baris2], [kata emas])` Patrick Hand 54px y 235-300, maksimal 2 baris. (3) Bulan emas `moon(x, y, 40, prog(0.2, 0.8))` di langit y 330-440 di sisi kosong. (4) `ground(700, prog(0, 0.5), scroll)` di SETIAP scene; scroll = s.t * 110 bila bergerak. (5) Tokoh KECIL tinggi 120-150 (BUKAN 200): `crew(x, 700, {p})` bila ada keluarga/orang lain, atau `person(x, 700, 130-150, {dress, hijab, kid, step, acc})` (TANPA wajah, TANPA leher). Jangan menumpuk benda di atas tokoh. (6) Benda utama y 440-700 dekat tokoh, besar tapi tetap garis; tutup dengan centang emas atau `heart` kecil bila selesai. TIMING: tanah dan benda tergambar 0-0.7 dtk, judul kata demi kata dari 0.1, benda emas terisi 0.5-1.8, centang/hati 1.3-2.2. SFX: `chalk` di 0.1, `tick`/`step` saat bergerak, `ding`/`correct`/`heart` saat selesai. WAJIB tiap scene: `moonAll()` dan `land(scroll, [[x1,x2],...])` setelah `ground`, ditambah `props` bila ada, minimal 4 benda latar (rumah, 2 pohon, lampu, jembatan/pagar); rentang hindar MAKS 120 lebar per tokoh/benda (JANGAN kosongkan separuh layar, sisi kiri/kanan harus penuh rumah/pohon/lampu); tokoh 1-3 KECIL di tengah pemandangan; benda utama emas ukuran sepadan tokoh, bukan raksasa; scene puncak = `heart` besar bersinar di atas tokoh; masalah = `storm` melayang di atas tokoh lalu memudar. Teks hanya y 130-790. JANGAN: gambar latar atau bintang sendiri, wajah atau leher, isian warna rata besar, gradien, `ctx.filter`, `shadowBlur`, lebih dari ~40 `wl` per frame, loop partikel, warna di luar krem/emas/mawar, bentuk rapi sempurna (garis harus goyang).',
  },
  {
    id: `robekan`,
    added: `2026-11-21`,
    ref: `1 reel dakwah Indonesia (IG), teknik kolase kertas robek: tepi putih berserat, bayangan geser, siluet navy`,
    finish: `clean`,
    hint: `siluet kertas: siluet tokoh navy tanpa wajah yang berbuat sesuatu, tulisan tangan Caveat besar, lembar kertas robek toska dominan bertepi putih berserat; cocok untuk kajian, nasihat, kesehatan, dan cerita keluarga`,
    label: `Siluet Kertas`,
    look: `crayon`,
    colors: [`#69b4bb`, `#e8743b`, `#34405e`],
    caption: `stiker`,
    accent: `#e8743b`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`kertas serat krem`, `#f6efdc`, `#e9dfc3`, `robekan`, `rgba(40,90,92,0.2)`, !1),
      dusk: G(`kertas toska`, `#a6d3d3`, `#86b9bc`, `robekan`, `rgba(60,90,90,0.2)`, !1),
      night: G(`kertas navy`, `#2f3a5a`, `#232c47`, `robekan`, `rgba(255,255,255,0.1)`, !0),
    },
    direction:
      'SILUET KERTAS: kolase kertas robek bertema siluet navy dan tulisan tangan, di atas kertas serat toska pucat (latar sudah digambar engine: serat, bintik, lembar kedua robek di bawah y 960; JANGAN gambar latar). Salin helper dari contoh gaya ini (`txt`, `enter`, `pop`, `tornPath`, `sheet`, `cut`, `blob`, `label`, `mix`, `person`, `rumah`, `awan`, `ombak`, `pot`, `plant`, `can`; salin SEMUA) dan gambar dengan `ctx` mentah. PUSAT GAYA: (1) SILUET TOKOH NAVY #34405e besar (tinggi 300-380px) dengan `person(x,y,h,NAVY,{arm:[dx,dy]})`: tanpa wajah dan tanpa leher, lengan tebal bulat menjangkau benda. (2) TULISAN TANGAN Caveat tebal besar: judul 66-80px di y 170-260 lewat `mix("awal ", "kata kunci", y, size, INK, ORANGE, t0, true)` (kata kunci oranye bergaris bawah bergelombang), plus `label("teks", x, y, t0)` secarik kertas putih robek, maksimal 4 kata. (3) LEMBAR ROBEK TOSKA DOMINAN: benda utama selalu di atas `sheet` toska #69b4bb yang lebar (30..690, tinggi 430-540) dengan lapisan toska lebih tua #4f9ea6 di bawah sebagai lantai; krem hanya untuk kertas kecil. SEMUA benda = potongan kertas datar: isian warna rata, tepi putih tipis #fffaf0, bayangan digeser (3,6) (`cut`, `sheet`); tanpa gradasi. Satu gagasan = satu benda BESAR sederhana dari kalimatnya (minimal 40% lebar lembar; boleh ditambah awan, matahari, bintang kertas). Scene pertama = HOOK: judul + siluet + benda. Warna: tinta INK #2b3345 untuk teks (krem #f6efdc di atas lembar navy/malam); oranye #e8743b untuk kata kunci dan pot; mustard #f2c14e matahari dan cahaya; hijau #5b9a4e untuk tumbuh; cokelat #a9774a kayu. GERAK tenang: lembar naik 30px sambil pudar, benda masuk `s.ease.back`. SFX: `s.sfx("pop")`, `"swipe"`, `"ding"`. RINGAN: maks ~150 path per frame, tanpa `ctx.filter`, `shadowBlur`, gradasi baru. VARIASI KOMPOSISI antar scene: minimal SATU dari 4 scene TANPA `sheet` toska penuh, tapi di atas kertas krem dengan `awan(x,y,sc,warna)` + 2-3 lapis `ombak(y,warna,seed)` (lebih terang dulu, makin gelap makin dekat) + benda besar. Semua benda utama sudah tampak sebelum detik 0.5 (enter 0.0-0.4, bukan 0.6+). LEMBAR SELALU TOSKA #69b4bb, juga di tema malam (jangan navy). Benda dan siluet harus BESAR dan BERLAPIS: di belakang benda utama taruh 1-2 potongan kertas kedua (`cut` krem atau toska tua, miring sedikit, geser 3,6) supaya terasa tumpukan kertas, bukan gambar tunggal. Siluet tokoh tidak boleh hilang di scene mana pun yang ada manusianya. JANGAN menulis komentar kode berawalan kata "Scene" (merusak pembagi scene; pakai "adegan:"). JANGAN: wajah, leher, gradasi, outline hitam, objek 3D, neon, glow, ikon flat tanpa siluet, teks panjang di dalam gambar, kotak/kartu UI, latar sendiri, dan apa pun di y 820 ke bawah (tempat subtitle).',
  },
  {
    id: `pelita`,
    added: `2026-11-21`,
    ref: `reel IG tilawah malam (rumah berpintu menyala, tokoh garis emas, timbangan), teknik outline emas + glow shadowBlur di desa malam`,
    finish: `clean`,
    hint: `rumah pelita: desa malam yang sunyi, rumah kecil berpintu menyala hangat, tokoh tanpa wajah bertepi emas bercahaya, satu benda emas (timbangan, deret bulan, HP) mewakili gagasan, judul serif; cocok untuk tips harian, kesehatan, kebiasaan, dan renungan`,
    label: `Rumah Pelita`,
    look: `crayon`,
    colors: [`#141a4a`, `#f5b942`, `#f6ecdc`],
    caption: `redup`,
    accent: `#f5b942`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`malam desa indigo`, `#141a4a`, `#2b3068`, `pelita`, `rgba(110,120,230,0.30)`, !0),
      dusk: G(`senja desa ungu`, `#3a2c6a`, `#6a4a86`, `pelita`, `rgba(255,170,130,0.26)`, !0),
      night: G(`malam desa pekat`, `#080b24`, `#1a1f4c`, `pelita`, `rgba(90,110,200,0.20)`, !0),
    },
    direction:
      'RUMAH PELITA: cerita malam tenang di desa sunyi (langit indigo bertabur bintang, latar sudah digambar engine). Salin helper dari contoh gaya ini (`txt`, `enter`, `pop`, `glow`, `head`, `title`, `world`, `house`, `person`, `stage`, `scales`, `orb`, `moon`, `sparkle`, `motes`, `bubble`, `mini`, `gift`) dan gambar dengan `ctx` mentah. SALIN helper PERSIS (jangan ubah warna teks: SEMUA teks krem #f6ecdc atau emas, TIDAK PERNAH gelap/INK, jangan buat konstanta TXT/INK). CIRI UTAMA: sebuah RUMAH KECIL di cakrawala dengan PINTU YANG MENYALA hangat, dan SATU TOKOH TANPA WAJAH di depannya: badan navy #141a46 dengan GARIS TEPI EMAS TIPIS #f5b942 yang bercahaya, kepala bulat menyatu langsung dengan badan (tanpa leher, wajah, kaki terpisah), lengan satu garis emas yang bisa menunjuk atau memegang benda. SUSUNAN TETAP tiap scene: (1) `head(\\"CATATAN MALAM\\", \\"<TAG SERI> · 01\\")` di y 138-166: nama seri kecil berjarak huruf dan baris episode emas tebal; tag seri dan isinya ikut topik video, nomor naik tiap scene, nama seri sama sepanjang video. (2) Judul serif krem `title([...], {kataKunci: warna})` di y 270 (maks 2 baris, ukuran 48-54), kata kunci berwarna emas pucat #ffe3a0 atau koral #ef7d6a; scene tanpa judul memakai satu label kecil kapital berjarak huruf. (3) PANGGUNG: tiap scene WAJIB memanggil `stage(lit, {arm, lean, hold, two})` (rumah kiri, tokoh utama, cahaya redup; helper sudah lengkap, JANGAN gambar rumah/tokoh/world sendiri, tokoh ada di SEMUA scene). `two:{arm}` menambah tokoh kedua. (4) SATU BENDA UTAMA dari topik, di kanan atau di atas tokoh (x 330-690, y 330-720), digambar SESUDAH `stage`: benda EMAS BERGARIS TIPIS (garis emas 2-4px, isi navy atau kosong, seperti `scales`) seperti timbangan dengan `orb`, deret lingkaran atau `mini`, bulan `moon`, `gift`, jam. HP/kartu hanya kecil (maks 90x150) dan jarang; JANGAN layar HP besar penuh UI. Teks di gambar maks 3 kata. WARNA MAKNA: emas #f5b942 untuk cahaya dan hal penting, emas pucat #ffe3a0 untuk kata kunci, krem #f6ecdc untuk teks, koral #ef7d6a untuk masalah, mint #6fd6b8 untuk berhasil, dinding #2e3566, atap #5a4470, cahaya pintu #ffd9a0 dan #e8935a. GERAK pelan: pintu menyala di 0,3-1,1 dtk (`lit`), judul naik kata demi kata, benda utama masuk dengan `pop` sedikit miring lalu lurus, lingkaran atau rumah menyala satu per satu saat kata diucapkan. Tokoh `lean` 0,05-0,12, `arm` 0/1,5/2,6. SFX: pop, tick, sparkle, rise. RINGAN: maks 3 `glow` per scene, `shadowBlur` hanya di tokoh, tanpa `ctx.filter`, tanpa loop partikel (maks 8), tanpa gradien baru di luar `glow`. JANGAN: latar sendiri, wajah, leher, outline hitam, benda 3D, coretan, kartu besar, teks panjang di gambar, apa pun di y 820 ke bawah (subtitle).',
  },
  {
    id: `kios`,
    added: `2026-11-21`,
    ref: `reel IG 'garis hidup' (warung berlampu, rana naik, pil HARI/PEMBELI, antrean stik abu), teknik kios datar bertepi tinta + cahaya amber`,
    finish: `clean`,
    hint: `kios malam: satu kios kecil bercahaya amber di jalan malam (rana naik, rak, penjaga tanpa wajah), dua pil penghitung HARI dan hitungan topik, antrean sosok stik abu yang bertambah; cocok untuk usaha kecil, komunitas, kebiasaan, dan cerita hari 1-30-100`,
    label: `Kios Malam`,
    look: `crayon`,
    colors: [`#1b2230`, `#ffb44a`, `#fff1dc`],
    caption: `redup`,
    accent: `#ffb44a`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`jalan malam`, `#1b2230`, `#10151f`, `kios`, `rgba(255,170,70,0.14)`, !0),
      dusk: G(`senja biru`, `#262a42`, `#161826`, `kios`, `rgba(245,140,90,0.15)`, !0),
      night: G(`malam pekat`, `#10151f`, `#080b11`, `kios`, `rgba(255,170,70,0.10)`, !0),
    },
    direction:
      'KIOS MALAM: perjalanan hari demi hari ditampilkan lewat SATU KIOS KECIL BERCAHAYA di jalan malam, dengan dua pil penghitung di atas dan antrean sosok stik abu-abu di depannya. Latar sudah digambar engine (trotoar mulai y 720): JANGAN gambar latar. Salin SEMUA helper dari contoh gaya ini APA ADANYA (`txt`, `enter`, `cnt`, `flick`, `pill`, `hud`, `moon`, `shelf`, `shop`, `man`, `queue`, `title`) jangan menulis ulang `shop` atau `man`. SUSUNAN TETAP: (1) `hud("HARI", n, "LABEL", m, t0, AMB)` di y 190: pil kiri HARI, pil kanan hitungan topik (PEMBACA, PEMBELI, MURID; maks 8 huruf); angka dihitung naik lewat `cnt(a, b, t0)`, angka kanan berwarna amber. (2) `shop({ sign: "NAMA", open, lit, items, keeper })`: kios di kiri (pusat x 250, lantai y 720) dengan papan nama krem (maks 12 huruf kapital sesuai topik: TAMAN BACA, BENGKEL, KURSUS), rak berisi `items` ("books", "jars", "boxes"), dan penjaga krem tanpa wajah tanpa leher (`keeper: "rest"` merunduk, `"up"` berdiri). Rana (`open` 0..1) terbuka naik dengan `s.ease.inOut`; saat tutup tampilkan `moon(640, 330, a)`. Lampu menyala dengan `lit: flick(t0)` (berkedip lalu terang). (3) PELANGGAN `queue(n, t0, { x0, gap, items: true })`: sosok stik abu #a3a9b4 berjalan masuk dari tepi kanan satu per satu lalu antre menghadap meja di y 770; jangan menulis ulang `man`. (4) Scene penutup = KUTIPAN pendek lewat `title([...], { kata: AMB })` di y 285 (maksimal 2 baris, 42 px) dengan kios mengecil `sc: 0.86`, ditambah `hud` seperti biasa. Waktu berjalan LEWAT ANGKA dan jumlah antrean, bukan lokasi baru: kios yang sama dan posisi sama di semua scene (hari 1 sepi dan rana setengah tertutup, hari 7 satu orang, hari 30 antrean, hari 100 ramai). WARNA: langit #1b2230, amber #ffb44a untuk cahaya, angka yang berhasil dan kata kunci, krem #fff1dc untuk teks dan penjaga, abu #a3a9b4 pelanggan, kayu #8c5a3a, atap #5d6b84, tinta #141018 untuk tepi tipis 3 px semua benda, merah #f05a4a hanya untuk masalah. GERAK pelan, tanpa goyang kamera. SFX: `slide` rana, `click` lampu, `step` langkah, `tick` angka, `type` kutipan. RINGAN: tanpa partikel, `ctx.filter`, dan `shadowBlur`, maksimal 5 pelanggan, satu gradasi cahaya per kios. ANGKA: hitungan topik wajar dan naik pelan (contoh hari 1 = 0, hari 7 = 1, hari 30 = 5, hari 100 = 12), tidak pernah lebih dari HARI dan tidak puluhan/ratusan; jumlah pelanggan di layar sama dengan angkanya (maks 5). PELANGGAN: `x0` 300-360, tinggi bawaan (jangan `h` > 140), tidak melewati x 640. RAK: pakai `shelf` bawaan (warna terbatas merah/kuning/krem), jangan tambah warna atau benda lain. JANGAN: wajah, leher, kios lebih dari satu, lokasi atau latar baru, apa pun di y 790 ke bawah (tempat subtitle), outline tebal berwarna, objek 3D, coretan, neon, lebih dari satu sumber cahaya, teks panjang di gambar.',
  },
  {
    id: `situs`,
    added: `2026-11-21`,
    ref: `reel YouTube sejarah situs (render 3D candi di padang hijau), teknik blok isometrik 2:1 + pelat label putih`,
    finish: `clean`,
    hint: `maket situs: bangunan bersejarah sebagai model batu isometrik (piramida bertingkat, potongan berlapis, tanjakan, denah biru) di padang hijau berlangit berkabut, pelat label putih; cocok untuk sejarah, bangunan, sains, dan cerita proses`,
    label: `Maket Situs`,
    look: `crayon`,
    colors: [`#d8c596`, `#5f9a2c`, `#f7f3e8`],
    caption: `redup`,
    accent: `#f2c64e`,
    calmCamera: !0,
    plainBg: !0,
    bg: {
      paper: G(`padang siang`, `#8fb9e3`, `#3a6a1c`, `situs`, `#f4e9cc`, !1),
      dusk: G(`padang senja`, `#6d6aa6`, `#4b5326`, `situs`, `#f6b27a`, !1),
      night: G(`padang malam`, `#0f1a3c`, `#14301f`, `situs`, `#34508a`, !0),
    },
    direction:
      'MAKET SITUS: penjelasan sejarah/bangunan/proses yang tampil seperti RENDER 3D MAKET batu di PADANG HIJAU berlangit berkabut (langit, garis pohon jauh, rumput bergaris, dan bayangan bawah sudah digambar engine, JANGAN gambar latar). Salin helper dari contoh gaya ini (`tone`, `txt`, `enter`, `pop`, `cam`, `block`, `tiers`, `candi`, `potongan`, `ground`, `shade`, `plate`, `tag`, `lead`, `worker`, `glow`) PERSIS dan gambar dengan `ctx` mentah. PRINSIP: semua benda adalah BALOK ISOMETRIK 2:1 (`block(cx, by, w, d, h, {color, courses, bands})`, 3 sisi terang-sedang-gelap) yang disusun jadi satu model: bangunan bertingkat WAJIB `candi(cx, by, w, n, th, {t0, gap})` (tingkat batu jatuh satu per satu + stupa; skala besar seperti `candi(360, 740, 560, 6, 50)`), balok terpotong WAJIB `potongan(cx, by, w, h, {room: true})` (lapisan batu, tanah, ruang gelap), tanjakan miring, atau lembar denah biru di tanah (`ground` untuk benda datar, garis putih persegi menggambar dirinya cincin demi cincin). SUSUNAN TETAP: (1) `tag("NAMA TEMPAT · SUDUT PANDANG", 360, 160)` pil gelap mono kecil. (2) Satu MODEL utama BESAR, selalu mengisi lebar 300-340 px dan tinggi 300-450 px (alas w >= 400, dasar model/tanjakan tidak lewat y 750, di scene denah WAJIB `candi(360, 660, 280+, 4, 40)` di atas lembar biru yang lebih lebar; model utama = `candi` atau `potongan`, tembok/jembatan = tumpukan `block` w >= 500, 3+ lapis, tinggi total >= 260 + menara), pusat x ~360, di y 250-760 dengan `shade` di bawahnya dan `cam(0.04)` dibungkus ctx.save/restore. (3) PELAT LABEL PUTIH `plate("2.300.000 balok", x, y, t0)` (y minimal 225, jangan menimpa `tag`, teks selalu terisi) boleh berisi angka naik atau tahun; `lead` menarik garis callout ke titik emas di bagian model yang dijelaskan. (4) Orang pakai `worker` PERSIS (jangan gambar sendiri): tanpa wajah DAN leher, menarik atau membawa balok; maks 4 orang. WARNA: pasir #d8c596 (sisi atas lebih terang), pasir gelap #a88e5e, tanah #a8602c, batu abu #8a8478, biru denah #1c3fa4, pelat krem #f7f3e8, teks gelap #26221a, emas #f2c64e HANYA untuk satu aksen (garis tepi yang menyala, peti, titik callout). Senja/malam: ganti `const TH = "paper"` jadi "dusk"/"night" (`tone` menggelapkan), malam tambah `glow` hangat. GERAK: masuk bertahap 0.4-0.5 dtk, angka naik, garis tumbuh, lurus dan pelan. SFX: rise, thud, ding, pop, step, chalk.Kata kunci ucapan masuk ke pelat, bukan ke judul besar. JANGAN: gambar langit atau rumput sendiri; segitiga, gunung, atau piramida mentah (bangunan runcing = `candi`); objek atau teks di y >= 820 (area subtitle); gradient baru tiap frame, ctx.filter, getImageData, loop partikel besar (maks ~150 primitif, shadowBlur maks 2 kecil); wajah atau leher pada orang; neon; aksen emas > 1; lengkung rumit.',
  },
  {
    id: `oneline`,
    finish: `clean`,
    hint: `gambar satu garis hitam + aksen oranye`,
    label: `Garis Satu`,
    look: `crayon`,
    colors: [`#ffffff`, `#111111`, `#ff7a1a`],
    bg: {
      paper: G(`putih bersih`, `#ffffff`, `#f5f5f2`, `none`, `rgba(0,0,0,0)`, !1),
      dusk: G(`krem hangat`, `#fbf5ea`, `#f1e6d2`, `none`, `rgba(0,0,0,0)`, !1),
      night: G(`hitam pekat`, `#121212`, `#050505`, `none`, `rgba(0,0,0,0)`, !0),
    },
    direction:
      'One-line drawing: semua objek digambar dengan SATU garis kontinu yang tidak terputus (pakai `s.curve`/`s.polyline` panjang, width 4, tanpa isian), dengan satu aksen isian oranye kecil untuk hal terpenting. Gerakan utamanya garis yang tergambar perlahan (animasikan `draw` 0..1), lalu objek bergerak halus.',
  },
];
var bo = [];
var So = extra
  .slice(2)
  .map((card) => ({ ...card, bg: card.background, look: card.look === '2d' ? 'crayon' : 'scribble3d' }));
var To = () => [...yo, ...So, ...bo];
var Eo = [
  { id: `none`, label: `Polos` },
  { id: `navy`, label: `Cahaya navy bergrid` },
  { id: `dots`, label: `Titik` },
  { id: `grid`, label: `Grid` },
  { id: `bigGrid`, label: `Grid teknik` },
  { id: `lines`, label: `Garis scan` },
  { id: `stars`, label: `Bintang` },
  { id: `halftone`, label: `Halftone` },
  { id: `grain`, label: `Serat kertas` },
  { id: `chalk`, label: `Kapur` },
  { id: `wash`, label: `Cat air` },
  { id: `horizon`, label: `Horizon retro` },
  { id: `sunburst`, label: `Sinar + konfeti` },
  { id: `mist`, label: `Kabut + lantai` },
  { id: `hud`, label: `Layar HUD` },
  { id: `stripes`, label: `Garis diagonal` },
  { id: `dotsup`, label: `Halftone dari bawah` },
  { id: `neonwave`, label: `Gelombang neon` },
  { id: `slash`, label: `Potongan miring` },
  { id: `hills`, label: `Bukit kertas` },
  { id: `peaks`, label: `Gunung kertas berlapis` },
  { id: `house`, label: `Rumah dua lantai terbelah` },
  { id: `dither`, label: `Kertas bertitik dither` },
  { id: `washi`, label: `Kertas serat buatan tangan` },
  { id: `plate`, label: `Kertas tua berbingkai pelat` },
  { id: `sunset`, label: `Langit senja + daratan siluet` },
  { id: `film`, label: `Roll film hitam putih` },
  { id: `room`, label: `Ruangan buku cerita` },
  { id: `deepgrid`, label: `Gelap + lantai grid` },
  { id: `shore`, label: `Pantai kertas` },
  { id: `craft`, label: `Meja kerajinan + lembar kerja` },
  { id: `softgrid`, label: `Titik halus + cahaya` },
  { id: `ridge`, label: `Malam + bintang & cakrawala` },
];
function Do(e) {
  let t = e.replace(`#`, ``),
    [n, r, i] = (
      t.length === 3
        ? t.split(``).map((e) => parseInt(e + e, 16))
        : [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16))
    ).map((e) => {
      let t = (Number.isFinite(e) ? e : 0) / 255;
      return t <= 0.03928 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * n + 0.7152 * r + 0.0722 * i;
}
function ko(e, t, n, r) {
  let i = Do(t) * 0.3 + Do(n) * 0.7 < 0.22;
  return G(e, t, n, r, i ? `rgba(255,255,255,0.12)` : `rgba(0,0,0,0.10)`, i);
}
var Po = new Map();
var Io = {
  neon: `futuristik`,
  pastel: `modern`,
  mono: `modern`,
  glass: `modern`,
  glossy: `modern`,
  catair: `tenang`,
};
var Lo = (e, t) => {
  if (typeof e === 'object' && e) return e;
  let n = (e && Io[e]) ?? e;
  return To().find((e) => e.id === n) ?? (n ? Po.get(n) : void 0) ?? yo.find((e) => e.id === t);
};
function K(e, t, n) {
  let r = Vo(e) ?? [128, 128, 128, 1],
    i = Vo(t) ?? [128, 128, 128, 1];
  return `#${[0, 1, 2]
    .map((e) => Math.round(r[e] + (i[e] - r[e]) * n))
    .map((e) => e.toString(16).padStart(2, `0`))
    .join(``)}`;
}
function Ro(e, t, n) {
  let r = t.colors[0],
    i = t.colors[1] ?? t.colors[0];
  return e === `paper`
    ? ko(`terang warna brand`, K(r, `#ffffff`, 0.92), K(i, `#ffffff`, 0.8), n)
    : e === `dusk`
      ? ko(`warna brand`, K(r, `#ffffff`, 0.6), K(i, `#ffffff`, 0.72), n)
      : ko(`gelap warna brand`, K(r, `#000000`, 0.72), K(i, `#000000`, 0.86), n);
}
var zo = (e) => !!e.brand && e.brand.colors.length > 0;
function Vo(e) {
  let t = e.trim().match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?/i);
  if (t) return [Number(t[1]), Number(t[2]), Number(t[3]), t[4] === void 0 ? 1 : Number(t[4])];
  let n = e.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!n) return null;
  let r =
    n[1].length === 3
      ? n[1]
          .split(``)
          .map((e) => e + e)
          .join(``)
      : n[1];
  return [parseInt(r.slice(0, 2), 16), parseInt(r.slice(2, 4), 16), parseInt(r.slice(4, 6), 16), 1];
}
function Uo(e) {
  let t = Vo(e);
  if (!t) return [0, 0];
  let [n, r, i] = t.slice(0, 3).map((e) => e / 255),
    a = Math.max(n, r, i),
    o = Math.min(n, r, i),
    s = (a + o) / 2,
    c = a - o;
  return c
    ? [
        (a === n ? (r - i) / c + (r < i ? 6 : 0) : a === r ? (i - n) / c + 2 : (n - r) / c + 4) * 60,
        s > 0.5 ? c / (2 - a - o) : c / (a + o),
      ]
    : [0, 0];
}
var Wo = (e, t) => ((t - e + 540) % 360) - 180;
function Go(e, t, n) {
  let r = Vo(e);
  if (!r) return e;
  let [i, a, o] = r.slice(0, 3).map((e) => e / 255),
    s = Math.max(i, a, o),
    c = Math.min(i, a, o),
    l = (s + c) / 2,
    u = 0,
    d = 0;
  if (s !== c) {
    let e = s - c;
    ((d = l > 0.5 ? e / (2 - s - c) : e / (s + c)),
      (u = s === i ? (a - o) / e + (a < o ? 6 : 0) : s === a ? (o - i) / e + 2 : (i - a) / e + 4),
      (u *= 60));
  }
  ((u = (u + t + 360) % 360), (d = Math.min(1, Math.max(0, d * (1 + n)))));
  let f = l < 0.5 ? l * (1 + d) : l + d - l * d,
    p = 2 * l - f,
    m = (e) => (
      (e = (e + 1) % 1),
      e < 1 / 6 ? p + (f - p) * 6 * e : e < 1 / 2 ? f : e < 2 / 3 ? p + (f - p) * (2 / 3 - e) * 6 : p
    ),
    h = [m(u / 360 + 1 / 3), m(u / 360), m(u / 360 - 1 / 3)].map((e) => Math.round(e * 255));
  return `rgba(${h[0]},${h[1]},${h[2]},${r[3]})`;
}
var Ko = (e) => {
  let t = zo(e)
      ? [e.brand.colors[0], e.brand.colors[1] ?? e.brand.colors[0], e.brand.colors[2] ?? e.brand.colors[0]]
      : Lo(e.art, e.look).colors,
    n = eo(e.bgCtx).mood;
  if (n) {
    let e = to[n].hue;
    return [t[1], t[2]].reduce((t, n) =>
      Math.abs(Wo(Uo(n)[0], e)) < Math.abs(Wo(Uo(t)[0], e)) && Uo(n)[1] > 0.15 ? n : t,
    );
  }
  return t[1 + Math.floor($o((e.bgSeed ?? 0) + 0.83) * 2)];
};
function Jo(e, t, n) {
  if (!t.mood) return [0, 0];
  let r = to[t.mood],
    i = n ? Uo(n) : [0, 0],
    a =
      i[1] >= 0.12
        ? i
        : Lo(e.art, e.look)
            .colors.map(Uo)
            .reduce((e, t) => (t[1] > e[1] ? t : e));
  if (a[1] < 0.12) return [0, r.sat];
  let o = Wo(a[0], r.hue);
  return Math.abs(o) > 90 ? [0, r.sat * 0.5] : [Math.max(-28, Math.min(28, o)), r.sat];
}
function Yo(e, t) {
  let n = t.bgSolid?.[e];
  if (n) return ko(`warna solid`, n, n, `none`);
  let r = t.bgSpec?.[e],
    i = Lo(t.art, t.look).bg?.[e],
    a = zo(t) && t.brand.bg,
    o = a
      ? Ro(e, t.brand, i?.pattern ?? (e === `night` ? `stars` : `dots`))
      : r
        ? ko(e, r.top, r.bottom, r.pattern)
        : i;
  if (!o) return;
  if (t.bgSeed === void 0) return o;
  let s = t.bgSeed,
    c = eo(t.bgCtx);
  if (!r && !a && t.storyMood && Lo(t.art, t.look).id === `cerita`) {
    let [n, r] = ho(t.storyMood).bg[e];
    o = { ...o, top: n, bottom: r };
  }
  if (!r && !a && Lo(t.art, t.look).plainBg) return { ...o, motif: s, ctx: c };
  if (!r && !a) {
    let [e, n] = Jo(t, c, o.top);
    (e || n) && (o = { ...o, top: Go(o.top, e, n), bottom: Go(o.bottom, e, n), mark: Go(o.mark, e, n) });
  }
  return {
    ...o,
    seed: s,
    motif: s,
    ctx: c,
    angle: ($o(s + 0.59) - 0.5) * 0.9,
    scale: 1.05 + $o(s + 0.73) * 0.5,
    accent: Ko(t),
  };
}
function Qo(e, t) {
  return Yo(e, t)?.dark ?? Va(e, t.look);
}
function $o(e) {
  let t = Math.sin(e * 91.17 + 7.3) * 43758.5453;
  return t - Math.floor(t);
}
export {
  ba as e,
  _n as t,
  Yo as n,
  Qo as r,
  xa as layout,
  we as f,
  vo as h,
  be as photo,
  lo as v,
  Lo as y,
  Zn as O,
  En as A,
  Sa as te,
  To as F,
  Eo as ae,
};
