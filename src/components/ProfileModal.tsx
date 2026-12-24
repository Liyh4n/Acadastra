import React, { useState, useEffect } from 'react';
import { AlertCircle, GraduationCap, User, X } from 'lucide-react';
import { EDUCATION_LEVEL_OPTIONS, UserProfile } from '../types.ts';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: UserProfile | null;
  onSaveProfile: (profile: UserProfile) => void;
  onClearProfile?: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onSaveProfile,
  onClearProfile,
}) => {
  const [name, setName] = useState('');
  const [educationLevel, setEducationLevel] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(currentProfile?.displayName || '');
      setEducationLevel(currentProfile?.educationLevel || '');
      setError(null);
    }
  }, [isOpen, currentProfile]);

  if (!isOpen) return null;

  const isEditing = Boolean(currentProfile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name or nickname.');
      return;
    }

    onSaveProfile({
      displayName: trimmed,
      educationLevel: educationLevel || undefined,
      createdAt: currentProfile?.createdAt || new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="relative w-full max-w-sm bg-[var(--surface)] border border-[var(--border)] rounded-lg shadow-xl overflow-hidden transition-colors">
        <div className="px-5 py-4 border-b border-[var(--border)] flex items-start justify-between gap-4">
          <div>
            <h3
              id="profile-modal-title"
              className="text-base font-semibold text-[var(--text)]"
            >
              {isEditing ? 'Edit profile' : 'Personalize your planner'}
            </h3>
            <p className="text-xs text-[var(--muted)] mt-0.5 leading-relaxed">
              Add your name and educational level to tailor your workspace and practice test prompts.
            </p>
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

        <div className="p-5">
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-red-700 dark:text-red-300 text-xs rounded-md flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                className="flex items-center gap-1.5 text-xs font-medium text-[var(--text)] mb-1.5"
                htmlFor="profile-name"
              >
                <User className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>Name or nickname</span>
              </label>
              <input
                id="profile-name"
                type="text"
                required
                autoFocus
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jamie Reyes"
                className="w-full px-3 py-2 text-sm bg-[var(--background)] text-[var(--text)] placeholder-[var(--muted)]/70 border border-[var(--border)] rounded-md focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                className="flex items-center gap-1.5 text-xs font-medium text-[var(--text)] mb-1.5"
                htmlFor="profile-education-level"
              >
                <GraduationCap className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>Educational level</span>
              </label>
              <select
                id="profile-education-level"
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[var(--background)] text-[var(--text)] border border-[var(--border)] rounded-md focus:outline-none focus:border-[var(--primary)] cursor-pointer"
              >
                <option value="">Choose educational level (optional)</option>
                {EDUCATION_LEVEL_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[var(--muted)] mt-1">
                Helps match copied practice test prompts to your study level.
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-2 px-4 text-sm font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-md transition-colors cursor-pointer"
            >
              {isEditing ? 'Save changes' : 'Save & continue'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-[var(--border)] flex items-center justify-between gap-3">
            {isEditing && onClearProfile ? (
              <button
                type="button"
                onClick={() => {
                  onClearProfile();
                  onClose();
                }}
                className="text-xs font-medium text-[var(--muted)] hover:text-[var(--danger)] transition-colors cursor-pointer"
              >
                Remove profile
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={onClose}
              className="text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
            >
              {isEditing ? 'Cancel' : 'Skip for now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
