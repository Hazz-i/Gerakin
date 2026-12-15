import { resolveCaptionStyle } from './captionStyles';
import type { ProjectData, StyleCard } from '@/types/gerakin';

export function makeDemoProject(style: StyleCard, variant: 'hero' | 'style' | 'promo' = 'style'): ProjectData {
  if (variant === 'promo') {
    return {
      id: `demo-promo-${style.id}`,
      name: 'Promo Kopi Susu Gula Aren',
      updatedAt: new Date().toISOString(),
      step: 4,
      entryMode: 'promo',
      genre: 'Review Produk',
      language: 'Indonesia',
      topic: 'Kopi Susu Gula Aren UMKM',
      rawScript: '',
      durationSec: 12,
      closingNote: 'Order via WA sekarang!',
      styleId: style.id,
      characterId: 'casual',
      brandPrimary: '#FF6B1A',
      brandSecondary: '#0E7C7B',
      useBrandColors: false,
      pace: 'energik',
      transition: 'fade',
      ratio: '9:16',
      promo: {
        productName: 'Kopi Aren Senja',
        benefits: '100% Arabika + Gula Aren Asli',
        normalPrice: 'Rp25.000',
        promoPrice: 'Rp18.000',
        contact: 'WA 0812-3456-7890',
      },
      ideas: [],
      selectedIdeaId: null,
      scenes: [
        {
          id: 'p1',
          narration: 'Ngantuk jam dua siang? Cobain Kopi Aren Senja!',
          visual: 'Cangkir kopi melayang dengan percikan biji kopi',
          theme: 'paper',
          duration: 4,
          emphasis: 'Kopi',
          camera: 'push',
          code: `(s, ctx) => {
            const p = s.pop(0.05, 0.5);
            s.ground(s.H * 0.67);
            s.card(s.W*0.14, s.H*0.24, s.W*0.72, s.H*0.36, { r: 32 });
            s.box(s.W/2 - 58, s.H*0.37 + s.wave(0.8, 8), 116, 130, 26, '#8B4513');
            s.tag('PROMO HARI INI', s.W/2, s.H*0.21, { bg: '#FF6B1A', size: 22 });
            s.sparkle(s.W*0.76, s.H*0.32, 22*p, '#FFC531');
            s.sparkle(s.W*0.24, s.H*0.48, 18*p, '#0E7C7B');
          }`,
        },
        {
          id: 'p2',
          narration: 'Harga normal 25 ribu, hari ini cuma 18 ribu aja!',
          visual: 'Label harga coret 25rb jadi 18rb',
          theme: 'dusk',
          duration: 4,
          emphasis: '18',
          camera: 'auto',
          code: `(s, ctx) => {
            const p = s.pop(0.1, 0.45);
            s.card(s.W*0.12, s.H*0.28, s.W*0.76, s.H*0.3, { r: 28 });
            s.text('Rp25.000', s.W/2, s.H*0.36, { size: 32, color: '#888' });
            s.line(s.W*0.32, s.H*0.36, s.W*0.68, s.H*0.36, { stroke: '#D92D20', lw: 5 });
            s.text3d('Rp18.000', s.W/2, s.H*0.47, { size: 64 * Math.max(0.2, p), color: '#FF6B1A' });
            s.burst(s.W/2, s.H*0.47, 130 * p, 12, '#FFC531');
          }`,
        },
        {
          id: 'p3',
          narration: 'Langsung klik link WA di bio sebelum kehabisan!',
          visual: 'Tombol order WA dengan karakter melambai',
          theme: 'night',
          duration: 4,
          emphasis: 'WA',
          camera: 'pull',
          code: `(s, ctx) => {
            s.ground(s.H*0.68);
            s.person(s.W/2, s.H*0.66, { size: 1.05, pose: 'cheer', who: 'hijab', color: '#FF6B1A' });
            s.tag('WA 0812-3456-7890', s.W/2, s.H*0.27, { bg: '#0E7C7B', size: 24 });
          }`,
        },
      ],
      voice: { mode: 'gemini', voiceName: 'Charon', speakingStyle: 'Energik', speed: 1.05 },
      subtitle: {
        style: 'stiker',
        font: 'Baloo 2',
        size: 46,
        yPos: 80,
        wordsPerLine: 3,
        highlightColor: '#FF6B1A',
      },
      watermark: { text: '@kopiaren.senja', position: 'top-left', opacity: 0.7 },
      stepsDone: { 1: true, 2: true, 3: true, 4: true },
    };
  }

  return {
    id: `demo-${variant}-${style.id}`,
    name: `Demo ${style.label}`,
    updatedAt: new Date().toISOString(),
    step: 4,
    entryMode: 'topic',
    genre: 'Motivasi',
    language: 'Indonesia',
    topic: 'Disiplin Kecil Setiap Hari',
    rawScript: '',
    durationSec: 8,
    closingNote: '',
    styleId: style.id,
    characterId: 'casual',
    brandPrimary: style.colors[0] || '#FF6B1A',
    brandSecondary: style.colors[2] || '#0E7C7B',
    useBrandColors: false,
    pace: variant === 'style' ? 'energik' : style.pace || 'energik',
    transition: 'auto',
    ratio: '9:16',
    promo: { productName: '', benefits: '', normalPrice: '', promoPrice: '', contact: '' },
    ideas: [],
    selectedIdeaId: null,
    scenes: [
      {
        id: 'd1',
        narration:
          variant === 'hero'
            ? 'Tulis satu topik, langsung jadi video pendek siap upload!'
            : `Gaya ${style.label} jalan langsung di mesin animasi.`,
        visual: 'Objek 3D dan karakter bergerak sinkron',
        theme: 'paper',
        duration: 4,
        emphasis: variant === 'hero' ? 'video' : style.label.split(' ')[0],
        camera: 'push',
      },
      {
        id: 'd2',
        narration:
          variant === 'hero'
            ? 'Subtitle otomatis mengikuti suara, export MP4 di browser.'
            : 'Tanpa edit manual, langsung siap upload ke sosmed.',
        visual: 'Grafik naik dan kilau bintang',
        theme: 'night',
        duration: 4,
        emphasis: 'MP4',
        camera: 'auto',
      },
    ],
    voice: { mode: 'gemini', voiceName: 'Charon', speakingStyle: 'Santai', speed: 1 },
    subtitle: {
      style: resolveCaptionStyle(style.caption?.style || 'stiker'),
      font: '',
      size: 46,
      yPos: 80,
      wordsPerLine: 0,
      highlightColor: style.colors[0] || '#FF6B1A',
    },
    watermark: { text: '', position: 'top-right', opacity: 0.6 },
    stepsDone: { 1: true, 2: true, 3: true, 4: true },
  };
}
