import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { makeDemoProject } from '@/engine/demoScenes';
import { drawSatsetPerson } from '@/engine/personSatset';
import { getTotalDuration, renderFrame } from '@/engine/renderer';
import { createSceneApi } from '@/engine/sApi';
import { CHARACTER_PRESETS, type CharacterOption } from '@/lib/projectsStore';
import { getStyleById } from '@/lib/stylesCatalog';
import { useModalScrollLock } from '@/hooks/useModalScrollLock';
import type { ProjectData, SceneItem, StyleCard } from '@/types/gerakin';

export interface CharacterPoseOption {
  id: string;
  label: string;
}

export const CHARACTER_POSES: CharacterPoseOption[] = [
  { id: 'stand', label: 'berdiri' },
  { id: 'wave', label: 'melambai' },
  { id: 'walk', label: 'berjalan' },
  { id: 'run', label: 'berlari' },
  { id: 'jump', label: 'melompat girang' },
  { id: 'cheer', label: 'bersorak' },
  { id: 'fist', label: 'kepalkan tangan ke atas' },
  { id: 'clap', label: 'bertepuk tangan' },
  { id: 'nod', label: 'mengangguk' },
  { id: 'point', label: 'menunjuk' },
  { id: 'think', label: 'berpikir' },
  { id: 'pray', label: 'berdoa' },
  { id: 'sad', label: 'sedih' },
  { id: 'sit', label: 'duduk' },
  { id: 'shrug', label: 'angkat bahu' },
  { id: 'hips', label: 'tolak pinggang' },
  { id: 'headache', label: 'pusing' },
  { id: 'cover', label: 'menutup mata' },
  { id: 'shout', label: 'berteriak' },
  { id: 'scared', label: 'takut' },
  { id: 'hold', label: 'memegang' },
  { id: 'phone', label: 'pegang HP' },
  { id: 'dance', label: 'menari' },
  { id: 'bow', label: 'membungkuk' },
  { id: 'open', label: 'tangan terbuka' },
  { id: 'reach', label: 'meraih' },
  { id: 'walksad', label: 'jalan lesu' },
  { id: 'strut', label: 'jalan percaya diri' },
  { id: 'tiptoe', label: 'mengendap' },
  { id: 'climb', label: 'memanjat' },
  { id: 'push', label: 'mendorong' },
  { id: 'pull', label: 'menarik' },
  { id: 'hammer', label: 'memalu' },
  { id: 'dig', label: 'menggali' },
  { id: 'sweep', label: 'menyapu' },
  { id: 'lift', label: 'mengangkat' },
  { id: 'carry', label: 'membawa' },
  { id: 'read', label: 'membaca' },
  { id: 'write', label: 'menulis' },
  { id: 'drink', label: 'minum' },
  { id: 'throw', label: 'melempar' },
  { id: 'kick', label: 'menendang' },
  { id: 'punch', label: 'meninju' },
  { id: 'catch', label: 'menangkap' },
  { id: 'stop', label: 'berhenti' },
  { id: 'salute', label: 'hormat' },
  { id: 'thumbs', label: 'jempol' },
  { id: 'crossarms', label: 'lipat tangan' },
  { id: 'chest', label: 'tangan di dada' },
  { id: 'listen', label: 'mendengarkan' },
  { id: 'look', label: 'melihat jauh' },
  { id: 'hush', label: 'diam / husss' },
  { id: 'whisper', label: 'berbisik' },
  { id: 'handshake', label: 'bersalaman' },
  { id: 'give', label: 'memberi' },
  { id: 'receive', label: 'menerima' },
  { id: 'idea', label: 'dapat ide' },
  { id: 'explain', label: 'menjelaskan' },
  { id: 'present', label: 'presentasi' },
  { id: 'angry', label: 'marah' },
  { id: 'laugh', label: 'tertawa' },
  { id: 'sigh', label: 'menghela napas' },
  { id: 'tired', label: 'lelah' },
  { id: 'facepalm', label: 'tepok jidat' },
  { id: 'flex', label: 'pamer otot' },
  { id: 'proud', label: 'bangga' },
  { id: 'wipe', label: 'mengelap keringat' },
  { id: 'yawn', label: 'menguap' },
  { id: 'stretch', label: 'peregangan' },
  { id: 'nervous', label: 'gugup' },
  { id: 'crouch', label: 'jongkok' },
  { id: 'kneel', label: 'berlutut' },
  { id: 'sitthink', label: 'duduk berpikir' },
  { id: 'sitsad', label: 'duduk sedih' },
  { id: 'lie', label: 'berbaring' },
  { id: 'liethink', label: 'rebahan berpikir' },
  { id: 'sleep', label: 'tidur' },
  { id: 'sittype', label: 'duduk mengetik' },
  { id: 'you', label: 'menunjuk kamu' },
  { id: 'love', label: 'tanda cinta' },
  { id: 'selfhug', label: 'peluk diri' },
  { id: 'hot', label: 'kepanasan' },
  { id: 'music', label: 'dengar musik' },
  { id: 'yes', label: 'setuju / yes' },
  { id: 'gasp', label: 'terkejut' },
  { id: 'beckon', label: 'memanggil' },
  { id: 'count', label: 'menghitung' },
  { id: 'okay', label: 'oke' },
  { id: 'peace', label: 'pose damai' },
  { id: 'pointdown', label: 'tunjuk bawah' },
  { id: 'scratch', label: 'garuk kepala' },
  { id: 'invite', label: 'mengajak' },
  { id: 'watch', label: 'lihat jam' },
  { id: 'call', label: 'menelepon' },
  { id: 'selfie', label: 'selfie' },
  { id: 'camera', label: 'memotret' },
  { id: 'cash', label: 'bayar tunai' },
  { id: 'eat', label: 'makan' },
  { id: 'stir', label: 'mengaduk' },
  { id: 'paint', label: 'melukis' },
  { id: 'water', label: 'menyiram' },
  { id: 'fish', label: 'memancing' },
  { id: 'guitar', label: 'main gitar' },
  { id: 'speech', label: 'berpidato' },
  { id: 'drive', label: 'menyetir' },
  { id: 'shop', label: 'belanja' },
  { id: 'umbrella', label: 'pakai payung' },
  { id: 'inspect', label: 'memeriksa' },
  { id: 'board', label: 'papan tulis' },
  { id: 'knock', label: 'mengetuk' },
  { id: 'pickup', label: 'memungut' },
  { id: 'squat', label: 'squat' },
  { id: 'balance', label: 'menyeimbangkan' },
  { id: 'march', label: 'baris-berbaris' },
  { id: 'sidebend', label: 'tekuk samping' },
  { id: 'golf', label: 'main golf' },
  { id: 'curl', label: 'angkat beban' },
  { id: 'highfive', label: 'tos / highfive' },
  { id: 'dab', label: 'pose dab' },
  { id: 'stomp', label: 'hentak kaki' },
  { id: 'lean', label: 'bersandar' },
  { id: 'takbir', label: 'takbir' },
  { id: 'ruku', label: 'ruku' },
  { id: 'sujud', label: 'sujud' },
  { id: 'tahiyat', label: 'tahiyat' },
  { id: 'meditate', label: 'meditasi' },
  { id: 'laptop', label: 'bawa laptop' },
  { id: 'behind', label: 'tangan di belakang' },
  { id: 'skyward', label: 'menengadah' },
  { id: 'pockets', label: 'tangan di saku' },
  { id: 'ride', label: 'naik sepeda' },
];

