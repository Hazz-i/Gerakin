import type { ProjectData, StyleCard } from '@/types/gerakin';

export const HOOK_LAYOUTS = [
  { id: 'stempel', label: 'Stempel' },
  { id: 'outline', label: 'YouTube' },
  { id: 'stabilo', label: 'Stabilo' },
  { id: 'berita', label: 'Breaking News' },
  { id: 'tangga', label: 'Tangga' },
  { id: 'garis', label: 'Garis Polisi' },
  { id: 'lingkaran', label: 'Lingkaran' },
  { id: 'balon', label: 'Balon Kata' },
  { id: 'dokumenter', label: 'Dokumenter' },
  { id: 'bingkai', label: 'Bingkai' },
] as const;

export type HookLayoutId = (typeof HOOK_LAYOUTS)[number]['id'];

const HEX_RE = /^#[0-9a-f]{6}$/i;

function hexAlpha(hex: string, a: number): string {
  const num = parseInt(hex.slice(1), 16);
  if (!HEX_RE.test(hex) || Number.isNaN(num)) return `rgba(0,0,0,${a})`;
  return `rgba(${(num >> 16) & 255},${(num >> 8) & 255},${num & 255},${a})`;
}

function lumaSat(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const sat = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
  return { l, sat };
}

function pickHookPalette(project: ProjectData, style: StyleCard) {
  const c = project.hook?.colors;
  const fallback =
    [project.brandAccent, project.brandPrimary, ...style.colors]
      .filter((x): x is string => Boolean(x && HEX_RE.test(x)))
      .find((x) => {
        const { l, sat } = lumaSat(x);
        return l >= 0.42 && l <= 0.85 && sat >= 0.45;
      }) ?? '#ffc531';
  return {
    accent: c?.[0] && HEX_RE.test(c[0]) ? c[0] : fallback,
    light: c?.[1] && HEX_RE.test(c[1]) ? c[1] : '#ffffff',
    ink: c?.[2] && HEX_RE.test(c[2]) ? c[2] : '#1c1612',
  };
}

const fontStr = (px: number, weight = 800) => `${weight} ${Math.max(8, px)}px "Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif`;

function fitSingle(ctx: CanvasRenderingContext2D, text: string, px: number, maxW: number, weight = 800): number {
  ctx.font = fontStr(px, weight);
  const w = ctx.measureText(text).width;
  const out = w > maxW ? Math.max(10, Math.floor((px * maxW) / w)) : px;
  ctx.font = fontStr(out, weight);
  return out;
}

function fitLines(ctx: CanvasRenderingContext2D, text: string, maxPx: number, maxW: number, maxLines: number, weight = 800) {
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return { lines: [] as string[], px: maxPx };
  for (let px = maxPx; px >= 10; px = Math.floor(px * 0.92)) {
    ctx.font = fontStr(px, weight);
    const lines: string[] = [];
    let cur = '';
    let ok = true;
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width <= maxW) {
        cur = test;
      } else {
        if (cur) lines.push(cur);
        cur = w;
        if (ctx.measureText(w).width > maxW) ok = false;
      }
    }
    if (cur) lines.push(cur);
    if ((ok && lines.length <= maxLines) || px <= 10) return { lines, px };
  }
  ctx.font = fontStr(10, weight);
  return { lines: [words.join(' ')], px: 10 };
}

