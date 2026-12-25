import React, { useEffect, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';

interface ResetModalProps {
  isOpen: boolean;
  hasProfile: boolean;
  onClose: () => void;
  onConfirmReset: (includeProfile: boolean) => void;
}

export const ResetModal: React.FC<ResetModalProps> = ({
  isOpen,
  hasProfile,
  onClose,
  onConfirmReset,
}) => {
  const [includeProfile, setIncludeProfile] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setIncludeProfile(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm bg-[var(--surface)] border border-[var(--border)] rounded-lg shadow-xl overflow-hidden transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[var(--border)] flex items-start justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <RotateCcw className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5" />
            <div>
              <h3
                id="reset-modal-title"
                className="text-base font-semibold text-[var(--text)]"
              >
                Reset workspace?
              </h3>
              <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
                This clears all scheduled tasks, practice scores, and timed study sessions.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[var(--muted)] hover:text-[var(--text)] rounded-md transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {hasProfile && (
            <label className="flex items-center gap-2.5 text-xs text-[var(--text)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeProfile}
                onChange={(e) => setIncludeProfile(e.target.checked)}
                className="rounded border-[var(--border)] accent-[var(--danger)] cursor-pointer"
              />
              <span>Also remove my name &amp; educational level</span>
            </label>
          )}

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-[var(--text)] bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-subtle)] rounded-md transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirmReset(includeProfile);
                onClose();
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[var(--danger)] hover:opacity-90 rounded-md transition-opacity cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
