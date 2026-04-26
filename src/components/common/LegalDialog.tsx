import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { create } from 'zustand';
import { getLegalContent, type LegalKind } from '../../data/legal';
import type { LangCode } from '../../i18n';
import './LegalDialog.css';

interface LegalDialogState {
  kind: LegalKind | null;
  open: (k: LegalKind) => void;
  close: () => void;
}

export const useLegalDialog = create<LegalDialogState>((set) => ({
  kind: null,
  open: (kind) => set({ kind }),
  close: () => set({ kind: null }),
}));

export function LegalDialog() {
  const { t, i18n } = useTranslation();
  const kind = useLegalDialog((s) => s.kind);
  const close = useLegalDialog((s) => s.close);

  useEffect(() => {
    if (!kind) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [kind, close]);

  if (!kind) return null;
  const content = getLegalContent(kind, i18n.language as LangCode);

  return (
    <div className="legal-dialog__backdrop" onClick={close} role="presentation">
      <div
        className="legal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="legal-dialog__close"
          onClick={close}
          aria-label={t('detail.close')}
        >
          ✕
        </button>
        <header className="legal-dialog__header">
          <h2 id="legal-dialog-title" className="legal-dialog__title">
            {content.title}
          </h2>
          <span className="legal-dialog__effective">{content.effective}</span>
        </header>
        <div className="legal-dialog__body">{content.body}</div>
      </div>
    </div>
  );
}
