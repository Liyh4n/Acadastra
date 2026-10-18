import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signInAnonymously,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase.ts';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signup',
}) => {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }

        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, {
          displayName: name.trim(),
        });

        // Save profile in Firestore
        await setDoc(doc(db, 'users', cred.user.uid), {
          id: cred.user.uid,
          email: cred.user.email,
          displayName: name.trim(),
          createdAt: new Date().toISOString(),
        });
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please sign in instead.');
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Invalid email or password. Please verify and try again.');
      } else {
        setError(err.message || 'Authentication error.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async (demoName: string, demoEmail: string) => {
    setError(null);
    setLoading(true);
    try {
      // Sign in anonymously and update display name for instant preview without credentials friction
      const cred = await signInAnonymously(auth);
      await updateProfile(cred.user, {
        displayName: demoName,
      });
      await setDoc(doc(db, 'users', cred.user.uid), {
        id: cred.user.uid,
        email: demoEmail,
        displayName: demoName,
        createdAt: new Date().toISOString(),
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Demo account sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white border border-[#e2e7f0] rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-[#e2e7f0] flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#202b45]">
              {isSignUp ? 'Create Acadastra Account' : 'Sign In to Acadastra'}
            </h3>
            <p className="text-xs text-[#68738a] mt-0.5">
              {isSignUp
                ? 'Save your practice scores, track progress, and get AI study guides'
                : 'Welcome back! Access your personal academic trajectory'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#68738a] hover:text-[#202b45] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-[#202b45] mb-1.5" htmlFor="auth-name">
                  Student Name or Nickname
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required={isSignUp}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full px-3 py-2 text-sm border border-[#e2e7f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4169e1]/20 focus:border-[#4169e1]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#202b45] mb-1.5" htmlFor="auth-email">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.edu"
                className="w-full px-3 py-2 text-sm border border-[#e2e7f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4169e1]/20 focus:border-[#4169e1]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202b45] mb-1.5" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? 'At least 6 characters' : 'Enter your password'}
                className="w-full px-3 py-2 text-sm border border-[#e2e7f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4169e1]/20 focus:border-[#4169e1]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#4169e1] hover:bg-[#3457c5] rounded-lg transition-colors cursor-pointer shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              <span>{isSignUp ? 'Create My Account' : 'Sign In'}</span>
            </button>
          </form>

          {/* Toggle Sign Up / Sign In */}
          <div className="mt-4 pt-4 border-t border-[#e2e7f0] text-center text-xs text-[#68738a]">
            {isSignUp ? (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    setError(null);
                  }}
                  className="font-bold text-[#4169e1] hover:underline cursor-pointer"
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
                  className="font-bold text-[#4169e1] hover:underline cursor-pointer"
                >
                  Create one now
                </button>
              </p>
            )}
          </div>

          {/* 1-Click Fast Student Demo Accounts */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 text-center">
              Or Explore Instantly As Demo Student
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDemoSignIn('Alex Morgan', 'alex@acadastra.edu')}
                disabled={loading}
                className="py-1.5 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer text-center truncate"
              >
                Alex (STEM Focus)
              </button>
              <button
                type="button"
                onClick={() => handleDemoSignIn('Maya Lin', 'maya@acadastra.edu')}
                disabled={loading}
                className="py-1.5 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer text-center truncate"
              >
                Maya (Pre-Med)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
