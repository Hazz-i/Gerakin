import React, { useMemo } from 'react';
import { AlertTriangle, AudioLines, Check, Clock } from 'lucide-react';
import { buildAnimationPrompt } from '@/prompts/builders';
import { buildMcpAnimationPrompt } from '@/lib/mcpPrompts';
import { parseAnimationResponse } from '@/prompts/parsers';
import { validateSceneInSandbox } from '@/engine/sandboxHost';
import { SendToAiCard } from '@/components/SendToAiCard';
import { SelectField } from '@/components/ui/select';
import type { ProjectData, StyleCard } from '@/types/gerakin';

interface AnimationGroupsPanelProps {
  project: ProjectData;
  activeStyle: StyleCard;
  byokProviders: Array<'claude' | 'gemini'>;
  size: number;
  groupCount: number;
  groupIndex: number;
  onChangeGroupIndex: (idx: number) => void;
  onUpdateProject: (updater: (p: ProjectData) => ProjectData) => void;
  onGoVoiceTab: () => void;
  pushToast: (msg: string, kind?: 'success' | 'error' | 'info') => void;
}

export const AnimationGroupsPanel: React.FC<AnimationGroupsPanelProps> = ({
  project,
  activeStyle,
  byokProviders,
  size,
  groupCount,
  onChangeGroupIndex,
  onUpdateProject,
  onGoVoiceTab,
  pushToast,
}) => {
  const totalScenes = project.scenes.length;
  const readyCount = useMemo(
    () => project.scenes.filter((sc) => Boolean(sc.code) && !sc.codeError).length,
    [project.scenes],
  );
  const allReady = totalScenes > 0 && readyCount === totalScenes;

  const staleStyleNumbers = useMemo(
    () =>
      project.scenes
        .map((sc, i) => (sc.code && sc.codeStyleId && sc.codeStyleId !== project.styleId ? i + 1 : null))
        .filter((n): n is number => n !== null),
    [project.scenes, project.styleId],
  );

  const groups = useMemo(() => {
    return Array.from({ length: groupCount }, (_, idx) => {
      const start = idx * size;
      const end = Math.min(totalScenes, start + size);
      const slice = project.scenes.slice(start, end);
      const doneCount = slice.filter((sc) => Boolean(sc.code) && !sc.codeError).length;
      const hasError = slice.some((sc) => Boolean(sc.codeError));
      const hasStale = slice.some((sc) => Boolean(sc.code) && sc.codeStyleId && sc.codeStyleId !== project.styleId);
      const isComplete = slice.length > 0 && doneCount === slice.length;
      return {
        idx,
        start,
        firstNum: start + 1,
        lastNum: end,
        count: slice.length,
        doneCount,
        hasError,
        hasStale,
        isComplete,
      };
    });
  }, [groupCount, size, totalScenes, project.scenes, project.styleId]);

  const hasVoice = Boolean(project.voice.audioUrl);

  return (
    <div className="anim-groups-panel">
      {/* Warning card when no voice audio yet */}
      {!hasVoice && (
        <section className="anim-voice-warn">
          <div className="anim-voice-warn-row">
            <AudioLines size={24} className="anim-voice-warn-icon" aria-hidden="true" />
            <p>
              Belum ada suara. Sebaiknya buat suara dulu: durasi scene jadi pas dengan narator dan animasi
              bisa mengikuti kata yang diucapkan.
            </p>
          </div>
          <button type="button" className="anim-voice-warn-btn w-full" onClick={onGoVoiceTab}>
            Ke tab Suara
          </button>
        </section>
      )}

      {/* Animation Summary */}
      <section className="anim-summary-card">
        <div className="anim-summary-head">
          <div className="anim-summary-title">
            <strong>Animasi</strong>
            <span className="font-mono">
              {readyCount}/{totalScenes} scene siap
            </span>
          </div>
          <div className="anim-summary-batch">
            <SelectField
              ariaLabel="Scene per kirim"
              size="sm"
              className="anim-batch-select"
              value={String(size)}
              onChange={(val) => {
                onChangeGroupIndex(0);
                onUpdateProject((p) => ({ ...p, batchSize: Number(val) }));
              }}
              options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: `${n} scene` }))}
            />
          </div>
        </div>

        {staleStyleNumbers.length > 0 && (
          <div className="anim-stale-box" role="status">
            <div className="anim-stale-title">
              <AlertTriangle size={14} aria-hidden="true" />
              <strong>{staleStyleNumbers.length} scene masih dengan gaya video lama</strong>
            </div>
            <p>
              Scene {staleStyleNumbers.join(', ')} dianimasikan sebelum gaya video diganti, jadi tampilannya
              belum ikut berubah.
            </p>
            <p>Klik &ldquo;Kirim ulang&rdquo; di kelompok scene itu di bawah untuk memperbarui gayanya.</p>
          </div>
        )}
      </section>

      {/* Scene Groups List — always expanded (non-collapsible) */}
      <section className="anim-groups-card" aria-label="Kelompok scene animasi">
        {groups.length === 0 ? (
          <p className="muted" style={{ margin: 0, fontSize: 12.5 }}>
            Belum ada scene. Buat naskah dulu di tab Narasi.
          </p>
        ) : (
          <div className="anim-groups-list">
            {groups.map((g) => {
              const label =
                g.lastNum > g.firstNum ? `Scene ${g.firstNum}–${g.lastNum}` : `Scene ${g.firstNum}`;
              const sublabel = g.hasError
                ? 'Ada error kode'
                : g.isComplete && g.hasStale
                  ? 'Gaya lama'
                  : g.isComplete
                    ? 'Selesai'
                    : g.doneCount > 0
                      ? `${g.doneCount} dari ${g.count} siap`
                      : 'Belum beranimasi';
              const hasSent = g.doneCount > 0 || g.hasError;

              return (
                <div
                  key={`${g.idx}-${size}`}
                  className={`anim-group-item ${g.hasError ? 'has-error' : ''}`}
                  onClick={() => onChangeGroupIndex(g.idx)}
                >
                  <div className="anim-group-row">
                    <span
                      className={`anim-group-icon ${
                        g.hasError
                          ? 'error'
                          : g.isComplete && !g.hasStale
                            ? 'done'
                            : g.hasStale
                              ? 'warn'
                              : 'pending'
                      }`}
                      aria-hidden="true"
                    >
                      {g.hasError || g.hasStale ? (
                        <AlertTriangle size={18} />
                      ) : g.isComplete ? (
                        <Check size={18} strokeWidth={2.5} />
                      ) : (
                        <Clock size={18} />
                      )}
                    </span>

                    <div className="anim-group-info">
                      <strong>{label}</strong>
                      <span>{sublabel}</span>
                    </div>

                    <span
                      className={`anim-group-pill font-mono ${
                        g.isComplete && !g.hasError ? 'done' : ''
                      }`}
                    >
                      {g.doneCount}/{g.count}
                    </span>
                  </div>

                  <div className="anim-group-drawer">
                    <SendToAiCard
                      key={`${project.id}-${g.start}-${size}-${project.styleId}`}
                      title={`Kode animasi ${label}`}
                      actionLabel={`Terapkan ${label}`}
                      hasSent={hasSent}
                      mcpPrompt={buildMcpAnimationPrompt(project.id, g.idx)}
                      prompt={buildAnimationPrompt({
                        project,
                        style: activeStyle,
                        scenes: project.scenes,
                        startIndex: g.start,
                      })}
                      expectedFormatHint={`// ===== SCENE ${g.firstNum} =====`}
                      byokProviders={byokProviders}
                      onParseResponse={async (raw) => {
                        const map = parseAnimationResponse(raw);
                        const unmarked =
                          map.size === 1 &&
                          map.has(1) &&
                          g.start > 0 &&
                          !/\/\/\s*=+\s*SCENE\s+\d+\s*=+/i.test(raw);
                        const entries = unmarked
                          ? ([[g.firstNum, map.get(1) ?? '']] as const)
                          : [...map.entries()];
                        const nextScenes = [...project.scenes];
                        let okCount = 0;
                        for (const [num, code] of entries) {
                          const sceneIdx = num - 1;
                          if (sceneIdx < g.start || sceneIdx >= g.start + size || !nextScenes[sceneIdx]) {
                            throw new Error('Nomor scene di luar kelompok yang dipilih.');
                          }
                          const test = await validateSceneInSandbox(code, nextScenes[sceneIdx].duration);
                          nextScenes[sceneIdx] = {
                            ...nextScenes[sceneIdx],
                            code,
                            codeStyleId: project.styleId,
                            codeDuration: nextScenes[sceneIdx].duration,
                            codeError: test.ok ? null : test.error || 'Error runtime',
                            sfx: test.sfx,
                          };
                          if (test.ok) okCount++;
                        }
                        onUpdateProject((p) => ({
                          ...p,
                          scenes: nextScenes,
                          stepsDone: {
                            ...p.stepsDone,
                            4: nextScenes.every((scene) => Boolean(scene.code) && !scene.codeError),
                          },
                        }));
                        if (okCount < entries.length) {
                          throw new Error(
                            `${okCount} dari ${entries.length} adegan berhasil. Periksa kode pada adegan bertanda Error.`,
                          );
                        }
                        pushToast(`${okCount} adegan (${label}) berhasil diterapkan.`, 'success');
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* All-done green status banner */}
        {allReady && (
          <div className="anim-all-done" role="status">
            <span className="anim-all-done-badge" aria-hidden="true">
              <Check size={15} strokeWidth={2.6} />
            </span>
            <div className="anim-all-done-copy">
              <strong>Semua scene sudah beranimasi</strong>
              <span>Tonton hasilnya di preview, lalu Export video.</span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