const AVATAR_CACHE = new Map<string, string>();

const WARM_PAPER_FALLBACK: StyleCard = {
  ...getStyleById('scribble3d'),
  id: 'char-demo-warm',
  finish: 'scribble',
  background: {
    paper: { top: '#faf6ee', bottom: '#efe6d4', pattern: 'paper' },
    dusk: { top: '#f3e5d2', bottom: '#e5d0b5', pattern: 'paper' },
    night: { top: '#1d2433', bottom: '#141926', pattern: 'stars', dark: true },
  },
};

const POSE_STEP = 1.9;

export function renderCharacterAvatarUrl(character: CharacterOption): string {
  if (!character.look) return '';
  const hit = AVATAR_CACHE.get(character.id);
  if (hit) return hit;
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const bg = ctx.createLinearGradient(0, 0, 96, 96);
  bg.addColorStop(0, '#faf6ee');
  bg.addColorStop(1, '#efe6d4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 96, 96);

  const api = createSceneApi({
    ctx,
    W: 96,
    H: 96,
    t: 0.4,
    dur: 3,
    theme: 'paper',
    style: WARM_PAPER_FALLBACK,
    dark: false,
    characterId: character.id,
  });
  drawSatsetPerson(api, 48, 122, {
    pose: 'stand',
    size: 108,
    ...character.look,
  });
  const url = canvas.toDataURL('image/png');
  AVATAR_CACHE.set(character.id, url);
  return url;
}

export const CharacterAvatarThumb: React.FC<{
  character: CharacterOption;
  size?: number;
  className?: string;
}> = ({ character, size = 34, className = '' }) => {
  const src = useMemo(() => renderCharacterAvatarUrl(character), [character]);
  if (!src) return null;
  return (
    <img
      src={src}
      alt={character.label}
      width={size}
      height={size}
      className={`char-avatar-thumb ${className}`.trim()}
      style={{ width: size, height: size }}
    />
  );
};

function buildCharacterStoryProject(character: CharacterOption, demoStyle: StyleCard): ProjectData {
  const base = makeDemoProject(demoStyle, 'style');
  const scenes: SceneItem[] = [
    {
      id: `ch-story-1-${character.id}`,
      narration: 'Sekeras apa pun, terus dipukul',
      visual: 'Karakter berjalan masuk lalu memukul batu hingga retak',
      theme: 'paper',
      duration: 5,
      codeDuration: 5,
      emphasis: 'dipukul',
      camera: 'static',
      code: `const hits = [1.95, 3.3, 4.65];
let shake = 0;
let cracks = 0;
for (const h of hits) {
  s.sfx("impact", h, 0.8);
  if (s.t >= h) cracks++;
  const dt = s.t - h;
  if (dt >= 0 && dt < 0.24) shake = Math.max(shake, (1 - dt / 0.24) * 11);
}
ctx.save();
if (shake > 0) ctx.translate(Math.sin(s.t * 85) * shake, Math.cos(s.t * 68) * shake * 0.5);
s.ground(800, 40, 690);
// Batu abu-abu berbayang di kanan
s.shadow(515, 804, 125);
s.poly([[410, 800], [430, 650], [505, 595], [595, 625], [630, 725], [615, 800]], { fill: "#8e949d", stroke: "#2b2a28", width: 4 });
s.poly([[430, 650], [505, 595], [535, 665], [470, 710]], { fill: "rgba(255,255,255,0.22)", stroke: "none" });
if (cracks >= 1) s.polyline([[495, 615], [512, 665], [488, 705]], { stroke: "#2b2a28", width: 3.5 });
if (cracks >= 2) s.polyline([[512, 665], [552, 695], [536, 748]], { stroke: "#2b2a28", width: 3.5 });
if (cracks >= 3) s.polyline([[488, 705], [452, 745], [472, 786]], { stroke: "#2b2a28", width: 3.5 });
for (const h of hits) {
  const dt = s.t - h;
  if (dt >= 0 && dt < 0.45) {
    const p = dt / 0.45;
    s.burst(440, 665, 22 + 65 * p, 9, s.c.orange);
  }
}
const k = s.ease.out(s.clamp(s.t / 1.1, 0, 1));
const px = s.lerp(-90, 205, k);
s.person(px, 800, { size: 440, stride: true, pose: [["walk", 0], ["stand", 1.1], ["hammer", 1.25]] });
ctx.restore();`,
    },
    {
      id: `ch-story-2-${character.id}`,
      narration: 'Bingung mulai dari mana?',
      visual: 'Karakter berpikir, angkat bahu, lalu tepok jidat dengan tanda tanya',
      theme: 'dusk',
      duration: 3.8,
      codeDuration: 3.8,
      emphasis: 'Bingung',
      camera: 'static',
      code: `s.ground(800, 60, 660);
s.person(330, 800, { size: 470, pose: [["think", 0], ["shrug", 1.2], ["facepalm", 2.5]] });
const q1 = s.pop(0.25, 0.4);
const q2 = s.pop(0.75, 0.4);
s.sfx("pop", 0.25, 0.6);
s.sfx("pop", 0.75, 0.55);
s.text("?", 510, 315 + s.wave(1.1, 12), { size: 88 * Math.max(0.01, q1), color: s.c.orange, stroke: "#2b2a28" });
s.text("?", 175, 365 + s.wave(1.4, 10), { size: 68 * Math.max(0.01, q2), color: "#f5c518", stroke: "#2b2a28" });`,
    },
    {
      id: `ch-story-3-${character.id}`,
      narration: 'Dimarahi bos, rasanya malu',
      visual: 'Bos memarahi di kanan, karakter utama gugup dan membungkuk di kiri',
      theme: 'paper',
      duration: 3.8,
      codeDuration: 3.8,
      emphasis: 'malu',
      camera: 'static',
      code: `s.ground(800, 40, 680);
s.sfx("thud", 0.8, 0.65);
s.person(520, 800, {
  size: 440,
  facing: -1,
  pose: [["crossarms", 0], ["angry", 0.8], ["point", 2]],
  shirt: "#e9eef5",
  tie: s.c.red,
  jacket: "#2d3142",
  jacketOpen: true,
  pants: "#2b2a28",
  hair: "short",
  hairColor: "#2b2220",
  age: "old",
});
s.person(200, 800, { size: 450, pose: [["nervous", 0], ["bow", 1.4], ["cover", 2.6]] });
const ex = s.pop(0.85, 0.35);
s.text("!", 420, 295 + s.wave(2.2, 7), { size: 86 * Math.max(0.01, ex), color: s.c.red || "#e53935", stroke: "#2b2a28" });`,
    },
    {
      id: `ch-story-4-${character.id}`,
      narration: 'Tapi terus latihan',
      visual: 'Karakter mengangkat beban, kelelahan, lalu mengelap keringat',
      theme: 'night',
      duration: 4.2,
      codeDuration: 4.2,
      emphasis: 'latihan',
      camera: 'static',
      code: `s.ground(800, 60, 660);
s.sfx("thud", 2.25, 0.7);
s.sfx("sparkle", 3.3, 0.55);
s.person(360, 800, { size: 460, pose: [["lift", 0], ["tired", 2.2], ["wipe", 3.2]] });
const sp = s.pop(3.25, 0.4);
s.sparkle(220, 320, 26 * sp, "#ffd23a");
s.sparkle(515, 350, 22 * sp, "#38bdf8");`,
    },
    {
      id: `ch-story-5-${character.id}`,
      narration: 'Belajar tiap malam',
      visual: 'Karakter duduk belajar di meja lalu tertidur dengan huruf z melayang',
      theme: 'night',
      duration: 4,
      codeDuration: 4,
      emphasis: 'Belajar',
      camera: 'static',
      code: `s.ground(800, 60, 660);
s.sfx("tick", 1.25, 0.4);
s.person(300, 800, { size: 470, pose: [["sitthink", 0], ["sittype", 1.2], ["sleep", 2.9]] });
// Meja belajar
s.rect(365, 620, 255, 22, { fill: "#b07a4f", stroke: "#2b2a28", width: 3.5, r: 6 });
s.rect(388, 642, 18, 158, { fill: "#8a5a3c", stroke: "#2b2a28", width: 3 });
s.rect(582, 642, 18, 158, { fill: "#8a5a3c", stroke: "#2b2a28", width: 3 });
if (s.t >= 2.85) {
  const zt = s.clamp((s.t - 2.85) / 1.15, 0, 1);
  s.text("z", 410 + zt * 16, 460 - zt * 48, { size: 34, color: "#ffd23a" });
  s.text("z", 448 + zt * 24, 415 - zt * 64, { size: 44, color: "#fef08a" });
}`,
    },
    {
      id: `ch-story-6-${character.id}`,
      narration: 'Akhirnya berhasil!',
      visual: 'Karakter melompat merayakan keberhasilan ditemani tepuk tangan',
      theme: 'night',
      duration: 4,
      codeDuration: 4,
      emphasis: 'berhasil',
      camera: 'static',
      code: `s.ground(800, 60, 660);
s.sfx("tada", 0.2, 0.8);
s.sfx("sparkle", 1.6, 0.65);
// Kerumunan tepuk tangan di kiri & kanan
s.person(150, 800, { size: 365, pose: "clap", build: "male", hair: "short", shirt: "#4a78cf", pants: "#2b2a28" });
s.person(570, 800, { size: 365, facing: -1, pose: "clap", build: "female", hijab: "#ee93a6", shirt: "#a58bd9", dress: "#8f6bd6" });
s.person(360, 790, { size: 480, pose: [["jump", 0], ["fist", 1.6], ["flex", 2.8]] });
const bp = s.pop(0.15, 0.5);
s.burst(360, 310, 115 * bp, 12, "#ffd23a");
s.sparkle(210, 260, 26 * bp, "#ff8a3d");
s.sparkle(515, 250, 28 * bp, "#4ade80");`,
    },
  ];
  return {
    ...base,
    characterId: character.id,
    scenes,
    subtitle: {
      ...base.subtitle,
      style: 'stiker',
      font: '',
      wordsPerLine: 0,
    },
  };
}

function buildCharacterPosesProject(character: CharacterOption, demoStyle: StyleCard): ProjectData {
  const base = makeDemoProject(demoStyle, 'style');
  const totalDur = CHARACTER_POSES.length * POSE_STEP;
  const poseTimeline = JSON.stringify(CHARACTER_POSES.map((p, i) => [p.id, Number((i * POSE_STEP).toFixed(2))]));
  const scene: SceneItem = {
    id: `ch-poses-${character.id}`,
    narration: '',
    visual: 'Semua pose karakter',
    theme: 'paper',
    duration: totalDur,
    codeDuration: totalDur,
    emphasis: '',
    camera: 'static',
    code: `s.ground(800, 60, 660);
s.person(330, 790, { size: 480, pose: ${poseTimeline} });`,
  };
  return {
    ...base,
    characterId: character.id,
    scenes: [scene],
    captionBy: 'off',
    subtitle: {
      ...base.subtitle,
      style: 'off',
    },
  };
}

export interface CharacterDemoModalProps {
  open: boolean;
  initialCharacterId?: string;
  activeCharacterId: string;
  style?: StyleCard;
  onSelect: (characterId: string) => void;
  onClose: () => void;
}

export const CharacterDemoModal: React.FC<CharacterDemoModalProps> = ({
  open,
  initialCharacterId,
  activeCharacterId,
  style,
  onSelect,
  onClose,
}) => {
  const initialIndex = useMemo(() => {
    const idx = CHARACTER_PRESETS.findIndex((c) => c.id === initialCharacterId);
    if (idx >= 0) return idx;
    const activeIdx = CHARACTER_PRESETS.findIndex((c) => c.id === activeCharacterId);
    return activeIdx >= 0 ? activeIdx : 0;
  }, [initialCharacterId, activeCharacterId]);

  const demoStyle = useMemo<StyleCard>(() => {
    if (style) return style;
    return getStyleById('crayon') ?? getStyleById('scribble3d') ?? WARM_PAPER_FALLBACK;
  }, [style]);

  const [charIdx, setCharIdx] = useState(initialIndex);
  const [tab, setTab] = useState<'story' | 'poses'>('story');
  const [activePoseIdx, setActivePoseIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [storySceneIdx, setStorySceneIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const posesContainerRef = useRef<HTMLDivElement | null>(null);
  const playheadRef = useRef(0);
  useModalScrollLock(open);

  useEffect(() => {
    if (!open) return;
    setCharIdx(initialIndex);
    setTab('story');
    setPlaying(true);
    playheadRef.current = 0;
    setStorySceneIdx(0);
    setActivePoseIdx(0);
  }, [open, initialIndex]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') {
        playheadRef.current = 0;
        setStorySceneIdx(0);
        setActivePoseIdx(0);
        setCharIdx((i) => (i - 1 + CHARACTER_PRESETS.length) % CHARACTER_PRESETS.length);
      } else if (e.key === 'ArrowRight') {
        playheadRef.current = 0;
        setStorySceneIdx(0);
        setActivePoseIdx(0);
        setCharIdx((i) => (i + 1) % CHARACTER_PRESETS.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const character = CHARACTER_PRESETS[charIdx] ?? CHARACTER_PRESETS[0];
  const storyProject = useMemo(() => buildCharacterStoryProject(character, demoStyle), [character, demoStyle]);
  const posesProject = useMemo(() => buildCharacterPosesProject(character, demoStyle), [character, demoStyle]);
  const isAlreadyActive = character.id === activeCharacterId;

  useEffect(() => {
    if (tab !== 'poses') return;
    const container = posesContainerRef.current;
    if (!container) return;
    const child = container.children[activePoseIdx] as HTMLElement | undefined;
    if (!child) return;
    const targetTop =
      child.offsetTop - container.offsetTop - container.clientHeight / 2 + child.offsetHeight / 2;
    container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  }, [tab, activePoseIdx]);

  useEffect(() => {
    if (!open) return;
    let raf = 0;
    let last = performance.now();
    const activeProject = tab === 'story' ? storyProject : posesProject;
    const total = Math.max(2, getTotalDuration(activeProject));

    const drawFrame = (tSec: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      if (canvas.width !== 360) canvas.width = 360;
      if (canvas.height !== 640) canvas.height = 640;

      ctx.save();
      ctx.setTransform(360 / 720, 0, 0, 640 / 1280, 0, 0);
      renderFrame({
        ctx,
        project: activeProject,
        style: demoStyle,
        timeSec: tSec % total,
        showTrialWatermark: false,
      });
      ctx.restore();
    };

    drawFrame(playheadRef.current);
    if (!playing) return;

    const tick = (now: number) => {
      const dt = Math.min(0.08, Math.max(0, (now - last) / 1000));
      last = now;
      playheadRef.current += dt;
      const modT = playheadRef.current % total;
      drawFrame(modT);
      if (tab === 'story') {
        let acc = 0;
        let idx = 0;
        for (let i = 0; i < storyProject.scenes.length; i++) {
          const d = storyProject.scenes[i].duration;
          if (modT < acc + d || i === storyProject.scenes.length - 1) {
            idx = i;
            break;
          }
          acc += d;
        }
        setStorySceneIdx((cur) => (cur === idx ? cur : idx));
      } else {
        const poseIdx = Math.min(CHARACTER_POSES.length - 1, Math.floor(modT / POSE_STEP));
        setActivePoseIdx((cur) => (cur === poseIdx ? cur : poseIdx));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, character, tab, playing, storyProject, posesProject, demoStyle]);

  if (!open) return null;

  const modal = (
    <div
      className="char-demo-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Demo karakter: ${character.label}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="char-demo-card">
        {/* Header */}
        <header className="char-demo-head">
          <div className="char-demo-head-copy">
            <h2>Demo karakter: {character.label}</h2>
            <span className="char-demo-count">
              {charIdx + 1}/{CHARACTER_PRESETS.length}
            </span>
            <p>{character.desc}</p>
          </div>
          <button
            type="button"
            className="char-demo-close"
            aria-label="Tutup demo karakter"
            title="Tutup"
            onClick={onClose}
          >
            <X size={17} />
          </button>
        </header>

        {/* Segmented tabs */}
        <div className="char-demo-tabs" role="tablist" aria-label="Mode demo karakter">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'story'}
            className={tab === 'story' ? 'active' : ''}
            onClick={() => {
              playheadRef.current = 0;
              setStorySceneIdx(0);
              setTab('story');
              setPlaying(true);
            }}
          >
            Contoh cerita
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'poses'}
            className={tab === 'poses' ? 'active' : ''}
            onClick={() => {
              playheadRef.current = 0;
              setActivePoseIdx(0);
              setTab('poses');
              setPlaying(true);
            }}
          >
            Semua pose ({CHARACTER_POSES.length})
          </button>
        </div>

        {/* Vertical stage with < and > navigation arrows */}
        <div className="char-demo-stage">
          <canvas ref={canvasRef} className="char-demo-canvas" />
          <button
            type="button"
            className="char-demo-nav prev"
            aria-label="Karakter sebelumnya"
            onClick={() => {
              playheadRef.current = 0;
              const nextIdx = (charIdx - 1 + CHARACTER_PRESETS.length) % CHARACTER_PRESETS.length;
              setCharIdx(nextIdx);
              onSelect(CHARACTER_PRESETS[nextIdx].id);
            }}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="char-demo-nav next"
            aria-label="Karakter berikutnya"
            onClick={() => {
              playheadRef.current = 0;
              const nextIdx = (charIdx + 1) % CHARACTER_PRESETS.length;
              setCharIdx(nextIdx);
              onSelect(CHARACTER_PRESETS[nextIdx].id);
            }}
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Pose chips OR Story dots */}
        {tab === 'poses' ? (
          <div ref={posesContainerRef} className="char-demo-poses" role="listbox" aria-label="Daftar pose karakter">
            {CHARACTER_POSES.map((p, idx) => {
              const active = idx === activePoseIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`char-pose-chip ${active ? 'active' : ''}`}
                  onClick={() => {
                    playheadRef.current = idx * POSE_STEP + 0.001;
                    setActivePoseIdx(idx);
                    setPlaying(true);
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="char-demo-story-bar">
            <div className="char-demo-dots" role="tablist" aria-label="Adegan contoh cerita">
              {storyProject.scenes.map((sc, idx) => (
                <button
                  key={sc.id}
                  type="button"
                  aria-label={`Adegan ${idx + 1}`}
                  className={`char-demo-dot ${idx === storySceneIdx ? 'active' : ''}`}
                  onClick={() => {
                    const startT = storyProject.scenes
                      .slice(0, idx)
                      .reduce((acc, s) => acc + s.duration, 0);
                    playheadRef.current = startT;
                    setStorySceneIdx(idx);
                    setPlaying(true);
                  }}
                />
              ))}
            </div>
            <p className="char-demo-story-caption">
              {storyProject.scenes[storySceneIdx]?.narration}
            </p>
          </div>
        )}

        {/* Footer */}
        <footer className="char-demo-footer">
          <button
            type="button"
            className="char-demo-play-btn"
            aria-label={playing ? 'Jeda' : 'Putar'}
            title={playing ? 'Jeda' : 'Putar'}
            onClick={() => setPlaying((v) => !v)}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>

          <span className="char-demo-used-pill">
            <Check size={14} strokeWidth={2.5} />
            <span>{isAlreadyActive ? 'Dipakai' : 'Otomatis dipakai'}</span>
          </span>
        </footer>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};