function drawScrim(ctx: CanvasRenderingContext2D, W: number, H: number, baseAlpha: number, edgeAlpha: number) {
  ctx.fillStyle = `rgba(10,8,6,${baseAlpha})`;
  ctx.fillRect(0, 0, W, H);
  if (edgeAlpha <= 0) return;
  const g = ctx.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.2, W / 2, H * 0.45, Math.max(W, H) * 0.75);
  g.addColorStop(0, 'rgba(10,8,6,0)');
  g.addColorStop(1, `rgba(10,8,6,${edgeAlpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function strokeAndFill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, fill: string, stroke: string, lw: number) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = lw;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function shadowText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, fill: string, blur: number) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = blur;
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function pill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, bg: string, fg: string, align: 'center' | 'left' = 'center', rFrac = 0.5) {
  ctx.font = fontStr(px);
  const w = ctx.measureText(text).width + px * 1.2;
  const h = px * 1.7;
  const left = align === 'center' ? x - w / 2 : x;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(left, y - h / 2, w, h, h * rFrac);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, left + w / 2, y + px * 0.06);
}

export function drawHookCoverOverlay(ctx: CanvasRenderingContext2D, W: number, H: number, project: ProjectData, style: StyleCard) {
  const hook = project.hook;
  if (!hook?.besar?.trim() || hook.bare) return;
  const layout = (hook.layout as HookLayoutId) || 'stempel';
  const pal = pickHookPalette(project, style);
  const u = Math.min(W, H);
  const landscape = W > H;
  const topTxt = (hook.atas ?? '').trim();
  const botTxt = (hook.bawah ?? '').trim();
  const bigUpper = hook.besar.trim().toUpperCase();
  const topUpper = topTxt.toUpperCase();
  const cx = W / 2;
  const maxW = W * (landscape ? 0.7 : 0.84);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineCap = 'round';

  switch (layout) {
    case 'outline': {
      drawScrim(ctx, W, H, 0.12, 0.5);
      const { lines, px } = fitLines(ctx, bigUpper, u * 0.2, maxW, 3, 900);
      let y = H * (landscape ? 0.3 : 0.24);
      if (topUpper) {
        const tp = fitSingle(ctx, topUpper, u * 0.06, maxW);
        strokeAndFill(ctx, topUpper, cx, y, pal.accent, pal.ink, tp * 0.25);
        y += tp * 0.75;
      }
      lines.forEach((line, i) => {
        ctx.font = fontStr(px, 900);
        y += px * (i ? 0.98 : 0.6);
        strokeAndFill(ctx, line, cx, y, i === lines.length - 1 && lines.length > 1 ? pal.accent : pal.light, pal.ink, px * 0.2);
      });
      if (botTxt) {
        const bp = fitSingle(ctx, botTxt, u * 0.055, maxW, 700);
        y += px * 0.5 + bp;
        strokeAndFill(ctx, botTxt, cx, y, pal.light, pal.ink, bp * 0.22);
      }
      break;
    }
    case 'stabilo': {
      drawScrim(ctx, W, H, 0.25, 0.55);
      const { lines, px } = fitLines(ctx, bigUpper, u * 0.15, maxW * 0.92, 3);
      let y = H * 0.32;
      if (topTxt) {
        const tp = fitSingle(ctx, topTxt, u * 0.05, maxW, 700);
        shadowText(ctx, topTxt, cx, y, pal.light, u * 0.02);
        y += tp * 0.9;
      }
      ctx.save();
      ctx.translate(cx, 0);
      ctx.rotate(-0.025);
      lines.forEach((line, i) => {
        ctx.font = fontStr(px);
        const lw = ctx.measureText(line).width;
        y += px * (i ? 1.12 : 0.75);
        const pad = px * 0.3;
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.moveTo(-lw / 2 - pad, y - px * 0.48);
        ctx.lineTo(lw / 2 + pad * 1.3, y - px * 0.54);
        ctx.lineTo(lw / 2 + pad, y + px * 0.5);
        ctx.lineTo(-lw / 2 - pad * 1.4, y + px * 0.46);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = pal.ink;
        ctx.fillText(line, 0, y + px * 0.06);
      });
      ctx.restore();
      if (botTxt) {
        const bp = fitSingle(ctx, botTxt, u * 0.05, maxW, 700);
        y += px * 0.6 + bp;
        shadowText(ctx, botTxt, cx, y, pal.light, u * 0.02);
      }
      break;
    }
    case 'berita': {
      drawScrim(ctx, W, H, 0.08, 0.35);
      const left = W * 0.06;
      const boxW = W * 0.88;
      const { lines, px } = fitLines(ctx, bigUpper, u * 0.12, boxW - u * 0.06, 2, 900);
      const boxH = lines.length * px * 1.05 + px * 0.5;
      const boxY = H * 0.82 - boxH;
      ctx.textAlign = 'left';
      const head = topUpper || 'BREAKING NEWS';
      const hp = fitSingle(ctx, head, u * 0.045, boxW * 0.8);
      const hw = ctx.measureText(head).width + hp * 2.4;
      const hh = hp * 1.8;
      ctx.fillStyle = pal.accent;
      ctx.fillRect(left, boxY - hh, hw, hh);
      ctx.fillStyle = pal.light;
      ctx.beginPath();
      ctx.arc(left + hp * 0.75, boxY - hh / 2, hp * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText(head, left + hp * 1.3, boxY - hh / 2 + hp * 0.06);
      ctx.fillStyle = hexAlpha(pal.ink, 0.92);
      ctx.fillRect(left, boxY, boxW, boxH);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(left, boxY, u * 0.014, boxH);
      ctx.font = fontStr(px, 900);
      lines.forEach((line, i) => {
        ctx.fillStyle = pal.light;
        ctx.fillText(line, left + u * 0.04, boxY + px * 0.78 + i * px * 1.05);
      });
      const subH = u * 0.075;
      ctx.fillStyle = pal.light;
      ctx.fillRect(left, boxY + boxH, boxW, subH);
      if (botTxt) {
        fitSingle(ctx, botTxt, u * 0.042, boxW - u * 0.05, 700);
        ctx.fillStyle = pal.ink;
        ctx.fillText(botTxt, left + u * 0.025, boxY + boxH + subH / 2 + u * 0.003);
      }
      break;
    }
    case 'tangga': {
      drawScrim(ctx, W, H, 0.3, 0.55);
      const words = bigUpper.split(/\s+/).filter(Boolean);
      const steps: string[] = [];
      for (const w of words) {
        if (steps.length && steps[steps.length - 1].length + w.length < 7) steps[steps.length - 1] += ` ${w}`;
        else steps.push(w);
      }
      while (steps.length > 4) steps.splice(steps.length - 2, 2, `${steps[steps.length - 2]} ${steps[steps.length - 1]}`);
      const lx = W * 0.08;
      let px = u * 0.19;
      ctx.font = fontStr(px, 900);
      const widest = Math.max(...steps.map((s) => ctx.measureText(s).width));
      if (widest > W * 0.84) px = (px * W * 0.84) / widest;
      let y = H * (landscape ? 0.2 : 0.26);
      ctx.textAlign = 'left';
      if (topUpper) {
        const tp = Math.min(u * 0.045, px * 0.5);
        pill(ctx, topUpper, lx, y, tp, pal.accent, pal.ink, 'left');
        y += tp * 1.4;
      }
      steps.forEach((line, i) => {
        ctx.font = fontStr(px, 900);
        y += px * (i ? 0.95 : 0.7);
        ctx.textAlign = 'left';
        const sh = u * 0.012;
        ctx.fillStyle = pal.ink;
        ctx.fillText(line, lx + sh + i * u * 0.03, y + sh);
        ctx.fillStyle = i % 2 ? pal.accent : pal.light;
        ctx.fillText(line, lx + i * u * 0.03, y);
      });
      if (botTxt) {
        const bp = fitSingle(ctx, botTxt, u * 0.05, W * 0.84, 700);
        y += px * 0.5 + bp;
        ctx.textAlign = 'left';
        shadowText(ctx, botTxt, lx, y, pal.light, u * 0.02);
      }
      break;
    }
    case 'garis': {
      drawScrim(ctx, W, H, 0.25, 0.45);
      const diag = Math.hypot(W, H);
      const tape = (ty: number, rot: number, bg: string, fg: string, label: string, px: number, repeat: boolean) => {
        ctx.save();
        ctx.translate(cx, ty);
        ctx.rotate(rot);
        const h = px * 1.5;
        ctx.fillStyle = bg;
        ctx.fillRect(-diag, -h / 2, diag * 2, h);
        ctx.fillStyle = hexAlpha(fg, 0.25);
        ctx.fillRect(-diag, -h / 2, diag * 2, h * 0.07);
        ctx.fillRect(-diag, h / 2 - h * 0.07, diag * 2, h * 0.07);
        ctx.font = fontStr(px, 900);
        ctx.fillStyle = fg;
        if (repeat) {
          const item = `${label}   •   `;
          const iw = Math.max(40, ctx.measureText(item).width);
          for (let x = -diag; x < diag; x += iw) ctx.fillText(item, x + iw / 2, px * 0.06);
        } else {
          ctx.fillText(label, 0, px * 0.06);
        }
        ctx.restore();
      };
      const sy = H * 0.46;
      if (topUpper) tape(H * 0.3, 0.12, pal.ink, pal.accent, topUpper, u * 0.045, true);
      const bp = fitSingle(ctx, bigUpper, u * 0.13, W * 0.92, 900);
      tape(sy, -0.09, pal.accent, pal.ink, bigUpper, bp, false);
      if (botTxt) {
        const subp = fitSingle(ctx, botTxt, u * 0.05, maxW, 700);
        shadowText(ctx, botTxt, cx, sy + bp + subp * 1.8, pal.light, u * 0.02);
      }
      break;
    }
    case 'lingkaran': {
      drawScrim(ctx, W, H, 0.1, 0.4);
      const { lines, px } = fitLines(ctx, bigUpper, u * 0.13, maxW, 2, 900);
      let y = H * (landscape ? 0.13 : 0.12);
      if (topUpper) {
        const tp = fitSingle(ctx, topUpper, u * 0.045, maxW);
        pill(ctx, topUpper, cx, y, tp, pal.light, pal.ink);
        y += tp * 1.2;
      }
      lines.forEach((line, i) => {
        ctx.font = fontStr(px, 900);
        y += px * (i ? 1 : 0.65);
        strokeAndFill(ctx, line, cx, y, pal.light, pal.ink, px * 0.2);
      });
      const ex = W * 0.58;
      const ey = H * (landscape ? 0.66 : 0.6);
      const er = u * 0.2;
      ctx.lineWidth = u * 0.018;
      ctx.strokeStyle = pal.accent;
      ctx.beginPath();
      ctx.ellipse(ex, ey, er * 1.05, er, -0.2, 0.2, Math.PI * 2.05);
      ctx.stroke();
      if (botTxt) {
        const bp = fitSingle(ctx, botTxt, u * 0.05, maxW, 700);
        strokeAndFill(ctx, botTxt, cx, H * 0.9, pal.light, pal.ink, bp * 0.2);
      }
      break;
    }
    case 'balon': {
      drawScrim(ctx, W, H, 0.2, 0.5);
      const { lines, px } = fitLines(ctx, bigUpper, u * 0.11, maxW * 0.82, 3);
      ctx.font = fontStr(px);
      const bw = Math.min(W * 0.9, Math.max(...lines.map((l) => ctx.measureText(l).width)) + px * 1.4);
      const bh = lines.length * px * 1.05 + px * 1.1;
      const bx = cx - bw / 2;
      const by = H * 0.3;
      ctx.fillStyle = pal.ink;
      ctx.beginPath();
      ctx.roundRect(bx + u * 0.012, by + u * 0.012, bw, bh, px * 0.6);
      ctx.fill();
      ctx.fillStyle = pal.light;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = u * 0.008;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, px * 0.6);
      ctx.moveTo(cx - bw * 0.1, by + bh - 1);
      ctx.lineTo(cx - bw * 0.22, by + bh + px * 0.9);
      ctx.lineTo(cx + bw * 0.06, by + bh - 1);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.ink;
      ctx.font = fontStr(px);
      lines.forEach((l, i) => ctx.fillText(l, cx, by + px * 1.05 + i * px * 1.05));
      if (topUpper) {
        const tp = fitSingle(ctx, topUpper, u * 0.04, bw * 0.8);
        ctx.save();
        ctx.translate(bx + bw * 0.18, by);
        ctx.rotate(-0.08);
        pill(ctx, topUpper, 0, 0, tp, pal.accent, pal.ink, 'left', 0.25);
        ctx.restore();
      }
      if (botTxt) {
        const bp = fitSingle(ctx, botTxt, u * 0.05, maxW, 700);
        shadowText(ctx, botTxt, cx, by + bh + px * 0.9 + bp * 1.5, pal.light, u * 0.02);
      }
      break;
    }
    case 'dokumenter': {
      const lx = W * 0.08;
      const mw = W * 0.84;
      const { lines, px } = fitLines(ctx, bigUpper, u * 0.13, mw, 3, 900);
      const bp = botTxt ? fitSingle(ctx, botTxt, u * 0.045, mw, 600) : 0;
      let y = H * 0.9 - (botTxt ? bp * 2.2 : 0) - lines.length * px;
      ctx.textAlign = 'left';
      if (topUpper) {
        const tp = fitSingle(ctx, topUpper, u * 0.04, mw);
        ctx.fillStyle = pal.accent;
        ctx.fillRect(lx, y - px * 0.55, u * 0.06, u * 0.008);
        ctx.fillText(topUpper, lx + u * 0.08, y - px * 0.55 + tp * 0.06);
      }
      ctx.font = fontStr(px, 900);
      lines.forEach((l, i) => {
        ctx.fillStyle = i === lines.length - 1 ? pal.accent : pal.light;
        ctx.fillText(l, lx, y + px * 0.55 + i * px);
      });
      y += lines.length * px + bp;
      if (botTxt) {
        ctx.font = fontStr(bp, 600);
        ctx.fillStyle = hexAlpha(pal.light, 0.85);
        ctx.fillText(botTxt, lx, y);
      }
      break;
    }
    case 'bingkai': {
      drawScrim(ctx, W, H, 0.15, 0.3);
      const bw = u * 0.035;
      ctx.lineWidth = bw;
      ctx.strokeStyle = pal.accent;
      ctx.strokeRect(bw / 2 + u * 0.02, bw / 2 + u * 0.02, W - bw - u * 0.04, H - bw - u * 0.04);
      const { lines, px } = fitLines(ctx, bigUpper, u * 0.12, maxW * 0.9, 3, 900);
      const boxH = lines.length * px * 1.02 + px * 0.6 + (topUpper ? px * 0.6 : 0);
      const by = H * 0.12;
      ctx.fillStyle = pal.ink;
      ctx.fillRect(W * 0.08, by, W * 0.84, boxH);
      let y = by + px * 0.3;
      if (topUpper) {
        const tp = fitSingle(ctx, topUpper, Math.min(u * 0.04, px * 0.45), maxW * 0.8);
        ctx.fillStyle = pal.accent;
        ctx.fillText(topUpper, cx, y + tp * 0.6);
        y += px * 0.6;
      }
      ctx.font = fontStr(px, 900);
      lines.forEach((l, i) => {
        ctx.fillStyle = pal.light;
        ctx.fillText(l, cx, y + px * 0.55 + i * px * 1.02);
      });
      if (botTxt) {
        const bp = fitSingle(ctx, botTxt, u * 0.045, maxW * 0.9, 700);
        const rw = ctx.measureText(botTxt).width;
        const ry = H * 0.86;
        ctx.fillStyle = pal.accent;
        ctx.fillRect(cx - rw / 2 - bp * 0.5, ry - bp * 0.8, rw + bp, bp * 1.6);
        ctx.fillStyle = pal.ink;
        ctx.fillText(botTxt, cx, ry);
      }
      break;
    }
    case 'stempel':
    default: {
      drawScrim(ctx, W, H, 0.22, 0.5);
      const { lines, px } = fitLines(ctx, bigUpper, u * 0.14, maxW * 0.88, 3, 900);
      let y = H * 0.34;
      if (topUpper) {
        const tp = fitSingle(ctx, topUpper, u * 0.045, maxW);
        pill(ctx, topUpper, cx, y, tp, pal.light, pal.ink);
        y += tp * 1.5;
      }
      ctx.save();
      ctx.translate(cx, y + (lines.length * px) / 2);
      ctx.rotate(-0.04);
      const bw = Math.min(W * 0.9, Math.max(...lines.map((l) => { ctx.font = fontStr(px, 900); return ctx.measureText(l).width; })) + px * 0.9);
      const bh = lines.length * px * 1.05 + px * 0.5;
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, u * 0.02);
      ctx.fill();
      ctx.lineWidth = u * 0.01;
      ctx.strokeStyle = pal.ink;
      ctx.stroke();
      ctx.fillStyle = pal.ink;
      ctx.font = fontStr(px, 900);
      lines.forEach((l, i) => ctx.fillText(l, 0, -bh / 2 + px * 0.8 + i * px * 1.05));
      ctx.restore();
      if (botTxt) {
        const bp = fitSingle(ctx, botTxt, u * 0.05, maxW, 700);
        shadowText(ctx, botTxt, cx, y + lines.length * px * 1.15 + bp * 1.4, pal.light, u * 0.02);
      }
    }
  }

  ctx.restore();
}
