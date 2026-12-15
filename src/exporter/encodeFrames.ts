import {
  AudioBufferSource, BufferTarget, CanvasSource, Mp4OutputFormat, Output,
  canEncodeAudio, canEncodeVideo,
} from 'mediabunny';
import type { ExportProgress } from './mp4Exporter';

interface FrameExport {
  canvas: HTMLCanvasElement;
  fps: number;
  totalFrames: number;
  bitrate: number;
  mixedBuffer: AudioBuffer | null;
  draw: (frame: number) => void;
  signal: AbortSignal;
  onProgress: (progress: ExportProgress) => void;
}

// Both tracks start at zero. Encoding speed has no effect on presentation time.
export async function encodeFrames(params: FrameExport): Promise<Blob | null> {
  const { canvas, fps, totalFrames, bitrate, mixedBuffer, draw, signal, onProgress } = params;
  const { width, height } = canvas;
  if (!(await canEncodeVideo('avc', { width, height, bitrate }))) return null;
  if (mixedBuffer && !(await canEncodeAudio('aac', {
    numberOfChannels: mixedBuffer.numberOfChannels, sampleRate: mixedBuffer.sampleRate, bitrate: 160000,
  }))) return null;

  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target });
  const video = new CanvasSource(canvas, { codec: 'avc', bitrate, keyFrameInterval: 2 });
  const audio = mixedBuffer ? new AudioBufferSource({ codec: 'aac', bitrate: 160000 }) : null;
  output.addVideoTrack(video, { frameRate: fps });
  if (audio) output.addAudioTrack(audio);
  const check = () => { if (signal.aborted) throw new Error('EXPORT_CANCELLED'); };
  try {
    check();
    await output.start();
    const start = performance.now();
    const encodeVideo = async () => {
      for (let i = 0; i < totalFrames; i++) {
        check();
        draw(i);
        await video.add(i / fps, 1 / fps);
        if (i % 5 === 0) {
          const done = i + 1;
          const elapsed = (performance.now() - start) / 1000;
          onProgress({ frame: done, totalFrames, percent: Math.min(99, Math.round(done * 100 / totalFrames)),
            etaSec: Math.ceil(elapsed * (totalFrames - done) / done) });
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }
      video.close();
    };
    const encodeAudio = async () => {
      if (!audio || !mixedBuffer) return;
      await audio.add(mixedBuffer);
      audio.close();
    };
    await Promise.all([encodeVideo(), encodeAudio()]);
    check();
    await output.finalize();
    if (!target.buffer) throw new Error('MP4 kosong.');
    return new Blob([target.buffer], { type: 'video/mp4' });
  } catch (error) {
    await output.cancel().catch(() => {});
    throw error;
  }
}
