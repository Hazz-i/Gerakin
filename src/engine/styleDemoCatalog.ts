import { sharedDemo } from './sharedDemo';
import type { SceneItem, StyleCard } from '@/types/gerakin';
import { GENERATED_STYLE_PREVIEWS } from '@/data/generatedStylePreviews';
import { SATSET_CLASSIC_PREVIEWS } from '@/data/satsetClassicPreviews';

export interface StyleDemoSpec {
  narration: string;
  emphasis: string;
  theme: 'paper' | 'dusk' | 'night';
  code: string;
}

const BESPOKE: Record<string, StyleDemoSpec> = {
  neongame: {
    narration: 'Stage satu: mulai belajar coding dari satu langkah kecil.',
    emphasis: 'coding',
    theme: 'night',
    code: `(s, ctx) => {
      const p = s.pop(0.05, 0.45);
      const jump = Math.abs(Math.sin(s.t * 3.2)) * 95;
      s.sfx('pop', 0.12);
      s.sfx('coin', 0.65);
      // Ambient radial neon glow
      const glow = ctx.createRadialGradient(s.W * 0.5, s.H * 0.42, 20, s.W * 0.5, s.H * 0.42, 340);
      glow.addColorStop(0, 'rgba(168,85,247,0.28)');
      glow.addColorStop(0.55, 'rgba(34,197,94,0.12)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, s.W, s.H);
      // Glowing title
      ctx.save();
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 24;
      s.text3d('STAGE 1', s.W / 2, s.H * 0.27, { size: 78, color: '#e9d5ff', draw: p });
      ctx.restore();
      s.text('BELAJAR CODING', s.W / 2, s.H * 0.34, { size: 24, color: '#fb923c' });
      // Neon platforms
      ctx.save();
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 18;
      s.rect(s.W * 0.1, s.H * 0.56, 240, 26, { fill: 'rgba(168,85,247,0.18)', stroke: '#c084fc', width: 3, r: 8 });
      s.rect(s.W * 0.54, s.H * 0.49, 240, 26, { fill: 'rgba(56,189,248,0.18)', stroke: '#38bdf8', width: 3, r: 8 });
      ctx.restore();
      // Jumping neon green cube with trail
      const bx = s.W * 0.22 + (Math.sin(s.t * 1.6) * 0.5 + 0.5) * (s.W * 0.42);
      ctx.save();
      ctx.shadowColor = '#4ade80';
      ctx.shadowBlur = 26;
      s.rect(bx, s.H * 0.51 - jump, 54, 42, { fill: '#4ade80', stroke: '#bbf7d0', width: 3, r: 10 });
      ctx.restore();
      s.sparkle(s.W * 0.78, s.H * 0.24, 22 * p, '#38bdf8');
    }`,
  },
  scribble3d: {
    narration: 'Tiga keping kecil tiap hari bikin proyek besar akhirnya selesai.',
    emphasis: 'Tiga',
    theme: 'paper',
    code: `(s) => {
      const p = s.pop(0.06, 0.5);
      const p2 = s.pop(0.32, 0.5);
      s.sfx('pop', 0.12);
      s.sfx('ding', 0.55);
      s.ground(s.H * 0.67);
      s.text3d('3 KEPING', s.W / 2, s.H * 0.22, { size: 68, color: '#3b4cca', draw: p });
      s.box(s.W / 2 - 150, s.H * 0.44 + s.wave(0.8, 8), 110, 110, 28, '#3ec6b8');
      s.box(s.W / 2 - 20, s.H * 0.39 + s.wave(1.0, 10), 110, 110, 28, '#ffd23a');
      s.box(s.W / 2 + 60, s.H * 0.50 + s.wave(1.2, 8), 100, 100, 26, '#ff8a3d');
      s.sparkle(s.W * 0.8, s.H * 0.28, 26 * p2, '#ffd23a');
      s.sparkle(s.W * 0.2, s.H * 0.34, 20 * p2, '#ff8a3d');
    }`,
  },
  papercut: {
    narration: 'Lapisan kertas hangat membawa cerita terasa dekat dan nyata.',
    emphasis: 'kertas',
    theme: 'paper',
    code: `(s, ctx) => {
      const p = s.pop(0.05, 0.5);
      s.sfx('paper', 0.15);
      s.sfx('ding', 0.6);
      ctx.save();
      ctx.shadowColor = 'rgba(42,32,24,0.24)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 10;
      s.circle(s.W * 0.68, s.H * 0.28 + s.wave(0.5, 6), 68 * p, { fill: '#f59e0b' });
      s.poly([[0, s.H * 0.55], [s.W * 0.35, s.H * 0.42], [s.W * 0.72, s.H * 0.53], [s.W, s.H * 0.46], [s.W, s.H * 0.72], [0, s.H * 0.72]], { fill: '#2a9d8f' });
      s.poly([[0, s.H * 0.62], [s.W * 0.48, s.H * 0.50], [s.W, s.H * 0.60], [s.W, s.H * 0.74], [0, s.H * 0.74]], { fill: '#e76f51' });
      ctx.restore();
      s.text3d('CERITA', s.W / 2, s.H * 0.20, { size: 58, color: '#264653', draw: p });
    }`,
  },
  retro: {
    narration: 'Melaju tanpa rem dengan gaya synthwave delapan puluhan.',
    emphasis: 'synthwave',
    theme: 'night',
    code: `(s, ctx) => {
      const p = s.pop(0.05, 0.5);
      s.sfx('whoosh', 0.1);
      const grad = ctx.createLinearGradient(0, s.H * 0.22, 0, s.H * 0.48);
      grad.addColorStop(0, '#fde047');
      grad.addColorStop(0.5, '#fb7185');
      grad.addColorStop(1, '#a855f7');
      ctx.save();
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = 32;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.W / 2, s.H * 0.35, 132 * p, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Perspective neon grid
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const y = s.H * 0.47 + i * 26;
        ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(s.W - 30, y); ctx.stroke();
      }
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(s.W / 2 + i * 35, s.H * 0.47); ctx.lineTo(s.W / 2 + i * 160, s.H * 0.68); ctx.stroke();
      }
      s.text3d('1984', s.W / 2, s.H * 0.56 + s.wave(0.8, 6), { size: 74, color: '#38bdf8', draw: p });
    }`,
  },
  blueprint: {
    narration: 'Rencanakan fondasinya dengan presisi sebelum mulai membangun.',
    emphasis: 'presisi',
    theme: 'night',
    code: `(s, ctx) => {
      const p = s.pop(0.05, 0.55);
      s.sfx('tick', 0.15);
      s.sfx('ding', 0.55);
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 3;
      s.rect(s.W * 0.22, s.H * 0.38, s.W * 0.56 * p, 220, { fill: 'rgba(255,255,255,0.06)', stroke: '#ffffff', width: 3 });
      s.poly([[s.W * 0.18, s.H * 0.38], [s.W / 2, s.H * 0.23], [s.W * 0.82, s.H * 0.38]], { fill: 'rgba(255,255,255,0.08)', stroke: '#ffffff', width: 3 });
      s.rect(s.W * 0.44, s.H * 0.47, 86, 130, { fill: 'none', stroke: '#93c5fd', width: 2.5 });
      s.rect(s.W * 0.28, s.H * 0.45, 70, 56, { fill: 'none', stroke: '#93c5fd', width: 2 });
      s.text('BLUEPRINT · 1:50', s.W / 2, s.H * 0.64, { size: 24, color: '#bfdbfe' });
    }`,
  },
  kapur: {
    narration: 'Satu persen lebih baik setiap hari jadi tiga puluh tujuh kali lipat.',
    emphasis: 'tiga puluh tujuh',
    theme: 'night',
    code: `(s) => {
      const p = s.pop(0.05, 0.5);
      const p2 = s.pop(0.45, 0.5);
      s.sfx('chalk', 0.12);
      s.sfx('ding', 0.65);
      s.text('1,00^365 = 1', s.W / 2, s.H * 0.29, { size: 48, color: '#f4f1e6' });
      s.text('1,01^365 = 37,8', s.W / 2, s.H * 0.40, { size: 54, color: '#fde047' });
      s.arrow(s.W * 0.24, s.H * 0.53, s.W * 0.76, s.H * 0.48, { stroke: '#fb923c', width: 6, draw: p2 });
      s.sparkle(s.W * 0.78, s.H * 0.38, 24 * p, '#fde047');
    }`,
  },
  isometrik: {
    narration: 'Bangun sedikit demi sedikit sampai puncak yang kokoh.',
    emphasis: 'Bangun',
    theme: 'paper',
    code: `(s) => {
      const cols = ['#4f6bff', '#38bdf8', '#34d399', '#fbbf24', '#fb7185'];
      s.ground(s.H * 0.66);
      s.sfx('pop', 0.15);
      for (let i = 0; i < 5; i++) {
        const k = s.stagger(i, 0.1, 0.12, 'bouncy');
        const sz = (190 - i * 30) * Math.min(1, k);
        const y = s.H * 0.58 - i * 44 + (1 - Math.min(1, k)) * 40 + s.wave(0.7, 3, i);
        if (sz > 8) s.isoBox(s.W / 2, y, sz, 38, 22, cols[i]);
      }
      s.sparkle(s.W * 0.72, s.H * 0.26, 22 * s.pop(0.6, 0.4), '#fbbf24');
    }`,
  },
  kilat: {
    narration: 'Kenalin cara kerja cepat, semua tugas langsung beres.',
    emphasis: 'beres',
    theme: 'paper',
    code: `(s) => {
      const p = s.spring(0.08, 'bouncy');
      const p2 = s.spring(0.45, 'snappy');
      s.sfx('pop', 0.15);
      s.sfx('ding', 0.55);
      s.card(s.W / 2 - 74, s.H * 0.25, 148 * p, 148 * p, { r: 34, fill: '#ec4899' });
      s.check(s.W / 2, s.H * 0.25 + 74, 38 * p2, { stroke: '#ffffff', width: 10 });
      s.text('Beres', s.W / 2, s.H * 0.47, { size: 64, color: '#111827' });
      s.text('tugas bareng, tanpa ribet', s.W / 2, s.H * 0.54, { size: 22, color: '#6b7280' });
    }`,
  },
  kuas: {
    narration: 'Tarik napas dalam-dalam, temukan ketenangan di tengah hari.',
    emphasis: 'napas',
    theme: 'paper',
    code: `(s, ctx) => {
      const p = s.ease.inOut(s.clamp(s.t / 1.4, 0, 1));
      s.sfx('swish', 0.15);
      ctx.save();
      ctx.strokeStyle = '#181412';
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(s.W / 2, s.H * 0.42, 138, -Math.PI * 0.65, -Math.PI * 0.65 + Math.PI * 1.88 * p);
      ctx.stroke();
      ctx.restore();
      s.circle(s.W / 2 + 128, s.H * 0.42 - 90, 14 * s.pop(0.9, 0.4), { fill: '#dc2626' });
    }`,
  },
  kinetik: {
    narration: 'Semalam tidur jam berapa? Cek ritme fokusmu sekarang.',
    emphasis: 'tidur',
    theme: 'night',
    code: `(s, ctx) => {
      const p1 = s.spring(0.05, 'snappy');
      const p2 = s.spring(0.28, 'snappy');
      const p3 = s.spring(0.52, 'bouncy');
      s.sfx('blip', 0.1);
      s.sfx('impact', 0.52);
      ctx.strokeStyle = 'rgba(251,191,36,0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(56, s.H * 0.2, s.W - 112, s.H * 0.36);
      s.text('SEMALAM', 84, s.H * 0.28 + (1 - p1) * 24, { size: 54, align: 'left', color: '#f8fafc' });
      s.text('TIDUR', 84, s.H * 0.36 + (1 - p2) * 24, { size: 58, align: 'left', color: '#f8fafc' });
      s.text('JAM BERAPA?', 84, s.H * 0.45 + (1 - p3) * 24, { size: 56, align: 'left', color: '#fbbf24' });
      s.rect(84, s.H * 0.51, (s.W - 168) * p3, 8, { fill: '#fbbf24', r: 4 });
    }`,
  },
  kolab: {
    narration: 'Rencana liburan, tulis bareng di satu papan kolaborasi.',
    emphasis: 'bareng',
    theme: 'paper',
    code: `(s) => {
      const notes = [
        { x: 110, y: 270, col: '#fde047', txt: 'Pantai?', rot: -0.05 },
        { x: 380, y: 245, col: '#f9a8d4', txt: 'Gunung?', rot: 0.04 },
        { x: 255, y: 455, col: '#86efac', txt: 'Kota?', rot: -0.03 },
      ];
      s.sfx('pop', 0.14);
      notes.forEach((n, i) => {
        const k = s.stagger(i, 0.08, 0.14, 'bouncy');
        s.group({ x: n.x + 95, y: n.y + 85, rotate: n.rot, scale: Math.max(0.01, k) }, () => {
          s.card(-95, -85, 190, 170, { r: 10, fill: n.col, stroke: 'rgba(0,0,0,0.08)' });
          s.text(n.txt, 0, 0, { size: 28, color: '#1f2937' });
        });
      });
      const cx = s.lerp(180, 440, s.ease.inOut((Math.sin(s.t * 1.4) + 1) / 2));
      const cy = s.lerp(420, 340, s.ease.inOut((Math.cos(s.t * 1.1) + 1) / 2));
      s.poly([[cx, cy], [cx + 26, cy + 12], [cx + 12, cy + 28]], { fill: '#3b82f6', stroke: '#ffffff', width: 2 });
      s.tag('Dina', cx + 44, cy + 34, { bg: '#3b82f6', size: 15 });
    }`,
  },
  monofilm: {
    narration: 'CARI KOS PULUHAN FOTO.',
    emphasis: 'PULUHAN',
    theme: 'paper',
    code: `(s, ctx) => {
      s.sfx('shutter', 0.18);
      // Warm monochrome film backdrop + subtle vertical grain lines
      const bg = ctx.createLinearGradient(0, 0, 0, s.H);
      bg.addColorStop(0, '#9a9893');
      bg.addColorStop(1, '#6f6e6a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, s.W, s.H);
      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      ctx.lineWidth = 1;
      for (let x = 80; x < s.W - 80; x += 48) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s.H); ctx.stroke();
      }
      // Left & right cinema sprocket bars
      ctx.fillStyle = '#141413';
      ctx.fillRect(0, 0, 46, s.H);
      ctx.fillRect(s.W - 46, 0, 46, s.H);
      ctx.fillStyle = '#f2f0ea';
      for (let y = 26; y < s.H; y += 60) {
        ctx.beginPath(); ctx.roundRect(12, y, 22, 30, 4); ctx.fill();
        ctx.beginPath(); ctx.roundRect(s.W - 34, y, 22, 30, 4); ctx.fill();
      }
      // 5 polaroid photos with halftone dot pattern & drop shadows
      const frames = [
        [205, 420, -0.09], [505, 405, 0.08],
        [315, 620, 0.03], [520, 680, -0.05],
        [235, 845, 0.06],
      ];
      frames.forEach(([x, y, rot], i) => {
        const k = s.stagger(i, 0.05, 0.12, 'snappy');
        if (k <= 0.01) return;
        ctx.save();
        ctx.translate(x, y + (1 - Math.min(1, k)) * 30);
        ctx.rotate(rot);
        ctx.scale(Math.min(1, k), Math.min(1, k));
        ctx.shadowColor = 'rgba(0,0,0,0.34)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = '#f5f3ee';
        ctx.fillRect(-118, -96, 236, 192);
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        ctx.fillStyle = '#333230';
        ctx.fillRect(-102, -82, 204, 132);
        // Halftone dot matrix inside photo
        ctx.fillStyle = '#d4d2cc';
        for (let py = -72; py <= 40; py += 12) {
          for (let px = -92; px <= 92; px += 12) {
            ctx.beginPath();
            ctx.arc(px, py, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Minimalist window silhouette inside photo
        ctx.fillStyle = '#f5f3ee';
        ctx.strokeStyle = '#181817';
        ctx.lineWidth = 3;
        ctx.fillRect(-38, -68, 76, 54);
        ctx.strokeRect(-38, -68, 76, 54);
        ctx.beginPath(); ctx.moveTo(0, -68); ctx.lineTo(0, -14); ctx.stroke();
        ctx.restore();
      });
    }`,
  },
  siluet: {
    narration: 'Perjalanan senja selalu membawa pulang cerita baru.',
    emphasis: 'senja',
    theme: 'dusk',
    code: `(s, ctx) => {
      const p = s.spring(0.06, 'smooth');
      s.sfx('whoosh', 0.15);
      // Warm sunset disc
      const g = ctx.createRadialGradient(s.W * 0.65, s.H * 0.48, 20, s.W * 0.65, s.H * 0.48, 220);
      g.addColorStop(0, 'rgba(254,215,170,0.95)');
      g.addColorStop(0.6, 'rgba(251,146,60,0.35)');
      g.addColorStop(1, 'rgba(251,146,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s.W, s.H);
      s.circle(s.W * 0.65, s.H * 0.48, 86 * p, { fill: '#ffedd5' });
      // Horizon silhouette & moving bus
      s.rect(0, s.H * 0.56, s.W, s.H * 0.24, { fill: '#1c1917' });
      const bx = s.lerp(-180, s.W * 0.22, s.spring(0.12, 'smooth')) + s.wave(0.6, 8);
      s.rect(bx, s.H * 0.45, 290, 110, { fill: '#0c0a09', r: 16 });
      for (let i = 0; i < 4; i++) {
        s.rect(bx + 22 + i * 64, s.H * 0.47, 46, 36, { fill: '#fdba74', r: 6 });
      }
      s.circle(bx + 62, s.H * 0.56, 24, { fill: '#292524', stroke: '#78716c', width: 4 });
      s.circle(bx + 228, s.H * 0.56, 24, { fill: '#292524', stroke: '#78716c', width: 4 });
    }`,
  },
  sketsa: {
    narration: 'Rencana konten mingguan cukup dibagi jadi tiga kotak sederhana.',
    emphasis: 'tiga',
    theme: 'paper',
    code: `(s) => {
      s.sfx('chalk', 0.12);
      const days = ['SEN', 'RAB', 'JUM'];
      days.forEach((d, i) => {
        const k = s.stagger(i, 0.08, 0.16, 'snappy');
        const x = 68 + i * 204;
        s.rect(x, s.H * 0.28, 176, 176, { fill: '#ffffff', stroke: '#1f2937', width: 4, r: 8, draw: Math.min(1, k) });
        s.text(d, x + 88, s.H * 0.28 + 210, { size: 22, color: '#374151' });
        if (k > 0.5) s.check(x + 88, s.H * 0.28 + 88, 34, { stroke: '#10b981', width: 7 });
      });
    }`,
  },
  arsip: {
    narration: 'Arsip klasik 1696 menyimpan jejak sejarah kopi nusantara.',
    emphasis: 'sejarah',
    theme: 'paper',
    code: `(s) => {
      const p = s.spring(0.06, 'smooth');
      s.sfx('paper', 0.14);
      s.rect(68, 160, s.W - 136, 560, { fill: 'rgba(245,235,214,0.85)', stroke: '#785a32', width: 3, r: 4 });
      s.rect(82, 174, s.W - 164, 532, { fill: 'none', stroke: '#785a32', width: 1.5 });
      s.text('COFFEA ARABICA', s.W / 2, 224, { size: 20, color: '#5c4020' });
      s.text3d('1696', s.W / 2, 300, { size: 76, color: '#3b2610', draw: p });
      s.line(180, 560, 540, 390, { stroke: '#5c4020', width: 4, draw: p });
      for (let i = 0; i < 4; i++) {
        const t = 0.2 + i * 0.2;
        s.ellipse(s.lerp(180, 540, t), s.lerp(560, 390, t) - 22, 28 * p, 14 * p, { fill: '#6b705c', stroke: '#3b2610', width: 2 });
      }
      s.text('KOPI TIBA DI JAWA, 1696', s.W / 2, 650, { size: 22, color: '#5c4020' });
    }`,
  },
  uiweb: {
    narration: 'Jangan cuma disimpan, klik tombol mulai untuk rencana tiga puluh hari.',
    emphasis: 'mulai',
    theme: 'paper',
    code: `(s) => {
      const p = s.spring(0.06, 'snappy');
      const click = s.keys([[0.8, 1], [0.95, 0.92], [1.15, 1]]);
      s.sfx('click', 0.9);
      s.card(74, 210, s.W - 148, 460, { r: 22, fill: '#ffffff', stroke: '#e2e8f0' });
      s.circle(114, 246, 8, { fill: '#f87171' });
      s.circle(140, 246, 8, { fill: '#fbbf24' });
      s.circle(166, 246, 8, { fill: '#4ade80' });
      s.text('Rencana 30 hari', s.W / 2, 330, { size: 38, color: '#0f172a' });
      s.group({ x: s.W / 2, y: 455, scale: click * Math.max(0.01, p) }, () => {
        s.rect(-135, -36, 270, 72, { fill: '#16a34a', r: 999 });
        s.text('Dimulai', 0, 2, { size: 28, color: '#ffffff' });
      });
      const mx = s.lerp(520, s.W / 2 + 24, s.spring(0.3, 'smooth'));
      const my = s.lerp(580, 472, s.spring(0.3, 'smooth'));
      s.poly([[mx, my], [mx + 26, my + 12], [mx + 12, my + 28]], { fill: '#0f172a', stroke: '#ffffff', width: 2 });
    }`,
  },
  infopop: {
    narration: 'Baca sepuluh halaman sehari bikin wawasanmu tumbuh drastis.',
    emphasis: 'sepuluh',
    theme: 'paper',
    code: `(s) => {
      const p = s.spring(0.05, 'bouncy');
      s.sfx('pop', 0.12);
      s.text3d('10 HALAMAN', s.W / 2, 210, { size: 54, color: '#0f172a', draw: p });
      s.text3d('SEHARI', s.W / 2, 276, { size: 58, color: '#facc15', draw: p });
      const books = ['#f97316', '#38bdf8', '#facc15', '#fb7185'];
      books.forEach((col, i) => {
        const k = s.stagger(i, 0.15, 0.12, 'bouncy');
        const y = 560 - i * 56;
        s.card(s.W / 2 - 150, y + (1 - Math.min(1, k)) * 30, 300 * Math.min(1, k), 46, { r: 10, fill: col, stroke: '#1e293b', lw: 3 });
      });
      s.tag('+10 hlm', s.W * 0.78, 355 + s.wave(1.1, 6), { bg: '#0f172a', size: 18 });
    }`,
  },
  tenang: {
    narration: 'Pagi ini, coba jalan kaki sebentar sambil menikmati udara segar.',
    emphasis: 'jalan',
    theme: 'paper',
    code: `(s, ctx) => {
      const p = s.spring(0.05, 'smooth');
      const g = ctx.createRadialGradient(s.W / 2, s.H * 0.44, 15, s.W / 2, s.H * 0.44, 210);
      g.addColorStop(0, 'rgba(234,88,12,0.35)');
      g.addColorStop(0.6, 'rgba(234,88,12,0.08)');
      g.addColorStop(1, 'rgba(234,88,12,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s.W, s.H);
      s.circle(s.W / 2, s.H * 0.44 + s.wave(0.45, 7), 72 * p, { fill: '#ea580c' });
      s.circle(s.W / 2, s.H * 0.44, 130 * p, { fill: 'none', stroke: 'rgba(234,88,12,0.28)', width: 2 });
      s.line(s.W * 0.2, s.H * 0.62, s.W * 0.8, s.H * 0.62, { stroke: 'rgba(42,32,24,0.2)', width: 2 });
    }`,
  },
  pitch: {
    narration: 'Satu ide, satu ruang fokus yang jernih tanpa gangguan.',
    emphasis: 'fokus',
    theme: 'paper',
    code: `(s) => {
      const p = s.spring(0.08, 'smooth');
      s.circle(s.W / 2, s.H * 0.42, 138 * p, { fill: 'rgba(99,102,241,0.12)', stroke: '#1e293b', width: 2.5 });
      s.circle(s.W / 2, s.H * 0.42, 10 * p, { fill: '#4f46e5' });
      s.text('01 · IDE', s.W / 2, s.H * 0.60, { size: 20, color: '#64748b' });
    }`,
  },
  carakerja: {
    narration: 'Kamu itu seperti laptop: terlalu banyak tab terbuka bikin cepat panas.',
    emphasis: 'laptop',
    theme: 'paper',
    code: `(s) => {
      const p = s.spring(0.08, 'bouncy');
      s.sfx('click', 0.25);
      s.group({ x: s.W / 2, y: s.H * 0.44, rotate: -0.1, scale: Math.max(0.01, p) }, () => {
        s.rect(-150, -110, 300, 185, { fill: '#1e293b', stroke: '#0f172a', width: 4, r: 14 });
        s.rect(-136, -96, 272, 156, { fill: '#3b82f6', r: 8 });
        s.poly([[-175, 76], [175, 76], [205, 128], [-205, 128]], { fill: '#cbd5e1', stroke: '#475569', width: 3 });
        s.tag('KLIK!', 55, -20 + s.wave(1.2, 5), { bg: '#f97316', size: 22 });
      });
    }`,
  },
};

