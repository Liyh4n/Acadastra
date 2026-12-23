import React, { useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { AlertCircle, GraduationCap, User, X } from 'lucide-react';
import { auth, db } from '../firebase.ts';
import { EDUCATION_LEVEL_GROUPS } from '../types.ts';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
  defaultEducationLevel?: string;
  onAuthComplete?: (educationLevel?: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signup',
  defaultEducationLevel = 'Grade 10',
  onAuthComplete,
}) => {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [educationLevel, setEducationLevel] = useState(defaultEducationLevel);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsSignUp(initialMode === 'signup');
      setError(null);
      if (defaultEducationLevel) {
        setEducationLevel(defaultEducationLevel);
      }
    }
  }, [isOpen, initialMode, defaultEducationLevel]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        if (!name.trim()) {
          throw new Error('Please enter your student name or nickname.');
        }
        if (!educationLevel) {
          throw new Error('Please select your grade or college level.');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }

        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        await updateProfile(cred.user, {
          displayName: name.trim(),
        });

        await setDoc(doc(db, 'users', cred.user.uid), {
          id: cred.user.uid,
          email: cred.user.email,
          displayName: name.trim(),
          educationLevel,
          createdAt: new Date().toISOString(),
        });

        onAuthComplete?.(educationLevel);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        onAuthComplete?.();
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please sign in instead.');
      } else if (
        err.code === 'auth/wrong-password' ||
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/invalid-credential'
      ) {
        setError('Invalid email or password. Please verify and try again.');
      } else {
        setError(err.message || 'Authentication error.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden transition-colors">
        <div className="p-6 pb-4 border-b border-[var(--border)] flex items-start justify-between gap-4">
          <div>
            <h3
              id="auth-modal-title"
              className="text-lg font-bold text-[var(--text)]"
            >
              {isSignUp ? 'Create Acadastra Account' : 'Sign In to Acadastra'}
            </h3>
            <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
              {isSignUp
                ? 'Choose your grade level so AI guides and quizzes match your class.'
                : 'Welcome back. Pick up right where you left off.'}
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
            {isSignUp && (
              <>
                <div>
                  <label
                    className="block text-xs font-semibold text-[var(--text)] mb-1.5"
                    htmlFor="auth-name"
                  >
                    Student Name or Nickname
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required={isSignUp}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jamie Reyes"
                    className="w-full px-3.5 py-2.5 text-sm bg-[var(--background)] text-[var(--text)] placeholder-[var(--muted)]/70 border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)]"
                  />
                </div>

                <div>
                  <label
                    className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)] mb-1.5"
                    htmlFor="auth-level"
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-[var(--primary)]" />
                    <span>Grade / Educational Level</span>
                  </label>
                  <select
                    id="auth-level"
                    required={isSignUp}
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
                    Used to adjust the difficulty of AI drills, study guides, and quizzes.
                  </p>
                </div>
              </>
            )}

            <div>
              <label
                className="block text-xs font-semibold text-[var(--text)] mb-1.5"
                htmlFor="auth-email"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.edu"
                className="w-full px-3.5 py-2.5 text-sm bg-[var(--background)] text-[var(--text)] placeholder-[var(--muted)]/70 border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                className="block text-xs font-semibold text-[var(--text)] mb-1.5"
                htmlFor="auth-password"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? 'At least 6 characters' : 'Enter your password'}
                className="w-full px-3.5 py-2.5 text-sm bg-[var(--background)] text-[var(--text)] placeholder-[var(--muted)]/70 border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              <span>{isSignUp ? 'Create My Account' : 'Sign In'}</span>
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-[var(--border)] text-center text-xs text-[var(--muted)]">
            {isSignUp ? (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    setError(null);
                  }}
                  className="font-semibold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  Sign In
                </button>
              </p>
            ) : (
              <p>
                Need an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    setError(null);
                  }}
                  className="font-semibold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  Create one now
                </button>
              </p>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-3 text-xs font-semibold text-[var(--text)] hover:text-[var(--primary)] bg-[var(--surface-subtle)] hover:bg-[var(--primary-light)] border border-[var(--border)] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <User className="w-3.5 h-3.5" />
              <span>Continue as Guest</span>
              <span className="text-[11px] text-[var(--muted)] font-normal">
                (No account or data input required)
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
