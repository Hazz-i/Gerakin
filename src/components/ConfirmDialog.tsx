import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { LoaderCircle, X } from 'lucide-react';

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  cancelLabel?: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  destructive?: boolean;
  busy?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  cancelLabel = 'Batal',
  confirmLabel = 'Hapus',
  onConfirm,
  destructive = true,
  busy = false,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onOpenChange]);

  if (!open) return null;

  const dialog = (
    <div
      className="modal-overlay confirm-dialog-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onClick={() => {
        if (!busy) onOpenChange(false);
      }}
    >
      <div className="confirm-dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-dialog-head">
          <div className="confirm-dialog-copy">
            <h2 id="confirm-dialog-title">{title}</h2>
            <p id="confirm-dialog-desc">{description}</p>
          </div>
          {!busy && (
            <button
              type="button"
              className="confirm-dialog-close"
              aria-label="Tutup dialog"
              onClick={() => onOpenChange(false)}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="confirm-dialog-footer">
          <button
            type="button"
            className="btn-glass confirm-dialog-btn"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`${destructive ? 'btn-danger confirm-dialog-danger' : 'btn-primary'} confirm-dialog-btn`}
            disabled={busy}
            onClick={() => void onConfirm()}
          >
            {busy && <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />}
            <span>{busy ? `${confirmLabel}…` : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(dialog, document.body) : dialog;
};
