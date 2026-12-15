var y = [
  {
    id: `motivasi`,
    label: `Motivasi`,
    emoji: `🔥`,
    hint: `pesan penyemangat, ngena & relatable`,
    topic: `contoh: disiplin, overthinking, mulai dari nol`,
  },
  {
    id: `cerita`,
    label: `Cerita / kisah`,
    emoji: `📖`,
    hint: `kisah pendek: tokoh, konflik, twist, pesan`,
    topic: `contoh: anak penjual gorengan, kakek & cucu, sahabat yang pergi`,
  },
  {
    id: `fakta`,
    label: `Fakta & edukasi`,
    emoji: `💡`,
    hint: `fakta unik & penjelasan yang bikin penasaran`,
    topic: `contoh: luar angkasa, tubuh manusia, sejarah Indonesia`,
  },
  {
    id: `tips`,
    label: `Tips praktis`,
    emoji: `✅`,
    hint: `langkah konkret yang bisa langsung dicoba`,
    topic: `contoh: hemat gaji, tidur nyenyak, belajar cepat`,
  },
];
var ie = (e) => y.some((t) => t.id === e);
var S = (e) => e ?? `motivasi`;
export { S as St, y as Ct, ie as wt };
