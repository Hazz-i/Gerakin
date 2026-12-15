import React, { useRef } from 'react';
import { X } from 'lucide-react';
import { SelectField } from '@/components/ui/select';
import { ListRowsSkeleton } from '@/components/skeleton';
import { useGsapReveal } from '@/hooks/useGsapReveal';
import type { AccountInfo, SceneItem } from '@/types/gerakin';

interface StudioModalsProps {
  keysModalOpen: boolean;
  visibleKeys: AccountInfo['keys'];
  byokProvider: 'elevenlabs' | 'gemini';
  byokInput: string;
  onCloseKeys: () => void;
  onChangeByokProvider: (p: 'elevenlabs' | 'gemini') => void;
  onChangeByokInput: (v: string) => void;
  onSaveByokKey: () => void;
  onDeleteByokKey: (provider: string) => void;

  reviseModalOpen: boolean;
  selectedScene?: SceneItem;
  selectedSceneIdx: number;
  reviseFeedback: string;
  reviseRaw: string;
  reviseError: string;
  onCloseRevise: () => void;
  onChangeReviseFeedback: (v: string) => void;
  onChangeReviseRaw: (v: string) => void;
  onCopyRevisePrompt: () => void;
  onApplyRevise: () => void;

  codeEditorOpen: boolean;
  codeDraft: string;
  codeTestStatus: string;
  onCloseCodeEditor: () => void;
  onChangeCodeDraft: (v: string) => void;
  onTestCode: () => void;
  onSaveCode: () => void;

  feedbackOpen: boolean;
  feedbackKind: 'saran' | 'masalah' | 'lainnya';
  feedbackBody: string;
  onCloseFeedback: () => void;
  onChangeFeedbackKind: (k: 'saran' | 'masalah' | 'lainnya') => void;
  onChangeFeedbackBody: (v: string) => void;
  onSubmitFeedback: () => void;

  updatesOpen: boolean;
  updatesLoading: boolean;
  updatesList: Array<{ id: string; kind: string; title: string; body: string }>;
  onCloseUpdates: () => void;
}

const ModalCard: React.FC<{
  wide?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ wide, onClose, children }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(cardRef, { y: 14, duration: 0.24 });
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        ref={cardRef}
        className={`glass-thick modal-card ${wide ? 'wide' : ''}`}
        onClick={(e) => e.stopPropagation()}
        style={{ display: 'grid', gap: 12 }}
      >
        {children}
      </div>
    </div>
  );
};

