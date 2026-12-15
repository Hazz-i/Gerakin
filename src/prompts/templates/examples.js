import { interval as ae } from './languages.js';
import { y as _, layout as u, e, photo as p } from './styles.js';

var me = {
  pop: 0.62,
  tangan: 0.8,
  ketik: 0.9,
  sorot: 0.8,
  stiker: 0.85,
  karaoke: 0.75,
  gelap: 0.75,
  glitch: 0.75,
  elegan: 0.9,
  panduan: 0.9,
  selotip: 0.9,
  garis: 0.8,
  redup: 0.9,
  kotak: 0.8,
  satu: 0.6,
  neon: 0.8,
};
var _e = (e) => e.captionScale ?? me[E(e)] ?? 0.8;
function ye(e) {
  let t = Math.min(1.15, Math.max(0.45, e.captionWidth ?? 1)) * je * u.capWidth,
    n = _e(e) * u.capScale;
  return { w: Math.min(0.98, (620 * t) / u.W), h: Math.min(0.5, (190 * n) / u.H) };
}
var E = (e) => e.caption ?? _(e.art, e.look).caption ?? (e.look === `crayon` ? `ketik` : `pop`);
var xe = 0.06;
var Oe =
  /^(dll|dsb|dst|dkk|rp|no|dr|drs|ir|jl|tgl|hlm|mis|prof|pt|cv|tn|ny|sdr|e\.g|i\.e|vs|mr|mrs|ms|st)\.$/i;
function ke(e) {
  let t = [],
    n = 0;
  return (
    e.forEach((r, i) => {
      i + 1 < e.length && /[.!?…]+["'”’)\]]*$/.test(r) && !Oe.test(r) && (t.push([n, i + 1]), (n = i + 1));
    }),
    n < e.length && t.push([n, e.length]),
    t
  );
}
function j(e, t) {
  let n = e.text.split(/\s+/).filter(Boolean);
  if (e.wordAt && e.wordAt.length === n.length) return e.wordAt;
  let r = e.text.length || 1,
    i = [],
    a = 0;
  for (let t of n) {
    let n = e.text.indexOf(t, a);
    (i.push(n < 0 ? a : n), (a = (n < 0 ? a : n) + t.length));
  }
  let o = e.captionCurve;
  return i.map((i, a) => {
    if (o && o.length > 1) {
      let t = Math.max(0.001, i / r),
        n = o.findIndex((e) => e >= t);
      return n < 0 ? e.duration : n * ae - xe;
    }
    return (
      0.05 +
      a *
        ((nt(t) ? it(n, t) : tt(n)).length > 1
          ? (e.duration * 0.9) / n.length
          : Math.min(t.pace === `energik` ? 0.22 : 0.32, (e.duration * 0.5) / n.length))
    );
  });
}
var je = 0.92;
var We = (e) => E(e) === `elegan` || E(e) === `panduan`;
var $e = 44;
var et = (e, t, n) => e.slice(t, n).join(` `).length;
function tt(e, t = $e) {
  let n = [];
  return (
    ke(e).forEach(([r, i]) => {
      if (et(e, r, i) <= t) return n.push([r, i]);
      for (let a = r; a < i;) {
        let r = a + 1;
        for (; r < i && et(e, a, r + 1) <= t;) r++;
        for (let t = r - 1; t >= a + 3 && r - t <= 3; t--)
          if (/[,!?;:…—]$/.test(e[t - 1]) && r < i) {
            r = t;
            break;
          }
        (r < i && i - r <= 2 && (r = et(e, a, i) <= t * 1.15 ? i : Math.max(a + 1, r - (3 - (i - r)))),
          n.push([a, r]),
          (a = r));
      }
    }),
    n
  );
}
var nt = (e) => {
  let t = Math.round(Number(e.captionWords) || 0);
  return t >= 2 && E(e) !== `satu` ? Math.min(5, t) : 0;
};
function rt(e, t, n) {
  let r = [],
    i = (e) => !!e && /[,;:—–]["'”’)\]]*$/.test(e);
  return (
    ke(e).forEach(([a, o]) => {
      let s = o - a,
        c = s < 4 ? 1 : Math.min(Math.ceil(s / t), Math.floor(s / 2));
      for (let l = 0, u = a; l < c && u < o; l++) {
        let d = l === c - 1 ? o : Math.max(u + 2, a + Math.round(((l + 1) * s) / c));
        (d < o &&
          (i(e[d]) && d + 1 - u <= t + 1 && o - d - 1 >= 2 ? d++ : d - 1 - u >= 2 && i(e[d - 2]) && d--,
          o - d < 2 && (d = o)),
          tt(e.slice(u, d), n).forEach(([e, t]) => r.push([u + e, u + t])),
          (u = d));
      }
    }),
    r
  );
}
function it(e, t) {
  let n = Math.min(1.15, Math.max(0.45, t.captionWidth ?? 1)) * u.capWidth,
    r = Math.max(16, Math.round(($e * n) / Math.max(0.6, _e(t)))),
    i = nt(t);
  return i ? rt(e, i, r) : tt(e, r);
}
var ut = 0.06;
var dt = [
  { id: `push`, label: `Zoom in`, hint: `mendekat pelan ke objek; membangun fokus/ketegangan` },
  { id: `pull`, label: `Zoom out`, hint: `mundur dari dekat; reveal, lega, gambaran besar` },
  { id: `pan-left`, label: `Geser kiri`, hint: `kamera menyapu ke kiri; perjalanan, waktu berjalan` },
  { id: `pan-right`, label: `Geser kanan`, hint: `kamera menyapu ke kanan; maju, progres` },
  { id: `tilt-up`, label: `Naik`, hint: `kamera naik; harapan, bangkit, target` },
  { id: `tilt-down`, label: `Turun`, hint: `kamera turun; jatuh, beban, kenyataan` },
  { id: `roll`, label: `Miring`, hint: `frame berputar miring; bingung, dunia terbalik, overthinking` },
  { id: `orbit`, label: `Mengayun`, hint: `kamera mengayun kiri-kanan; ragu, menimbang pilihan` },
  { id: `crash`, label: `Crash zoom`, hint: `zoom kilat + hentakan; kejutan, tamparan kenyataan` },
  { id: `handheld`, label: `Handheld`, hint: `goyang tangan alami; jujur, curhat, dekat` },
  { id: `shake`, label: `Getar`, hint: `frame bergetar keras; benturan, gagal, ledakan, marah, panik` },
];
var kn = {
  hujan: `hujan`,
  hujan_deras: `hujan deras, badai`,
  angin: `angin`,
  keramaian: `keramaian orang`,
  pasar: `pasar`,
  jalan: `jalan kota`,
  burung: `burung pagi`,
  jangkrik: `malam, jangkrik`,
  ombak: `ombak`,
  sungai: `sungai`,
  api: `api`,
  kereta: `kereta`,
  anak: `anak-anak bermain`,
  kafe: `kafe/restoran`,
  kantor: `kantor`,
};
var An = {
  petir: `petir`,
  pintu: `pintu dibanting`,
  pintu_buka: `pintu dibuka`,
  ketuk: `ketuk pintu`,
  langkah: `langkah kaki`,
  lari: `lari`,
  jantung: `detak jantung`,
  tepuk: `tepuk tangan`,
  sorak: `sorakan`,
  tawa: `tawa`,
  bayi: `bayi menangis`,
  ayam: `ayam berkokok`,
  kucing: `kucing`,
  anjing: `anjing`,
  motor: `motor`,
  mobil: `mobil lewat`,
  klakson: `klakson`,
  rem: `rem mendadak`,
  jam: `jam berdetak`,
  alarm: `alarm`,
  telepon: `telepon berdering`,
  notif: `notifikasi`,
  ketik: `ketik keyboard`,
  koin: `koin`,
  kasir: `bip scan kasir`,
  tuang: `air dituang`,
  tetes: `tetesan air`,
  kaca_pecah: `kaca pecah`,
  goreng: `menggoreng`,
  bel: `bel pintu`,
  kamera: `kamera`,
  kertas: `kertas`,
  resleting: `resleting`,
  korek: `korek api`,
  ledakan: `ledakan`,
  pukul: `pukulan`,
  napas: `napas`,
  batuk: `batuk`,
  helaan: `menghela napas`,
};
function Er(t, n) {
  let r = n ? e(n) : u,
    i = Math.min(1, (r.art[3] - r.art[1]) / 680),
    a = p(t);
  if (a?.live) return { x: r.cx, y: r.cy - 15, w: 300 * i, h: 300 * i * (16 / 9), live: !0 };
  let o = a ? a.h / Math.max(1, a.w) : 1,
    s = Math.min(1.5, Math.max(0.6, o)),
    c = Math.min(440 * i, (470 * i) / s),
    l = c * s;
  return { x: r.cx, y: r.cy - 15, w: c, h: l, live: !1 };
}
function Or(t) {
  let n = e(t.ratio);
  return We(t)
    ? n.ratio === `9:16`
      ? { zoom: 1.05, from: 930, to: 985 }
      : { zoom: 1, from: n.art[3], to: n.art[3] }
    : { zoom: n.zoom, from: n.art[3], to: n.floor };
}
var bi = (e, t, n) => `s.sfx("pop", 0.1);
for (let i = 0; i < 5; i++) s.sfx("type", 0.25 + i * 0.07, 0.6);
s.sfx("click", 1.05);
s.sfx("ding", 1.3);
const k = s.pop(0, 0.45);
const slide = (1 - s.ease.out(s.clamp(s.t / 0.4, 0, 1))) * 80;
const ok = s.at(1.05, 0.3);
s.group({ x: 360, y: 440 + slide, scale: k }, () => {
  s.rect(-262, -252, 524, 470, { fill: "rgba(0,0,0,0.08)", r: 26 });
  s.rect(-260, -260, 520, 470, { fill: "#ffffff", r: 24 });
  s.rect(-260, -260, 520, 58, { fill: "#eef0f6", r: 24 });
  [s.c.red, s.c.yellow, s.c.green].forEach((c, i) => s.circle(-224 + i * 30, -231, 9, { fill: c }));
  s.rect(-110, -245, 300, 28, { fill: "#ffffff", r: 14 });
  s.text(${JSON.stringify(e)}, 0, -140, { size: 40, color: "#111827" });
  s.rect(-180, -90, 360 * s.at(0.2, 0.4) + 1, 18, { fill: "#e5e7eb", r: 9 });
  s.rect(-140, -55, 280 * s.at(0.3, 0.4) + 1, 18, { fill: "#e5e7eb", r: 9 });
  const press = s.t > 1.0 && s.t < 1.15 ? 0.93 : 1;
  s.group({ x: 0, y: 50, scale: press }, () => {
    s.rect(-135, -38, 270, 76, { fill: ok > 0.5 ? "#16a34a" : "#3b5bfd", r: 38 });
    s.text(ok > 0.5 ? ${JSON.stringify(n)} : ${JSON.stringify(t)}, 0, 2, { size: 30, color: "#ffffff" });
  });
  s.arc(0, 50, 60 + 140 * ok, 0, Math.PI * 2, { stroke: "#3b5bfd", width: 3, alpha: ok > 0 ? (1 - ok) * 0.7 : 0 });
  s.rect(-180, 140, 360, 16, { fill: "#e5e7eb", r: 8 });
  s.rect(-180, 140, 360 * s.at(1.15, 0.8) + 1, 16, { fill: "#3b5bfd", r: 8 });
});
const cp = s.ease.inOut(s.clamp((s.t - 0.4) / 0.6, 0, 1));
const cx = s.lerp(600, 380, cp), cy = s.lerp(760, 505, cp);
s.shape([[cx, cy], [cx, cy + 44], [cx + 12, cy + 33], [cx + 22, cy + 54], [cx + 30, cy + 50], [cx + 20, cy + 30], [cx + 36, cy + 30]], { fill: "#111827", stroke: "#ffffff", width: 2 });`;
var Si = () => `const pts = [[50, 740], [260, 740], [300, 650], [290, 600]];
for (let i = 0; i <= 48; i++) {
  const a = Math.PI * 0.75 + (i / 48) * Math.PI * 1.5;
  pts.push([360 + Math.cos(a) * 150, 420 + Math.sin(a) * 150]);
}
pts.push([430, 600], [420, 650], [460, 740], [670, 740]);
s.sfx("swish", 0.1, 0.5);
s.sfx("pop", 1.6);
s.polyline(pts, { width: 5, stroke: s.c.ink, draw: s.at(0.05, 1.5), fill: "none" });
s.circle(360, 420 + s.wave(1.5, 3), 34 * s.pop(1.55, 0.4), { fill: s.c.orange, stroke: "none" });`;
var wi = () => `const pts = [[40, 700], [220, 700], [360, 634]];
for (let i = 0; i <= 60; i++) {
  const t = Math.PI + (i / 60) * Math.PI * 2;
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  pts.push([360 + x * 12, 430 - y * 12]);
}
pts.push([500, 700], [680, 700]);
s.sfx("swish", 0.1, 0.5);
s.sfx("pop", 1.55);
s.polyline(pts, { width: 5, stroke: s.c.ink, draw: s.at(0.05, 1.5) });
const k = s.pop(1.5, 0.45) * (1 + Math.pow(Math.max(0, Math.sin(s.t * 7)), 8) * 0.15);
s.group({ x: 360, y: 420, scale: k }, () => s.shape(s.shapes.heart(50), { fill: s.c.orange, stroke: "none" }));`;
var Oi = () => `s.sfx("swish", 0.1, 0.5);
s.sfx("tick", 1.0);
s.sfx("rocket", 1.6);
const ink = s.c.white, soft = "#9cc3ff";
const lift = s.ease.inOut(s.clamp((s.t - 1.75) / 1.1, 0, 1));
s.dash(360, 740, 360, 160, { stroke: soft, alpha: 0.6 * (1 - lift) });
s.group({ x: 360, y: 470 - lift * 620 }, () => {
  const d = s.at(0.05, 0.9);
  s.polyline([[-55, 150], [-55, -90], [0, -200], [55, -90], [55, 150], [-55, 150]], { width: 4, stroke: ink, draw: d });
  s.polyline([[-55, 60], [-115, 170], [-55, 150]], { width: 3, stroke: ink, draw: s.at(0.6, 0.35) });
  s.polyline([[55, 60], [115, 170], [55, 150]], { width: 3, stroke: ink, draw: s.at(0.7, 0.35) });
  s.circle(0, -30, 26, { stroke: ink, width: 3, draw: s.at(0.8, 0.3) });
  s.line(-55, -90, 55, -90, { width: 2, stroke: soft, draw: s.at(0.85, 0.3) });
  const f = s.at(1.6, 0.2);
  s.polyline([[-28, 150], [0, 200 + s.wave(14, 16)], [28, 150]], { width: 4, stroke: s.c.yellow, alpha: f });
});
const m = s.at(1.0, 0.45) * (1 - lift);
s.dash(170, 620, 170, 620 - 350 * m, { stroke: s.c.yellow, alpha: 1 - lift });
s.dash(305, 680, 305 + 110 * m, 680, { stroke: s.c.yellow, alpha: 1 - lift });
s.text("H 4,2 m", 170, 245, { size: 22, color: s.c.yellow, alpha: s.at(1.2, 0.3) * (1 - lift) });
s.text("Ø 1,1 m", 360, 710, { size: 22, color: s.c.yellow, alpha: s.at(1.3, 0.3) * (1 - lift) });
s.dash(360, 740, 360, 740 - 600 * lift, { stroke: s.c.yellow, alpha: lift });`;
var ki = () => `s.sfx("swish", 0.1, 0.5);
s.sfx("tick", 0.95);
s.sfx("tick", 1.15);
s.sfx("tick", 1.35);
s.sfx("ding", 1.6);
const ink = s.c.white, soft = "#9cc3ff";
const pts = [[300, 640], [290, 600]];
for (let i = 0; i <= 48; i++) {
  const a = Math.PI * 0.75 + (i / 48) * Math.PI * 1.5;
  pts.push([360 + Math.cos(a) * 150, 420 + Math.sin(a) * 150]);
}
pts.push([430, 600], [420, 640]);
s.polyline(pts, { width: 4, stroke: ink, draw: s.at(0.05, 0.8) });
for (let i = 0; i < 3; i++) s.rect(305, 645 + i * 24, 110, 18, { stroke: ink, width: 3, r: 6, draw: s.at(0.6 + i * 0.08, 0.3) });
const on = s.at(1.5, 0.3);
s.polyline([[330, 600], [330, 470], [345, 440], [360, 470], [375, 440], [390, 470], [390, 600]], { width: 3, stroke: on > 0 ? s.c.yellow : soft, draw: s.at(0.8, 0.4) });
const labels = [[[470, 330], [560, 260], "kaca"], [[375, 455], [560, 470], "filamen"], [[415, 680], [560, 680], "ulir"]];
labels.forEach(([[x1, y1], [x2, y2], name], i) => {
  const d = s.at(0.95 + i * 0.2, 0.3);
  s.polyline([[x1, y1], [x2 - 40, y2], [x2 + 10, y2]], { width: 2, stroke: s.c.yellow, draw: d });
  s.circle(x1, y1, 5, { fill: s.c.yellow, stroke: "none", alpha: d });
  s.text(name, x2 + 20, y2 - 18, { size: 22, color: s.c.yellow, align: "left", alpha: d });
});
for (let i = 0; i < 10; i++) {
  const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
  s.dash(360 + Math.cos(a) * 175, 420 + Math.sin(a) * 175, 360 + Math.cos(a) * (175 + 50 * on), 420 + Math.sin(a) * (175 + 50 * on), { stroke: s.c.yellow, alpha: on });
}`;
var Mi = () => `s.sfx("rise", 0.05, 0.5);
s.sfx("tick", 0.7);
s.sfx("ding", 1.5);
const C = "#29e7ff", M = "#b26bff";
const on = s.t < 0.45 ? (Math.floor(s.t * 30) % 3 ? 1 : 0.25) : 1;
const k = s.ease.out(s.clamp(s.t / 0.6, 0, 1));
const cx = 360, cy = 450, r = 165 * k + 1;
s.group({ alpha: on }, () => {
  s.circle(cx, cy, r, { fill: "rgba(41,231,255,0.07)", stroke: C, width: 3 });
  for (let i = -2; i <= 2; i++) {
    const rx = r * Math.cos(i * 0.5);
    s.ellipse(cx, cy + r * Math.sin(i * 0.5), rx, rx * 0.16 + 0.1, { stroke: C, width: 1.5, alpha: 0.55 });
  }
  for (let j = 0; j < 4; j++) {
    const ph = s.t * 0.9 + (j * Math.PI) / 4;
    s.ellipse(cx, cy, Math.abs(r * Math.cos(ph)) + 0.1, r, { stroke: M, width: 1.5, alpha: 0.7 });
  }
  const oa = s.t * 2;
  s.circle(cx + Math.cos(oa) * (r + 45), cy + Math.sin(oa) * (r + 45) * 0.3, 7, { fill: M, stroke: "none" });
});
const b = s.at(0.4, 0.4), e = 235, L = 46;
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
  const x = cx + sx * e, y = cy + sy * e;
  s.polyline([[x - sx * L, y], [x, y], [x, y - sy * L]], { stroke: C, width: 4, draw: b });
});
const scan = cy - e + ((s.t * 0.7) % 1) * e * 2;
s.line(cx - e, scan, cx + e, scan, { stroke: C, width: 2, alpha: 0.45 * b });
s.text("SYS.ONLINE", cx - e, cy - e - 26, { size: 18, color: C, align: "left", alpha: s.at(0.8, 0.2) });
s.text("LAT " + (s.t * 13.7).toFixed(2), cx + e, cy + e + 26, { size: 18, color: C, align: "right", alpha: s.at(0.9, 0.2) });`;
var Ni = () => `s.sfx("tick", 0.55, 0.8);
s.sfx("tick", 0.95, 0.8);
s.sfx("tick", 1.35, 0.8);
s.sfx("laser", 1.6, 0.6);
s.sfx("ding", 1.85);
const C = "#29e7ff", M = "#ff3fd1";
const cx = 360, cy = 460, k = s.ease.out(s.clamp(s.t / 0.5, 0, 1));
for (let i = 1; i <= 4; i++) s.circle(cx, cy, 55 * i * k + 0.1, { stroke: C, width: i === 4 ? 3 : 1.5, alpha: i === 4 ? 0.9 : 0.45 });
s.line(cx - 230 * k, cy, cx + 230 * k, cy, { stroke: C, width: 1, alpha: 0.35 });
s.line(cx, cy - 230 * k, cx, cy + 230 * k, { stroke: C, width: 1, alpha: 0.35 });
const a = s.t * 3.2 - Math.PI / 2;
for (let j = 0; j < 14; j++) {
  const aa = a - j * 0.045;
  s.line(cx, cy, cx + Math.cos(aa) * 220 * k, cy + Math.sin(aa) * 220 * k, { stroke: C, width: 4, alpha: (1 - j / 14) * 0.55 });
}
const blips = [[450, 360, 0.55], [245, 520, 0.95], [480, 575, 1.35]];
blips.forEach(([x, y, t0]) => {
  const p = s.at(t0, 0.25);
  if (p <= 0) return;
  s.circle(x, y, 9, { fill: M, stroke: "none", alpha: p });
  const ring = ((s.t - t0) * 1.2) % 1;
  s.circle(x, y, 10 + ring * 30, { stroke: M, width: 2, alpha: (1 - ring) * 0.8 });
});
const lock = s.at(1.6, 0.35), half = s.lerp(110, 34, lock);
if (lock > 0) {
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
    const x = 450 + sx * half, y = 360 + sy * half;
    s.polyline([[x - sx * 16, y], [x, y], [x, y - sy * 16]], { stroke: M, width: 4, alpha: lock });
  });
}
s.text("TARGET LOCK", 450, 300, { size: 20, color: M, alpha: s.at(1.85, 0.2) });
s.text("RANGE 2.4 KM", 140, 740, { size: 18, color: C, align: "left", alpha: s.at(0.4, 0.3) });`;
var Ii = `const sunCols = ["#ffe14d", "#ffcf3f", "#ffb23f", "#ff8f4a", "#ff6a5a", "#ff527a", "#ff4699", "#ff3fb8", "#ff3fd1", "#e03fe6"];
const sun = (x, y, r) => {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 10; i++) {
    const band = (2 * r) / 10, gap = i > 4 ? (i - 4) * 3.5 : 0;
    s.rect(x - r, y - r + i * band, 2 * r, band - gap, { fill: sunCols[i], stroke: "none" });
  }
  ctx.restore();
};
`;
var Ri = () => `s.sfx("click", 0.9);
s.sfx("rise", 1.0, 0.6);
s.sfx("boom", 1.5, 0.8);
const P = "#ff3fd1", C = "#29e7ff", Y = "#ffe14d";
const k = s.pop(0, 0.45);
const spin = s.t > 0.9 ? (s.t - 0.9) * 8 : 0;
s.group({ x: 360, y: 400, scale: k, rotate: -0.05 + s.wave(0.8, 0.02) }, () => {
  s.rect(-230, -140, 460, 280, { fill: "#1b0b2e", stroke: P, width: 4, r: 18 });
  s.rect(-190, -110, 380, 70, { stroke: Y, width: 3, r: 6 });
  s.text("MIXTAPE 1985", 0, -75, { size: 26, color: Y });
  s.rect(-150, -20, 300, 90, { stroke: C, width: 3, r: 40 });
  for (const rx of [-85, 85]) {
    s.circle(rx, 25, 34, { stroke: C, width: 3 });
    for (let i = 0; i < 6; i++) {
      const a = spin + (i * Math.PI) / 3;
      s.line(rx + Math.cos(a) * 10, 25 + Math.sin(a) * 10, rx + Math.cos(a) * 28, 25 + Math.sin(a) * 28, { stroke: P, width: 3 });
    }
  }
  s.polyline([[-120, 140], [-90, 100], [90, 100], [120, 140]], { stroke: P, width: 3 });
});
const pl = s.pop(1.45, 0.4);
s.text3d("PLAY", 330, 650, { size: 110 * pl + 1, color: C, depth: 14 });
s.group({ x: 540, y: 650, scale: pl }, () => s.shape([[-30, -40], [40, 0], [-30, 40]], { fill: P, stroke: "none" }));`;
var zi = () =>
  Ii +
  `s.sfx("swish", 0.2, 0.6);
s.sfx("sparkle", 1.2);
const P = "#ff3fd1", C = "#29e7ff";
const rise = s.ease.out(s.clamp(s.t / 1.2, 0, 1));
ctx.save();
ctx.beginPath();
ctx.rect(0, 0, 720, 640);
ctx.clip();
sun(360, 560 - rise * 150, 190);
ctx.restore();
s.line(40, 640, 680, 640, { stroke: C, width: 3 });
const palm = (x, h, dir, ph) => {
  s.group({ x, y: 760, rotate: s.wave(0.9, 0.06, ph) * dir }, () => {
    s.curve([[0, 0], [dir * 10, -h * 0.5], [dir * 30, -h]], { stroke: "#1b0b2e", width: 14 });
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.55 + s.wave(1.2, 0.05, i + ph);
      const tx = dir * 30, ty = -h, L = 110;
      s.curve([[tx, ty], [tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.6 - 18], [tx + Math.cos(a) * L, ty + Math.sin(a) * L + 30]], { stroke: "#1b0b2e", width: 10, draw: s.at(0.3 + i * 0.05, 0.4) });
    }
  });
};
palm(140, 330, 1, 0);
palm(590, 280, -1, 2);
s.text("STAY RAD", 360, 720, { size: 34, color: P, alpha: s.at(1.0, 0.3) });`;
var Hi = () => `s.sfx("tick", 0.3, 0.6);
s.sfx("tick", 0.8, 0.6);
s.sfx("tick", 1.2, 0.6);
s.sfx("ding", 1.7, 0.7);
const W = "#f1f1e6", Y = "#ffd27f", B = "#9fd3f0", P = "#f6a6b2";
s.ellipse(360, 450, 130, 70, { stroke: Y, width: 4, draw: s.at(0, 0.5) });
s.text("PAHAMI", 360, 452, { size: 44, color: Y, draw: s.at(0.2, 0.4) });
const nodes = [[170, 270, "kenapa?", B], [550, 290, "bagaimana?", P], [190, 660, "contoh", W], [540, 640, "coba sendiri", B]];
nodes.forEach(([x, y, label, col], i) => {
  const t0 = 0.3 + i * 0.4, d = s.at(t0, 0.3);
  const sx = 360 + (x - 360) * 0.32, sy = 450 + (y - 450) * 0.42;
  s.line(sx, sy, s.lerp(sx, x, d * 0.75), s.lerp(sy, y, d * 0.75), { stroke: col, width: 3, alpha: d > 0 ? 1 : 0 });
  s.text(label, x, y, { size: 32, color: col, draw: s.at(t0 + 0.25, 0.35) });
});
s.text("hafal", 560, 170, { size: 30, color: W, alpha: 0.7 });
s.cross(560, 170, 50, { stroke: P, width: 5, draw: s.at(1.9, 0.2) });`;
var Ui = () => `s.sfx("tick", 0.6, 0.6);
s.sfx("tick", 1.0, 0.6);
s.sfx("click", 1.45);
s.sfx("boom", 1.9, 0.6);
const W = "#f1f1e6", Y = "#ffd27f", P = "#f6a6b2";
s.text("PR hari ini:", 140, 230, { size: 42, color: Y, align: "left", draw: s.at(0, 0.5) });
const items = ["baca 10 halaman", "latihan soal", "rangkum materi"];
items.forEach((it, i) => {
  const y = 330 + i * 90, t0 = 0.4 + i * 0.4;
  s.rect(140, y - 22, 44, 44, { stroke: W, width: 3, draw: s.at(t0 - 0.2, 0.2) });
  s.text(it, 210, y, { size: 34, color: W, align: "left", draw: s.at(t0 - 0.1, 0.35) });
  s.check(162, y, 46, { stroke: Y, width: 5, draw: s.at(t0 + 0.25, 0.15) });
});
s.text("nanti", 200, 640, { size: 40, color: W, alpha: 0.6 });
s.line(150, 642, 150 + 100 * s.at(1.5, 0.2) + 0.1, 642, { stroke: P, width: 5 });
s.text("SEKARANG!", 470, 640, { size: 52, color: P, draw: s.at(1.75, 0.3) });
s.line(350, 680, 350 + 240 * s.at(2.0, 0.2) + 0.1, 685, { stroke: P, width: 4 });
s.line(360, 696, 360 + 220 * s.at(2.1, 0.2) + 0.1, 700, { stroke: P, width: 4 });`;
var Wi = `const I = "#5b5bf0", O = "#ffb84d", M = "#3ad1a0", P = "#ff6b8b", L = "#dcdafc";
// drop in from above: returns the extra height while falling and the alpha
const drop = (t0, len = 0.35) => {
  const f = s.clamp((s.t - t0) / len, 0, 1);
  return { up: (1 - s.ease.out(f)) * 260, a: f > 0 ? 1 : 0 };
};
`;
var Gi = () =>
  Wi +
  `const k = s.pop(0, 0.4);
s.isoBox(0, 0, -24, 320, 24, 320, { fill: L, draw: k });
const bush = (i, j, t0) => {
  const d = s.pop(t0, 0.35);
  s.isoCylinder(i, j, 0, 26 * d + 0.1, 30, { fill: M });
};
bush(-115, -115, 0.15);
bush(115, -115, 0.2);
const cols = [I, O, M, P, I];
for (let n = 0; n < 5; n++) {
  const t0 = 0.25 + n * 0.22, w = 170 - n * 22;
  s.sfx("thud", t0 + 0.3, 0.6);
  const q = drop(t0);
  if (q.a) s.isoBox(0, 0, n * 56 + q.up, w, 56, w, { fill: cols[n] });
}
bush(-115, 115, 0.25);
bush(115, 115, 0.3);
s.sfx("ding", 1.7);
const [cx, cy] = s.iso(0, 0, 280 + 40);
s.cone(cx, cy, 52, 80, { rx: -0.6, ortho: true, fill: P, edges: "none", draw: s.pop(1.6, 0.4) });`;
var qi = () =>
  Wi +
  `s.isoBox(0, 0, -24, 400, 24, 200, { fill: "#ebeaff", draw: s.pop(0, 0.4) });
const cols = [M, O, P, I];
let last = 0;
for (let n = 0; n < 4; n++) {
  const t0 = 0.2 + n * 0.2;
  s.sfx("pop", t0 + 0.2, 0.6);
  const g = s.ease.back(s.clamp((s.t - t0) / 0.45, 0, 1));
  const h = (60 + n * 70) * g + 1;
  s.isoBox(-135 + n * 90, 0, 0, 62, h, 62, { fill: cols[n] });
  last = h;
}
s.sfx("sparkle", 1.2);
const t = s.pop(1.1, 0.5);
const [tx, ty] = s.iso(135, 0, last + 70);
s.text3d("+75%", tx, ty, { size: 60 * t + 1, color: I, depth: 10 });`;
var Yi = () => `s.sfx("pop", 0.1);
s.sfx("tick", 0.9);
s.sfx("ding", 1.6);
const k = s.pop(0, 0.45);
const slide = (1 - s.ease.out(s.clamp(s.t / 0.4, 0, 1))) * 80;
s.group({ x: 360, y: 450 + slide, scale: k }, () => {
  s.rect(-262, -232, 524, 470, { fill: "rgba(0,0,0,0.08)", r: 26 });
  s.rect(-260, -240, 520, 470, { fill: "#ffffff", r: 24 });
  s.text("Progres minggu ini", -220, -195, { size: 26, color: "#111827", align: "left" });
  s.text(Math.round(s.ease.out(s.at(0.5, 1.0)) * 72) + "%", 220, -195, { size: 30, color: "#3b5bfd", align: "right" });
  for (let i = 0; i < 4; i++) s.line(-220, -120 + i * 60, 220, -120 + i * 60, { stroke: "#eef0f6", width: 2 });
  const pts = [[-220, 60], [-150, 30], [-80, 45], [-10, -20], [60, -10], [130, -80], [220, -120]];
  s.polyline(pts, { stroke: "#3b5bfd", width: 5, draw: s.at(0.4, 1.0) });
  pts.forEach(([x, y], i) => s.circle(x, y, 7, { fill: "#ffffff", stroke: "#3b5bfd", width: 3, alpha: s.at(0.4 + i * 0.14, 0.15) }));
  ["S", "S", "R", "K", "J", "S", "M"].forEach((d, i) => s.text(d, -220 + i * 73, 100, { size: 18, color: "#9ca3af" }));
  s.rect(-220, 150, 440, 50, { fill: "#eef3ff", r: 14, alpha: s.at(1.4, 0.3) });
  s.text("Rekor baru!", 0, 176, { size: 22, color: "#3b5bfd", alpha: s.at(1.5, 0.3) });
});`;
var Xi = `const N = "#1d2340", CR = "#fff6e6", TE = "#1fc2a7", OR = "#ff8a3d", YE = "#ffd23f";
const flat = { wobble: 0, hatch: false };
const card = (cx, cy, w, h, fill, k, r = 18) => s.group({ x: cx, y: cy, scale: k }, () => {
  s.rect(-w / 2 + 7, -h / 2 + 8, w, h, { r, fill: N, stroke: "none", ...flat });
  s.rect(-w / 2, -h / 2, w, h, { r, fill, stroke: N, width: 5, ...flat });
});
const book = (cx, cy, w, h, col, k, rot = 0) => s.group({ x: cx, y: cy, scale: k, rotate: rot }, () => {
  s.rect(-w / 2 + 6, -h / 2 + 7, w, h, { r: 8, fill: N, stroke: "none", ...flat });
  s.rect(-w / 2, -h / 2, w, h, { r: 8, fill: col, stroke: N, width: 5, ...flat });
  s.rect(-w / 2 + 14, -h / 2 + 10, w - 28, h * 0.22, { r: 4, fill: CR, stroke: N, width: 3, ...flat });
});
const head = (a, b, ink, hl) => {
  s.text3d(a, 360, 190, { size: 58, depth: 0, color: ink, draw: s.at(0, 0.3) });
  const w = s.ease.out(s.clamp((s.t - 0.3) / 0.35, 0, 1));
  if (w > 0) s.group({ x: 360, y: 282, rotate: -0.04 }, () => s.rect(-230 * w, -38, 460 * w, 76, { r: 10, fill: hl, stroke: N, width: 5, ...flat }));
  s.text3d(b, 360, 282, { size: 76, depth: 0, color: N, draw: s.at(0.35, 0.35) });
};`;
var Zi = () => `${Xi}
head("10 HALAMAN", "SEHARI", N, YE);
// books land one by one on a growing stack
const cols = [OR, CR, TE, YE];
cols.forEach((c, i) => {
  const t0 = 0.5 + i * 0.25, k = s.pop(t0, 0.35);
  if (k <= 0) return;
  s.sfx("pop", t0, 0.6);
  book(360 + (i % 2 ? 18 : -14), 780 - i * 76 - (1 - k) * 60, 300, 64, c, 1, (i % 2 ? 0.03 : -0.02));
});
s.text3d("+10 hlm", 590, 470, { size: 30, depth: 0, color: N, frame: "pill", frameColor: CR, rotate: 0.1, draw: s.at(1.7, 0.3) });
s.sfx("ding", 1.75, 0.6);`;
var $i = () => `${Xi}
head("SETAHUN =", "12 BUKU", CR, YE);
// a shelf fills with twelve spines while the counter climbs
const sk = s.pop(0.3, 0.35);
s.rect(70, 720, 580 * sk, 22, { r: 6, fill: CR, stroke: N, width: 5, ...flat });
const cols = [OR, YE, CR, TE];
let n = 0;
for (let i = 0; i < 12; i++) {
  const t0 = 0.6 + i * 0.11, k = s.pop(t0, 0.25);
  if (k <= 0) continue;
  n = i + 1;
  if (i % 3 === 0) s.sfx("tick", t0, 0.5);
  const h = 120 + ((i * 37) % 50), x = 92 + i * 46;
  s.rect(x, 720 - h * k, 38, h * k, { r: 5, fill: cols[i % 4], stroke: N, width: 4, ...flat });
  s.line(x + 8, 720 - h * k + 20, x + 30, 720 - h * k + 20, { stroke: N, width: 3, ...flat });
}
const c = s.pop(0.6, 0.3);
card(360, 450, 240, 120, CR, c, 24);
if (c > 0) s.text3d(n + " / 12", 360, 452, { size: 60, depth: 0, color: N, alpha: c });
if (n === 12) s.sfx("ding", 1.95, 0.7);`;
var ta = `const DG = "#2f4a3a", SG = "#6f8f72", SG2 = "#a9bfa5", WH = "#ffffff", TC = "#d9734e", CR = "#f5f2ea";
const flat = { wobble: 0, hatch: false };
const line = { stroke: DG, width: 3, ...flat };
const glow = (x, y, r, a) => { for (let i = 3; i > 0; i--) s.circle(x, y, r * (0.7 + i * 0.3), { fill: TC, stroke: "none", alpha: a * 0.1, ...flat }); };
// leaves drifting down and swaying, looping
const leaves = (n, x0, x1, y0, y1, a = 1) => {
  for (let i = 0; i < n; i++) {
    const p = (s.t * 0.18 + s.rand(i)) % 1, x = s.lerp(x0, x1, s.rand(i + 7)) + Math.sin(s.t * 1.3 + i) * 24;
    s.group({ x, y: s.lerp(y0, y1, p), rotate: Math.sin(s.t * 2 + i) * 0.8 }, () => s.ellipse(0, 0, 11, 5, { fill: i % 3 ? SG : TC, stroke: "none", alpha: a * Math.min(1, (1 - p) * 3), ...flat }));
  }
};`;
var ra = () => `${ta}
// a winding path into the distance, footprints appearing one after another along it
const px = (f) => 360 + Math.sin(f * 3.2) * 70 * (1 - f * 0.7);
const d = s.at(0, 0.8);
for (let i = 0; i < 24 * d; i++) {
  const f = i / 24, g = (i + 1.3) / 24;
  s.line(px(f), 930 - f * 380, px(g), 930 - g * 380, { stroke: SG2, width: 70 * (1 - f * 0.8), ...flat });
}
for (let i = 0; i < 10; i++) {
  const f = (i + 0.5) / 12, k = s.at(0.7 + i * 0.16, 0.2);
  if (k <= 0) continue;
  const x = 360 + Math.sin(f * 3.2) * 70 * (1 - f * 0.7) + (i % 2 ? 10 : -10), y = 930 - f * 380;
  s.ellipse(x, y, 7 * (1 - f * 0.5), 11 * (1 - f * 0.5), { fill: DG, stroke: "none", alpha: k * 0.7, ...flat });
  if (i % 2 === 0) s.sfx("tap", 0.7 + i * 0.16, 0.15);
}
const p = s.at(2.0, 0.5);
if (p > 0) s.text3d("10 MENIT", 360, 470 - p * 10, { size: 20, depth: 0, color: WH, frame: "pill", frameColor: DG, alpha: p });`;
var ia = () => `${ta}
// a round tree, leaves drifting down, and a soft circle that breathes in and out
const k = s.at(0, 0.8);
s.group({ x: 0, y: (1 - k) * 20, alpha: k }, () => {
  s.rect(546, 760, 14, 170, { r: 6, fill: DG, stroke: "none", ...flat });
  for (const [dx, dy, r] of [[0, 0, 70], [-50, 40, 52], [50, 36, 56], [0, -50, 50]]) s.circle(553 + dx, 700 + dy, r, { fill: SG, stroke: "none", ...flat });
});
leaves(7, 420, 680, 640, 930);
const b = 0.5 - 0.5 * Math.cos(Math.max(0, s.t - 0.6) * 1.6);
glow(230, 640, 70 + 40 * b, s.at(0.6, 0.6));
s.circle(230, 640, 60 + 36 * b, { fill: CR, stroke: TC, width: 3, alpha: s.at(0.6, 0.6), ...flat });
s.text(b > 0.5 ? "hembuskan" : "tarik napas", 230, 642, { size: 20, color: DG, alpha: s.at(0.8, 0.5) });
s.sfx("rise", 0.6, 0.25);`;
var oa = `const ICE = "#e6f4f1", ACC = "#ffb000", DIM = "#4d6461";
const flat = { wobble: 0, hatch: false };
// a word that slides up and fades in, left-aligned at (x, y)
const rise = (str, x, y, size, t0, col = ICE) => {
  const k = s.ease.out(s.clamp((s.t - t0) / 0.35, 0, 1));
  if (k <= 0) return;
  s.text3d(str, x, y + (1 - k) * size * 0.9, { size, depth: 0, color: col, align: "left", alpha: Math.min(1, k * 1.6) });
};
// one digit rolling like an odometer to its final value
const roll = (x, y, size, to, t0, len) => {
  const f = s.ease.out(s.clamp((s.t - t0) / len, 0, 1)), v = f * (10 + to);
  for (const d of [Math.floor(v), Math.floor(v) + 1]) {
    const off = (d - v) * size * 1.05;
    if (Math.abs(off) < size) s.text3d(String(d % 10), x, y + off, { size, depth: 0, color: ICE, alpha: 1 - Math.abs(off) / size });
  }
};`;
var sa = () => `${oa}
rise("SEMALAM", 70, 330, 96, 0.1);
rise("TIDUR", 70, 440, 96, 0.4);
rise("JAM BERAPA?", 70, 560, 110, 0.7, ACC);
const u = s.at(1.3, 0.4);
if (u > 0) s.rect(74, 640, 420 * u, 10, { fill: ACC, stroke: "none", ...flat });
s.sfx("swish", 0.1, 0.4);
s.sfx("swish", 0.4, 0.4);
s.sfx("impact", 0.7, 0.6);`;
var ca = () => `${oa}
// the clock rolls round to 02:00, then the "again" stamp lands
roll(190, 470, 170, 0, 0.2, 1.0);
roll(300, 470, 170, 2, 0.3, 1.1);
s.text3d(":", 380, 455, { size: 150, depth: 0, color: ACC, alpha: Math.floor(s.t * 2) % 2 ? 1 : 0.35 });
roll(460, 470, 170, 0, 0.4, 1.2);
roll(570, 470, 170, 0, 0.5, 1.3);
const k = s.pop(1.9, 0.3);
if (k > 0) s.group({ x: 360, y: 660, rotate: -0.06, scale: 1.4 - 0.4 * k }, () => {
  s.rect(-120, -40, 240, 80, { r: 4, fill: "none", stroke: ACC, width: 6, alpha: k, ...flat });
  s.text3d("LAGI.", 0, 2, { size: 56, depth: 0, color: ACC, alpha: k });
});
for (let i = 0; i < 6; i++) s.sfx("tick", 0.2 + i * 0.2, 0.4);
s.sfx("stamp", 1.9, 0.8);`;
var da = `const NV = "#1f1a3a", PK = "#ff4f9a", YE = "#ffd23a", WH = "#ffffff", MI = "#5fe0b5", VI = "#7b5cff";
const flat = { wobble: 0, hatch: false };
// telop: chunky rounded letters with a double outline and a hard shadow, popping in one by one
const telop = (str, x, y, size, fill, t0, step = 0.06) => {
  ctx.save();
  ctx.font = "400 " + size + 'px "Lilita One", "Arial Rounded MT Bold", sans-serif';
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  // a little air between the letters so the thick outlines don't run together
  const gap = size * 0.06;
  const w = ctx.measureText(str).width + gap * (str.length - 1);
  let cx = x - w / 2;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i], cw = ctx.measureText(ch).width, k = s.pop(t0 + i * step, 0.35);
    if (k > 0 && ch !== " ") {
      ctx.save();
      ctx.translate(cx + cw / 2, y);
      ctx.rotate((1 - Math.min(1, k)) * -0.5);
      ctx.scale(k, k);
      ctx.strokeStyle = NV; ctx.fillStyle = NV; ctx.lineWidth = size * 0.19;
      ctx.strokeText(ch, -cw / 2 + 6, 8); ctx.fillText(ch, -cw / 2 + 6, 8);
      ctx.strokeText(ch, -cw / 2, 0);
      ctx.strokeStyle = WH; ctx.lineWidth = size * 0.1;
      ctx.strokeText(ch, -cw / 2, 0);
      ctx.fillStyle = fill;
      ctx.fillText(ch, -cw / 2, 0);
      ctx.restore();
    }
    cx += cw + gap;
  }
  ctx.restore();
};
const ring = (x, y, t0, col) => {
  const k = s.clamp((s.t - t0) / 0.9, 0, 1);
  if (k > 0 && k < 1) s.circle(x, y, 60 + k * 260, { stroke: col, width: 8 * (1 - k) + 2, alpha: 1 - k, ...flat });
};
const star = (x, y, r, col, rot) => s.shape(Array.from({ length: 10 }, (_, i) => { const a = rot + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; }), { fill: col, stroke: NV, width: 3, ...flat });
const confetti = (t0, n = 18) => {
  if (s.t < t0) return;
  for (let i = 0; i < n; i++) {
    const p = s.t - t0, x = 360 + (s.rand(i) - 0.5) * 640, y = 300 + (s.rand(i + 5) - 0.6) * 300 + p * (120 + s.rand(i + 9) * 160);
    star(x, y, 9 + s.rand(i + 3) * 8, [YE, PK, MI, VI, WH][i % 5], p * 3 + i);
  }
};
const card = (x, y, sz, col, k, icon) => s.group({ x, y, scale: k, rotate: (1 - Math.min(1, k)) * 0.4 }, () => {
  s.rect(-sz / 2 + 7, -sz / 2 + 8, sz, sz, { r: 24, fill: NV, stroke: "none", ...flat });
  s.rect(-sz / 2, -sz / 2, sz, sz, { r: 24, fill: col, stroke: NV, width: 6, ...flat });
  icon();
});`;
var fa = () => `${da}
ring(360, 470, 0.15, YE);
ring(360, 470, 0.45, WH);
telop("OLAHRAGA", 360, 420, 104, YE, 0.1);
telop("10 MENIT!", 360, 560, 112, WH, 0.65);
for (let i = 0; i < 8; i++) s.sfx("pop", 0.1 + i * 0.06, 0.5);
s.sfx("tada", 0.7, 0.6);
confetti(1.1);`;
var pa = () => `${da}
telop("NGGAK PERLU", 360, 300, 84, WH, 0.1, 0.05);
telop("ALAT!", 360, 410, 120, YE, 0.6);
const items = [
  [190, 640, MI, () => { s.rect(-50, -8, 100, 16, { r: 8, fill: NV, stroke: "none", ...flat }); s.rect(-62, -30, 22, 60, { r: 6, fill: WH, stroke: NV, width: 5, ...flat }); s.rect(40, -30, 22, 60, { r: 6, fill: WH, stroke: NV, width: 5, ...flat }); s.line(-75, 60, 75, -60, { stroke: PK, width: 10, ...flat }); }],
  [360, 640, PK, () => { s.circle(0, 6, 46, { fill: WH, stroke: NV, width: 6, ...flat }); s.rect(-10, -58, 20, 16, { r: 4, fill: NV, stroke: "none", ...flat }); s.line(0, 6, 0, -24, { stroke: NV, width: 6, ...flat }); s.line(0, 6, 22, 16, { stroke: PK, width: 6, ...flat }); }],
  [530, 640, VI, () => { s.rect(-58, -18, 116, 36, { r: 18, fill: YE, stroke: NV, width: 5, ...flat }); s.line(-30, -18, -30, 18, { stroke: NV, width: 4, ...flat }); s.line(10, -18, 10, 18, { stroke: NV, width: 4, ...flat }); }],
];
items.forEach(([x, y, col, icon], i) => { const t0 = 1.0 + i * 0.25; s.sfx("bubble", t0, 0.7); card(x, y + s.wave(1.2, 6, i), 150, col, s.pop(t0, 0.4), icon); });`;
var ga = `const GN = "#39ff88", OR = "#ff8a1f", VI = "#b38cff", WH = "#ffffff", RD = "#ff4d6d";
const flat = { wobble: 0, hatch: false };
const glow = (col, blur, fn) => { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = blur; fn(); ctx.restore(); };
// hollow neon lettering: a glowing outline with a thin white core
const neon = (str, x, y, size, col, t0) => {
  const k = s.at(t0, 0.25), flick = s.t - t0 < 0.4 && Math.floor(s.t * 30) % 3 === 0 ? 0.3 : 1;
  if (k <= 0) return;
  ctx.save();
  ctx.font = "400 " + size + 'px "Archivo Black", "Arial Black", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.globalAlpha = k * flick;
  ctx.lineJoin = "round";
  ctx.shadowColor = col; ctx.shadowBlur = 22;
  ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.strokeText(str, x, y);
  ctx.shadowBlur = 0; ctx.strokeStyle = WH; ctx.lineWidth = 1.5; ctx.strokeText(str, x, y);
  ctx.restore();
};
// a neon-outlined platform block
const block = (x, y, w, h, col) => glow(col, 16, () => s.rect(x, y, w, h, { r: 6, stroke: col, width: 4, fill: "rgba(255,255,255,0.03)", ...flat }));
// the hero: a plain glowing square (no face) with a lighter inner rim
const hero = (x, y, sq = 0) => glow(GN, 20, () => {
  s.rect(x - 26 - sq * 6, y - 52 + sq * 12, 52 + sq * 12, 52 - sq * 12, { r: 8, fill: GN, stroke: "none", ...flat });
  s.rect(x - 18 - sq * 6, y - 44 + sq * 12, 36 + sq * 12, 36 - sq * 12, { r: 5, fill: "none", stroke: "#c8ffdf", width: 2, ...flat });
});`;
var va = () => `${ga}
block(40, 700, 640, 40, VI);
// spikes in the way, a coin above them
glow(RD, 14, () => s.shape([[330, 700], [360, 640], [390, 700]], { fill: "none", stroke: RD, width: 4, ...flat }));
const got = s.t > 1.15;
if (!got) glow(OR, 16, () => s.circle(360, 470 + s.wave(2, 6), 22, { fill: OR, stroke: "none", ...flat }));
// the hero runs in and leaps the spikes in an arc
const f = s.clamp((s.t - 0.4) / 1.4, 0, 1), x = 100 + 520 * f;
const air = s.clamp((x - 230) / 260, 0, 1), y = 700 - Math.sin(air * Math.PI) * 260;
hero(x, y);
for (let i = 1; i < 5; i++) { const g = Math.max(0, f - i * 0.03), gx = 100 + 520 * g, ga = s.clamp((gx - 230) / 260, 0, 1); s.rect(gx - 8, 700 - Math.sin(ga * Math.PI) * 260 - 34, 16, 16, { r: 4, fill: GN, stroke: "none", alpha: 0.5 - i * 0.1, ...flat }); }
if (got) { const k = s.pop(1.15, 0.3); s.text3d("+1", 400, 430 - (s.t - 1.15) * 40, { size: 48, depth: 0, color: OR, alpha: k * Math.max(0, 1 - (s.t - 1.6)) }); }
s.sfx("swish", 0.75, 0.4);
s.sfx("coin", 1.15, 0.6);`;
var ba = () => `${ga}
neon("STAGE", 360, 260, 90, GN, 0.1);
neon("CLEAR!", 360, 370, 110, GN, 0.35);
// three stars stamp in, then little squares burst out
for (let i = 0; i < 3; i++) {
  const t0 = 0.9 + i * 0.25, k = s.pop(t0, 0.3);
  if (k <= 0) continue;
  glow(OR, 20, () => s.group({ x: 220 + i * 140, y: 560 - (i === 1 ? 30 : 0), scale: k }, () => s.shape(s.shapes.star(5, 56, 24), { fill: OR, stroke: "none", ...flat })));
  s.sfx("ding", t0, 0.5, 1 + i * 0.12);
}
for (let i = 0; i < 18; i++) {
  const t = s.t - 1.6;
  if (t < 0) break;
  const a = s.rand(i) * Math.PI * 2, d = 80 + t * 380 * (0.5 + s.rand(i + 3));
  s.rect(360 + Math.cos(a) * d, 560 + Math.sin(a) * d + t * t * 200, 12, 12, { fill: [GN, OR, VI][i % 3], stroke: "none", alpha: Math.max(0, 1 - t), ...flat });
}
s.text("HARI 30 / 30", 360, 720, { size: 22, color: WH, alpha: s.at(1.3, 0.3) });`;
var xa = `const CB = "#2b59ff", INK = s.theme === "night" ? "#eef0f7" : "#16171c", MU = "#9097a8", SOFT = "rgba(43,89,255,0.14)";
const flat = { wobble: 0, hatch: false };
// a small mono caption with a short rule before it
const lab = (str, x, y, t0, col = MU) => {
  const k = s.at(t0, 0.3);
  if (k <= 0) return;
  s.line(x, y, x + 34 * k, y, { stroke: col, width: 3, ...flat });
  s.text(str, x + 48, y + 1, { size: 24, color: col, align: "left", alpha: k });
};`;
var Ca = () => `${xa}
// a second ring slides in and the overlap fills blue
const x2 = s.lerp(700, 450, s.ease.out(s.clamp((s.t - 0.3) / 0.8, 0, 1)));
s.circle(270, 470, 150, { stroke: INK, width: 3, fill: "none", ...flat });
s.circle(x2, 470, 150, { stroke: INK, width: 3, fill: "none", ...flat });
const o = s.at(1.1, 0.5);
if (o > 0) {
  const pts = [];
  const d = x2 - 270, h = Math.sqrt(Math.max(0, 150 * 150 - (d / 2) * (d / 2))), a = Math.atan2(h, d / 2);
  for (let i = 0; i <= 20; i++) { const t = -a + (2 * a * i) / 20; pts.push([270 + Math.cos(t) * 150, 470 + Math.sin(t) * 150]); }
  for (let i = 0; i <= 20; i++) { const t = Math.PI - a + (2 * a * i) / 20; pts.push([x2 + Math.cos(t) * 150, 470 + Math.sin(t) * 150]); }
  s.shape(pts, { fill: CB, stroke: "none", alpha: o, ...flat });
}
lab("02  BERDUA", 150, 690, 1.4, CB);
s.sfx("slide", 0.3, 0.4);
s.sfx("pop", 1.1, 0.4);`;
var wa = () => `${xa}
// nine dots on a grid, then the lines that join them draw in
const P = [];
for (let i = 0; i < 9; i++) P.push([210 + (i % 3) * 150, 330 + Math.floor(i / 3) * 150]);
const E = [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8], [0, 4], [4, 8], [2, 4], [4, 6]];
E.forEach(([a, b], i) => s.line(P[a][0], P[a][1], P[b][0], P[b][1], { stroke: i > 11 ? CB : INK, width: i > 11 ? 4 : 2, draw: s.at(0.6 + i * 0.07, 0.25), ...flat }));
P.forEach(([x, y], i) => { const k = s.pop(0.1 + i * 0.05, 0.3); if (k > 0) s.circle(x, y, (i === 4 ? 18 : 11) * k, { fill: i === 4 ? CB : INK, stroke: "none", ...flat }); });
lab("03  TIM", 210, 690, 1.8);
s.sfx("pop", 0.1, 0.3);
s.sfx("swish", 0.6, 0.3);`;
var Ea = `const D0 = "#0f380f", D1 = "#306230", D2 = "#8bac0f", D3 = "#cadc9f";
const flat = { wobble: 0, hatch: false };
const PAL = { a: D0, b: D1, c: D2, d: D3 };
// pixel art from a map of rows (one character = one shade, "." = empty); "pix" pops pixels in at random
const pixels = (rows, x, y, px, pix = 1) => {
  const w = rows[0].length * px, h = rows.length * px;
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === "." || s.rand(j * 31 + i) > pix) return;
    s.rect(x - w / 2 + i * px, y - h / 2 + j * px, px, px, { fill: PAL[ch], stroke: "none", ...flat });
  }));
};
const CLOCK = [".a......a.", "aaa.aa.aaa", ".aaddddaa.", ".adddadda.", "addddaddda", "addddaaada", "adddddddda", ".adddddda.", "..aaaaaa..", ".a......a."];
const SUN = ["....a....", ".a..a..a.", "..aaaaa..", ".acccccca", "aacccccaa", ".acccccca", "..aaaaa..", ".a..a..a.", "....a...."];
const STAR = ["...a...", "..aca..", "aaacaaa", ".accca.", "..aca..", ".aa.aa.", "a.....a"];
// pixel lettering in the darkest shade
const say = (str, x, y, size, t0 = 0, col = D0, align = "left") => {
  const k = s.at(t0, Math.max(0.2, str.length * 0.035));
  if (k <= 0) return;
  const shown = str.slice(0, Math.max(1, Math.round(str.length * k)));
  ctx.save();
  ctx.font = "400 " + size + 'px "Press Start 2P", monospace';
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = col;
  ctx.fillText(shown, x, y);
  ctx.restore();
};
// an RPG dialogue box with a double border
const box = (x, y, w, h, k = 1) => {
  if (k <= 0) return;
  s.rect(x, y + h * (1 - k) / 2, w, h * k, { fill: D3, stroke: D0, width: 6, ...flat });
  s.rect(x + 10, y + 10 + h * (1 - k) / 2, w - 20, h * k - 20, { fill: "none", stroke: D1, width: 3, ...flat });
};`;
var Da = () => `${Ea}
// the alarm clock rings, then a dialogue box types the new quest
const ring = s.t > 0.3 && s.t < 1.6 ? Math.sin(s.t * 60) * 6 : 0;
s.group({ x: ring }, () => pixels(CLOCK, 360, 380, 22, s.clamp(s.t / 0.4, 0, 1)));
if (ring) for (let i = 0; i < 3; i++) { s.rect(220 - i * 16, 300 + i * 40, 10, 24, { fill: D0, stroke: "none", ...flat }); s.rect(490 + i * 16, 300 + i * 40, 10, 24, { fill: D0, stroke: "none", ...flat }); }
box(60, 600, 600, 200, s.at(0.8, 0.2));
say("QUEST BARU!", 100, 660, 30, 1.0, D1);
say("BANGUN JAM 5", 100, 730, 30, 1.4);
s.sfx("beep", 0.3, 0.6);
s.sfx("beep", 0.6, 0.6);
s.sfx("blip", 1.0, 0.5);`;
var ka = () => `${Ea}
// the pixel sun climbs, the EXP bar fills block by block
const r = s.ease.out(s.clamp(s.t / 1.2, 0, 1));
pixels(SUN, 360, 560 - 220 * r, 26);
s.rect(0, 640, 720, 10, { fill: D0, stroke: "none", ...flat });
say("EXP", 100, 740, 26, 0.2);
s.rect(200, 718, 420, 44, { fill: D3, stroke: D0, width: 5, ...flat });
const n = Math.round(10 * s.clamp((s.t - 0.9) / 1.0, 0, 1));
for (let i = 0; i < n; i++) s.rect(210 + i * 40.5, 728, 34, 24, { fill: D1, stroke: "none", ...flat });
if (n === 10) say("+50", 520, 680, 30, 2.0, D0);
for (let i = 0; i < 10; i += 2) s.sfx("tick", 0.9 + i * 0.1, 0.4);
s.sfx("coin", 2.0, 0.5);`;
var ja = `const BK = "#111111", RD = "#e63323", CR = "#f2efe8", YE = "#ffd400";
const flat = { wobble: 0, hatch: false };
// a block that slides in from one side (dir 1 = from the left, -1 = from the right)
const panel = (x, y, w, h, col, t0, dir = 1, len = 0.4) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  s.rect(dir > 0 ? x : x + w * (1 - k), y, w * k, h, { fill: col, stroke: "none", ...flat });
};
// a word that drops into place and stays perfectly still
const drop = (str, x, y, size, col, t0, align = "left") => {
  const k = s.ease.out(s.clamp((s.t - t0) / 0.3, 0, 1));
  if (k > 0) s.text3d(str, x, y - (1 - k) * 80, { size, depth: 0, color: col, align, alpha: Math.min(1, k * 2) });
};`;
var Ma = () => `${ja}
// the screen splits into a red half; a giant 3 drops onto it
panel(0, 0, 360, 1280, RD, 0.1, 1, 0.45);
drop("3", 180, 520, 420, CR, 0.5, "center");
drop("HAL", 400, 440, 110, BK, 0.8);
drop("SAJA.", 400, 560, 110, BK, 1.0);
s.sfx("whip", 0.1, 0.6);
s.sfx("impact", 0.5, 0.8);
s.sfx("snap", 0.8, 0.5);
s.sfx("snap", 1.0, 0.5);`;
var Na = () => `${ja}
// three black bars slide in one by one, each with its big number
for (let i = 0; i < 3; i++) {
  const t0 = 0.2 + i * 0.4, y = 260 + i * 190;
  panel(0, y, 620 - i * 80, 150, i === 0 ? RD : BK, t0, 1, 0.35);
  drop(String(i + 1), 50, y + 78, 120, i === 0 ? CR : YE, t0 + 0.15);
  drop(["KERJA", "BELAJAR", "GERAK"][i], 170, y + 80, 64, CR, t0 + 0.25);
  s.sfx("swipe", t0, 0.5);
}`;
var Ia = `const CO = "#ef6f5e", MS = "#f2b632", NV = "#2a3a63", WH = "#fbf8f0", SN = "#e9eef5";
const flat = { wobble: 0, hatch: false };
// a cut-paper shape on its soft shadow
const paper = (pts, fill, a = 1) => {
  s.shape(pts.map(([x, y]) => [x + 5, y + 6]), { fill: "#000000", stroke: "none", alpha: 0.12 * a, ...flat });
  s.shape(pts, { fill, stroke: "none", alpha: a, ...flat });
};
// the origami mountain: two folded faces, light and shade, with a snow cap; rises by k
const mountain = (k) => {
  const y = 950 + (1 - k) * 500;
  paper([[90, y], [360, y - 560], [630, y]], "#6f7fa6");
  s.shape([[360, y - 560], [630, y], [420, y]], { fill: "#56648a", stroke: "none", ...flat });
  s.shape([[360, y - 560], [300, y - 430], [338, y - 450], [360, y - 420], [392, y - 455], [420, y - 430]], { fill: SN, stroke: "none", ...flat });
};
// a little flag on a pole, waving
const flag = (x, y, k) => {
  if (k <= 0) return;
  s.rect(x - 3, y - 110 * k, 6, 110 * k, { fill: NV, stroke: "none", ...flat });
  const w = s.wave(3, 8);
  paper([[x + 3, y - 110 * k], [x + 70 * k, y - 92 * k + w], [x + 3, y - 70 * k]], CO);
};
// an origami crane: a body and two folded wings that flap
const crane = (x, y, sc, ph) => s.group({ x, y, scale: sc }, () => {
  const f = Math.sin(s.t * 6 + ph) * 18;
  paper([[-40, 0], [0, -10], [40, 0], [0, 8]], WH);
  s.shape([[0, -8], [-14, -40 - f], [12, -6]], { fill: "#e3ddd0", stroke: "none", ...flat });
  s.shape([[0, -8], [22, -38 - f], [14, -4]], { fill: WH, stroke: "none", ...flat });
  s.shape([[38, 0], [54, -18], [44, 2]], { fill: WH, stroke: "none", ...flat });
});`;
var La = () => `${Ia}
// the folded mountain rises from the meadow, then the flag pops on its top
mountain(s.ease.out(s.clamp(s.t / 1.0, 0, 1)));
flag(360, 395, s.pop(1.1, 0.4));
s.sfx("paper", 0.1, 0.5);
s.sfx("pop", 1.1, 0.5);`;
var Ra = () => `${Ia}
mountain(1);
flag(360, 395, 1);
// a dotted trail zigzags up the slope from a tiny marker at the foot
const pts = [[200, 930], [430, 840], [260, 740], [450, 640], [330, 540], [380, 460]];
const d = s.at(0.3, 1.6);
for (let i = 0; i < 40 * d; i++) {
  const f = i / 40, seg = Math.min(4, Math.floor(f * 5)), t = f * 5 - seg;
  const [x0, y0] = pts[seg], [x1, y1] = pts[seg + 1];
  s.circle(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 5, { fill: MS, stroke: "none", ...flat });
}
paper([[186, 930], [200, 900], [214, 930]], CO);
s.sfx("swish", 0.3, 0.4);`;
var Va = `const INK = "#3b2f2a", PA = "#fbf6ea", WD = "#b77a4c", YE = "#f3c94f", TC = "#d9764a", BL = "#4a7ab7";
const ink = (w = 3) => ({ stroke: INK, width: w, wobble: 1.2, hatch: false });
// the four rooms of the house behind: 0 top left, 1 top right, 2 bottom left, 3 bottom right
const ROOM = [[60, 300, 360, 560], [360, 300, 660, 560], [60, 560, 360, 840], [360, 560, 660, 840]];
// every room but the lit one sinks into shade
const spot = (on, k = 1) => ROOM.forEach(([x0, y0, x1, y1], i) => { if (i !== on) s.rect(x0, y0, x1 - x0, y1 - y0, { fill: "#1b1626", stroke: "none", alpha: 0.42 * k, wobble: 0, hatch: false }); });
const ME = { size: 190, shirt: BL, pants: "#3b3f55", hair: "curly", hairColor: INK };
const note = (str, x, y, t0, col = TC) => s.text(str, x, y, { size: 30, color: col, draw: s.at(t0, 0.4), rotate: -0.08 });`;
var Ha = () => `${Va}
spot(0, s.at(0, 0.4));
// the bed, the alarm clock rattling on its stool, the sleeper sitting up
s.rect(80, 480, 200, 50, { r: 8, fill: PA, ...ink() });
s.rect(80, 470, 60, 30, { r: 10, fill: "#ffffff", ...ink(2.5) });
s.rect(130, 488, 150, 40, { r: 8, fill: "#e98b8b", ...ink(2.5) });
const shake = s.t < 1.4 ? Math.sin(s.t * 70) * 3 : 0;
s.rect(300, 500, 40, 52, { fill: WD, ...ink(2.5) });
s.group({ x: 320 + shake, y: 482 }, () => { s.circle(0, 0, 16, { fill: YE, ...ink(2.5) }); s.line(0, 0, 0, -9, ink(2)); s.line(0, 0, 7, 0, ink(2)); });
if (s.t < 1.4) for (const d of [-1, 1]) s.line(320 + d * 24, 470, 320 + d * 34, 460, ink(2));
note("kring!", 300, 430, 0.2);
s.person(170, 532, { ...ME, pose: [["sit", 0], ["cheer", 1.3]] });
s.sfx("tock", 0.2, 0.5);
s.sfx("tock", 0.5, 0.5);`;
var Ga = () => `${Va}
// all the rooms light again; the door opens and they stride out into the day
const f = s.ease.inOut(s.clamp((s.t - 0.5) / 1.5, 0, 1));
const open = s.at(0.2, 0.4);
s.shape([[654, 690], [654 + 50 * open, 700], [654 + 50 * open, 832], [654, 832]], { fill: WD, ...ink(2.5) });
s.person(500 + 200 * f, 832, { ...ME, pose: f > 0 && f < 1 ? "walk" : f >= 1 ? "wave" : "stand" });
for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + s.t * 0.5; s.line(640 + Math.cos(a) * 52, 150 + Math.sin(a) * 52, 640 + Math.cos(a) * 68, 150 + Math.sin(a) * 68, { stroke: "#f3a33a", width: 4, wobble: 0.6, hatch: false }); }
s.circle(640, 150, 38, { fill: YE, ...ink(2.5) });
note("berangkat!", 520, 640, 1.6);
s.sfx("swish", 0.2, 0.4);
s.sfx("step", 0.8, 0.3);
s.sfx("step", 1.2, 0.3);`;
var Ka = `const CH = "#18181b", SC = "#26262b", CO = "#ff6a4d", PE = "#ffb38a", CR = "#f5efe6", MU = "#8c8780";
const flat = { wobble: 0, hatch: false };
// the phone at centre: a rounded body, a screen, and whatever is on it (drawn in screen space)
const phone = (x, y, k, screen) => {
  if (k <= 0) return;
  s.group({ x, y: y + (1 - k) * 260, alpha: Math.min(1, k * 1.5) }, () => {
    s.rect(-150, -290, 300, 580, { r: 46, fill: "#000000", stroke: "rgba(255,255,255,0.12)", width: 3, ...flat });
    s.rect(-134, -274, 268, 548, { r: 34, fill: CH, stroke: "none", ...flat });
    s.rect(-34, -262, 68, 14, { r: 7, fill: "#000000", stroke: "none", ...flat });
    screen();
  });
};
// a feature tile: a rounded square with an icon drawn inside, popping in
const tile = (x, y, col, t0, icon) => {
  const k = s.pop(t0, 0.35);
  if (k <= 0) return;
  s.group({ x, y: y + s.wave(1.2, 5, x), scale: k }, () => {
    s.rect(-56, -56, 112, 112, { r: 28, fill: col, stroke: "none", ...flat });
    icon();
  });
};
const big = (str, x, y, size, col, t0, align = "left") => {
  const k = s.ease.out(s.clamp((s.t - t0) / 0.35, 0, 1));
  if (k > 0) s.text3d(str, x, y + (1 - k) * 24, { size, depth: 0, color: col, align, alpha: k });
};`;
var qa = () => `${Ka}
// the phone rises; on it a flashcard flips from Hello to Halo
phone(360, 560, s.ease.out(s.clamp(s.t / 0.6, 0, 1)), () => {
  const f = s.clamp((s.t - 1.0) / 0.4, 0, 1), w = Math.abs(Math.cos(f * Math.PI));
  s.rect(-100 * w, -120, 200 * w, 220, { r: 22, fill: f < 0.5 ? CR : CO, stroke: "none", ...flat });
  if (w > 0.2) s.text3d(f < 0.5 ? "Hello" : "Halo", 0, -10, { size: 44, depth: 0, color: f < 0.5 ? CH : CR, alpha: w });
  s.text("5 MENIT / HARI", 0, 170, { size: 18, color: PE, alpha: s.at(1.4, 0.3) });
});
s.sfx("whoosh", 0, 0.4);
s.sfx("pageflip", 1.0, 0.5);`;
var Xa = () => `${Ka}
big("UNDUH", 60, 250, 110, CR, 0.1);
big("GRATIS.", 60, 360, 110, CO, 0.3);
// a big button gets tapped: it dips, a ripple rings out, a tick appears
const press = s.t > 1.2 && s.t < 1.4 ? 0.94 : 1;
s.group({ x: 360, y: 620, scale: press }, () => {
  s.rect(-220, -60, 440, 120, { r: 60, fill: CO, stroke: "none", alpha: s.at(0.6, 0.3), ...flat });
  s.text3d(s.t > 1.4 ? "TERPASANG ✓" : "PASANG", 0, 4, { size: 44, depth: 0, color: CR, alpha: s.at(0.7, 0.3) });
});
const r = s.t - 1.2;
if (r > 0 && r < 0.8) s.rect(360 - 220 - r * 120, 620 - 60 - r * 60, 440 + r * 240, 120 + r * 120, { r: 60 + r * 60, fill: "none", stroke: PE, width: 4, alpha: 1 - r / 0.8, ...flat });
s.sfx("tap", 1.2, 0.6);
s.sfx("correct", 1.4, 0.6);`;
var Za = `const CB = "#1f3cff", OR = "#ff7a00", WH = "#ffffff", INK = "#0d0d0d", MT = "#b8ff3c";
const flat = { wobble: 0, hatch: false };
// a rotated slab of colour with a bold word on it, slamming down from a bigger size
const slab = (str, x, y, w, rot, fill, col, t0, size = 76) => {
  const k = s.ease.out(s.clamp((s.t - t0) / 0.22, 0, 1));
  if (k <= 0) return;
  s.group({ x, y, rotate: rot, scale: 1.5 - 0.5 * k, alpha: Math.min(1, k * 2) }, () => {
    s.rect(-w / 2, -size * 0.75, w, size * 1.5, { fill, stroke: "none", ...flat });
    s.text3d(str, 0, 4, { size, depth: 0, color: col });
  });
};
// a jagged price badge (a star with many short points), turning slowly
const badge = (x, y, r, fill, k) => s.group({ x, y, scale: k, rotate: s.t * 0.4 }, () => s.shape(s.shapes.star(18, r, r * 0.84), { fill, stroke: "none", ...flat }));
// a zigzag arrow drawn towards (x1, y1)
const zig = (x0, y0, x1, y1, t0, col = INK) => {
  const pts = [];
  for (let i = 0; i <= 6; i++) { const f = i / 6, side = i % 2 ? 1 : -1; pts.push([x0 + (x1 - x0) * f - side * 18 * (1 - f), y0 + (y1 - y0) * f + side * 18 * (1 - f)]); }
  const d = s.at(t0, 0.3);
  s.polyline(pts, { stroke: col, width: 9, draw: d, ...flat });
  if (d >= 1) { const a = Math.atan2(y1 - pts[5][1], x1 - pts[5][0]); s.shape([[x1 + Math.cos(a) * 20, y1 + Math.sin(a) * 20], [x1 + Math.cos(a + 2.4) * 30, y1 + Math.sin(a + 2.4) * 30], [x1 + Math.cos(a - 2.4) * 30, y1 + Math.sin(a - 2.4) * 30]], { fill: col, stroke: "none", ...flat }); }
};`;
var Qa = () => `${Za}
slab("KELAS DESAIN", 340, 380, 600, -0.06, INK, WH, 0.1, 74);
slab("BUKA LAGI!", 380, 520, 520, 0.05, OR, INK, 0.45, 86);
zig(120, 760, 260, 620, 0.9, WH);
s.sfx("impact", 0.1, 0.8);
s.sfx("impact", 0.45, 0.8);
s.sfx("whip", 0.9, 0.5);`;
var $a = () => `${Za}
// the price badge spins in; short lines burst out round it
const k = s.pop(0.2, 0.45);
for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, d = s.at(0.5, 0.3); if (d > 0) s.line(360 + Math.cos(a) * 250, 500 + Math.sin(a) * 250, 360 + Math.cos(a) * (250 + 60 * d), 500 + Math.sin(a) * (250 + 60 * d), { stroke: INK, width: 8, ...flat }); }
badge(360, 500, 220, MT, k);
if (k > 0) {
  s.text3d("50%", 360, 470, { size: 150, depth: 0, color: INK, alpha: k });
  s.text3d("DISKON", 360, 590, { size: 50, depth: 0, color: INK, alpha: k });
}
s.sfx("boom", 0.2, 0.8);`;
var no = `const CO = "#f07a5a", TE = "#2a9d8f", YE = "#f6c143", NV = "#26355d", CR = "#fffaf0", WH = "#ffffff", INK = "#2b2a28";
const flat = { stroke: "none", wobble: 0, hatch: false };
// every cut-out sits on a soft paper shadow
const cut = (fn) => { s.group({ x: 4, y: 6, alpha: 0.16 }, () => fn(INK)); fn(null); };
// a paper tag pinned to the sheet with a round thumbtack
const tag = (str, x, y, col, t0, rot = 0.03) => {
  const k = s.pop(t0, 0.35);
  if (k <= 0) return;
  s.group({ x, y, rotate: rot, scale: k }, () => {
    const w = str.length * 20 + 50;
    cut((sh) => s.rect(-w / 2, -28, w, 58, { r: 5, fill: sh ?? col, ...flat }));
    s.text(str, 0, 4, { size: 30, color: col === CR ? INK : WH });
    s.circle(0, -28, 10, { fill: CO, ...flat });
    s.circle(-3, -31, 3.5, { fill: "rgba(255,255,255,0.6)", ...flat });
  });
};
// the paper Earth: a blue disc with green land cut-outs that slide round as it spins
const earth = (x, y, r, spin, k = 1) => s.group({ x, y, scale: k }, () => {
  cut((sh) => s.circle(0, 0, r, { fill: sh ?? "#4f8fd9", ...flat }));
  for (const [a, w, h, dy] of [[0, 0.5, 0.34, -0.35], [2.1, 0.4, 0.5, 0.2], [4.2, 0.55, 0.3, 0.45]]) {
    const p = ((a + spin) % (Math.PI * 2)) - Math.PI;
    if (Math.abs(p) > 1.35) continue;
    s.ellipse(Math.sin(p) * r * 0.75, dy * r, w * r * Math.cos(p), h * r, { fill: "#5cb85c", ...flat });
  }
});
const sun = (x, y, r, k = 1) => s.group({ x, y, scale: k, rotate: s.t * 0.3 }, () => {
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    s.shape([[Math.cos(a - 0.15) * r * 1.05, Math.sin(a - 0.15) * r * 1.05], [Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45], [Math.cos(a + 0.15) * r * 1.05, Math.sin(a + 0.15) * r * 1.05]], { fill: "#f4a63a", ...flat });
  }
  cut((sh) => s.circle(0, 0, r, { fill: sh ?? YE, ...flat }));
});`;
var ro = () => `${no}
sun(170, 260, 70, s.pop(0.2, 0.4));
earth(440, 520, 150, s.t * 0.4, s.pop(0.5, 0.45));
tag("SIANG?", 230, 720, YE, 1.0, -0.05);
tag("MALAM?", 520, 760, NV, 1.3, 0.04);
s.sfx("pop", 0.2, 0.4);
s.sfx("pop", 0.5, 0.5);
s.sfx("pop", 1.0, 0.3);
s.sfx("pop", 1.3, 0.3);`;
var oo = () => `${no}
// a paper clock whose hand runs a full lap while the count climbs to 24
const k = s.pop(0.2, 0.45);
s.group({ x: 360, y: 460, scale: k }, () => {
  cut((sh) => s.circle(0, 0, 190, { fill: sh ?? CR, ...flat }));
  s.circle(0, 0, 170, { fill: WH, ...flat });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    s.circle(Math.sin(a) * 150, -Math.cos(a) * 150, i % 6 ? 4 : 8, { fill: i % 6 ? "#c9c2b0" : NV, ...flat });
  }
  const f = s.ease.inOut(s.clamp((s.t - 0.6) / 1.6, 0, 1)), a = f * Math.PI * 2;
  s.line(0, 0, Math.sin(a) * 130, -Math.cos(a) * 130, { stroke: CO, width: 9, wobble: 0, hatch: false });
  s.circle(0, 0, 12, { fill: NV, ...flat });
  s.text3d(String(Math.round(24 * f)), 0, 70, { size: 54, depth: 0, color: NV });
});
tag("1 PUTARAN", 360, 740, TE, 2.2);
s.sfx("tick", 0.6, 0.3);
s.sfx("tick", 1.2, 0.3);
s.sfx("tick", 1.8, 0.3);
s.sfx("ding", 2.2, 0.5);`;
var so = `const GN = "#12a37f", PALE = "#d5f2e8", MU = "#9a917f";
const INK = s.theme === "night" ? "#eef2ea" : "#24201a";
const thin = (w = 4) => ({ stroke: INK, width: w, wobble: 0, hatch: false });
const acc = (w = 5) => ({ stroke: GN, width: w, wobble: 0, hatch: false });
const flat = { stroke: "none", wobble: 0, hatch: false };`;
var co = () => `${so}
// a path runs out at a gap, then carries on in green past it to a flag
s.polyline([[110, 470], [250, 470], [310, 410]], { ...thin(), draw: s.at(0.1, 0.6) });
const gap = s.pop(0.7, 0.3);
if (gap > 0) { s.line(318, 386, 346, 414, thin(4)); s.line(346, 386, 318, 414, thin(4)); }
const g = s.at(1.1, 0.9);
s.curve([[310, 410], [380, 330], [470, 380], [560, 300]], { ...acc(), draw: g });
if (g > 0.95) {
  s.line(560, 300, 560, 200, thin(4));
  s.shape([[560, 200], [620, 218], [560, 236]], { fill: GN, ...flat });
}
s.sfx("swish", 0.1, 0.3);
s.sfx("swish", 1.1, 0.3);
s.sfx("ding", 2.0, 0.4);`;
var uo = () => `${so}
// a staircase drawn in, a green dot hopping up one step at a time
const st = [[140, 520], [240, 520], [240, 450], [340, 450], [340, 380], [440, 380], [440, 310], [540, 310], [540, 240], [620, 240]];
s.polyline(st, { ...thin(), draw: s.at(0.1, 0.8) });
const n = Math.min(4, Math.floor(s.clamp((s.t - 0.9) / 0.4, 0, 99)));
const f = s.clamp((s.t - 0.9) / 0.4, 0, 99) - n;
const x0 = 190 + n * 100, y0 = 520 - n * 70;
const hop = n < 4 ? Math.sin(Math.min(1, f) * Math.PI) * 40 : 0;
const x = x0 + (n < 4 ? Math.min(1, f) * 100 : 0), y = y0 - (n < 4 ? Math.min(1, f) * 70 : 0) - 22 - hop;
if (s.t > 0.7) s.circle(x, y, 18, { fill: GN, ...flat });
for (let i = 0; i < 5; i++) if (s.t > 0.9 + i * 0.4) s.text(String(i + 1), 190 + i * 100, 548 - i * 70, { size: 16, color: MU });
for (let i = 0; i < 4; i++) s.sfx("tap", 0.9 + i * 0.4, 0.3);`;
var po = `const INK = s.theme === "night" ? "#f1ece0" : "#1b1b1f", PAP = s.theme === "night" ? "#17161a" : "#f4f0e6", TM = "#ff5a36";
const flat = { wobble: 0, hatch: false };
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 1-bit dithering: inside(x, y) picks the shape, tone(x, y) 0..1 how dark it is there
const dither = (x0, y0, x1, y1, px, inside, tone, col = INK) => {
  for (let y = y0, j = 0; y < y1; y += px, j++)
    for (let x = x0, i = 0; x < x1; x += px, i++)
      if (inside(x, y) && BY[(i % 4) + (j % 4) * 4] / 16 < tone(x, y)) s.rect(x, y, px - 1, px - 1, { fill: col, stroke: "none", ...flat });
};
// a dithered oval with a solid pixel rim, lit from the top left
const blob = (cx, cy, rx, ry, k = 1, col = INK) => {
  if (k <= 0) return;
  rx *= k; ry *= k;
  const inE = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  dither(cx - rx, cy - ry, cx + rx, cy + ry, 8, inE, (x, y) => 0.15 + 0.7 * s.clamp(((x - cx) / rx + (y - cy) / ry + 1.2) / 2.6, 0, 1), col);
  s.ellipse(cx, cy, rx, ry, { stroke: col, width: 6, fill: "none", ...flat });
};
// a classic window: striped title bar, a close box, a body
const win = (x, y, w, h, title, k = 1) => {
  if (k <= 0) return;
  s.group({ x, y: y + (1 - k) * 30, alpha: Math.min(1, k * 2) }, () => {
    s.rect(8, 8, w, h, { fill: INK, stroke: "none", ...flat });
    s.rect(0, 0, w, h, { fill: PAP, stroke: INK, width: 5, ...flat });
    for (let i = 0; i < 5; i++) s.line(10, 10 + i * 7, w - 10, 10 + i * 7, { stroke: INK, width: 2, ...flat });
    s.rect(w / 2 - title.length * 11 - 14, 4, title.length * 22 + 28, 36, { fill: PAP, stroke: "none", ...flat });
    s.text(title, w / 2, 23, { size: 22, color: INK });
    s.rect(20, 8, 26, 24, { fill: PAP, stroke: INK, width: 3, ...flat });
    s.line(0, 44, w, 44, { stroke: INK, width: 5, ...flat });
  });
};
// the pixel arrow cursor
const cursor = (x, y) => s.shape([[x, y], [x, y + 56], [x + 14, y + 44], [x + 24, y + 66], [x + 34, y + 61], [x + 24, y + 40], [x + 42, y + 40]], { fill: PAP, stroke: INK, width: 4, ...flat });
// a headline typed out letter by letter with a block cursor
const type = (str, x, y, size, t0, col = INK) => {
  const n = Math.min(str.length, Math.floor(Math.max(0, s.t - t0) / 0.06));
  if (s.t < t0) return;
  s.text3d(str.slice(0, n), x, y, { size, depth: 0, color: col, align: "left" });
  ctx.font = '700 ' + size + 'px "Silkscreen", monospace';
  const w = ctx.measureText(str.slice(0, n)).width;
  if (n < str.length || Math.floor(s.t * 2.5) % 2) s.rect(x + w + 6, y - size * 0.45, size * 0.5, size * 0.9, { fill: TM, stroke: "none", ...flat });
};`;
var mo = () => `${po}
type("HANGAT.", 70, 260, 84, 0.1);
// the loaf drops in, then steam pixels rise off it
const k = s.pop(0.6, 0.45);
blob(360, 560, 220, 120, k);
if (k > 0) for (let i = 0; i < 4; i++) s.line(250 + i * 70, 520, 270 + i * 70, 600, { stroke: PAP, width: 10, alpha: k, ...flat });
for (let i = 0; i < 9; i++) {
  const p = (s.t * 0.7 + i / 9) % 1;
  if (s.t < 1.1) break;
  s.rect(Math.round((280 + (i % 3) * 70 + Math.sin(p * 6 + i) * 14) / 8) * 8, Math.round((410 - p * 220) / 8) * 8, 14, 14, { fill: INK, stroke: "none", alpha: 1 - p, ...flat });
}
for (let i = 0; i < 7; i++) s.sfx("type", 0.1 + i * 0.06, 0.4);
s.sfx("thud", 0.6, 0.6);`;
var ho = () => `${po}
// an order window; the cursor glides to the button and clicks it, then the bar fills in checks
win(90, 260, 540, 420, "PESAN", s.at(0.1, 0.35));
if (s.t > 0.4) {
  blob(220, 420, 70, 44, 1);
  s.text("Roti susu", 320, 405, { size: 26, color: INK, align: "left" });
  s.text("Rp12.000", 320, 445, { size: 26, color: TM, align: "left" });
  const pressed = s.t > 1.5 && s.t < 1.65;
  s.rect(240 + (pressed ? 4 : 0), 520 + (pressed ? 4 : 0), 240, 70, { fill: pressed ? INK : TM, stroke: INK, width: 5, ...flat });
  if (!pressed) s.rect(248, 528, 240, 70, { fill: INK, stroke: "none", alpha: 0, ...flat });
  s.text3d("PESAN", 360 + (pressed ? 4 : 0), 557, { size: 34, depth: 0, color: PAP });
}
const f = s.ease.inOut(s.clamp((s.t - 0.7) / 0.8, 0, 1));
if (s.t > 0.6) cursor(560 - 200 * f, 760 - 210 * f);
const fill = s.clamp((s.t - 1.7) / 0.8, 0, 1);
if (s.t > 1.65) {
  s.rect(140, 720, 440, 40, { fill: PAP, stroke: INK, width: 4, ...flat });
  dither(146, 726, 146 + 428 * fill, 754, 6, () => true, () => 0.5);
}
s.sfx("click", 1.5, 0.7);
s.sfx("rise", 1.7, 0.4);`;
var vo = `const MG = "#e0218a", INK = s.theme === "night" ? "#f4f2f0" : "#18161a", CARD = s.theme === "night" ? "#232026" : "#ffffff", MU = "#8d8790", LINE = s.theme === "night" ? "#3a353e" : "#e4dfda";
const flat = { wobble: 0, hatch: false };
// arrival with a speed smear: k 0..1 from t0 over len, the thing travels from (dx, dy) away
// and fading copies trail behind it while it moves
const zip = (t0, len, dx, dy, fn) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  const v = 1 - k;
  for (let i = 4; i > 0 && v > 0.02; i--) s.group({ x: dx * v + dx * v * i * 0.12, y: dy * v + dy * v * i * 0.12, alpha: 0.12 * v * (5 - i) }, fn);
  s.group({ x: dx * v, y: dy * v, alpha: Math.min(1, k * 2.5) }, fn);
};
const card = (x, y, w, h, r = 22) => {
  s.rect(x, y + 10, w, h, { r, fill: "#000000", stroke: "none", alpha: 0.06, ...flat });
  s.rect(x, y, w, h, { r, fill: CARD, stroke: LINE, width: 2, ...flat });
};
// the logo: a rounded square holding a tick
const mark = (x, y, sz) => {
  s.rect(x - sz / 2, y - sz / 2, sz, sz, { r: sz * 0.28, fill: MG, stroke: "none", ...flat });
  s.polyline([[x - sz * 0.22, y], [x - sz * 0.05, y + sz * 0.17], [x + sz * 0.24, y - sz * 0.16]], { stroke: "#ffffff", width: sz * 0.11, ...flat });
};`;
var bo = () => `${vo}
// an input field types a task, then the task snaps into the list and gets ticked
zip(0.1, 0.3, 0, 200, () => {
  card(90, 300, 540, 100, 50);
  const str = "Beli galon", n = Math.min(str.length, Math.floor(Math.max(0, s.t - 0.4) / 0.07));
  s.text(n ? str.slice(0, n) : "Tambah tugas…", 140, 352, { size: 32, color: n ? INK : MU, align: "left" });
  if (Math.floor(s.t * 2.5) % 2 && n < str.length) s.rect(140 + n * 16, 334, 3, 36, { fill: MG, stroke: "none", ...flat });
  s.circle(578, 350, 30, { fill: MG, stroke: "none", ...flat });
  s.text("+", 578, 352, { size: 40, color: "#ffffff" });
});
zip(1.3, 0.28, 0, -120, () => {
  card(90, 460, 540, 110, 24);
  const on = s.t > 1.9;
  s.rect(126, 489, 52, 52, { r: 14, fill: on ? MG : CARD, stroke: on ? MG : LINE, width: 4, ...flat });
  if (on) s.polyline([[138, 515], [149, 527], [167, 503]], { stroke: "#ffffff", width: 6, draw: s.at(1.9, 0.15), ...flat });
  s.text("Beli galon", 206, 507, { size: 32, color: on ? MU : INK, align: "left" });
  if (on) s.line(206, 509, 206 + 160 * s.at(1.95, 0.2), 509, { stroke: MU, width: 3, ...flat });
  s.text("hari ini · Rani", 206, 545, { size: 20, color: MU, align: "left" });
});
for (let i = 0; i < 10; i += 2) s.sfx("type", 0.4 + i * 0.07, 0.3);
s.sfx("whip", 1.3, 0.5);
s.sfx("correct", 1.9, 0.6);`;
var xo = () => `${vo}
// the number races up with a vertical smear, then lands hard
const f = s.ease.out(s.clamp((s.t - 0.2) / 1.3, 0, 1)), n = Math.round(120 * f), sp = 1 - f;
for (let i = 3; i > 0 && sp > 0.03; i--) s.text3d(String(n), 360, 520 - i * 40 * sp, { size: 220, depth: 0, color: INK, alpha: 0.1 * sp * (4 - i) });
s.text3d(String(n), 360, 520, { size: 220, depth: 0, color: f >= 1 ? MG : INK });
zip(1.5, 0.25, 0, 60, () => s.text("tugas beres minggu ini", 360, 660, { size: 30, color: MU }));
for (let i = 0; i < 8; i++) s.sfx("tick", 0.2 + i * 0.13, 0.25, 1 + i * 0.05);
s.sfx("impact", 1.5, 0.5);`;
var Co = `const INK = "#23233a", MU = "#7d7f9a", YE = "#ffe27a", PK = "#ffc2d6", MN = "#b9f0d5";
const CUR = { Dina: "#3b6cff", Bayu: "#ff7a3d", Sari: "#14a37a" };
const flat = { wobble: 0, hatch: false };
// a sticky note with a soft lifted shadow and a short handwritten line
const note = (x, y, col, str, k = 1, rot = 0, lift = 0) => {
  if (k <= 0) return;
  s.group({ x, y, rotate: rot, scale: k * (1 + lift * 0.06) }, () => {
    s.rect(-95 + 4, -95 + 10 + lift * 10, 190, 190, { r: 6, fill: "#000000", stroke: "none", alpha: 0.08 + lift * 0.08, ...flat });
    s.rect(-95, -95, 190, 190, { r: 6, fill: col, stroke: "none", ...flat });
    s.rect(-95, -95, 190, 26, { r: 6, fill: "#000000", stroke: "none", alpha: 0.04, ...flat });
    s.text(str, 0, 6, { size: 34, color: INK });
  });
};
// a named cursor: a coloured arrow with its name tag
const cur = (name, x, y) => {
  const c = CUR[name];
  s.shape([[x, y], [x, y + 44], [x + 11, y + 33], [x + 20, y + 52], [x + 28, y + 48], [x + 19, y + 30], [x + 34, y + 30]], { fill: c, stroke: "#ffffff", width: 3, ...flat });
  s.rect(x + 22, y + 46, name.length * 15 + 22, 32, { r: 16, fill: c, stroke: "none", ...flat });
  s.text(name, x + 33 + name.length * 7.5, y + 63, { size: 18, color: "#ffffff" });
};
// a cursor path: from a to b between t0 and t1, eased
const go = (a, b, t0, t1) => { const k = s.ease.inOut(s.clamp((s.t - t0) / (t1 - t0), 0, 1)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };`;
var wo = () => `${Co}
note(180, 420, YE, "Pantai?", s.pop(0.2, 0.35), -0.04);
note(420, 380, PK, "Gunung?", s.pop(0.45, 0.35), 0.05);
note(300, 640, MN, "Kota?", s.pop(0.7, 0.35), -0.02);
const [ax, ay] = go([40, 900], [230, 440], 0.3, 1.1);
cur("Dina", ax, ay);
const [bx, by] = go([680, 200], [470, 400], 0.5, 1.3);
cur("Bayu", bx, by);
s.sfx("pop", 0.2, 0.4);
s.sfx("pop", 0.45, 0.4);
s.sfx("pop", 0.7, 0.4);`;
var To = () => `${Co}
// a slot at the top; Bayu picks the mountain note up and drops it there
s.rect(160, 200, 400, 240, { r: 18, fill: "none", stroke: MU, width: 3, ...flat });
s.text("PILIHAN", 360, 180, { size: 18, color: MU });
note(180, 700, YE, "Pantai?", 1, -0.04);
note(540, 700, MN, "Kota?", 1, 0.03);
const k = s.ease.inOut(s.clamp((s.t - 0.6) / 0.9, 0, 1)), lift = s.t > 0.5 && s.t < 1.6 ? 1 : 0;
const nx = 360, ny = 640 - 320 * k;
note(nx, ny, PK, "Gunung?", 1, 0.05 * (1 - k), lift);
const [cx, cy] = s.t < 0.5 ? go([660, 900], [nx + 20, 660], 0, 0.5) : [nx + 20, ny + 20];
cur("Bayu", cx, cy);
cur("Dina", 90 + Math.sin(s.t * 2) * 10, 520);
s.sfx("slide", 0.6, 0.4);
s.sfx("tap", 1.5, 0.5);`;
var Oo = `const BK = "#141414", WH = "#f2f0ea", G1 = "#9a9893", G2 = "#5e5c58";
const flat = { wobble: 0, hatch: false };
// halftone shading: dots on a grid whose size follows tone(x, y) 0..1, clipped by inside(x, y)
const tone = (x0, y0, x1, y1, step, inside, dark, col = BK) => {
  for (let y = y0; y < y1; y += step)
    for (let x = x0 + ((y / step) % 2) * step * 0.5; x < x1; x += step) {
      const r = (step / 2) * Math.sqrt(s.clamp(dark(x, y), 0, 1));
      if (r > 0.6 && inside(x, y)) s.circle(x, y, r, { fill: col, stroke: "none", ...flat });
    }
};
// a photo print: white border, a halftone room with a window, slightly turned
const print = (x, y, rot, k = 1, sc = 1) => {
  if (k <= 0) return;
  s.group({ x, y, rotate: rot, scale: k * sc }, () => {
    s.rect(-110 + 6, -90 + 8, 220, 180, { fill: "#000000", stroke: "none", alpha: 0.35, ...flat });
    s.rect(-110, -90, 220, 180, { fill: WH, stroke: "none", ...flat });
    s.rect(-96, -76, 192, 130, { fill: G1, stroke: "none", ...flat });
    tone(-96, -76, 96, 54, 8, () => true, (px, py) => 0.15 + 0.5 * ((py + 76) / 130));
    s.rect(-50, -60, 56, 56, { fill: WH, stroke: BK, width: 3, ...flat });
    s.line(-22, -60, -22, -4, { stroke: BK, width: 3, ...flat });
    s.rect(20, 10, 66, 34, { fill: G2, stroke: "none", ...flat });
  });
};
// projector flicker: a faint frame-to-frame wash
const flicker = () => s.rect(0, 0, 720, 1280, { fill: s.rand(Math.floor(s.t * 24)) < 0.5 ? "#ffffff" : "#000000", stroke: "none", alpha: 0.03 + s.rand(Math.floor(s.t * 24) + 7) * 0.04, ...flat });`;
var ko = () => `${Oo}
// photos land one after another and pile up
const spots = [[220, 380, -0.12], [470, 340, 0.09], [300, 560, 0.05], [500, 620, -0.08], [250, 760, 0.11]];
spots.forEach(([x, y, r], i) => {
  const t0 = 0.15 + i * 0.28, k = s.ease.out(s.clamp((s.t - t0) / 0.25, 0, 1));
  if (k > 0) print(x, y - (1 - k) * 60, r, 1, 1.25 - 0.25 * k);
  s.sfx("shutter", t0, 0.4);
});
flicker();`;
var Mo = () => `${Oo}
// a big halftone key swings in; a burn-out flash closes the reel
const k = s.ease.out(s.clamp((s.t - 0.1) / 0.6, 0, 1));
s.group({ x: 360, y: 500, rotate: -0.5 * (1 - k) + Math.sin(s.t * 2) * 0.03, scale: 0.6 + 0.4 * k }, () => {
  s.circle(-120, 0, 90, { fill: G1, stroke: WH, width: 6, ...flat });
  tone(-210, -90, -30, 90, 10, (x, y) => (x + 120) ** 2 + y * y < 86 * 86, (x, y) => 0.2 + 0.6 * ((x + 210) / 180));
  s.circle(-120, 0, 30, { fill: BK, stroke: WH, width: 4, ...flat });
  s.rect(-30, -22, 240, 44, { fill: G1, stroke: WH, width: 6, ...flat });
  s.rect(140, 22, 26, 40, { fill: G1, stroke: WH, width: 5, ...flat });
  s.rect(186, 22, 22, 30, { fill: G1, stroke: WH, width: 5, ...flat });
});
const f = s.clamp((s.t - 2.2) / 0.4, 0, 1);
if (f > 0) s.rect(0, 0, 720, 1280, { fill: "#fffaf0", stroke: "none", alpha: Math.sin(f * Math.PI) * 0.85, ...flat });
s.sfx("whoosh", 0.1, 0.4);
s.sfx("shutter", 2.2, 0.6);
flicker();`;
var No = `const BK = "#0b0a0f", AM = "#ffb347", AM2 = "#ffd98a";
const flat = { wobble: 0, hatch: false };
const HY = 845;
const sil = { fill: BK, stroke: "none", ...flat };
// a warm light with its glow
const lamp = (x, y, r, k) => { if (k <= 0) return; for (let i = 3; i > 0; i--) s.circle(x, y, r * (1 + i * 0.9), { fill: AM, stroke: "none", alpha: 0.1 * k, ...flat }); };
// a little V-shaped bird, flapping
const bird = (x, y, sc, ph) => { const f = Math.sin(s.t * 8 + ph) * 8 * sc; s.polyline([[x - 14 * sc, y - f], [x, y], [x + 14 * sc, y - f]], { stroke: BK, width: 3, ...flat }); };
// a figure in silhouette
const figure = (x, y, size, pose, scarf) => s.person(x, y, { size, pose, shirt: BK, pants: BK, skin: BK, hairColor: BK, hair: scarf ? "none" : "short", hijab: scarf ? BK : null });`;
var Po = () => `${No}
// a bus rolls along the horizon, its windows glowing
const x = 820 - s.t * 260;
s.group({ x, y: HY - 6 + Math.sin(s.t * 20) * 1.5 }, () => {
  s.rect(-150, -110, 300, 100, { r: 18, ...sil });
  for (let i = 0; i < 5; i++) s.rect(-130 + i * 52, -95, 40, 34, { r: 4, fill: AM2, stroke: "none", alpha: 0.85, ...flat });
  for (const wx of [-95, 95]) s.circle(wx, -8, 22, sil);
  lamp(-150, -40, 10, 1);
});
for (let i = 0; i < 4; i++) bird(160 + i * 60 + s.t * 30, 420 + (i % 2) * 24, 1 - i * 0.12, i);
s.sfx("whoosh", 0.4, 0.4);`;
var Io = () => `${No}
// the house on the rise; its window lights up, smoke curls from the roof
s.shape([[220, HY], [220, HY - 170], [360, HY - 270], [500, HY - 170], [500, HY]], sil);
s.rect(430, HY - 290, 30, 80, sil);
const on = s.at(0.6, 0.5);
lamp(300, HY - 110, 30, on);
s.rect(272, HY - 140, 56, 60, { fill: on > 0 ? AM : "#22202a", stroke: "none", ...flat });
s.line(300, HY - 140, 300, HY - 80, { stroke: BK, width: 4, ...flat });
lamp(420, HY - 70, 18, on);
s.rect(400, HY - 110, 40, 110, { fill: on > 0 ? AM2 : "#22202a", stroke: "none", alpha: 0.9, ...flat });
for (let i = 0; i < 5; i++) {
  const p = (s.t * 0.3 + i / 5) % 1;
  s.circle(445 + Math.sin(p * 6 + i) * 18, HY - 300 - p * 200, 14 + p * 22, { fill: "#2a2733", stroke: "none", alpha: (1 - p) * 0.5, ...flat });
}
s.sfx("click", 0.6, 0.3);`;
var Ro = `const INK = s.theme === "night" ? "#f1f3f2" : "#1d1f22", TQ = "#0f9b8e", HL = "rgba(255,221,64,0.75)";
const mk = (c = INK, w = 6) => ({ stroke: c, width: w, wobble: 1.4, hatch: false });
// the point a fraction k along a polyline
const along = (pts, k) => {
  const L = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let r = tot * s.clamp(k, 0, 1);
  for (let i = 0; i < L.length; i++) { if (r <= L[i]) { const f = L[i] ? r / L[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } r -= L[i]; }
  return pts[pts.length - 1];
};
// a chunky marker whose tip sits at (x, y), cap colour c
const marker = (x, y, c = INK) => s.group({ x, y, rotate: 0.6 }, () => {
  s.rect(-9, -150, 30, 120, { r: 8, fill: "#f4f4f2", stroke: INK, width: 3, wobble: 0, hatch: false });
  s.rect(-9, -150, 30, 40, { r: 8, fill: c, stroke: INK, width: 3, wobble: 0, hatch: false });
  s.shape([[-6, -30], [18, -30], [10, 0], [2, 0]], { fill: c, stroke: INK, width: 2, wobble: 0, hatch: false });
});
// a path drawn by the marker over [t0, t0 + len]; the marker rides its tip while it draws
let pen = null;
const ink = (pts, t0, len, c = INK, w = 6) => {
  const k = s.at(t0, len);
  if (k <= 0) return;
  s.polyline(pts, { ...mk(c, w), draw: k });
  if (k < 1) pen = [...along(pts, k), c];
};
const box = (x, y, w, h) => [[x, y], [x + w, y + 2], [x + w - 2, y + h], [x + 2, y + h - 1], [x, y]];
const done = () => { if (pen) marker(pen[0], pen[1], pen[2]); };`;
var zo = () => `${Ro}
// the heading is written and highlighted, then three day boxes are drawn
const hk = s.at(0.05, 0.3);
if (hk > 0) s.rect(70, 196, 360 * s.at(0.5, 0.3), 40, { fill: HL, stroke: "none", wobble: 0, hatch: false });
s.text("MINGGU INI", 80, 210, { size: 48, color: INK, align: "left", draw: s.at(0.05, 0.45) });
["SEN", "RAB", "JUM"].forEach((d, i) => {
  const x = 80 + i * 200;
  ink(box(x, 340, 160, 160), 0.8 + i * 0.4, 0.35);
  s.text(d, x + 80, 540, { size: 28, color: INK, draw: s.at(1.1 + i * 0.4, 0.2) });
});
done();
s.sfx("chalk", 0.05, 0.3);
s.sfx("chalk", 0.8, 0.3);
s.sfx("chalk", 1.2, 0.3);
s.sfx("chalk", 1.6, 0.3);`;
var Ho = () => `${Ro}
// a checklist; each line gets its tick, the last one with a highlighter swipe
const items = ["video tutorial", "foto produk", "live tanya jawab"];
// the highlighter goes under the last line
if (s.t > 1.8) s.rect(184, 540, 330 * s.at(1.8, 0.3), 40, { fill: HL, stroke: "none", wobble: 0, hatch: false });
items.forEach((it, i) => {
  const y = 300 + i * 130;
  s.polyline(box(90, y - 30, 60, 60), mk());
  s.text(it, 190, y, { size: 38, color: INK, align: "left" });
  ink([[100, y], [118, y + 20], [150, y - 34]], 0.3 + i * 0.5, 0.25, TQ, 8);
  s.sfx("tick", 0.45 + i * 0.5, 0.5);
});
done();`;
var Uo = `const INK = s.theme === "night" ? "#e9e0c8" : "#2b2418", GN = "#2f5d46", RU = "#9a4a2a";
const ln = (w = 2.5, c = INK) => ({ stroke: c, width: w, wobble: 0.5, hatch: false });
// engraving hatch: parallel slanted lines inside an ellipse, on its shaded side
const hatch = (cx, cy, rx, ry, k = 1, gap = 9, c = INK) => {
  for (let d = -rx - ry; d < rx + ry; d += gap) {
    const pts = [];
    for (let t = -1; t <= 1; t += 0.02) {
      const x = cx + d * 0.7 + t * rx, y = cy + t * ry * 0.9 - d * 0.3;
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 0.95 && x - cx + (y - cy) > rx * 0.1) pts.push([x, y]);
    }
    if (pts.length > 1) s.polyline(pts, { stroke: c, width: 1.4, alpha: k, wobble: 0, hatch: false });
  }
};
// the plate number and title, in the corner of the frame
const plate = (n, title) => {
  s.text("No. " + n, 120, 170, { size: 22, color: RU, align: "left", alpha: s.at(0, 0.3) });
  s.text(title, 600, 170, { size: 22, color: INK, align: "right", alpha: s.at(0.1, 0.3) });
};
// a serif year counting up to its value
const year = (from, to, y, t0, len) => s.text3d(String(Math.round(from + (to - from) * s.ease.out(s.clamp((s.t - t0) / len, 0, 1)))), 360, y, { size: 96, depth: 0, color: INK });`;
var Wo = () => `${Uo}
plate("I", "COFFEA ARABICA");
year(1600, 1696, 280, 0.1, 1.2);
// a branch drawn in, leaves, then cherries in rust
s.curve([[180, 760], [300, 640], [420, 560], [560, 470]], { ...ln(4), draw: s.at(0.2, 0.7) });
[[300, 640, -1], [380, 590, 1], [450, 545, -1], [520, 500, 1]].forEach(([x, y, sd], i) => {
  const k = s.at(0.7 + i * 0.15, 0.3);
  if (k <= 0) return;
  s.group({ x, y, rotate: sd * 0.9 }, () => {
    s.ellipse(0, -60 * k, 28 * k, 62 * k, { ...ln(2.5), fill: "none" });
    s.line(0, 0, 0, -118 * k, ln(1.5));
    for (let j = 1; j < 5; j++) s.line(0, -j * 24 * k, 18 * k, -j * 24 * k - 12 * k, ln(1));
  });
});
[[340, 660], [365, 640], [470, 585], [492, 566]].forEach(([x, y], i) => {
  const k = s.pop(1.4 + i * 0.1, 0.3);
  if (k > 0) { s.circle(x, y, 16 * k, { ...ln(2.5, RU), fill: "none" }); hatch(x, y, 15 * k, 15 * k, 1, 5, RU); }
});
s.text("JAWA", 360, 840, { size: 26, color: GN, alpha: s.at(1.8, 0.3) });
s.sfx("pageflip", 0.1, 0.4);`;
var Ko = () => `${Uo}
plate("III", "SECANGKIR");
year(1711, 1900, 280, 0.1, 1.0);
// a cup and saucer engraved, shaded with hatching, steam lines rising
s.ellipse(360, 720, 190, 34, { ...ln(3), fill: "none", draw: s.at(0.2, 0.4) });
s.polyline([[240, 520], [262, 690], [458, 690], [480, 520]], { ...ln(3.5), draw: s.at(0.4, 0.5) });
s.ellipse(360, 520, 120, 22, { ...ln(3), fill: "none", draw: s.at(0.5, 0.3) });
s.arc(495, 590, 46, -1.3, 1.3, { ...ln(3.5), draw: s.at(0.8, 0.3) });
if (s.t > 0.9) hatch(395, 600, 70, 80, s.at(0.9, 0.4), 8);
for (let i = 0; i < 3; i++) s.curve([[320 + i * 40, 490], [306 + i * 40, 450], [334 + i * 40, 410], [318 + i * 40 + s.wave(0.6, 6, i), 370]], { ...ln(2, GN), draw: s.at(1.2 + i * 0.15, 0.5) });
s.sfx("pageflip", 0.2, 0.3);`;
var Jo = `const SUMI = s.theme === "night" ? "#efe9dc" : "#17140f", SEAL = "#c8302c";
const flat = { wobble: 0, hatch: false };
// a brush stroke along pts, painted over [t0, t0 + len]: thick in the middle, tapering at both
// ends (never thinner than minT of it), a little dry and uneven; w is the widest radius
const brush = (pts, t0, len, w, col = SUMI, minT = 0) => {
  const k = s.at(t0, len);
  if (k <= 0) return;
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  const n = Math.max(2, Math.floor(tot / 3)), upto = Math.floor(n * k);
  let si = 0, acc = 0;
  for (let j = 0; j <= upto; j++) {
    let r = (j / n) * tot;
    while (si < seg.length - 1 && r > acc + seg[si]) { acc += seg[si]; si++; }
    const f = seg[si] ? (r - acc) / seg[si] : 0, x = pts[si][0] + (pts[si + 1][0] - pts[si][0]) * f, y = pts[si][1] + (pts[si + 1][1] - pts[si][1]) * f;
    const p = j / n, taper = Math.max(minT, Math.min(1, p * 5) * Math.min(1, (1 - p) * 3 + 0.15));
    const rad = w * taper * (0.85 + 0.15 * Math.sin(j * 1.7));
    s.circle(x, y, Math.max(0.8, rad), { fill: col, stroke: "none", alpha: 0.8 + 0.2 * Math.sin(j * 0.9), ...flat });
  }
};
// an ink bloom soaking into the paper
const bloom = (x, y, r, k) => {
  if (k <= 0) return;
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * k);
  g.addColorStop(0, s.theme === "night" ? "rgba(239,233,220,0.22)" : "rgba(23,20,15,0.22)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
};
// the red seal, pressed on
const seal = (x, y, t0, mark = "sabar") => {
  const k = s.pop(t0, 0.3);
  if (k <= 0) return;
  s.group({ x, y, rotate: -0.05, scale: 1.25 - 0.25 * k }, () => {
    s.rect(-46, -46, 92, 92, { r: 6, fill: SEAL, stroke: "none", wobble: 1.2, hatch: false, alpha: Math.min(1, k * 1.5) });
    s.text(mark, 0, 2, { size: 22, color: "#fbefe4" });
  });
};`;
var $o = `const CR = "#e9f0ff", SK = "#6fd3ff", MN = "#7ef0b0", PK = "#ff6f91";
const ln = (c = CR, w = 3) => ({ stroke: c, width: w, wobble: 0, hatch: false });
// a path drawn in by the point of light, from t0 over len seconds
const pen = (pts, t0, len, c = CR, w = 3) => s.polyline(pts, { ...ln(c, w), draw: s.at(t0, len), pen: true });
// the ground line, drawn left to right at the start and running on as the camera follows it
const ground = (pan = 0) => s.line(-40, 760, 760 + pan, 760, { ...ln(), draw: s.at(0, 0.6), pen: true });
// a figure with a round head drawn part by part, feet at (x, 760); wave = the right arm waves
const figure = (x, h, t0, c = CR, o = {}) => {
  const k = h / 200, y = 760, sw = o.wave ? s.wave(2.4, 16 * k) : 0;
  s.circle(x, y - 172 * k, 22 * k, { ...ln(c), draw: s.at(t0, 0.3), pen: true });
  pen([[x, y - 148 * k], [x + 4 * k, y - 110 * k], [x, y - 76 * k]], t0 + 0.25, 0.15, c);
  pen([[x - 36 * k, y - 96 * k], [x - 14 * k, y - 124 * k], [x, y - 132 * k], [x + 18 * k, y - 140 * k], [x + 30 * k, y - 172 * k - sw]], t0 + 0.35, 0.25, c);
  pen([[x - 26 * k, y], [x - 8 * k, y - 40 * k], [x, y - 76 * k], [x + 10 * k, y - 38 * k], [x + 30 * k, y]], t0 + 0.5, 0.25, c);
};
// a four-point star that pops in and twinkles
const star = (x, y, t0, c = MN) => {
  const k = s.pop(t0, 0.3) * (0.75 + 0.25 * Math.sin(s.t * 5 + x));
  if (k <= 0) return;
  const r = 14 * k, q = 3 * k;
  s.polyline([[x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q], [x - r, y], [x - q, y - q], [x, y - r]], ln(c, 2.5));
};
// a capsule bar on the ground line from x, w wide, filled with a grid of dots from frac a to b
const bar = (x, w, t0) => s.rect(x, 640, w, 100, { ...ln(), r: 40, draw: s.at(t0, 0.7), pen: true });
const dots = (x, w, a, b, t0, c) => {
  const cols = Math.round(w / 22), from = Math.round(a * cols), to = Math.round(b * cols);
  for (let i = from; i < to; i++)
    for (let j = 0; j < 3; j++) {
      const k = s.pop(t0 + (i - from) * 0.04 + j * 0.02, 0.2);
      if (k > 0) s.circle(x + 14 + i * 22 * ((w - 28) / (w - 22)), 662 + j * 28, 4 * k, { fill: c, stroke: c, width: 0, wobble: 0, hatch: false });
    }
};`;
var es = () => `${$o}
// a figure holds a wallet, and the money slips out along a dashed curve
ground();
figure(250, 240, 0.4, CR);
pen([[330, 600], [440, 600], [440, 680], [330, 680], [330, 600]], 1.0, 0.4);
pen([[400, 625], [440, 625], [440, 655], [400, 655]], 1.3, 0.2, SK);
const d = s.at(1.6, 0.6);
s.dash(450, 600, 540, 480, { ...ln(PK, 2.5), draw: s.clamp(d * 2, 0, 1) });
s.dash(540, 480, 640, 430, { ...ln(PK, 2.5), draw: s.clamp(d * 2 - 1, 0, 1) });
const m = s.at(2.0, 0.4);
if (m > 0) s.text("habis", 600, 380 - (1 - m) * 18, { size: 40, color: PK, alpha: m });
s.sfx("swish", 0.0, 0.4);
s.sfx("swish", 1.0, 0.4);
s.sfx("whoosh", 1.6, 0.4);`;
var ts = () => `${$o}
// a calendar is drawn, then the camera walks on to a phone whose chart line falls
const pan = s.ease.inOut(s.clamp((s.t - 1.2) / 1, 0, 1)) * 340;
s.group({ x: -pan }, () => {
  ground(pan);
  pen([[230, 520], [430, 520], [430, 700], [230, 700], [230, 520]], 0.2, 0.6);
  pen([[230, 565], [430, 565]], 0.75, 0.2);
  pen([[280, 500], [280, 540]], 0.85, 0.1);
  pen([[380, 500], [380, 540]], 0.9, 0.1);
  for (let i = 0; i < 6; i++) {
    const k = s.pop(0.95 + i * 0.06, 0.2);
    if (k > 0) s.circle(270 + (i % 3) * 60, 610 + Math.floor(i / 3) * 50, 6 * k, { fill: SK, stroke: SK, width: 0, wobble: 0, hatch: false });
  }
  // the phone at the right
  s.rect(660, 440, 170, 300, { ...ln(), r: 26, draw: s.at(1.6, 0.6), pen: true });
  pen([[685, 520], [720, 540], [750, 600], [780, 610], [810, 680]], 2.1, 0.6, PK);
});
s.sfx("swish", 0.2, 0.5);
s.sfx("whoosh", 1.2, 0.4);
s.sfx("swish", 1.6, 0.4);`;
var rs = () => `${$o}
// the first slice of the bar lights up mint, a figure waves and stars twinkle
ground();
bar(250, 420, -1);
dots(250, 420, 0, 0.1, 0.3, MN);
dots(250, 420, 0.1, 0.5, -1, PK);
figure(130, 220, 0.5, MN, { wave: true });
const n = s.at(1.3, 0.5);
if (n > 0) s.text(Math.round(10 * n) + "%", 300, 560, { size: 84, color: MN, alpha: Math.min(1, n * 2) });
pen([[560, 520], [590, 550], [650, 470]], 1.9, 0.35, MN, 4);
star(470, 470, 2.1);
star(640, 400, 2.25, SK);
star(200, 400, 2.4);
s.sfx("tick", 0.3, 0.4);
s.sfx("swish", 0.5, 0.4);
s.sfx("pop", 1.9, 0.4);`;
var is = `const INK = "#1c2433", BLUE = "#3b5bdb", SKY = "#4dabf7", HOT = "#ff7a45", OK = "#12b886", MU = "#6b7685", WH = "#f8fafc";
const flat = { wobble: 0, hatch: false };
const num = (v, d = 1) => v.toFixed(d).replace(".", ",");
const mix = (a, b, k) => a + (b - a) * s.ease.inOut(s.clamp(k, 0, 1));
// ---- screen furniture (does not zoom; drawn over the object, with a soft halo to stay readable) ----
const halo = (fn) => {
  ctx.save();
  ctx.shadowColor = "rgba(238,242,247,0.95)";
  ctx.shadowBlur = 22;
  fn();
  fn();
  ctx.restore();
};
// step + a big two-line title on the left: "02 / 04 ——", the first line in ink, the second
// on a blue highlighter plate so it reads over anything
const title = (step, total, a, b) => {
  const k = s.at(0, 0.5), k2 = s.at(0.15, 0.5);
  const pad = (n) => String(n).padStart(2, "0");
  halo(() => {
    s.text(pad(step) + " / " + pad(total), 72, 66, { size: 16, color: INK, align: "left", alpha: k });
    s.line(150, 64, 150 + 50 * k, 64, { stroke: INK, width: 2, ...flat });
    s.text3d(a, 70, 104 + (1 - k) * 14, { size: 38, depth: 0, color: INK, align: "left", alpha: k });
  });
  if (!b || k2 <= 0) return;
  ctx.save();
  ctx.font = '800 34px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
  const w = ctx.measureText(b).width;
  ctx.restore();
  s.rect(62, 126, (w + 22) * s.ease.out(k2), 46, { r: 10, fill: BLUE, stroke: WH, width: 3, ...flat });
  s.text3d(b, 73, 149, { size: 34, depth: 0, color: WH, align: "left", alpha: k2 });
};
// a round gauge on the right: the arc fills with the reading, the number in the middle, the
// unit under it, and the state in a small white capsule with a coloured dot
const gauge = (value, unit, frac, label, col) => {
  const cx = 596, cy = 104, r = 72, a0 = Math.PI * 0.75, span = Math.PI * 1.5;
  const k = s.at(0.1, 0.5);
  if (k <= 0) return;
  s.group({ x: cx, y: cy, scale: (0.85 + 0.15 * k) * 0.62, alpha: k }, () => {
    s.circle(0, 0, r + 14, { fill: "rgba(255,255,255,0.94)", stroke: "none", ...flat });
    s.arc(0, 0, r, a0, a0 + span, { stroke: "#dbe2eb", width: 12, ...flat });
    const f = s.clamp(frac, 0, 1);
    if (f > 0.005) s.arc(0, 0, r, a0, a0 + span * f, { stroke: col, width: 12, ...flat });
    s.text3d(value, 0, 2, { size: 42, depth: 0, color: INK });
    s.text(unit, 0, 38, { size: 16, color: MU });
    const w = label.length * 12 + 44;
    s.rect(-w / 2, r + 22, w, 36, { r: 18, fill: WH, stroke: "#dbe2eb", width: 2, ...flat });
    s.circle(-w / 2 + 18, r + 40, 6, { fill: col, stroke: "none", ...flat });
    s.text(label, 10, r + 41, { size: 18, color: INK });
  });
};
// ---- a tiny 3D engine: x right, y back, z up; yaw turns the view, pitch looks down ----
const PITCH = 0.62;
const view = (p, yaw) => {
  const c = Math.cos(yaw), si = Math.sin(yaw);
  return [p[0] * c - p[1] * si, p[0] * si + p[1] * c, p[2]];
};
const P = (p, yaw) => {
  const [X, Y, Z] = view(p, yaw);
  return [X, -Z * Math.cos(PITCH) - Y * Math.sin(PITCH)];
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a, b, k) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * s.clamp(k, 0, 1)).toString(16).padStart(2, "0")).join("");
const shade = (h, f) => "rgb(" + hex(h).map((v) => Math.round(Math.min(255, f > 1 ? v + (255 - v) * (f - 1) : v * f))).join(",") + ")";
const LIGHT = [-0.35, -0.55, 0.76];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// a solid box from (x0,y0,z0) to (x1,y1,z1); T moves its corners (e.g. the lid's hinge); only
// the faces turned to the camera are drawn, each lit by how it faces the light
const box = (a, b, col, yaw, o = {}) => {
  const T = o.T ?? ((p) => p);
  const c = [];
  for (let i = 0; i < 8; i++) c.push(T([i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]]));
  const mid = c.reduce((m, p) => [m[0] + p[0] / 8, m[1] + p[1] / 8, m[2] + p[2] / 8], [0, 0, 0]);
  const toCam = [0, -Math.cos(PITCH), Math.sin(PITCH)];
  for (const f of [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]]) {
    let n = cross(sub(c[f[1]], c[f[0]]), sub(c[f[3]], c[f[0]]));
    const fc = f.reduce((m, i) => [m[0] + c[i][0] / 4, m[1] + c[i][1] / 4, m[2] + c[i][2] / 4], [0, 0, 0]);
    if (dot(n, sub(fc, mid)) < 0) n = n.map((v) => -v);
    const len = Math.hypot(...n) || 1;
    n = n.map((v) => v / len);
    if (dot(view(n, yaw), toCam) <= 0.001) continue;
    const lit = 0.68 + 0.42 * Math.max(0, dot(n, LIGHT));
    s.shape(f.map((i) => P(c[i], yaw)), { fill: shade(col, lit), stroke: INK, width: o.line ?? 1.8, alpha: o.alpha ?? 1, ...flat });
  }
};
// a flat quad or polygon lying in 3D (screens, keys, labels), drawn as is
const quad = (pts, fill, yaw, o = {}) => s.shape(pts.map((p) => P(p, yaw)), { fill, stroke: o.stroke ?? "none", width: o.width ?? 1.5, alpha: o.alpha ?? 1, ...flat });
const ring = (cx, cy, z, r, n = 28) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r, z]);
// ---- the laptop: base x -170..170, y -115..115, z 0..18; the lid hinges on the back edge ----
// st: lid 0..1 (closed..open), on 0..1 (screen), open 0..1 (keyboard deck lifted off), heat 0..1, fan (angle)
const world = (st, yaw) => {
  const o = st.open ?? 0, heat = st.heat ?? 0;
  const ang = (st.lid ?? 0) * 1.95;
  const hinge = (p) => {
    const dy = p[1] - 115, dz = p[2] - 18;
    return [p[0], 115 + dy * Math.cos(ang) + dz * Math.sin(ang), 18 - dy * Math.sin(ang) + dz * Math.cos(ang)];
  };
  // the lid with its screen: drawn first once it leans back behind the base, last while it's over it
  const lid = () => {
    box([-170, -115, 18], [170, 115, 27], "#c3ccd8", yaw, { T: hinge });
    if (ang < 0.9) return;
    const scr = [[-156, -101, 17.6], [156, -101, 17.6], [156, 101, 17.6], [-156, 101, 17.6]].map(hinge);
    quad(scr, "#141a24", yaw, { stroke: INK });
    const on = st.on ?? 0;
    if (on > 0) {
      quad(scr, BLUE, yaw, { alpha: 0.85 * on });
      for (let i = 0; i < 4; i++) {
        const y0 = 60 - i * 34, w = [220, 160, 250, 120][i];
        quad([[-130, y0, 17.4], [-130 + w, y0, 17.4], [-130 + w, y0 - 14, 17.4], [-130, y0 - 14, 17.4]].map(hinge), WH, yaw, { alpha: 0.75 * on });
      }
    }
  };
  if (ang > 1.57) lid();
  // base: a tray (bottom + walls) holding the parts
  box([-170, -115, 0], [170, 115, 5], "#aeb8c6", yaw);
  box([-170, 105, 5], [170, 115, 14], "#b7c1ce", yaw);
  box([-170, -115, 5], [-160, 105, 14], "#b7c1ce", yaw);
  if (o > 0) {
    box([-150, -100, 5], [150, -48, 14], "#465066", yaw);
    quad([[-60, -100, 14.2], [60, -100, 14.2], [60, -48, 14.2], [-60, -48, 14.2]], "#5a6580", yaw);
    box([-150, -38, 5], [70, 98, 8], "#22577a", yaw);
    box([-140, 70, 8], [-70, 90, 12], "#2f9e44", yaw);
    box([-62, 10, 8], [-8, 64, 13], mixHex("#9aa6b6", HOT, heat), yaw);
    box([-8, 30, 8], [92, 44, 11], "#d08850", yaw);
    // the fan: a dark ring with blades turning
    box([82, 12, 5], [158, 98, 7], "#2a3140", yaw);
    quad(ring(120, 55, 13, 38), "#2a3140", yaw, { stroke: INK });
    const fa = st.fan ?? 0;
    for (let i = 0; i < 7; i++) {
      const a0 = fa + (i / 7) * Math.PI * 2;
      const bl = [[8, -0.18], [34, -0.32], [34, 0.12], [8, 0.2]].map(([r, d]) => [120 + Math.cos(a0 + d) * r, 55 + Math.sin(a0 + d) * r, 13.4]);
      quad(bl, "#9fb0c8", yaw, { stroke: INK, width: 1.2 });
    }
    quad(ring(120, 55, 13.6, 9, 14), "#e3e8ef", yaw, { stroke: INK, width: 1.2 });
  }
  box([160, -115, 5], [170, 105, 14], "#b7c1ce", yaw);
  box([-170, -115, 5], [170, -105, 14], "#c9d1dc", yaw);
  // the keyboard deck: lifts straight up and fades as the inside is shown
  const lift = 260 * s.ease.inOut(o);
  if (o < 1) {
    const up = (p) => [p[0], p[1], p[2] + lift];
    box([-170, -115, 12], [170, 115, 18], "#d5dce6", yaw, { T: up, alpha: 1 - o });
    for (let r = 0; r < 4; r++) for (let k = 0; k < 12; k++) {
      const x0 = -150 + k * 25, y0 = 70 - r * 24;
      quad([[x0, y0, 18.3], [x0 + 20, y0, 18.3], [x0 + 20, y0 - 19, 18.3], [x0, y0 - 19, 18.3]].map(up), "#2a3140", yaw, { alpha: 1 - o });
    }
    quad([[-50, -100, 18.3], [50, -100, 18.3], [50, -40, 18.3], [-50, -40, 18.3]].map(up), "#c3ccd8", yaw, { stroke: INK, width: 1.2, alpha: 1 - o });
  }
  if (ang <= 1.57) lid();
};
// draw the world through a camera { x, y, z, yaw }: projected point (x, y) at screen (360, 600)
const shoot = (cam, st) => {
  s.group({ x: 360 - cam.x * cam.z, y: 600 - cam.y * cam.z, scale: cam.z }, () => world(st, cam.yaw));
};
const toScreen = (cam, p) => {
  const [x, y] = P(p, cam.yaw);
  return [360 + (x - cam.x) * cam.z, 600 + (y - cam.y) * cam.z];
};
// aim the camera at a 3D point
const aim = (p, z, yaw) => {
  const [x, y] = P(p, yaw);
  return { x, y, z, yaw };
};
// camera from a to b over [t0, t1]; it ends exactly on b, where the next scene's camera starts
const move = (a, b, t0 = 0, t1 = s.dur) => {
  const k = (s.t - t0) / (t1 - t0);
  return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k), yaw: mix(a.yaw, b.yaw, k) };
};
const CAM_WHOLE = aim([0, 10, 75], 1.35, -0.55);
const CAM_BASE = aim([0, 0, 10], 1.45, -0.55);
const CAM_CPU = aim([-35, 37, 10], 2.3, -0.55);
const CAM_FAN = aim([95, 45, 10], 2.1, -0.4);`;
var as = () => `${is}
// kamera: aim([0, 10, 30], 1.3, -1.0) -> CAM_WHOLE (laptop utuh berputar pelan, layar terbuka)
const lid = s.clamp((s.t - 0.5) / 1.1, 0, 1);
const on = s.ease.out(s.clamp((s.t - 1.7) / 0.4, 0, 1));
const deg = 112 * s.ease.inOut(lid);
const cam = move(aim([0, 10, 30], 1.3, -1.0), CAM_WHOLE);
shoot(cam, { lid: s.ease.inOut(lid), on });
const [tx, ty] = toScreen(cam, [0, 115, 160]);
s.text3d("KLIK!", tx + 120, ty - 20, { size: 40, color: HOT, side: INK, depth: 6, rotate: 0.1, draw: s.pop(1.7, 0.4), alpha: 1 - s.at(2.5, 0.4) });
// screen layer last, over the object
title(1, 4, "Buka,", "menyala.");
gauge(Math.round(deg) + "°", "sudut layar", deg / 112, on > 0.3 ? "MENYALA" : "MATI", on > 0.3 ? OK : MU);
s.sfx("click", 0.5, 0.6);
s.sfx("ding", 1.7, 0.5);`;
var ss = () => `${is}
// kamera: CAM_BASE -> CAM_CPU (prosesor memanas)
const heat = s.clamp((s.t - 0.9) / 1.6, 0, 1);
const temp = 45 + 47 * s.ease.inOut(heat);
const cam = move(CAM_BASE, CAM_CPU, 0.1, 1.4);
shoot(cam, { lid: 1, on: 1, open: 1, heat });
// heat rising off the chip
const [cx, cy] = toScreen(cam, [-35, 37, 13]);
for (let i = 0; i < 3; i++) {
  const ph = (s.t * 0.9 + i / 3) % 1;
  const pts = [];
  for (let k = 0; k <= 10; k++) pts.push([cx - 30 + i * 30 + Math.sin(k * 0.9 + s.t * 5 + i) * 7, cy - 20 - k * 9 - ph * 30]);
  if (heat > 0.2) s.polyline(pts, { stroke: HOT, width: 3, alpha: heat * (1 - ph), ...flat });
}
s.tag("PROSESOR →", cx - 150, cy + 40, { size: 19, fill: INK, draw: s.at(1.5, 0.3) });
// screen layer last, over the object
title(3, 4, "Beban naik,", "panas.");
gauge(Math.round(temp) + "°", "°C prosesor", (temp - 30) / 70, heat > 0.6 ? "PANAS" : "BEKERJA", heat > 0.6 ? HOT : BLUE);
s.sfx("rise", 1.2, 0.4);`;
var ls = `const INK = "#253041", CORAL = "#f06c64", TEAL = "#2a9d8f", GOLD = "#ffc23d", SKY = "#5aa9e6", MU = "#7a8596", WH = "#ffffff";
const flat = { wobble: 0, hatch: false };
const num = (v) => Math.round(v).toLocaleString("id-ID");
const mix = (a, b, k) => a + (b - a) * s.ease.inOut(s.clamp(k, 0, 1));
// ---- screen furniture (does not zoom) ----
// chapter header: a white card with a coral number disc, a small kicker and the title
const chapter = (n, total, text) => {
  const k = s.at(0, 0.45);
  s.group({ y: (1 - k) * -20, alpha: k }, () => {
    s.rect(44, 132, 632, 104, { r: 26, fill: "rgba(37,48,65,0.10)", stroke: "none", ...flat });
    s.rect(40, 126, 632, 104, { r: 26, fill: WH, stroke: "none", ...flat });
    s.circle(98, 178, 32, { fill: CORAL, stroke: "none", ...flat });
    s.text3d(String(n), 98, 182, { size: 38, depth: 0, color: WH });
    s.text("BAB " + n + " DARI " + total, 148, 160, { size: 17, color: MU, align: "left" });
    s.text3d(text, 148, 202, { size: 44, depth: 0, color: INK, align: "left" });
  });
};
// a floating data card: label on top, a big number, an optional note; slides up into place
const card = (x, y, label, value, note, col = CORAL, t0 = 0.2) => {
  const k = s.at(t0, 0.45);
  if (k <= 0) return;
  const w = Math.max(240, value.length * 25 + 40);
  s.group({ x, y: y + (1 - k) * 24, alpha: k }, () => {
    s.rect(-6, 6, w, note ? 132 : 104, { r: 20, fill: "rgba(37,48,65,0.12)", stroke: "none", ...flat });
    s.rect(-10, 0, w, note ? 132 : 104, { r: 20, fill: WH, stroke: "none", ...flat });
    s.text(label, 10, 26, { size: 16, color: MU, align: "left" });
    s.text3d(value, 10, 72, { size: 40, depth: 0, color: col, align: "left" });
    if (note) s.text(note, 10, 112, { size: 16, color: INK, align: "left" });
  });
};
// ---- a small solid-model renderer: x right, y back, z up; yaw turns the board ----
const PITCH = 0.72;
const view = (p, yaw) => {
  const c = Math.cos(yaw), si = Math.sin(yaw);
  return [p[0] * c - p[1] * si, p[0] * si + p[1] * c, p[2]];
};
const P = (p, yaw) => {
  const [X, Y, Z] = view(p, yaw);
  return [X, -Z * Math.cos(PITCH) - Y * Math.sin(PITCH)];
};
const depth = (p, yaw) => {
  const [, Y, Z] = view(p, yaw);
  return Y * Math.cos(PITCH) - Z * Math.sin(PITCH);
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const shade = (h, f) => "rgb(" + hex(h).map((v) => Math.round(Math.min(255, f > 1 ? v + (255 - v) * (f - 1) : v * f))).join(",") + ")";
const LIGHT = [-0.45, -0.5, 0.74];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const avg = (pts) => pts.reduce((m, p) => [m[0] + p[0] / pts.length, m[1] + p[1] / pts.length, m[2] + p[2] / pts.length], [0, 0, 0]);
// any convex solid: vertices + faces (lists of vertex indices); hidden faces skipped, each lit
const solid = (V, F, col, yaw, o = {}) => {
  const mid = avg(V);
  const toCam = [0, -Math.cos(PITCH), Math.sin(PITCH)];
  for (const f of F) {
    const pts = f.map((i) => V[i]);
    let n = [0, 0, 0];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])];
    }
    if (dot(n, sub(avg(pts), mid)) < 0) n = n.map((v) => -v);
    const len = Math.hypot(...n) || 1;
    n = n.map((v) => v / len);
    if (dot(view(n, yaw), toCam) <= 0.001) continue;
    const lit = 0.7 + 0.4 * Math.max(0, dot(n, LIGHT));
    s.shape(pts.map((p) => P(p, yaw)), { fill: shade(o.face?.(n) ?? col, lit), stroke: INK, width: o.line ?? 1.6, alpha: o.alpha ?? 1, ...flat });
  }
};
const cuboid = (a, b) => {
  const V = [];
  for (let i = 0; i < 8; i++) V.push([i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]]);
  return [V, [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]]];
};
const roofSolid = (x0, y0, x1, y1, z0, z1) => [
  [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, (y0 + y1) / 2, z1], [x1, (y0 + y1) / 2, z1]],
  [[0, 1, 5, 4], [3, 2, 5, 4], [0, 3, 4], [1, 2, 5], [0, 1, 2, 3]],
];
const cylSolid = (cx, cy, z0, z1, r, n = 16) => {
  const V = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    V.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z0], [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z1]);
  }
  const F = [];
  for (let i = 0; i < n; i++) F.push([i * 2, ((i + 1) % n) * 2, ((i + 1) % n) * 2 + 1, i * 2 + 1]);
  F.push(Array.from({ length: n }, (_, i) => i * 2), Array.from({ length: n }, (_, i) => i * 2 + 1));
  return [V, F];
};
const coneSolid = (cx, cy, z0, z1, r, n = 12) => {
  const V = [];
  for (let i = 0; i < n; i++) V.push([cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r, z0]);
  V.push([cx, cy, z1]);
  const F = [];
  for (let i = 0; i < n; i++) F.push([i, (i + 1) % n, n]);
  F.push(Array.from({ length: n }, (_, i) => i));
  return [V, F];
};
// flat things lying on the board (road, pond, shadows)
const decal = (pts, fill, yaw, o = {}) => s.shape(pts.map((p) => P(p, yaw)), { fill, stroke: o.stroke ?? "none", width: o.width ?? 1.4, alpha: o.alpha ?? 1, ...flat });
const disc = (cx, cy, z, rx, ry = rx, n = 24) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * rx, cy + Math.sin((i / n) * Math.PI * 2) * ry, z]);
// objects are queued with their depth and drawn far to near (painter's order)
let queue = [];
const put = (at, draw) => queue.push([at, draw]);
const flush = (yaw) => {
  queue.sort((a, b) => depth(b[0], yaw) - depth(a[0], yaw));
  for (const [, draw] of queue) draw();
  queue = [];
};
// soft contact shadow, pushed away from the light
const shadow = (cx, cy, rx, ry, yaw, a = 0.16) => decal(disc(cx + rx * 0.25, cy + ry * 0.3, 0.6, rx, ry), "rgba(37,48,65," + a + ")", yaw);
// ---- the town on its board (world units: board x,y -300..300, top at z 0) ----
const ROAD = [[-120, -120], [-20, -120], [40, -60], [40, 60], [100, 120], [160, 120]];
const along = (k) => {
  const segs = ROAD.slice(1).map((p, i) => [ROAD[i], p, Math.hypot(p[0] - ROAD[i][0], p[1] - ROAD[i][1])]);
  let d = k * segs.reduce((m, sg) => m + sg[2], 0);
  for (const [a, b, l] of segs) {
    if (d <= l) return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l];
    d -= l;
  }
  return ROAD[ROAD.length - 1];
};
const house = (x, y, w, d, h, wall, roof, yaw, lift = 0) => {
  const z = lift;
  shadow(x, y, w * 0.62, d * 0.62, yaw);
  put([x, y, h / 2 + z], () => {
    const [V, F] = cuboid([x - w / 2, y - d / 2, z], [x + w / 2, y + d / 2, z + h]);
    solid(V, F, wall, yaw);
    const [RV, RF] = roofSolid(x - w / 2 - 6, y - d / 2 - 6, x + w / 2 + 6, y + d / 2 + 6, z + h, z + h + d * 0.55);
    solid(RV, RF, roof, yaw);
    decal([[x - 9, y - d / 2 - 0.5, z], [x + 9, y - d / 2 - 0.5, z], [x + 9, y - d / 2 - 0.5, z + 26], [x - 9, y - d / 2 - 0.5, z + 26]], INK, yaw);
  });
};
const tree = (x, y, h, yaw, k = 1) => {
  if (k <= 0) return;
  shadow(x, y, 18 * k, 18 * k, yaw);
  put([x, y, h * 0.5], () => {
    const [TV, TF] = cylSolid(x, y, 0, h * 0.35 * k, 5, 8);
    solid(TV, TF, "#9c6b43", yaw, { line: 1.2 });
    const [CV, CF] = coneSolid(x, y, h * 0.25 * k, h * k, 22 * k, 10);
    solid(CV, CF, "#5fb376", yaw);
  });
};
const coin = (x, y, z, yaw) => put([x, y, z + 3], () => {
  const [V, F] = cylSolid(x, y, z, z + 5, 11, 14);
  solid(V, F, GOLD, yaw, { line: 1.2 });
});
// st: grow 0..1 (town builds in), flow 0..1 (coins leaving), bars 0..1, stack 0..1, extra 0..1 (new house)
const world = (st, yaw) => {
  // the board: grass top, earth sides
  const [BV, BF] = cuboid([-300, -300, -34], [300, 300, 0]);
  solid(BV, BF, "#cdb08a", yaw, { face: (n) => (n[2] > 0.9 ? "#bfe6b8" : "#cdb08a") });
  // pond and road
  decal(disc(-170, 150, 0.4, 80, 55), "#9fd3ee", yaw, { stroke: INK });
  decal(disc(-170, 150, 0.5, 52, 32), "#bde3f5", yaw);
  for (let i = 1; i < ROAD.length; i++) {
    const [a, b] = [ROAD[i - 1], ROAD[i]];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / L) * 17, ny = ((b[0] - a[0]) / L) * 17;
    decal([[a[0] + nx, a[1] + ny, 0.3], [b[0] + nx, b[1] + ny, 0.3], [b[0] - nx, b[1] - ny, 0.3], [a[0] - nx, a[1] - ny, 0.3]], "#efe7d6", yaw);
  }
  const g = (i) => s.clamp((st.grow ?? 1) * 1.6 - i * 0.12, 0, 1);
  const drop = (i) => (1 - s.ease.out(g(i))) * 140;
  // home (your wallet), the coffee shop, trees
  if (g(0) > 0) house(-170, -150, 110, 80, 62, "#fff6e8", CORAL, yaw, drop(0));
  if (g(1) > 0) {
    shadow(200, 150, 70, 60, yaw);
    put([200, 150, 40 + drop(1)], () => {
      const z = drop(1);
      const [V, F] = cuboid([150, 100, z], [250, 200, z + 74]);
      solid(V, F, "#9fd8d2", yaw);
      const [AV, AF] = cuboid([146, 96, z + 74], [254, 204, z + 82]);
      solid(AV, AF, TEAL, yaw);
      for (let i = 0; i < 5; i++) decal([[152 + i * 20, 99.4, z + 44], [162 + i * 20, 99.4, z + 44], [162 + i * 20, 99.4, z + 60], [152 + i * 20, 99.4, z + 60]], i % 2 ? WH : CORAL, yaw);
    });
  }
  [[-250, 20, 70], [-60, 230, 84], [250, -40, 76], [120, -230, 66], [-250, -250, 60]].forEach(([x, y, h], i) => tree(x, y, h, yaw, g(2 + i * 0.4)));
  // coins rolling from home to the shop
  const fl = st.flow ?? 0;
  if (fl > 0) for (let i = 0; i < 6; i++) {
    const k = (s.t * 0.45 + i / 6) % 1;
    if (k < fl) { const [x, y] = along(k); coin(x, y, 2 + Math.abs(Math.sin(k * 30)) * 6, yaw); }
  }
  // twelve months as 3D bars along the front edge
  const br = st.bars ?? 0;
  if (br > 0) for (let m = 0; m < 12; m++) {
    const h = 14 + m * 9.5 * s.ease.out(s.clamp(br * 1.5 - m * 0.04, 0, 1));
    const x = -250 + m * 44;
    put([x, -262, h / 2], () => {
      const [V, F] = cuboid([x - 15, -276, 0], [x + 15, -248, h]);
      solid(V, F, m === 11 ? CORAL : "#f7b2ad", yaw, { line: 1.3 });
    });
  }
  // the savings stack next to home, and a new house once it's big enough
  const sk = st.stack ?? 0;
  for (let i = 0; i < Math.floor(sk * 14); i++) coin(-90, -190, i * 5.2, yaw);
  const ex = st.extra ?? 0;
  if (ex > 0) house(-30, -230, 90, 66, 52, "#eef6ff", SKY, yaw, (1 - s.ease.out(ex)) * 160);
  flush(yaw);
};
// draw the world through a camera { x, y, z, yaw }: board point aimed at screen (360, 640)
const shoot = (cam, st) => {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 250, 720, 624);
  ctx.clip();
  s.group({ x: 360 - cam.x * cam.z, y: 640 - cam.y * cam.z, scale: cam.z }, () => world(st, cam.yaw));
  ctx.restore();
};
const toScreen = (cam, p) => {
  const [x, y] = P(p, cam.yaw);
  return [360 + (x - cam.x) * cam.z, 640 + (y - cam.y) * cam.z];
};
const aim = (p, z, yaw) => {
  const [x, y] = P(p, yaw);
  return { x, y, z, yaw };
};
// camera from a to b over [t0, t1]; it ends exactly on b, where the next scene's camera starts
const move = (a, b, t0 = 0, t1 = s.dur) => {
  const k = (s.t - t0) / (t1 - t0);
  return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k), yaw: mix(a.yaw, b.yaw, k) };
};
const CAM_TOWN = aim([0, 0, 0], 0.92, -0.75);
const CAM_ROAD = aim([10, -10, 20], 1.25, -0.45);
const CAM_BARS = aim([0, -150, 40], 0.92, -0.2);
const CAM_HOME = aim([-110, -170, 40], 1.4, -0.55);`;
var ds = () => `${ls}
// kamera: CAM_TOWN -> CAM_ROAD (koin menggelinding keluar ke kedai kopi)
chapter(2, 4, "Bocor kecil");
const cam = move(CAM_TOWN, CAM_ROAD, 0.1, 1.5);
const flow = s.clamp((s.t - 0.4) / 0.6, 0, 1);
shoot(cam, { flow });
card(60, 760, "JAJAN KOPI / HARI", "Rp 25.000", "", CORAL, 1.2);
const [sx, sy] = toScreen(cam, [200, 150, 110]);
s.tag("KEDAI KOPI", sx, sy - 20, { size: 19, fill: TEAL, draw: s.at(0.8, 0.3) });
for (let i = 0; i < 5; i++) s.sfx("coin", 0.6 + i * 0.35, 0.4);`;
var fs = () => `${ls}
// kamera: CAM_ROAD -> CAM_BARS (dua belas batang bulan tumbuh dari tepi papan)
chapter(3, 4, "Kalau dihitung");
const cam = move(CAM_ROAD, CAM_BARS, 0.1, 1.3);
const bars = s.clamp((s.t - 0.7) / 1.4, 0, 1);
shoot(cam, { flow: 1, bars });
card(370, 262, "SETAHUN", "Rp " + num(9125000 * s.ease.out(bars)), "365 x Rp 25.000", CORAL, 0.8);
const [bx, by] = toScreen(cam, [234, -262, 130]);
s.tag("DES", bx, by, { size: 17, fill: CORAL, draw: s.at(2.1, 0.3) });
s.sfx("rise", 0.8, 0.4);
s.sfx("cash", 2.1, 0.5);`;
var ms = `const WH = "#f6f3ff", MU = "#a79fc4", LILAC = "#b197fc", ICE = "#8ce0ff", PINK = "#ff8fc7", PEACH = "#ffb38a";
const HEAD = '"Bricolage Grotesque", "Arial Black", sans-serif', BODY = '"Plus Jakarta Sans", "Segoe UI", sans-serif';
const flat = { wobble: 0, hatch: false };
// slow aurora ribbons behind everything: warm = the old way (peach/pink), else lilac/ice
const aurora = (warm = 0) => {
  ctx.save();
  const blobs = [[160, 380, 340, warm > 0.5 ? PEACH : LILAC], [560, 620, 380, warm > 0.5 ? PINK : ICE], [300, 900, 300, warm > 0.5 ? PEACH : LILAC]];
  blobs.forEach(([x, y, r, col], i) => {
    const cx = x + Math.sin(s.t * 0.4 + i * 2) * 60, cy = y + Math.cos(s.t * 0.3 + i) * 40;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, col + "40");
    g.addColorStop(1, col + "00");
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  });
  ctx.restore();
};
// a frosted glass card: translucent fill, a hairline border, a bright top edge and a soft drop shadow
const glass = (x, y, w, h, o = {}) => {
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(o.rotate ?? 0);
  ctx.scale(o.scale ?? 1, o.scale ?? 1);
  ctx.translate(-w / 2, -h / 2);
  const r = o.r ?? 22;
  // a soft drop shadow from two offset layers (a blurred shadow costs far more per frame)
  ctx.fillStyle = "rgba(8,3,24,0.22)";
  ctx.beginPath();
  ctx.roundRect(-4, 8, w + 8, h + 10, r + 4);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(0, 5, w, h + 4, r);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, r);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(255,255,255,0.16)");
  g.addColorStop(1, "rgba(255,255,255,0.06)");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = o.edge ?? "rgba(255,255,255,0.24)";
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(r, 1.5);
  ctx.lineTo(w - r, 1.5);
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.stroke();
  o.inside?.();
  ctx.restore();
};
const txt = (str, x, y, size, col, o = {}) => {
  ctx.font = (o.weight ?? 700) + " " + size + "px " + (o.font ?? BODY);
  ctx.textAlign = o.align ?? "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = col;
  ctx.fillText(str, x, y);
};
// small spaced capitals above the headline
const kicker = (str, col, y = 150) => {
  const k = s.at(0, 0.4);
  ctx.save();
  ctx.globalAlpha = k;
  ctx.letterSpacing = "4px";
  txt(str, 60, y, 18, col, { weight: 800 });
  ctx.restore();
};
// the headline: a white word, then key words filled with a gradient and a soft glow
const headline = (a, b, c1, c2, y = 222) => {
  const k = s.at(0.05, 0.5);
  ctx.save();
  ctx.globalAlpha = k;
  ctx.font = "800 70px " + HEAD;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  const dy = (1 - k) * 20;
  ctx.fillStyle = WH;
  ctx.fillText(a, 58, y + dy);
  const w = a ? ctx.measureText(a + " ").width : 0;
  const bw = ctx.measureText(b).width;
  const g = ctx.createLinearGradient(58 + w, 0, 58 + w + bw, 0);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.shadowColor = c1;
  ctx.shadowBlur = 14;
  ctx.fillStyle = g;
  if (58 + w + bw < 680) ctx.fillText(b, 58 + w, y + dy);
  else ctx.fillText(b, 58, y + 78 + dy);
  ctx.restore();
};
// a task card: coloured icon tile, a label, an optional badge count
const task = (x, y, label, col, o = {}) => glass(x, y, 300, 84, { ...o, inside: () => {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.roundRect(18, 18, 48, 48, 14);
  ctx.fill();
  txt(label, 82, 42, 24, WH);
  if (o.badge) {
    ctx.fillStyle = PEACH;
    ctx.beginPath();
    ctx.arc(286, 12, 15, 0, Math.PI * 2);
    ctx.fill();
    txt(String(o.badge), 286, 13, 16, "#2a1430", { weight: 800, align: "center" });
  }
} });`;
var gs = () => `${ms}
aurora(0);
kicker("CARA BARU", ICE);
headline("Satu", "kebiasaan.", LILAC, ICE);
// the scattered cards fly to the middle and fold into one glowing card
const from = [[70, 360, -0.08], [360, 410, 0.07], [40, 520, 0.05], [330, 600, -0.06], [110, 690, 0.09]];
const m = s.ease.inOut(s.clamp((s.t - 0.3) / 0.8, 0, 1));
if (m < 1) from.forEach(([x, y, rot], i) => {
  task(x + (210 - x) * m, y + (520 - y) * m, "", ["#7c6cf0", "#ff8fc7", "#ffb38a", "#55c2a8", "#8ce0ff"][i], { rotate: rot * (1 - m), alpha: 1 - m * 0.6 });
});
const k = s.pop(1.0, 0.5);
if (k > 0) {
  glass(90, 430, 540, 230, { scale: k, edge: "rgba(177,151,252,0.8)", inside: () => {
    const g = ctx.createLinearGradient(0, 0, 540, 0);
    g.addColorStop(0, LILAC);
    g.addColorStop(1, ICE);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(28, 30, 64, 64, 18);
    ctx.fill();
    txt("Rencana 1 halaman", 112, 50, 30, WH, { weight: 800 });
    txt("semua tugas di satu tempat", 112, 84, 20, MU, { weight: 600 });
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = "rgba(255,255,255," + (0.14 - i * 0.03) + ")";
      ctx.beginPath();
      ctx.roundRect(28, 124 + i * 30, 480 - i * 110, 14, 7);
      ctx.fill();
    }
  } });
  s.sparkle(600, 430, 30 * k, { stroke: ICE, width: 3 });
}
s.sfx("swish", 0.3, 0.5);
s.sfx("magic", 1.0, 0.5);`;
var _s = () => `${ms}
aurora(0);
kicker("CUKUP INI", LILAC);
headline("Tiga", "langkah.", ICE, LILAC);
// a vertical timeline: the line grows, each node lights up and its card slides in
const steps = [["Tulis satu target", "1 kalimat, jangan lebih"], ["Kerjakan 25 menit", "HP dijauhkan dulu"], ["Centang & istirahat", "rasakan selesainya"]];
const grow = s.ease.inOut(s.clamp((s.t - 0.2) / 1.6, 0, 1));
ctx.save();
ctx.strokeStyle = "rgba(255,255,255,0.18)";
ctx.lineWidth = 4;
ctx.beginPath();
ctx.moveTo(110, 380);
ctx.lineTo(110, 780);
ctx.stroke();
const lg = ctx.createLinearGradient(0, 380, 0, 780);
lg.addColorStop(0, ICE);
lg.addColorStop(1, LILAC);
ctx.strokeStyle = lg;
ctx.shadowColor = LILAC;
ctx.shadowBlur = 14;
ctx.beginPath();
ctx.moveTo(110, 380);
ctx.lineTo(110, 380 + 400 * grow);
ctx.stroke();
ctx.restore();
steps.forEach(([a, b], i) => {
  const y = 410 + i * 170, on = s.at(0.35 + i * 0.5, 0.35);
  ctx.save();
  ctx.shadowColor = ICE;
  ctx.shadowBlur = 20 * on;
  ctx.fillStyle = on > 0.5 ? ICE : "#3b3158";
  ctx.beginPath();
  ctx.arc(110, y, 14 + 4 * on, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (on > 0) glass(160 + (1 - on) * 40, y - 58, 500, 116, { alpha: on, inside: () => {
    ctx.save();
    ctx.letterSpacing = "3px";
    txt("LANGKAH " + (i + 1), 26, 32, 15, ICE, { weight: 800 });
    ctx.restore();
    txt(a, 26, 66, 28, WH, { weight: 800 });
    txt(b, 26, 96, 19, MU, { weight: 600 });
  } });
});
for (let i = 0; i < 3; i++) s.sfx("blip", 0.4 + i * 0.5, 0.4, 1 + i * 0.15);`;
var ys = `const MOON = "#dfeee8", JADE = "#7fe3c0", ROSE = "#ff8fa3", DIM = "#6f9a93";
const HEAD = '"Playfair Display", Georgia, serif';
// the far sky: tiny stars breathing slowly
const sky = (n = 44) => {
  ctx.save();
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = 0.1 + 0.22 * (0.5 + 0.5 * Math.sin(s.t * 1.3 + i * 1.7));
    ctx.fillStyle = MOON;
    ctx.fillRect(s.rand(i) * 720, 40 + s.rand(i + 60) * 800, 2.4, 2.4);
  }
  ctx.restore();
};
// one star: a soft halo and a bright core, k = 0..1 as it appears
const star = (x, y, r, c, k = 1) => {
  if (k <= 0) return;
  ctx.save();
  ctx.fillStyle = c;
  ctx.globalAlpha *= 0.16;
  ctx.beginPath(); ctx.arc(x, y, Math.min(r * 3.2, r + 11) * k, 0, 7); ctx.fill();
  ctx.globalAlpha /= 0.16;
  ctx.beginPath(); ctx.arc(x, y, r * k, 0, 7); ctx.fill();
  ctx.restore();
};
const link = (a, b, c, k = 1, w = 2) => {
  if (k <= 0) return;
  ctx.save();
  ctx.strokeStyle = c; ctx.globalAlpha *= 0.6; ctx.lineWidth = w; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); ctx.stroke();
  ctx.restore();
};
// a constellation: stars light up in order from t0, a line draws once both its stars are lit
const rasi = (pts, links, t0, gap = 0.1, c = MOON) => {
  links.forEach(([a, b]) => link(pts[a], pts[b], c, s.at(t0 + Math.max(a, b) * gap, 0.25)));
  pts.forEach((p, i) => star(p[0], p[1], p[2] ?? 5, c, s.pop(t0 + i * gap, 0.3)));
};
// a person as a constellation, feet at (x, y): the head is the biggest star
const POSES = {
  stand: [[0, -196, 9], [0, -160], [-34, -110], [34, -110], [0, -86], [-20, -42], [20, -42], [-24, 0], [24, 0]],
  reach: [[0, -196, 9], [0, -160], [-30, -112], [36, -218], [0, -86], [-20, -42], [20, -42], [-24, 0], [24, 0]],
  // side on, hugging one raised knee with the head bowed (both arms and both legs overlap)
  sit: [[34, -122, 9], [0, -100], [50, -60], [50, -60], [-32, -6], [62, -72], [62, -72], [78, 0], [78, 0]],
};
const BODY = [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [4, 6], [5, 7], [6, 8]];
const person = (x, y, k, pose, t0, c = MOON, gap = 0.05) =>
  rasi(POSES[pose].map(([a, b, r]) => [x + a * k, y + b * k, (r ?? 4.5) * Math.max(k, 0.7)]), BODY, t0, gap, c);
const word = (str, x, y, size, c, a = 1) => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a; ctx.font = "900 " + size + 'px ' + HEAD; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  ctx.fillText(str, x, y);
  ctx.restore();
};`;
var bs = () => `${ys}
// a seated figure under a sky of stars that stay unconnected; one rose star fades away
sky();
const far = [[150, 250], [290, 180], [430, 280], [570, 200], [510, 420], [200, 410]];
far.forEach((p, i) => star(p[0], p[1], 4, DIM, s.pop(0.1 + i * 0.08, 0.3)));
person(330, 720, 1.5, "sit", 0.5);
const fall = s.at(1.5, 1.2);
star(s.lerp(430, 470, fall), s.lerp(350, 560, fall), 7, ROSE, s.pop(1.2, 0.3) * (1 - fall));
word("sia-sia?", 360, 110, 54, ROSE, s.at(2.0, 0.5));
s.sfx("tick", 0.5, 0.3);
s.sfx("swish", 1.5, 0.3);`;
var Cs = () => `${ys}
// every star joins up at last: a mountain, a path to its top and a bright star at the summit
sky();
const m = [[170, 790], [290, 600], [350, 650], [440, 330], [530, 570], [590, 510], [690, 790]];
rasi(m, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]], 0.1, 0.13);
const path = [[230, 790], [340, 750], [410, 690], [380, 610], [440, 530], [425, 430], [440, 330]];
rasi(path, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]], 1.0, 0.14, JADE);
person(96, 790, 0.72, "stand", 0.7, JADE, 0.02);
const top = s.pop(2.0, 0.4);
star(440, 330, 12, JADE, top);
s.burst(440, 330, 90, { draw: s.at(2.0, 0.6), count: 10, stroke: JADE });
word("tersambung", 360, 170, 58, JADE, s.at(2.05, 0.5));
s.sfx("sparkle", 2.0, 0.5);`;
var ws = `const GRN = "#0d4a3c", DGRN = "#072c23", SAL = "#ff8c69", DSAL = "#d8653f", CRM = "#fff1dc";
const HEAD = '"Archivo Black", "Arial Black", sans-serif';
// the edge runs from (0, a) to (720, b); side = 0 is above it, 1 below it
const side = (a, b, which) => {
  ctx.beginPath();
  if (which === 0) { ctx.moveTo(0, 0); ctx.lineTo(720, 0); ctx.lineTo(720, b); ctx.lineTo(0, a); }
  else { ctx.moveTo(0, a); ctx.lineTo(720, b); ctx.lineTo(720, 1280); ctx.lineTo(0, 1280); }
  ctx.closePath();
};
const field = (a, b) => {
  ctx.save();
  side(a, b, 0); ctx.fillStyle = GRN; ctx.fill();
  side(a, b, 1); ctx.fillStyle = SAL; ctx.fill();
  ctx.restore();
};
// paints twice, each clipped to one side: main/shade are that side's opposite colours
const both = (a, b, paint) => {
  ctx.save(); side(a, b, 0); ctx.clip(); paint(SAL, DSAL, GRN); ctx.restore();
  ctx.save(); side(a, b, 1); ctx.clip(); paint(GRN, DGRN, SAL); ctx.restore();
};
// a flat slab with a thick side below it
const slab = (x, y, w, h, c, shade, d = 14, r = 16) => {
  ctx.fillStyle = shade; ctx.beginPath(); ctx.roundRect(x, y + d, w, h, r); ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
};
const disc = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
const word = (str, x, y, size, c, o = {}) => {
  ctx.font = "400 " + size + "px " + HEAD; ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  ctx.fillText(str, x, y);
};`;
var Ts = () => `${ws}
// a coin drops through the edge, flipping colour as it crosses, and rolls out of the frame
const tilt = s.ease.inOut(s.clamp(s.t / 0.5, 0, 1));
const a = s.lerp(120, 300, tilt), b = s.lerp(120, 520, tilt);
field(a, b);
const fall = s.clamp((s.t - 0.3) / 0.8, 0, 1);
const roll = s.ease.inOut(s.clamp((s.t - 1.6) / 1.1, 0, 1));
const y = s.lerp(-110, 660, fall * fall) - Math.abs(Math.sin(s.clamp((s.t - 1.1) / 0.5, 0, 1) * Math.PI)) * 90;
const x = s.lerp(360, 900, roll);
both(a, b, (main, shade, back) => {
  disc(x, y + 12, 104, shade);
  disc(x, y, 104, main);
  disc(x, y, 70, back);
  word("Rp", x, y + 2, 52, main);
});
ctx.save();
ctx.globalAlpha *= s.at(1.3, 0.3);
word("LEWAT", 360, 180, 76, CRM);
ctx.restore();
s.sfx("whoosh", 0.3, 0.4);
s.sfx("thud", 1.1, 0.5);
s.sfx("whoosh", 1.6, 0.3);`;
var Es = () => `${ws}
// the edge rises like water inside a jar: everything under it turns to the other colours
const lift = s.ease.inOut(s.clamp((s.t - 0.5) / 1.8, 0, 1));
const a = s.lerp(820, 450, lift), b = s.lerp(760, 390, lift);
field(a, b);
const e = s.pop(0, 0.5);
ctx.save();
ctx.translate(360, 500); ctx.scale(e, e); ctx.translate(-360, -500);
both(a, b, (main, shade) => {
  ctx.lineWidth = 16; ctx.strokeStyle = main;
  ctx.beginPath(); ctx.roundRect(210, 280, 300, 440, 44); ctx.stroke();
  slab(240, 220, 240, 54, main, shade, 12, 14);
  ctx.fillStyle = main;
  for (let i = 0; i < 4; i++) ctx.fillRect(250, 640 - i * 76, 70 + (i % 2) * 90, 16);
});
ctx.restore();
ctx.save();
ctx.globalAlpha *= s.at(1.7, 0.4);
word("KECIL", 360, 130, 84, CRM);
ctx.restore();
s.sfx("pop", 0.05, 0.4);
s.sfx("whoosh", 0.6, 0.35);`;
var Os = () => `${ws}
// bars grow through the edge while the edge tips upward, and the top bar wears the headline
const tip = s.ease.inOut(s.clamp((s.t - 0.3) / 1.4, 0, 1));
const a = s.lerp(620, 800, tip), b = s.lerp(620, 300, tip);
field(a, b);
const hs = [150, 290, 440, 620];
both(a, b, (main, shade) => {
  hs.forEach((h, i) => {
    const k = s.ease.back(s.clamp((s.t - 0.2 - i * 0.22) / 0.55, 0, 1)), bh = h * k, x = 92 + i * 142;
    slab(x, 790 - bh, 112, bh, main, shade, 14, 12);
  });
});
ctx.save();
ctx.globalAlpha *= s.at(1.6, 0.35);
word("NAIK", 215, 210, 96, CRM);
ctx.restore();
s.sfx("pop", 0.2, 0.3);
s.sfx("pop", 0.42, 0.35);
s.sfx("pop", 0.64, 0.4);
s.sfx("ding", 1.3, 0.5);`;
var ks = `const INK = "#2b1d3f", TEAL = "#0f8b8d", PLUM = "#b23a7a", GOLD = "#f4b41a", MU = "#6d6580", CARD = "#fbfcf5";
const HEAD = '"Bricolage Grotesque", "Arial Black", sans-serif', MONO = '"Space Mono", "Courier New", monospace';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 800) + " " + size + "px " + (o.font ?? HEAD);
  ctx.textAlign = o.align ?? "left"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  ctx.fillText(str, x, y);
};
// the outline of a ticket: notches on both long edges where it would tear (at x = tear)
const outline = (w, h, tear, r = 18) => {
  const n = 15;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  if (tear) { ctx.lineTo(tear - n, 0); ctx.arc(tear, 0, n, Math.PI, 0, true); }
  ctx.lineTo(w - r, 0); ctx.arcTo(w, 0, w, r, r);
  ctx.lineTo(w, h - r); ctx.arcTo(w, h, w - r, h, r);
  if (tear) { ctx.lineTo(tear + n, h); ctx.arc(tear, h, n, 0, Math.PI, true); }
  ctx.lineTo(r, h); ctx.arcTo(0, h, 0, h - r, r);
  ctx.lineTo(0, r); ctx.arcTo(0, 0, r, 0, r);
  ctx.closePath();
};
// a ticket: o.tear = the perforation's x, o.stub = its colour; o.inside draws in local coordinates
const ticket = (x, y, w, h, o = {}) => {
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(o.rotate ?? 0); ctx.scale(o.scale ?? 1, o.scale ?? 1); ctx.translate(-w / 2, -h / 2);
  ctx.save(); ctx.translate(0, 9); outline(w, h, o.tear); ctx.fillStyle = "rgba(43,29,63,0.14)"; ctx.fill(); ctx.restore();
  outline(w, h, o.tear); ctx.fillStyle = o.fill ?? CARD; ctx.fill();
  if (o.tear && o.stub) {
    ctx.save(); outline(w, h, o.tear); ctx.clip(); ctx.fillStyle = o.stub; ctx.fillRect(0, 0, o.tear, h); ctx.restore();
  }
  if (o.tear) {
    ctx.save(); ctx.setLineDash([3, 11]); ctx.lineCap = "round"; ctx.lineWidth = 4; ctx.strokeStyle = o.perf ?? "rgba(43,29,63,0.4)";
    ctx.beginPath(); ctx.moveTo(o.tear, 22); ctx.lineTo(o.tear, h - 22); ctx.stroke(); ctx.restore();
  }
  o.inside?.();
  ctx.restore();
};
// a rubber stamp that slams down from above and stays a little crooked
const stamp = (str, x, y, t0, c, size = 50, rot = -0.14) => {
  const k = s.clamp((s.t - t0) / 0.16, 0, 1);
  if (k <= 0) return;
  const sc = s.lerp(2.3, 1, k * k), hit = s.clamp((s.t - t0 - 0.16) / 0.3, 0, 1);
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc + Math.sin(hit * Math.PI) * 0.05, sc + Math.sin(hit * Math.PI) * 0.05);
  ctx.globalAlpha *= 0.3 + 0.62 * k;
  ctx.font = "800 " + size + "px " + HEAD; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(str).width + 44, h = size + 34;
  ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 7); ctx.stroke();
  ctx.fillStyle = c; ctx.fillText(str, 0, 3);
  ctx.restore();
};
// beads down the left edge: done of n steps are full, the newest pops in at t0
const rail = (n, done, t0 = 0.1) => {
  const y = (i) => 210 + (i * 520) / (n - 1);
  ctx.save();
  ctx.strokeStyle = "rgba(43,29,63,0.25)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(40, y(0)); ctx.lineTo(40, y(n - 1)); ctx.stroke();
  for (let i = 0; i < n; i++) {
    const on = i < done - 1 ? 1 : i === done - 1 ? s.pop(t0, 0.35) : 0;
    ctx.fillStyle = "#e3ead6"; ctx.beginPath(); ctx.arc(40, y(i), 13, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.stroke();
    if (on > 0) { ctx.fillStyle = TEAL; ctx.beginPath(); ctx.arc(40, y(i), 13 * on, 0, 7); ctx.fill(); }
  }
  ctx.restore();
};`;
var As = () => `${ks}
// a big ticket flips into place with the question, then a stamp slams FAILED across it
rail(4, 1);
const e = s.ease.back(s.clamp(s.t / 0.5, 0, 1));
ticket(84, s.lerp(-420, 270, e), 590, 400, {
  rotate: 0.03 * (1 - e) - 0.015,
  tear: 128, stub: PLUM, perf: "#fbfcf5",
  inside: () => {
    ctx.save(); ctx.translate(66, 200); ctx.rotate(-Math.PI / 2); txt("NO. 01", 0, 0, 30, "#fbfcf5", { font: MONO, weight: 700, align: "center" }); ctx.restore();
    txt("TARGET", 164, 70, 26, MU, { font: MONO, weight: 700 });
    txt("Mau", 164, 150, 74, INK);
    txt("nabung", 164, 232, 74, INK);
    txt("tiap bulan", 164, 318, 42, MU, { weight: 700 });
  },
});
stamp("GAGAL", 490, 590, 1.1, PLUM, 54);
s.sfx("whoosh", 0, 0.35);
s.sfx("thud", 1.1, 0.7);`;
var js = () => `${ks}
// three tickets deal in from the right, one under the other, each with its number on the stub
rail(4, 2);
const rows = [["Pisahkan", "rekening", TEAL], ["Otomatis", "tiap gajian", GOLD], ["Lupakan", "sampai 3 bulan", PLUM]];
rows.forEach(([a, b, c], i) => {
  const e = s.ease.back(s.clamp((s.t - 0.1 - i * 0.28) / 0.5, 0, 1));
  ticket(s.lerp(760, 84, e), 200 + i * 196, 590, 172, {
    tear: 118, stub: c, perf: "#fbfcf5",
    inside: () => {
      txt(String(i + 1), 59, 90, 76, i === 1 ? INK : "#fbfcf5", { align: "center" });
      txt(a, 152, 66, 48, INK);
      txt(b, 152, 120, 32, MU, { weight: 700 });
    },
  });
  s.sfx("swish", 0.1 + i * 0.28, 0.4);
});`;
var Ms = () => `${ks}
// the stub is torn along its perforation and falls away with the money that was set aside
rail(4, 3);
const e = s.ease.back(s.clamp(s.t / 0.45, 0, 1));
const pull = s.ease.inOut(s.clamp((s.t - 1.0) / 0.7, 0, 1));
const x0 = s.lerp(760, 84, e), y0 = 300, tear = 210;
// the main part: stays, its left edge now bare
ticket(x0 + tear, y0, 590 - tear, 330, {
  inside: () => {
    txt("GAJI", 36, 70, 26, MU, { font: MONO, weight: 700 });
    txt("Rp4,5jt", 36, 140, 66, INK);
    txt("sisa dipakai", 36, 236, 30, MU, { weight: 700 });
    txt("harian", 36, 276, 30, MU, { weight: 700 });
  },
});
// the stub, torn away to lower left
ticket(x0 + s.lerp(0, -8, pull), y0 + pull * 210, tear, 330, {
  rotate: -0.11 * pull, fill: TEAL,
  inside: () => {
    txt("TABUNG", tear / 2, 70, 24, "#d8f3f0", { font: MONO, weight: 700, align: "center" });
    txt("20%", tear / 2, 158, 62, "#fbfcf5", { align: "center" });
    txt("dulu", tear / 2, 238, 30, "#d8f3f0", { weight: 700, align: "center" });
  },
});
if (pull < 1) {
  ctx.save(); ctx.globalAlpha *= 1 - pull; ctx.setLineDash([3, 11]); ctx.lineCap = "round"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(43,29,63,0.4)";
  ctx.beginPath(); ctx.moveTo(x0 + tear, y0 + 20); ctx.lineTo(x0 + tear, y0 + 310); ctx.stroke(); ctx.restore();
}
txt("Hari gajian", 94, 216, 52, INK);
s.sfx("whoosh", 0, 0.3);
s.sfx("paper", 1.0, 0.8);`;
var Ps = `const NV = "#0b224f", NV2 = "#081a3d", YE = "#fed509", WH = "#f4f7ff", MU = "#8e9bb8", LINE = "rgba(150,180,240,0.3)";
const SANS = '"Poppins", "Segoe UI", sans-serif', MONO = '"Space Mono", "Courier New", monospace';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 700) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "left"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(str, x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
// fades in while rising, from second t0; fn draws in place
const enter = (t0, fn, dy = 16, len = 0.45) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// the step marker: a small yellow square with the number, the step's name beside it
const step = (n, title, t0 = 0, x = 60, y = 380) => enter(t0, () => {
  ctx.fillStyle = YE; ctx.beginPath(); ctx.roundRect(x, y - 18, 36, 36, 7); ctx.fill();
  txt(String(n), x + 18, y + 1, 22, NV2, { align: "center", weight: 800 });
  txt(title, x + 50, y + 1, 26, WH);
});
// a mono caps label in a thin frame; returns its width
const tag = (str, x, y, t0 = 0, c = WH) => {
  ctx.font = "400 15px " + MONO;
  const w = ctx.measureText(str).width + str.length * 2 + 22;
  enter(t0, () => {
    ctx.strokeStyle = "rgba(220,230,255,0.7)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(x, y - 15, w, 30, 3); ctx.stroke();
    txt(str, x + 11, y + 1, 15, c, { font: MONO, weight: 400, spacing: 2 });
  }, 8);
  return w;
};
// a UI card: navy with a thin light edge and a soft shadow (o.fill "#ffffff" for a call to action)
const card = (x, y, w, h, o = {}) => {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.4)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, o.fill ?? "#0e2a5e"); g.addColorStop(1, o.fill ?? NV);
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, o.r ?? 16); ctx.fill();
  ctx.restore();
  if (!o.fill) { ctx.strokeStyle = LINE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, o.r ?? 16); ctx.stroke(); }
};
// a yellow tick in a circle that pops in at t0
const check = (x, y, t0, r = 15) => {
  const k = s.ease.back(s.clamp((s.t - t0) / 0.3, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = YE; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.strokeStyle = NV2; ctx.lineWidth = 3.2; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(-r * 0.42, 0); ctx.lineTo(-r * 0.1, r * 0.32); ctx.lineTo(r * 0.45, -r * 0.3); ctx.stroke();
  ctx.restore();
};
// one row of a checklist card: an icon box, the title, a mono note, ticked at done
const row = (x, y, w, title, note, t0, done) => enter(t0, () => {
  ctx.fillStyle = "rgba(255,255,255,0.04)"; ctx.strokeStyle = LINE; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(x, y, w, 64, 12); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(220,230,255,0.55)"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(x + 16, y + 20, 24, 24, 5); ctx.stroke();
  txt(title, x + 56, y + 25, 21, WH, { weight: 600 });
  txt(note, x + 56, y + 46, 11, MU, { font: MONO, weight: 400, spacing: 1.5 });
  if (done !== undefined) check(x + w - 32, y + 32, done);
}, 14);
// counter tiles 1..n: the first \`filled\` are yellow (the newest pops at t0)
const tiles = (x, y, w, n, filled, t0 = 0) => {
  const gap = 10, tw = (w - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const on = i < filled - 1 ? 1 : i === filled - 1 ? s.clamp((s.t - t0) / 0.2, 0, 1) : 0;
    ctx.fillStyle = NV2; ctx.strokeStyle = "rgba(150,180,240,0.35)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(x + i * (tw + gap), y, tw, 38, 6); ctx.fill(); ctx.stroke();
    if (on > 0) { ctx.save(); ctx.globalAlpha *= on; ctx.fillStyle = YE; ctx.beginPath(); ctx.roundRect(x + i * (tw + gap), y, tw, 38, 6); ctx.fill(); ctx.restore(); }
    txt(String(i + 1), x + i * (tw + gap) + tw / 2, y + 20, 18, on > 0.5 ? NV2 : MU, { align: "center", weight: 700 });
  }
};
// the chapter ruler under the picture: chapter name, tick marks, this chapter in yellow between its neighbours
const ruler = (title, names, at = 1) => {
  const y = 900, mid = 360;
  txt(title, mid, y, 26, WH, { align: "center" });
  ctx.strokeStyle = "rgba(150,180,240,0.35)"; ctx.lineWidth = 1.5;
  for (let x = 54; x <= 666; x += 34) {
    const major = Math.abs(x - mid) % 238 < 1 || Math.abs(x - 122) < 1 || Math.abs(x - 598) < 1;
    ctx.beginPath(); ctx.moveTo(x, y + 40 - (major ? 10 : 4)); ctx.lineTo(x, y + 40 + (major ? 10 : 4)); ctx.stroke();
  }
  ctx.strokeStyle = WH; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(mid, y + 26); ctx.lineTo(mid, y + 54); ctx.stroke();
  const xs = [mid - 238, mid, mid + 238];
  names.forEach((n, i) => n && txt(n, xs[i - at + 1] ?? -99, y + 72, 15, i === at ? YE : "rgba(142,155,184,0.55)", { align: "center", font: MONO, weight: 400 }));
};`;
var Fs = `const GOLD = "#f5c04a", ORANGE = "#f08a3c", PURPLE = "#8a5ad8", TEAL = "#5ad0c0", RED = "#f05a4a", CREAM = "#fff3e0", PANEL = "#2a1c24", MU = "rgba(255,243,224,0.62)";
const SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif', MONO = '"Space Mono", "Courier New", monospace';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 800) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 24, len = 0.45) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// pops in at (x, y) from second t0 with a small tilt that settles; fn draws around 0,0
const pop = (t0, x, y, fn, tilt = -0.08, len = 0.5) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k) + tilt * 0.25); ctx.scale(k, k); fn(k); ctx.restore();
};
// warm light behind the hero object, breathing slowly
const glow = (x, y, r, c = "255,196,110", a = 0.42) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * (1 + s.wave(0.6, 0.04)));
  g.addColorStop(0, "rgba(" + c + "," + a + ")"); g.addColorStop(1, "rgba(" + c + ",0)");
  ctx.fillStyle = g; ctx.fillRect(x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
};
// soft shadow on the floor under an object
const floorShadow = (x, y, w) => {
  ctx.save(); ctx.fillStyle = "rgba(10,4,8,0.35)"; ctx.beginPath(); ctx.ellipse(x, y, w / 2, w * 0.08, 0, 0, 7); ctx.fill(); ctx.restore();
};
// rounded panel: vertical gradient from a lighter top, a thin light rim on top, a soft shadow
const card = (x, y, w, h, o = {}) => {
  const c = o.fill ?? PANEL, r = o.r ?? 18;
  ctx.save();
  ctx.shadowColor = "rgba(10,4,8,0.45)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 14;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, o.top ?? c); g.addColorStop(1, c);
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.strokeStyle = o.rim ?? "rgba(255,230,190,0.28)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x + 1, y + 1, w - 2, h - 2, r); ctx.clip();
  ctx.beginPath(); ctx.moveTo(x + r, y + 1.5); ctx.lineTo(x + w - r, y + 1.5); ctx.stroke(); ctx.restore();
};
// a ticket centred on 0,0: coloured, a notch on each side, a dashed tear line, big number, small label
const ticket = (w, h, c, big, label) => {
  const x = -w / 2, y = -h / 2, n = h * 0.13, r = 14;
  ctx.save();
  ctx.shadowColor = "rgba(10,4,8,0.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, c); g.addColorStop(1, c + "cc");
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, -n); ctx.arc(x + w, 0, n, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, n); ctx.arc(x, 0, n, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.setLineDash([6, 8]); ctx.strokeStyle = "rgba(255,243,224,0.45)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + n + 6, h * 0.16); ctx.lineTo(x + w - n - 6, h * 0.16); ctx.stroke(); ctx.restore();
  txt(big, 0, -h * 0.12, h * 0.36, CREAM);
  txt(label, 0, h * 0.32, h * 0.13, CREAM, { font: MONO, weight: 700, spacing: 2 });
};
// a small pill label (source, topic); o.light: cream pill for the call to action
const chip = (str, x, y, t0 = 0, o = {}) => enter(t0, () => {
  ctx.font = "700 17px " + (o.light ? SANS : MONO);
  const w = ctx.measureText(str).width + 34, cx = o.align === "center" ? x - w / 2 : x;
  ctx.fillStyle = o.light ? CREAM : "rgba(42,28,36,0.9)"; ctx.beginPath(); ctx.roundRect(cx, y - 19, w, 38, 19); ctx.fill();
  if (!o.light) { ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke(); }
  txt(str, cx + w / 2, y + 1, 17, o.light ? PANEL : GOLD, { font: o.light ? SANS : MONO, weight: 700 });
}, 12);
// a teal tick in a circle that pops at t0
const check = (x, y, t0, r = 18, c = TEAL) => pop(t0, x, y, () => {
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.strokeStyle = PANEL; ctx.lineWidth = r * 0.22; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(-r * 0.42, 0); ctx.lineTo(-r * 0.1, r * 0.32); ctx.lineTo(r * 0.45, -r * 0.3); ctx.stroke();
}, 0, 0.3);
// faceless, neckless pill figure standing on (x, y), h tall; o.pose "stand" | "sujud", o.cap, o.hijab
const person = (x, y, h, o = {}) => {
  const c = o.color ?? "#f6eadb", sh = "#cbb9a6", bw = h * 0.3, hr = h * 0.12;
  ctx.save(); ctx.translate(x, y);
  floorShadow(0, 0, h * (o.pose === "sujud" ? 0.95 : 0.55));
  if (o.pose === "sujud") {
    const g = ctx.createLinearGradient(0, -h * 0.3, 0, 0); g.addColorStop(0, c); g.addColorStop(1, sh);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-h * 0.36, -h * 0.3, h * 0.62, h * 0.3, h * 0.15); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(h * 0.3, -hr * 0.95, hr, 0, 7); ctx.fill();
    if (o.cap) { ctx.fillStyle = PANEL; ctx.beginPath(); ctx.arc(h * 0.3, -hr * 0.95, hr, -0.3, Math.PI * 0.55); ctx.fill(); }
  } else {
    const g = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0); g.addColorStop(0, c); g.addColorStop(1, sh);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-bw / 2, -h + hr * 2, bw, h - hr * 2, bw / 2); ctx.fill();
    ctx.fillStyle = o.hijab ? o.hijab : c; ctx.beginPath(); ctx.arc(0, -h + hr, hr, 0, 7); ctx.fill();
    if (o.hijab) { ctx.beginPath(); ctx.moveTo(-hr, -h + hr); ctx.quadraticCurveTo(-bw * 0.7, -h + hr * 3.2, 0, -h + hr * 3.4); ctx.quadraticCurveTo(bw * 0.7, -h + hr * 3.2, hr, -h + hr); ctx.fill(); }
    if (o.cap) { ctx.fillStyle = PANEL; ctx.beginPath(); ctx.roundRect(-hr * 0.8, -h - hr * 0.05, hr * 1.6, hr * 0.7, [hr * 0.5, hr * 0.5, 2, 2]); ctx.fill(); }
  }
  ctx.restore();
};
// HUD counter pill: small mono label, big number that counts up to n from t0
const counter = (label, n, x, y, t0 = 0, c = GOLD) => enter(t0, () => {
  const v = Math.round(n * s.ease.out(s.clamp((s.t - t0) / 0.8, 0, 1)));
  ctx.fillStyle = "rgba(42,28,36,0.92)"; ctx.beginPath(); ctx.roundRect(x, y - 30, 210, 60, 30); ctx.fill();
  txt(label, x + 62, y + 1, 15, MU, { font: MONO, weight: 700, spacing: 2 });
  txt(v, x + 158, y + 1, 32, c);
}, 12);
// the hook title: lines of words that rise in one by one; words named in colors get that colour
const title = (lines, colors = {}, t0 = 0, y = 210, size = 50) => {
  let i = 0;
  lines.forEach((line, li) => {
    const words = line.split(" ");
    ctx.font = "800 " + size + "px " + SANS;
    const sp = ctx.measureText(" ").width, ws = words.map((w) => ctx.measureText(w).width);
    let x = 360 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
    words.forEach((w, wi) => {
      const key = w.replace(/[.,!?:]/g, ""), at = t0 + i++ * 0.09, wx = x;
      enter(at, () => txt(w, wx, y + li * size * 1.15, size, colors[key] ?? CREAM, { align: "left" }), 14, 0.3);
      x += ws[wi] + sp;
    });
  });
};`;
var Is = () => `${Fs}
// the question as a title, two "?" tickets for the two choices pop in, tilted
title(["Baru gajian.", "Bayar utang dulu", "atau nabung dulu?"], { utang: ORANGE, nabung: PURPLE });
glow(360, 640, 330);
pop(0.6, 250, 610, () => ticket(250, 170, ORANGE, "?", "UTANG"), -0.16);
pop(0.85, 480, 660, () => ticket(250, 170, PURPLE, "?", "TABUNG"), 0.14);
floorShadow(365, 950, 420);
s.sfx("pop", 0.6, 0.6);
s.sfx("pop", 0.85, 0.6);`;
var zs = () => `${Fs}
// the plan: a figure on the mat by the dusk window, standing then bowing in relief as the board ticks both, then the CTA
enter(0, () => { card(400, 360, 240, 300, { fill: "#2a1c34", top: "#7a4a5a", r: 10 }); const g = ctx.createLinearGradient(0, 380, 0, 640); g.addColorStop(0, "#5b3f7a"); g.addColorStop(1, "#f5a05a"); ctx.fillStyle = g; ctx.fillRect(416, 376, 208, 268); ctx.fillStyle = "#2a1c34"; ctx.fillRect(516, 376, 8, 268); ctx.fillRect(416, 506, 208, 8); });
glow(520, 560, 300, "255,170,110", 0.35);
ctx.save(); ctx.fillStyle = "#3f7a4f"; ctx.beginPath(); ctx.moveTo(230, 900); ctx.lineTo(470, 900); ctx.lineTo(500, 960); ctx.lineTo(200, 960); ctx.closePath(); ctx.fill(); ctx.restore();
person(350, 930, 330, { cap: true, pose: s.t < 1.3 ? "stand" : "sujud" });
enter(0.2, () => { card(70, 330, 270, 170); txt("01 UTANG", 90, 385, 30, CREAM, { align: "left" }); txt("02 TABUNG", 90, 445, 30, CREAM, { align: "left" }); });
check(300, 385, 0.7);
check(300, 445, 1.5);
chip("Simpan buat gajian nanti", 360, 200, 1.8, { light: true, align: "center" });
s.sfx("correct", 0.7, 0.5);
s.sfx("correct", 1.5, 0.5);
s.sfx("pop", 1.8, 0.5);`;
var Bs = `const GOLD = "#e8c978", GOLD2 = "#fff1c4", CORAL = "#e8705f", CREAM = "#f6ecd8", INK = "#10163a", PANEL = "#171d4c", MU = "rgba(246,236,216,0.6)";
const SERIF = '"Playfair Display", Georgia, "Times New Roman", serif', SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif', MONO = '"Space Mono", "Courier New", monospace';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.it ? "italic " : "") + (o.weight ?? 700) + " " + size + "px " + (o.font ?? SERIF);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 20, len = 0.5) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// settles in at (x, y) from second t0 with a small tilt; fn draws around 0,0
const pop = (t0, x, y, fn, tilt = -0.06, len = 0.6) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k)); ctx.scale(k, k); ctx.globalAlpha *= s.clamp(k * 1.6, 0, 1); fn(k); ctx.restore();
};
// soft light that breathes slowly
const glow = (x, y, r, c = "232,201,120", a = 0.3) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * (1 + s.wave(0.5, 0.04)));
  g.addColorStop(0, "rgba(" + c + "," + a + ")"); g.addColorStop(1, "rgba(" + c + ",0)");
  ctx.fillStyle = g; ctx.fillRect(x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
};
// four-point sparkle
const sparkle = (x, y, r, a = 0.9) => {
  ctx.save(); ctx.fillStyle = "rgba(255,241,196," + a + ")"; ctx.beginPath(); ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); ctx.restore();
};
// a few motes drifting up through the scene
const dust = (n = 14) => {
  for (let i = 0; i < n; i++) {
    const x = (i * 173 + 40) % 700 + 10 + s.wave(0.2 + i * 0.01, 8), y = 940 - ((i * 311 + s.t * (10 + (i % 5) * 5)) % 800);
    ctx.fillStyle = "rgba(255,236,190," + (0.18 + 0.22 * Math.abs(Math.sin(s.t * 0.8 + i))).toFixed(2) + ")";
    ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * 0.7, 0, 7); ctx.fill();
  }
};
// points helpers: shapes are polylines so a drawing line can grow to any fraction of them
const bez = (a, b, c, d, n = 22) => {
  const r = [];
  for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; r.push([v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]); }
  return r;
};
const archPts = (cx, top, w, h) => {
  const l = cx - w / 2, r = cx + w / 2, sy = top + w * 0.55, b = top + h;
  return [[l, b], [l, sy], ...bez([l, sy], [l, top + w * 0.22], [cx - w * 0.2, top + w * 0.12], [cx, top]), ...bez([cx, top], [cx + w * 0.2, top + w * 0.12], [r, top + w * 0.22], [r, sy]), [r, b]];
};
const ringPts = (cx, cy, r, n = 72) => {
  const a = [];
  for (let i = 0; i <= n; i++) { const th = -Math.PI / 2 + (i / n) * Math.PI * 2; a.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r]); }
  return a;
};
// a thin gold line that draws itself along pts up to fraction p, with a glow and a bright head
const trace = (pts, p, o = {}) => {
  if (p <= 0) return;
  const seg = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  let left = tot * Math.min(1, p), hx = pts[0][0], hy = pts[0][1];
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = o.c ?? GOLD; ctx.lineWidth = o.w ?? 3;
  if (o.blur !== 0) { ctx.shadowColor = o.glow ?? "rgba(232,201,120,0.85)"; ctx.shadowBlur = o.blur ?? 14; }
  ctx.beginPath(); ctx.moveTo(hx, hy);
  for (let i = 0; i < seg.length && left > 0; i++) {
    const k = Math.min(1, left / (seg[i] || 1));
    hx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k; hy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k;
    ctx.lineTo(hx, hy); left -= seg[i];
  }
  ctx.stroke(); ctx.restore();
  if (o.head && p < 1) { glow(hx, hy, 30, "255,241,196", 0.7); ctx.fillStyle = GOLD2; ctx.beginPath(); ctx.arc(hx, hy, 5, 0, 7); ctx.fill(); }
};
// small spaced capitals with hairlines to each side
const lab = (str, x, y, t0 = 0, c = GOLD) => enter(t0, () => {
  txt(str, x, y, 16, c, { font: SANS, weight: 700, spacing: 5 });
  const w = str.length * 11.5 + 30;
  ctx.fillStyle = c; ctx.globalAlpha *= 0.5; ctx.fillRect(x - w / 2 - 70, y, 50, 1.5); ctx.fillRect(x + w / 2 + 20, y, 50, 1.5);
}, 10);
// the hook / quote text: words rise in one by one; words named in hot get that colour and lean
const title = (lines, hot = {}, t0 = 0.2, y = 290, size = 62, all = false) => {
  let i = 0;
  lines.forEach((line, li) => {
    const words = line.split(" "), fnt = (w) => (all || hot[w.replace(/[.,!?]/g, "")] ? "italic " : "") + (all ? 600 : 800) + " " + size + "px " + SERIF;
    ctx.font = "800 " + size + "px " + SERIF;
    const sp = ctx.measureText(" ").width, ws = words.map((w) => { ctx.font = fnt(w); return ctx.measureText(w).width; });
    let x = 360 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
    words.forEach((w, wi) => {
      const at = t0 + i++ * 0.11, wx = x, key = w.replace(/[.,!?]/g, "");
      enter(at, () => txt(w, wx, y + li * size * 1.22, size, hot[key] ?? CREAM, { align: "left", it: all || !!hot[key], weight: all ? 600 : 800 }), 14, 0.35);
      x += ws[wi] + sp;
    });
  });
};
// small outlined pill (source, topic); o.light: cream pill
const chip = (str, x, y, t0 = 0, o = {}) => enter(t0, () => {
  ctx.font = "700 14px " + SANS;
  const w = ctx.measureText(str).width + str.length * 2.6 + 40;
  ctx.fillStyle = o.light ? CREAM : "rgba(23,29,76,0.85)"; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 20, w, 40, 20); ctx.fill();
  if (!o.light) { ctx.strokeStyle = "rgba(232,201,120,0.7)"; ctx.lineWidth = 1.5; ctx.stroke(); }
  txt(str, x, y + 1, 14, o.light ? INK : GOLD, { font: SANS, weight: 700, spacing: 2.6 });
}, 10);
// rounded dark panel with a faint gold rim
const card = (x, y, w, h, o = {}) => {
  ctx.save(); ctx.shadowColor = "rgba(0,0,10,0.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.top ?? "#1e2660"); g.addColorStop(1, o.fill ?? PANEL);
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, o.r ?? 20); ctx.fill(); ctx.restore();
  ctx.save(); ctx.strokeStyle = "rgba(232,201,120,0.3)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, o.r ?? 20); ctx.stroke(); ctx.restore();
};
// a gold tick in a ring that pops at t0
const check = (x, y, t0, r = 16) => pop(t0, x, y, () => {
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.shadowColor = "rgba(232,201,120,0.8)"; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-r * 0.4, 0); ctx.lineTo(-r * 0.1, r * 0.32); ctx.lineTo(r * 0.45, -r * 0.3); ctx.stroke();
}, 0, 0.35);
// ink stamp that slams down at t0, tilted
const stamp = (str, x, y, t0, c = CORAL) => {
  const k = s.ease.out(s.clamp((s.t - t0) / 0.22, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.2); ctx.scale(1 + (1 - k) * 0.7, 1 + (1 - k) * 0.7); ctx.globalAlpha *= k * 0.92;
  ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-150, -46, 300, 92, 14); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-141, -37, 282, 74, 9); ctx.stroke();
  txt(str, 0, 2, 44, c, { font: SANS, weight: 800, spacing: 5 }); ctx.restore();
};`;
var Vs = () => `${Bs}
// hook: label, serif title with the key word in coral italic, a gauge ring that fills with anger
lab("RENUNGAN SABAR", 360, 170, 0);
title(["Macet bikin", "emosi naik."], { emosi: CORAL }, 0.25, 290, 62);
glow(360, 600, 280, "232,112,95", 0.22);
trace(ringPts(360, 600, 205), s.ease.inOut(s.clamp(s.t / 1.4, 0, 1)), { w: 1.5, blur: 0, c: "rgba(232,201,120,0.4)" });
ctx.save(); ctx.strokeStyle = "rgba(246,236,216,0.1)"; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(360, 600, 150, 0, 7); ctx.stroke(); ctx.restore();
const gp = s.ease.out(s.clamp((s.t - 0.6) / 1.8, 0, 1));
trace(ringPts(360, 600, 150), gp * 0.87, { c: CORAL, w: 12, glow: "rgba(232,112,95,0.8)", blur: 20, head: true });
enter(0.6, () => { txt(Math.round(87 * gp), 345, 586, 118, CREAM, { weight: 800 }); txt("%", 462, 610, 40, CORAL, { weight: 700 }); txt("TEGANGAN EMOSI", 360, 690, 15, MU, { font: SANS, weight: 700, spacing: 4 }); });
sparkle(150, 560, 12, 0.7); sparkle(596, 730, 9, 0.6);
dust();
s.sfx("rise", 0.6, 0.4);
s.sfx("tick", 1.4, 0.4);`;
var Ws = () => `${Bs}
// breathing: a ring draws and a counter climbs to 10, three ticks appear, then a sun blooms and the scene turns cream
const bp = s.clamp((s.t - 0.1) / 1.5, 0, 1), k = s.ease.inOut(s.clamp((s.t - 1.5) / 0.8, 0, 1));
glow(360, 540, 250 + s.wave(0.5, 14), "232,201,120", 0.26);
trace(ringPts(360, 540, 200), s.ease.inOut(bp), { w: 3.5, head: true });
trace(ringPts(360, 540, 170), s.ease.inOut(s.clamp(bp * 1.1, 0, 1)), { w: 1.2, blur: 0, c: "rgba(232,201,120,0.35)" });
ctx.save(); ctx.globalAlpha = 1 - k;
enter(0.2, () => { txt("TARIK NAPAS", 360, 410, 16, GOLD, { font: SANS, weight: 700, spacing: 5 }); txt(Math.max(1, Math.ceil(10 * s.ease.out(bp))), 360, 545, 160, CREAM, { weight: 800 }); txt("HITUNG SAMPAI SEPULUH", 360, 665, 13, MU, { font: SANS, weight: 700, spacing: 4 }); });
["Tarik napas", "Istighfar", "Jalan lagi"].forEach((str, i) => {
  const x = 50 + i * 215, at = 0.6 + i * 0.4;
  enter(at - 0.1, () => { card(x, 720, 190, 76, { r: 38 }); txt(str, x + 112, 759, 18, CREAM, { font: SANS, weight: 600 }); });
  check(x + 38, 758, at);
});
ctx.restore();
if (k > 0) {
  const g = ctx.createLinearGradient(0, -300, 0, 1000), a = (0.98 * k).toFixed(2);
  g.addColorStop(0, "rgba(246,236,216," + a + ")"); g.addColorStop(0.88, "rgba(246,236,216," + a + ")"); g.addColorStop(1, "rgba(246,236,216,0)");
  ctx.fillStyle = g; ctx.fillRect(-200, -300, 1120, 1300);
  glow(360, 540, 120 + 330 * k, "255,252,238", 0.8 * k);
  ctx.save(); ctx.globalAlpha = k * k;
  txt("Lanjut jalan.", 360, 520, 76, INK, { it: true, weight: 800 });
  txt("DENGAN KEPALA DINGIN", 360, 610, 15, "#6b5a3a", { font: SANS, weight: 700, spacing: 5 });
  chip("SIMPAN BUAT PENGINGAT", 360, 790, 0, { light: false }); ctx.restore();
}
s.sfx("tick", 0.3, 0.4); s.sfx("correct", 0.6, 0.4); s.sfx("correct", 1.0, 0.4); s.sfx("correct", 1.4, 0.4);
s.sfx("sparkle", 1.5, 0.5);`;
var Gs = `const GOLD = "#f2c14e", WHITE = "#f3f1ea", DIM = "rgba(243,241,234,0.5)", GOLDA = "rgba(242,193,78,0.2)";
const MONO = '"Space Mono", "Courier New", monospace', SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif';
const HZ = 800; // horizon: objects stand on it, their mirror image falls below
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 800) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
const on = (t0, len = 0.5) => s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 14, len = 0.45) => {
  const k = on(t0, len);
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
// line pen: c = WHITE or GOLD (gold glows, except in the mirror image r)
const pen = (c, r) => {
  ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.setLineDash([]);
  ctx.shadowColor = GOLD; ctx.shadowBlur = c === GOLD && !r ? 16 : 0;
};
// spaced monospace caps centred on x; parts = [[text, gold?], ...]
const mono = (parts, x, y, size, t0 = 0, sp = 4) => enter(t0, () => {
  const adv = size * 0.61 + sp; let n = 0;
  parts.forEach((p) => (n += p[0].length));
  let cx = x - (n * adv - sp) / 2;
  parts.forEach((p) => { txt(p[0], cx, y, size, p[1] ? GOLD : WHITE, { font: MONO, weight: 700, spacing: sp, align: "left" }); cx += p[0].length * adv; });
}, 10);
// the spoken line as a quote at the top; lines = [parts, ...], keywords gold
const quote = (lines, t0 = 0, y = 245) => lines.forEach((ps, i) => {
  const q = ps.slice();
  if (i === 0) q.unshift(["“", 0]);
  if (i === lines.length - 1) q.push(["”", 0]);
  mono(q, 360, y + i * 38, 22, t0 + i * 0.12);
});
// dark topic pill with a gold edge
const pill = (str, x, y, t0 = 0) => enter(t0, () => {
  const w = str.length * 12.2 + 44;
  ctx.fillStyle = "rgba(10,10,13,0.92)"; rr(x - w / 2, y - 19, w, 38, 19); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke();
  txt(str, x, y + 1, 15, GOLD, { font: MONO, weight: 700, spacing: 3 });
}, 8);
// dashed gold line that draws itself from (x1,y1) to (x2,y2) starting at t0 and crawls along
const link = (x1, y1, x2, y2, t0) => {
  const k = on(t0, 0.7);
  if (k <= 0) return;
  ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.globalAlpha *= 0.8; ctx.setLineDash([9, 8]); ctx.lineDashOffset = -s.t * 16;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k); ctx.stroke();
  ctx.setLineDash([]); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, 4, 0, 7); ctx.fill(); ctx.restore();
};
// progress bar filled to v (0..1) with a dashed shadow range up to span, tick labels under it
const bar = (x, y, w, v, span, t0, labels) => enter(t0, () => {
  const h = 16;
  ctx.fillStyle = "rgba(243,241,234,0.07)"; rr(x, y - h / 2, w, h, h / 2); ctx.fill();
  if (span > v) { ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; rr(x + w * v - 8, y - h / 2, w * (span - v) + 8, h, h / 2); ctx.stroke(); ctx.restore(); }
  if (v > 0.01) {
    ctx.save(); ctx.shadowColor = GOLD; ctx.shadowBlur = 18;
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#c9962c"); g.addColorStop(1, GOLD);
    ctx.fillStyle = g; rr(x, y - h / 2, Math.max(h, w * v), h, h / 2); ctx.fill(); ctx.restore();
  }
  ctx.strokeStyle = DIM; ctx.lineWidth = 1.5;
  labels.forEach((l, i) => {
    const tx = x + (w * i) / (labels.length - 1);
    ctx.beginPath(); ctx.moveTo(tx, y + 17); ctx.lineTo(tx, y + 25); ctx.stroke();
    txt(l, tx, y + 42, 14, DIM, { font: MONO, weight: 700 });
  });
}, 10);
// an icon standing on the horizon at x with its faint mirror image below; fn(act, r) draws from 0,0 upward
const stand = (x, t0, fn, act) => {
  const k = on(t0, 0.55);
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, HZ + (1 - k) * 18);
  if (act) {
    ctx.save(); ctx.scale(1, 0.16); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 170);
    g.addColorStop(0, "rgba(242,193,78,0.32)"); g.addColorStop(1, "rgba(242,193,78,0)");
    ctx.fillStyle = g; ctx.fillRect(-180, -180, 360, 360); ctx.restore();
  }
  ctx.save(); pen(act ? GOLD : WHITE, false); fn(act, false); ctx.restore();
  ctx.save(); ctx.scale(1, -1); ctx.globalAlpha *= 0.16; ctx.beginPath(); ctx.rect(-400, -140, 800, 140); ctx.clip();
  pen(act ? GOLD : WHITE, true); fn(act, true); ctx.restore();
  ctx.restore();
};
// phone outline 160x300; inner(r) draws on the screen centre
const phone = (r, inner) => {
  rr(-80, -300, 160, 300, 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-18, -278); ctx.lineTo(18, -278); ctx.moveTo(-26, -18); ctx.lineTo(26, -18); ctx.stroke();
  if (inner) { ctx.save(); ctx.translate(0, -150); inner(r); ctx.restore(); }
};
// vertical battery with a level fill (lv 0..1) and three faint dividers
const battery = (r, lv, w = 130, h = 230) => {
  rr(-w / 2, -h, w, h, 16); ctx.stroke();
  rr(-24, -h - 14, 48, 14, 5); ctx.stroke();
  if (lv > 0.01) { ctx.save(); ctx.shadowBlur = 0; ctx.fillStyle = "rgba(242,193,78,0.42)"; rr(-w / 2 + 9, -h + 9 + (h - 18) * (1 - lv), w - 18, (h - 18) * lv, 8); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.globalAlpha *= 0.35; ctx.lineWidth = 1.5;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 9, -h + (h * i) / 4); ctx.lineTo(w / 2 - 9, -h + (h * i) / 4); ctx.stroke(); }
  ctx.restore();
};
// small horizontal battery for a phone screen
const battH = (lv) => {
  rr(-36, -17, 66, 34, 8); ctx.stroke(); rr(32, -7, 7, 14, 2); ctx.stroke();
  if (lv > 0.01) { ctx.save(); ctx.shadowBlur = 0; ctx.fillStyle = "rgba(242,193,78,0.5)"; rr(-31, -12, 56 * lv, 24, 5); ctx.fill(); ctx.restore(); }
};
// sun: circle and 12 slowly turning rays; k 0..1 = how bright (size of the rays)
const sun = (k) => {
  const r0 = 12 + 12 * k;
  ctx.beginPath(); ctx.arc(0, 0, r0, 0, 7); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236 + s.t * 0.25, in0 = r0 + 8, out = r0 + 14 + 18 * k;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * in0, Math.sin(a) * in0); ctx.lineTo(Math.cos(a) * out, Math.sin(a) * out); ctx.stroke();
  }
};
// four signal bars, the first n solid, the rest dashed and dim
const signal = (n) => {
  for (let i = 0; i < 4; i++) {
    const x = -78 + i * 42, h = 50 + i * 40;
    ctx.save();
    if (i >= n) { ctx.setLineDash([6, 7]); ctx.globalAlpha *= 0.45; }
    rr(x, -h, 28, h, 7); ctx.stroke();
    if (i < n) { ctx.shadowBlur = 0; ctx.fillStyle = "rgba(243,241,234,0.2)"; ctx.fill(); }
    ctx.restore();
  }
};
// app grid 3x2; the cell at hot is gold with a turning arc (it keeps working in the background)
const apps = (hot, r) => {
  for (let i = 0; i < 6; i++) {
    const x = -112 + (i % 3) * 78, y = -150 + Math.floor(i / 3) * 78;
    if (i === hot) {
      ctx.save(); pen(GOLD, r); rr(x, y, 56, 56, 14); ctx.stroke(); ctx.fillStyle = GOLDA; ctx.fill();
      ctx.beginPath(); ctx.arc(x + 28, y + 28, 15, s.t * 4, s.t * 4 + 4.2); ctx.stroke(); ctx.restore();
    } else { rr(x, y, 56, 56, 14); ctx.stroke(); }
  }
};
// thermometer; v 0..1 = height of the gold column
const thermo = (r, v) => {
  ctx.beginPath(); ctx.moveTo(-18, -67.5); ctx.lineTo(-18, -290); ctx.arc(0, -290, 18, Math.PI, 0); ctx.lineTo(18, -67.5);
  ctx.arc(0, -34, 38, -1.08, 4.22); ctx.closePath(); ctx.stroke();
  ctx.save(); ctx.shadowBlur = 0; ctx.fillStyle = "rgba(242,193,78,0.6)";
  ctx.beginPath(); ctx.arc(0, -34, 26, 0, 7); ctx.fill();
  rr(-7, -40 - v * 200, 14, v * 200 + 14, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.lineWidth = 2; ctx.globalAlpha *= 0.6;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(30, -90 - i * 34); ctx.lineTo(i % 2 ? 42 : 50, -90 - i * 34); ctx.stroke(); }
  ctx.restore();
};`;
var Ks = () => `${Gs}
// hook: topic pill, the quote with the keyword in gold, a bar draining while a phone and one gold battery stand on the horizon
pill("TEKNOLOGI · BATERAI HP", 360, 165, 0);
quote([[["KENAPA ", 0], ["BATERAI", 1], [" HP CEPAT HABIS?", 0]]], 0.15, 245);
const lv = 1 - 0.85 * s.ease.inOut(s.clamp((s.t - 0.8) / 1.7, 0, 1));
enter(0.3, () => txt("SISA DAYA " + Math.round(lv * 100) + "%", 100, 345, 17, GOLD, { font: MONO, weight: 700, spacing: 3, align: "left" }));
bar(100, 390, 520, lv, 1, 0.3, ["100", "75", "50", "25", "0"]);
stand(230, 0.5, (a, r) => phone(r, () => battH(lv)), false);
stand(520, 0.85, (a, r) => battery(r, lv), true);
link(312, 650, 452, 690, 1.2);
s.sfx("pop", 0.5, 0.5);
s.sfx("tick", 0.85, 0.4);
s.sfx("whoosh", 1.2, 0.25);`;
var Ys = () => `${Gs}
// heat: a gold thermometer rising, a phone with faint heat waves above it, a bar of temperature
pill("SUHU", 360, 165, 0);
quote([[["SUHU ", 0], ["PANAS", 1]], [["MEMPERPENDEK UMUR BATERAI.", 0]]], 0.15, 245);
const k = s.ease.inOut(s.clamp((s.t - 0.7) / 1.6, 0, 1)), temp = 28 + 12 * k;
enter(0.3, () => txt("SUHU " + temp.toFixed(0) + "°C", 100, 370, 17, GOLD, { font: MONO, weight: 700, spacing: 3, align: "left" }));
bar(100, 415, 520, (temp - 20) / 20, 1, 0.3, ["20°", "25°", "30°", "35°", "40°"]);
stand(210, 0.5, (a, r) => thermo(r, 0.2 + 0.7 * k), true);
stand(510, 0.85, (a, r) => {
  phone(r, () => battH(0.4));
  ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.shadowBlur = 0; ctx.globalAlpha *= 0.55 * k;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); for (let y = 0; y <= 4; y++) { const px = i * 36 + Math.sin(s.t * 3 + y * 1.1 + i) * 7; if (y) ctx.lineTo(px, -312 - y * 8); else ctx.moveTo(px, -312); } ctx.stroke(); }
  ctx.restore();
}, false);
link(262, 700, 428, 650, 1.2);
s.sfx("pop", 0.5, 0.5);
s.sfx("rise", 0.7, 0.3);
s.sfx("pop", 0.85, 0.4);`;
var Xs = `const ORANGE = "#f2762e", WHITE = "#f4f6ff", GREEN = "#4fd6a0", RED = "#ff6b5e", WARM = "#f2c46b", INK = "#0b1026", MU = "#8e9bb8", BLUE = "#5b8cff";
const TOPC = "#2a3358", LEFTC = "#222a4a", RIGHTC = "#1a2140";
const SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif', MONO = '"Space Mono", "Courier New", monospace';
const HW = 60, HH = 30;
const P = (i, j) => [360 + (i - j) * HW, -60 + (i + j) * HH];
const ls = (px) => { if ("letterSpacing" in ctx) ctx.letterSpacing = px + "px"; };
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 800) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  ls(o.spacing ?? 0); ctx.fillText(String(str), x, y); ls(0);
};
const hx = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixc = (a, b, k) => { const x = hx(a), y = hx(b); return "rgb(" + x.map((v, n) => Math.round(v + (y[n] - v) * k)).join(",") + ")"; };
// fades in while rising from second t0
const enter = (t0, fn, dy = 22, len = 0.45) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// fades away from second t0 (hands the spot over to the next card)
const out = (t0, fn, len = 0.3) => {
  const k = s.clamp((s.t - t0) / len, 0, 1);
  if (k >= 1) return;
  ctx.save(); ctx.globalAlpha *= 1 - k; fn(); ctx.restore();
};
// pops in around (x, y) from second t0 with a small tilt that settles
const pop = (t0, x, y, fn, tilt = -0.06, len = 0.5) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k)); ctx.scale(k, k); fn(k); ctx.restore();
};
const glow = (x, y, r, c = "242,196,107", a = 0.4) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * (1 + s.wave(0.5, 0.04)));
  g.addColorStop(0, "rgba(" + c + "," + a + ")"); g.addColorStop(1, "rgba(" + c + ",0)");
  ctx.fillStyle = g; ctx.fillRect(x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
};
const poly = (pts, fill) => { ctx.beginPath(); pts.forEach((p, n) => (n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
// extruded box on the ground point (cx, cy): a cells along i, b along j, h tall; returns q(di, dj, up)
const box = (cx, cy, a, b, h, top = TOPC, l = LEFTC, r = RIGHTC) => {
  const q = (di, dj, up = 0) => [cx + (di - dj) * HW, cy + (di + dj) * HH - up];
  const A = a / 2, B = b / 2;
  poly([q(-A, B), q(A, B), q(A, B, h), q(-A, B, h)], l);
  poly([q(A, -B), q(A, B), q(A, B, h), q(A, -B, h)], r);
  poly([q(-A, -B, h), q(A, -B, h), q(A, B, h), q(-A, B, h)], top);
  ctx.save(); ctx.strokeStyle = "rgba(170,190,255,0.4)"; ctx.lineWidth = 1.5; ctx.lineJoin = "round";
  ctx.beginPath(); const e = [q(-A, B, h), q(A, B, h), q(A, -B, h)]; ctx.moveTo(e[0][0], e[0][1]); ctx.lineTo(e[1][0], e[1][1]); ctx.lineTo(e[2][0], e[2][1]); ctx.stroke(); ctx.restore();
  return q;
};
const tone = (c) => [c, mixc(c, "#000000", 0.28), mixc(c, "#000000", 0.5)];
// the hero lot (cells 9-11, centre 360,570): a dark slab with a dashed outline and a warm light on it
const lot = (t0 = 0) => enter(t0, () => {
  const q = (di, dj) => [360 + (di - dj) * HW, 570 + (di + dj) * HH];
  const d = 1.62, pts = [q(-d, -d), q(d, -d), q(d, d), q(-d, d)];
  glow(360, 575, 330, "242,196,107", 0.16);
  poly(pts, "rgba(9,13,32,0.88)");
  ctx.save(); ctx.setLineDash([9, 9]); ctx.strokeStyle = "rgba(150,170,230,0.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); pts.forEach((p, n) => (n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.stroke(); ctx.restore();
}, 16, 0.5);
// plate-local point: di, dj in [-1.5, 1.5] around the lot centre
const L = (di, dj) => [360 + (di - dj) * HW, 570 + (di + dj) * HH];
const shadow = (x, y, w) => { ctx.save(); ctx.fillStyle = "rgba(2,4,12,0.4)"; ctx.beginPath(); ctx.ellipse(x, y, w / 2, w * 0.2, 0, 0, 7); ctx.fill(); ctx.restore(); };
// a small car (or van) driving a street lane: axis "i" runs down-right, "j" down-left; lanes 8.5 and 12.5 ring the lot
const car = (axis, lane, from, to, t0, t1, col, o = {}) => {
  const p = s.clamp((s.t - t0) / (t1 - t0), 0, 1);
  if (p <= 0 || p >= 1) return;
  const v = from + (to - from) * p, dir = to > from ? 1 : -1;
  const xy = axis === "i" ? P(v, lane) : P(lane, v), hd = axis === "i" ? P(v + dir * 0.9, lane) : P(lane, v + dir * 0.9);
  const a = o.a ?? 0.6, b = o.b ?? 0.32, h = o.h ?? 11;
  const [tc, lc, rc] = tone(col);
  ctx.save(); ctx.globalAlpha *= Math.min(1, p * 8, (1 - p) * 8);
  const g = ctx.createRadialGradient(hd[0], hd[1], 0, hd[0], hd[1], 70);
  g.addColorStop(0, "rgba(255,226,160,0.4)"); g.addColorStop(1, "rgba(255,226,160,0)");
  ctx.save(); ctx.translate(hd[0], hd[1]); ctx.scale(1, 0.5); ctx.translate(-hd[0], -hd[1]); ctx.fillStyle = g; ctx.fillRect(hd[0] - 70, hd[1] - 70, 140, 140); ctx.restore();
  shadow(xy[0], xy[1] + 4, 56 * (a + b));
  box(xy[0], xy[1], axis === "i" ? a : b, axis === "i" ? b : a, h, tc, lc, rc);
  if (!o.cargo) box(xy[0], xy[1] - h, axis === "i" ? a * 0.5 : b * 0.8, axis === "i" ? b * 0.8 : a * 0.5, 7, "#3a4670", "#222a4a", "#1a2140");
  else { const t3 = tone(o.cargo); box(xy[0], xy[1] - h, axis === "i" ? a * 0.62 : b * 0.9, axis === "i" ? b * 0.9 : a * 0.62, o.ch ?? 14, t3[0], t3[1], t3[2]); }
  ctx.restore();
};
// top-left mono tag (orange label with dark text)
const tag = (str, t0 = 0, x = 48, y = 178) => enter(t0, () => {
  ctx.font = "700 19px " + MONO; ls(2);
  const w = ctx.measureText(str).width + 34; ls(0);
  ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.roundRect(x, y - 19, w, 38, 8); ctx.fill();
  txt(str, x + 17, y + 1, 19, INK, { align: "left", font: MONO, weight: 700, spacing: 2 });
}, 10);
// the title: white, bold, left aligned, words rising one by one; named words take a colour
const title = (lines, colors = {}, t0 = 0.12, y = 252, size = 46) => {
  let i = 0;
  lines.forEach((line, li) => {
    const words = line.split(" ");
    ctx.font = "800 " + size + "px " + SANS;
    const sp = ctx.measureText(" ").width;
    let x = 48;
    words.forEach((w) => {
      ctx.font = "800 " + size + "px " + SANS;
      const wd = ctx.measureText(w).width, key = w.split("").filter((c) => ".,!?:".indexOf(c) < 0).join(""), at = t0 + i++ * 0.08, wx = x;
      enter(at, () => txt(w, wx, y + li * size * 1.17, size, colors[key] ?? WHITE, { align: "left" }), 12, 0.3);
      x += wd + sp;
    });
  });
};
// dark translucent ledger card with a thin light rim
const card = (x, y, w, h) => {
  ctx.save(); ctx.shadowColor = "rgba(2,4,14,0.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.fillStyle = "rgba(9,13,32,0.86)"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.fill(); ctx.restore();
  ctx.strokeStyle = "rgba(150,170,230,0.24)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, w - 2, h - 2, 19); ctx.stroke();
};
// ledger: header + rows [label, delta]; "-" rows red, "+" rows green; rows come in as they are spoken
const ledger = (head, rows, t0, hc = MU, y = 620, x = 40, w = 640) => {
  const h = 56 + rows.length * 44;
  enter(t0, () => { card(x, y, w, h); txt(head, x + 26, y + 30, 15, hc, { align: "left", font: MONO, weight: 700, spacing: 2 }); }, 20);
  rows.forEach((r, n) => {
    const at = t0 + 0.28 + n * 0.3, ry = y + 78 + n * 44;
    enter(at, () => {
      ctx.fillStyle = "rgba(150,170,230,0.16)"; ctx.fillRect(x + 22, ry - 22, w - 44, 1.5);
      txt(r[0], x + 26, ry, 24, WHITE, { align: "left", weight: 700 });
      txt(r[1], x + w - 26, ry, 24, r[1][0] === "+" ? GREEN : RED, { align: "right", font: MONO, weight: 700 });
    }, 8, 0.3);
    s.sfx("tick", at, 0.45);
  });
};
// the big balance: white, then rolls from a to b between t1 and t2 and settles red (down) or green (up)
const balance = (label, a, b, t0, t1, t2, y = 408) => enter(t0, () => {
  const k = s.clamp((s.t - t1) / (t2 - t1), 0, 1), v = Math.round(a + (b - a) * s.ease.out(k));
  const c = mixc(WHITE, b < a ? RED : b > a ? GREEN : WHITE, s.clamp((s.t - t1) / 0.3, 0, 1)), n = String(Math.max(0, v));
  let d = "";
  for (let q = 0; q < n.length; q++) { if (q > 0 && (n.length - q) % 3 === 0) d += "."; d += n[q]; }
  txt(label, 48, y - 50, 17, MU, { align: "left", font: MONO, weight: 400, spacing: 1 });
  txt("Rp " + d, 48, y, 56, c, { align: "left", weight: 800, spacing: 3 });
}, 14, 0.4);
// rounded pill with a bold word (vote options)
const pill = (str, x, y, w, c, tc = WHITE) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, y - 24, w, 48, 24); ctx.fill(); txt(str, x + w / 2, y + 1, 22, tc, { weight: 800 }); };
// dark sign with an orange outline and a white bold word, hanging over a building
const sign = (str, x, y, t0) => pop(t0, x, y, () => {
  ctx.font = "800 30px " + SANS; const w = ctx.measureText(str).width + 44;
  glow(0, 0, w, "242,118,46", 0.22);
  ctx.fillStyle = "rgba(11,16,38,0.95)"; ctx.beginPath(); ctx.roundRect(-w / 2, -26, w, 52, 14); ctx.fill();
  ctx.strokeStyle = ORANGE; ctx.lineWidth = 3; ctx.stroke();
  txt(str, 0, 2, 30, WHITE, { weight: 800 });
}, -0.05, 0.5);
// orange/white striped awning along the top of a box's left face (q from box(); A, B = half sizes in cells)
const awning = (q, A, B, h, n = 6) => {
  for (let k = 0; k < n; k++) {
    const u0 = -A + (k * 2 * A) / n, u1 = -A + ((k + 1) * 2 * A) / n;
    const f = (u, up, o) => { const p = q(u, B, h - up); return [p[0] - o * HW, p[1] + o * HH]; };
    poly([f(u0, 6, 0), f(u1, 6, 0), f(u1, 24, 0.24), f(u0, 24, 0.24)], k % 2 ? WHITE : ORANGE);
  }
};`;
var Zs = () => `${Xs}
// hook: a cup of coffee on the glowing lot, the price as the balance, cars crossing behind
tag("BAB 1 · KOPI SUSU", 0);
title(["Kopi susu Rp25.000:", "ke mana uangnya pergi?"], { "Rp25.000": ORANGE, uangnya: ORANGE }, 0.15);
car("i", 8.5, 5.5, 14, 0, 3, "#5b8cff");
car("j", 8.5, 13, 5.5, 0.5, 3.4, "#e9ecff");
lot(0.1);
pop(0.55, 360, 590, () => {
  shadow(0, 0, 170);
  glow(0, -70, 180, "242,196,107", 0.3);
  const w = (y) => 46 + (16 * (-y - 6)) / 122;
  const g = ctx.createLinearGradient(-62, 0, 62, 0); g.addColorStop(0, "#f4f6ff"); g.addColorStop(1, "#aeb8dd");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-62, -128); ctx.lineTo(-46, -6); ctx.quadraticCurveTo(0, 10, 46, -6); ctx.lineTo(62, -128); ctx.closePath(); ctx.fill();
  const sg = ctx.createLinearGradient(-62, 0, 62, 0); sg.addColorStop(0, "#f58a43"); sg.addColorStop(1, "#c4531a");
  ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(-w(-92), -92); ctx.lineTo(w(-92), -92); ctx.lineTo(w(-40), -40); ctx.lineTo(-w(-40), -40); ctx.closePath(); ctx.fill();
  txt("25RB", 0, -66, 22, INK, { weight: 800, spacing: 1 });
  ctx.fillStyle = "#1a2140"; ctx.beginPath(); ctx.ellipse(0, -130, 66, 15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#2a3358"; ctx.beginPath(); ctx.ellipse(0, -134, 58, 11, 0, 0, 7); ctx.fill();
}, -0.05, 0.6);
for (let n = 0; n < 3; n++) {
  ctx.save(); ctx.strokeStyle = "rgba(244,246,255," + (0.3 - n * 0.06).toFixed(2) + ")"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.globalAlpha *= s.clamp((s.t - 0.9) / 0.4, 0, 1);
  ctx.beginPath();
  for (let y = 0; y <= 70; y += 7) { const px = 330 + n * 30 + Math.sin(y * 0.09 + s.t * 2.2 + n * 2) * 8, py = 440 - y; y ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke(); ctx.restore();
}
balance("harga secangkir", 25000, 25000, 0.9, 99, 100);
s.sfx("pop", 0.55, 0.6);
s.sfx("whoosh", 0.1, 0.2);`;
var ec = () => `${Xs}
// the shop: what is left for it, how it splits (profit is green), then the vote card takes the ledger's place
tag("BAB 1 · KEDAI", 0);
title(["Sisa Rp15.000 buat kedai,", "pantas segitu?"], { Rp15: ORANGE, "Rp15.000": ORANGE, pantas: ORANGE }, 0.12);
lot(0);
car("i", 8.5, 5.5, 14, 0.3, 3.2, "#5b8cff");
const sp = L(0, 0.1);
enter(0.35, () => {
  glow(sp[0], sp[1] - 40, 260, "242,196,107", 0.28);
  const q = box(sp[0], sp[1], 1.9, 1.5, 58, "#34416e", "#2b3560", "#222a4e");
  awning(q, 0.95, 0.75, 58, 7);
  poly([q(-0.55, 0.75, 0), q(0.0, 0.75, 0), q(0.0, 0.75, 34), q(-0.55, 0.75, 34)], "#ffcf87");
  const t3 = tone(ORANGE);
  [[-1.2, 1.1], [-0.8, 1.3]].forEach((c) => { const p = L(c[0], c[1]); box(p[0], p[1], 0.36, 0.36, 18, t3[0], t3[1], t3[2]); });
});
sign("KEDAI", sp[0], sp[1] - 128, 0.7);
out(1.85, () => ledger("KEDAI · Rp15.000 DIBAGI", [["Sewa + listrik", "−7 rb"], ["Barista + susu", "−6 rb"], ["Untung bersih", "+2 rb"]], 0.9, MU, 620));
enter(1.95, () => {
  card(40, 620, 640, 186);
  txt("VOTING EPISODE 2", 66, 650, 15, ORANGE, { align: "left", font: MONO, weight: 700, spacing: 2 });
  pill("PANTAS", 62, 702, 150, GREEN, INK); txt("harga segini wajar", 234, 703, 23, WHITE, { align: "left", weight: 700 });
  pill("MAHAL", 62, 760, 150, RED); txt("harusnya lebih murah", 234, 761, 23, WHITE, { align: "left", weight: 700 });
}, 20);
balance("untung kedai", 0, 2000, 0.9, 1.4, 2.0);
s.sfx("correct", 2.0, 0.4);
s.sfx("pop", 0.7, 0.5);`;
var tc = `const GOLD = "#f2c14e", CH = "#eef0f4", RD = "#d9566a", BL = "#8fa6cf", GY = 720;
const R = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const K = (t0, len) => s.clamp((s.t - t0) / len, 0, 1);
const Q = (d, a, b) => s.clamp((d - a) / (b - a), 0, 1);
// seeded wobbly point lists (stable per seed)
const L = (x1, y1, x2, y2, sd) => {
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.ceil(d / 36)), p = [];
  for (let i = 0; i <= n; i++) { const k = i / n, w = i === 0 || i === n ? 0 : (R(sd + i * 1.37) - 0.5) * 3; p.push([x1 + dx * k - dy / d * w, y1 + dy * k + dx / d * w]); }
  return p;
};
const P = (pts, sd) => pts.flatMap((q, i) => { const n = pts[(i + 1) % pts.length]; return L(q[0], q[1], n[0], n[1], sd + i); });
const E = (x, y, rx, ry, sd, a0 = 0, sw = 6.9) => {
  const n = Math.max(10, Math.ceil(rx * 0.5 + 10)), p = [];
  for (let i = 0; i <= n; i++) { const a = a0 + sw * i / n, k = 1 + (R(sd + i * 0.77) - 0.5) * 0.05; p.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
  return p;
};
const part = (p, d) => {
  if (d >= 1) return p; if (d <= 0) return [];
  let T = 0; const ls = [];
  for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); ls.push(l); T += l; }
  let r = T * d; const o = [p[0]];
  for (let i = 1; i < p.length; i++) {
    const l = ls[i - 1];
    if (r >= l) { o.push(p[i]); r -= l; } else { const k = l ? r / l : 0; o.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]); break; }
  }
  return o;
};
// chalk stroke: double shaky line; d = 0..1 how much is drawn
const ink = (p, c, w = 3, sd = 0, d = 1, a = 1) => {
  const q = part(p, d); if (q.length < 2) return;
  const ga = ctx.globalAlpha;
  ctx.strokeStyle = c; ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (let j = 0; j < 2; j++) {
    const ox = (R(sd + j * 5.1) - 0.5) * 2.6, oy = (R(sd + j * 6.3) - 0.5) * 2.6;
    ctx.globalAlpha = ga * a * (j ? 0.6 : 1); ctx.lineWidth = w * (j ? 0.75 : 1);
    ctx.beginPath(); ctx.moveTo(q[0][0] + ox, q[0][1] + oy);
    for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0] + ox, q[i][1] + oy);
    ctx.stroke();
  }
  ctx.globalAlpha = ga;
};
// diagonal hatching clipped to a circle (x, y, r) or to the outline pp (a point list)
const hatch = (x, y, r, c, d = 1, a = 0.5, gap = 10, pp) => {
  if (d <= 0) return;
  ctx.save(); ctx.beginPath();
  if (pp) pp.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); else ctx.arc(x, y, r * 0.96, 0, 7);
  ctx.clip();
  ctx.strokeStyle = c; ctx.globalAlpha *= a * Math.min(1, d * 1.5); ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath();
  for (let i = -2 * r; i < 2 * r; i += gap) { const x1 = x - r + i; ctx.moveTo(x1, y + r); ctx.lineTo(x1 + 2 * r * d, y + r - 2 * r * d); }
  ctx.stroke(); ctx.restore();
};
const spark = (x, y, r) => {
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
};
// a few stars that breathe: [x, y, size, color?]
const tw = (list) => list.forEach((q, i) => { ctx.fillStyle = q[3] ?? CH; ctx.globalAlpha = 0.55 + 0.4 * s.wave(0.5 + i * 0.13, 1) * (i % 2 ? 1 : -1) * 0.5 + 0.2; spark(q[0], q[1], q[2] * (0.8 + 0.2 * s.wave(0.7 + i * 0.1, 1))); ctx.globalAlpha = 1; });
// the moon: hatched disc; gold = calm, RD = trouble
const moon = (x, y, r, c, d = 1) => {
  if (c === GOLD && d > 0) {
    const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 2.6); g.addColorStop(0, "rgba(242,193,78,0.16)"); g.addColorStop(1, "rgba(242,193,78,0)");
    ctx.fillStyle = g; ctx.fillRect(x - r * 2.7, y - r * 2.7, r * 5.4, r * 5.4);
  }
  ink(E(x, y, r, r, 70), c, 4, 70, d); hatch(x, y, r, c, d, c === GOLD ? 0.5 : 0.28);
};
const gY = (wx) => GY + 12 * Math.sin(wx * 0.0045) + 7 * Math.sin(wx * 0.011 + 1);
const wrap = (x0, par, sc, P) => ((x0 - sc * par) % P + P) % P - 140;
const tree = (x, y, h, c, sd, d = 1, gold = false) => {
  const r = h * 0.17, cy = y - h * 0.86, cc = gold ? GOLD : c;
  ink(L(x, y, x + h * 0.03, y - h * 0.8, sd), c, 3.5, sd, Q(d, 0, 0.5));
  const q = Q(d, 0.35, 1);
  ink(E(x - r * 0.9, cy + r * 0.5, r, r, sd + 2), cc, 3, sd + 2, q);
  ink(E(x + r * 0.9, cy + r * 0.55, r * 0.95, r * 0.95, sd + 3), cc, 3, sd + 3, q);
  ink(E(x, cy - r * 0.3, r * 1.05, r * 1.05, sd + 4), cc, 3, sd + 4, q);
  if (gold) hatch(x, cy - r * 0.3, r * 1.05, GOLD, q, 0.4, 9);
};
const lamp = (x, y, h, sd, d = 1) => {
  ink(L(x, y, x, y - h, sd), CH, 3, sd, Q(d, 0, 0.6)); ink(L(x, y - h, x + 28, y - h, sd + 1), CH, 3, sd + 1, Q(d, 0.4, 0.7));
  const q = Q(d, 0.6, 1); if (q <= 0) return;
  const g = ctx.createRadialGradient(x + 28, y - h + 16, 0, x + 28, y - h + 16, 90); g.addColorStop(0, "rgba(242,193,78,0.22)"); g.addColorStop(1, "rgba(242,193,78,0)");
  ctx.fillStyle = g; ctx.fillRect(x - 70, y - h - 80, 200, 200);
  ink(E(x + 28, y - h + 16, 13, 13, sd + 2), GOLD, 3, sd + 2, q); hatch(x + 28, y - h + 16, 13, GOLD, q, 0.6, 6);
};
// the scrolling world: sc = pixels travelled; far hill line and far trees move slowly (parallax), ground and near trees at full speed
const world = (sc, o = {}) => {
  const d = o.d ?? 1;
  ctx.save();
  const hp = []; for (let x = -20; x <= 740; x += 30) { const wx = x + sc * 0.18; hp.push([x, GY - 190 + 46 * Math.sin(wx * 0.0034 + 1.2) + 14 * Math.sin(wx * 0.009)]); }
  ink(hp, BL, 2.5, 50, d, 0.4);
  ctx.globalAlpha = 0.5;
  [90, 380, 640, 980, 1240].forEach((x0, i) => {
    const x = wrap(x0, 0.3, sc, 1500); if (x < -60 || x > 780) return;
    const by = GY - 100 + 8 * Math.sin((x + sc * 0.3) * 0.004), h = 110 + R(i * 3.3) * 40, r = h * 0.17;
    ink(L(x, by, x, by - h * 0.78, 80 + i), BL, 2.5, 80 + i, d); ink(E(x, by - h * 0.9, r * 1.1, r * 1.1, 90 + i), BL, 2.5, 90 + i, d);
  });
  ctx.restore();
  const gp = [], i0 = Math.floor(sc / 24) - 1;
  for (let i = i0; i <= i0 + 33; i++) gp.push([i * 24 - sc, gY(i * 24) + (R(i * 1.3) - 0.5) * 3]);
  ink(gp, CH, 4.5, 60, d);
  [[200, 0], [820, 1], [1330, 0]].forEach((q, i) => {
    const x = wrap(q[0], 1, sc, 1600); if (o.trees === false || x < -90 || x > 810) return;
    tree(x, gY(x + sc), 250, CH, 100 + i * 7, d, q[1] === 1 && !!o.warm);
  });
  const lx = wrap(1050, 1, sc, 1600); if (lx > -60 && lx < 780) lamp(lx, gY(lx + sc), 200, 120, d);
};
// faceless, neckless chalk figure standing on (x, y), h tall. o: c, sd, d, ph (walk phase), cap, robe, rot, hands [[x,y],[x,y]], legs [[x,y],[x,y]]
const man = (x, y, h, o = {}) => {
  const sd = o.sd ?? 1, c = o.c ?? CH, d = o.d ?? 1, ph = o.ph ?? 0, hr = h * 0.095, bw = h * 0.17, top = y - h + hr * 1.7, hip = y - h * 0.4, A = Math.sin(ph);
  if (d <= 0) return;
  ctx.save();
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); ctx.translate(-x, -y); }
  if (o.robe) {
    ink([...L(x - bw / 2, top, x + bw / 2, top, sd), ...L(x + bw / 2, top, x + bw * 0.95, y, sd + 1), ...L(x + bw * 0.95, y, x - bw * 0.95, y, sd + 2), ...L(x - bw * 0.95, y, x - bw / 2, top, sd + 3)], c, 3, sd, d);
    ink(E(x, y - h + hr, hr * 1.3, hr * 1.35, sd + 8), c, 3, sd + 8, d);
  } else {
    const lg = o.legs ?? [[x - A * h * 0.15 - h * 0.02, y - Math.max(0, -Math.cos(ph)) * h * 0.03], [x + A * h * 0.15 + h * 0.02, y - Math.max(0, Math.cos(ph)) * h * 0.03]];
    ink(L(x - bw * 0.2, hip, lg[0][0], lg[0][1], sd + 1), c, 3, sd + 1, d);
    ink(L(x + bw * 0.2, hip, lg[1][0], lg[1][1], sd + 2), c, 3, sd + 2, d);
    ink([...L(x - bw / 2, top, x + bw / 2, top, sd + 3), ...L(x + bw / 2, top, x + bw / 2, hip, sd + 4), ...L(x + bw / 2, hip, x - bw / 2, hip, sd + 5), ...L(x - bw / 2, hip, x - bw / 2, top, sd + 6)], c, 3, sd, d);
    ink(E(x, y - h + hr, hr, hr, sd + 8), c, 3, sd + 8, d);
  }
  if (o.cap) ink(E(x, y - h + hr * 0.62, hr * 1.12, hr * 0.95, sd + 9, Math.PI * 1.02, Math.PI * 0.96), GOLD, 3.5, sd + 9, d);
  for (let k = -1; k <= 1; k += 2) {
    const sx = x + k * bw / 2, sy = top + h * 0.05, hd = o.hands && o.hands[k < 0 ? 0 : 1];
    const hx = hd ? hd[0] : x + k * bw * 0.7 - k * A * h * 0.07, hy = hd ? hd[1] : top + h * 0.3 - Math.abs(A) * h * 0.02;
    ink([...L(sx, sy, (sx + hx) / 2, (sy + hy) / 2 + (hd ? h * 0.07 : 0), sd + 12 + k), ...L((sx + hx) / 2, (sy + hy) / 2 + (hd ? h * 0.07 : 0), hx, hy, sd + 14 + k)], c, 3, sd + 12 + k, d);
  }
  ctx.restore();
};
// kid-sized bicycle with rear wheel at x - 0.45z, front at x + 0.45z, resting on y. o: c, sp (wheel angle), d, rot
const bike = (x, y, z, o = {}) => {
  const c = o.c ?? CH, d = o.d ?? 1, sp = o.sp ?? 0, r = z * 0.28, sd = o.sd ?? 20, wy = y - r, bx = x - z * 0.45, fx = x + z * 0.45;
  const ST = [x - z * 0.12, y - z * 0.6], HT = [fx - z * 0.08, y - z * 0.64];
  ctx.save();
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); ctx.translate(-x, -y); }
  ink(E(bx, wy, r, r, sd), c, 3, sd, Q(d, 0, 0.4)); ink(E(fx, wy, r, r, sd + 1), c, 3, sd + 1, Q(d, 0.1, 0.5));
  if (d >= 1) {
    ctx.save(); ctx.strokeStyle = c; ctx.globalAlpha *= 0.5; ctx.lineWidth = 1.5; ctx.beginPath();
    [bx, fx].forEach((cx) => { const a = sp; ctx.moveTo(cx + Math.cos(a) * r, wy + Math.sin(a) * r); ctx.lineTo(cx - Math.cos(a) * r, wy - Math.sin(a) * r); });
    ctx.stroke(); ctx.restore();
  }
  const q = Q(d, 0.4, 1);
  ink([...L(bx, wy, ST[0], ST[1], sd + 2), ...L(ST[0], ST[1], HT[0], HT[1], sd + 3), ...L(HT[0], HT[1], x, wy, sd + 4), ...L(x, wy, bx, wy, sd + 5)], c, 3, sd + 2, q);
  ink([...L(ST[0], ST[1], x, wy, sd + 6)], c, 3, sd + 6, q);
  ink([...L(HT[0], HT[1], fx, wy, sd + 7), ...L(HT[0], HT[1], HT[0] - 6, HT[1] - z * 0.1, sd + 8), ...L(HT[0] - 6, HT[1] - z * 0.1, HT[0] + 14, HT[1] - z * 0.1, sd + 9)], c, 3, sd + 7, q);
  ink(L(ST[0] - 14, ST[1] - z * 0.07, ST[0] + 12, ST[1] - z * 0.07, sd + 11), c, 3, sd + 10, q);
  ctx.restore();
};
// a child riding the bike (rear wheel at xb - 0.45z): pedalling legs, hands on the bars; o.up raises both arms
const rider = (xb, yb, z, sp, o = {}) => {
  const h = z * 0.95, bb = [xb, yb - z * 0.28], hx = xb + z * 0.37, ox = xb - z * 0.12, oy = yb - z * 0.6 - 8 + h * 0.4;
  bike(xb, yb, z, { c: o.bc ?? CH, sp, rot: o.rot, d: o.d });
  const pd = (a) => [bb[0] + Math.cos(a) * z * 0.11, bb[1] + Math.sin(a) * z * 0.11];
  const top = oy - h + h * 0.095 * 1.7;
  const hands = o.up ? [[ox - h * 0.3, top - h * 0.22], [ox + h * 0.3, top - h * 0.22]] : [[hx, yb - z * 0.74], [hx, yb - z * 0.74]];
  man(ox, oy, h, { sd: o.sd ?? 40, d: o.d, legs: [pd(sp * 0.6), pd(sp * 0.6 + Math.PI)], hands, c: o.c, rot: o.rot ? o.rot : 0 });
};
// scribbled red storm cloud with two lightning bolts; sc = size, d = how much is drawn
const storm = (x, y, sc, d, sd = 3) => {
  const p = [];
  for (let i = 0; i <= 46; i++) { const a = i * 0.55; p.push([x + Math.cos(a) * 100 * sc * (0.75 + 0.25 * Math.sin(i * 0.4)) + Math.sin(a * 0.5) * 26 * sc, y + Math.sin(a) * 30 * sc * (0.8 + 0.3 * Math.cos(i * 0.3)) + (i / 46 - 0.5) * 20 * sc]); }
  ink(p, RD, 3.5, sd, Q(d, 0, 0.7), 0.9);
  const bolt = (a, k0) => { const z = [[a, 36], [a + 20, 80], [a, 92], [a + 30, 150]].map((v) => [x + (v[0] - 30) * sc, y + v[1] * sc]); ink(z, RD, 3.5, sd + k0, Q(d, 0.5, 1), 0.9); };
  bolt(0, 1); bolt(68, 4);
};
// big gold hatched heart with rays; r = size, d = drawn 0..1, rays pulse after d reaches 1
const heart = (x, y, r, d) => {
  const k = r / 16, p = [];
  for (let i = 0; i <= 46; i++) { const t = Math.PI + i / 42 * Math.PI * 2; p.push([x + Math.pow(Math.sin(t), 3) * 16 * k + (R(i * 1.1) - 0.5) * 2, y + r * 0.05 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k]); }
  const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2); g.addColorStop(0, "rgba(242,193,78," + (0.2 * d).toFixed(2) + ")"); g.addColorStop(1, "rgba(242,193,78,0)");
  ctx.fillStyle = g; ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  ink(p, GOLD, 5, 130, d); hatch(x, y, r, GOLD, d, 0.45, 11, p);
  const rv = Q(d, 0.9, 1);
  if (rv > 0) { ctx.save(); ctx.strokeStyle = GOLD; ctx.lineCap = "round"; ctx.lineWidth = 3; ctx.globalAlpha *= rv * 0.9; ctx.beginPath();
    for (let i = 0; i < 11; i++) { const a = -Math.PI * 0.95 + (i + 0.5) / 11 * Math.PI * 0.9, a0 = r * 1.3, a1 = r * (1.42 + 0.1 * Math.sin(s.t * 3 + i) + 0.1 * (i % 2)); ctx.moveTo(x + Math.cos(a) * a0, y + Math.sin(a) * a0 * 0.9); ctx.lineTo(x + Math.cos(a) * a1, y + Math.sin(a) * a1 * 0.9); }
    ctx.stroke(); ctx.restore(); }
};`;
var nc = () => `${tc}
// HOOK: the grandfather walks with his grandchild pushing a little bicycle; the world scrolls, everything is drawn stroke by stroke
const sc = s.t * 95, d = K(0, 1.0);
tw([[110, 200, 9], [560, 170, 11, GOLD], [640, 330, 8], [190, 400, 7, GOLD], [500, 440, 7]]);
moon(350, 250, 60, GOLD, K(0, 0.8));
world(sc, { d, warm: true });
const ph = s.t * 7, ky = gY(350 + sc), cy = gY(480 + sc), by = gY(545 + sc);
man(350, ky, 250, { sd: 1, d: K(0.2, 0.7), ph, cap: true, hands: [null, [390, ky - 122]] });
ink(L(390, ky - 122, 398, ky, 200), GOLD, 3.5, 200, K(0.5, 0.4));
man(480, cy, 145, { sd: 30, d: K(0.4, 0.7), ph: ph + 1.6, hands: [null, [528, by - 84]] });
bike(545, by, 140, { sp: sc / 39, d: K(0.7, 0.9), sd: 60 });
s.sfx("chalk", 0.2, 0.5); s.sfx("chalk", 0.7, 0.5); s.sfx("pop", 1.5, 0.4);`;
var ac = () => `${tc}
// FINALE: the child rides alone with both arms up, family cheers, a big gold hatched heart with rays rises
const sc = 70 * (1 - s.ease.out(K(0, 2.6))) * 2 + s.t * 12;
const hd = s.ease.out(K(0.8, 1.2));
tw([[110, 190, 9, GOLD], [600, 170, 11], [640, 330, 8, GOLD], [200, 330, 7], [530, 360, 6]]);
moon(170, 220, 46, GOLD, 1);
world(sc, { warm: true });
heart(450, 390, 105, hd);
const xb = 520, yb = gY(xb + sc);
rider(xb, yb, 130, sc / 36, { sd: 40, up: K(0.3, 0.4) > 0 });
const kx = 250, ky = gY(kx + sc), nx = 145, ny = gY(nx + sc);
man(kx, ky, 205, { sd: 1, cap: true, hands: [[kx - 14, ky - 100], [kx + 60, ky - 215]] });
man(nx, ny, 185, { sd: 70, robe: true, hands: [[nx - 45, ny - 140], [nx + 55, ny - 130]] });
s.sfx("chalk", 0.8, 0.5); s.sfx("heart", 1.3, 0.7); s.sfx("tada", 1.9, 0.4);`;
var oc = `const ORANGE = "#f5a640", WHITE = "#fff4e2", GREY = "#9aa3b0", INK = "#0d121b", CREAM = "#f3f0ea", RED = "#f05a4a", MU = "rgba(226,234,248,0.62)";
const SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 800) + " " + size + "px " + SANS;
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 18, len = 0.45) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// the one warm light: a soft radial glow, breathing very slowly
const glow = (x, y, r, c = "245,166,64", a = 0.4) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * (1 + s.wave(0.5, 0.03)));
  g.addColorStop(0, "rgba(" + c + "," + a.toFixed(3) + ")"); g.addColorStop(1, "rgba(" + c + ",0)");
  ctx.fillStyle = g; ctx.fillRect(x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
};
// HUD pill: small spaced label on the left, big number on the right (the caller counts it)
const pill = (label, n, x, y, t0 = 0, c = WHITE) => enter(t0, () => {
  ctx.fillStyle = "rgba(20,27,40,0.82)"; ctx.beginPath(); ctx.roundRect(x, y - 32, 250, 64, 32); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.lineWidth = 1.5; ctx.stroke();
  txt(label, x + 34, y + 1, 16, MU, { align: "left", weight: 700, spacing: 3 });
  txt(n, x + 216, y + 1, 34, c, { align: "right" });
}, 12);
// the number at second s.t, counting from a to b between t0 and t0 + len
const cnt = (a, b, t0, len = 0.7) => Math.round(s.lerp(a, b, s.ease.out(s.clamp((s.t - t0) / len, 0, 1))));
// cream name plate like a shop sign, above the scene
const tag = (str, x, y, t0 = 0) => enter(t0, () => {
  ctx.font = "800 19px " + SANS; if ("letterSpacing" in ctx) ctx.letterSpacing = "3px";
  const w = ctx.measureText(str).width + 34;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  ctx.fillStyle = "#efe6d0"; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 18, w, 36, 6); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  txt(str, x, y + 1, 19, INK, { spacing: 3 });
}, 10);
// small dim moon: where it sits tells the time has passed
const moon = (x, y) => { ctx.fillStyle = "rgba(214,226,255,0.1)"; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(214,226,246,0.8)"; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill(); };
// floor lamp on floor y gy: pole, arm, shade, a light cone, and the pool it spills on the ground; returns the light's x. k = 0..1 brightness
const lamp = (x, top, gy, k, arm = 92) => {
  const hx = x + arm, hy = top + 12;
  if (k > 0.01) {
    const cg = ctx.createLinearGradient(0, hy, 0, gy);
    cg.addColorStop(0, "rgba(245,166,64," + (0.32 * k).toFixed(3) + ")"); cg.addColorStop(1, "rgba(245,166,64," + (0.05 * k).toFixed(3) + ")");
    ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(hx - 30, hy + 22); ctx.lineTo(hx + 30, hy + 22); ctx.lineTo(hx + 280, gy + 6); ctx.lineTo(hx - 280, gy + 6); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(hx, gy - 14); ctx.scale(1, 0.2);
    const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, 340);
    pg.addColorStop(0, "rgba(245,166,64," + (0.6 * k).toFixed(3) + ")"); pg.addColorStop(1, "rgba(245,166,64,0)");
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 340, 0, 7); ctx.fill(); ctx.restore();
    glow(hx, hy + 26, 180, "255,190,100", 0.6 * k);
  }
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.fillStyle = "#222b3b"; ctx.beginPath(); ctx.ellipse(x, gy - 12, 34, 9, 0, 0, 7); ctx.fill();
  [[INK, 13], ["#38425a", 7]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, gy - 14); ctx.lineTo(x, top + 50); ctx.quadraticCurveTo(x, top + 8, x + arm * 0.78, top + 6); ctx.stroke(); });
  ctx.fillStyle = "#3a4560"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(hx - 24, hy - 4); ctx.lineTo(hx + 24, hy - 4); ctx.lineTo(hx + 44, hy + 22); ctx.lineTo(hx - 44, hy + 22); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = k > 0.05 ? "rgba(255,226,168," + Math.min(1, k).toFixed(2) + ")" : "#46506a"; ctx.beginPath(); ctx.ellipse(hx, hy + 24, 20, 7, 0, 0, 7); ctx.fill();
  return hx;
};
// a limb is a poly line with a dark outline under the fill
const limb = (pts, w, c) => {
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  [[INK, w + 7], [c, w]].forEach(([k, lw]) => { ctx.strokeStyle = k; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); });
};
// two-bone reach from (ax, ay) toward (bx, by); sg picks the bend side; returns [elbow x, y, hand x, y]
const ik = (ax, ay, bx, by, l1, l2, sg) => {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
  const m = Math.min(d, l1 + l2 - 0.5); dx = dx / d * m; dy = dy / d * m; d = m;
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [ax + dx * a / d - dy / d * h * sg, ay + dy * a / d + dx * h * sg / d, ax + dx, ay + dy];
};
// stick figure on floor y fy, u tall: round head stuck on the body (no face, no neck). o.main = glowing white, else grey;
// o.pose "sit" (on a stool) | stand; o.walk = walk phase (s.t * 9 walk, s.t * 13 run; 0 = still); o.amp = stride 0..1.3; o.lean = torso tilt in rad (0.15 run, 0.9 hunched);
// o.knees = 0..1 hands on the knees (tired); o.dir = 1 right | -1 left; ALWAYS draw people with this (any activity), never invent a new body;
// o.guitar = { ang } holds a guitar; o.play = 0..1 strum. Returns the absolute fret hand and strum hand points.
const stick = (x, fy, u, o = {}) => {
  const c = o.main ? WHITE : (o.color ?? GREY), sh = o.main ? "#d3c4ae" : "#7a8391", sit = o.pose === "sit", dir = o.dir ?? 1;
  const T = u * 0.34, hr = u * 0.105, L = u * 0.5, w = u * 0.065, p = o.walk ?? 0, am = o.amp ?? 1, lean = o.lean ?? 0;
  const hy = sit ? fy - L * 0.56 : fy - L, sy = hy - T + w * 0.9, out = {};
  ctx.save(); ctx.translate(x, 0); ctx.scale(dir, 1);
  if (o.main) glow(0, hy - T * 0.8, u * 0.8, "255,236,205", 0.2);
  if (sit) {
    ctx.fillStyle = "#2a3347"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-u * 0.17, hy + w * 0.5, u * 0.34, u * 0.05, 5); ctx.fill(); ctx.stroke();
    limb([[-u * 0.1, hy + u * 0.06], [-u * 0.12, fy]], 6, "#2a3347"); limb([[u * 0.1, hy + u * 0.06], [u * 0.12, fy]], 6, "#2a3347");
    limb([[0, hy], [u * 0.23, hy], [u * 0.21, fy]], w, sh);
    limb([[0, hy], [u * 0.26, hy + u * 0.01], [u * 0.28, fy]], w, c);
  } else {
    [1, 0].forEach((i) => {
      const ph = p + i * Math.PI, fx = p ? Math.sin(ph) * u * 0.18 * am + (1 - am) * (i ? 1 : -1) * u * 0.05 : (i ? 1 : -1) * u * 0.05, lift = p ? Math.max(0, Math.cos(ph)) * u * 0.08 * am : 0;
      const e = ik(0, hy, fx, fy - lift, L / 2, L / 2, -1);
      limb([[0, hy], [e[0], e[1]], [e[2], e[3]]], w, i ? sh : c);
    });
  }
  ctx.save(); ctx.translate(0, hy); ctx.rotate(lean); ctx.translate(0, -hy);
  limb([[0, hy], [0, hy - T]], w * 1.5, c);
  ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(0, hy - T - hr * 0.75, hr, 0, 7); ctx.fill(); ctx.stroke();
  let hands = [[(p ? Math.sin(p + Math.PI) * u * 0.14 * am : u * 0.035), sy + u * 0.44], [(p ? Math.sin(p) * u * 0.14 * am : -u * 0.03), sy + u * 0.44]];
  if (o.knees && !o.guitar) { // hands on the knees (tired): knee point turned with the torso lean
    const cs = Math.cos(-lean), sn = Math.sin(-lean), kx = u * 0.1, ky = L * 0.42;
    hands = hands.map((h) => [s.lerp(h[0], kx * cs - ky * sn, o.knees), s.lerp(h[1], hy + kx * sn + ky * cs, o.knees)]);
  }
  if (o.guitar) {
    const ga = o.guitar.ang, gl = u * 0.64, gx = u * 0.12, gy = hy - T * (sit ? 0.28 : 0.12), ca = Math.cos(ga), sa = Math.sin(ga);
    const pf = (k, off) => [gx + ca * gl * k - sa * off, gy + sa * gl * k + ca * off];
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(ga);
    const gr = ctx.createLinearGradient(0, -gl * 0.2, 0, gl * 0.2); gr.addColorStop(0, "#e6aa60"); gr.addColorStop(1, "#9a5f2c");
    ctx.fillStyle = INK; ctx.fillRect(gl * 0.2, -gl * 0.03, gl * 0.6, gl * 0.06); ctx.fillStyle = "#7a5230"; ctx.fillRect(gl * 0.22, -gl * 0.022, gl * 0.56, gl * 0.044);
    ctx.fillStyle = INK; ctx.fillRect(gl * 0.78, -gl * 0.05, gl * 0.1, gl * 0.1);
    ctx.fillStyle = gr; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, gl * 0.19, gl * 0.17, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(gl * 0.17, 0, gl * 0.13, gl * 0.11, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(gl * 0.1, 0, gl * 0.05, 0, 7); ctx.fill();
    ctx.restore();
    hands = [pf(0.5, 0), pf(0.04, (o.play ?? 0) * s.wave(3.2, u * 0.035))];
    out.fret = [x + dir * hands[0][0], hands[0][1]]; out.strum = [x + dir * hands[1][0], hands[1][1]];
  }
  hands.forEach((h, i) => { const e = ik(0, sy, h[0], h[1], u * 0.26, u * 0.26, 1); limb([[0, sy], [e[0], e[1]], [e[2], e[3]]], w, i ? c : sh); });
  ctx.restore(); ctx.restore();
  return out;
};
// a gold music note rising from (x, y) with phase k 0..1
const note = (x, y, k, a = 1, c = "245,166,64") => {
  if (k <= 0 || k >= 1) return;
  const al = Math.sin(k * Math.PI) * a, nx = x + Math.sin(k * 7) * 12, ny = y - k * 260;
  ctx.fillStyle = "rgba(" + c + "," + al.toFixed(2) + ")"; ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.ellipse(nx, ny, 10, 7.5, -0.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(nx + 9, ny - 2); ctx.lineTo(nx + 9, ny - 34); ctx.quadraticCurveTo(nx + 24, ny - 28, nx + 20, ny - 16); ctx.stroke();
};
// a typed quote: segs are [text, colour]; cps characters per second from t0; blinking orange caret
const typed = (lines, t0, cps, y0, size, lh) => {
  let n = Math.floor(Math.max(0, s.t - t0) * cps), cx = 360, cy = y0;
  ctx.font = "800 " + size + "px " + SANS; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  lines.forEach((segs, li) => {
    const w = ctx.measureText(segs.map((a) => a[0]).join("")).width, y = y0 + li * lh; let x = 360 - w / 2;
    segs.forEach(([tx, col]) => {
      const part = tx.slice(0, Math.max(0, n));
      if (part) { ctx.fillStyle = col ?? CREAM; ctx.fillText(part, x, y); cx = x + ctx.measureText(part).width; cy = y; }
      x += ctx.measureText(tx).width; n -= tx.length;
    });
  });
  if (s.t > t0 && Math.floor(s.t * 2.4) % 2 === 0) { ctx.fillStyle = ORANGE; ctx.fillRect(cx + 6, cy - size * 0.45, 4, size * 0.9); }
};
const lampK = () => s.clamp((s.t - 0.05) / 0.4, 0, 1) * (s.t < 0.5 ? 1 + s.wave(13, 0.2) : 1 + s.wave(0.7, 0.03));
// floor line of every person and of the lamp: y 800 keeps feet and legs above the subtitle (screen y 960+)
const FY = 800;
// FIRST call of every scene: moon + the one lamp (cone and floor pool) + both HUD pills + name plate.
// o = { day, stat: [label, value, colour?], tag: [text, x]?, u: height of the main person (default 400), sit: true if seated, lamp: { x?, top?, arm? }, moon: [x, y]?, flick: true on the first scene }.
// The lamp is ALWAYS drawn (never skip it); the plate (at most 3 words) is placed automatically just above the main person's head: pass u and sit so it never covers the head. Returns the lamp light x.
const scene = (o = {}) => {
  const l = o.lamp ?? {}, m = o.moon ?? [610, 330];
  moon(m[0], m[1]);
  const hx = lamp(l.x ?? 60, l.top ?? 380, FY, o.flick ? lampK() : 1 + s.wave(0.7, 0.03), l.arm ?? 92);
  pill("HARI", o.day, 98, 200, 0.1);
  if (o.stat) pill(o.stat[0], o.stat[1], 372, 200, 0.2, o.stat[2] ?? WHITE);
  if (o.tag) tag(o.tag[0], o.tag[1] ?? 330, FY - (o.u ?? 400) * (o.sit ? 0.83 : 1.05) - 36, 0.3);
  return hx;
};`;
var sc = () => `${oc}
// day 1: the lamp flickers on, a beginner sits on a stool, presses the strings and the pain counter climbs
scene({ day: 1, stat: ["NYERI", cnt(0, 9, 1, 0.9), cnt(0, 9, 1, 0.9) > 5 ? RED : WHITE], tag: ["LATIHAN 15 MENIT", 330], u: 400, sit: true, flick: true });
enter(0.2, () => {
  const f = stick(330, FY, 400, { main: true, pose: "sit", guitar: { ang: -0.5 }, play: 0.4 });
  if (f.fret && s.t > 0.9) { const q = (s.t * 1.3) % 1; ctx.strokeStyle = "rgba(240,90,74," + (1 - q).toFixed(2) + ")"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(f.fret[0], f.fret[1], 8 + q * 34, 0, 7); ctx.stroke(); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(f.fret[0], f.fret[1], 6, 0, 7); ctx.fill(); }
}, 30, 0.6);
for (let i = 0; i < 2; i++) note(430 + i * 60, 700,((s.t - 0.8 - i * 0.7) * 0.5) % 1, 0.28, "200,210,225");
s.sfx("click", 0.05, 0.5);
s.sfx("tick", 1.0, 0.4);
s.sfx("boing", 1.5, 0.3);`;
var uc = () => `${oc}
// the end: the quote is typed with its key phrase in orange; the lamp holds, counters settle on day 100 and 15 minutes
scene({ day: cnt(99, 100, 0.2, 0.3), stat: ["MENIT", cnt(0, 15, 0.5, 0.9)], lamp: { top: 600 }, moon: [650, 290] });
typed([[["Bukan soal jago."]], [["Yang penting, kamu"]], [["main lagi", ORANGE], [" malam ini."]]], 0.3, 34, 360, 46, 66);
stick(330, FY, 300, { main: true, pose: "sit", guitar: { ang: -0.5 }, play: 0.6 });
if (s.t > 2.2) note(420, 740,((s.t - 2.2) * 0.5) % 1, 0.7);
s.sfx("tick", 0.2, 0.4);
s.sfx("type", 0.5, 0.25);
s.sfx("correct", 2.3, 0.35);`;
var dc = () => `${Ps}
// the whole route at a glance: four numbered stops joined by a yellow line that fills as each is named
tag("4 LANGKAH · DARI GAJIAN", 60, 400, 0.1);
const names = ["Catat", "Pisah", "Otomatis", "Tahan"];
const xs = [110, 280, 450, 620], y = 520;
const fill = s.ease.inOut(s.clamp((s.t - 0.5) / 1.6, 0, 1));
ctx.strokeStyle = "rgba(150,180,240,0.3)"; ctx.lineWidth = 3;
ctx.beginPath(); ctx.moveTo(xs[0], y); ctx.lineTo(xs[3], y); ctx.stroke();
ctx.strokeStyle = YE; ctx.beginPath(); ctx.moveTo(xs[0], y); ctx.lineTo(s.lerp(xs[0], xs[3], fill), y); ctx.stroke();
names.forEach((n, i) => {
  const t0 = 0.3 + i * 0.45;
  enter(t0, () => {
    const on = s.lerp(xs[0], xs[3], fill) >= xs[i] - 1;
    ctx.fillStyle = on ? YE : NV2; ctx.strokeStyle = on ? YE : "rgba(220,230,255,0.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(xs[i], y, 30, 0, 7); ctx.fill(); ctx.stroke();
    txt(String(i + 1), xs[i], y + 1, 26, on ? NV2 : WH, { align: "center", weight: 800 });
    txt(n, xs[i], y + 58, 21, WH, { align: "center", weight: 600 });
  }, 12);
  s.sfx("tick", t0, 0.5);
});
enter(2.2, () => {
  txt("▲ MULAI: GAJIAN", 60, 640, 13, YE, { font: MONO, weight: 400, spacing: 1.5 });
  txt("▲ SELESAI", 660, 640, 13, YE, { font: MONO, weight: 400, spacing: 1.5, align: "right" });
}, 6);
ruler("Mulai Nabung", ["", "Catat", "Pisah"], 1);`;
var fc = () => `${Ps}
// step one as a checklist card: each line is ticked as it is spoken
step(1, "Catat", 0.05);
tag("SEBELUM GAJIAN", 60, 450, 0.25);
card(50, 490, 620, 220);
row(70, 510, 580, "Catat jajan harian", "KOPI · PARKIR · ONGKIR", 0.4, 1.3);
row(70, 590, 580, "Catat tagihan bulanan", "LISTRIK · PULSA · CICILAN", 0.7, 2.0);
enter(2.3, () => txt("+ CUKUP 2 MENIT SEHARI", 660, 742, 13, YE, { font: MONO, weight: 400, spacing: 1.5, align: "right" }), 6);
s.sfx("swipe", 0.4, 0.4);
s.sfx("click", 1.3, 0.7);
s.sfx("click", 2.0, 0.7);
ruler("Langkah 1 · Catat", ["Mulai", "Catat", "Pisah"], 1);`;
var mc = () => `${Ps}
// a counter card: the days fill one by one up to seven, the big count follows them
step(3, "Ulangi", 0.05);
tag("KEBIASAAN · 7 HARI", 60, 450, 0.2);
const days = Math.min(7, Math.floor(s.clamp((s.t - 0.6) / 0.28, 0, 7)));
enter(0.35, () => {
  card(50, 500, 620, 170);
  txt("HARI MENABUNG", 80, 548, 14, MU, { font: MONO, weight: 400, spacing: 2 });
  txt(String(Math.max(1, days)), 596, 548, 40, YE, { align: "right", weight: 800 });
  txt("/7", 640, 548, 40, WH, { align: "right", weight: 800 });
  tiles(80, 590, 560, 7, days, 0.6 + (days - 1) * 0.28);
});
for (let i = 0; i < 7; i++) s.sfx("tick", 0.6 + i * 0.28, 0.45);
check(360, 760, 2.7, 26);
s.sfx("correct", 2.7, 0.6);
ruler("Langkah 3 · Ulangi", ["Pisah", "Ulangi", "Tahan"], 1);`;
var hc = `const OL = "#3a2a20";
const W = (w = 1.6) => ({ stroke: OL, width: w, wobble: 0, hatch: false });
const N = { stroke: "none", wobble: 0, hatch: false };
const WALL = "#d8c7ad", WALL2 = "#c4b092", FLOOR = "#b4a184", WOOD = "#7a5638", WOOD2 = "#5e4029", WARM = "#f7dca2";
// light falling in from a window or a door: a pale shape, see-through
const beam = (pts, a = 0.2) => s.shape(pts, { fill: "#fff1cf", alpha: a, ...N });
// the edges sink into shade, like a film frame
const vignette = (k = 0.42) => {
  const g = ctx.createRadialGradient(360, 560, 240, 360, 600, 900);
  g.addColorStop(0, "rgba(24,16,10,0)");
  g.addColorStop(1, "rgba(24,16,10," + k + ")");
  ctx.save(); ctx.fillStyle = g; ctx.fillRect(-300, -300, 1320, 1900); ctx.restore();
};`;
var gc = () => `${hc}
// back wall and floor (the set fills the whole frame, under the subtitle too)
s.rect(0, 0, 720, 780, { fill: WALL, ...N });
s.rect(0, 762, 720, 18, { fill: WALL2, ...N });
s.rect(0, 780, 720, 520, { fill: FLOOR, ...N });
s.line(0, 780, 720, 780, W(2));
// the doorway full of morning light, the door swung open into the room
s.rect(410, 250, 200, 530, { fill: WARM, ...W(2) });
s.shape([[410, 250], [352, 282], [352, 772], [410, 780]], { fill: WOOD, ...W(2) });
s.circle(364, 520, 5, { fill: "#d8b25a", ...N });
beam([[410, 780], [610, 780], [720, 1280], [260, 1280]], 0.28);
beam([[610, 250], [720, 200], [720, 780], [610, 780]], 0.12);
// the wall clock, its long hand moving
s.circle(140, 210, 44, { fill: "#f4efe6", ...W(2) });
for (let h = 0; h < 12; h++) { const a = (h / 12) * Math.PI * 2; s.circle(140 + Math.cos(a) * 34, 210 + Math.sin(a) * 34, 2.5, { fill: OL, ...N }); }
const m = -1.2 + s.t * 0.25;
s.line(140, 210, 140 + Math.cos(m) * 30, 210 + Math.sin(m) * 30, W(3));
s.line(140, 210, 140 + Math.cos(-2.1) * 20, 210 + Math.sin(-2.1) * 20, W(4));
// the shoe rack by the wall
s.rect(40, 640, 210, 124, { fill: WOOD, ...W(2) });
s.line(40, 700, 250, 700, W(2));
[[80, 690], [170, 690]].forEach(([x, y]) => s.ellipse(x, y - 8, 30, 10, { fill: "#2e2622", ...W() }));
s.ellipse(110, 750, 30, 10, { fill: "#2e2622", ...W() });
// he crosses to the door and goes out into the light
const k = s.ease.inOut(s.clamp((s.t - 1.1) / 1.5, 0, 1));
s.person(s.lerp(250, 500, k), 800, { size: 470, pose: [["stand", 0], ["walk", 1.1]], stride: true, facing: 1, alpha: 1 - s.clamp((s.t - 2.5) / 0.4, 0, 1) });
vignette();
s.sfx("step", 1.3, 0.4);
s.sfx("step", 1.8, 0.4);`;
var _c = () => `${hc}
s.rect(0, 0, 720, 1280, { fill: "#eadcc2", ...N });
// two walls and the ground running to the far end of the alley
s.shape([[0, 0], [300, 340], [300, 700], [0, 1280]], { fill: "#cbb593", ...W(2) });
s.shape([[720, 0], [420, 340], [420, 700], [720, 1280]], { fill: "#bea786", ...W(2) });
s.shape([[0, 1280], [300, 700], [420, 700], [720, 1280]], { fill: "#ae9a7c", ...W(2) });
s.rect(300, 340, 120, 360, { fill: "#e0d0b2", ...W(1.4) });
// a dashed line down the middle, longer as it comes nearer
for (let i = 0; i < 6; i++) { const y = 720 + i * i * 16; s.line(360, y, 360, y + 8 + i * 6, { stroke: "#efe6d2", width: 2 + i, wobble: 0, hatch: false }); }
// a clothesline across, two cloths swaying
s.polyline([[300, 430], [330, 446], [390, 446], [420, 430]], W(1.2));
[[338, "#8a9a7a"], [378, "#b07a5a"]].forEach(([x, c], i) => s.group({ x, y: 446, rotate: s.wave(0.6, 0.06, i) }, () => s.rect(-9, 0, 18, 26, { fill: c, ...W(1.2) })));
beam([[300, 340], [420, 340], [560, 1280], [160, 1280]], 0.14);
// far away he keeps walking into the alley (seen from behind)
s.person(360, s.lerp(712, 700, s.p), { size: s.lerp(110, 92, s.p), pose: "walk", view: "back" });
// close by, at the edge of the frame, she watches from behind a pole
s.person(130, 1210, { size: 760, pose: [["stand", 0], ["look", 0.8]], facing: 1, build: "female", hijab: "#7d7aa8", shirt: "#8e96a3", dress: "#5b6077" });
s.rect(176, 0, 46, 1280, { fill: "#6f5d4a", ...W(2) });
vignette(0.5);`;
var yc = () => `${hc}
s.rect(0, 0, 720, 780, { fill: "#3d3b4c", ...N });
s.rect(0, 780, 720, 520, { fill: "#2c2b38", ...N });
s.line(0, 780, 720, 780, W(2));
// the window with the moon's blue light
s.rect(430, 220, 190, 200, { fill: "#6d7fa8", ...W(2) });
s.line(525, 220, 525, 420, W(2));
s.line(430, 320, 620, 320, W(2));
beam([[430, 420], [620, 420], [700, 780], [380, 780]], 0.1);
// the clothesline with three cloths
s.polyline([[40, 170], [200, 196], [380, 176]], W(1.2));
[[90, "#6f7a8c"], [170, "#8a6f5a"], [290, "#5f6b5a"]].forEach(([x, c], i) => s.group({ x, y: 186, rotate: s.wave(0.4, 0.04, i) }, () => s.rect(-16, 0, 32, 44, { fill: c, ...W(1.2) })));
// the bulb on its cord, warm glow
s.line(260, 0, 260, 250, W(1.2));
const g = ctx.createRadialGradient(260, 262, 4, 260, 300, 420);
g.addColorStop(0, "rgba(255,214,140,0.55)");
g.addColorStop(1, "rgba(255,214,140,0)");
ctx.save(); ctx.fillStyle = g; ctx.fillRect(-200, -100, 920, 1100); ctx.restore();
s.circle(260, 262, 12, { fill: "#ffe2a4", ...W(1.4) });
// the bench, its seat ~78px x size/300 above the feet
s.rect(110, 776, 500, 22, { r: 6, fill: WOOD, ...W(2) });
s.rect(140, 798, 16, 100, { fill: WOOD2, ...W(1.4) });
s.rect(564, 798, 16, 100, { fill: WOOD2, ...W(1.4) });
// side by side, facing the camera, a gap of silence between them
s.person(220, 900, { size: 400, build: "female", hijab: "#7d7aa8", shirt: "#8e96a3", dress: "#5b6077", pose: [["sit", 0], ["sitsad", 1.2]], view: "front", turn: 0 });
s.person(500, 900, { size: 420, pose: [["sitsad", 0], ["sitthink", 1.6]], view: "front", turn: 0 });
vignette(0.6);`;
var bc = `// TEKNIK Paper Cutout, BUKAN adegan. Helper ini dipakai untuk benda apa pun dari narasi.
const P = { biru: "#8fc7e8", hijau: "#a8d98f", tosca: "#6cc0a8", cokelat: "#b07a4f", kuning: "#ffd35c", oranye: "#f6a04d", pink: "#f3a6c0", putih: "#fffaf0", tinta: "#2c4a78" };
// getar stop-motion: bentuk berganti sedikit tiap 4 frame
const step = Math.floor(s.t * 7.5);
// titik-titik -> path kertas yang sedikit tidak rata (seperti digunting tangan)
const cut = (pts, seed) => {
  const p = new Path2D();
  pts.forEach(([x, y], i) => {
    const jx = (s.rand(seed * 97 + i * 3 + step * 131) - 0.5) * 2.4, jy = (s.rand(seed * 89 + i * 7 + step * 71) - 0.5) * 2.4;
    if (i) p.lineTo(x + jx, y + jy); else p.moveTo(x + jx, y + jy);
  });
  p.closePath();
  return p;
};
// satu lembar kertas: bayangan terangkat, tepi stiker putih, isian, serat & bintik
const paper = (pts, fill, seed = 1, lift = 6) => {
  const p = cut(pts, seed);
  ctx.save();
  ctx.translate(lift * 0.6, lift);
  ctx.fillStyle = "rgba(70,45,30,0.18)";
  ctx.fill(p);
  ctx.restore();
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineWidth = 18;
  ctx.strokeStyle = P.putih;
  ctx.stroke(p);
  ctx.fillStyle = fill;
  ctx.fill(p);
  ctx.clip(p);
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  // jumlah serat mengikuti luas lembar: kepadatan rata, lembar kecil tidak "berbulu", ringan di HP
  const n = Math.max(6, Math.min(60, Math.round((w * h) / 2600)));
  for (let i = 0; i < n; i++) {
    const fx = x0 + s.rand(seed * 31 + i) * w, fy = y0 + s.rand(seed * 53 + i) * h, a = s.rand(seed + i * 5) * Math.PI;
    ctx.strokeStyle = "rgba(80,50,30,0.12)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(fx + 4, fy + 6, 2, 2);
    }
  }
  ctx.restore();
};
// bentuk dasar sebagai titik-titik, untuk dirakit jadi benda
const oval = (cx, cy, rx, ry, n = 30) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * rx, cy + Math.sin((i / n) * Math.PI * 2) * ry]);
const box = (x, y, w, h, r = 22) => {
  const pts = [];
  [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]].forEach(([cx, cy, a0]) => {
    for (let k = 0; k <= 6; k++) pts.push([cx + Math.cos(a0 + (k / 6) * (Math.PI / 2)) * r, cy + Math.sin(a0 + (k / 6) * (Math.PI / 2)) * r]);
  });
  return pts;
};
// tulisan tangan di kertas bergaris bertepi sobek + selotip (aksen sesekali)
const note = (x, y, w, text, rot) => s.group({ x, y, rotate: rot }, () => {
  const top = Array.from({ length: 12 }, (_, i) => [-w / 2 + (i / 11) * w, -40 + (i % 2 ? 5 : 0)]);
  paper([...top, [w / 2, 40], [-w / 2, 40]], P.putih, 9, 4);
  ctx.save();
  ctx.fillStyle = P.tinta;
  ctx.font = "600 30px 'Patrick Hand', cursive";
  ctx.textAlign = "center";
  ctx.fillText(text, 0, 12);
  ctx.restore();
  s.rect(-30, -56, 60, 22, { fill: P.kuning, alpha: 0.85 });
});

// PEMAKAIAN: bentuk di bawah SENGAJA hanya kotak dan lingkaran sementara. Ganti dengan benda dari
// narasi (dirakit dari beberapa lembar), tata lapis belakang -> tengah -> depan, gerak pop + goyang kecil.
const k = s.spring(0.1, "snappy");
s.group({ x: 360, y: 500, scale: k, rotate: s.wave(0.7, 0.04) }, () => {
  paper(box(-170, -120, 340, 240), P.tosca, 1);
  paper(oval(0, -10, 80, 80), P.kuning, 2, 4);
});
// catatan sesekali: note(x, y, lebar, "kata pendek dari kalimatnya", miring)
s.sfx("paper", 0.12);`;
var xc = `// TEKNIK Kuas Tinta, BUKAN adegan. Helper ini dipakai untuk benda, tokoh, dan tempat apa pun dari narasi.
${Jo.slice(Jo.indexOf(`const SUMI`))}
// sapuan tinta encer untuk bidang luas (latar jauh, bayangan, kabut)
const wash = (pts, a, t0) => {
  const k = s.at(t0, 0.7);
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha = a * k;
  ctx.fillStyle = SUMI;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

// PEMAKAIAN: goresan di bawah SENGAJA hanya garis dan lengkung sementara. Ganti dengan benda dari
// narasi: tinta encer di belakang, satu goresan tebal untuk massanya, goresan tipis untuk detail.
wash([[60, 760], [360, 640], [660, 760], [660, 820], [60, 820]], 0.15, 0.1);
brush([[200, 700], [360, 600], [520, 700]], 0.3, 0.9, 18);
brush([[300, 560], [420, 540]], 1.2, 0.4, 7);
bloom(260, 680, 120, s.at(0.3, 0.8));
// stempel sesekali: seal(x, y, detik, "kata")
s.sfx("swish", 0.3, 0.4);`;
var Sc = `// TEKNIK Modern Flat, BUKAN adegan. Helper ini dipakai untuk benda apa pun dari narasi.
const C = { biru: "#4f6bff", coral: "#ff8a5c", kuning: "#ffd166", mint: "#5cd6a8", navy: "#1f2a44", abu: "#e9edf5", putih: "#ffffff" };
const flat = { wobble: 0, hatch: false, stroke: "none" };
// warna yang sama sedikit lebih gelap, untuk sisi bayangan
const shade = (hex, f = 0.8) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");
// bidang membulat dengan bayangan panjang flat 45 derajat di belakangnya
const card = (x, y, w, h, fill, r = 22, long = 0) => {
  if (long) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = C.navy;
    ctx.beginPath();
    ctx.moveTo(x + w, y + r); ctx.lineTo(x + w + long, y + r + long); ctx.lineTo(x + w + long, y + h + long); ctx.lineTo(x + r + long, y + h + long); ctx.lineTo(x + r, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  s.rect(x, y, w, h, { r, fill, ...flat });
};
// label kapsul (aksen sesekali)
const badge = (x, y, text, fill = C.navy) => {
  const w = text.length * 17 + 44;
  s.rect(x - w / 2, y - 26, w, 52, { r: 26, fill, ...flat });
  s.text(text, x, y + 1, { size: 26, color: C.putih });
};

// PEMAKAIAN: bentuk di bawah SENGAJA hanya kotak dan lingkaran sementara. Ganti dengan benda dari
// narasi (dirakit dari bidang flat), muncul dengan skala ease-out yang rapi.
const k = s.at(0.1, 0.5);
s.group({ x: 360, y: 520, scale: 0.85 + 0.15 * k, alpha: k }, () => {
  card(-160, -120, 320, 240, C.biru, 28, 60);
  card(-160, 60, 320, 60, shade(C.biru), 0);
  s.circle(0, -10, 70, { fill: C.kuning, ...flat });
});
// badge(x, y, "KATA", warna) sesekali
s.sfx("pop", 0.1);`;
var Cc = `const GOLD = "#f6cf6a", AMBER = "#f29a3c", RED = "#ff6b4a", TEAL = "#7ed8c8", BLUE = "#9ab8e6", CREAM = "#f7ecd5", DIM = "rgba(247,236,213,0.5)", TRACK = "rgba(255,240,210,0.07)";
const SANS = '"Poppins", "Plus Jakarta Sans", "Segoe UI", sans-serif', SERIF = '"Playfair Display", Georgia, serif';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.style ?? "normal") + " " + (o.weight ?? 800) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  ctx.fillText(String(str), x, y);
};
const on = (t0, len = 0.5) => s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 14, len = 0.45) => {
  const k = on(t0, len);
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
// italic serif caption line
const sub = (str, y, t0 = 0.15) => enter(t0, () => txt(str, 360, y, 21, DIM, { font: SERIF, weight: 400, style: "italic" }), 8);
// outlined pill label at the top: coloured edge and text on a dark fill
const tag = (str, x, y, c, t0 = 0) => enter(t0, () => {
  ctx.font = "800 24px " + SANS;
  const w = ctx.measureText(str).width + 54;
  ctx.fillStyle = "rgba(14,9,4,0.92)"; rr(x - w / 2, y - 24, w, 48, 24); ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
  txt(str, x, y + 1, 24, c);
}, 8);
// slim rule pill under the hero: faint fill, thin gold edge, cream text
const chip = (str, x, y, t0) => enter(t0, () => {
  ctx.font = "700 18px " + SANS;
  const w = ctx.measureText(str).width + 44;
  ctx.fillStyle = "rgba(255,240,210,0.04)"; rr(x - w / 2, y - 19, w, 38, 19); ctx.fill();
  ctx.strokeStyle = "rgba(246,207,106,0.55)"; ctx.lineWidth = 1.5; ctx.stroke();
  txt(str, x, y + 1, 18, CREAM, { weight: 700 });
}, 8);
// the hero word: big cream with one soft glow that breathes (the only shadowBlur of the scene)
const hero = (str, y, size, t0 = 0.3, c = CREAM) => enter(t0, () => {
  ctx.save(); ctx.shadowColor = "rgba(246,207,106,0.7)"; ctx.shadowBlur = 20 + s.wave(0.7, 5);
  txt(str, 360, y, size, c); ctx.restore();
}, 16, 0.6);
// glowing capsule gauge: track, fill to v (0..1) that grows from t0, dots on every sixth, dashed range up to span,
// value at the right. The glow is a wider faint capsule (no shadowBlur), so five gauges stay cheap.
const gauge = (x, y, w, v, span, c, t0, val, label) => {
  const k = on(t0, 0.4);
  if (k <= 0) return;
  const f = s.ease.out(s.clamp((s.t - t0 - 0.2) / 0.9, 0, 1)), h = 22, fw = Math.max(h, w * v * f);
  ctx.save(); ctx.globalAlpha *= k;
  if (label) txt(label, x, y - 30, 21, CREAM, { align: "left" });
  ctx.fillStyle = TRACK; rr(x, y - h / 2, w, h, h / 2); ctx.fill();
  if (span > v && f > 0.6) {
    ctx.save(); ctx.globalAlpha *= (f - 0.6) / 0.4; ctx.setLineDash([5, 5]); ctx.strokeStyle = c; ctx.lineWidth = 1.5;
    rr(x + w * v - 12, y - h / 2, w * (span - v) + 12, h, h / 2); ctx.stroke(); ctx.restore();
  }
  if (v > 0.01) {
    ctx.fillStyle = c; ctx.globalAlpha *= 0.2; rr(x - 5, y - h / 2 - 5, fw + 10, h + 10, h / 2 + 5); ctx.fill(); ctx.globalAlpha /= 0.2;
    rr(x, y - h / 2, fw, h, h / 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.3)"; rr(x + 8, y - h / 2 + 3, Math.max(0, fw - 16), 5, 2.5); ctx.fill();
  }
  for (let i = 1; i < 6; i++) {
    const dx = x + (w * i) / 6;
    ctx.fillStyle = dx < x + fw - 6 ? "rgba(45,24,6,0.6)" : "rgba(247,236,213,0.22)";
    ctx.beginPath(); ctx.arc(dx, y, 3.2, 0, 7); ctx.fill();
  }
  if (val) { ctx.globalAlpha *= s.clamp((f - 0.4) / 0.4, 0, 1); txt(val, x + w + 18, y + 1, 23, c, { align: "left" }); }
  ctx.restore();
};
// ruler under a gauge: labels spread evenly, hi = index of the bold one(s), unit in italic serif at the right end
const ruler = (x, y, w, labels, hi, t0, unit) => enter(t0, () => {
  const n = labels.length - 1;
  ctx.strokeStyle = "rgba(247,236,213,0.28)"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  labels.forEach((l, i) => {
    const tx = x + (w * i) / n, bold = Array.isArray(hi) ? hi.includes(i) : i === hi;
    ctx.beginPath(); ctx.moveTo(tx, y - 5); ctx.lineTo(tx, y + 5); ctx.stroke();
    txt(l, tx, y + 29, bold ? 21 : 15, bold ? CREAM : DIM, { weight: bold ? 800 : 600 });
  });
  if (unit) txt(unit, x + w + 18, y + 2, 16, DIM, { font: SERIF, weight: 400, style: "italic", align: "left" });
}, 8);`;
var wc = () => `${Cc}
tag("Tidur sehat", 360, 175, GOLD, 0);
sub("kebutuhan tidur orang dewasa", 232);
hero("8 jam", 420, 150, 0.3);
chip("dewasa · tiap malam", 360, 525, 0.6);
gauge(110, 640, 420, 8 / 12, 9 / 12, GOLD, 0.7, "7–9", "Tidur ideal");
ruler(110, 700, 420, ["0", "2", "4", "6", "8", "10", "12"], 4, 0.9, "jam");
s.sfx("pop", 0.05, 0.5); s.sfx("ding", 0.35, 0.4); s.sfx("tick", 0.95, 0.4);`;
var Ec = () => `${Cc}
tag("Tidur siang", 360, 175, AMBER, 0);
sub("singkat saja supaya malam tetap nyenyak", 232);
hero("20 menit", 400, 118, 0.3, GOLD);
chip("power nap · sebelum jam 3 sore", 360, 495, 0.6);
gauge(110, 590, 420, 20 / 90, 30 / 90, AMBER, 0.7, "20–30", "Pas");
gauge(110, 690, 420, 60 / 90, 0, RED, 1.2, "60+", "Terlalu lama, bangun pusing");
ruler(110, 740, 420, ["0", "15", "30", "45", "60", "75", "90"], [1, 2], 1.3, "menit");
s.sfx("pop", 0.05, 0.5); s.sfx("ding", 0.35, 0.4); s.sfx("tick", 0.9, 0.4); s.sfx("tick", 1.4, 0.4);`;
var Oc = `const INK = "#2a2f3a", CREAM = "#f4ecdd", GOLD = "#e8c07a", AMBER = "#b8743a", CORAL = LIGHT ? "#c8483a" : "#e0594a", GREEN = "#7fae6a";
const FG = LIGHT ? INK : CREAM, MU = LIGHT ? "rgba(42,47,58,0.55)" : "rgba(244,236,221,0.6)", HL = LIGHT ? AMBER : GOLD, CARD = LIGHT ? "#fffaf0" : "#2a3446";
const SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif', SERIF = '"Playfair Display", Georgia, serif', MONO = '"Space Mono", "Courier New", monospace';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.italic ? "italic " : "") + (o.weight ?? 800) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 22, len = 0.5) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
const rr = (x, y, w, h, r) => {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
};
// words of one line: key words (in hl, lowercase, no punctuation) are gold/coral serif italic, the rest bold sans
const runs = (line, hl, size) => String(line).split(" ").map((w) => {
  const c = hl[w.replace(/[.,!?"]/g, "").toLowerCase()];
  const font = c ? "italic 700 " + Math.round(size * 1.08) + "px " + SERIF : "800 " + size + "px " + SANS;
  ctx.font = font;
  return { w, font, color: c === true ? HL : c || FG, width: ctx.measureText(w + " ").width };
});
// headline: each line rises in 0.18 s after the last; key words in hl = {kata: warna|true}
const title = (lines, hl = {}, t0 = 0, y = 260, size = 60) => {
  lines.forEach((ln, i) => enter(t0 + i * 0.18, () => {
    const rs = runs(ln, hl, size), total = rs.reduce((a, r) => a + r.width, 0);
    let x = 360 - total / 2;
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    rs.forEach((r) => { ctx.font = r.font; ctx.fillStyle = r.color; ctx.fillText(r.w, x, y + i * size * 1.28); x += r.width; });
  }));
};
// typewriter quote: coral quote mark, serif italic lines typed one after another with a coral cursor
const quote = (lines, hl = {}, t0 = 0, y = 330, size = 44, cps = 17) => {
  enter(t0, () => txt("\\u201C", 360, y - 96, 130, CORAL, { font: SERIF, weight: 900 }), 14);
  let at = t0 + 0.4, cur = null;
  lines.forEach((ln, i) => {
    const rs = runs(ln, hl, size), full = rs.reduce((a, r) => a + r.width, 0), len = String(ln).length;
    const n = Math.floor(s.clamp((s.t - at) * cps, 0, len));
    let x = 360 - full / 2, used = 0;
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    rs.forEach((r) => {
      const take = Math.max(0, Math.min(r.w.length + 1, n - used)); used += r.w.length + 1;
      if (take > 0) { ctx.font = r.font; ctx.fillStyle = r.color; ctx.fillText((r.w + " ").slice(0, take), x, y + i * size * 1.4); }
      x += r.width;
    });
    if (n > 0 && n < len + 1) cur = { x: 360 - full / 2 + (rs.reduce((a, r) => a + r.width, 0) * n) / (len + 1), y: y + i * size * 1.4 };
    at += len / cps + 0.15;
  });
  if (cur && Math.floor(s.t * 2.6) % 2 === 0) { ctx.fillStyle = CORAL; ctx.fillRect(cur.x + 2, cur.y - size * 0.45, 3, size * 0.9); }
  return at;
};
// tiny letter-spaced header with a gold four-point star between the words
const brand = (a, b, y = 150, t0 = 0) => enter(t0, () => {
  txt(a, 330 - 12, y, 15, MU, { weight: 700, spacing: 5, align: "right" });
  txt(b, 390 + 12, y, 15, MU, { weight: 700, spacing: 5, align: "left" });
  star(360, y, 8, HL);
}, 8, 0.6);
const star = (x, y, r, c) => {
  ctx.fillStyle = c; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, d = i % 2 ? r * 0.28 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  ctx.closePath(); ctx.fill();
};
// soft light behind an object
const glow = (x, y, r, a = 0.35) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, (LIGHT ? "rgba(255,200,150," : "rgba(255,226,170,") + a + ")"); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
};
// sunburst: 16 wedges turn slowly around a white-hot bloom; grow = 0..1 (size of the bloom)
const rays = (cx, cy, grow = 1) => {
  const rot = s.t * 0.1, n = 16, R = 1100;
  ctx.fillStyle = LIGHT ? "rgba(240,160,90,0.45)" : "rgba(244,236,221,0.16)";
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = rot + (i * Math.PI * 2) / n, w = 0.115;
    ctx.moveTo(cx + Math.cos(a - w * 0.3) * 90, cy + Math.sin(a - w * 0.3) * 90);
    ctx.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R);
    ctx.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R);
    ctx.lineTo(cx + Math.cos(a + w * 0.3) * 90, cy + Math.sin(a + w * 0.3) * 90);
  }
  ctx.fill();
  const r = 105 * grow * (1 + s.wave(0.9, 0.03));
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2);
  g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.4, "rgba(255,244,220,0.6)"); g.addColorStop(1, "rgba(255,230,190,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 2, 0, 7); ctx.fill();
};
// flat paper-cut heart, r = half width
const heart = (x, y, r, c) => {
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + r * 0.95);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.9, y - r * 1.1, x, y - r * 0.45);
  ctx.bezierCurveTo(x + r * 0.9, y - r * 1.1, x + r * 1.5, y - r * 0.1, x, y + r * 0.95); ctx.fill();
};
// floating UI card with a soft two-layer shadow
const card = (x, y, w, h, r = 28) => {
  ctx.fillStyle = "rgba(0,0,0," + (LIGHT ? 0.07 : 0.22) + ")"; rr(x, y + 14, w, h, r); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0," + (LIGHT ? 0.08 : 0.2) + ")"; rr(x, y + 6, w, h, r); ctx.fill();
  ctx.fillStyle = CARD; rr(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = LIGHT ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.08)"; ctx.lineWidth = 1.5; rr(x, y, w, h, r); ctx.stroke();
};
// checklist row: round icon, label, square box that ticks green at second tk
const row = (x, y, w, label, col, tk) => {
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 30, y, 24, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.beginPath(); ctx.arc(x + 30, y, 9, 0, 7); ctx.fill();
  txt(label, x + 76, y, 30, FG, { align: "left", font: SERIF, weight: 700 });
  const k = s.ease.back(s.clamp((s.t - tk) / 0.35, 0, 1));
  ctx.strokeStyle = MU; ctx.lineWidth = 3; rr(x + w - 70, y - 20, 40, 40, 10); ctx.stroke();
  if (k > 0.02) {
    ctx.fillStyle = GREEN; rr(x + w - 70, y - 20, 40, 40, 10); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(x + w - 61, y); ctx.lineTo(x + w - 53, y + 8 * k); ctx.lineTo(x + w - 39, y - 9 * k); ctx.stroke();
  }
};
// chat bubble with three pulsing dots, drifting
const bubble = (x, y, t0, ph = 0) => enter(t0, () => {
  const dy = s.wave(0.5 + ph * 0.1, 6);
  ctx.fillStyle = "rgba(255,255,255,0.05)"; rr(x - 42, y - 22 + dy, 84, 44, 22); ctx.fill();
  ctx.strokeStyle = MU; ctx.lineWidth = 2; rr(x - 42, y - 22 + dy, 84, 44, 22); ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.fillStyle = FG; ctx.globalAlpha *= 0.55 + 0.45 * Math.max(0, Math.sin(s.t * 5 - i)); ctx.beginPath(); ctx.arc(x - 18 + i * 18, y + dy, 5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
}, 10, 0.4);
// labelled gold progress bar filling from second t0
const bar = (x, y, w, label, pct, t0, len = 1.1) => enter(t0, () => {
  const k = s.ease.inOut(s.clamp((s.t - t0) / len, 0, 1)) * pct;
  txt(label, x, y - 26, 16, MU, { font: MONO, weight: 700, spacing: 2, align: "left" });
  txt(Math.round(k * 100) + "%", x + w, y - 26, 16, HL, { font: MONO, weight: 700, align: "right" });
  ctx.fillStyle = LIGHT ? "rgba(42,47,58,0.12)" : "rgba(255,255,255,0.1)"; rr(x, y, w, 16, 8); ctx.fill();
  if (k > 0.01) { ctx.fillStyle = HL; rr(x, y, Math.max(16, w * k), 16, 8); ctx.fill(); }
});
// pointed-arch frame (mihrab) in thin gold, tracing itself from the base up over 1.3 s from t0
const arch = (x, y, w, h, t0 = 0) => {
  const p = s.ease.inOut(s.clamp((s.t - t0) / 1.3, 0, 1)), b = y + h, sh = y + h * 0.4, m = x + w / 2;
  ctx.beginPath(); ctx.moveTo(x, b); ctx.lineTo(x, sh);
  ctx.bezierCurveTo(x, y + h * 0.16, m - w * 0.2, y + h * 0.06, m, y); ctx.bezierCurveTo(m + w * 0.2, y + h * 0.06, x + w, y + h * 0.16, x + w, sh); ctx.lineTo(x + w, b);
  ctx.fillStyle = "rgba(244,236,221," + (0.035 * p).toFixed(3) + ")"; ctx.fill();
  ctx.setLineDash([h * 2.6 * p, h * 3]); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
};
// drinking glass with water that rises to level lv (0..1) from second t0; flat shapes only
const glass = (x, y, w, h, lv, t0 = 0) => {
  const k = s.ease.out(s.clamp((s.t - t0) / 1.2, 0, 1)) * lv, tw = w * 0.82, top = y - h / 2, bot = y + h / 2;
  const wy = bot - (h - 10) * k, ww = tw + (w - tw) * (1 - (wy - top) / h);
  ctx.fillStyle = "#6a8fb5";
  if (k > 0.01) { ctx.beginPath(); ctx.moveTo(x - ww / 2, wy); ctx.lineTo(x + ww / 2, wy); ctx.lineTo(x + tw / 2 - 6, bot - 6); ctx.lineTo(x - tw / 2 + 6, bot - 6); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = LIGHT ? INK : "#232c3b"; ctx.lineWidth = 5; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(x - w / 2, top); ctx.lineTo(x - tw / 2, bot); ctx.lineTo(x + tw / 2, bot); ctx.lineTo(x + w / 2, top); ctx.stroke();
};`;
var kc = () => `const LIGHT = true;
${Oc}
// HOOK: floating chat bubbles around a big opener: gold serif word, then white sans lines
bubble(110, 250, 0.1, 0); bubble(600, 290, 0.25, 1); bubble(95, 650, 0.4, 2);
glow(360, 470, 300, 0.2);
title(["Satu", "kebiasaan kecil..."], { satu: true }, 0.15, 430, 58);
brand("CATATAN", "SINAR", 150, 0);
s.sfx("pop", 0.1, 0.4); s.sfx("pop", 0.4, 0.4);`;
var Mc = () => `const LIGHT = true;
${Oc}
// light paper day: peach bloom, a checklist card whose boxes tick one by one
glow(360, 520, 420, 0.5);
brand("CATATAN", "SINAR", 150, 0);
enter(0.1, () => txt("Kabar gembira", 360, 235, 52, AMBER, { font: SERIF, italic: true, weight: 700 }), 16);
enter(0.3, () => {
  card(60, 320, 600, 380);
  txt("Biar tidak lupa, lakukan...", 360, 372, 22, MU, { font: SERIF, italic: true, weight: 600 });
  row(90, 460, 540, "Minum saat bangun", "#6a8fb5", 0.9);
  row(90, 560, 540, "Bawa botol sendiri", GOLD, 1.5);
  row(90, 660, 540, "Pasang alarm minum", "#b07a8a", 2.1);
}, 26, 0.6);
s.sfx("swipe", 0.3, 0.4); s.sfx("correct", 0.9, 0.4); s.sfx("correct", 1.5, 0.4); s.sfx("correct", 2.1, 0.4);`;
var Nc = `const GOLD = "#f7c548", SUN = "#ffe58a", NAVY = "#1d2358", BLACK = "#0e0f20", ORANGE = "#f28c38", PURPLE = "#7b4fd0", LILAC = "#c3a6ff", TEAL = "#4fd1b0", CREAM = "#fff1dc", MU = "rgba(255,241,220,0.62)";
const SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif', MONO = '"Space Mono", "Courier New", monospace';
const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 800) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 24, len = 0.45) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// pops in at (x, y) from second t0 with a small tilt that settles; fn draws around 0,0
const pop = (t0, x, y, fn, tilt = -0.08, len = 0.5) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k) + tilt * 0.25); ctx.scale(k, k); fn(k); ctx.restore();
};
// warm light behind the hero object, breathing slowly (one radial gradient)
const glow = (x, y, r, c = "255,196,110", a = 0.4) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * (1 + s.wave(0.6, 0.04)));
  g.addColorStop(0, "rgba(" + c + "," + a + ")"); g.addColorStop(1, "rgba(" + c + ",0)");
  ctx.fillStyle = g; ctx.fillRect(x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
};
// cheap soft shadow: two offset translucent shapes, no shadowBlur
const drop = (x, y, w, h, r) => {
  ctx.fillStyle = "rgba(10,4,10,0.16)"; rr(x - 6, y + 8, w + 12, h + 12, r + 6); ctx.fill();
  ctx.fillStyle = "rgba(10,4,10,0.22)"; rr(x, y + 12, w, h, r); ctx.fill();
};
const floorShadow = (x, y, w) => { ctx.fillStyle = "rgba(10,4,10,0.32)"; ctx.beginPath(); ctx.ellipse(x, y, w / 2, w * 0.07, 0, 0, 7); ctx.fill(); };
// near-black plaque with a thin gold border: small caption line, big gold line
const plaque = (x, y, w, h, small, big, bigSize = 52) => {
  drop(x, y, w, h, 22);
  ctx.fillStyle = BLACK; rr(x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; rr(x + 1, y + 1, w - 2, h - 2, 21); ctx.stroke();
  if (small) txt(small, x + w / 2, y + h * 0.27, 17, MU, { weight: 600 });
  txt(big, x + w / 2, y + h * (small ? 0.64 : 0.5), bigSize, GOLD);
};
// navy machine with a gold rim light down its right edge, a black screen, a glowing coin button
const device = (x, y, w, h, l1, l2) => {
  drop(x, y, w, h, 24);
  ctx.fillStyle = "#0b0d22"; rr(x - 5, y - 5, w + 10, h + 10, 28); ctx.fill();
  ctx.fillStyle = NAVY; rr(x, y, w, h, 24); ctx.fill();
  ctx.save(); rr(x, y, w, h, 24); ctx.clip();
  ctx.fillStyle = "rgba(247,197,72,0.18)"; ctx.fillRect(x + w * 0.62, y, w * 0.38, h);
  ctx.fillStyle = "rgba(247,197,72,0.35)"; ctx.fillRect(x + w * 0.82, y, w * 0.18, h);
  ctx.fillStyle = "rgba(247,197,72,0.7)"; ctx.fillRect(x + w - 12, y, 12, h);
  ctx.restore();
  ctx.fillStyle = BLACK; rr(x + 22, y + 26, w - 56, 96, 14); ctx.fill();
  txt(l1, x + w / 2 - 6, y + 62, 17, GOLD, { weight: 700 }); txt(l2, x + w / 2 - 6, y + 90, 17, GOLD, { weight: 700 });
  const cx = x + w / 2 - 6, cy = y + h * 0.5, pr = 30 + s.wave(1.4, 2);
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx, cy, pr + 7, 0, 7); ctx.fill();
  ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(cx, cy, pr, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.45)"; rr(x + 26, y + h - 62, w - 64, 12, 6); ctx.fill();
};
// a ticket centred on 0,0: coloured, two dark notches on the sides, dashed tear line, number, label
const ticket = (w, h, c, big, label) => {
  const x = -w / 2, y = -h / 2;
  drop(x, y, w, h, 16);
  ctx.fillStyle = c; rr(x, y, w, h, 16); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fillRect(x + 16, y + 2, w - 32, 3);
  ctx.fillStyle = "rgba(24,10,20,0.78)";
  ctx.beginPath(); ctx.arc(x, 0, h * 0.1, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w, 0, h * 0.1, 0, 7); ctx.fill();
  ctx.save(); ctx.setLineDash([6, 7]); ctx.strokeStyle = "rgba(255,241,220,0.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 26, h * 0.12); ctx.lineTo(x + w - 26, h * 0.12); ctx.stroke(); ctx.restore();
  txt(big, 0, -h * 0.14, h * 0.4, CREAM);
  txt(label, 0, h * 0.31, h * 0.14, CREAM, { weight: 800, spacing: 1.5 });
};
// small pill label (source, topic); o.light: cream pill for the call to action
const chip = (str, x, y, t0 = 0, o = {}) => enter(t0, () => {
  ctx.font = "700 18px " + SANS;
  const w = ctx.measureText(str).width + 36, cx = o.align === "center" ? x - w / 2 : x;
  ctx.fillStyle = o.light ? CREAM : "rgba(14,15,32,0.92)"; rr(cx, y - 20, w, 40, 20); ctx.fill();
  if (!o.light) { ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke(); }
  txt(str, cx + w / 2, y + 1, 18, o.light ? BLACK : GOLD, { weight: 700 });
}, 12);
// a teal tick in a circle that pops at t0
const check = (x, y, t0, r = 18, c = TEAL) => pop(t0, x, y, () => {
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.strokeStyle = BLACK; ctx.lineWidth = r * 0.22; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(-r * 0.42, 0); ctx.lineTo(-r * 0.1, r * 0.32); ctx.lineTo(r * 0.45, -r * 0.3); ctx.stroke();
}, 0, 0.3);
// navy phone with a gold rim, big time and two notification rows [text, dot colour, time]
const phone = (x, y, w, h, time, rows) => {
  drop(x, y, w, h, 36);
  ctx.fillStyle = "#0b0d22"; rr(x - 8, y - 8, w + 16, h + 16, 42); ctx.fill();
  ctx.fillStyle = NAVY; rr(x, y, w, h, 34); ctx.fill();
  ctx.save(); rr(x, y, w, h, 34); ctx.clip(); ctx.fillStyle = "rgba(247,197,72,0.3)"; ctx.fillRect(x + w - 22, y, 22, h); ctx.restore();
  txt(time, x + w / 2, y + 66, 56, CREAM);
  rows.forEach((r, i) => {
    const ry = y + 118 + i * 76;
    ctx.fillStyle = "#f6ead8"; rr(x + 18, ry, w - 44, 62, 16); ctx.fill();
    ctx.fillStyle = r[1]; ctx.beginPath(); ctx.arc(x + 46, ry + 31, 13, 0, 7); ctx.fill();
    txt(r[0], x + 70, ry + 22, 19, BLACK, { align: "left" });
    txt(r[2], x + 70, ry + 44, 15, "#7a6a60", { align: "left", weight: 600 });
  });
};
// faceless, neckless pill figure standing on (x, y), h tall; o.cap
const person = (x, y, h, o = {}) => {
  const c = o.color ?? "#f6eadb", sh = "#cbb9a6", bw = h * 0.3, hr = h * 0.12;
  ctx.save(); ctx.translate(x, y);
  floorShadow(0, 0, h * 0.55);
  ctx.fillStyle = c; rr(-bw / 2, -h + hr * 2, bw, h - hr * 2, bw / 2); ctx.fill();
  ctx.save(); rr(-bw / 2, -h + hr * 2, bw, h - hr * 2, bw / 2); ctx.clip(); ctx.fillStyle = sh; ctx.fillRect(bw * 0.1, -h, bw, h); ctx.restore();
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.arc(0, -h + hr, hr, 0, 7); ctx.fill();
  if (o.cap) { ctx.fillStyle = BLACK; ctx.beginPath(); ctx.roundRect(-hr * 0.8, -h - hr * 0.05, hr * 1.6, hr * 0.7, [hr * 0.5, hr * 0.5, 2, 2]); ctx.fill(); }
  ctx.restore();
};
// the hook title: lines of words that rise in one by one; words named in colors get that colour
const title = (lines, colors = {}, t0 = 0, y = 210, size = 50) => {
  let i = 0;
  lines.forEach((line, li) => {
    const words = line.split(" ");
    ctx.font = "800 " + size + "px " + SANS;
    const sp = ctx.measureText(" ").width, ws = words.map((w) => ctx.measureText(w).width);
    let x = 360 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
    words.forEach((w, wi) => {
      const key = w.replace(/[.,!?:]/g, ""), at = t0 + i++ * 0.09, wx = x;
      enter(at, () => txt(w, wx, y + li * size * 1.15, size, colors[key] ?? CREAM, { align: "left" }), 14, 0.3);
      x += ws[wi] + sp;
    });
  });
};
const jendela = (x = 430, y = 340, w = 210, h = 330) => {
  ctx.fillStyle = "#07091c"; rr(x - 12, y - 12, w + 24, h + 24, 14); ctx.fill();
  ctx.fillStyle = "#3a2a5c"; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#b8606a"; ctx.fillRect(x, y + h * 0.6, w, h * 0.4);
  ctx.fillStyle = "#f0a060"; ctx.fillRect(x, y + h * 0.82, w, h * 0.18);
  ctx.fillStyle = "#07091c"; ctx.fillRect(x + w / 2 - 5, y, 10, h); ctx.fillRect(x, y + h * 0.5 - 5, w, 10);
};
const hookDua = (a, b, time, rows) => {
  glow(360, 640, 320);
  enter(0, () => jendela(200, 410, 320, 250));
  enter(0.4, () => {
    phone(245, 500, 230, 300, time, rows);
    ctx.fillStyle = "#f6eadb";
    rr(222, 700, 44, 100, 22); ctx.fill(); rr(454, 700, 44, 100, 22); ctx.fill();
    rr(236, 668, 26, 56, 13); ctx.fill(); rr(458, 668, 26, 56, 13); ctx.fill();
  }, 30, 0.5);
  pop(0.8, 140, 440, () => ticket(190, 126, ORANGE, "?", a), -0.1);
  pop(1.05, 580, 440, () => ticket(190, 126, PURPLE, "?", b), 0.1);
  s.sfx("swipe", 0.4, 0.4); s.sfx("pop", 0.8, 0.6); s.sfx("pop", 1.05, 0.6);
};`;
var Pc = () => `${Nc}
// hook: the question as a title, two tilted tickets for the two choices over a phone showing the morning
title(["Bangun tidur.", "Kopi dulu atau", "sarapan dulu?"], { Kopi: ORANGE, sarapan: LILAC });
hookDua("KOPI", "SARAPAN", "06.45", [["Kopi", ORANGE, "06.50 · siap"], ["Sarapan", PURPLE, "07.00 · siap"]]);`;
var Ic = () => `${Nc}
// twilight sky (dusk theme draws sky and hills): the sun climbs a dotted arc, a source chip, a plaque for 8 hours
const cx = 360, cy = 770, R = 300;
chip("Saran ahli gizi", 40, 170, 0.1);
ctx.save(); ctx.setLineDash([2, 12]); ctx.lineCap = "round"; ctx.strokeStyle = "rgba(255,236,214,0.55)"; ctx.lineWidth = 3;
ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 0); ctx.stroke(); ctx.restore();
const p = s.ease.inOut(s.clamp(s.t / 2.4, 0, 1)), a = Math.PI * 0.88 - p * Math.PI * 0.5;
const sx = cx + R * Math.cos(a), sy = cy - R * Math.sin(a);
glow(sx, sy, 170, "255,214,140", 0.45);
ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(sx, sy, 52, 0, 7); ctx.fill();
ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(52, 560, 7, 0, 7); ctx.fill();
txt("tidur 22.00", 70, 560, 20, CREAM, { align: "left", weight: 700 });
enter(1.0, () => txt("pagi 06.00", sx, sy + 86, 20, CREAM, { weight: 700 }));
enter(0.5, () => plaque(180, 270, 360, 110, "puasa semalaman", "± 8 JAM", 46));
s.sfx("rise", 0.1, 0.4);
s.sfx("pop", 0.5, 0.6);`;
var Rc = `const INK = "#3b2f33", PINK = "#f4bfcb", PINK2 = "#fadde4", MINT = "#bfe3d0", TAN = "#d9b48f", BROWN = "#8a5a48", PAPER = "#fffdf7", CREAM = "#fdf6dc", HL = "#f3b6c6", SUN = "#f6d98a";
const SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif', HAND = '"Caveat", "Comic Sans MS", cursive', SERIF = '"Playfair Display", Georgia, serif';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.it ? "italic " : "") + (o.weight ?? 800) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  ctx.fillText(String(str), x, y);
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 16, len = 0.4) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// pops in around (x, y) from second t0 with a small tilt that settles; fn draws around 0,0
const pop = (t0, x, y, fn, tilt = -0.05, len = 0.5) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k)); ctx.scale(k, k); ctx.globalAlpha *= s.clamp(k * 1.5, 0, 1); fn(k); ctx.restore();
};
const ink = (w = 3) => { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = "round"; ctx.lineCap = "round"; };
// header: handwritten label top left, progress dots top right (i of n)
const head = (label, i, n = 6, c = BROWN) => {
  txt(label, 50, 150, 32, c, { font: HAND, weight: 700, align: "left", it: true });
  for (let j = 0; j < n; j++) { ctx.fillStyle = j === i ? c : "rgba(138,90,72,0.28)"; ctx.beginPath(); ctx.roundRect(530 + j * 24 + (j > i ? 14 : 0), 146, j === i ? 34 : 10, 10, 5); ctx.fill(); }
};
// wrapped words that fade in one by one; words listed in o.hot get a pink marker and italic serif
const words = (str, x, y, maxW, size, t0, c = INK, o = {}) => {
  const a0 = ctx.globalAlpha, lh = size * 1.32, step = o.step ?? 0.11, hot = o.hot ?? [];
  const f = (h) => (h ? "italic 600 " : (o.it ? "italic " : "") + (o.weight ?? 800) + " ") + size + "px " + (h ? SERIF : o.font ?? SANS);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  let cx = 0, cy = 0, i = 0;
  str.split(" ").forEach((w) => {
    const h = hot.includes(w.replace(/[.,!?]/g, ""));
    ctx.font = f(h);
    const ww = ctx.measureText(w).width, sp = size * 0.3;
    if (cx > 0 && cx + ww > maxW) { cx = 0; cy += lh; }
    const k = s.clamp((s.t - t0 - i++ * step) / 0.25, 0, 1);
    if (k > 0) {
      ctx.globalAlpha = a0 * k;
      if (h) { ctx.fillStyle = HL; ctx.fillRect(x + cx - 4, y + cy + size * 0.12, (ww + 8) * k, size * 0.38); }
      ctx.fillStyle = h ? BROWN : c; ctx.fillText(w, x + cx, y + cy + (1 - k) * 6);
    }
    cx += ww + sp;
  });
  ctx.globalAlpha = a0;
};
// heart sticker with an ink outline
const heart = (x, y, r, fill = PINK) => {
  ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, r * 0.9);
  ctx.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.7, -r * 1.3, 0, -r * 0.5); ctx.bezierCurveTo(r * 0.7, -r * 1.3, r * 1.6, -r * 0.2, 0, r * 0.9);
  ctx.fillStyle = fill; ctx.fill(); ink(3); ctx.stroke(); ctx.restore();
};
// ruled note paper with washi tape, centred on cx, cy; fn draws in local coords (0,0 = centre)
const note = (cx, cy, w, h, tilt, fn) => {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
  ctx.fillStyle = "rgba(59,47,51,0.13)"; ctx.beginPath(); ctx.roundRect(-w / 2 + 7, -h / 2 + 9, w, h, 12); ctx.fill();
  ctx.fillStyle = PAPER; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12); ctx.fill();
  ctx.strokeStyle = "#e6e0d4"; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let y = -h / 2 + 70; y < h / 2 - 10; y += 46) { ctx.moveTo(-w / 2 + 12, y); ctx.lineTo(w / 2 - 12, y); }
  ctx.stroke();
  ctx.strokeStyle = PINK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-w / 2 + 40, -h / 2 + 6); ctx.lineTo(-w / 2 + 40, h / 2 - 6); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12); ink(3.5); ctx.stroke();
  fn();
  ctx.fillStyle = "rgba(244,191,203,0.9)"; ctx.fillRect(-64, -h / 2 - 20, 128, 38);
  ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = -56; x < 60; x += 16) { ctx.moveTo(x, -h / 2 - 16); ctx.lineTo(x + 10, -h / 2 + 14); }
  ctx.stroke();
  ctx.restore();
};
// phone with a notes app, centred on cx, cy; fn draws in local coords
const phone = (cx, cy, w, h, fn) => {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = "rgba(59,47,51,0.14)"; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 12, w, h, 40); ctx.fill();
  ctx.fillStyle = PAPER; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 40); ctx.fill(); ink(4.5); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-34, -h / 2 + 16, 68, 20, 10); ctx.fill();
  txt("‹ Catatan", -w / 2 + 28, -h / 2 + 64, 18, BROWN, { align: "left", weight: 700 });
  txt("Selesai", w / 2 - 28, -h / 2 + 64, 18, BROWN, { align: "right", weight: 700 });
  fn();
  ctx.restore();
};
// thought bubble centred on cx, cy; dotted brown outline, handwritten speaker label, 2-3 centred lines
const bubble = (cx, cy, w, h, who, lines, fill, t0, tailX = 0) => pop(t0, cx, cy, () => {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 28); ctx.fill();
  ctx.save(); ctx.setLineDash([3, 6]); ctx.strokeStyle = BROWN; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.setLineDash([]); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(tailX, h / 2 + 18, 8, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(tailX + 4, h / 2 + 38, 5, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  txt(who, 0, -h / 2 + 26, 22, BROWN, { font: HAND, weight: 700, it: true });
  lines.forEach((l, i) => txt(l, 0, -h / 2 + 66 + i * 34, 26, INK, { weight: 700 }));
}, 0.03);
// ready-made note content: handwritten title + marker text; call inside note's fn (local coords, w ~600)
const memo = (title, str, hot, t0 = 0.35) => {
  txt(title, -230, -105, 30, BROWN, { font: HAND, weight: 700, it: true, align: "left" });
  words(str, -230, -40, 500, 34, t0, INK, { hot });
};
// ready-made phone content: title, subtitle and one mint cell per label (values 0..1 fill height); call inside phone's fn
const cells = (title, sub, labels, vals, t0 = 1.0) => {
  txt(title, -170, -140, 38, INK, { align: "left" });
  txt(sub, -170, -102, 22, BROWN, { font: HAND, weight: 700, it: true, align: "left" });
  const n = labels.length, g = 340 / n;
  labels.forEach((d, i) => {
    const k = s.ease.back(s.clamp((s.t - t0 - i * 0.16) / 0.3, 0, 1)), v = (vals[i] ?? 1) * Math.min(k, 1);
    ctx.fillStyle = "#ece6d8"; ctx.beginPath(); ctx.roundRect(-170 + i * g, 75, g - 10, 62, 10); ctx.fill();
    if (v > 0) { ctx.fillStyle = MINT; ctx.beginPath(); ctx.roundRect(-170 + i * g, 137 - 62 * v, g - 10, 62 * v, 10); ctx.fill(); ink(2.5); ctx.stroke(); }
    txt(d, -170 + i * g + (g - 10) / 2, 160, 20, BROWN, { font: HAND, weight: 700, it: true });
  });
};
// bowl of rice with a few steam wisps, centred on 0,0
const bowl = (r = 46) => {
  ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 0.8, Math.PI, 0); ctx.fill(); ink(3); ctx.stroke();
  ctx.fillStyle = MINT; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.quadraticCurveTo(r * 0.9, r * 0.75, 0, r * 0.78); ctx.quadraticCurveTo(-r * 0.9, r * 0.75, -r, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ink(2.5); ctx.strokeStyle = BROWN;
  for (let i = -1; i <= 1; i++) { const w = s.wave(0.7, 5); ctx.beginPath(); ctx.moveTo(i * r * 0.4, -r * 0.95); ctx.quadraticCurveTo(i * r * 0.4 + w, -r * 1.3, i * r * 0.4 - w, -r * 1.65); ctx.stroke(); }
};
// faceless, neckless figure standing on (x, y), h tall. o: { hijab } pink hijab (default off, use only when the story says so), { man } shirt and trousers, { kid } yellow tee. No flags = woman in a mint dress with a dark bun
const person = (x, y, h, o = {}) => {
  const bob = s.wave(0.9, 0.006), man = !!o.man, kid = !!o.kid, hijab = !!o.hijab && !man && !kid;
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = "rgba(59,47,51,0.16)"; ctx.beginPath(); ctx.ellipse(0, 4, h * 0.26, h * 0.035, 0, 0, 7); ctx.fill();
  ctx.scale(1, 1 + bob); ink(3.2);
  const hr = h * 0.115, top = -h + hr;
  if (!man && !kid) {
    ctx.fillStyle = MINT; ctx.beginPath(); ctx.moveTo(-h * 0.14, -h * 0.66); ctx.lineTo(h * 0.14, -h * 0.66); ctx.lineTo(h * 0.27, 0); ctx.lineTo(-h * 0.27, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -h * 0.55); ctx.lineTo(0, -h * 0.02); ctx.lineWidth = 2; ctx.stroke(); ink(3.2);
    if (hijab) {
      ctx.fillStyle = PINK; ctx.beginPath(); ctx.moveTo(0, top - hr * 1.2); ctx.bezierCurveTo(hr * 1.6, top - hr * 1.1, hr * 1.6, top + hr * 1.2, hr * 1.25, top + hr * 2.4); ctx.lineTo(-hr * 1.25, top + hr * 2.4); ctx.bezierCurveTo(-hr * 1.6, top + hr * 1.2, -hr * 1.6, top - hr * 1.1, 0, top - hr * 1.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAPER; ctx.beginPath(); ctx.ellipse(0, top + hr * 0.1, hr * 0.8, hr * 0.98, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.beginPath(); ctx.ellipse(-hr * 1.05, top + hr * 0.3, hr * 0.14, hr * 0.7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = CREAM; ctx.beginPath(); ctx.ellipse(0, -h * 0.45, h * 0.09, h * 0.045, 0, 0, 7); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, top - hr * 1.05, hr * 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(0, top, hr, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, top, hr, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill();
    }
  } else {
    const shirt = man ? TAN : SUN;
    ctx.fillStyle = "#c9e3d6"; ctx.beginPath(); ctx.roundRect(-h * 0.11, -h * 0.4, h * 0.09, h * 0.4, 6); ctx.roundRect(h * 0.02, -h * 0.4, h * 0.09, h * 0.4, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shirt; ctx.beginPath(); ctx.roundRect(-h * 0.15, -h * 0.74, h * 0.3, h * 0.38, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-h * 0.2, -h * 0.72, h * 0.07, h * 0.3, 8); ctx.roundRect(h * 0.13, -h * 0.72, h * 0.07, h * 0.3, 8); ctx.fill(); ctx.stroke();
    if (man) {
      ctx.fillStyle = PINK; ctx.beginPath(); ctx.roundRect(h * 0.18, -h * 0.4, h * 0.14, h * 0.11, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-h * 0.12, -h * 0.025, h * 0.1, h * 0.03, 6); ctx.roundRect(h * 0.02, -h * 0.025, h * 0.1, h * 0.03, 6); ctx.fill();
      ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(-h * 0.05, -h * 0.74); ctx.lineTo(0, -h * 0.66); ctx.lineTo(h * 0.05, -h * 0.74); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(h * 0.05, -h * 0.6, h * 0.06, h * 0.06, 3); ctx.stroke();
    }
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(0, top, hr, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, top, hr, Math.PI * 1.15, Math.PI * 1.85); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
};`;
var zc = () => `${Rc}
// hook: two people (woman with hijab, man) and their thought bubbles, left bubble white, right pink
head("diari dapur", 0);
person(180, 780, 380, { hijab: true });
person(550, 780, 380, { man: true });
bubble(200, 270, 330, 170, "Rina", ["Jajan tiap hari itu", "praktis banget."], PAPER, 0.3, -10);
bubble(530, 290, 330, 170, "Dimas", ["Tapi dompetku makin", "tipis tiap minggu."], PINK2, 1.0, 20);
s.sfx("pop", 0.3, 0.5);
s.sfx("pop", 1.0, 0.5);`;
var Vc = () => `${Rc}
// the tip in a notes app: seven day cells fill one by one as the days are said
head("diari dapur", 3, 6, CREAM);
pop(0, 360, 460, () => phone(0, 0, 420, 560, () => {
  words("Belanja sekali, masak seminggu. Uang jajan jadi aman.", -170, -45, 340, 26, 0.4, INK, { hot: ["aman"] });
  cells("masak 7 hari", "minggu ini", ["S", "S", "R", "K", "J", "S", "M"], [1, 1, 1, 1, 1, 1, 0.4]);
}), -0.03, 0.55);
for (let i = 0; i < 7; i++) s.sfx("tick", 1.0 + i * 0.16, 0.3);
s.sfx("swipe", 0, 0.4);`;
var Uc = `const TEAL = "#8fbac6", NAVY = "#2e3f66", NAVY2 = "#3d5282", TROU = "#1f2a47", GOLD = "#e2b455", GOLD2 = "#f3d283", WINE = "#7b2a3e", WINE2 = "#a23f55", PAPER = "#f5f2ea", SLATE = "#4a5568", SKIN = "#ecc9a6", HAIR = "#2a2630", GREEN = "#4a6b55", SKY = "#7fd0f0";
const CND = '"Barlow Condensed", "Arial Narrow", Impact, sans-serif', SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 700) + " " + size + "px " + (o.font ?? CND);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  ctx.fillText(String(str), x, y);
};
const enter = (t0, fn, dy = 22, len = 0.45) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
const pop = (t0, x, y, fn, tilt = -0.07, len = 0.5) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k)); ctx.scale(k, k); fn(k); ctx.restore();
};
const shade = (fn, l = 1) => {
  ctx.save(); ctx.fillStyle = "rgba(20,60,80,0.11)"; ctx.translate(11 * l, 18 * l); fn(); ctx.fill();
  ctx.fillStyle = "rgba(20,60,80,0.17)"; ctx.translate(-6 * l, -10 * l); fn(); ctx.fill(); ctx.restore();
};
const lay = (fn, fill, l = 1) => {
  shade(fn, l); ctx.fillStyle = fill; fn(); ctx.fill();
  ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
};
const stack = (fn, cols, step = 0.2, l = 1) => cols.forEach((c, i) => { ctx.save(); ctx.scale(1 - i * step, 1 - i * step); lay(fn, c, l); ctx.restore(); });
const circP = (r) => () => { ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); };
const heartP = (r) => () => { ctx.beginPath(); ctx.moveTo(0, r * 0.9); ctx.bezierCurveTo(-r * 1.25, r * 0.1, -r * 0.95, -r * 0.9, 0, -r * 0.4); ctx.bezierCurveTo(r * 0.95, -r * 0.9, r * 1.25, r * 0.1, 0, r * 0.9); ctx.closePath(); };
const cloudP = (w) => () => { const r = w * 0.2; ctx.beginPath(); ctx.arc(-w * 0.28, 0, r, 0, 7); ctx.moveTo(w * 0.18 + r * 1.2, 0); ctx.arc(w * 0.18, 0, r * 1.2, 0, 7); ctx.moveTo(w * 0.02 + r * 1.5, -r * 0.5); ctx.arc(w * 0.02, -r * 0.5, r * 1.5, 0, 7); ctx.roundRect(-w * 0.5, 0, w, r * 0.9, r * 0.45); };
const starP = (r) => () => { ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r); ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r); ctx.closePath(); };
const rectP = (w, h, r = 12) => () => { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r); };
const gshadow = (x, y, w) => { ctx.fillStyle = "rgba(20,60,80,0.2)"; ctx.beginPath(); ctx.ellipse(x, y, w / 2, w * 0.07, 0, 0, 7); ctx.fill(); };
const rug = (x, y, w) => {
  lay(() => { ctx.beginPath(); ctx.moveTo(x - w * 0.42, y - w * 0.2); ctx.lineTo(x + w * 0.5, y - w * 0.22); ctx.lineTo(x + w * 0.42, y + w * 0.06); ctx.lineTo(x - w * 0.5, y + w * 0.08); ctx.closePath(); }, GREEN, 0.5);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - w * 0.36, y - w * 0.16); ctx.lineTo(x + w * 0.43, y - w * 0.18); ctx.lineTo(x + w * 0.36, y + w * 0.02); ctx.lineTo(x - w * 0.43, y + w * 0.04); ctx.closePath(); ctx.stroke();
};
const person = (x, y, h, o = {}) => {
  const sit = o.pose === "sit", hr = h * (sit ? 0.12 : 0.086), bw = h * (sit ? 0.34 : 0.25), cy = -h + hr;
  const top = -h + hr * 1.7, hip = sit ? -h * 0.3 : -h * 0.42;
  ctx.save(); ctx.translate(x, y);
  gshadow(0, 0, h * (sit ? 1.0 : 0.6));
  if (sit) {
    lay(() => { ctx.beginPath(); ctx.roundRect(-h * 0.46, -h * 0.3, h * 0.92, h * 0.27, h * 0.13); }, TROU, 0.6);
    [-1, 1].forEach((d) => { ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(d * h * 0.3, -h * 0.05, h * 0.07, h * 0.035, 0, 0, 7); ctx.fill(); });
  } else {
    [-1, 1].forEach((d) => {
      lay(() => { ctx.beginPath(); ctx.roundRect(d * bw * 0.3 - bw * 0.19, hip, bw * 0.38, -h * 0.04 - hip, bw * 0.12); }, TROU, 0.5);
      ctx.fillStyle = HAIR; ctx.beginPath(); ctx.ellipse(d * bw * 0.3, -h * 0.02, bw * 0.24, h * 0.02, 0, 0, 7); ctx.fill();
    });
  }
  lay(() => { ctx.beginPath(); ctx.roundRect(-bw / 2, top, bw, hip - top + h * 0.1, bw * 0.32); }, NAVY, 0.8);
  ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, top + hr * 0.5); ctx.lineTo(0, top + h * 0.14); ctx.stroke();
  const arm = o.arm ?? "down", sy = top + h * 0.05;
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = h * 0.065; ctx.strokeStyle = NAVY2;
  [-1, 1].forEach((d) => {
    const ex = d * bw * (arm === "up" ? 0.95 : 0.62), ey = arm === "up" ? top : top + h * 0.2;
    const hx = d * (arm === "hold" ? bw * 0.18 : arm === "up" ? bw * 0.78 : arm === "knee" ? h * 0.26 : bw * 0.64);
    const hy = arm === "hold" ? top + h * 0.26 : arm === "up" ? -h - h * 0.09 : arm === "knee" ? -h * 0.3 : hip - h * 0.01;
    ctx.beginPath(); ctx.moveTo(d * bw * 0.45, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(hx, hy, h * 0.036, 0, 7); ctx.fill();
  });
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, cy, hr, 0, 7); ctx.fill();
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(0, cy, hr * 1.03, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, cy - hr * 0.5, hr * 1.04, hr * 0.55, 0, 0, 7); ctx.fill();
  ctx.restore();
};
const title = (lines, gold = [], t0 = 0, y = 200, size = 80) => {
  let i = 0;
  ctx.font = "700 " + size + "px " + CND;
  size *= Math.min(1, 620 / Math.max(...lines.map((l) => ctx.measureText(l.toUpperCase()).width + 4 * l.split(" ").length)));
  lines.forEach((line, li) => {
    const words = line.toUpperCase().split(" ");
    ctx.font = "700 " + size + "px " + CND;
    const sp = ctx.measureText(" ").width + 4, ws = words.map((w) => ctx.measureText(w).width);
    let x = 360 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
    words.forEach((w, wi) => {
      const key = w.toLowerCase().replace(/[.,!?:]/g, ""), at = t0 + i++ * 0.1, wx = x, wy = y + li * size * 0.98, g = gold.includes(key);
      enter(at, () => {
        txt(w, wx, wy + 4, size, g ? "#8d6a22" : "rgba(20,60,80,0.35)", { align: "left" });
        txt(w, wx, wy, size, g ? GOLD : PAPER, { align: "left" });
      }, 16, 0.3);
      x += ws[wi] + sp;
    });
  });
};
const book = (x, y, w, n = 0) => {
  const h = w * 0.72;
  ctx.save(); ctx.translate(x, y);
  lay(rectP(w, h, 14), WINE, 0.9);
  ctx.save(); ctx.translate(0, -4); lay(rectP(w * 0.94, h * 0.92, 10), PAPER, 0.5); ctx.restore();
  ctx.strokeStyle = "rgba(74,85,104,0.45)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -h * 0.44); ctx.lineTo(0, h * 0.4); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const ly = -h * 0.22 + i * h * 0.26, k = s.clamp(n - i, 0, 1);
    ctx.strokeStyle = "rgba(74,85,104,0.25)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w * 0.4, ly + 14); ctx.lineTo(w * 0.4, ly + 14); ctx.stroke();
    if (k > 0) {
      ctx.save(); ctx.translate(-w * 0.34, ly); stack(starP(15), [GOLD, GOLD2], 0.25, 0.3); ctx.restore();
      ctx.strokeStyle = NAVY; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-w * 0.2, ly + 4); ctx.lineTo(-w * 0.2 + w * 0.5 * k, ly + 4); ctx.stroke();
    }
  }
  ctx.restore();
};
const pen = () => { lay(() => { ctx.beginPath(); ctx.roundRect(0, -13, 150, 26, 8); }, GOLD, 0.4); ctx.fillStyle = NAVY; ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(-26, 0); ctx.lineTo(0, 13); ctx.closePath(); ctx.fill(); };
const cup = (x, y, w) => {
  ctx.save(); ctx.translate(x, y); gshadow(0, w * 0.5, w * 1.2);
  ctx.strokeStyle = PAPER; ctx.lineWidth = w * 0.1; ctx.beginPath(); ctx.arc(w * 0.46, 0, w * 0.2, -1.2, 1.2); ctx.stroke();
  lay(() => { ctx.beginPath(); ctx.moveTo(-w * 0.5, -w * 0.38); ctx.lineTo(w * 0.5, -w * 0.38); ctx.quadraticCurveTo(w * 0.46, w * 0.5, 0, w * 0.5); ctx.quadraticCurveTo(-w * 0.46, w * 0.5, -w * 0.5, -w * 0.38); ctx.closePath(); }, PAPER, 0.7);
  ctx.fillStyle = "#7a5238"; ctx.beginPath(); ctx.ellipse(0, -w * 0.38, w * 0.46, w * 0.07, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(245,242,234,0.7)"; ctx.lineWidth = 6; ctx.lineCap = "round";
  [-1, 1].forEach((d) => { const w2 = s.wave(0.5, 6, d); ctx.beginPath(); ctx.moveTo(d * w * 0.2, -w * 0.52); ctx.quadraticCurveTo(d * w * 0.2 + 14 + w2, -w * 0.7, d * w * 0.2, -w * 0.88); ctx.stroke(); });
  ctx.restore();
};
const moonP = (r) => () => { ctx.beginPath(); ctx.arc(0, 0, r, -1.2, 1.2, true); ctx.quadraticCurveTo(-r * 0.1, 0, r * 0.36, -r * 0.93); ctx.closePath(); };
const hero = (kind, r) => {
  if (kind === "heart") stack(heartP(r), [WINE, WINE2, "#c05a70"], 0.2, 1);
  else if (kind === "moon") stack(moonP(r), [GOLD, GOLD2, "#fbe7b0"], 0.14, 1);
  else if (kind === "shield") stack(() => { ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.82, -r * 0.7); ctx.lineTo(r * 0.82, 0); ctx.quadraticCurveTo(r * 0.8, r * 0.7, 0, r); ctx.quadraticCurveTo(-r * 0.8, r * 0.7, -r * 0.82, 0); ctx.lineTo(-r * 0.82, -r * 0.7); ctx.closePath(); }, [GOLD, NAVY, NAVY2, GOLD2], 0.14, 1);
  else if (kind === "clock") {
    stack(circP(r), [GOLD, PAPER], 0.08, 1);
    ctx.strokeStyle = SLATE; ctx.lineCap = "round";
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.55); ctx.stroke();
    ctx.lineWidth = 10; ctx.save(); ctx.rotate(s.t * 0.5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.7); ctx.stroke(); ctx.restore();
  } else {
    ctx.save(); ctx.rotate(s.t * 0.12);
    for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); lay(() => { ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 1.15); ctx.lineTo(0, -r * 1.8); ctx.lineTo(r * 0.1, -r * 1.15); ctx.closePath(); }, i % 2 ? GOLD2 : GOLD, 0.15); }
    ctx.restore(); stack(circP(r), [GOLD, GOLD2, "#fbe7b0"], 0.18, 0.8);
  }
};
const ground = () => {
  [["#6f9fae", 760, 705, 0.6], [GREEN, 790, 745, 0.4]].forEach(([c, b, top, l], i) => { ctx.save(); ctx.translate(0, b); lay(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, top - b + 20); ctx.quadraticCurveTo(200 + i * 60, top - b - 20, 400, top - b + 25 + i * 8); ctx.quadraticCurveTo(580, top - b + 50, 720, top - b + 10); ctx.lineTo(720, 0); ctx.closePath(); }, c, l); ctx.restore(); });
};
const window_ = (x, y, w, h) => {
  ctx.save(); ctx.translate(x, y); lay(rectP(w, h, 10), PAPER, 0.8);
  ctx.fillStyle = "#cfe6ec"; ctx.fillRect(-w * 0.43, -h * 0.45, w * 0.86, h * 0.9);
  ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.moveTo(-w * 0.43, -h * 0.45); ctx.lineTo(-w * 0.05, -h * 0.45); ctx.lineTo(-w * 0.43, h * 0.1); ctx.fill();
  ctx.strokeStyle = PAPER; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, -h * 0.45); ctx.lineTo(0, h * 0.45); ctx.moveTo(-w * 0.43, 0); ctx.lineTo(w * 0.43, 0); ctx.stroke();
  ctx.restore();
};
const plant = (x, y, h) => {
  ctx.save(); ctx.translate(x, y); gshadow(0, 0, h * 0.5);
  [-0.6, -0.25, 0.1, 0.45].forEach((a, i) => { ctx.save(); ctx.translate(0, -h * 0.2); ctx.rotate(a + s.wave(0.3, 0.03, i)); lay(() => { ctx.beginPath(); ctx.ellipse(0, -h * 0.3, h * 0.09, h * 0.3, 0, 0, 7); }, i % 2 ? GREEN : "#5f8a6e", 0.4); ctx.restore(); });
  lay(() => { ctx.beginPath(); ctx.moveTo(-h * 0.17, -h * 0.22); ctx.lineTo(h * 0.17, -h * 0.22); ctx.lineTo(h * 0.12, 0); ctx.lineTo(-h * 0.12, 0); ctx.closePath(); }, GOLD, 0.4);
  ctx.restore();
};
`;
var Wc = () => `${Uc}
title(["Jurnal syukur", "tiap pagi"], ["syukur"]);
pop(0.1, 170, 460, () => window_(0, 0, 170, 250), 0);
pop(0.2, 600, 700, () => plant(0, 0, 220), 0.05);
rug(360, 780, 520);
pop(0.3, 360, 780, () => person(0, 0, 400, { pose: "sit", arm: "hold" }), 0.04);
pop(0.6, 360, 740, () => book(0, 0, 270, 0), -0.04);
pop(0.85, 580, 500, () => stack(starP(60), [GOLD, GOLD2], 0.25, 0.9), 0.25);
pop(1.05, 130, 700, () => stack(heartP(40), [WINE, WINE2], 0.2, 0.8), -0.15);
enter(1.5, () => { ctx.save(); ctx.translate(520, 790 + s.wave(0.6, 6)); ctx.rotate(-0.5); pen(); ctx.restore(); }, 14, 0.4);
s.sfx("pop", 0.3, 0.5);
s.sfx("pop", 0.6, 0.5);
s.sfx("sparkle", 0.85, 0.4);`;
var qc = () => `${Uc}
title(["Lindungi hati", "dari amarah"], ["lindungi"], 0, 190, 74);
pop(0.1, 170, 480, () => window_(0, 0, 150, 220), 0);
pop(0.2, 610, 700, () => plant(0, 0, 200), 0.05);
ground();
pop(0.3, 470, 580, () => hero("shield", 185), 0.05);
pop(0.7, 175, 790, () => person(0, 0, 400, { arm: "hold" }), 0.03);
pop(1.1, 590, 450, () => stack(starP(50), [GOLD, GOLD2], 0.25, 0.8), 0.2);
pop(1.3, 600, 600, () => stack(heartP(44), [WINE, WINE2], 0.2, 0.8), -0.15);
s.sfx("pop", 0.3, 0.5);
s.sfx("whoosh", 0.7, 0.3);
s.sfx("sparkle", 1.1, 0.4);`;
var Yc = `const CORAL = "#f2705a", ORANGE = "#f08a3c", MINT = "#7ee0b0", CREAM = "#f4f1ea", AMBER = "#f6c45a", VIOLET = "#7a6ae0", MU = "rgba(244,241,234,0.6)", PANEL = "rgba(20,27,60,0.9)";
const SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif', MONO = '"Space Mono", "Courier New", monospace';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 800) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "left"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 18, len = 0.42) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// pops in at (x, y) with a small tilt that settles; fn draws around 0,0
const pop = (t0, x, y, fn, tilt = -0.06, len = 0.5) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k)); ctx.scale(k, k); fn(k); ctx.restore();
};
const mix = (a, b, k) => {
  const f = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = f(a), B = f(b);
  return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",") + ")";
};
const rp = (v) => "Rp " + String(Math.max(0, Math.round(v))).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ".");
// orange EPISODE tag, top left; the same text in every scene of one video
const tag = (str, t0 = 0) => enter(t0, () => {
  ctx.font = "700 15px " + MONO;
  const w = ctx.measureText(str).width + 24;
  ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.roundRect(48, 148, w, 28, 5); ctx.fill();
  txt(str, 60, 163, 15, "#1a0f08", { font: MONO, weight: 700 });
}, 10);
// left-aligned bold title, one or two lines; keys = { word: colour } for the keywords
const title = (lines, keys = {}, t0 = 0.1, y = 218, size = 44) => lines.forEach((ln, i) => enter(t0 + i * 0.12, () => {
  ctx.font = "800 " + size + "px " + SANS; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  let x = 48;
  ln.split(" ").forEach((w) => {
    ctx.fillStyle = keys[w.replace(/[.,?!]/g, "")] ?? CREAM; ctx.fillText(w, x, y + i * (size + 8));
    x += ctx.measureText(w + " ").width;
  });
}, 16));
// big mono balance at the bottom of the art area; rolls from "from" to "to" between a and b seconds
const ticker = (label, from, to, a, b, fmt, c = CREAM, c2 = c, t0 = 0.3) => enter(t0, () => {
  const p = s.ease.inOut(s.clamp((s.t - a) / Math.max(0.1, b - a), 0, 1));
  txt(label, 48, 706, 15, MU, { font: MONO, weight: 700, spacing: 1 });
  txt(fmt(s.lerp(from, to, p)), 48, 752, 58, p >= 1 ? c2 : c, { font: MONO, weight: 800 });
}, 14);
// dark transparent ledger card with mono heading and rows that appear when spoken; "-" is coral, "+" mint
const ledger = (head, rows, t0, y = 545) => enter(t0, () => {
  ctx.fillStyle = PANEL; ctx.beginPath(); ctx.roundRect(48, y, 624, 40 + rows.length * 32, 14); ctx.fill();
  txt(head, 70, y + 22, 13, MU, { font: MONO, weight: 700, spacing: 1 });
  rows.forEach((r, i) => enter(t0 + 0.25 + i * 0.3, () => {
    txt(r[0], 70, y + 56 + i * 32, 21, CREAM, { weight: 700 });
    const c = r[1][0] === "+" ? MINT : r[1][0] === "-" || r[1][0] === "\\u2212" ? CORAL : CREAM;
    txt(r[1], 650, y + 56 + i * 32, 21, c, { font: MONO, weight: 700, align: "right" });
  }, 10, 0.3));
}, 12);
// vote pill: coloured label + short description
const vote = (lab, desc, c, x, y, t0) => pop(t0, x, y, () => {
  ctx.font = "800 20px " + SANS; const w = ctx.measureText(lab).width + 34;
  ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(0, -22, w, 44, 22); ctx.fill();
  txt(lab, 17, 1, 20, "#1a0f08", { weight: 800 });
  txt(desc, w + 14, 1, 19, CREAM, { weight: 600 });
}, 0.04);
// segmented share bar: segs = [[label, share, colour]]; fills one segment at a time from t0
const segbar = (segs, t0, y = 580) => enter(t0, () => {
  ctx.fillStyle = "rgba(20,27,60,0.7)"; ctx.beginPath(); ctx.roundRect(48, y, 624, 26, 13); ctx.fill();
  let x = 48; const tot = segs.reduce((a, q) => a + q[1], 0) || 1;
  segs.forEach((q, i) => {
    const w = 624 * q[1] / tot, k = s.ease.out(s.clamp((s.t - t0 - 0.2 - i * 0.45) / 0.45, 0, 1));
    if (k > 0) { ctx.fillStyle = q[2]; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, Math.max(0, w * k - 4), 22, 11); ctx.fill(); txt(q[0], x + w / 2, y + 48, 15, CREAM, { font: MONO, weight: 700, align: "center" }); }
    x += w;
  });
}, 12);
// isometric hero: origin (360, 430); i runs down-right, j down-left; z lifts in pixels
const P = (i, j, z = 0) => [360 + (i - j) * 60, 430 + (i + j) * 30 - z * 1.1];
const poly = (pts, c) => { ctx.beginPath(); pts.forEach((p, n) => (n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); };
// extruded box over cells (i..i+a, j..j+b), height h above z; left face lighter than right, bright rim on top
const box = (i, j, a, b, h, c, z = 0) => {
  poly([P(i, j + b, z), P(i + a, j + b, z), P(i + a, j + b, z + h), P(i, j + b, z + h)], mix(c, "#000000", 0.28));
  poly([P(i + a, j, z), P(i + a, j + b, z), P(i + a, j + b, z + h), P(i + a, j, z + h)], mix(c, "#000000", 0.5));
  poly([P(i, j, z + h), P(i + a, j, z + h), P(i + a, j + b, z + h), P(i, j + b, z + h)], mix(c, "#ffffff", 0.14));
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 1.5; ctx.beginPath();
  const e0 = P(i, j + b, z + h), e1 = P(i + a, j + b, z + h), e2 = P(i + a, j, z + h);
  ctx.moveTo(e0[0], e0[1]); ctx.lineTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.stroke();
};
// pyramid roof over cells (i..i+a, j..j+b) starting at height z
const roof = (i, j, a, b, z, h, c) => {
  const ap = P(i + a / 2, j + b / 2, z + h);
  poly([P(i, j + b, z), P(i + a, j + b, z), ap], mix(c, "#000000", 0.15));
  poly([P(i + a, j, z), P(i + a, j + b, z), ap], mix(c, "#000000", 0.45));
};
// glowing floor tile under the hero, pulsing softly
const plat = () => {
  const gl = ctx.createRadialGradient(360, 440, 0, 360, 440, 250 * (1 + s.wave(0.6, 0.03)));
  gl.addColorStop(0, "rgba(246,196,90,0.30)"); gl.addColorStop(1, "rgba(246,196,90,0)");
  ctx.fillStyle = gl; ctx.fillRect(90, 190, 540, 500);
  const c = [P(-1.5, -1.5), P(1.5, -1.5), P(1.5, 1.5), P(-1.5, 1.5)];
  poly([c[3], c[2], [c[2][0], c[2][1] + 14], [c[3][0], c[3][1] + 14]], "#0d1230");
  poly([c[2], c[1], [c[1][0], c[1][1] + 14], [c[2][0], c[2][1] + 14]], "#090d24");
  poly(c, "#1d2656");
  ctx.save(); ctx.setLineDash([8, 10]); ctx.strokeStyle = "rgba(246,196,90,0.55)"; ctx.lineWidth = 2;
  ctx.beginPath(); c.forEach((p, n) => (n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.stroke(); ctx.restore();
};
// a block that drops in from above to its spot: fn draws the box; lands at t0 + len
const drop = (t0, fn, len = 0.5) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.translate(0, -(1 - k) * 60); fn(); ctx.restore();
};
// tiny faceless pill figure standing on the tile at cell (i, j), z lifts it; head touches the body (no neck)
const tokoh = (t0, i, j, c = CREAM, z = 0) => pop(t0, 0, 0, () => {
  const p = P(i, j, z), b = s.wave(1.4, 1.5);
  ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(p[0], p[1], 26, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(p[0] - 19, p[1] - 80 + b, 38, 80, 19); ctx.fill();
  ctx.fillStyle = mix(c, "#000000", 0.18); ctx.beginPath(); ctx.roundRect(p[0] + 4, p[1] - 80 + b, 15, 80, 9); ctx.fill();
  ctx.fillStyle = ORANGE; ctx.fillRect(p[0] - 19, p[1] - 38 + b, 38, 9);
}, 0.05);
// small isometric house (box + pyramid roof + one warm window) on cells (i..i+a, j..j+b); use 1-2 per scene, never a city
const rumah = (t0, i, j, a = 0.9, b = 0.9, h = 34, wall = "#e9d9c4", rc = CORAL) => drop(t0, () => {
  box(i, j, a, b, h, wall); roof(i, j, a, b, h, 26, rc);
  const w = P(i + a * 0.5, j + b, h * 0.45); ctx.fillStyle = AMBER; ctx.fillRect(w[0] - 7, w[1] - 8, 14, 14);
}, 0.45);`;
var Xc = () => `${Yc}
// 24 hours as a stack of coloured time blocks; the last block is what is left
tag("EPISODE 1");
title(["Sehari 24 jam,", "sisanya berapa?"], { berapa: CORAL });
plat();
drop(0.05, () => box(-0.7, -0.7, 1.4, 1.4, 34, VIOLET));
drop(0.25, () => box(-0.7, -0.7, 1.4, 1.4, 34, ORANGE, 34));
drop(1.4, () => box(-0.7, -0.7, 1.4, 1.4, 18, MINT, 68));
rumah(0.1, 0.8, -1.45, 0.7, 0.7, 34);
tokoh(0.3, -1.4, 1.0);
ledger("JATAH HARI \\u00b7 ILUSTRASI", [["Tidur", "\\u22128 jam"], ["Kerja", "\\u22128 jam"], ["Jalan dan makan", "\\u22122 jam"]], 0.7);
ticker("sisa waktu", 24, 6, 0.8, 2.2, (v) => Math.round(v) + " jam", CREAM, MINT);
s.sfx("pop", 0.5, 0.5); s.sfx("pop", 0.95, 0.5); s.sfx("pop", 1.4, 0.5); s.sfx("tick", 1.6, 0.4);`;
var $c = () => `${Yc}
// a stack of books on the tile and two vote pills: which study rhythm?
tag("EPISODE 4");
title(["Fokus belajar,", "pilih yang mana?"], { mana: CORAL });
plat();
drop(0.05, () => box(-1.1, -0.7, 2.1, 1.4, 20, VIOLET));
drop(0.25, () => box(-0.9, -0.6, 1.8, 1.2, 18, ORANGE, 20));
drop(1.1, () => box(-1.0, -0.65, 1.9, 1.3, 16, MINT, 38));
rumah(0.1, 0.8, -1.45, 0.7, 0.7, 34);
tokoh(0.3, -1.4, 1.0);
vote("25 MENIT", "fokus pendek, istirahat sering", ORANGE, 48, 575, 1.4);
vote("50 MENIT", "fokus panjang, istirahat lega", MINT, 48, 635, 1.8);
enter(2.2, () => txt("komen \\u00b7 pilihanmu yang mana", 48, 700, 15, MU, { font: MONO, weight: 700 }), 8);
s.sfx("pop", 0.4, 0.5); s.sfx("pop", 0.75, 0.5); s.sfx("pop", 1.1, 0.5); s.sfx("pop", 1.4, 0.4); s.sfx("pop", 1.8, 0.4);`;
var el = `const NAVY = "#2d4468", ORANGE = "#e07a3f", TEAL = "#4f9a98", SAND = "#d4c8ae", PAPER = "#fbf6e9", INK = "#2b2a2e", MU = "rgba(43,42,46,0.6)";
const MONO = '"Space Mono", "Courier New", monospace';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 700) + " " + size + "px " + (o.font ?? MONO);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  ctx.fillText(String(str), x, y);
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 22, len = 0.45) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// pops in at (x, y) from second t0 like a pasted paper piece: slight tilt that settles, fn draws around 0,0
const pop = (t0, x, y, fn, tilt = -0.1, len = 0.5) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k) + tilt * 0.2); ctx.scale(k, k); fn(k); ctx.restore();
};
// a paper piece: flat shadow offset down-right, then the fill; build() makes the path
const piece = (build, fill, edge) => {
  ctx.save(); ctx.translate(4, 6); ctx.fillStyle = "rgba(40,30,18,0.2)"; build(); ctx.fill(); ctx.restore();
  ctx.fillStyle = fill; build(); ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 3; ctx.lineJoin = "round"; build(); ctx.stroke(); }
};
// typewriter label strip (the only text): cream strip, tilted, mono text; draws around x, y
const strip = (str, x, y, t0 = 0, o = {}) => pop(t0, x, y, () => {
  ctx.font = "700 " + (o.size ?? 30) + "px " + MONO;
  const w = ctx.measureText(str).width + 44, h = (o.size ?? 30) + 28;
  piece(() => { ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); }, o.fill ?? PAPER);
  txt(str, 0, 2, o.size ?? 30, o.ink ?? INK);
}, o.tilt ?? -0.03, 0.4);
const heart = (x, y, r, c) => {
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.7, y - r * 1.1, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.1, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); ctx.fill();
};
const star = (x, y, r, c, n = 8) => {
  ctx.fillStyle = c; ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.283 - 1.57, q = i % 2 ? r * 0.42 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.closePath(); ctx.fill();
};
const leaf = (x, y, len, ang, c) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = c; ctx.beginPath();
  ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -len * 0.38, len, 0); ctx.quadraticCurveTo(len * 0.5, len * 0.38, 0, 0); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(len * 0.85, 0); ctx.stroke(); ctx.restore();
};
const flower = (x, y, r, c) => {
  ctx.strokeStyle = TEAL; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y + r); ctx.quadraticCurveTo(x - 14, y + r * 2.4, x + 6, y + r * 3.6); ctx.stroke();
  leaf(x - 2, y + r * 2.3, r * 1.2, 0.5, TEAL);
  ctx.fillStyle = c; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.5, r * 0.3, a, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.arc(x, y, r * 0.36, 0, 7); ctx.fill();
};
const cloud = (x, y, w, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x - w * 0.25, y, w * 0.2, 0, 7); ctx.arc(x, y - w * 0.1, w * 0.26, 0, 7); ctx.arc(x + w * 0.27, y, w * 0.18, 0, 7); ctx.rect(x - w * 0.45, y, w * 0.9, w * 0.16); ctx.fill(); };
// a torn-edge paper sheet centred at 0,0 (use inside pop): jagged outline, soft shadow, cream rim. Put it BEHIND the main object to add layers
const rip = (w, h, fill, seed = 1) => piece(() => {
  ctx.beginPath(); const n = 26;
  for (let i = 0; i < n; i++) { const u = i / n, j = Math.sin(i * 12.9 + seed * 7.1) * 7; let x, y;
    if (u < 0.25) { x = -w / 2 + w * u * 4; y = -h / 2 + j; } else if (u < 0.5) { x = w / 2 + j; y = -h / 2 + h * (u - 0.25) * 4; }
    else if (u < 0.75) { x = w / 2 - w * (u - 0.5) * 4; y = h / 2 + j; } else { x = -w / 2 + j; y = h / 2 - h * (u - 0.75) * 4; }
    ctx.lineTo(x, y); }
  ctx.closePath(); }, fill, "rgba(255,250,235,0.7)");
// layered paper discs (outer to inner): disc(x, y, [[200, SAND], [150, NAVY], [100, ORANGE]])
const disc = (x, y, rings) => rings.forEach((r) => piece(() => { ctx.beginPath(); ctx.arc(x, y, r[0], 0, 7); }, r[1]));
// faint crease + fibre flecks across a sheet of size w x h centred at 0,0 (static, cheap): call right after rip()
const fold = (w, h) => {
  ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,250,235,0.55)"; ctx.beginPath(); ctx.moveTo(-w * 0.1, -h / 2 + 8); ctx.lineTo(w * 0.06, h / 2 - 8); ctx.stroke();
  ctx.strokeStyle = "rgba(60,45,25,0.12)"; ctx.beginPath(); ctx.moveTo(-w * 0.1 + 3, -h / 2 + 8); ctx.lineTo(w * 0.06 + 3, h / 2 - 8); ctx.stroke();
  ctx.fillStyle = "rgba(70,55,30,0.14)"; for (let i = 0; i < 14; i++) ctx.fillRect(Math.sin(i * 8.3) * w * 0.44, Math.sin(i * 5.7 + 1) * h * 0.44, 10 + (i % 3) * 5, 2);
  ctx.restore();
};
// a tick that pops at t0
const tick = (x, y, t0, c = NAVY, sz = 30) => pop(t0, x, y, () => {
  ctx.strokeStyle = c; ctx.lineWidth = sz * 0.22; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(-sz * 0.5, 0); ctx.lineTo(-sz * 0.12, sz * 0.38); ctx.lineTo(sz * 0.55, -sz * 0.4); ctx.stroke();
}, 0, 0.3);`;
var tl = () => `${el}
// hook: a nearly empty paper battery, question marks pop around it
strip("Capek terus tiap sore?", 360, 200, 0);
pop(0.1, 360, 540, () => { rip(600, 440, SAND, 2); fold(600, 440); }, 0.04, 0.5);
pop(0.3, 360, 540, () => {
  ctx.scale(1.3, 1.3);
  piece(() => { ctx.beginPath(); ctx.roundRect(-170, -95, 340, 190, 26); }, NAVY);
  piece(() => { ctx.beginPath(); ctx.roundRect(170, -34, 28, 68, 8); }, NAVY);
  ctx.fillStyle = PAPER; ctx.beginPath(); ctx.roundRect(-146, -72, 292, 144, 14); ctx.fill();
  ctx.globalAlpha = 0.65 + s.wave(1.6, 0.35); ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.roundRect(-136, -62, 56, 124, 9); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(45,68,104,0.25)"; ctx.lineWidth = 3; ctx.setLineDash([8, 10]);
  ctx.beginPath(); ctx.moveTo(-60, -50); ctx.lineTo(-60, 50); ctx.moveTo(10, -50); ctx.lineTo(10, 50); ctx.moveTo(80, -50); ctx.lineTo(80, 50); ctx.stroke(); ctx.setLineDash([]);
}, -0.06);
[[150, 360, -0.2, ORANGE, 0.8], [585, 330, 0.18, NAVY, 0.95], [130, 700, 0.15, NAVY, 1.1], [600, 700, -0.15, ORANGE, 1.25]].forEach((q) => {
  pop(q[4], q[0], q[1], () => txt("?", 0, 0, 96, q[3], { weight: 700 }), q[2], 0.4);
});
pop(1.4, 520, 640, () => star(0, 0, 34, "#f2b04e"), 0.3, 0.4);
enter(1.6, () => { ctx.strokeStyle = NAVY; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(250, 370); ctx.lineTo(268, 330); ctx.moveTo(360, 350); ctx.lineTo(360, 308); ctx.moveTo(470, 370); ctx.lineTo(452, 330); ctx.stroke(); }, 0);
s.sfx("pop", 0.3, 0.6);
s.sfx("tick", 0.8, 0.4);
s.sfx("tick", 1.1, 0.4);`;
var nl = () => `${el}
// a winding navy paper road grows toward a star; paper flower, leaves and clouds pop beside it
strip("Jalan kaki 30 menit", 360, 190, 0, { tilt: 0.03 });
const P = [[470, 250], [790, 420], [-70, 520], [300, 800]];
pop(0, 360, 500, () => { rip(630, 520, SAND, 3); fold(630, 520); }, -0.03, 0.4);
const bz = (u) => { const m = 1 - u; return [m * m * m * P[0][0] + 3 * m * m * u * P[1][0] + 3 * m * u * u * P[2][0] + u * u * u * P[3][0], m * m * m * P[0][1] + 3 * m * m * u * P[1][1] + 3 * m * u * u * P[2][1] + u * u * u * P[3][1]]; };
const prog = s.ease.inOut(s.clamp(s.t / 1.3, 0, 1)), N = 22;
ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 720, 790); ctx.clip();
cloud(190, 340, 140, "#e8dfc9");
for (let i = 0; i < N; i++) {
  const u0 = i / N, u1 = (i + 1) / N;
  if (u0 > prog) break;
  const a = bz(u0), b = bz(Math.min(u1, prog)), wd = 30 + u0 * 120;
  ctx.strokeStyle = "rgba(40,30,18,0.2)"; ctx.lineWidth = wd; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(a[0] + 4, a[1] + 6); ctx.lineTo(b[0] + 4, b[1] + 6); ctx.stroke();
  ctx.strokeStyle = NAVY; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
}
ctx.strokeStyle = "#f4ecd9"; ctx.lineWidth = 5; ctx.lineCap = "butt"; ctx.setLineDash([22, 26]);
ctx.beginPath(); for (let i = 0; i <= N * 2; i++) { const u = (i / (N * 2)) * prog, p = bz(u); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); } ctx.stroke(); ctx.setLineDash([]); ctx.restore();
pop(1.2, 600, 330, () => star(0, 0, 38, NAVY), 0.3);
pop(1.0, 120, 600, () => flower(0, 0, 40, ORANGE), -0.1);
pop(1.3, 560, 560, () => leaf(0, 0, 110, -0.9, "#7fb5b0"), 0.2);
pop(1.5, 620, 720, () => { cloud(0, 0, 120, TEAL); }, 0, 0.4);
pop(1.7, 560, 460, () => star(0, 0, 30, "#f2b04e"), 0.2, 0.4);
s.sfx("whoosh", 0.1, 0.4);
s.sfx("pop", 1.0, 0.5);
s.sfx("pop", 1.3, 0.5);`;
var al = `const NAVY = "#1c2a6b", YEL = "#ffd23f", RED = "#f0505a", ORG = "#f58a2a", WHITE = "#ffffff", AIR = "#cfeeff";
const SANS = '"Poppins", "Segoe UI", sans-serif', ROUND = '"Baloo 2", "Arial Rounded MT Bold", sans-serif';
const K = 0.866;
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 700) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  ctx.fillText(String(str), x, y);
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 18, len = 0.4) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// pops in at (x, y) from second t0 with a small tilt that settles; fn draws around 0,0
const pop = (t0, x, y, fn, tilt = -0.1, len = 0.5) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k) + tilt * 0.3); ctx.scale(k, k); fn(k); ctx.restore();
};
// lighten (f > 0) or darken (f < 0) a #rrggbb colour
const shade = (c, f) => {
  const n = parseInt(c.slice(1), 16), t = f < 0 ? 0 : 255, p = Math.abs(f);
  const m = (v) => Math.round(v + (t - v) * p);
  return "#" + [m(n >> 16), m((n >> 8) & 255), m(n & 255)].map((v) => (v < 16 ? "0" : "") + v.toString(16)).join("");
};
const mix = (a, b, k) => {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const m = (sh) => Math.round(((x >> sh) & 255) + (((y >> sh) & 255) - ((x >> sh) & 255)) * k);
  return "#" + [m(16), m(8), m(0)].map((v) => (v < 16 ? "0" : "") + v.toString(16)).join("");
};
// isometric point: front-bottom corner at fx,fy; u along the right face, v along the left face, w up
const P = (fx, fy, u, v, w) => [fx + (u - v) * K, fy - (u + v) * 0.5 - w];
const poly = (pts, fill) => {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
};
// a clay block: lit top, mid left face, dark right face, soft shadow thrown to the right
const box = (fx, fy, a, b, h, c, o = {}) => {
  if (!o.noShadow) {
    ctx.save(); ctx.globalAlpha *= 0.2;
    poly([P(fx + h * 0.55, fy + h * 0.12, 0, 0, 0), P(fx + h * 0.55, fy + h * 0.12, a, 0, 0), P(fx + h * 0.55, fy + h * 0.12, a, b, 0), P(fx + h * 0.55, fy + h * 0.12, 0, b, 0)], "#1a1030");
    ctx.restore();
  }
  poly([P(fx, fy, 0, 0, 0), P(fx, fy, 0, b, 0), P(fx, fy, 0, b, h), P(fx, fy, 0, 0, h)], shade(c, -0.04));
  poly([P(fx, fy, 0, 0, 0), P(fx, fy, a, 0, 0), P(fx, fy, a, 0, h), P(fx, fy, 0, 0, h)], shade(c, -0.26));
  poly([P(fx, fy, 0, 0, h), P(fx, fy, a, 0, h), P(fx, fy, a, b, h), P(fx, fy, 0, b, h)], shade(c, 0.2));
  if (h >= 60 && !o.plain) { // faint static brick courses (one path per box, staggered joints)
    ctx.strokeStyle = "rgba(0,0,0,0.13)"; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let w = 18, r = 0; w < h - 6; w += 18, r++) {
      let p = P(fx, fy, 0, 0, w), q = P(fx, fy, a, 0, w); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
      p = P(fx, fy, 0, b, w); q = P(fx, fy, 0, 0, w); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
      for (let u = 28 + (r % 2) * 28; u < a - 6; u += 56) { p = P(fx, fy, u, 0, w); q = P(fx, fy, u, 0, w + 18); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
      for (let v = 28 + (r % 2) * 28; v < b - 6; v += 56) { p = P(fx, fy, 0, v, w); q = P(fx, fy, 0, v, w + 18); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
    }
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 2; ctx.beginPath();
  const t0 = P(fx, fy, a, 0, h), t1 = P(fx, fy, 0, 0, h), t2 = P(fx, fy, 0, b, h);
  ctx.moveTo(t0[0], t0[1]); ctx.lineTo(t1[0], t1[1]); ctx.lineTo(t2[0], t2[1]); ctx.stroke();
};
// flat decals on the right face (dR: u0..u1 along it) and the left face (dL: v0..v1)
const dR = (fx, fy, u0, u1, w0, w1, c) => poly([P(fx, fy, u0, 0, w0), P(fx, fy, u1, 0, w0), P(fx, fy, u1, 0, w1), P(fx, fy, u0, 0, w1)], c);
const dL = (fx, fy, v0, v1, w0, w1, c) => poly([P(fx, fy, 0, v0, w0), P(fx, fy, 0, v1, w0), P(fx, fy, 0, v1, w1), P(fx, fy, 0, v0, w1)], c);
// the model house at x,y (front corner on the ground); heat 0..1 turns the zinc roof red, vent adds a roof vent
const house = (x, y, k, heat, vent) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const a = 200, h = 150, wall = "#c4ad92";
  box(0, 0, a, a, h, wall);
  dR(0, 0, 28, 84, 0, 98, "#6e4b33"); dR(0, 0, 34, 78, 0, 92, "#85603f");
  dR(0, 0, 118, 176, 64, 116, "#f3e6cf"); dR(0, 0, 124, 170, 70, 110, "#8fb8e0");
  dL(0, 0, 52, 148, 64, 116, "#f3e6cf"); dL(0, 0, 58, 142, 70, 110, "#8fb8e0");
  box(0, 18 - h, a + 36, a + 36, 16, mix("#8c93a0", "#e0503a", heat), { noShadow: true });
  if (vent) { box(0, -h - 96, 44, 44, 30, "#5d6573", { noShadow: true }); dR(0, -h - 96, 8, 36, 8, 22, "#2c3340"); }
  ctx.restore();
};
// wavy heat lines rising from (x, y), strength a 0..1
const heatLines = (x, y, a) => {
  if (a <= 0.02) return;
  ctx.save(); ctx.strokeStyle = "rgba(255,120,80," + (0.8 * a).toFixed(2) + ")"; ctx.lineWidth = 10; ctx.lineCap = "round";
  for (let i = -1; i <= 1; i++) {
    const ph = s.t * 3 + i * 1.3, bx = x + i * 70;
    ctx.beginPath(); ctx.moveTo(bx, y);
    for (let j = 1; j <= 4; j++) ctx.lineTo(bx + Math.sin(ph + j) * 10, y - j * 22);
    ctx.stroke();
  }
  ctx.restore();
};
const sun = (x, y, r) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(s.t * 0.3);
  ctx.strokeStyle = YEL; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const an = i * Math.PI / 5; ctx.moveTo(Math.cos(an) * (r + 12), Math.sin(an) * (r + 12)); ctx.lineTo(Math.cos(an) * (r + 28), Math.sin(an) * (r + 28)); }
  ctx.stroke(); ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.45, 0, 7); ctx.fill();
  ctx.restore();
};
// chapter pill, top left: segmented progress bar (n of 7 filled) and "n Name"
const chapter = (n, name, t0 = 0) => enter(t0, () => {
  ctx.font = "700 24px " + SANS; const w = Math.max(190, ctx.measureText(n + " " + name).width + 44);
  ctx.fillStyle = NAVY; ctx.beginPath(); ctx.roundRect(30, 130, w, 66, 16); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 7; i++) { ctx.fillStyle = i < n ? YEL : "rgba(255,255,255,0.28)"; ctx.beginPath(); ctx.roundRect(46 + i * ((w - 32) / 7), 142, (w - 32) / 7 - 5, 7, 3); ctx.fill(); }
  txt(n + " " + name, 48, 174, 24, WHITE, { align: "left" });
}, 14);
// year / number plate, tilted: yellow rounded text on navy with a yellow edge
const stamp = (str, x, y, t0, tilt = -0.12, c = YEL) => pop(t0, x, y, () => {
  ctx.font = "800 70px " + ROUND; const w = ctx.measureText(str).width + 54;
  ctx.fillStyle = NAVY; ctx.beginPath(); ctx.roundRect(-w / 2, -50, w, 100, 20); ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-w / 2 + 4, -46, w - 8, 92, 17); ctx.stroke();
  txt(str, 0, 4, 70, c, { font: ROUND, weight: 800 });
}, tilt);
// label chip: kind "navy" | "red" | "orange", left edge at x
const tag = (str, x, y, t0, kind = "navy") => enter(t0, () => {
  ctx.font = "700 25px " + SANS; const w = ctx.measureText(str).width + 44;
  ctx.fillStyle = kind === "red" ? RED : kind === "orange" ? ORG : NAVY; ctx.beginPath(); ctx.roundRect(x, y - 24, w, 48, 24); ctx.fill();
  ctx.strokeStyle = kind === "navy" ? "rgba(140,160,255,0.55)" : "rgba(255,255,255,0.5)"; ctx.lineWidth = 2; ctx.stroke();
  txt(str, x + w / 2, y + 2, 25, WHITE);
}, 12);
// a dashed air-flow arrow along a curve (x0,y0) via (cx,cy) to (x1,y1), crawling toward the tip
const air = (x0, y0, cx, cy, x1, y1, t0) => enter(t0, () => {
  ctx.save(); ctx.strokeStyle = AIR; ctx.fillStyle = AIR; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.setLineDash([20, 16]); ctx.lineDashOffset = -s.t * 70;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke(); ctx.setLineDash([]);
  const an = Math.atan2(y1 - cy, x1 - cx);
  ctx.translate(x1, y1); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-8, -15); ctx.lineTo(-8, 15); ctx.closePath(); ctx.fill();
  ctx.restore();
}, 0, 0.3);
// checklist card: rows tick at the given seconds
const list = (x, y, rows, t0) => enter(t0, () => {
  const w = 300, h = 28 + rows.length * 50;
  ctx.fillStyle = NAVY; ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.lineWidth = 2; ctx.stroke();
  rows.forEach((r, i) => {
    const ry = y + 40 + i * 50;
    ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.beginPath(); ctx.roundRect(x + 20, ry - 14, 28, 28, 7); ctx.fill();
    const k = s.ease.back(s.clamp((s.t - r[1]) / 0.3, 0, 1));
    if (k > 0) { ctx.fillStyle = YEL; ctx.beginPath(); ctx.roundRect(x + 20, ry - 14, 28 * k, 28 * k, 7); ctx.fill(); }
    txt(r[0], x + 64, ry + 1, 24, WHITE, { align: "left" });
  });
});
// faceless, neckless clay figure standing on (x, y), h tall
const peep = (x, y, h, c = "#f3e6cf") => {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = "rgba(26,16,48,0.2)"; ctx.beginPath(); ctx.ellipse(h * 0.3, 0, h * 0.34, h * 0.07, -0.1, 0, 7); ctx.fill();
  const bw = h * 0.34; ctx.fillStyle = shade(c, -0.12); ctx.beginPath(); ctx.roundRect(-bw / 2, -h * 0.82, bw, h * 0.82, bw / 2); ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, -h * 0.8, h * 0.17, 0, 7); ctx.fill();
  ctx.restore();
};`;
var ol = () => `${al}
// hook: the model house pops up on the plaza, the sun rises beside it, a question chip
chapter(1, "Atap");
pop(0.1, 360, 770, () => house(0, 0, 1.12, 0, false), -0.04, 0.6);
enter(0.5, () => sun(590, 330, 46), 40, 0.6);
tag("Kenapa rumah panas?", 30, 250, 0.7);
s.sfx("pop", 0.1, 0.6);
s.sfx("whoosh", 0.5, 0.25);`;
var ll = () => `${al}
// result: a cool house, a -4 C stamp and a checklist that ticks as each fix is spoken
chapter(3, "Hasil");
house(430, 770, 0.9, 0.05, true);
peep(630, 770, 100);
list(30, 320, [["Plafon", 0.5], ["Ventilasi", 1.1], ["Cat terang", 1.7]], 0.2);
stamp("-4°C", 170, 640, 1.3, -0.1, "#8fe0ff");
tag("Hemat listrik kipas", 30, 250, 2.0, "navy");
s.sfx("tick", 0.5, 0.5);
s.sfx("tick", 1.1, 0.5);
s.sfx("tick", 1.7, 0.5);
s.sfx("pop", 1.3, 0.6);`;
var ul = `const QW = "#f4f3ee", QA = "#ffc233", QR = "#e5483c", QG = "#3ddc97", QMU = "rgba(244,243,238,0.5)", HZ = 700;
const QMONO = '"Space Mono", "Courier New", monospace', QSANS = '"Poppins", "Segoe UI", sans-serif';
let lite = false;
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 700) + " " + size + "px " + (o.font ?? QMONO);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 18, len = 0.45, dx = 0) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * dx, (1 - k) * dy); fn(k); ctx.restore();
};
// neon tube: a wide dim stroke under a thin bright core (no shadowBlur); draw() only builds the path
const tube = (draw, c, w = 3) => {
  ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (!lite) { ctx.save(); ctx.globalAlpha *= c === QA ? 0.2 : 0.1; ctx.lineWidth = w * 3.4; ctx.strokeStyle = c; draw(); ctx.stroke(); ctx.restore(); }
  ctx.lineWidth = w; ctx.strokeStyle = c; draw(); ctx.stroke(); ctx.restore();
};
const line = (x1, y1, x2, y2) => () => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); };
const rrect = (x, y, w, h, r) => () => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
const circ = (x, y, r) => () => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); };
// mirrored copy under the floor line, clipped so it never reaches the subtitle area (y >= 820)
const reflect = (fn) => {
  ctx.save(); ctx.beginPath(); ctx.rect(0, HZ + 3, 720, 84); ctx.clip();
  ctx.translate(0, 2 * HZ + 6); ctx.scale(1, -1); ctx.globalAlpha *= 0.2; lite = true; fn(); lite = false; ctx.restore();
};
// an object standing on the floor at x: slides in from the side, drawn with its reflection
const stand = (x, t0, fn, dx = 70, sc = 1) => enter(t0, () => {
  const d = () => { ctx.save(); ctx.translate(x, HZ); ctx.scale(sc, sc); fn(); ctx.restore(); };
  d(); reflect(d);
}, 0, 0.55, dx);
// THE comparison: old (white) on the left and better (amber) on the right appear TOGETHER at t 0.3, big (sc 1.4), joined by a gaze line; fn(color, good)
const pair = (fn, o = {}) => {
  const sc = o.sc ?? 1.4, xl = o.xl ?? 185, xr = o.xr ?? 535, gy = o.gy ?? 570;
  stand(xl, 0.3, () => fn(QW, false), -60, sc); stand(xr, 0.32, () => fn(QA, true), 60, sc);
  gaze(xl + 75, gy, xr - 75, gy, 0.9); s.sfx("pop", 0.3, 0.4); s.sfx("sparkle", 0.35, 0.4);
};
// the quote line: mono capitals with wide spacing, curly quotes, key word in amber; lines = array of strings
const quote = (lines, key, t0 = 0.05, y = 200) => enter(t0, () => {
  const K = key.toUpperCase();
  lines.forEach((ln, i) => {
    const str = ln.toUpperCase(), at = str.indexOf(K), yy = y + i * 46;
    ctx.font = "700 27px " + QMONO; if ("letterSpacing" in ctx) ctx.letterSpacing = "3px";
    const parts = at < 0 ? [[str, QW]] : [[str.slice(0, at), QW], [K, QA], [str.slice(at + K.length), QW]];
    const ws = parts.map((p) => ctx.measureText(p[0]).width), tot = ws.reduce((a, b) => a + b, 0);
    let x = 360 - tot / 2; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    parts.forEach((p, j) => { ctx.fillStyle = p[1]; ctx.fillText(p[0], x, yy); x += ws[j]; });
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  });
}, 14);
// dashed amber gaze line that grows from (x1,y1) to (x2,y2) starting at t0
const gaze = (x1, y1, x2, y2, t0, len = 0.6) => {
  const k = s.ease.inOut(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.setLineDash([9, 8]); ctx.lineDashOffset = -s.t * 14; ctx.lineWidth = 2.2; ctx.strokeStyle = QA; ctx.globalAlpha *= 0.85;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k); ctx.stroke(); ctx.restore();
};
// soft coloured light dot (signal lamp): a small radial glow plus a solid core
const lamp = (x, y, c, r = 7, on = 1) => {
  if (on <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
  g.addColorStop(0, c + "99"); g.addColorStop(1, c + "00");
  ctx.save(); ctx.globalAlpha *= on; ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
};
// a thin horizontal bar that fills to k (0-1) with a dashed ghost of the full length
const bar = (x, y, w, k, c = QA) => {
  ctx.save(); ctx.setLineDash([6, 7]); ctx.strokeStyle = "rgba(244,243,238,0.3)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); ctx.restore();
  if (k > 0) tube(line(x, y, x + w * k, y), c, 5);
};
// faceless, neckless stick figure on the floor: dot head sits right on the torso; o.arms "down" | "hug" | "up"
const person = (c, o = {}) => {
  tube(line(0, -60, 0, -118), c, 3);
  tube(() => { ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(0, -60); ctx.lineTo(16, 0); }, c, 3);
  const a = o.arms ?? "down";
  tube(() => {
    ctx.beginPath();
    if (a === "hug") { ctx.moveTo(0, -104); ctx.lineTo(-14, -84); ctx.lineTo(6, -88); ctx.moveTo(0, -104); ctx.lineTo(14, -84); ctx.lineTo(-6, -88); }
    else if (a === "up") { ctx.moveTo(0, -106); ctx.lineTo(-22, -138); ctx.moveTo(0, -106); ctx.lineTo(22, -138); }
    else { ctx.moveTo(0, -106); ctx.lineTo(-20, -80); ctx.moveTo(0, -106); ctx.lineTo(20, -80); }
  }, c, 3);
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, -126, 9, 0, 7); ctx.fill();
};
// table lamp bulb, 130 tall: o.on lights the rays
const bulb = (c, o = {}) => {
  tube(rrect(-17, -34, 34, 34, 6), c, 3);
  tube(() => { ctx.beginPath(); ctx.arc(0, -88, 46, Math.PI * 0.75, Math.PI * 2.25); ctx.lineTo(14, -42); ctx.lineTo(-14, -42); ctx.closePath(); }, c, 3);
  tube(() => { ctx.beginPath(); ctx.moveTo(-10, -42); ctx.lineTo(-10, -80); ctx.lineTo(-5, -68); ctx.lineTo(0, -80); ctx.lineTo(5, -68); ctx.lineTo(10, -80); ctx.lineTo(10, -42); }, c, 2.4);
  if (o.on) tube(() => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI * 0.5 + (i - 2) * 0.55; ctx.moveTo(Math.cos(a) * 62, -88 + Math.sin(a) * 62); ctx.lineTo(Math.cos(a) * 80, -88 + Math.sin(a) * 80); } }, c, 3);
};
// plug facing up with a cable to the floor; lampC shows standby (red) or off (green)
const plug = (c, lampC) => {
  tube(rrect(-32, -96, 64, 56, 12), c, 3);
  tube(line(-14, -96, -14, -122), c, 3); tube(line(14, -96, 14, -122), c, 3);
  tube(() => { ctx.beginPath(); ctx.moveTo(0, -40); ctx.bezierCurveTo(0, -10, 40, -26, 44, 0); }, c, 3);
  if (lampC) lamp(0, -68, lampC, 6, 1);
};
// standing fan, 190 tall: blades turn with time when o.spin
const fan = (c, o = {}) => {
  tube(() => { ctx.beginPath(); ctx.ellipse(0, -4, 34, 5, 0, 0, 7); }, c, 3);
  tube(line(0, -8, 0, -92), c, 3);
  tube(circ(0, -130, 46), c, 3);
  const r0 = o.spin ? s.t * 7 : 0;
  tube(() => { ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = r0 + i * 2.094; ctx.moveTo(0, -130); ctx.quadraticCurveTo(Math.cos(a - 0.5) * 26, -130 + Math.sin(a - 0.5) * 26, Math.cos(a) * 36, -130 + Math.sin(a) * 36); } }, c, 3);
};
// fridge, 150 tall
const fridge = (c) => {
  tube(rrect(-40, -150, 80, 150, 8), c, 3);
  tube(line(-40, -96, 40, -96), c, 2.4);
  tube(line(26, -138, 26, -112), c, 3); tube(line(26, -86, 26, -60), c, 3);
};
// wall AC unit centred on 0,0 (200 wide) with a display text; o.wind draws air lines falling below
const ac = (c, label, o = {}) => {
  tube(rrect(-100, -30, 200, 60, 14), c, 3);
  tube(line(-84, 16, 84, 16), c, 2.4);
  txt(label, -56, -6, 20, c, { weight: 700 });
  if (o.wind) for (let i = 0; i < 3; i++) {
    const ph = (s.t * 0.9 + i * 0.33) % 1;
    ctx.save(); ctx.globalAlpha *= (1 - ph) * 0.9;
    tube(line(-50 + i * 50, 40 + ph * 60, -50 + i * 50, 56 + ph * 60), c, 3);
    ctx.restore();
  }
};`;
var dl = () => `${ul}
quote(["“GANTI LAMPU,", "HEMAT DUA KALI LIPAT.”"], "HEMAT");
pair((c, good) => bulb(c, { on: good }), { sc: 1.55, gy: 564 });
enter(0.4, () => { txt("15 W", 185, 410, 26, QW); txt("5 W", 535, 410, 26, QA); }, 10);
enter(1.5, () => txt("-67% DAYA", 360, 320, 64, QA, { font: QSANS, weight: 800 }), 22);
enter(1.5, () => bar(160, 370, 400, s.ease.out(s.clamp((s.t - 1.6) / 0.8, 0, 1)) * 0.67), 0);
s.sfx("tick", 1.6, 0.4);`;
var ml = () => `${ul}
quote(["“YANG KECIL,", "LAMA-LAMA BESAR.”"], "BESAR");
const lit = (i) => (s.t > 0.9 + i * 0.28 ? QA : QW);
stand(100, 0.2, () => bulb(lit(0), { on: s.t > 0.9 }), 40, 0.7);
stand(230, 0.3, () => plug(lit(1)), 40, 0.7);
stand(360, 0.4, () => fan(lit(2), { spin: s.t > 1.2 }), 40, 0.7);
stand(490, 0.5, () => fridge(lit(3)), 40, 0.7);
stand(620, 0.6, () => person(lit(4), { arms: "up" }), 40, 0.7);
for (let i = 0; i < 5; i++) s.sfx("tick", 0.9 + i * 0.28, 0.3);
enter(1.9, () => txt("-30%", 360, 400, 130, QA, { font: QSANS, weight: 800 }), 24);
enter(2.0, () => txt("TAGIHAN LISTRIK", 360, 500, 24, QW, { spacing: 4 }), 10);
bar(160, 570, 400, s.ease.out(s.clamp((s.t - 2.0) / 0.7, 0, 1)) * 0.7);
s.sfx("cash", 1.95, 0.4);`;
var hl = `const WH = "#f1eee4", GOLD = "#f2b632", ROSE = "#e0506e";
const HAND = '"Patrick Hand", "Caveat", "Comic Sans MS", cursive', MONO = '"Space Mono", "Courier New", monospace';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 400) + " " + size + "px " + (o.font ?? HAND);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
const enter = (t0, fn, dy = 16, len = 0.45) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
const prog = (t0, len = 0.6) => s.ease.inOut(s.clamp((s.t - t0) / len, 0, 1));
const J = (i, k) => { const v = Math.sin((i + 1) * 127.1 + k * 311.7 + Math.floor(s.t * 7) * 17.3) * 43758.5453; return v - Math.floor(v) - 0.5; };
const wl = (pts, c = WH, w = 4, p = 1, jit = 1.4) => {
  if (p <= 0 || pts.length < 2) return;
  const q = []; let k = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20));
    for (let j = 0; j < n; j++) { const u = j / n; q.push([a[0] + (b[0] - a[0]) * u + J(k, 1) * jit * 2, a[1] + (b[1] - a[1]) * u + J(k++, 2) * jit * 2]); }
  }
  q.push(pts[pts.length - 1]);
  const m = (q.length - 1) * Math.min(1, p), f = Math.min(Math.floor(m), q.length - 1);
  ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]);
  for (let i = 1; i <= f; i++) ctx.lineTo(q[i][0], q[i][1]);
  if (f < q.length - 1) { const u = m - f; ctx.lineTo(q[f][0] + (q[f + 1][0] - q[f][0]) * u, q[f][1] + (q[f + 1][1] - q[f][1]) * u); }
  ctx.stroke(); ctx.restore();
};
const arcPts = (x, y, r, a0, a1, n = 18) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return o; };
const hatch = (fn, x, y, w, h, c, gap = 11) => {
  ctx.save(); ctx.beginPath(); fn(); ctx.clip(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath();
  for (let d = -h; d < w; d += gap) { ctx.moveTo(x + d, y + h); ctx.lineTo(x + d + h, y); }
  ctx.stroke(); ctx.restore();
};
const circ = (x, y, r, c = GOLD, w = 4, p = 1, hat) => {
  if (p <= 0) return;
  if (hat) hatch(() => ctx.arc(x, y, r, 0, 7), x - r, y - r, r * 2, r * 2, hat, Math.max(8, r / 4));
  wl(arcPts(x, y, r, -1.57, -1.57 + 6.5 * Math.min(1, p), 16), c, w, 1, 1.2);
};
const moon = (x, y, r, p = 1) => {
  circ(x, y, r, GOLD, 4, p, "rgba(241,238,228,0.28)");
  if (p >= 1) { ctx.fillStyle = "rgba(242,182,50,0.9)"; ctx.beginPath(); ctx.arc(x + r * 0.05, y, 3 + s.wave(0.8, 1), 0, 7); ctx.fill(); }
};
const spark = (x, y, r, c = GOLD, a = 1) => {
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.beginPath();
  ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke(); ctx.restore();
};
const ground = (y, p = 1, sc = 0) => {
  wl([[-10, y], [180, y - 5], [360, y + 2], [540, y - 4], [730, y]], WH, 5, p);
  if (p < 1) return;
  ctx.save(); ctx.strokeStyle = "rgba(241,238,228,0.3)"; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath();
  for (let i = 0; i < 9; i++) { const x = (((i * 90 - sc) % 810) + 810) % 810 - 45; ctx.moveTo(x, y + 18); ctx.lineTo(x + 14, y + 30); }
  ctx.stroke(); ctx.restore();
};
const person = (x, y, h, o = {}) => {
  const c = o.c ?? WH, hr = h * (o.kid ? 0.15 : 0.115), bw = h * 0.1, top = y - h + hr * 2, hip = y - h * 0.44, p = o.p ?? 1;
  const sw = o.spread != null ? -o.spread : (o.step ?? 0) * Math.sin(s.t * 8) * 0.4, L = h * 0.44;
  circ(x, y - h + hr, hr, c, 4, p);
  wl([[x - hr * 0.7, top], [x - bw, hip], [x + bw, hip], [x + hr * 0.7, top]], c, 4, p);
  wl([[x - bw * 0.6, hip], [x - bw * 0.6 + Math.sin(sw - 0.08) * L, y]], c, 4, p);
  wl([[x + bw * 0.6, hip], [x + bw * 0.6 + Math.sin(-sw + 0.08) * L, y]], c, 4, p);
  const A = o.arms ?? [[-0.12, 0.26], [0.12, 0.26]];
  wl([[x - hr * 0.7, top + h * 0.03], [x - hr * 0.7 + A[0][0] * h, top + A[0][1] * h]], c, 4, p);
  wl([[x + hr * 0.7, top + h * 0.03], [x + hr * 0.7 + A[1][0] * h, top + A[1][1] * h]], c, 4, p);
  if (o.dress) wl([[x - bw, top + h * 0.1], [x - bw * 2.1, y - h * 0.08], [x + bw * 2.1, y - h * 0.08], [x + bw, top + h * 0.1]], GOLD, 4, p);
  if (o.hijab) wl(arcPts(x, y - h + hr, hr * 1.3, 2.7, 6.7, 14), GOLD, 4, p);
  if (o.acc) wl([[x - bw * 0.5, top + h * 0.08], [x + bw * 0.4, top + h * 0.2]], GOLD, 4, p);
};
const tree = (x, y, h, t0 = 0) => {
  const p = prog(t0, 0.7);
  wl([[x - 7, y], [x - 6, y - h]], WH, 4, p); wl([[x + 7, y], [x + 6, y - h]], WH, 4, p);
  circ(x - h * 0.22, y - h * 0.98, h * 0.2, GOLD, 3.5, p); circ(x + h * 0.22, y - h * 0.98, h * 0.2, GOLD, 3.5, p); circ(x, y - h * 1.12, h * 0.24, GOLD, 3.5, p, "rgba(242,182,50,0.3)");
};
const heart = (x, y, sz, p = 1, rays = true) => {
  const pts = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.283; pts.push([x + sz * 0.0625 * 16 * Math.pow(Math.sin(a), 3), y - sz * 0.0625 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + sz * 0.3]); }
  hatch(() => { pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); }, x - sz, y - sz, sz * 2, sz * 2, "rgba(241,238,228,0.3)", 10);
  wl(pts, GOLD, 5, p, 1.2);
  if (rays && p >= 1) for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.3, r0 = sz * 1.25, r1 = r0 + 22 + s.wave(1.2, 8); wl([[x + Math.cos(a) * r0, y - sz * 0.05 + Math.sin(a) * r0], [x + Math.cos(a) * r1, y - sz * 0.05 + Math.sin(a) * r1]], GOLD, 3, 1, 0.6); }
};
const storm = (x, y, t0 = 99) => {
  const a = 1 - s.clamp((s.t - t0) / 0.5, 0, 1); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 3; i++) wl(arcPts(x, y + i * 6, 70 - i * 14, 0.2 * i, 6.3 + 0.2 * i, 14), ROSE, 3.5, 1, 2.4);
  wl([[x - 10, y + 50], [x - 30, y + 90], [x - 6, y + 96], [x - 26, y + 140]], ROSE, 4, 1, 1);
  wl([[x + 40, y + 50], [x + 22, y + 88], [x + 44, y + 94], [x + 28, y + 134]], ROSE, 4, 1, 1);
  ctx.restore();
};
const tag = (str, t0 = 0) => enter(t0, () => { txt(str, 56, 150, 17, GOLD, { font: MONO, weight: 700, align: "left", spacing: 2 }); wl([[56, 172], [56 + str.length * 12.4, 172]], "rgba(242,182,50,0.5)", 2, 1, 0.3); }, 8);
const title = (lines, gold = [], t0 = 0.1, y = 235, size = 54) => lines.forEach((ln, li) => {
  const words = ln.split(" "); ctx.font = "400 " + size + "px " + HAND;
  const sp = ctx.measureText(" ").width, ws = words.map((w) => ctx.measureText(w).width);
  let x = 360 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
  words.forEach((w, wi) => { const wx = x, at = t0 + (li * 3 + wi) * 0.1; enter(at, () => txt(w, wx, y + li * size * 1.1, size, gold.includes(w.replace(/[.,!?]/g, "")) ? GOLD : WH, { align: "left" }), 12, 0.3); x += ws[wi] + sp; });
});
const bike = (x, y, r, o = {}) => {
  const p = o.p ?? 1, rot = o.rot ?? 0, R = [x - r * 1.4, y - r], F = [x + r * 1.4, y - r], BB = [x - r * 0.1, y - r * 0.95], S = [x - r * 0.45, y - r * 2], H = [x + r * 1.0, y - r * 2];
  ctx.save(); if (o.tilt) { const px = x - r * 1.4; ctx.translate(px, y); ctx.rotate(o.tilt); ctx.translate(-px, -y); }
  [R, F].forEach((c) => { circ(c[0], c[1], r, WH, 4, p); wl([[c[0] + Math.cos(rot) * r, c[1] + Math.sin(rot) * r], [c[0] - Math.cos(rot) * r, c[1] - Math.sin(rot) * r]], "rgba(241,238,228,0.5)", 2.5, p, 0.5); wl([[c[0] + Math.sin(rot) * r, c[1] - Math.cos(rot) * r], [c[0] - Math.sin(rot) * r, c[1] + Math.cos(rot) * r]], "rgba(241,238,228,0.5)", 2.5, p, 0.5); });
  wl([R, BB, H, S, R], GOLD, 5, p, 1); wl([S, BB], GOLD, 5, p, 1); wl([H, F], GOLD, 5, p, 1);
  wl([[S[0] - 22, S[1] - 8], [S[0] + 14, S[1] - 8]], WH, 6, p, 0.6); wl([H, [H[0] - 6, H[1] - r * 0.3], [H[0] + 28, H[1] - r * 0.3]], WH, 5, p, 0.8);
  ctx.restore();
};
const rider = (x, y, r, rot = 0, lean = 0.25) => {
  const hip = [x - r * 0.45, y - r * 2 - 14], sh = [hip[0] + Math.sin(lean) * r * 1.4, hip[1] - Math.cos(lean) * r * 1.4], hr = r * 0.27, hd = [sh[0] + hr * 0.5, sh[1] - hr * 0.9], BB = [x - r * 0.1, y - r * 0.95];
  circ(hd[0], hd[1], hr, WH, 4);
  wl([hip, sh], WH, 5, 1, 0.8);
  wl([sh, [x + r * 1.0 + 22, y - r * 2.3 + 4]], WH, 4, 1, 0.8);
  for (let k = 0; k < 2; k++) { const a = rot + k * 3.14159, ft = [BB[0] + Math.cos(a) * r * 0.35, BB[1] + Math.sin(a) * r * 0.35]; wl([hip, [(hip[0] + ft[0]) / 2 + r * 0.2, (hip[1] + ft[1]) / 2], ft], WH, 4, 1, 0.8); }
};
const house = (x, y, w, p = 1) => {
  wl([[x, y], [x, y - w * 0.55], [x + w * 0.5, y - w * 0.95], [x + w, y - w * 0.55], [x + w, y]], WH, 4, p);
  wl([[x + w * 0.38, y], [x + w * 0.38, y - w * 0.32], [x + w * 0.62, y - w * 0.32], [x + w * 0.62, y]], GOLD, 4, p);
};
const lampost = (x, y, h, p = 1) => { wl([[x, y], [x, y - h], [x + 26, y - h]], WH, 4, p); circ(x + 26, y - h + 16, 11, GOLD, 3.5, p, "rgba(242,182,50,0.3)"); };
const kite = (x, y, p = 1) => { wl([[x, y - 36], [x + 22, y - 4], [x, y + 36], [x - 22, y - 4], [x, y - 36]], GOLD, 3.5, p); wl([[x, y + 36], [x - 8, y + 70], [x + 6, y + 100]], WH, 2.5, p, 1); };
const props = (list, sc, loop = 1100) => list.forEach(([k, x, z]) => {
  const px = ((x - sc) % loop + loop) % loop - 190;
  if (k === "t") tree(px, 700, z); else if (k === "h") house(px, 700, z); else if (k === "l") lampost(px, 700, z); else kite(px, 470);
});
const land = (sc, avoid = [], loop = 1300) => {
  wl([[-10, 650], [180, 622], [400, 656], [600, 626], [730, 648]], "rgba(241,238,228,0.3)", 3, prog(0, 0.8), 1.5);
  [["h", 40, 110], ["t", 230, 120], ["l", 370, 180], ["t", 520, 100], ["b", 650, 120], ["k", 850, 0], ["h", 920, 100], ["t", 1100, 120]].forEach(([k, x, z]) => {
    const px = ((x - sc) % loop + loop) % loop - 150, w = k === "h" ? z : k === "b" ? 120 : 60;
    if (px > 760) return;
    // avoid ranges are capped to 140 wide so scenery fills the sides
    let a = 1; avoid.forEach((v) => { const c = (v[0] + v[1]) / 2, hw = Math.min(70, (v[1] - v[0]) / 2), d = Math.max(c - hw - (px + w), px - (c + hw));
      a = Math.min(a, Math.max(0, (d + 10) / 40)); });
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    if (k === "t") tree(px + 30, 700, z); else if (k === "h") house(px, 700, z); else if (k === "l") lampost(px, 700, z);
    else if (k === "b") { wl(arcPts(px + 60, 700, 60, 3.14, 6.28, 10), WH, 4); wl([[px, 700], [px + 120, 700]], "rgba(241,238,228,0.5)", 3); } else kite(px + 30, 470);
    ctx.restore();
  });
};
const crew = (x, y, o = {}) => {
  const p = o.p ?? 1, st = o.step ?? 0;
  person(x, y, 210, { acc: true, step: st, arms: o.arms, p });
  person(x + 68, y, 195, { dress: true, hijab: true, step: st, p });
  person(x + 126, y, 120, { kid: true, step: st, arms: o.kidArms, p });
};
const moonAll = () => moon(590, 330, 38, prog(0.1, 0.8));`;
var gl = () => `${hl}
// a grown-up meets a bike: the person stands beside it, a gold "30 tahun" pops and a spark glints on the frame
tag("BELAJAR · SEPEDA");
title(["Umur 30, baru mau", "belajar sepeda."], ["belajar"], 0.1, 215, 40);
moonAll();
ground(700, prog(0, 0.5));
land(s.t * 15, [[50, 270], [480, 660]]);
crew(90, 700, { p: prog(0.2, 0.6) });
bike(570, 700, 60, { p: prog(0.5, 0.9) });
storm(150, 360, 1.7);
spark(610, 520, 9, GOLD, 0.5 + s.wave(1.5, 0.5));
s.sfx("chalk", 0.1, 0.5);
s.sfx("tick", 0.6, 0.35);
s.sfx("ding", 1.3, 0.5);`;
var yl = () => `${hl}
// the win: the rider loops past the trees, a hatched heart and a gold tick appear
tag("BELAJAR · BERHASIL");
title(["Hari ini akhirnya", "bisa keliling taman."], ["bisa"], 0.1, 215, 40);
moonAll();
const sc = s.t * 90;
ground(700, prog(0, 0.5), sc);
land(sc, [[30, 240], [310, 510]]);
crew(70, 700, { arms: [[-0.12, 0.26], [0.16, -0.1]], kidArms: [[-0.12, 0.26], [0.16, -0.1]], step: 0 });
bike(410, 700, 60, { rot: s.t * 7, p: prog(0.1, 0.6) });
rider(410, 700, 60, s.t * 7, 0.15);
enter(1.2, () => heart(410, 470, 46), 10);
enter(2.0, () => wl([[600, 520], [624, 546], [668, 492]], GOLD, 6, 1, 0.8), 8);
s.sfx("chalk", 0.1, 0.5);
s.sfx("step", 0.5, 0.35);
s.sfx("heart", 1.2, 0.5);
s.sfx("correct", 2.0, 0.5);`;
var bl = `const INK = "#2b3345", NAVY = "#34405e", CREAM = "#f6efdc", WHITE = "#fffaf0", TEAL = "#69b4bb", ORANGE = "#e8743b", MUST = "#f2c14e", GREEN = "#5b9a4e", GRAY = "#7b8293", BROWN = "#a9774a", NIGHT = "#2b3555";
const HAND = '"Caveat", "Patrick Hand", "Comic Sans MS", cursive';
const hh = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5; return v - Math.floor(v); };
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 700) + " " + size + "px " + (o.font ?? HAND);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  ctx.fillText(String(str), x, y);
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 22, len = 0.45) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// pops in at (x, y) from second t0 with a small tilt that settles; fn draws around 0,0
const pop = (t0, x, y, fn, tilt = -0.06, len = 0.5) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k)); ctx.scale(k, k); fn(k); ctx.restore();
};
// a jagged, hand-torn rectangle path (seed keeps the tear the same every frame)
const tornPath = (x, y, w, h, seed, j = 5) => {
  const n = Math.max(4, Math.round(w / 26)), m = Math.max(3, Math.round(h / 26));
  ctx.beginPath(); ctx.moveTo(x + hh(seed) * j, y + hh(seed + 1) * j);
  for (let i = 1; i <= n; i++) ctx.lineTo(x + w * i / n, y + hh(seed + i * 3) * j);
  for (let i = 1; i <= m; i++) ctx.lineTo(x + w - hh(seed + i * 5 + 40) * j, y + h * i / m);
  for (let i = 1; i <= n; i++) ctx.lineTo(x + w - w * i / n, y + h - hh(seed + i * 7 + 80) * j);
  for (let i = 1; i < m; i++) ctx.lineTo(x + hh(seed + i * 11 + 120) * j, y + h - h * i / m);
  ctx.closePath();
};
// a torn sheet of paper: soft drop shadow, white fibrous torn edge, then the colour
const sheet = (x, y, w, h, fill, seed = 1, o = {}) => {
  ctx.save(); ctx.translate(3, 6); tornPath(x, y, w, h, seed); ctx.fillStyle = "rgba(60,44,24,0.24)"; ctx.fill(); ctx.translate(-3, -6);
  tornPath(x, y, w, h, seed); ctx.lineJoin = "round"; ctx.lineWidth = o.rim ?? 7; ctx.strokeStyle = WHITE; ctx.stroke();
  ctx.fillStyle = fill; ctx.fill(); ctx.restore();
};
// any cut-out shape: fn builds the path; shadow, thin white paper edge (o.rim 0 = none), colour
const cut = (fn, fill, o = {}) => {
  ctx.save(); ctx.translate(3, 6); fn(); ctx.fillStyle = "rgba(60,44,24,0.24)"; ctx.fill(); ctx.translate(-3, -6);
  fn(); ctx.lineJoin = "round";
  if ((o.rim ?? 5) > 0) { ctx.lineWidth = o.rim ?? 5; ctx.strokeStyle = WHITE; ctx.stroke(); }
  ctx.fillStyle = fill; ctx.fill(); ctx.restore();
};
const blob = (x, y, sc, list, c, o = { rim: 0 }) => cut(() => { ctx.beginPath(); for (const q of list) { ctx.moveTo(x + (q[0] + q[2]) * sc, y + q[1] * sc); ctx.arc(x + q[0] * sc, y + q[1] * sc, q[2] * sc, 0, 7); } }, c, o);
const cloud = (x, y, sc, c) => blob(x, y, sc, [[-50, 8, 30], [-12, -14, 40], [30, 0, 34], [60, 14, 24], [0, 20, 34]], c);
// a scrap of torn paper with handwriting; pops in tilted
const label = (str, x, y, t0, o = {}) => pop(t0, x, y, () => {
  const sz = o.size ?? 52; ctx.font = "700 " + sz + "px " + HAND;
  const w = ctx.measureText(str).width + 60, h = sz + 36;
  sheet(-w / 2, -h / 2, w, h, o.fill ?? WHITE, o.seed ?? 3);
  txt(str, 0, 3, sz, o.ink ?? INK);
}, o.tilt ?? -0.04);
// two-colour handwritten line, centred; ul = wavy underline under the second part, drawn in
const mix = (a, b, y, size, c1, c2, t0 = 0, ul = false) => enter(t0, () => {
  ctx.font = "700 " + size + "px " + HAND;
  const wa = ctx.measureText(a).width, wb = ctx.measureText(b).width, x = 360 - (wa + wb) / 2;
  txt(a, x, y, size, c1, { align: "left" }); txt(b, x + wa, y, size, c2, { align: "left" });
  if (ul) {
    const k = s.ease.out(s.clamp((s.t - t0 - 0.4) / 0.6, 0, 1));
    ctx.strokeStyle = ORANGE; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const q = i / 12; if (q > k) break; const px = x + wa + 6 + (wb - 12) * q, py = y + size * 0.5 + Math.sin(i * 1.7) * 5; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.stroke();
  }
});
// faceless, neckless navy silhouette standing on (x, y): head touches the body; o.arm = [dx, dy] reaches
// out from the shoulder (a thick round stroke); o.arm2 = second arm
const person = (x, y, h, c = NAVY, o = {}) => {
  const bw = h * 0.34, hr = h * 0.13, sy = y - h + hr * 1.7 + h * 0.1;
  ctx.save(); ctx.fillStyle = "rgba(60,44,24,0.2)"; ctx.beginPath(); ctx.ellipse(x + 4, y + 3, h * 0.26, h * 0.05, 0, 0, 7); ctx.fill(); ctx.restore();
  cut(() => { ctx.beginPath(); ctx.roundRect(x - bw / 2, y - h + hr * 1.7, bw, h - hr * 1.7, [bw * 0.45, bw * 0.45, 4, 4]); ctx.moveTo(x + hr, y - h + hr); ctx.arc(x, y - h + hr, hr, 0, 7); }, c, { rim: 0 });
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const a of [o.arm, o.arm2]) {
    if (!a) continue;
    ctx.lineWidth = h * 0.085; ctx.strokeStyle = "rgba(60,44,24,0.2)"; ctx.beginPath(); ctx.moveTo(x + 3, sy + 6); ctx.lineTo(x + a[0] * 0.5 + 3, sy + a[1] * 0.5 + 6 + 14); ctx.lineTo(x + a[0] + 3, sy + a[1] + 6); ctx.stroke();
    ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x + a[0] * 0.5, sy + a[1] * 0.5 + 14); ctx.lineTo(x + a[0], sy + a[1]); ctx.stroke();
  }
  ctx.restore();
};
// terracotta pot standing on (x, y), width w
const pot = (x, y, w, c = ORANGE) => {
  const h = w * 0.8;
  cut(() => { ctx.beginPath(); ctx.moveTo(x - w * 0.5, y - h); ctx.lineTo(x + w * 0.5, y - h); ctx.lineTo(x + w * 0.37, y); ctx.lineTo(x - w * 0.37, y); ctx.closePath(); }, c, { rim: 4 });
  cut(() => { ctx.beginPath(); ctx.roundRect(x - w * 0.56, y - h - w * 0.1, w * 1.12, w * 0.24, 6); }, "#d0612c", { rim: 4 });
};
// a leafy seedling rooted at (x, y); sc = size, sw = sway
const plant = (x, y, sc, sw = 0) => {
  for (let i = 0; i < 5; i++) {
    const a = -1.57 + (i - 2) * 0.62 + sw * 0.05, cx = x + Math.cos(a) * 34 * sc, cy = y + Math.sin(a) * 34 * sc;
    cut(() => { ctx.beginPath(); ctx.ellipse(cx, cy, 24 * sc, 12 * sc, a, 0, 7); }, i % 2 ? "#7bb069" : GREEN, { rim: 3 });
  }
};
// a small paper watering can centred at (x, y), spout to the right
const can = (x, y) => {
  cut(() => { ctx.beginPath(); ctx.moveTo(x + 30, y - 6); ctx.lineTo(x + 78, y + 22); ctx.lineTo(x + 70, y + 30); ctx.lineTo(x + 26, y + 14); ctx.closePath(); }, CREAM, { rim: 4 });
  cut(() => { ctx.beginPath(); ctx.roundRect(x - 40, y - 26, 76, 60, 10); }, WHITE);
  cut(() => { ctx.beginPath(); ctx.arc(x - 40, y + 2, 26, 1.6, 4.7); ctx.arc(x - 40, y + 2, 14, 4.7, 1.6, true); ctx.closePath(); }, CREAM, { rim: 3 });
};
// a paper cloud centred at (x, y), sway = small x drift
const awan = (x, y, sc, c, sway = 0) => blob(x + sway, y, sc, [[-50, 8, 30], [-12, -14, 40], [30, 0, 34], [60, 14, 24], [0, 20, 34]], c, { rim: 4 });
// a full-width torn paper wave whose top edge sits near y; stack 2-3 of them, lighter first, darker nearer
const ombak = (y, fill, seed = 1) => cut(() => {
  ctx.beginPath(); ctx.moveTo(-10, 790);
  for (let x = -10; x <= 730; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.016 + seed) * 14 + (hh(x * 0.1 + seed) - 0.5) * 8);
  ctx.lineTo(730, 790); ctx.closePath();
}, fill, { rim: 5 });
// flat navy house standing on (x, y), width w: roof, chimney, two cream windows, cream door
const rumah = (x, y, w, c = NAVY) => {
  const h = w * 0.55;
  cut(() => { ctx.beginPath(); ctx.rect(x + w * 0.2, y - h - w * 0.4, w * 0.1, w * 0.25); }, c, { rim: 0 });
  cut(() => { ctx.beginPath(); ctx.moveTo(x - w * 0.56, y - h); ctx.lineTo(x, y - h - w * 0.42); ctx.lineTo(x + w * 0.56, y - h); ctx.closePath(); ctx.rect(x - w * 0.46, y - h, w * 0.92, h); }, c, { rim: 4 });
  for (const q of [-0.3, 0.14]) cut(() => { ctx.beginPath(); ctx.rect(x + w * q, y - h * 0.82, w * 0.17, w * 0.17); }, CREAM, { rim: 0 });
  cut(() => { ctx.beginPath(); ctx.roundRect(x - w * 0.07, y - h * 0.52, w * 0.15, h * 0.52, 3); }, CREAM, { rim: 0 });
};
`;
var xl = () => `${bl}
// hook: a big navy silhouette hands a seedling pot toward a shelf of pots on a torn teal sheet
txt("Rumah sempit?", 360, 170, 72, INK);
mix("tetap bisa ", "berkebun!", 252, 60, INK, ORANGE, 0.25, true);
enter(0.1, () => { sheet(30, 345, 660, 445, TEAL, 5); sheet(30, 705, 660, 85, "#4f9ea6", 8, { rim: 5 }); }, 30, 0.5);
enter(0.25, () => {
  person(180, 735, 350, NAVY, { arm: [120, 36] });
  pot(310, 548, 70); plant(310, 484, 0.8, s.wave(0.4, 1));
}, 24, 0.5);
enter(0.45, () => {
  cut(() => { ctx.beginPath(); ctx.rect(395, 650, 280, 22); }, BROWN, { rim: 3 });
  pot(440, 650, 80); pot(535, 650, 80, "#d98a4e"); pot(630, 650, 80);
  plant(440, 586, 0.95, s.wave(0.35, 1)); plant(535, 586, 1.05, s.wave(0.3, -1)); plant(630, 586, 0.9, s.wave(0.4, 1));
}, 24, 0.5);
enter(0.35, () => rumah(600, 522, 140), 24, 0.4);
label("kebun mini", 400, 430, 1.5, { size: 56, tilt: 0.04 });
s.sfx("swipe", 0.1, 0.4);
s.sfx("pop", 0.6, 0.5);
s.sfx("pop", 1.0, 0.6);`;
var Cl = () => `${bl}
// morning watering: a silhouette with a paper can, drops arc into two pots, a slow paper sun
mix("Siram saat ", "pagi", 170, 70, INK, ORANGE, 0.05, true);
pop(0.3, 600, 300, () => {
  ctx.scale(0.75, 0.75);
  ctx.save(); ctx.rotate(s.t * 0.06); ctx.strokeStyle = MUST; ctx.lineWidth = 9; ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) { const a = i * 0.785; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 72, Math.sin(a) * 72); ctx.lineTo(Math.cos(a) * 94, Math.sin(a) * 94); ctx.stroke(); }
  ctx.restore();
  cut(() => { ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); }, MUST, { rim: 5 });
});
// composition without a full sheet: cream paper, a big house, clouds, layered torn waves
enter(0.0, () => { awan(150, 330, 1.1, CREAM, s.wave(0.2, 14)); awan(420, 400, 0.8, "#fffaf0", s.wave(0.25, -12)); }, 20, 0.4);
enter(0.0, () => { ombak(640, TEAL, 17); ombak(700, "#4f9ea6", 19); ombak(750, "#3f8890", 21); }, 30, 0.4);
enter(0.2, () => rumah(530, 650, 290), 24, 0.4);
enter(0.3, () => { person(150, 760, 360, NAVY, { arm: [130, -10] }); can(310, 498); }, 24, 0.4);
enter(0.5, () => { pot(420, 760, 100); plant(420, 680, 1.15, s.wave(0.3, 1)); }, 24, 0.4);
if (s.t > 1.3) {
  const a = s.ease.out(s.clamp((s.t - 1.3) / 0.4, 0, 1));
  ctx.fillStyle = WHITE; ctx.globalAlpha = 0.9 * a;
  for (let i = 0; i < 6; i++) { const ph = (s.t * 1.3 + i / 6) % 1; ctx.beginPath(); ctx.arc(390 + ph * 30, 526 + ph * ph * 130, 7, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
}
label("jangan banjir", 520, 330, 1.2, { size: 46, tilt: 0.04, seed: 9 });
s.sfx("swipe", 0.1, 0.4);
s.sfx("pop", 0.6, 0.5);
s.sfx("pop", 1.0, 0.6);`;
var Tl = `const GOLD = "#f5b942", GOLD2 = "#ffe3a0", CREAM = "#f6ecdc", NAVY = "#141a46", WALL = "#2e3566", ROOF = "#5a4470", CORAL = "#ef7d6a", MINT = "#6fd6b8", MU = "rgba(246,236,220,0.6)", LAMP = "255,214,140";
const SERIF = '"Playfair Display", Georgia, serif', SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif';
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.it ? "italic " : "") + (o.weight ?? 700) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 18, len = 0.5) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// settles in at (x, y) from second t0 with a small tilt; fn draws around 0,0
const pop = (t0, x, y, fn, tilt = -0.06, len = 0.55) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k)); ctx.scale(k, k); ctx.globalAlpha *= s.clamp(k * 1.6, 0, 1); fn(k); ctx.restore();
};
// warm light that breathes slowly (one radial gradient: use at most three per scene)
const glow = (x, y, r, c = LAMP, a = 0.3) => {
  if (a <= 0.01) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * (1 + s.wave(0.5, 0.04)));
  g.addColorStop(0, "rgba(" + c + "," + a + ")"); g.addColorStop(1, "rgba(" + c + ",0)");
  ctx.fillStyle = g; ctx.fillRect(x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
};
// the series tag at the top of every scene: small spaced name over a bold gold episode line
const head = (series, ep) => enter(0, () => {
  txt(series, 360, 138, 16, "rgba(245,185,66,0.62)", { spacing: 7, weight: 600 });
  txt(ep, 360, 166, 21, GOLD, { spacing: 4, weight: 800 });
}, 8);
// serif title: lines of words rise in one by one; words named in colors get that colour
const title = (lines, colors = {}, t0 = 0.2, y = 270, size = 52) => {
  let i = 0;
  lines.forEach((line, li) => {
    const words = line.split(" ");
    ctx.font = "700 " + size + "px " + SERIF;
    const sp = ctx.measureText(" ").width, ws = words.map((w) => ctx.measureText(w).width);
    let x = 360 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
    words.forEach((w, wi) => {
      const key = w.replace(/[.,!?:]/g, ""), at = t0 + i++ * 0.1, wx = x;
      enter(at, () => txt(w, wx, y + li * size * 1.2, size, colors[key] ?? CREAM, { align: "left", font: SERIF, weight: 700 }), 14, 0.35);
      x += ws[wi] + sp;
    });
  });
};
// the little house on the horizon (base y), door glows with lit 0..1; the left part may run off the edge
const house = (x, y, lit = 1) => {
  ctx.fillStyle = WALL; ctx.fillRect(x, y - 150, 270, 150);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  for (let i = 1; i < 6; i++) ctx.fillRect(x, y - 150 + i * 25, 270, 1.5);
  ctx.fillStyle = ROOF; ctx.beginPath(); ctx.moveTo(x - 24, y - 146); ctx.lineTo(x + 135, y - 250); ctx.lineTo(x + 294, y - 146); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(245,185,66,0.55)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 24, y - 146); ctx.lineTo(x + 135, y - 250); ctx.lineTo(x + 294, y - 146); ctx.stroke();
  ctx.fillStyle = "#1c2150"; ctx.fillRect(x + 168, y - 100, 58, 58);
  ctx.fillStyle = "rgba(160,175,240,0.18)"; ctx.fillRect(x + 172, y - 96, 50, 50);
  ctx.fillStyle = "#241d4a"; ctx.fillRect(x + 34, y - 126, 78, 126);
  ctx.fillStyle = "rgba(255,217,160," + lit.toFixed(2) + ")"; ctx.fillRect(x + 42, y - 118, 62, 118);
  ctx.fillStyle = "rgba(232,147,90," + (lit * 0.8).toFixed(2) + ")"; ctx.fillRect(x + 42, y - 62, 62, 62);
  ctx.fillStyle = "#3b4278"; ctx.fillRect(x + 12, y, 130, 10);
  ctx.fillStyle = "rgba(255,200,130," + (0.16 * lit).toFixed(2) + ")"; ctx.beginPath(); ctx.moveTo(x + 42, y + 10); ctx.lineTo(x + 104, y + 10); ctx.lineTo(x + 190, y + 58); ctx.lineTo(x + 6, y + 58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,227,160," + (0.55 + 0.45 * lit).toFixed(2) + ")"; ctx.beginPath(); ctx.arc(x + 136, y - 112, 6, 0, 7); ctx.fill();
};
// draws fn with the whole village (house, figure, lights) enlarged k times from the ground at (0, 760)
const world = (fn, k = 1.15) => { ctx.save(); ctx.translate(0, 760); ctx.scale(k, k); ctx.translate(0, -760); fn(); ctx.restore(); };
// READY-MADE STAGE (use in EVERY scene): dim lamp glow, the house on the left, the main figure on the right of it and moths.
// o.arm / o.lean / o.hold as in person; o.two = a second figure at x 430; o.k = world scale (leave 1.15). Draw the ONE gold object after it.
const stage = (lit, o = {}) => world(() => {
  glow(146, 650, 230, LAMP, 0.18 * lit); house(10, 760, lit); motes(146, 648, 4);
  person(236, 760, 220, { arm: o.arm ?? 0.1, lean: o.lean ?? 0, hold: o.hold });
  if (o.two) person(430, 760, 190, o.two);
}, o.k ?? 1.15);
// moths circling a lamp
const motes = (x, y, n = 6) => {
  ctx.fillStyle = "rgba(255,236,190,0.75)";
  for (let i = 0; i < n; i++) { const a = s.t * (0.9 + i * 0.13) + i * 2.1; ctx.beginPath(); ctx.arc(x + Math.cos(a) * (16 + i * 4), y + Math.sin(a * 1.3) * (12 + i * 2), 1.6, 0, 7); ctx.fill(); }
};
// faceless, neckless glowing figure standing on (x, y): navy body, thin gold outline, head fused to the body.
// o.lean tilts it (bow), o.arm = arm angle from hanging (0) to raised (-2.6), o.hold draws a phone in the hand
const person = (x, y, h, o = {}) => {
  const bw = h * 0.17, hr = h * 0.1, lean = o.lean ?? 0;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(130,140,210,0.14)"; ctx.beginPath(); ctx.ellipse(0, 2, h * 0.34, h * 0.045, 0, 0, 7); ctx.fill();
  ctx.rotate(lean);
  const shape = () => { ctx.beginPath(); ctx.roundRect(-bw / 2, -h + hr * 1.5, bw, h - hr * 1.5, bw / 2); ctx.moveTo(hr, -h + hr); ctx.arc(0, -h + hr, hr, 0, 7); };
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 7; ctx.shadowColor = "rgba(245,185,66,0.7)"; ctx.shadowBlur = 9; shape(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = NAVY; shape(); ctx.fill();
  ctx.fillStyle = "rgba(255,236,190,0.7)";
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(((i * 5) % 7 - 3) * 2.2, -h * (0.12 + i * 0.17), 1.4, 0, 7); ctx.fill(); }
  const a = o.arm ?? 0.1, sx = 0, sy = -h * 0.66, al = h * 0.3, ex = sx + Math.sin(a) * al, ey = sy + Math.cos(a) * al;
  ctx.strokeStyle = GOLD; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.strokeStyle = NAVY; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
  if (o.hold) o.hold(ex, ey);
  ctx.restore();
};
// gold balance scales hung from (cx, cy - 110): tilt > 0 sinks the right pan; returns the pan centres
const scales = (cx, cy, w, tilt) => {
  const L = w / 2, ax = Math.cos(tilt) * L, ay = Math.sin(tilt) * L, drop = w * 0.3;
  const pans = [{ x: cx - ax, y: cy - ay + drop }, { x: cx + ax, y: cy + ay + drop }];
  ctx.save(); ctx.strokeStyle = GOLD; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy - 110); ctx.lineTo(cx, cy); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - ax, cy - ay); ctx.lineTo(cx + ax, cy + ay); ctx.stroke();
  ctx.lineWidth = 2;
  pans.forEach((p, i) => {
    const bx = p.x, by = p.y - drop;
    ctx.beginPath(); ctx.moveTo(bx - w * 0.19, p.y); ctx.lineTo(bx, by); ctx.lineTo(bx + w * 0.19, p.y); ctx.stroke();
    ctx.fillStyle = NAVY; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - w * 0.22, p.y); ctx.quadraticCurveTo(bx, p.y + w * 0.2, bx + w * 0.22, p.y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.lineWidth = 2;
  });
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, 7); ctx.fill();
  ctx.restore();
  return pans;
};
// a glowing round light: the thing that matters in the scene
const orb = (x, y, r, c = GOLD) => {
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, 7); ctx.fill();
};
// crescent moon, opening to the right
const moon = (x, y, r, a = 1) => {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = GOLD2;
  ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, true); ctx.quadraticCurveTo(x - r * 0.45, y, x, y - r); ctx.fill(); ctx.restore();
};
// four-point sparkle
const sparkle = (x, y, r, a = 0.9) => {
  ctx.save(); ctx.fillStyle = "rgba(255,236,190," + a + ")"; ctx.beginPath(); ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); ctx.restore();
};
// speech pill that pops in at (x, y) from second t0; the little tail points down
const bubble = (t0, x, y, str, c = GOLD) => pop(t0, x, y, () => {
  ctx.font = "700 20px " + SANS; const w = ctx.measureText(str).width + 36;
  ctx.fillStyle = "rgba(20,26,70,0.92)"; ctx.strokeStyle = c; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(-w / 2, -22, w, 44, 22); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, 21); ctx.lineTo(0, 34); ctx.lineTo(8, 21); ctx.fill(); ctx.stroke();
  ctx.fillRect(-7, 19, 14, 4);
  txt(str, 0, 1, 20, c, { weight: 700 });
}, -0.05, 0.45);
// tiny house with a lit door, base at (x, y)
const mini = (x, y, lit = 1) => {
  ctx.fillStyle = WALL; ctx.fillRect(x - 30, y - 38, 60, 38);
  ctx.fillStyle = ROOF; ctx.beginPath(); ctx.moveTo(x - 38, y - 36); ctx.lineTo(x, y - 66); ctx.lineTo(x + 38, y - 36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,217,160," + lit.toFixed(2) + ")"; ctx.fillRect(x - 7, y - 24, 14, 24);
  ctx.fillStyle = "rgba(255,200,130," + (0.18 * lit).toFixed(2) + ")"; ctx.beginPath(); ctx.arc(x, y - 12, 26, 0, 7); ctx.fill();
};
// small gift box (kue) with a gold ribbon, centred on (x, y)
const gift = (x, y) => {
  ctx.fillStyle = CORAL; ctx.beginPath(); ctx.roundRect(x - 22, y - 16, 44, 32, 5); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(x - 3, y - 16, 6, 32); ctx.fillRect(x - 22, y - 3, 44, 6);
};`;
var El = () => `${Tl}
// hook: two neighbours greet each other in front of the lit house, speech pills pop in one after another
head("CATATAN MALAM", "TIPS TETANGGA · 01");
title(["Kenal nggak sama", "tetangga sebelah?"], { tetangga: GOLD2 }, 0.2, 270, 52);
const lit = s.ease.out(s.clamp((s.t - 0.3) / 0.8, 0, 1));
stage(lit, { arm: 2.4 + s.wave(1.2, 0.2), two: { lean: -0.05, arm: 1.9 } });
bubble(0.9, 280, 452, "Halo!");
bubble(1.5, 500, 482, "Eh, halo!", GOLD2);
sparkle(620, 560, 8, 0.5 + 0.4 * Math.abs(Math.sin(s.t * 1.6)));
sparkle(380, 400, 6, 0.4 + 0.4 * Math.abs(Math.sin(s.t * 1.2 + 1)));
s.sfx("rise", 0.3, 0.35);
s.sfx("pop", 0.9, 0.4);
s.sfx("pop", 1.5, 0.4);`;
var Dl = () => `${Tl}
// the one thin gold object: balance scales, the right pan sinks as the word is said, an orb lights on it
head("CATATAN MALAM", "TIPS TETANGGA · 05");
title(["Satu sapaan", "lebih berat dari diam"], { sapaan: GOLD2, berat: CORAL }, 0.1, 270, 48);
const lit = s.ease.out(s.clamp((s.t - 0.3) / 0.8, 0, 1));
stage(lit, { arm: 2.1 + s.wave(1.2, 0.15) });
const tl = 0.12 * s.ease.back(s.clamp((s.t - 0.8) / 0.9, 0, 1));
glow(520, 520, 150, "255,226,160", 0.14);
const pn = scales(520, 520, 230, tl);
orb(pn[1].x, pn[1].y - 14, 12 * s.ease.out(s.clamp((s.t - 1.4) / 0.4, 0, 1)));
sparkle(640, 430, 7, 0.4 + 0.4 * Math.abs(Math.sin(s.t * 1.5)));
s.sfx("rise", 0.3, 0.35);
s.sfx("thud", 1.2, 0.4);
s.sfx("sparkle", 1.6, 0.35);`;
var jl = `const AMB = "#ffb44a", AMB2 = "#f08a2a", CREAM = "#fff1dc", INK = "#141018", GREY = "#a3a9b4", WOOD = "#8c5a3a", WOODD = "#5a3822", ROOF = "#5d6b84", RED = "#f05a4a", MU = "rgba(255,241,220,0.55)";
const SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif', MONO = '"Space Mono", "Courier New", monospace';
const PAL = ["#e8604c", "#f2c94c", "#fff1dc", "#e8604c", "#f2c94c", "#d9e2f0"], GY = 720; // GY = pavement line; customers stand at y 770
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 800) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
// fades in while rising from second t0; fn draws in place
const enter = (t0, fn, dy = 20, len = 0.45) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// number that counts from a to b between t0 and t0 + len
const cnt = (a, b, t0, len = 0.9) => Math.round(a + (b - a) * s.ease.out(s.clamp((s.t - t0) / len, 0, 1)));
// 0..1 flicker of the lamp that switches on at t0
const flick = (t0) => s.t < t0 ? 0 : s.t < t0 + 0.35 ? (Math.sin((s.t - t0) * 70) > 0 ? 1 : 0.35) : 1;
// HUD pill: small label left, big number right
const pill = (label, v, x, y, t0, c = CREAM) => enter(t0, () => {
  ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y - 31, 250, 62, 31); ctx.fill(); ctx.stroke();
  txt(label, x + 30, y + 1, 17, MU, { font: MONO, weight: 700, spacing: 3, align: "left" });
  txt(v, x + 216, y + 1, 36, c, { align: "right" });
}, 14);
// two counters at y 190: HARI left, the topic's count right
const hud = (l1, v1, l2, v2, t0 = 0, c2 = CREAM) => { pill(l1, v1, 70, 190, t0); pill(l2, v2, 400, 190, t0 + 0.1, c2); };
// grey moon while the kiosk is closed
const moon = (x, y, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#aab0bd"; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill(); ctx.restore(); };
// shelf of "books" | "jars" | "boxes"
const shelf = (kind, x, y, w, seed) => {
  const cols = PAL;
  ctx.fillStyle = WOODD; ctx.fillRect(x, y, w, 7);
  let px = x + 8, i = seed;
  while (px < x + w - 18) {
    const c = cols[i % cols.length], bw = kind === "books" ? 9 + (i % 2) * 3 : 18, bh = kind === "books" ? 24 + (i * 7) % 10 : kind === "jars" ? 24 : 20;
    ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(px, y - bh, bw, bh, 3); ctx.fill(); ctx.stroke();
    px += bw + 5; i++;
  }
};
// the kiosk (origin = centre on the pavement GY). o: x, sc, open 0..1 shutter, lit 0..1 lamp, items, sign (<= 12 letters), keeper "rest"|"up"
const shop = (o = {}) => {
  const bx = o.x ?? 250, sc = o.sc ?? 1.12, open = s.clamp(o.open ?? 1, 0, 1), lit = s.clamp(o.lit ?? 1, 0, 1), kind = o.items ?? "books";
  ctx.save(); ctx.translate(bx, GY); ctx.scale(sc, sc); ctx.strokeStyle = INK; ctx.lineWidth = 3;
  if (lit > 0.02) {
    const g = ctx.createRadialGradient(0, -190, 20, 0, -190, 340);
    g.addColorStop(0, "rgba(255,170,70," + (0.3 * lit * open).toFixed(3) + ")"); g.addColorStop(1, "rgba(255,170,70,0)");
    ctx.fillStyle = g; ctx.fillRect(-380, -540, 760, 760);
    ctx.fillStyle = "rgba(255,170,60," + (0.14 * lit * (0.3 + open * 0.7)).toFixed(3) + ")";
    ctx.beginPath(); ctx.moveTo(-190, 0); ctx.lineTo(190, 0); ctx.lineTo(300, 74); ctx.lineTo(-300, 74); ctx.fill();
  }
  const ig = ctx.createLinearGradient(0, -296, 0, -90);
  ig.addColorStop(0, lit > 0.5 ? AMB2 : "#252633"); ig.addColorStop(1, lit > 0.5 ? AMB : "#323443");
  ctx.fillStyle = ig; ctx.fillRect(-176, -296, 352, 206);
  ctx.save(); ctx.beginPath(); ctx.rect(-176, -296, 352, 206); ctx.clip();
  ctx.globalAlpha = 0.3 + 0.7 * lit;
  shelf(kind, -164, -222, 190, 1); shelf(kind, -164, -150, 190, 4);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { ctx.fillStyle = PAL[(r * 2 + c) % 3]; ctx.fillRect(122 + c * 24, -262 + r * 30, 18, 22); }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(40, -296); ctx.lineTo(40, -270); ctx.stroke();
  ctx.fillStyle = lit > 0.5 ? "#fff6dc" : "#6b6f80"; ctx.beginPath(); ctx.arc(40, -262, 9, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(40,18,6,0.22)"; ctx.fillRect(-176, -296, 352, 206);
  if (o.keeper) {
    // 22 Nov 2026: keeper is a cream stick figure like the reference (was a blob), dimmer interior for the warm-glow look
    man(90, -90, o.keeper === "up" ? 148 : 108, { main: true, dir: -1 });
  }
  ctx.restore();
  const sh = (1 - open) * 206;
  if (sh > 1) {
    ctx.save(); ctx.beginPath(); ctx.rect(-176, -296, 352, 206); ctx.clip();
    ctx.fillStyle = "#59627a"; ctx.fillRect(-176, -296, 352, sh);
    ctx.strokeStyle = "rgba(20,16,24,0.45)"; ctx.lineWidth = 2; ctx.beginPath();
    for (let y = -296 + 16; y < -296 + sh - 6; y += 16) { ctx.moveTo(-176, y); ctx.lineTo(176, y); }
    ctx.stroke();
    ctx.fillStyle = "#3d4455"; ctx.fillRect(-176, -296 + sh - 10, 352, 10);
    ctx.restore();
  }
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(-176, -296, 352, 206);
  ctx.fillStyle = WOOD; ctx.fillRect(-190, -310, 14, 310); ctx.fillRect(176, -310, 14, 310);
  ctx.strokeRect(-190, -310, 14, 310); ctx.strokeRect(176, -310, 14, 310);
  const cg = ctx.createLinearGradient(0, -90, 0, 0); cg.addColorStop(0, "#9a6641"); cg.addColorStop(1, WOODD);
  ctx.fillStyle = cg; ctx.fillRect(-190, -90, 380, 90); ctx.strokeRect(-190, -90, 380, 90);
  ctx.fillStyle = "#b07a4e"; ctx.fillRect(-196, -98, 392, 12); ctx.strokeRect(-196, -98, 392, 12);
  ctx.fillStyle = ROOF; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(-214, -296); ctx.lineTo(214, -296); ctx.lineTo(188, -352); ctx.lineTo(-188, -352); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = -6; i <= 6; i++) { ctx.moveTo(i * 30, -352); ctx.lineTo(i * 33, -297); }
  ctx.stroke();
  if (o.sign) {
    const w = o.sign.length * 16.5 + 36;
    ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-w / 2, -396, w, 40, 7); ctx.fill(); ctx.stroke();
    txt(o.sign, 0, -375, 22, INK, { font: MONO, weight: 800, spacing: 3 });
  }
  ctx.restore();
};
// grey stick figure, head glued to body (no face, no neck). o: dir, walk, ph, main (cream), item (book colour)
const man = (x, y, h, o = {}) => {
  const d = o.dir ?? 1, ph = o.ph ?? 0, k = o.walk ? Math.sin(s.t * 9 + ph) : Math.sin(s.t * 1.5 + ph) * 0.06;
  const hr = h * 0.15, top = y - h, hip = y - h * 0.46, sh = top + hr * 2.1, c = o.main ? CREAM : GREY;
  const fx = (a) => x + d * a * h * 0.22, lift = (a) => y - Math.max(0, a) * h * 0.07;
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x, top + hr); ctx.lineTo(x, hip);
  ctx.moveTo(x, hip); ctx.lineTo(fx(k * 0.5), y - h * 0.23); ctx.lineTo(fx(k), lift(k));
  ctx.moveTo(x, hip); ctx.lineTo(fx(-k * 0.5), y - h * 0.23); ctx.lineTo(fx(-k), lift(-k));
  ctx.moveTo(x, sh); ctx.lineTo(x + d * h * 0.1, sh + h * 0.16); ctx.lineTo(x + d * h * (o.item ? 0.2 : 0.1) * (1 + k * 0.4), sh + h * 0.3);
  ctx.moveTo(x, sh); ctx.lineTo(x - d * h * 0.06, sh + h * 0.16); ctx.lineTo(x - d * h * 0.08 * (1 + k * 0.4), sh + h * 0.3);
  ctx.strokeStyle = INK; ctx.lineWidth = h * 0.085; ctx.stroke();
  ctx.strokeStyle = c; ctx.lineWidth = h * 0.05; ctx.stroke();
  ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, top + hr, hr, 0, 7); ctx.fill(); ctx.stroke();
  if (o.item) { ctx.fillStyle = o.item; ctx.beginPath(); ctx.roundRect(x + d * h * 0.2 - 8, sh + h * 0.3 - 20, 16, 22, 2); ctx.fill(); ctx.stroke(); }
  ctx.restore();
};
// n customers walk in from the right and wait in line at the counter
const queue = (n, t0 = 0, o = {}) => {
  const gap = o.gap ?? 0.35, x0 = o.x0 ?? 330, sp = o.sp ?? 42, h = o.h ?? 138, cols = PAL;
  for (let i = 0; i < n; i++) {
    const start = t0 + i * gap, k = s.clamp((s.t - start) / 1.3, 0, 1);
    if (s.t < start) continue;
    const x = 800 + (Math.min(x0 + i * Math.min(sp, 36), 640) - 800) * s.ease.out(k); // line never goes past x 640
    man(x, 770, h * (1 - (i % 2) * 0.04), { dir: -1, walk: k < 1, ph: i * 1.7, item: o.items && i % 2 === 0 ? cols[i % 4] : null });
  }
};
// lines rise one by one; words named in colors get that colour
const title = (lines, colors = {}, t0 = 0, y = 280, size = 46) => lines.forEach((line, li) => enter(t0 + li * 0.25, () => {
  ctx.font = "800 " + size + "px " + SANS;
  const words = line.split(" "), sp = ctx.measureText(" ").width, ws = words.map((w) => ctx.measureText(w).width);
  let x = 360 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
  words.forEach((w, wi) => { txt(w, x, y + li * size * 1.2, size, colors[w.replace(/[.,!?:]/g, "")] ?? CREAM, { align: "left" }); x += ws[wi] + sp; });
}, 14, 0.35));`;
var Ml = () => `${jl}
// day 1: the kiosk is shut under the moon; the shutter rolls up, the lamp flickers on, the keeper waits alone
const lamp = flick(0.9), open = s.ease.inOut(s.clamp((s.t - 0.3) / 0.7, 0, 1)) * 0.65;
hud("HARI", 1, "PEMBACA", 0, 0.1);
moon(640, 330, s.clamp(1 - (s.t - 0.2) / 0.5, 0, 1));
shop({ sign: "TAMAN BACA", open: open, lit: lamp, items: "books", keeper: "rest" });
s.sfx("slide", 0.3, 0.45);
s.sfx("click", 0.9, 0.5);
s.sfx("tick", 0.1, 0.3);`;
var Pl = () => `${jl}
// day 30: a line of readers builds up; the counter climbs 1 -> 5 as each arrives
hud("HARI", cnt(7, 30, 0.1, 1.0), "PEMBACA", Math.min(5, 1 + Math.floor(s.clamp((s.t - 0.6) / 0.35, 0, 4))), 0.1, AMB);
shop({ sign: "TAMAN BACA", open: 1, lit: 1, items: "boxes", keeper: "up" });
queue(4, 0.5, { x0: 320, gap: 0.45, items: true });
s.sfx("tick", 0.3, 0.3);
s.sfx("step", 0.8, 0.25);
s.sfx("pop", 1.4, 0.35);`;
var Il = `const TH = "paper"; // paper = siang, dusk = senja, night = malam
const SAND = "#d8c596", SAND_D = "#a88e5e", EARTH = "#a8602c", ROCK = "#8a8478", BLUE = "#1c3fa4", PLATE = "#f7f3e8", INK = "#26221a", GOLD = "#f2c64e", WHITE = "#ffffff";
const SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif', MONO = '"Space Mono", "Courier New", monospace';
// every colour goes through tone(): tinted for senja/malam, k < 0 darker, k > 0 lighter
const tone = (hex, k = 0) => {
  let c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const t = TH === "night" ? [27, 42, 98, 0.5] : TH === "dusk" ? [232, 136, 74, 0.22] : null;
  if (t) c = c.map((v, i) => v + (t[i] - v) * t[3]);
  const m = k < 0 ? 0 : 255, a = Math.abs(k);
  return "rgb(" + c.map((v) => Math.round(v + (m - v) * a)).join(",") + ")";
};
const txt = (str, x, y, size, c, o = {}) => {
  ctx.font = (o.weight ?? 800) + " " + size + "px " + (o.font ?? SANS);
  ctx.textAlign = o.align ?? "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (o.spacing ?? 0) + "px";
  ctx.fillText(String(str), x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
};
// fades in while rising from second t0
const enter = (t0, fn, dy = 22, len = 0.45) => {
  const k = s.ease.out(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * dy); fn(k); ctx.restore();
};
// pops in at (x, y) from second t0 with a little overshoot; fn draws around 0,0
const pop = (t0, x, y, fn, tilt = 0, len = 0.45) => {
  const k = s.ease.back(s.clamp((s.t - t0) / len, 0, 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (1 - k)); ctx.scale(k, k); fn(k); ctx.restore();
};
// slow push-in on the hero model only (wrap in save/restore, labels stay outside)
const cam = (k = 0.04, y = 560) => {
  const z = 1 + k * s.clamp(s.t / 3, 0, 1);
  ctx.translate(360, y); ctx.scale(z, z); ctx.translate(-360, -y);
};
const quad = (a, b, c, d, fill) => {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill();
};
// isometric stone block: front-bottom corner at (cx, by), w wide to the right, d deep to the left, h tall.
// o.color, o.courses (stone course lines per face), o.bands [[color, fraction], ...] top to bottom
const block = (cx, by, w, d, h, o = {}) => {
  const c = o.color ?? SAND, F = [cx, by], R = [cx + w / 2, by - w / 4], L = [cx - d / 2, by - d / 4], B = [R[0] - d / 2, R[1] - d / 4];
  const up = (p, z = h) => [p[0], p[1] - z];
  const side = (p, q, k) => {
    if (o.bands) {
      let z = 0;
      o.bands.forEach((bd) => { const z2 = z + h * bd[1]; quad(up(p, h - z), up(q, h - z), up(q, h - z2), up(p, h - z2), tone(bd[0], k)); z = z2; });
    } else quad(p, q, up(q), up(p), tone(c, k));
    const n = o.courses ?? 0;
    if (n) {
      ctx.strokeStyle = "rgba(40,28,10,0.22)"; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 1; i <= n; i++) { const z = (h * i) / (n + 1); ctx.moveTo(p[0], p[1] - z); ctx.lineTo(q[0], q[1] - z); }
      ctx.stroke();
    }
  };
  side(F, L, -0.1); side(F, R, -0.3);
  if (o.stain) { // static weathering: dark and mossy patches on both faces (no per-frame cost beyond 6 quads)
    [[F, L, "rgba(50,36,16,0.14)"], [F, R, "rgba(70,96,40,0.2)"]].forEach(([p, q, col]) => [0, 1, 2].forEach((j) => {
      const u = 0.12 + 0.3 * j, z = h * (0.18 + 0.22 * ((j * 2) % 3)), P = (uu, zz) => [p[0] + (q[0] - p[0]) * uu, p[1] + (q[1] - p[1]) * uu - zz];
      quad(P(u, z), P(u + 0.13, z), P(u + 0.13, z + h * 0.2), P(u, z + h * 0.2), col);
    }));
  }
  quad(up(F), up(R), up(B), up(L), tone(o.top ?? c, 0.14));
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(L[0], L[1] - h); ctx.lineTo(F[0], F[1] - h); ctx.lineTo(R[0], R[1] - h); ctx.stroke();
};
// stepped pyramid of n tiers, each th tall, base w wide; tiers drop in one by one from o.t0 every o.gap s
const tiers = (cx, by, w, n, th, o = {}) => {
  for (let i = 0; i < n; i++) {
    const k = s.ease.out(s.clamp((s.t - (o.t0 ?? 0) - i * (o.gap ?? 0.12)) / 0.4, 0, 1));
    if (k <= 0) continue;
    const ww = w * (1 - (i / n) * 0.82);
    ctx.save(); ctx.globalAlpha *= k;
    block(cx, by - i * th - (w - ww) / 4 - (1 - k) * 46, ww, ww, th, o);
    ctx.restore();
  }
};
// READY-MADE temple model (use this for any building): n stone tiers (courses + weathering) dropping in, then a stupa crown.
// candi(360, 740, 560, 6, 50, { t0: 0.1, gap: 0.14 }) = centre x, ground-front y, base width, tiers, tier height
const candi = (cx, by, w, n, th, o = {}) => {
  tiers(cx, by, w, n, th, { courses: 2, stain: true, ...o });
  const k = s.ease.out(s.clamp((s.t - (o.t0 ?? 0) - n * (o.gap ?? 0.12) - 0.1) / 0.4, 0, 1));
  if (k <= 0) return;
  const wl = w * (1 - ((n - 1) / n) * 0.82), top = by - n * th - (w - wl) / 4 - wl / 4 + 0, r = Math.max(14, wl * 0.2);
  ctx.save(); ctx.globalAlpha *= k;
  [[-0.9, 0.2], [0.9, 0.2], [0, 0.55], [0, -0.1]].forEach(([dx, dy]) => { // 4 small stupas on the top terrace
    const x = cx + dx * wl * 0.3, y = top + dy * wl * 0.25 + 6;
    ctx.fillStyle = tone(SAND_D, 0.02); ctx.beginPath(); ctx.arc(x, y, r * 0.4, Math.PI, 0); ctx.fill();
    ctx.fillStyle = tone(SAND_D, -0.28); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 0.4, -Math.PI / 2, 0); ctx.fill();
  });
  ctx.fillStyle = tone(SAND, 0); ctx.beginPath(); ctx.arc(cx, top, r, Math.PI, 0); ctx.fill();
  ctx.fillStyle = tone(SAND, -0.3); ctx.beginPath(); ctx.moveTo(cx, top); ctx.arc(cx, top, r, -Math.PI / 2, 0); ctx.fill();
  ctx.fillStyle = tone(SAND_D, -0.15); ctx.fillRect(cx - 3, top - r - r * 0.8, 6, r * 0.8);
  ctx.restore();
};
// READY-MADE cutaway block with stone, clay and soil layers, optional dark chamber on the right face:
// potongan(250, 720, 400, 330, { room: true }) = centre x, ground-front y, width (= depth), height
const potongan = (cx, by, w, h, o = {}) => {
  block(cx, by, w, w, h, { bands: [["#efe4c2", 0.18], ["#bba87b", 0.3], ["#a8602c", 0.3], ["#6b4528", 0.22]], top: "#e4d6a8", stain: true, ...o });
  if (!o.room) return;
  const P = (u, z) => [cx + u * (w / 2), by - u * (w / 4) - z];
  quad(P(0.3, h * 0.27), P(0.78, h * 0.27), P(0.78, h * 0.58), P(0.3, h * 0.58), "#2a2218");
  const gp = 1 + s.wave(0.8, 0.03);
  quad(P(0.42, h * 0.32), P(0.66, h * 0.32), P(0.66, h * 0.4 * gp), P(0.42, h * 0.4 * gp), tone(GOLD));
};
// draw flat things lying on the ground (2:1 view): fn draws in a square plane around 0,0
const ground = (cx, cy, fn) => {
  ctx.save(); ctx.translate(cx, cy); ctx.transform(0.7071, 0.3536, -0.7071, 0.3536, 0, 0); fn(); ctx.restore();
};
// soft contact shadow of a model with footprint size
const shade = (cx, cy, size, a = 0.3) => ground(cx, cy, () => { ctx.fillStyle = "rgba(10,24,6," + a + ")"; ctx.fillRect(-size / 2 + 16, -size / 2 + 16, size, size); });
// white label plate with dark bold text (the "1907" tag)
const plate = (str, x, y, t0 = 0, o = {}) => pop(t0, x, y, () => {
  const size = o.size ?? 30;
  ctx.font = "800 " + size + "px " + (o.font ?? SANS);
  const w = ctx.measureText(String(str)).width + 40, h = size + 26;
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  ctx.fillStyle = PLATE; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 9); ctx.fill(); ctx.restore();
  txt(str, 0, 1, size, INK, { font: o.font });
}, o.tilt ?? 0, 0.4);
// small dark mono tag naming the place or the view
const tag = (str, x, y, t0 = 0) => enter(t0, () => {
  ctx.font = "700 18px " + MONO;
  const w = ctx.measureText(str).width + 36;
  ctx.fillStyle = "rgba(18,26,38,0.8)"; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 20, w, 40, 20); ctx.fill();
  txt(str, x, y + 1, 18, WHITE, { font: MONO, weight: 700, spacing: 1 });
}, 12);
// callout line growing from (x1,y1) to a gold dot at (x2,y2)
const lead = (x1, y1, x2, y2, t0) => {
  const k = s.ease.out(s.clamp((s.t - t0) / 0.4, 0, 1));
  if (k <= 0) return;
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(30,24,12,0.55)"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k); ctx.stroke();
  ctx.strokeStyle = WHITE; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x2, y2, 8 * k, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
};
// faceless, neckless worker standing on (x, y), h tall, head wrap on top
const worker = (x, y, h, c = "#f3ecd8", sway = 0) => {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(10,20,5,0.3)"; ctx.beginPath(); ctx.ellipse(0, 0, h * 0.28, h * 0.08, 0, 0, 7); ctx.fill();
  ctx.rotate(sway);
  ctx.fillStyle = tone(c, -0.05); ctx.beginPath(); ctx.roundRect(-h * 0.17, -h * 0.78, h * 0.34, h * 0.78, h * 0.17); ctx.fill();
  ctx.fillStyle = tone("#b8794a"); ctx.beginPath(); ctx.arc(0, -h * 0.8, h * 0.15, 0, 7); ctx.fill();
  ctx.fillStyle = tone("#f3ecd8", -0.1); ctx.beginPath(); ctx.arc(0, -h * 0.83, h * 0.16, Math.PI, 0); ctx.fill();
  ctx.restore();
};
// warm light: three stacked translucent discs (no gradient)
const glow = (x, y, r, c = "255,214,120") => {
  const p = 1 + s.wave(0.6, 0.05);
  [1, 0.62, 0.32].forEach((f, i) => { ctx.fillStyle = "rgba(" + c + "," + (0.1 + i * 0.07) + ")"; ctx.beginPath(); ctx.arc(x, y, r * f * p, 0, 7); ctx.fill(); });
};`;
var Ll = () => `${Il}
// hook: a stepped pyramid model rises tier by tier on the field, a gold line lights one tier, a counter plate counts up
tag("PIRAMIDA AGUNG · GIZA", 360, 160, 0.1);
ctx.save(); cam(0.04, 520);
shade(360, 690, 400);
candi(360, 740, 560, 6, 50, { t0: 0.1, gap: 0.14 });
const gk = s.ease.out(s.clamp((s.t - 1.1) / 0.5, 0, 1));
if (gk > 0) {
  const ww = 560 * (1 - (2 / 6) * 0.82), by = 740 - 2 * 50 - (560 - ww) / 4 - 50;
  ctx.save(); ctx.globalAlpha = gk; ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(255,200,60,0.9)"; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.moveTo(360 - ww / 2, by - ww / 4); ctx.lineTo(360, by); ctx.lineTo(360 + ww / 2, by - ww / 4); ctx.stroke(); ctx.restore();
}
ctx.restore();
const n = Math.round(2300000 * s.ease.out(s.clamp((s.t - 0.5) / 1.6, 0, 1)));
plate(n.toLocaleString("id-ID") + " balok", 360, 770, 0.5, { size: 34 });
s.sfx("rise", 0.1, 0.4);
s.sfx("thud", 0.5, 0.5);
s.sfx("ding", 1.1, 0.5);`;
var zl = () => `${Il.replace(`TH = "paper"`, `TH = "dusk"`)}
// a block on a sled is hauled up a ramp by workers toward the corner of the pyramid, dust behind it
tag("PEMBANGUNAN · TAHUN KE-12", 360, 160, 0.1);
ctx.save(); cam(0.03, 560);
shade(580, 650, 300);
candi(590, 610, 360, 4, 50, { t0: 0, gap: 0.08 });
const A = [150, 740], B = [560, 410], v = [-160, 80];
quad(A, B, [B[0] + v[0], B[1] + v[1]], [A[0] + v[0], A[1] + v[1]], tone(SAND, 0.08));
quad([A[0] + v[0], A[1] + v[1]], [B[0] + v[0], B[1] + v[1]], [B[0] + v[0], B[1] + v[1] + 40], [A[0] + v[0], A[1] + v[1] + 40], tone(SAND_D));
ctx.strokeStyle = "rgba(60,44,20,0.25)"; ctx.lineWidth = 2; ctx.beginPath();
for (let i = 1; i < 9; i++) { const f = i / 9; ctx.moveTo(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f); ctx.lineTo(A[0] + v[0] + (B[0] - A[0]) * f, A[1] + v[1] + (B[1] - A[1]) * f); }
ctx.stroke();
const M = (p) => [A[0] + v[0] / 2 + (B[0] - A[0]) * p, A[1] + v[1] / 2 + (B[1] - A[1]) * p];
const p = 0.1 + 0.55 * s.clamp(s.t / 3, 0, 1);
for (let i = 0; i < 3; i++) {
  const q = M(Math.max(0.02, p - 0.07 - i * 0.07)), a = 0.32 - i * 0.1;
  ctx.fillStyle = "rgba(235,215,170," + a + ")"; ctx.beginPath(); ctx.arc(q[0] - 14, q[1] - 6 - i * 4, 18 + i * 8, 0, 7); ctx.fill();
}
for (let i = 0; i < 3; i++) {
  const w = M(p + 0.17 + i * 0.1), sw = s.wave(2, 0.05);
  ctx.strokeStyle = "rgba(60,40,20,0.8)"; ctx.lineWidth = 2.5; const m0 = M(p);
  ctx.beginPath(); ctx.moveTo(m0[0] + 30, m0[1] - 20); ctx.lineTo(w[0], w[1] - 50); ctx.stroke();
  worker(w[0], w[1], 118, ["#f3ecd8", "#e8d6b0", "#f6f0e2"][i], sw);
}
const m = M(p);
shade(m[0], m[1] + 10, 130, 0.3);
block(m[0], m[1] + 38, 140, 140, 70, { color: "#d4c192", courses: 1 });
ground(m[0], m[1] + 38 - 70 - 35, () => txt("17024", 0, 0, 22, "rgba(40,28,10,0.7)", { font: MONO }));
ctx.restore();
plate("BALOK #17024", 360, 215, 0.3, { size: 30 });
s.sfx("step", 0.4, 0.4);
s.sfx("step", 1.1, 0.4);
s.sfx("step", 1.8, 0.4);`;
var Vl = {
  hitunghari: [
    [
      `HARI 1: lampu baca berkedip menyala di malam navy, pemula duduk di bangku memegang gitar, pil HARI 1 dan NYERI naik sampai 9 (merah), lingkaran merah berdenyut di ujung jari`,
      sc(),
    ],
    [
      `PENUTUP: kutipan diketik huruf demi huruf dengan frasa kunci oranye, tokoh duduk kecil di bawah lampu pendek, pil HARI 100 dan MENIT 15`,
      uc(),
    ],
  ],
  kapurmalam: [
    [
      `HOOK: kakek berjalan dengan cucu yang menuntun sepeda kecil di tanah yang bergulir (pohon jauh lebih lambat), bulan emas, semua tergambar goresan demi goresan`,
      nc(),
    ],
    [
      `PENUTUP: anak mengayuh dengan dua tangan terangkat, kakek dan nenek bersorak, hati emas besar berarsir dengan sinar muncul di langit`,
      ac().replace(tc, `// (helper SAMA PERSIS dengan contoh 1: salin semuanya ke setiap scene)`),
    ],
  ],
  kotamalam: [
    [
      `HOOK: judul dengan kata kunci oranye, cangkir kopi di alas bercahaya dengan uap, mobil lewat, saldo Rp 25.000 putih`,
      Zs(),
    ],
    [
      `kedai + ajakan: pembagian Rp15.000 dengan untung hijau, lalu kartu voting PANTAS/MAHAL menggantikan buku besar`,
      ec(),
    ],
  ],
  garisemas: [
    [
      `HOOK: pil topik, kutipan mono dengan kata kunci emas, bar daya terkuras, HP putih dan baterai emas di cakrawala, garis putus-putus`,
      Ks(),
    ],
    [`akibat: termometer emas naik, HP dengan gelombang panas samar, bar suhu 20 sampai 40`, Ys()],
  ],
  nurmalam: [
    [
      `HOOK: label kapital, judul serif dengan kata kunci coral miring, cincin progres coral terisi sampai 87% dengan kepala bercahaya`,
      Vs(),
    ],
    [
      `penutup: cincin emas menggambar sambil hitungan naik ke 10, tiga centang, lalu matahari mekar memutihkan scene jadi krem`,
      Ws(),
    ],
  ],
  lentera: [
    [
      `HOOK: judul pertanyaan dengan kata kunci berwarna, dua tiket "?" bercahaya untuk dua pilihan muncul miring`,
      Is(),
    ],
    [
      `rencana + ajakan: sosok pil tanpa wajah dekat jendela senja, berdiri lalu bersujud syukur, papan dicentang, chip ajakan simpan`,
      zs(),
    ],
  ],
  cerita: [
    [
      `SET LENGKAP ruang depan rumah pagi hari: dinding, lantai, pintu terbuka dengan cahaya, jam dinding, rak sepatu; tokoh berjalan keluar`,
      gc(),
    ],
    [
      `gang perspektif satu titik: tokoh kecil berjalan menjauh, adik mengintip dari balik tiang di depan kamera (bingkai depan)`,
      _c(),
    ],
    [
      `malam di kamar kecil: satu bohlam bercahaya hangat, jemuran, jendela biru, dua tokoh duduk di bangku`,
      yc(),
    ],
  ],
  rasi: [
    [
      `tokoh duduk dari rasi bintang di bawah bintang-bintang yang tidak tersambung, satu bintang merah muda jatuh dan padam`,
      bs(),
    ],
    [
      `semua bintang tersambung jadi gunung dan jalur jade menuju puncak, bintang besar menyala di puncak`,
      Cs(),
    ],
  ],
  belah: [
    [`koin jatuh menembus batas miring dan warnanya terbalik saat menyeberang, batasnya ikut bergerak`, Ts()],
    [`batas warna naik seperti air di dalam toples, semua yang terlewati berganti warna`, Es()],
    [`batang-batang tumbuh menembus batas yang miring ke atas, kata besar krem`, Os()],
  ],
  panduan: [
    [
      `garis waktu empat langkah bernomor yang tersambung garis kuning yang terisi, label mono, penggaris bab di bawah`,
      dc(),
    ],
    [
      `kartu checklist navy: baris-baris yang dicentang kuning saat kalimatnya diucapkan, penanda langkah di kiri atas`,
      fc(),
    ],
    [
      `kartu penghitung: tile 1-7 yang terisi kuning satu per satu dan angka besar 7 / 7, centang di akhir`,
      mc(),
    ],
  ],
  tiket: [
    [`tiket besar dengan sobekan samping terbang masuk, lalu cap GAGAL menghantam`, As()],
    [`tiga tiket berurutan meluncur dari kanan dengan nomor di sobekannya, manik progres di tepi kiri`, js()],
    [`sobekan tiket lepas di garis lubangnya dan jatuh membawa angka tabungan`, Ms()],
  ],
  aurora: [
    [
      `kartu-kartu tugas kaca yang berserakan terbang ke tengah lalu melebur jadi satu kartu kaca bercahaya, headline dengan kata bergradasi`,
      gs(),
    ],
    [
      `garis waktu vertikal yang tumbuh, titik-titik menyala berurutan dan kartu kaca tiap langkah meluncur masuk`,
      _s(),
    ],
  ],
  diorama: [
    [
      `scene 2 dari satu shot bersambung: papan diorama siang, kamera dari kota utuh mendekat ke jalan, koin menggelinding dari rumah ke kedai kopi, kartu data`,
      ds(),
    ],
    [
      `scene 3 dari shot yang sama: kamera mundur dan berputar ke tepi papan, dua belas batang bulan 3D tumbuh, kartu angka yang menghitung`,
      fs(),
    ],
  ],
  carakerja: [
    [
      `scene 1 dari satu shot bersambung: laptop 3D berputar pelan sambil layarnya membuka di engsel lalu menyala`,
      as(),
    ],
    [
      `scene 3 dari shot yang sama: kamera dari dalam laptop mendekat ke prosesor yang memanas, angka suhu naik, gelombang panas`,
      ss(),
    ],
  ],
  kuas: [
    [
      `TEKNIK saja: helper goresan kuas meruncing, tinta encer, noda tinta meresap, stempel merah, dipakai pada goresan sementara`,
      xc,
    ],
  ],
  arsip: [
    [
      `cabang tanaman bergaya gravir yang tergambar dengan buah berarsir karat, tahun serif yang menghitung dan nomor pelat`,
      Wo(),
    ],
    [`cangkir bergaya gravir dengan arsiran miring dan uap hijau tua yang naik`, Ko()],
  ],
  sketsa: [
    [
      `spidol besar yang terlihat menggambar tiga kotak berlabel hari, judul tulisan tangan dengan sapuan stabilo kuning`,
      zo(),
    ],
    [`checklist tulisan tangan yang dicentang toska satu per satu oleh spidol`, Ho()],
  ],
  siluet: [
    [
      `siluet bus hitam yang melintas di cakrawala senja dengan jendela kuning menyala, burung V mengepak`,
      Po(),
    ],
    [`siluet rumah yang jendelanya menyala amber dengan pendar lembut, asap mengepul dari cerobong`, Io()],
  ],
  monofilm: [
    [
      `cetakan foto berbingkai putih dengan isi berarsir titik halftone yang dijatuhkan menumpuk, kedip proyektor`,
      ko(),
    ],
    [`kunci besar berarsir halftone yang berayun masuk lalu kilatan film terbakar`, Mo()],
  ],
  kolab: [
    [`catatan tempel pastel yang meletup masuk dan kursor bernama yang meluncur ke arahnya`, wo()],
    [`kursor bernama yang mengangkat catatan tempel dan menyeretnya ke kolom PILIHAN`, To()],
  ],
  kilat: [
    [
      `kolom input yang mengetik lalu kartu tugas melesat masuk dengan jejak kabur dan dicentang magenta`,
      bo(),
    ],
    [`angka raksasa yang melesat naik dengan jejak kabur vertikal lalu mendarat jadi magenta`, xo()],
  ],
  dither: [
    [
      `roti oval ber-dither 1-bit dengan tepi pixel, judul pixel yang diketik dengan kursor blok merah tomat, uap pixel naik`,
      mo(),
    ],
    [
      `jendela klasik bergaris di bilah judul, kursor panah pixel yang meluncur lalu mengklik tombol, bar progres ber-dither`,
      ho(),
    ],
  ],
  blueprint: [
    [`bohlam sebagai gambar teknik, dengan garis penunjuk dan label`, ki()],
    [`roket dirakit dari garis, dengan garis ukur, lalu meluncur`, Oi()],
  ],
  futuristik: [
    [`globe hologram wireframe dengan bracket HUD dan garis scan`, Mi()],
    [`radar dengan sapuan, blip, dan kunci target`, Ni()],
  ],
  retro: [
    [`kaset neon berputar lalu teks arcade PLAY`, Ri()],
    [`matahari bergaris terbit di horizon dengan siluet palem`, zi()],
  ],
  modern: [
    [
      `TEKNIK saja: helper bidang flat membulat dengan bayangan panjang flat, sisi gelap, label kapsul, dipakai pada bentuk sementara`,
      Sc,
    ],
  ],
  papercut: [
    [
      `TEKNIK saja: helper lembar kertas (tepi stiker putih, bayangan terangkat, serat, getar stop-motion) dipakai pada bentuk sementara`,
      bc,
    ],
  ],
  kolase: [
    [
      `gunung origami dua sisi (terang & bayangan) yang naik dari padang, lalu bendera koral muncul di puncak`,
      La(),
    ],
    [`jejak titik kuning yang berkelok naik di lereng gunung kertas`, Ra()],
  ],
  kapur: [
    [`peta pikiran kapur dengan cabang dan catatan`, Hi()],
    [`daftar tugas kapur dicentang, lalu coretan dan garis bawah`, Ui()],
  ],
  popart: [
    [`teks telop tebal outline ganda yang meletup per huruf, cincin mengembang, konfeti bintang`, fa()],
    [`kartu ikon cerah bergaris tebal dengan bayangan keras yang membal masuk, di bawah teks telop`, pa()],
  ],
  isometrik: [
    [`menara balok isometrik tersusun di atas ubin`, Gi()],
    [`grafik balok isometrik tumbuh`, qi()],
  ],
  uiweb: [
    [`jendela browser dengan kursor yang mengklik tombol`, bi(`Rencana 30 hari`, `Mulai`, `Dimulai!`)],
    [`kartu dashboard dengan grafik garis yang tergambar`, Yi()],
  ],
  infopop: [
    [
      `tumpukan buku flat bergaris tebal yang mendarat satu per satu, judul tengah dengan kata kunci di atas coretan stabilo miring`,
      Zi(),
    ],
    [`rak yang terisi dua belas punggung buku sambil angka di kartu menghitung naik`, $i()],
  ],
  tenang: [
    [`jalan setapak berkelok yang tergambar ke kejauhan dengan jejak kaki muncul satu per satu`, ra()],
    [`lingkaran napas yang mengembang dan mengempis pelan di samping pohon bulat, daun melayang turun`, ia()],
  ],
  kinetik: [
    [
      `kata-kata condensed yang naik bertumpuk rata kiri, baris terakhir warna aksen dengan garis bawah`,
      sa(),
    ],
    [`angka jam yang berputar seperti odometer lalu stempel kotak aksen menghentak`, ca()],
  ],
  neongame: [
    [`tokoh kotak hijau neon yang berlari dan melompati duri di atas platform bergaris neon, koin +1`, va()],
    [
      `tulisan neon berongga STAGE CLEAR yang berkedip menyala, tiga bintang oranye, dan ledakan kotak kecil`,
      ba(),
    ],
  ],
  pitch: [
    [
      `dua lingkaran garis tipis yang saling mendekat, irisannya terisi biru kobalt, label mono kecil bernomor`,
      Ca(),
    ],
    [`sembilan titik di grid yang tersambung garis satu per satu, simpul tengah biru`, wa()],
  ],
  pixelbook: [
    [
      `kotak dialog RPG berbingkai ganda yang mengetik QUEST BARU di bawah jam weker pixel yang berdering`,
      Da(),
    ],
    [`matahari pixel yang naik dan bar EXP yang terisi blok demi blok, lalu +50`, ka()],
  ],
  reel: [
    [
      `layar terbelah: blok merah meluncur masuk lalu angka 3 raksasa krem jatuh di atasnya, kata hitam di sebelah`,
      Ma(),
    ],
    [
      `tiga balok hitam/merah yang meluncur dari kiri satu per satu, masing-masing dengan nomor besar kuning dan kata krem`,
      Na(),
    ],
  ],
  ruang: [
    [
      `rumah dua lantai terbelah: kamar kiri atas menyala, ruangan lain meredup, jam weker bergetar dan tokoh bangun dari kasur`,
      Ha(),
    ],
    [`pintu depan terbuka dan tokoh berjalan keluar rumah, matahari gambar tangan di langit`, Ga()],
  ],
  produk: [
    [`ponsel hitam yang naik dari bawah, kartu hafalan koral yang membalik di layarnya`, qa()],
    [`tombol kapsul koral yang ditekan, riak cincin, lalu berubah jadi TERPASANG`, Xa()],
  ],
  heboh: [
    [`dua lempeng warna miring yang menghentak masuk dengan kata tebal, lalu panah zigzag putih`, Qa()],
    [
      `lencana harga bergerigi hijau stabilo yang berputar masuk dengan 50% raksasa dan garis ledakan di sekelilingnya`,
      $a(),
    ],
  ],
  edukasi: [
    [
      `Matahari dan Bumi potongan kertas di atas lembar kerja, label kertas berpaku payung SIANG? dan MALAM?`,
      ro(),
    ],
    [
      `jam kertas yang jarumnya berputar satu putaran sambil angka menghitung sampai 24, label 1 PUTARAN`,
      oo(),
    ],
  ],
  garis: [
    [`jalan garis tinta yang terputus, lalu lanjut lewat lengkungan hijau sampai bendera`, co()],
    [`tangga garis tipis yang tergambar dan titik hijau yang melompat naik satu anak tangga demi satu`, uo()],
  ],
  cahaya: [
    [
      `figur garis berkepala lingkaran memegang dompet yang digambar titik cahaya, uang keluar lewat garis putus-putus merah muda`,
      es(),
    ],
    [
      `kamera menyusuri garis tanah: kalender digambar, lalu adegan bergeser ke ponsel dengan grafik yang turun`,
      ts(),
    ],
    [
      `batang kapsul yang titik-titiknya menyala mint 10% lalu figur melambai, centang dan bintang berkelip`,
      rs(),
    ],
  ],
  oneline: [
    [`bohlam dari satu garis kontinu`, Si()],
    [`hati dari satu garis kontinu`, wi()],
  ],
  meteran: [
    [
      `HOOK: pil topik, keterangan serif miring, kata besar '8 jam' berpendar emas, chip keterangan, bar kapsul emas terisi sampai 8 dengan rentang putus-putus 7-9 dan penggaris 0-12`,
      wc(),
    ],
    [
      `perbandingan: kata besar emas '20 menit', bar ambar 'Pas' dan bar merah 'Terlalu lama', penggaris 0-90 dengan angka 15 dan 30 tebal`,
      Ec(),
    ],
  ],
  sinar: [
    [
      `HOOK: gelembung chat tiga titik melayang di pinggir, judul "Satu" serif miring emas lalu dua baris sans krem di tengah, header kecil CATATAN * SINAR`,
      kc(),
    ],
    [
      `kartu panduan (tema paper): krem hangat, kartu putih berisi tiga baris cara minum, kotak centang hijau muncul satu per satu`,
      Mc(),
    ],
  ],
  petang: [
    [
      `HOOK: judul pertanyaan dengan kata kunci oranye dan ungu, ponsel navy menampilkan jam pagi dan dua notifikasi, dua tiket "?" oranye-ungu muncul miring`,
      Pc(),
    ],
    [
      `waktu: langit ungu fajar, matahari kuning naik di busur titik-titik, label jam, plakat hitam bertepi emas berisi 8 JAM, chip sumber`,
      Ic(),
    ],
  ],
  diari: [
    [
      `HOOK: dua tokoh pil tanpa wajah (perempuan berhijab merah muda dan pria berkemeja; opsi person {hijab, man}) dengan balon pikiran putus-putus di atas kepala, nama pembicara tulisan tangan`,
      zc(),
    ],
    [`tips di layar HP Catatan: judul, kata kunci distabilo, tujuh sel hari terisi mint satu per satu`, Vc()],
  ],
  relief: [
    [
      `HOOK: judul putih kapital dengan kata kunci emas timbul, orang duduk di sajadah memegang buku catatan terbuka, bintang emas, hati anggur, awan dan pena kertas di sekelilingnya`,
      Wc(),
    ],
    [
      `PENUTUP: jendela dan tanaman di latar, perisai emas-navy berlapis besar (hero shield) di kanan, orang berdiri memegang dada di kiri, bukit kertas rendah di bawah, bintang dan hati anggur kecil`,
      qc(),
    ],
  ],
  simulasi: [
    [
      `HOOK: tag EPISODE, judul rata kiri dengan kata kunci koral, tiga balok waktu (ungu, oranye, mint) turun menumpuk di ubin bercahaya, buku besar jatah hari, angka sisa jam bergulir 24 ke 6 jadi mint`,
      Xc(),
    ],
    [
      `pilihan + ajakan: tumpukan buku di ubin, dua pil voting 25 MENIT dan 50 MENIT muncul bergantian, catatan mono komen pilihanmu`,
      $c(),
    ],
  ],
  sobekan: [
    [
      `HOOK: label mesin ketik, baterai kertas hampir kosong dengan tanda tanya oranye/navy yang muncul satu per satu`,
      tl(),
    ],
    [`jalan kertas navy berliku tumbuh ke bintang, bunga, daun, awan muncul di sekitarnya`, nl()],
  ],
  maket: [
    [
      `HOOK: model rumah isometrik pop di plaza, matahari terbit di kanan atas, pil bab "1 Atap" dan chip navy pertanyaan`,
      ol(),
    ],
    [
      `HASIL: rumah sejuk, pelat "-4°C" miring, daftar centang tiga langkah, sosok tanah liat tanpa wajah di samping rumah`,
      ll(),
    ],
  ],
  andai: [
    [
      `HOOK/perbandingan: lampu lama putih lawan LED amber menyala di lantai berpantulan, garis pandang putus-putus, angka -67% dan bar terisi`,
      dl(),
    ],
    [`PENUTUP barisan: lima benda kecil menyala amber satu per satu, angka besar -30% dan bar hemat`, ml()],
  ],
  coretan: [
    [
      `HOOK pemandangan kecil: tag mono emas, judul kecil, bulan berarsir, keluarga 3 tokoh kecil (dewasa, ibu berhijab, anak) di tanah, rumah dan tiang lampu di sisi, sepeda emas, coretan mawar di atas tokoh yang memudar`,
      gl(),
    ],
    [
      `gerak + penutup: pengendara garis mengayuh melewati pohon dan rumah yang bergulir, keluarga melambai di kiri, hati berarsir bersinar dan centang emas`,
      yl(),
    ],
  ],
  robekan: [
    [
      `HOOK: judul tulisan tangan dengan kata kunci oranye bergaris bawah, siluet navy besar menyodorkan pot bibit ke rak pot di atas lembar toska robek`,
      xl(),
    ],
    [
      `pagi TANPA lembar toska penuh: kertas krem, rumah navy besar, awan, tiga lapis gelombang kertas, siluet menyiram tanaman, matahari kertas, label tulisan tangan`,
      Cl().replace(bl, `// (helper SAMA PERSIS dengan contoh 1: salin semuanya ke setiap scene)`),
    ],
  ],
  pelita: [
    [
      `HOOK: rumah berpintu menyala, dua tokoh bertepi emas saling menyapa lewat pil ucapan kecil, judul serif dengan kata kunci emas pucat`,
      El(),
    ],
    [
      `satu benda emas bergaris tipis (timbangan, pan kanan turun, bola cahaya menyala) di kanan tokoh, judul serif kata kunci emas pucat dan koral`,
      Dl().replace(Tl, `// (helper SAMA PERSIS dengan contoh 1: salin semuanya ke setiap scene)`),
    ],
  ],
  kios: [
    [
      `HOOK hari 1: kios tutup di bawah bulan, rana naik pelan, lampu berkedip lalu menyala, penjaga tanpa wajah menunggu sendirian, dua pil HARI 1 dan PEMBACA 0`,
      Ml(),
    ],
    [
      `hari 30: antrean pelanggan stik abu berjalan masuk dari kanan dan menunggu di meja kios, pil PEMBACA naik dari 1 ke 5`,
      Pl(),
    ],
  ],
  situs: [
    [
      `HOOK: piramida bertingkat enam tersusun jatuh satu per satu di padang hijau, garis emas menyala di satu tingkat, pelat putih penghitung 2.300.000 balok yang naik`,
      Ll(),
    ],
    [
      `PROSES (senja): balok bernomor di kereta luncur ditarik tiga pekerja pil tanpa wajah menaiki tanjakan pasir menuju sudut piramida, debu di belakang, pelat BALOK #17024`,
      zl(),
    ],
  ],
};
var Hl = (e) => (e ? Vl[e] : void 0);
export { j as jt, dt as Ft, An as Lt, We as zt, Hl as Vt, Er as Wt, ye as Xt, kn as tn, Or as rn, ut as an };
