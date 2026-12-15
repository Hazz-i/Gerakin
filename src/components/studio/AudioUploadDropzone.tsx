import React, { useRef, useState } from 'react';
import { FileAudio, RefreshCw, Trash2, Upload } from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';

interface AudioUploadDropzoneProps {
  audioUrl?: string;
  fileName?: string;
  onSelectFile: (file: File) => void;
  onRemoveAudio?: () => void;
}

export const AudioUploadDropzone: React.FC<AudioUploadDropzoneProps> = ({
  audioUrl,
  fileName,
  onSelectFile,
  onRemoveAudio,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pickedName, setPickedName] = useState<string>('');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const displayName = fileName || pickedName || (audioUrl ? 'Audio narasi terunggah' : '');

  const handleFile = (file?: File | null) => {
    if (!file) return;
    setPickedName(file.name);
    onSelectFile(file);
  };

  return (
    <div className="audio-dropzone-wrap">
      <label className="field-label">Upload file audio</label>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        className="sr-only"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {!audioUrl ? (
        <button
          type="button"
          className={`audio-dropzone-card ${dragging ? 'is-dragging' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
        >
          <span className="audio-dropzone-icon" aria-hidden="true">
            <Upload size={18} />
          </span>
          <span className="audio-dropzone-copy">
            <strong>Pilih atau seret file audio</strong>
            <small>Format MP3, WAV, atau M4A</small>
          </span>
        </button>
      ) : (
        <div className="audio-uploaded-card">
          <div className="audio-uploaded-top">
            <span className="audio-uploaded-icon" aria-hidden="true">
              <FileAudio size={16} />
            </span>
            <span className="audio-uploaded-meta">
              <strong title={displayName}>{displayName}</strong>
              <small>Siap disinkronkan dengan subtitle</small>
            </span>
          </div>

          <audio controls src={audioUrl} className="audio-uploaded-player" />

          <div className="audio-uploaded-actions">
            <button
              type="button"
              className="btn-glass studio-compact-btn flex-1 justify-center"
              onClick={() => inputRef.current?.click()}
            >
              <RefreshCw size={13} />
              <span>Ganti audio</span>
            </button>
            {onRemoveAudio && (
              <button
                type="button"
                className="btn-ghost audio-remove-btn"
                onClick={() => setConfirmDeleteOpen(true)}
                aria-label="Hapus audio"
                title="Hapus audio"
              >
                <Trash2 size={13} />
                <span>Hapus</span>
              </button>
            )}
          </div>
        </div>
      )}

      {onRemoveAudio && (
        <ConfirmDialog
          open={confirmDeleteOpen}
          onOpenChange={setConfirmDeleteOpen}
          title="Hapus file audio?"
          description={`Audio “${displayName || 'narasi'}” akan dilepas dari proyek ini.`}
          confirmLabel="Hapus"
          onConfirm={() => {
            setPickedName('');
            onRemoveAudio();
            setConfirmDeleteOpen(false);
          }}
        />
      )}
    </div>
  );
};