export const StudioModals: React.FC<StudioModalsProps> = ({
  keysModalOpen,
  visibleKeys,
  byokProvider,
  byokInput,
  onCloseKeys,
  onChangeByokProvider,
  onChangeByokInput,
  onSaveByokKey,
  onDeleteByokKey,
  reviseModalOpen,
  selectedScene,
  selectedSceneIdx,
  reviseFeedback,
  reviseRaw,
  reviseError,
  onCloseRevise,
  onChangeReviseFeedback,
  onChangeReviseRaw,
  onCopyRevisePrompt,
  onApplyRevise,
  codeEditorOpen,
  codeDraft,
  codeTestStatus,
  onCloseCodeEditor,
  onChangeCodeDraft,
  onTestCode,
  onSaveCode,
  feedbackOpen,
  feedbackKind,
  feedbackBody,
  onCloseFeedback,
  onChangeFeedbackKind,
  onChangeFeedbackBody,
  onSubmitFeedback,
  updatesOpen,
  updatesLoading,
  updatesList,
  onCloseUpdates,
}) => (
  <>
    {keysModalOpen && (
      <ModalCard onClose={onCloseKeys}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="font-display" style={{ margin: 0 }}>
            API Key Sendiri (BYOK)
          </h2>
          <button type="button" className="modal-close-btn" aria-label="Tutup" onClick={onCloseKeys}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>
          Key kamu dienkripsi AES-256-GCM dengan kunci per-user. Admin hanya melihat 4 digit terakhir dan tidak
          pernah bisa membaca key aslimu.
        </p>
        {visibleKeys.map((k) => (
          <div
            key={k.provider}
            className="glass-flat"
            style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <span className="font-mono">
              {k.provider.toUpperCase()}: ••••{k.last4}
            </span>
            <button
              type="button"
              className="btn-danger"
              style={{ minHeight: 32, padding: '4px 10px' }}
              onClick={() => onDeleteByokKey(k.provider)}
            >
              Hapus
            </button>
          </div>
        ))}
        <SelectField
          label="Penyedia API"
          value={byokProvider}
          onChange={(v) => onChangeByokProvider(v as 'elevenlabs' | 'gemini')}
          options={[
            { value: 'gemini', label: 'Gemini' },
            { value: 'elevenlabs', label: 'ElevenLabs' },
          ]}
        />
        <input
          type="password"
          className="field"
          placeholder={byokProvider === 'elevenlabs' ? 'API key ElevenLabs' : 'API key Gemini'}
          value={byokInput}
          onChange={(e) => onChangeByokInput(e.target.value)}
        />
        <button type="button" className="btn-primary" onClick={onSaveByokKey}>
          Simpan Terenkripsi
        </button>
      </ModalCard>
    )}

    {reviseModalOpen && selectedScene && (
      <ModalCard wide onClose={onCloseRevise}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="font-display" style={{ margin: 0 }}>
            {selectedScene.codeError
              ? `Perbaiki Adegan ${selectedSceneIdx + 1}`
              : `Revisi Adegan ${selectedSceneIdx + 1}`}
          </h2>
          <button type="button" className="modal-close-btn" aria-label="Tutup" onClick={onCloseRevise}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <label className="field-label">
          Catatan perbaikan / revisi untuk AI
          <input
            className="field"
            placeholder="contoh: objek lebih besar, tambah animasi membal"
            value={reviseFeedback}
            onChange={(e) => onChangeReviseFeedback(e.target.value)}
          />
        </label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn-glass" onClick={onCopyRevisePrompt}>
            Salin prompt revisi
          </button>
        </div>
        <textarea
          className="textarea font-mono"
          style={{ minHeight: 170, fontSize: 12.5 }}
          placeholder="Tempel jawaban AI (blok ```js) di sini…"
          value={reviseRaw}
          onChange={(e) => onChangeReviseRaw(e.target.value)}
        />
        {reviseError && <div className="banner banner-warn">{reviseError}</div>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn-primary" onClick={onApplyRevise}>
            Terapkan Revisi
          </button>
        </div>
      </ModalCard>
    )}

    {codeEditorOpen && selectedScene && (
      <ModalCard wide onClose={onCloseCodeEditor}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="font-display" style={{ margin: 0 }}>
            Edit Kode Scene {selectedSceneIdx + 1}
          </h2>
          <button type="button" className="modal-close-btn" aria-label="Tutup" onClick={onCloseCodeEditor}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <textarea
          className="textarea font-mono"
          style={{ minHeight: 240, fontSize: 13 }}
          value={codeDraft}
          onChange={(e) => onChangeCodeDraft(e.target.value)}
        />
        {codeTestStatus && <div className="banner banner-info">{codeTestStatus}</div>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn-glass" onClick={onTestCode}>
            Uji di Sandbox
          </button>
          <button type="button" className="btn-primary" onClick={onSaveCode}>
            Simpan Kode
          </button>
        </div>
      </ModalCard>
    )}

    {feedbackOpen && (
      <ModalCard onClose={onCloseFeedback}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="font-display" style={{ margin: 0 }}>
            Kirim Feedback
          </h2>
          <button type="button" className="modal-close-btn" aria-label="Tutup" onClick={onCloseFeedback}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <SelectField
          label="Jenis masukan"
          value={feedbackKind}
          onChange={(v) => onChangeFeedbackKind(v as 'saran' | 'masalah' | 'lainnya')}
          options={[
            { value: 'saran', label: 'Saran' },
            { value: 'masalah', label: 'Masalah' },
            { value: 'lainnya', label: 'Lainnya' },
          ]}
        />
        <textarea
          className="textarea"
          placeholder="Ceritakan saran atau kendalamu…"
          value={feedbackBody}
          onChange={(e) => onChangeFeedbackBody(e.target.value)}
        />
        <button type="button" className="btn-primary" onClick={onSubmitFeedback}>
          Kirim Feedback
        </button>
      </ModalCard>
    )}

    {updatesOpen && (
      <ModalCard onClose={onCloseUpdates}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="font-display" style={{ margin: 0 }}>
            Riwayat Update
          </h2>
          <button type="button" className="modal-close-btn" aria-label="Tutup" onClick={onCloseUpdates}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {updatesLoading ? (
          <ListRowsSkeleton count={3} />
        ) : (
          updatesList.map((u) => (
            <div key={u.id} className="glass-flat" style={{ padding: 14 }}>
              <span className="badge badge-gerak" style={{ marginBottom: 6 }}>
                {u.kind}
              </span>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{u.title}</div>
              <div className="muted" style={{ fontSize: 13.5 }}>
                {u.body}
              </div>
            </div>
          ))
        )}
      </ModalCard>
    )}
  </>
);
