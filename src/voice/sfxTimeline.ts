import type { ProjectData, StyleCard } from '@/types/gerakin';
import { resolveCaptionStyle } from '@/engine/captionStyles';
import {
  collectSceneSfx,
  getSceneEmphasisTime,
  getSceneTimeScale,
  resolveSceneCamera,
} from '@/engine/renderer';
import { getTransitionSpec, resolveSceneTransition } from '@/engine/transitions';
import { flavorForStyle, remapSfxForFlavor } from './sfxSynth';

export interface SfxShot {
  time: number;
  name: string;
  gain: number;
  pitch: number;
  alreadyRemapped?: boolean;
}

interface RawSfxShot {
  time: number;
  name: string;
  gain: number;
  pitch: number;
  explicitPitch: boolean;
}

function near(cues: Array<{ name: string; time: number }>, names: string[], at: number, window: number) {
  return cues.some((cue) => names.includes(cue.name) && Math.abs(cue.time - at) < window);
}

const TICK_CAPTIONS = new Set(['pop', 'kotak', 'sorot', 'selotip', 'stiker', 'neon']);

const SCALE_HIT = new Set([
  'pop',
  'blip',
  'coin',
  'drop',
  'tap',
  'paper',
  'beep',
  'boing',
  'thud',
  'bubble',
  'step',
  'clap',
  'snap',
]);
const SCALE_SEMI = [0, 2, 4, 5, 7, 9, 11, 12];

export function buildSfxTimeline(project: ProjectData, style: StyleCard): SfxShot[] {
  const rawShots: RawSfxShot[] = [];
  let acc = 0;
  const capId = resolveCaptionStyle(project.subtitle?.style);

  project.scenes.forEach((scene, idx) => {
    const dur = Math.max(1, scene.duration || 4);
    const { k, dur: scaledDur } = getSceneTimeScale(scene, project.pace);
    const live = scene.code ? collectSceneSfx(scene.code, scaledDur, style, scene.theme || 'paper') : [];
    const stored = scene.sfx ?? [];
    // The current scene code supersedes cues from an older edit.
    const rawCues = live.length || !stored.length ? live : stored;
    const cues = rawCues
      .filter((cue) => Number.isFinite(cue.time) && cue.time >= 0 && cue.time <= scaledDur + 0.05)
      .map((cue) => {
        const pitch = cue.pitch > 0 ? Math.min(4, Math.max(0.25, cue.pitch)) : 1;
        return {
          name: cue.name,
          time: cue.time / k,
          gain: cue.gain >= 0 ? Math.min(2, cue.gain) : 0.7,
          pitch,
          explicitPitch: Math.abs(pitch - 1) > 1e-4,
        };
      });

    for (const cue of cues) {
      rawShots.push({
        time: acc + cue.time,
        name: cue.name,
        gain: cue.gain,
        pitch: cue.pitch,
        explicitPitch: cue.explicitPitch,
      });
    }

    if (idx > 0) {
      const transId = resolveSceneTransition(idx - 1, project, style);
      const spec = getTransitionSpec(transId);
      for (const [name, offset, gain] of spec.sfx) {
        const at = Math.max(0, acc + offset);
        rawShots.push({ time: at, name, gain, pitch: 1, explicitPitch: false });
      }
    } else if (project.pace === 'energik') {
      // Exact Satset Motion opening impact hit on energetic videos
      rawShots.push({ time: 0, name: 'boom', gain: 0.6, pitch: 1, explicitPitch: false });
    }

    // Emphasis & opening boom/thud hit on dramatic shake/crash camera moves (including camera === 'auto')
    const cam = resolveSceneCamera(scene);
    if ((cam === 'shake' || cam === 'crash') && !(scene.code && /\bs\.kamera\s*\(/.test(scene.code))) {
      const emphAt = getSceneEmphasisTime(scene);
      if (emphAt !== undefined && emphAt > 0.3 && emphAt < dur) {
        rawShots.push({ time: acc + emphAt, name: 'boom', gain: 0.55, pitch: 1, explicitPitch: false });
      }
      if (project.pace !== 'energik') {
        rawShots.push({ time: acc, name: 'boom', gain: 0.4, pitch: 1, explicitPitch: false });
      }
    }

    if (
      TICK_CAPTIONS.has(capId) &&
      style.id !== 'shared:qy0g85m' &&
      project.captionBy !== 'off' &&
      (project.captionBy === 'satset' || !/\bs\.caption\b/.test(scene.code ?? ''))
    ) {
      let starts: number[];
      if (scene.words?.length) {
        starts = scene.words.filter((w) => w.spoken !== false).map((w) => w.start);
      } else {
        const words = scene.narration.trim().split(/\s+/).filter(Boolean);
        const step = Math.min(project.pace === 'energik' ? 0.22 : 0.32, (dur * 0.5) / Math.max(1, words.length));
        starts = words.map((_, i) => 0.05 + i * step);
      }
      for (const at of starts) {
        if (at < 0 || at >= dur || near(cues, ['tick'], at, 0.035)) continue;
        rawShots.push({ time: acc + at, name: 'tick', gain: 0.7, pitch: 1, explicitPitch: false });
      }
    }
    acc += dur;
  });

  // 1. Apply style flavor remap BEFORE sorting & musical scale pitch escalation (exact Satset Motion order)
  const flavor = flavorForStyle(style.id);
  const mapped: RawSfxShot[] = rawShots.map((raw) => {
    const r = remapSfxForFlavor(raw.name, raw.gain, raw.pitch, flavor);
    return {
      time: raw.time,
      name: r.name,
      gain: r.gain,
      pitch: r.pitch,
      explicitPitch: raw.explicitPitch || r.pitchOverridden,
    };
  });

  // 2. Sort chronologically
  mapped.sort((a, b) => a.time - b.time);

  // 3. Musical scale pitch escalation (< 0.6s on SCALE_HIT) + micro-humanization on all non-explicit pitches
  const lastHit = new Map<string, { t: number; step: number }>();
  return mapped.map((shot) => {
    let pitch = shot.pitch;
    if (!shot.explicitPitch) {
      const micro = 1 + Math.sin(shot.time * 91.7) * 0.02;
      if (SCALE_HIT.has(shot.name)) {
        const prev = lastHit.get(shot.name);
        const step = prev && shot.time - prev.t < 0.6 ? Math.min(prev.step + 1, 7) : 0;
        lastHit.set(shot.name, { t: shot.time, step });
        pitch = pitch * 2 ** (SCALE_SEMI[step] / 12) * micro;
      } else {
        pitch = pitch * micro;
      }
    }
    return {
      time: shot.time,
      name: shot.name,
      gain: shot.gain,
      pitch,
      alreadyRemapped: true,
    };
  });
}
