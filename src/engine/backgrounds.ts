import type { SceneTheme, StyleCard } from '@/types/gerakin';

function rand01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function hexToRgb(c: string): [number, number, number] | null {
  const hex = c.trim().replace(/^#/, '');
  if (!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(hex)) return null;
  const full = hex.length === 3 ? hex.split('').map((ch) => ch + ch).join('') : hex;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function mixHex(a: string, b: string, t: number): string {
  const ra = hexToRgb(a) ?? [128, 128, 128];
  const rb = hexToRgb(b) ?? [128, 128, 128];
  return `#${[0, 1, 2]
    .map((i) => Math.max(0, Math.min(255, Math.round(ra[i] + (rb[i] - ra[i]) * t))).toString(16).padStart(2, '0'))
    .join('')}`;
}

function mulHex(hex: string, f: number): string {
  const rgb = hexToRgb(hex) ?? [128, 128, 128];
  return `#${rgb.map((v) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0')).join('')}`;
}

function relLuma(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.5;
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function drawBackgroundToCtx(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  top: string,
  bottom: string,
  pattern: string,
  dark: boolean,
  seed = 0,
  markOverride?: string,
  bgName = '',
) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (!pattern || pattern === 'none' || pattern === 'solid') {
    const vig = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.5, H * 0.9);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, dark ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.06)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    return;
  }

  const mark = markOverride ?? (dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.10)');
  const s = (n: number) => rand01(n + seed * 0.6131);
  const K = (a: string, b: string, f: number) => mixHex(a, b, f);

  ctx.save();
  ctx.fillStyle = mark;
  ctx.strokeStyle = mark;

  switch (pattern) {
    case 'dots':
    case 'paper': {
      for (let y = 18; y < H; y += 36) {
        for (let x = 18 + ((y / 36) % 2) * 18; x < W; x += 36) {
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'grid':
    case 'bigGrid':
    case 'blueprint': {
      const step = pattern === 'grid' ? 40 : 32;
      const major = pattern !== 'grid';
      for (let x = 0, i = 0; x <= W; x += step, i++) {
        ctx.lineWidth = major && i % 5 === 0 ? 2.2 : 1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0, i = 0; y <= H; y += step, i++) {
        ctx.lineWidth = major && i % 5 === 0 ? 2.2 : 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      break;
    }
    case 'lines': {
      for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
      break;
    }
    case 'stars': {
      for (let i = 0; i < 240; i++) {
        ctx.globalAlpha = 0.2 + s(i + 0.3) * 0.8;
        ctx.beginPath();
        ctx.arc(s(i) * W, s(i + 0.5) * H, 0.6 + s(i + 0.9) * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'halftone': {
      for (let y = 0; y < H; y += 22) {
        for (let x = (y / 22) % 2 ? 11 : 0; x < W; x += 22) {
          const r = 2 + 6 * Math.abs(Math.sin((x + y) / 260)) ** 2;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'grain': {
      for (let i = 0; i < 6500; i++) ctx.fillRect(s(i) * W, s(i + 0.4) * H, 1.6, 1.6);
      break;
    }
    case 'chalk': {
      ctx.lineCap = 'round';
      for (let i = 0; i < 65; i++) {
        ctx.lineWidth = 20 + s(i) * 60;
        ctx.beginPath();
        const x = s(i + 0.2) * W;
        const y = s(i + 0.7) * H;
        ctx.moveTo(x, y);
        ctx.lineTo(x + 80 + s(i + 0.5) * 220, y + (s(i + 0.1) - 0.5) * 40);
        ctx.stroke();
      }
      break;
    }
    case 'wash': {
      for (let i = 0; i < 26; i++) {
        const x = s(i) * W;
        const y = s(i + 0.6) * H;
        const r = 80 + s(i + 0.3) * 220;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, mark);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      break;
    }
    case 'sunburst': {
      const cx = W / 2;
      const cy = H * 0.56;
      const R = Math.hypot(W, H);
      for (let i = 0; i < 28; i += 2) {
        const a0 = (i / 28) * Math.PI * 2;
        const a1 = ((i + 1) / 28) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R);
        ctx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R);
        ctx.closePath();
        ctx.fill();
      }
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.85;
      for (let i = 0; i < 24; i++) {
        const x = s(i + 0.13) * W;
        const y = s(i + 0.71) * H;
        const k = Math.floor(s(i + 0.37) * 4);
        const r = 7 + s(i + 0.53) * 5;
        ctx.beginPath();
        if (k === 0) {
          ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r);
          ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r);
        } else if (k === 1) {
          ctx.moveTo(x - r, y); ctx.lineTo(x + r, y);
          ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
        } else if (k === 2) {
          ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
        } else {
          ctx.moveTo(x - r * 1.4, y);
          ctx.quadraticCurveTo(x - r * 0.7, y - r, x, y);
          ctx.quadraticCurveTo(x + r * 0.7, y + r, x + r * 1.4, y);
        }
        ctx.stroke();
      }
      break;
    }
    case 'horizon': {
      const hy = Math.round(H * 0.5);
      const rg = ctx.createLinearGradient(0, hy - 260, 0, hy);
      rg.addColorStop(0, 'rgba(255,230,120,0.9)');
      rg.addColorStop(1, 'rgba(255,70,140,0.9)');
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, hy, Math.min(W, H) * 0.28, Math.PI, 0);
      ctx.clip();
      ctx.fillStyle = rg;
      ctx.fillRect(W / 2 - 240, hy - 240, 480, 240);
      ctx.fillStyle = bottom;
      for (let i = 0; i < 6; i++) ctx.fillRect(W / 2 - 240, hy - 30 - i * 26, 480, 4 + i * 0.6);
      ctx.restore();
      ctx.lineWidth = 2;
      for (let i = -12; i <= 12; i++) {
        ctx.beginPath();
        ctx.moveTo(W / 2 + i * 18, hy);
        ctx.lineTo(W / 2 + i * 160, H);
        ctx.stroke();
      }
      for (let i = 0; i < 14; i++) {
        const y = hy + (i / 13) ** 2 * (H - hy);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      break;
    }
    case 'slash': {
      ctx.beginPath();
      ctx.moveTo(W * 0.72, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H * 0.32); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, H * 0.82); ctx.lineTo(W * 0.38, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      for (const [x, y, dx, dy] of [[22, 22, 1, 1], [W - 22, 22, -1, 1], [22, H - 22, 1, -1], [W - 22, H - 22, -1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(x, y + dy * 26); ctx.lineTo(x, y); ctx.lineTo(x + dx * 26, y);
        ctx.stroke();
      }
      break;
    }
    case 'neonwave': {
      ctx.save();
      ctx.strokeStyle = mark;
      ctx.shadowColor = mark;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (const [cy, amp, freq, ph] of [[H * 0.22, 70, 1.6, 0.4], [H * 0.62, 90, 1.3, 2.1], [H * 0.84, 60, 1.9, 4]]) {
        ctx.beginPath();
        for (let x = -20; x <= W + 20; x += 12) {
          const y = cy + Math.sin((x / W) * Math.PI * freq + ph) * amp;
          if (x < 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      for (let i = 0; i < 26; i++) ctx.fillRect(s(i) * W, s(i + 0.5) * H, 40 + s(i + 0.2) * 120, 2);
      break;
    }
    case 'stripes': {
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-Math.PI / 4);
      const R = Math.hypot(W, H);
      for (let x = -R; x < R; x += 120) ctx.fillRect(x, -R, 56, R * 2);
      break;
    }
    case 'dotsup': {
      for (let y = 10; y < H; y += 26) {
        const r = 1 + (y / H) ** 2.2 * 9;
        for (let x = (y / 26) % 2 ? 13 : 0; x < W + 13; x += 26) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.38, W * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'hud': {
      const g = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.55);
      g.addColorStop(0, mark);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(239,232,220,0.45)';
      ctx.lineWidth = 2;
      for (const [x, y, dx, dy] of [[22, 22, 1, 1], [W - 22, 22, -1, 1], [22, H - 22, 1, -1], [W - 22, H - 22, -1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(x, y + dy * 30); ctx.lineTo(x, y); ctx.lineTo(x + dx * 30, y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(239,232,220,0.3)';
      for (let i = 0; i < 4; i++) ctx.fillRect(W / 2 - 52 + i * 28, H - 40, 20, 3);
      break;
    }
    case 'navy': {
      const cy = H * 0.42;
      const g = ctx.createRadialGradient(W / 2, cy, 0, W / 2, cy, H * 0.62);
      g.addColorStop(0, mark);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for (let x = 20; x <= W; x += 40) {
        const a = (0.07 * (1 - Math.abs(x - W / 2) / (W * 0.62))).toFixed(3);
        ctx.strokeStyle = `rgba(140,180,255,${a})`;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 20; y <= H; y += 40) {
        const k = 1 - Math.abs(y - cy) / (H * 0.7);
        if (k <= 0) continue;
        ctx.strokeStyle = `rgba(140,180,255,${(0.07 * k).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.78);
      vig.addColorStop(0, 'rgba(2,6,16,0)');
      vig.addColorStop(1, 'rgba(2,6,16,0.75)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
      break;
    }
    case 'softgrid': {
      if (dark) {
        const cy = H * (0.33 + s(0.17) * 0.08);
        const g = ctx.createRadialGradient(W / 2, cy, 0, W / 2, cy, H * 0.42);
        g.addColorStop(0, 'rgba(47,107,255,0.28)');
        g.addColorStop(1, 'rgba(47,107,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = mark;
      for (let y = 14; y < H; y += 28) {
        for (let x = 14; x < W; x += 28) ctx.fillRect(x, y, 2, 2);
      }
      break;
    }
    case 'deepgrid': {
      const hy = H * (0.6 + s(0.11) * 0.1);
      const vx = W * (0.5 + (s(0.13) - 0.5) * 0.4);
      const glows: Array<[string, number]> = [[mark, 0], ['rgba(139,92,246,0.16)', 1], ['rgba(76,125,255,0.12)', 2]];
      for (const [col, idx] of glows) {
        const x = W * (0.1 + s(idx + 0.17) * 0.8);
        const y = H * (0.08 + s(idx + 0.19) * 0.5);
        const r = W * (0.35 + s(idx + 0.23) * 0.35);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.fillStyle = 'rgba(200,220,255,0.5)';
      for (let i = 0; i < 46; i++) {
        ctx.globalAlpha = 0.15 + s(i + 0.3) * 0.5;
        ctx.fillRect(s(i) * W, s(i + 0.5) * hy * 0.9, 2, 2);
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(130,170,255,0.5)';
      ctx.lineWidth = 1;
      const cols = 14 + Math.floor(s(0.29) * 8);
      ctx.globalAlpha = 0.12;
      for (let i = -cols; i <= cols; i++) {
        ctx.beginPath();
        ctx.moveTo(vx + i * 14, hy);
        ctx.lineTo(vx + (W / cols) * i * 2.2, H);
        ctx.stroke();
      }
      for (let i = 1; i <= 12; i++) {
        const y = hy + (i / 12) ** 2.2 * (H - hy);
        ctx.globalAlpha = 0.04 + (i / 12) * 0.12;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      break;
    }
    case 'hills': {
      const sunX = W * (0.15 + s(0.21) * 0.7);
      const sunY = H * (0.1 + s(0.33) * 0.12);
      const sunR = 38 + s(0.45) * 22;
      ctx.fillStyle = '#f2b632';
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(sunX - sunR * 0.26, sunY - sunR * 0.26, sunR * 0.4, 0, Math.PI * 2);
      ctx.fill();
      const bands: Array<[number, number, number, string]> = [
        [0.6, 40, 1.4, '#b9d8a8'], [0.66, 46, 1.9, '#93c47f'],
        [0.72, 34, 2.6, '#6fae63'], [0.8, 26, 3.4, '#4f9a5a'], [0.9, 18, 4.6, '#3d8550'],
      ];
      bands.forEach(([yf, amp, freq, col], idx) => {
        const y0 = H * yf;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 10) {
          ctx.lineTo(x, y0 - Math.sin((x / W) * Math.PI * freq + idx * 1.4) * amp);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
      });
      break;
    }
    case 'peaks': {
      ctx.fillStyle = dark ? 'rgba(255,240,220,0.75)' : 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(W * (0.2 + s(0.11) * 0.6), H * (0.16 + s(0.13) * 0.1), 58, 0, Math.PI * 2);
      ctx.fill();
      const layers: Array<[number, number, number, number]> = [[H * 0.4, 150, 3, 0.94], [H * 0.5, 120, 4, 0.83], [H * 0.62, 80, 5, 0.71]];
      layers.forEach(([y0, amp, n, shade], li) => {
        ctx.fillStyle = mulHex(bottom, dark ? shade * 0.8 : shade);
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.lineTo(0, y0);
        const step = W / n;
        for (let i = 0; i < n; i++) {
          const x = i * step;
          const py = y0 - amp * (0.5 + s(li * 7 + i + 0.31) * 0.5);
          const px = x + step * (0.3 + s(li * 7 + i + 0.37) * 0.4);
          ctx.lineTo(px, py);
          ctx.lineTo(x + step, y0 - amp * 0.15 * s(li * 7 + i + 0.41));
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
      });
      break;
    }
    case 'sunset': {
      const hy = H * 0.66;
      const sx = W * (0.3 + s(0.11) * 0.4);
      const sr = 110 + s(0.13) * 40;
      const glow = ctx.createRadialGradient(sx, hy - 40, 0, sx, hy - 40, sr * 4);
      const sunCol = mixHex(bottom, '#ffffff', 0.6);
      glow.addColorStop(0, `${sunCol}99`);
      glow.addColorStop(1, `${sunCol}00`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = sunCol;
      ctx.beginPath();
      ctx.arc(sx, hy - 30, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0b0a0f';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, hy + 10);
      for (let x = 0; x <= W; x += 20) ctx.lineTo(x, hy + Math.sin(x / 140 + s(0.23) * 6) * 12 + Math.sin(x / 47) * 3);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'dither': {
      const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      const cell = 6 + Math.floor(s(0.11) * 3) * 2;
      const topH = H * (0.16 + s(0.13) * 0.08);
      const botH = H * (0.08 + s(0.17) * 0.04);
      for (let y = 0; y < H; y += cell) {
        const d = y < topH ? 1 - y / topH : y > H - botH ? (y - (H - botH)) / botH : 0;
        if (d <= 0) continue;
        for (let x = 0, xi = 0; x < W; x += cell, xi++) {
          if (bayer[(xi % 4) + ((Math.floor(y / cell) % 4) * 4)] / 16 < d * 0.85) {
            ctx.fillRect(x, y, cell - 1, cell - 1);
          }
        }
      }
      break;
    }
    case 'washi': {
      ctx.lineCap = 'round';
      for (let i = 0; i < 240; i++) {
        const x = s(i) * W;
        const y = s(i + 0.3) * H;
        const ang = s(i + 0.6) * Math.PI;
        const len = 20 + s(i + 0.9) * 60;
        ctx.lineWidth = 0.8 + s(i + 0.45) * 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.5 + 6, y + Math.sin(ang) * len * 0.5 - 6, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        ctx.stroke();
      }
      break;
    }
    case 'plate': {
      for (let i = 0; i < 14; i++) {
        const x = s(i + 0.1) * W;
        const y = s(i + 0.2) * H;
        const r = 30 + s(i + 0.3) * 90;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, dark ? 'rgba(255,255,255,0.03)' : 'rgba(120,90,40,0.07)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      const padX = Math.round(W * 0.08);
      const padY = Math.round(H * 0.08);
      ctx.strokeStyle = mark;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(padX, padY, W - padX * 2, H - padY * 2);
      ctx.lineWidth = 1;
      ctx.strokeRect(padX + 10, padY + 10, W - (padX + 10) * 2, H - (padY + 10) * 2);
      break;
    }
    case 'film': {
      for (let i = 0; i < 6500; i++) {
        ctx.fillStyle = s(i + 0.2) < 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(s(i) * W, s(i + 0.5) * H, 1.6, 1.6);
      }
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 2; i++) {
        const x = W * (0.15 + s(i + 0.31) * 0.7);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + (s(i + 0.37) - 0.5) * 20, H);
        ctx.stroke();
      }
      const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
      const inset = W / 2 - W / 2 / 1.15;
      const stripW = Math.max(30, Math.round(44 / 1.15));
      ctx.fillStyle = '#0b0b0b';
      ctx.fillRect(0, 0, inset + stripW, H);
      ctx.fillRect(W - inset - stripW, 0, inset + stripW, H);
      ctx.fillStyle = dark ? '#3a3a3a' : '#d9d6cf';
      const hxL = inset + 10 / 1.15;
      const hxR = W - inset - 30 / 1.15;
      const hw = 20 / 1.15;
      const hh = 26 / 1.15;
      for (let y = 10; y < H; y += 50) {
        ctx.fillRect(hxL, y, hw, hh);
        ctx.fillRect(hxR, y, hw, hh);
      }
      break;
    }
    case 'craft': {
      ctx.fillStyle = dark ? 'rgba(255,255,255,0.035)' : 'rgba(90,60,20,0.07)';
      for (let i = 0; i < 2000; i++) ctx.fillRect(s(i) * W, s(i + 0.3) * H, 1 + s(i + 0.6) * 2.5, 1.2);
      ctx.save();
      ctx.translate(W / 2, H * 0.37);
      ctx.rotate((s(0.83) - 0.5) * 0.03);
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = dark ? '#2a3550' : '#fbf6ea';
      ctx.fillRect(-W * 0.44, -H * 0.31, W * 0.88, H * 0.6);
      ctx.restore();
      break;
    }
    case 'house': {
      // Cutaway 2-story dollhouse (Ruang Cerita): sky, grass ground, red roof, 4 pastel rooms + 4 windows
      const grassY = Math.round(H * 0.655);
      const houseX = Math.round(W * 0.032);
      const houseW = W - houseX * 2;
      const roomW = houseW / 2;
      const roofTopY = Math.round(H * 0.075);
      const roofBaseY = Math.round(H * 0.22);
      const houseBotY = grassY;
      const roomH = (houseBotY - roofBaseY) / 2;
      const midY = roofBaseY + roomH;
      const strokeCol = dark ? 'rgba(235,225,205,0.65)' : '#3b2f2a';

      // Grass ground
      ctx.fillStyle = dark ? '#1f3028' : '#a8cc8c';
      ctx.fillRect(0, grassY, W, H - grassY);
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, grassY);
      ctx.lineTo(W, grassY);
      ctx.stroke();

      // 4 pastel rooms
      const roomColors = dark
        ? ['#433245', '#2d4039', '#2b3e48', '#443a2e']
        : ['#f6c7d0', '#cde4bd', '#b4d8d8', '#f2dcb4'];
      const rooms: Array<[number, number, string]> = [
        [houseX, roofBaseY, roomColors[0]],
        [houseX + roomW, roofBaseY, roomColors[1]],
        [houseX, midY, roomColors[2]],
        [houseX + roomW, midY, roomColors[3]],
      ];
      for (const [rx, ry, col] of rooms) {
        ctx.fillStyle = col;
        ctx.fillRect(rx, ry, roomW, roomH);
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 3;
        ctx.strokeRect(rx, ry, roomW, roomH);
      }

      // 4 small 2x2 windows
      const winW = Math.round(W * 0.115);
      const winH = Math.round(H * 0.056);
      const winPositions: Array<[number, number]> = [
        [houseX + Math.round(roomW * 0.1), roofBaseY + Math.round(roomH * 0.12)],
        [houseX + houseW - Math.round(roomW * 0.1) - winW, roofBaseY + Math.round(roomH * 0.12)],
        [houseX + Math.round(roomW * 0.62), midY + Math.round(roomH * 0.14)],
        [houseX + houseW - Math.round(roomW * 0.1) - winW, midY + Math.round(roomH * 0.14)],
      ];
      for (const [wx, wy] of winPositions) {
        ctx.fillStyle = dark ? '#3b4f74' : '#e6f1f8';
        ctx.fillRect(wx, wy, winW, winH);
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 2.2;
        ctx.strokeRect(wx, wy, winW, winH);
        ctx.beginPath();
        ctx.moveTo(wx + winW / 2, wy);
        ctx.lineTo(wx + winW / 2, wy + winH);
        ctx.moveTo(wx, wy + winH / 2);
        ctx.lineTo(wx + winW, wy + winH / 2);
        ctx.stroke();
      }

      // Red triangular roof
      ctx.fillStyle = dark ? '#7e3a2f' : '#d9553e';
      ctx.beginPath();
      ctx.moveTo(houseX - 18, roofBaseY);
      ctx.lineTo(W / 2, roofTopY);
      ctx.lineTo(houseX + houseW + 18, roofBaseY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      break;
    }
    case 'ridge': {
      // Jejak Cahaya: deep night sky with stars and faint dotted mountain ridge (no opaque floor band)
      const hy = H * 0.6;
      if (dark) {
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        for (let i = 0; i < 60; i++) {
          ctx.globalAlpha = 0.16 + s(i + 0.3) * 0.55;
          ctx.beginPath();
          ctx.arc(s(i) * W, s(i + 0.5) * hy * 0.9, 0.7 + s(i + 0.9) * 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = mark || 'rgba(200,220,255,0.10)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 9]);
      ctx.beginPath();
      for (let x = -10, i = 0; x <= W + 30; x += 48, i++) {
        const y = hy - 40 - s(i + 0.23) * 70 - (i % 2) * 28;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'mist':
    case 'shore':
    case 'room': {
      // Rich horizon/ground depth layer for atmospheric & architectural scene templates
      const hy = H * (pattern === 'shore' ? 0.58 : 0.6);
      if (dark) {
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        for (let i = 0; i < 55; i++) {
          ctx.globalAlpha = 0.2 + s(i + 0.3) * 0.6;
          ctx.beginPath();
          ctx.arc(s(i) * W, s(i + 0.5) * hy * 0.85, 0.8 + s(i + 0.9) * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      const gFloor = ctx.createLinearGradient(0, hy, 0, H);
      gFloor.addColorStop(0, mulHex(bottom, dark ? 0.72 : 0.88));
      gFloor.addColorStop(1, mulHex(bottom, dark ? 0.45 : 0.75));
      ctx.fillStyle = gFloor;
      ctx.fillRect(0, hy, W, H - hy);
      break;
    }
    case 'hitunghari': {
      const hy = Math.round(H * 0.656);
      const gTop = ctx.createLinearGradient(0, 0, 0, hy);
      gTop.addColorStop(0, top);
      gTop.addColorStop(1, K(top, '#ffffff', 0.06));
      ctx.fillStyle = gTop;
      ctx.fillRect(0, 0, W, hy);
      const gBot = ctx.createLinearGradient(0, hy, 0, H);
      gBot.addColorStop(0, K(bottom, '#000000', 0.12));
      gBot.addColorStop(1, K(bottom, '#000000', 0.55));
      ctx.fillStyle = gBot;
      ctx.fillRect(0, hy, W, H - hy);
      const glow = ctx.createRadialGradient(W * 0.36, hy, 0, W * 0.36, hy, W * 0.7);
      glow.addColorStop(0, mark);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, hy - H * 0.3, W, H * 0.3 + 90);
      const lineG = ctx.createLinearGradient(0, 0, W, 0);
      lineG.addColorStop(0, 'rgba(255,255,255,0)');
      lineG.addColorStop(0.36, 'rgba(255,255,255,0.13)');
      lineG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lineG;
      ctx.fillRect(0, hy - 1, W, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.025)';
      for (let i = 1; i <= 5; i++) ctx.fillRect(0, hy + i * i * 7 + 8, W, 1.5);
      for (let i = 0; i < 22; i++) {
        ctx.fillStyle = `rgba(214,226,255,${(0.1 + s(i + 0.61) * 0.22).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s(i + 0.41) * W, 130 + s(i + 0.47) * Math.max(40, hy - 330), 0.8 + s(i + 0.67) * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 2000; i++) {
        ctx.fillStyle = s(i + 0.71) > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(s(i + 0.73) * W, s(i + 0.79) * H, 2, 2);
      }
      break;
    }
    case 'kapurmalam': {
      const g = ctx.createRadialGradient(W * 0.48, H * 0.2, 0, W * 0.48, H * 0.2, H * 0.45);
      g.addColorStop(0, mark);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass ? 'rgba(0,0,0,0.13)' : 'rgba(255,255,255,0.05)';
        ctx.beginPath();
        for (let i = 0; i < 800; i++) {
          const x = s(i + 0.71 + pass * 3) * W;
          const y = s(i + 0.73 + pass * 3) * H;
          ctx.moveTo(x, y);
          ctx.lineTo(x + 2 + s(i + 0.77) * 7, y + 4 + s(i + 0.79) * 9);
        }
        ctx.stroke();
      }
      const clear = (x: number, y: number) => Math.hypot(x - W * 0.48, y - H * 0.2) > 95 && Math.hypot(x - W * 0.24, y - H * 0.17) > 75;
      ctx.fillStyle = 'rgba(240,244,255,0.55)';
      ctx.beginPath();
      for (let i = 0; i < 90; i++) {
        const x = s(i + 0.41) * W;
        const y = s(i + 0.47) * H * 0.8;
        if (clear(x, y)) {
          ctx.moveTo(x + 1 + s(i + 0.53), y);
          ctx.arc(x, y, 0.8 + s(i + 0.53) * 0.9, 0, Math.PI * 2);
        }
      }
      ctx.fill();
      for (let i = 0; i < 36; i++) {
        const x = s(i + 0.11) * W;
        const y = s(i + 0.13) * H * 0.78;
        const r = 4 + s(i + 0.17) * 7;
        if (!clear(x, y)) continue;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(242,193,78,0.5)' : 'rgba(238,244,255,0.55)';
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.quadraticCurveTo(x, y, x, y + r);
        ctx.quadraticCurveTo(x, y, x - r, y);
        ctx.quadraticCurveTo(x, y, x, y - r);
        ctx.fill();
      }
      break;
    }
    case 'kios': {
      const hy = H * 0.5625;
      const gTop = ctx.createLinearGradient(0, 0, 0, hy);
      gTop.addColorStop(0, top);
      gTop.addColorStop(1, K(top, '#ffffff', 0.07));
      ctx.fillStyle = gTop;
      ctx.fillRect(0, 0, W, hy);
      for (let n = 0, x = -20; x < W; n++) {
        const bw = 50 + s(n + 0.31) * 70;
        const bh = 60 + s(n + 0.37) * 150;
        ctx.fillStyle = K(top, '#000000', 0.28 + s(n + 0.43) * 0.12);
        ctx.fillRect(x, hy - bh, bw, bh);
        for (let k = 0; k < 4; k++) {
          if (s(n * 7 + k + 0.51) >= 0.72) {
            ctx.fillStyle = 'rgba(255,196,110,0.32)';
            ctx.fillRect(x + 8 + s(n * 5 + k + 0.57) * (bw - 24), hy - bh + 14 + s(n * 3 + k + 0.61) * (bh - 40), 7, 9);
          }
        }
        x += bw + 4;
      }
      const gBot = ctx.createLinearGradient(0, hy, 0, H);
      gBot.addColorStop(0, K(bottom, '#000000', 0.1));
      gBot.addColorStop(1, K(bottom, '#000000', 0.55));
      ctx.fillStyle = gBot;
      ctx.fillRect(0, hy, W, H - hy);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fillRect(0, hy, W, 3);
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = -8; i <= 8; i++) {
        ctx.moveTo(W / 2 + i * 70, hy + 16);
        ctx.lineTo(W / 2 + i * 210, H);
      }
      ctx.stroke();
      const glow = ctx.createRadialGradient(W * 0.35, hy, 0, W * 0.35, hy, W * 0.7);
      glow.addColorStop(0, mark);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, hy - H * 0.3, W, H * 0.3 + 120);
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = `rgba(214,226,255,${(0.1 + s(i + 0.63) * 0.2).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s(i + 0.41) * W, 120 + s(i + 0.47) * 160, 0.8 + s(i + 0.67) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'kotamalam': {
      const iso = (i: number, j: number): [number, number] => [W * 0.5 + (i - j) * (60 * (W / 720)), -60 + (i + j) * (30 * (W / 720))];
      const rrnd = (a: number, b: number) => {
        const v = Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453;
        return v - Math.floor(v);
      };
      const cTop = K('#2A3358', top, 0.22);
      const cL = K('#222A4A', top, 0.22);
      const cR = K('#1A2140', top, 0.22);
      const cGround = K(bottom, '#2A3358', 0.22);
      const cRoad = K(bottom, '#000000', 0.35);
      const polyFill = (pts: Array<[number, number]>, col: string | CanvasGradient) => {
        ctx.beginPath();
        pts.forEach((p, idx) => (idx ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
      };
      const isRoad = (i: number, j: number) => i % 4 === 0 || j % 4 === 0;
      const cells: Array<[number, number, number, number]> = [];
      for (let i = 0; i < 30; i++) {
        for (let j = 0; j < 30; j++) {
          const [px, py] = iso(i + 0.5, j + 0.5);
          if (px >= -150 && px <= W + 150 && py >= -120 && py <= H * 0.9) cells.push([i, j, px, py]);
        }
      }
      for (const [i, j] of cells) polyFill([iso(i, j), iso(i + 1, j), iso(i + 1, j + 1), iso(i, j + 1)], isRoad(i, j) ? cRoad : cGround);
      cells.sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[0] - b[0]);
      for (const [i, j, , cy] of cells) {
        if (isRoad(i, j)) continue;
        const hero = i >= 9 && i < 12 && j >= 9 && j < 12;
        const fade = Math.max(0, Math.min(1, 1 - (cy - 40) / 600)) ** 1.25;
        const bh = hero ? 3 : 7 + rrnd(j + 2, i) * 12 + fade * (40 + rrnd(i, j) * 250) * (0.55 + 0.45 * rrnd(j, i + 3));
        const bPt = (u: number, v: number, z: number): [number, number] => { const p = iso(u, v); return [p[0], p[1] - z]; };
        const x0 = i + 0.1, x1 = i + 0.9, y0 = j + 0.1, y1 = j + 0.9;
        polyFill([bPt(x0, y1, 0), bPt(x1, y1, 0), bPt(x1, y1, bh), bPt(x0, y1, bh)], cL);
        polyFill([bPt(x1, y0, 0), bPt(x1, y1, 0), bPt(x1, y1, bh), bPt(x1, y0, bh)], cR);
        polyFill([bPt(x0, y0, bh), bPt(x1, y0, bh), bPt(x1, y1, bh), bPt(x0, y1, bh)], cTop);
        if (bh > 30) {
          const floors = Math.floor((bh - 14) / 17);
          for (let side = 0; side < 2; side++) {
            for (let col = 0; col < 3; col++) {
              for (let fl = 0; fl < floors; fl++) {
                const a = s(i * 131 + j * 17 + col * 7 + fl * 3 + side * 0.37 + 0.2);
                const off = 0.1 + col * 0.27;
                const wz = 8 + fl * 17;
                ctx.fillStyle = a > (side ? 0.52 : 0.4) ? `rgba(242,196,107,${(0.5 + a * 0.5 * (side ? 0.7 : 1)).toFixed(2)})` : 'rgba(120,140,220,0.07)';
                ctx.beginPath();
                if (side === 0) {
                  const p0 = bPt(x0 + off * 0.8, y1, wz);
                  const p1 = bPt(x0 + (off + 0.13) * 0.8, y1, wz);
                  ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p1[0], p1[1] - 9); ctx.lineTo(p0[0], p0[1] - 9);
                } else {
                  const p0 = bPt(x1, y0 + off * 0.8, wz);
                  const p1 = bPt(x1, y0 + (off + 0.13) * 0.8, wz);
                  ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p1[0], p1[1] - 9); ctx.lineTo(p0[0], p0[1] - 9);
                }
                ctx.closePath();
                ctx.fill();
              }
            }
          }
        }
      }
      break;
    }
    case 'lentera': {
      const hy = H * 0.74;
      const gx = W * (0.38 + s(0.31) * 0.24);
      const gy = H * 0.36;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, H * 0.6);
      g.addColorStop(0, mark);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const gf = ctx.createLinearGradient(0, hy, 0, H);
      gf.addColorStop(0, K(bottom, '#000000', 0.25));
      gf.addColorStop(1, K(bottom, '#000000', 0.55));
      ctx.fillStyle = gf;
      ctx.fillRect(0, hy, W, H - hy);
      const gl = ctx.createLinearGradient(0, 0, W, 0);
      gl.addColorStop(0, 'rgba(255,200,140,0)');
      gl.addColorStop(gx / W, 'rgba(255,200,140,0.35)');
      gl.addColorStop(1, 'rgba(255,200,140,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(0, hy - 2, W, 3);
      for (let i = 0; i < 46; i++) {
        ctx.fillStyle = `rgba(255,228,190,${(0.12 + s(i + 0.59) * 0.3).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s(i + 0.41) * W, s(i + 0.47) * hy, 0.8 + s(i + 0.53) * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'maket': {
      const cx = W / 2;
      const cy = H * 0.5;
      const g = ctx.createRadialGradient(cx, cy - 60, 0, cx, cy - 60, H * 0.55);
      g.addColorStop(0, mark);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const dotCol = K(bottom, '#000000', 0.38);
      for (let i = 0; i < 80; i++) {
        const px = s(i + 0.41) * W;
        const py = s(i + 0.47) * H;
        const h = 8 + s(i + 0.53) * 7;
        const dx = (px - cx) / 330;
        const dy = (py - H * 0.55) / 200;
        if (dx * dx + dy * dy < 1.1 && s(i + 0.57) > 0.15) continue;
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.beginPath();
        ctx.ellipse(px + h * 0.9, py + 2, h * 0.9, 2.6, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = dotCol;
        ctx.beginPath();
        ctx.roundRect(px - 2.6, py - h, 5.2, h, 2.6);
        ctx.fill();
      }
      ctx.fillStyle = K(top, '#ffffff', 0.2);
      ctx.beginPath();
      ctx.ellipse(cx, H * 0.55, W * 0.46, H * 0.155, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 6;
      ctx.stroke();
      break;
    }
    case 'meteran': {
      const gx = W / 2 + (s(0.31) - 0.5) * 50;
      const gy = H * 0.42;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, H * 0.5);
      g.addColorStop(0, mark);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const g2 = ctx.createRadialGradient(W / 2, H * 0.56, 0, W / 2, H * 0.56, H * 0.3);
      g2.addColorStop(0, 'rgba(255,150,50,0.10)');
      g2.addColorStop(1, 'rgba(255,150,50,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = `rgba(255,214,150,${(0.1 + s(i + 0.59) * 0.4).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s(i + 0.41) * W, s(i + 0.47) * H, 0.6 + s(i + 0.53) ** 3 * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'nurmalam': {
      const gx = W / 2 + (s(0.31) - 0.5) * 60;
      const gy = H * 0.4;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, H * 0.58);
      g.addColorStop(0, mark);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = `rgba(${s(i + 0.61) > 0.8 ? '255,226,160' : '220,226,255'},${(0.12 + s(i + 0.59) * 0.5).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s(i + 0.41) * W, s(i + 0.47) * H, 0.5 + s(i + 0.53) ** 3 * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,236,190,0.35)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 7; i++) {
        const px = s(i + 0.83) * W;
        const py = s(i + 0.89) * H * 0.8 + 40;
        const r = 5 + s(i + 0.97) * 7;
        ctx.beginPath(); ctx.moveTo(px - r, py); ctx.lineTo(px + r, py); ctx.moveTo(px, py - r); ctx.lineTo(px, py + r); ctx.stroke();
      }
      break;
    }
    case 'pelita': {
      const hy = H * 0.595;
      const gSky = ctx.createLinearGradient(0, 0, 0, hy);
      gSky.addColorStop(0, top);
      gSky.addColorStop(1, K(bottom, top, 0.15));
      ctx.fillStyle = gSky;
      ctx.fillRect(0, 0, W, hy + 2);
      const glow = ctx.createRadialGradient(W * (0.66 + s(0.31) * 0.12), hy - 70, 0, W * (0.66 + s(0.31) * 0.12), hy - 70, H * 0.36);
      glow.addColorStop(0, mark);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, hy);
      for (let i = 0; i < 75; i++) {
        ctx.fillStyle = `rgba(${s(i + 0.61) > 0.85 ? '255,226,170' : '200,210,255'},${(0.1 + s(i + 0.59) * 0.45).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s(i + 0.41) * W, s(i + 0.47) ** 1.4 * hy * 0.92, 0.5 + s(i + 0.53) ** 3 * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      const hill = (baseY: number, amp: number, ph: number, col: string) => {
        ctx.beginPath();
        ctx.moveTo(0, hy + 2);
        ctx.lineTo(0, baseY);
        for (let x = 0; x <= W + 60; x += 60) ctx.lineTo(x, baseY - Math.abs(Math.sin(x * 0.011 + ph * 3)) * amp - s(x * 0.07 + ph) * amp * 0.35);
        ctx.lineTo(W, hy + 2);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
      };
      hill(hy - 40, 90, 1.7, K(bottom, top, 0.4));
      hill(hy - 6, 46, 4.1, K(bottom, '#000000', 0.35));
      const gLand = ctx.createLinearGradient(0, hy, 0, H);
      gLand.addColorStop(0, K(bottom, '#000000', 0.62));
      gLand.addColorStop(1, K(bottom, '#000000', 0.82));
      ctx.fillStyle = gLand;
      ctx.fillRect(0, hy, W, H - hy);
      break;
    }
    case 'petang': {
      if (bgName === 'ungu fajar') {
        const g = ctx.createRadialGradient(W / 2, H * 0.59, 0, W / 2, H * 0.59, H * 0.5);
        g.addColorStop(0, mark); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const ph = s(0.31) * 6;
        const hill = (baseY: number, amp: number, freq: number, col: string) => {
          ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
          for (let x = 0; x <= W; x += 24) ctx.lineTo(x, baseY - amp * (0.5 + 0.5 * Math.sin(x * freq + ph)));
          ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
        };
        hill(H * 0.6, 60, 0.011, K(top, bottom, 0.62));
        hill(H * 0.63, 46, 0.016, K(bottom, '#000000', 0.35));
      } else {
        const hy = H * 0.64;
        const gx = W * (0.5 + (s(0.31) - 0.5) * 0.3);
        const g = ctx.createRadialGradient(gx, H * 0.44, 0, gx, H * 0.44, H * 0.55);
        g.addColorStop(0, mark); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, hy);
        const gf = ctx.createLinearGradient(0, hy, 0, H);
        const tint = bgName.includes('malam') ? '#4a4a90' : '#b8653f';
        gf.addColorStop(0, K(bottom, tint, 0.55));
        gf.addColorStop(1, K(bottom, tint, 0.12));
        ctx.fillStyle = gf; ctx.fillRect(0, hy, W, H - hy);
        ctx.strokeStyle = 'rgba(12,4,10,0.42)';
        ctx.lineWidth = 1.6;
        for (let i = -8; i <= 8; i++) {
          ctx.beginPath(); ctx.moveTo(W / 2 + i * 62, hy); ctx.lineTo(W / 2 + i * 116, H); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,210,160,0.35)';
        ctx.fillRect(0, hy - 2, W, 3);
      }
      break;
    }
    case 'andai': {
      const cx = W / 2;
      for (let r = 0; r < 7; r++) {
        ctx.strokeStyle = mark;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.55 - r * 0.07;
        ctx.beginPath();
        ctx.arc(cx, H * 0.3125, 70 + r * 24, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const hy = H * 0.547;
      const g = ctx.createLinearGradient(0, hy, 0, hy + 140);
      g.addColorStop(0, 'rgba(244,243,238,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, hy, W, 140);
      const gl = ctx.createLinearGradient(0, 0, W, 0);
      gl.addColorStop(0, 'rgba(244,243,238,0)'); gl.addColorStop(0.5, 'rgba(244,243,238,0.34)'); gl.addColorStop(1, 'rgba(244,243,238,0)');
      ctx.fillStyle = gl; ctx.fillRect(0, hy - 1, W, 2);
      break;
    }
    case 'coretan': {
      const g = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, H * 0.55);
      g.addColorStop(0, mark); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(190,205,255,0.13)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = -10; x <= W + 10; x += 20) {
        const y = H * 0.5 + Math.sin(x / 120 + s(0.17) * 6) * 26 + Math.sin(x / 47) * 5;
        if (x < 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      for (let i = 0; i < 64; i++) {
        ctx.fillStyle = `rgba(210,222,255,${(0.2 + s(i + 0.59) * 0.45).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(s(i + 0.41) * W, 70 + s(i + 0.47) * H * 0.5, 1 + s(i + 0.53) * 1.9, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'diari': {
      const blob = (x: number, y: number, r: number, col: string) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      };
      blob(W * 0.94, H * 0.12, 360, mark);
      blob(-20, H * 0.52, 340, dark ? 'rgba(110,190,160,0.30)' : 'rgba(170,222,196,0.75)');
      blob(W * 0.85, H * 0.86, 280, dark ? 'rgba(240,170,120,0.18)' : 'rgba(250,205,170,0.45)');
      ctx.strokeStyle = dark ? 'rgba(255,240,225,0.05)' : 'rgba(138,90,72,0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 24; x < W; x += 48) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let y = 24; y < H; y += 48) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
      ctx.fillStyle = dark ? 'rgba(255,240,225,0.22)' : 'rgba(138,90,72,0.28)';
      ctx.fillRect(0, H * 0.625, W, 2);
      break;
    }
    case 'garisemas': {
      const cx = W / 2;
      const g = ctx.createRadialGradient(cx, H * 0.4, 0, cx, H * 0.4, H * 0.46);
      g.addColorStop(0, mark); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const hy = H * 0.625;
      const gf = ctx.createLinearGradient(0, hy, 0, H);
      gf.addColorStop(0, 'rgba(243,241,234,0.035)'); gf.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = gf; ctx.fillRect(0, hy, W, H - hy);
      const gl = ctx.createLinearGradient(0, 0, W, 0);
      gl.addColorStop(0, 'rgba(243,241,234,0)'); gl.addColorStop(0.5, 'rgba(243,241,234,0.3)'); gl.addColorStop(1, 'rgba(243,241,234,0)');
      ctx.fillStyle = gl; ctx.fillRect(0, hy - 1, W, 2);
      break;
    }
    case 'relief': {
      const hy = H * 0.7;
      const g = ctx.createRadialGradient(W * (0.3 + s(0.31) * 0.15), H * 0.22, 0, W * 0.35, H * 0.22, H * 0.7);
      g.addColorStop(0, mark); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const gf = ctx.createLinearGradient(0, hy - 40, 0, H);
      gf.addColorStop(0, 'rgba(0,0,0,0)');
      gf.addColorStop(0.25, dark ? 'rgba(0,0,0,0.16)' : 'rgba(30,70,90,0.10)');
      gf.addColorStop(1, dark ? 'rgba(0,0,0,0.3)' : 'rgba(30,70,90,0.12)');
      ctx.fillStyle = gf; ctx.fillRect(0, hy - 40, W, H - hy + 40);
      break;
    }
    case 'robekan': {
      const hy = H * 0.76;
      const g = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, H * 0.7);
      g.addColorStop(0, dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,253,243,0.6)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.beginPath();
      ctx.moveTo(-10, hy);
      for (let x = 0; x <= W + 20; x += 18) ctx.lineTo(x, hy + Math.sin(x * 0.013 + s(0.7) * 6) * 16 + (s(x * 0.07 + 0.3) - 0.5) * 12);
      ctx.lineTo(W + 10, H + 10); ctx.lineTo(-10, H + 10); ctx.closePath();
      ctx.lineJoin = 'round'; ctx.lineWidth = 7;
      ctx.strokeStyle = dark ? 'rgba(235,228,210,0.55)' : '#fffaf0';
      ctx.stroke();
      ctx.fillStyle = K(bottom, dark ? '#000000' : '#7a5a34', dark ? 0.3 : 0.09);
      ctx.fill();
      break;
    }
    case 'simulasi': {
      const g = ctx.createRadialGradient(W * 0.5, H * 0.37, 0, W * 0.5, H * 0.37, H * 0.55);
      g.addColorStop(0, mark); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(150,170,255,0.075)';
      ctx.beginPath();
      for (let k = -14; k < 16; k++) {
        const x = k * 92 + 20;
        ctx.moveTo(x, -10); ctx.lineTo(x + (H + 20) * 2, H + 10);
        ctx.moveTo(x + W * 2, -10); ctx.lineTo(x + W * 2 - (H + 20) * 2, H + 10);
      }
      ctx.stroke();
      for (let i = 0; i < 50; i++) {
        ctx.fillStyle = `${s(i + 0.61) > 0.35 ? 'rgba(255,206,130,' : 'rgba(150,170,255,'}${(0.06 + s(i + 0.59) * 0.16).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(s(i + 0.41) * W, s(i + 0.47) * H * 0.62, 1.5 + s(i + 0.53) * 3.2, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'sinar': {
      const g = ctx.createRadialGradient(W * (0.4 + s(0.31) * 0.2), H * 0.4, 0, W * 0.5, H * 0.4, H * 0.55);
      g.addColorStop(0, mark); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < (dark ? 34 : 16); i++) {
        ctx.fillStyle = dark ? `rgba(230,225,215,${(0.1 + s(i + 0.59) * 0.25).toFixed(2)})` : `rgba(210,160,110,${(0.12 + s(i + 0.59) * 0.2).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(s(i + 0.41) * W, s(i + 0.47) * H, 0.9 + s(i + 0.53) * 1.5, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'situs': {
      const hy = H * 0.27;
      const gSky = ctx.createLinearGradient(0, 0, 0, hy);
      gSky.addColorStop(0, top); gSky.addColorStop(1, mark);
      ctx.fillStyle = gSky; ctx.fillRect(0, 0, W, hy + 2);
      const mid = K(bottom, dark ? '#4a6a8a' : '#b4cc52', 0.5);
      ctx.fillStyle = K(mid, mark, 0.45);
      ctx.beginPath(); ctx.moveTo(0, hy + 4);
      for (let x = 0; x <= W; x += 30) ctx.lineTo(x, hy - 10 - Math.sin(x / 70 + s(0.31) * 6) * 8 - s(x + 0.37) * 6);
      ctx.lineTo(W, hy + 4); ctx.closePath(); ctx.fill();
      const gLand = ctx.createLinearGradient(0, hy, 0, H);
      gLand.addColorStop(0, mid); gLand.addColorStop(0.55, bottom); gLand.addColorStop(1, K(bottom, '#000000', 0.55));
      ctx.fillStyle = gLand; ctx.fillRect(0, hy + 10, W, H - hy - 10);
      break;
    }
    case 'sobekan': {
      const tearLight = dark ? K(top, '#ffffff', 0.2) : '#cdc4b0';
      const creamTear = dark ? '#e9dfc6' : K(top, '#ffffff', 0.55);
      const jitterPts = (pts: Array<[number, number]>, amp: number, sd: number) => {
        const out: Array<[number, number]> = [];
        for (let i = 0; i < pts.length - 1; i++) {
          const [ax, ay] = pts[i]; const [bx, by] = pts[i + 1];
          const d = Math.hypot(bx - ax, by - ay) || 1;
          const n = Math.max(2, Math.round(d / 12));
          const nx = -(by - ay) / d; const ny = (bx - ax) / d;
          for (let j = 0; j < n; j++) {
            const u = j / n;
            const off = (s(sd + i * 7.13 + j * 0.37) - 0.5) * amp * 2 + Math.sin((u + i) * 5 + sd) * amp * 0.8;
            out.push([ax + (bx - ax) * u + nx * off, ay + (by - ay) * u + ny * off]);
          }
        }
        out.push(pts[pts.length - 1]);
        return out;
      };
      const strip = (edge: Array<[number, number]>, back: Array<[number, number]>, fill: string) => {
        ctx.save();
        ctx.fillStyle = 'rgba(30,24,16,0.16)';
        ctx.beginPath(); ctx.moveTo(edge[0][0] + 3, edge[0][1] + 5);
        for (const p of edge) ctx.lineTo(p[0] + 3, p[1] + 5);
        for (const p of back) ctx.lineTo(p[0] + 3, p[1] + 5);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = fill;
        ctx.beginPath(); ctx.moveTo(edge[0][0], edge[0][1]);
        for (const p of edge) ctx.lineTo(p[0], p[1]);
        for (const p of back) ctx.lineTo(p[0], p[1]);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,250,235,0.7)'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(edge[0][0], edge[0][1]);
        for (const p of edge) ctx.lineTo(p[0], p[1]);
        ctx.stroke(); ctx.restore();
      };
      for (let i = 0; i < 650; i++) {
        const px = s(i + 0.41) * W; const py = s(i + 0.47) * H;
        const a = s(i + 0.53) * 6.28; const l = 4 + s(i + 0.59) * 9;
        ctx.strokeStyle = dark ? 'rgba(255,245,220,0.05)' : s(i + 0.61) > 0.5 ? 'rgba(120,96,60,0.07)' : 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); ctx.stroke();
      }
      strip(jitterPts([[W * 0.6, -10], [W * 0.78, 80], [W + 10, 190]], 9, 1.3), [[W + 10, -10]], tearLight);
      strip(jitterPts([[W * 0.7, -10], [W * 0.84, 56], [W + 10, 128]], 7, 2.7), [[W + 10, -10]], mark);
      strip(jitterPts([[W * 0.8, -10], [W * 0.9, 34], [W + 10, 80]], 6, 3.9), [[W + 10, -10]], creamTear);
      strip(jitterPts([[-10, 420], [14, 560], [-10, 700]], 6, 5.1), [[-10, 420]], mark);
      strip(jitterPts([[-10, H * 0.63], [W * 0.4, H * 0.617], [W * 0.75, H * 0.634], [W + 10, H * 0.623]], 6, 6.3), [[W + 10, H + 10], [-10, H + 10]], tearLight);
      strip(jitterPts([[-10, H * 0.648], [W * 0.3, H * 0.659], [W * 0.62, H * 0.642], [W + 10, H * 0.654]], 6, 7.7), [[W + 10, H + 10], [-10, H + 10]], mark);
      strip(jitterPts([[-10, H * 0.673], [W * 0.3, H * 0.664], [W * 0.66, H * 0.678], [W + 10, H * 0.667]], 7, 9.9), [[W + 10, H + 10], [-10, H + 10]], creamTear);
      break;
    }
    default: {
      // Diagonal fallback stripes
      ctx.lineWidth = 2;
      for (let i = -H; i < W + H; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + H * 0.4, H);
        ctx.stroke();
      }
      break;
    }
  }
  ctx.restore();
  const vig = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.5, H * 0.9);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, dark ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.06)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

const BG_CACHE = new Map<string, HTMLCanvasElement>();
const DARK_CACHE = new WeakMap<HTMLCanvasElement, Map<string, boolean>>();

function rgbRelLuma(r: number, g: number, b: number): number {
  const ch = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

const CREAM_LUMA = rgbRelLuma(244, 241, 230);
const INK_LUMA = rgbRelLuma(43, 42, 40);

/** Exact Satset Motion `xr`: compares worst-case WCAG contrast of cream (#f4f1e6) vs dark ink (#2b2a28) on the rendered background band. */
export function measureCanvasDark(canvas: HTMLCanvasElement | null, y0: number, y1: number): boolean | undefined {
  if (!canvas) return undefined;
  const top = Math.max(0, Math.min(canvas.height - 1, Math.round(y0)));
  const bot = Math.max(top + 1, Math.min(canvas.height, Math.round(y1)));
  const key = `${top}:${bot}`;
  let map = DARK_CACHE.get(canvas);
  if (!map) {
    map = new Map();
    DARK_CACHE.set(canvas, map);
  }
  const hit = map.get(key);
  if (hit !== undefined) return hit;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return undefined;
  const data = ctx.getImageData(0, top, canvas.width, bot - top).data;
  let minCream = Infinity;
  let minInk = Infinity;
  const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  for (let i = 0; i < data.length; i += 388) {
    const lum = rgbRelLuma(data[i], data[i + 1], data[i + 2]);
    const cCream = contrast(lum, CREAM_LUMA);
    const cInk = contrast(lum, INK_LUMA);
    if (cCream < minCream) minCream = cCream;
    if (cInk < minInk) minInk = cInk;
  }
  const dark = minCream > minInk;
  map.set(key, dark);
  return dark;
}

export function getCachedBgCanvas(
  W: number,
  H: number,
  style: StyleCard,
  theme: SceneTheme,
  seed = 0,
  hasCustomBg = false,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const bg = style.background?.[theme] || style.background?.paper || {
    top: '#FFF6E8',
    bottom: '#FFE3C2',
    pattern: 'dots',
  };
  const pat = bg.pattern || 'dots';
  const dark = bg.dark ?? (theme === 'night' || relLuma(bg.top) * 0.3 + relLuma(bg.bottom) * 0.7 < 0.22);
  const markOverride = bg.mark;
  const key = `${style.id}|${hasCustomBg ? 'custom' : 'native'}|${W}x${H}|${bg.top}|${bg.bottom}|${pat}|${markOverride ?? ''}|${dark ? 1 : 0}|${seed}`;
  const hit = BG_CACHE.get(key);
  if (hit) return hit;
  if (BG_CACHE.size >= 24) {
    const oldest = BG_CACHE.keys().next().value;
    if (oldest) BG_CACHE.delete(oldest);
  }
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const bctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!bctx) return null;
  if (!hasCustomBg && style.id === 'scribble3d') {
    const [r, i, a] =
      theme === 'paper'
        ? ['#fff4d6', '#ffd8a8', 'rgba(240,110,30,0.22)']
        : theme === 'dusk'
          ? ['#dff7ee', '#a9e4d3', 'rgba(20,110,90,0.18)']
          : ['#2a2346', '#15121f', 'rgba(255,255,255,0.10)'];
    const rg = bctx.createRadialGradient(W / 2, H * 0.36, 60, W / 2, H * 0.5, H * 0.8);
    rg.addColorStop(0, r); rg.addColorStop(1, i);
    bctx.fillStyle = rg; bctx.fillRect(0, 0, W, H);
    bctx.fillStyle = a; bctx.strokeStyle = a;
    if (theme === 'dusk') {
      bctx.lineWidth = 1.2;
      for (let x = 0; x <= W; x += 48) { bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, H); bctx.stroke(); }
      for (let y = 0; y <= H; y += 48) { bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(W, y); bctx.stroke(); }
    } else {
      for (let y = 18; y < H; y += 36) for (let x = 18 + ((y / 36) % 2) * 18; x < W; x += 36) {
        bctx.beginPath(); bctx.arc(x, y, 2.2, 0, Math.PI * 2); bctx.fill();
      }
    }
    bctx.lineCap = 'round'; bctx.lineWidth = 3;
    const spots: Array<[number, number]> = [[80, 110], [640, 170], [70, 760], [650, 820], [120, 1220], [610, 1200], [360, 70]];
    spots.forEach(([sx, sy], idx) => {
      const px = sx * (W / 720); const py = sy * (H / 1280);
      bctx.beginPath();
      if (idx % 3 === 0) {
        for (let k = 0; k <= 10; k++) {
          const ang = (k / 10) * Math.PI * 2 - Math.PI / 2;
          const rad = k % 2 ? 9 : 22;
          const qx = px + Math.cos(ang) * rad; const qy = py + Math.sin(ang) * rad;
          if (k === 0) bctx.moveTo(qx, qy); else bctx.lineTo(qx, qy);
        }
      } else if (idx % 3 === 1) {
        for (let k = 0; k <= 24; k++) {
          const qx = px - 40 + k * 3.4; const qy = py + Math.sin(k * 0.9 + idx * 3.3) * 8;
          if (k === 0) bctx.moveTo(qx, qy); else bctx.lineTo(qx, qy);
        }
      } else {
        bctx.arc(px, py, 14 + rand01(idx * 3.3) * 8, 0, Math.PI * 2);
      }
      bctx.stroke();
    });
    const dv = bctx.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.5, H * 0.9);
    dv.addColorStop(0, 'rgba(0,0,0,0)'); dv.addColorStop(1, theme === 'night' ? 'rgba(0,0,0,0.35)' : 'rgba(120,60,0,0.10)');
    bctx.fillStyle = dv; bctx.fillRect(0, 0, W, H);
    BG_CACHE.set(key, canvas);
    return canvas;
  }
  if (!hasCustomBg && style.id === 'crayon') {
    if (theme === 'paper') {
      bctx.fillStyle = '#f3efe4';
      bctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 9000; i++) {
        const n = rand01(i);
        bctx.fillStyle = n > 0.5 ? `rgba(255,255,255,${0.25 * n})` : `rgba(120,100,70,${0.06 * (1 - n)})`;
        bctx.fillRect(rand01(i + 0.31) * W, rand01(i + 0.77) * H, 1.5, 1.5);
      }
    } else {
      const grad = bctx.createLinearGradient(0, 0, 0, H);
      if (theme === 'night') {
        grad.addColorStop(0, '#1c2a6b');
        grad.addColorStop(1, '#1a2560');
      } else {
        grad.addColorStop(0, '#22347a');
        grad.addColorStop(0.45, '#3d5a9e');
        grad.addColorStop(0.75, '#c9b48f');
        grad.addColorStop(1, '#ead9b6');
      }
      bctx.fillStyle = grad;
      bctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 2600; i++) {
        const y = rand01(i + 0.5) * H;
        const x = rand01(i + 0.9) * W - 60;
        const len = 40 + rand01(i + 0.2) * 220;
        bctx.strokeStyle =
          rand01(i + 0.4) > 0.45
            ? `rgba(120,150,230,${0.05 + rand01(i) * 0.12})`
            : `rgba(10,15,50,${0.05 + rand01(i) * 0.12})`;
        bctx.lineWidth = 1 + rand01(i + 0.6) * 2;
        bctx.beginPath();
        bctx.moveTo(x, y);
        bctx.lineTo(x + len, y + (rand01(i + 0.8) - 0.5) * 2);
        bctx.stroke();
      }
    }
    const dv = bctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.85);
    dv.addColorStop(0, 'rgba(0,0,0,0)');
    dv.addColorStop(1, theme === 'paper' ? 'rgba(90,70,40,0.10)' : 'rgba(0,0,20,0.25)');
    bctx.fillStyle = dv;
    bctx.fillRect(0, 0, W, H);
    BG_CACHE.set(key, canvas);
    return canvas;
  }
  drawBackgroundToCtx(bctx, W, H, bg.top, bg.bottom, pat, dark, seed, markOverride);
  BG_CACHE.set(key, canvas);
  return canvas;
}
