import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { StyleCard } from '@/types/gerakin';
import { saveCustomStyle } from '@/lib/stylesCatalog';
import { buildCustomStylePrompt } from '@/prompts/builders';
import { parseCustomStyleResponse } from '@/prompts/parsers';
import { SendToAiCard } from './SendToAiCard';
import { useToast } from './ToastProvider';
import { SelectField } from '@/components/ui/select';
import { useModalScrollLock } from '@/hooks/useModalScrollLock';

interface CustomStyleModalProps {
  maxCustomStyles: number;
  currentCustomCount: number;
  byokProviders: Array<'claude' | 'gemini'>;
  onClose: () => void;
  onCreated: (style: StyleCard) => void;
  onNeedUpgrade: () => void;
}

const PALETTE_PRESETS: Array<{ name: string; colors: [string, string, string] }> = [
  { name: 'Senja Hangat', colors: ['#E07A47', '#34D399', '#1F1B18'] },
  { name: 'Laut Nordik', colors: ['#2563EB', '#38BDF8', '#0F172A'] },
  { name: 'Matcha Krim', colors: ['#4D7C0F', '#D97706', '#292524'] },
  { name: 'Neon Studio', colors: ['#EC4899', '#8B5CF6', '#111827'] },
];

export const CustomStyleModal: React.FC<CustomStyleModalProps> = ({
  maxCustomStyles,
  currentCustomCount,
  byokProviders,
  onClose,
  onCreated,
  onNeedUpgrade,
}) => {
  const { pushToast } = useToast();
  useModalScrollLock(true);
  const [tab, setTab] = useState<'write' | 'photo' | 'video'>('write');
  const [name, setName] = useState('Kolase Brandku');
  const [desc, setDesc] = useState('Gaya kolase kertas disobek warna hangat, tekstur kraft, gerak patah-patah 12fps.');
  const [look, setLook] = useState<'2d' | '3d'>('2d');
  const [c1, setC1] = useState('#FF7E33');
  const [c2, setC2] = useState('#34D399');
  const [c3, setC3] = useState('#0C0C0D');

  const limitReached = maxCustomStyles === 0 || currentCustomCount >= maxCustomStyles;

  const handleSaveDirect = () => {
    const style: StyleCard = {
      id: `custom:${Date.now().toString(36)}`,
      label: name.trim() || 'Gaya Custom',
      category: 'Gaya Custom',
      look,
      finish: 'flat',
      pace: 'energik',
      colors: [c1, c2, c3, '#211A14', '#FFF6E8', '#14141F'],
      background: {
        paper: { top: '#FFF6E8', bottom: '#FFE3C2', pattern: 'dots' },
        dusk: { top: '#FFB37A', bottom: '#7A5AA0', pattern: 'dots' },
        night: { top: '#231B36', bottom: '#11131F', pattern: 'stars' },
      },
      caption: { style: 'stiker', words: 3 },
      direction: `${desc} Gunakan palet ${c1}, ${c2}, ${c3}. Semua karakter wajib faceless tanpa mata/hidung/mulut.`,
      isCustom: true,
    };
    saveCustomStyle(style);
    pushToast(`Gaya "${style.label}" tersimpan!`, 'success');
    onCreated(style);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 className="font-display" style={{ margin: 0, fontSize: 26 }}>Buat gaya sendiri</h2>
          <button type="button" className="modal-close-btn" aria-label="Tutup" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {limitReached ? (
          <div style={{ textAlign: 'center', padding: '24px 8px' }}>

            <h3 className="font-display" style={{ margin: '0 0 8px' }}>
              {maxCustomStyles === 0
                ? 'Gaya custom tersedia di paket berbayar'
                : `Batas ${maxCustomStyles} gaya custom tercapai`}
            </h3>
            <p className="muted" style={{ margin: '0 0 20px' }}>
              Upgrade paketmu untuk membuat dan menyimpan gaya animasi khas brand sendiri.
            </p>
            <button type="button" className="btn-primary" onClick={onNeedUpgrade}>
              Lihat Paket Upgrade
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            <SelectField
              label="Sumber gaya"
              value={tab}
              onChange={(v) => setTab(v as typeof tab)}
              options={[
                { value: 'write', label: 'Tulis sendiri' },
                { value: 'photo', label: 'Dari foto' },
                { value: 'video', label: 'Dari video (Token AI)' },
              ]}
            />

            {tab === 'video' ? (
              <div className="banner banner-info">
                Fitur tiru gaya dari video referensi memakai saldo Token AI (fase lanjut). Untuk sekarang, pilih Tulis sendiri atau Dari foto secara gratis!
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 14 }}>
                  <div>
                    <label className="field-label">Nama gaya</label>
                    <input className="field" value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <SelectField
                    label="Dimensi"
                    value={look}
                    onChange={(v) => setLook(v as typeof look)}
                    options={[
                      { value: '2d', label: '2D' },
                      { value: '3d', label: '3D Semu' },
                    ]}
                  />
                </div>
                {tab === 'photo' && (
                  <div>
                    <label className="field-label">Upload foto referensi</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="field"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setDesc(`Referensi dari foto "${file.name}": gunakan pencahayaan natural, komposisi bersih, dan palet warna yang dipilih.`);
                        }
                      }}
                    />
                  </div>
                )}

                <div>
                  <label className="field-label">Deskripsi gaya visual</label>
                  <textarea className="textarea" value={desc} onChange={(e) => setDesc(e.target.value)} />
                </div>

                <div className="grid gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--website-ink)]">Palet 3 warna</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {PALETTE_PRESETS.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => {
                            setC1(preset.colors[0]);
                            setC2(preset.colors[1]);
                            setC3(preset.colors[2]);
                          }}
                          title={`Pakai preset ${preset.name}`}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)]/50 px-2 py-1 text-[11px] font-medium text-[var(--website-muted)] transition-colors hover:border-[var(--website-primary)]/60 hover:text-[var(--website-ink)]"
                        >
                          <span className="inline-flex items-center -space-x-1" aria-hidden="true">
                            {preset.colors.map((hex, idx) => (
                              <i
                                key={idx}
                                className="block size-2.5 rounded-full border border-white/70 dark:border-black/40"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </span>
                          <span>{preset.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mini 3-color preview strip */}
                  <div className="flex h-2 w-full overflow-hidden rounded-full border border-solid border-[var(--glass-border)]" aria-hidden="true">
                    <span className="flex-1" style={{ backgroundColor: c1 }} />
                    <span className="flex-1" style={{ backgroundColor: c2 }} />
                    <span className="flex-1" style={{ backgroundColor: c3 }} />
                  </div>

                  {/* 3 Interactive Swatch Pill/Cards */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {[
                      { role: 'Utama', value: c1, set: setC1 },
                      { role: 'Kedua', value: c2, set: setC2 },
                      { role: 'Aksen', value: c3, set: setC3 },
                    ].map((swatch) => (
                      <label
                        key={swatch.role}
                        className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-solid border-[var(--glass-border)] bg-[var(--website-elevated)]/40 p-2.5 transition-all hover:border-[var(--website-primary)]"
                      >
                        <span
                          className="size-7 shrink-0 rounded-lg border border-black/10 shadow-inner"
                          style={{ backgroundColor: swatch.value }}
                          aria-hidden="true"
                        />
                        <span className="grid min-w-0 flex-1 gap-0.5">
                          <span className="text-xs font-semibold text-[var(--website-ink)]">{swatch.role}</span>
                          <span className="font-mono text-[11px] uppercase text-[var(--website-muted)]">
                            {swatch.value}
                          </span>
                        </span>
                        <input
                          type="color"
                          className="sr-only"
                          value={swatch.value}
                          onChange={(e) => swatch.set(e.target.value)}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <SendToAiCard
                  title="Opsional: Racik gaya lebih detail lewat AI"
                  actionLabel="Simpan gaya dari jawaban AI"
                  prompt={buildCustomStylePrompt(name, desc, look, [c1, c2, c3])}
                  expectedFormatHint='{"label":"...","look":"2d","colors":["#FF6B1A","#FFC531","#0E7C7B"],"direction":"..."}'
                  byokProviders={byokProviders}
                  onParseResponse={(raw) => {
                    const parsed = parseCustomStyleResponse(raw);
                    saveCustomStyle(parsed);
                    pushToast(`Gaya "${parsed.label}" tersimpan!`, 'success');
                    onCreated(parsed);
                  }}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <span className="muted" style={{ fontSize: 12.5 }}>
                    Catatan: gaya custom bisa menghasilkan variasi render antar scene.
                  </span>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button type="button" className="btn-glass" onClick={onClose}>Batal</button>
                    <button type="button" className="btn-primary" onClick={handleSaveDirect}>Simpan gaya langsung</button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