export function getStyleDemo(style: StyleCard): StyleDemoSpec {
  const id = style.id.toLowerCase();
  if (BESPOKE[id]) return BESPOKE[id];
  for (const key of Object.keys(BESPOKE)) {
    if (id.includes(key)) return BESPOKE[key];
  }

  // Distinct archetype demos based on look + category + label hash
  const hash = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const darkStyle = /malam|gelap|neon|retro|hud|aurora|pixel|blueprint|kapur|sinema|futur/i.test(style.label + ' ' + style.id);
  const theme: 'paper' | 'dusk' | 'night' = darkStyle ? 'night' : hash % 3 === 1 ? 'dusk' : 'paper';

  if (style.look === '3d') {
    return {
      narration: `Gaya ${style.label} menonjolkan objek tiga dimensi yang hidup dan dinamis.`,
      emphasis: style.label.split(' ')[0],
      theme,
      code: `(s) => {
        const p = s.pop(0.05, 0.5);
        const p2 = s.pop(0.35, 0.5);
        s.sfx('pop', 0.12);
        s.sfx('ding', 0.55);
        s.ground(s.H * 0.66);
        s.text3d(${JSON.stringify(style.label.toUpperCase())}, s.W / 2, s.H * 0.23, { size: 48, color: s.c[0], draw: p });
        s.box(s.W / 2 - 75, s.H * 0.39 + s.wave(0.9, 10), 150, 140, 36, s.c[0]);
        s.isoBox(s.W * 0.22, s.H * 0.52 + s.wave(1.2, 8), 64 * p2, 64 * p2, 24, s.c[1] || s.c[0]);
        s.isoBox(s.W * 0.78, s.H * 0.50 + s.wave(1.0, 9), 58 * p2, 58 * p2, 22, s.c[2] || s.c[0]);
        s.sparkle(s.W * 0.78, s.H * 0.30, 24 * p2, s.c[1] || '#ffd23a');
      }`,
    };
  }

  if (hash % 3 === 0) {
    return {
      narration: `Tampilan ${style.label} merangkum poin penting jadi visual yang langsung paham.`,
      emphasis: 'visual',
      theme,
      code: `(s) => {
        const p = s.pop(0.05, 0.5);
        s.sfx('whoosh', 0.1);
        s.sfx('sparkle', 0.5);
        s.text3d(${JSON.stringify(style.label.toUpperCase())}, s.W / 2, s.H * 0.23, { size: 46, color: s.c[0], draw: p });
        for (let i = 0; i < 3; i++) {
          const pp = s.pop(0.14 + i * 0.16, 0.45);
          const y = s.H * 0.36 + i * 92;
          s.card(s.W * 0.14, y, s.W * 0.72 * pp, 68, { r: 18, fill: s.c[i % s.c.length] });
          s.circle(s.W * 0.21, y + 34, 16 * pp, { fill: '#ffffff' });
        }
        s.sparkle(s.W * 0.82, s.H * 0.28, 22 * p, s.c[1] || '#ffd23a');
      }`,
    };
  }

  return {
    narration: `Cerita dengan gaya ${style.label} mengalir ringan dan nyaman ditonton sampai habis.`,
    emphasis: style.label.split(' ')[0],
    theme,
    code: `(s, ctx) => {
      const p = s.spring(0.05, 'bouncy');
      const p2 = s.spring(0.32, 'snappy');
      s.sfx('pop', 0.12);
      s.sfx('ding', 0.55);
      // Ambient depth glow
      const g = ctx.createRadialGradient(s.W / 2, s.H * 0.44, 20, s.W / 2, s.H * 0.44, 280);
      g.addColorStop(0, (s.c[0] || '#ff6a13') + '38');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s.W, s.H);
      s.ground(s.H * 0.66);
      s.text3d(${JSON.stringify(style.label.toUpperCase())}, s.W / 2, s.H * 0.21, { size: 46, color: s.c[0], draw: p });
      s.card(s.W * 0.14, s.H * 0.31 + s.wave(0.6, 5), s.W * 0.72, 270, { r: 24, fill: s.theme === 'night' ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.82)' });
      s.person(s.W * 0.34, s.H * 0.57, { size: 0.92 * Math.max(0.2, p), pose: 'wave', color: s.c[0] });
      s.box(s.W * 0.52, s.H * 0.42 + s.wave(1.0, 8), 110 * p2, 96 * p2, 24, s.c[1] || s.c[0]);
      s.sparkle(s.W * 0.78, s.H * 0.32, 22 * p2, s.c[1] || '#ffd23a');
    }`,
  };
}

