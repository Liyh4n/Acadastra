import React, { useState, useEffect } from 'react';
import { AlertCircle, GraduationCap, HardDrive, User, X } from 'lucide-react';
import { EDUCATION_LEVEL_GROUPS, UserProfile } from '../types.ts';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: UserProfile | null;
  defaultEducationLevel?: string;
  onSaveProfile: (profile: UserProfile) => void;
  onClearProfile?: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  defaultEducationLevel = 'Grade 10',
  onSaveProfile,
  onClearProfile,
}) => {
  const [name, setName] = useState('');
  const [educationLevel, setEducationLevel] = useState(defaultEducationLevel);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(currentProfile?.displayName || '');
      setEducationLevel(
        currentProfile?.educationLevel || defaultEducationLevel || 'Grade 10'
      );
      setError(null);
    }
  }, [isOpen, currentProfile, defaultEducationLevel]);

  if (!isOpen) return null;

  const isEditing = Boolean(currentProfile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name or nickname.');
      return;
    }
    if (!educationLevel) {
      setError('Please select your grade or college level.');
      return;
    }

    onSaveProfile({
      displayName: trimmed,
      educationLevel,
      createdAt: currentProfile?.createdAt || new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="relative w-full max-w-md bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden transition-colors">
        <div className="p-6 pb-4 border-b border-[var(--border)] flex items-start justify-between gap-4">
          <div>
            <h3
              id="profile-modal-title"
              className="text-lg font-bold text-[var(--text)]"
            >
              {isEditing ? 'Edit Your Profile' : 'Set Up Your Profile'}
            </h3>
            <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
              Just your name and grade level—no email, password, or sign-up
              needed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] rounded-lg transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-red-700 dark:text-red-300 text-xs rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)] mb-1.5"
                htmlFor="profile-name"
              >
                <User className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>Name or Nickname</span>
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
                className="w-full px-3.5 py-2.5 text-sm bg-[var(--background)] text-[var(--text)] placeholder-[var(--muted)]/70 border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)] mb-1.5"
                htmlFor="profile-level"
              >
                <GraduationCap className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>Grade / Educational Level</span>
              </label>
              <select
                id="profile-level"
                required
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[var(--background)] text-[var(--text)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)] cursor-pointer"
              >
                {EDUCATION_LEVEL_GROUPS.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.levels.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <p className="text-[11px] text-[var(--muted)] mt-1">
                Used to match AI study guides, drills, and quizzes to your level.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] flex items-start gap-2.5 text-[11px] text-[var(--muted)] leading-relaxed">
              <HardDrive className="w-3.5 h-3.5 text-[var(--primary)] shrink-0 mt-0.5" />
              <span>
                Your profile and score history are saved privately on this
                device only.
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors cursor-pointer"
            >
              {isEditing ? 'Save Changes' : 'Save & Open Workspace'}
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
                Remove profile name
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-semibold text-[var(--text)] hover:text-[var(--primary)] bg-[var(--surface-subtle)] hover:bg-[var(--primary-light)] border border-[var(--border)] rounded-lg transition-colors cursor-pointer"
            >
              {isEditing ? 'Cancel' : 'Skip for now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