function pickEmphasisWord(narration: string, fallback: string): string {
  const words = narration
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter((w) => w.length >= 4 && !/^(preview|gaya|adegan|dengan|untuk|yang|dari|pada|atau|akan|bisa|jadi)$/i.test(w));
  if (words.length) return words[Math.min(words.length - 1, Math.floor(words.length / 2))];
  return fallback;
}

export function buildStyleDemoScenes(style: StyleCard): SceneItem[] {
  const shared = sharedDemo(style.id);
  if (shared) return shared;
  const generated = GENERATED_STYLE_PREVIEWS[style.id];
  if (generated && generated.length > 0) {
    return generated.map((sc, idx) => ({
      id: `demo-${style.id}-${idx + 1}`,
      narration: sc.narration,
      visual: `Demo gaya ${style.label} — adegan ${idx + 1}`,
      theme: sc.theme,
      duration: sc.duration,
      codeDuration: sc.duration,
      emphasis: sc.emphasis || pickEmphasisWord(sc.narration, style.label.split(' ')[0]),
      camera: 'auto',
      code: sc.code,
    }));
  }
  const classic = SATSET_CLASSIC_PREVIEWS[style.id];
  if (classic && classic.length > 0) {
    return classic.map((sc, idx) => ({
      id: `classic-${style.id}-${idx + 1}`,
      narration: sc.narration,
      visual: `Demo gaya ${style.label} — adegan ${idx + 1}`,
      theme: sc.theme,
      duration: sc.duration,
      codeDuration: sc.duration,
      emphasis: sc.emphasis || pickEmphasisWord(sc.narration, style.label.split(' ')[0]),
      camera: (sc.camera as SceneItem['camera']) || 'auto',
      code: sc.code,
    }));
  }
  const spec = getStyleDemo(style);
  return [
    {
      id: `demo-${style.id}-1`,
      narration: spec.narration,
      visual: `Demo gaya ${style.label}`,
      theme: spec.theme,
      duration: 5.5,
      emphasis: spec.emphasis,
      camera: 'push',
      code: spec.code,
    },
  ];
}
