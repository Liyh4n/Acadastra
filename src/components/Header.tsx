import React, { useState } from 'react';
import { Check, Home, LogOut, Plus, Share2, Sparkles } from 'lucide-react';
import { UserProfile } from '../types.ts';
import { ThemeToggle } from './ThemeToggle.tsx';
import { Theme } from '../useTheme.ts';
import { AcadastraLogo } from './AcadastraLogo.tsx';

interface HeaderProps {
  onGoHome: () => void;
  onOpenScoreForm: () => void;
  onOpenAiModal: () => void;
  user: UserProfile | null;
  onOpenAuth: (mode?: 'signin' | 'signup') => void;
  onSignOut: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: 'light' | 'dark';
}

export const Header: React.FC<HeaderProps> = ({
  onGoHome,
  onOpenScoreForm,
  onOpenAiModal,
  user,
  onOpenAuth,
  onSignOut,
  theme,
  setTheme,
  resolvedTheme,
}) => {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2200);
        })
        .catch(() => {});
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[var(--surface)]/95 backdrop-blur-sm border-b border-[var(--border)] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Single-element brand wordmark (returns to Front Page) */}
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-2 text-xl font-bold tracking-tight text-[var(--primary)] whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity cursor-pointer"
          title="Back to Front Page"
        >
          <AcadastraLogo className="w-7 h-7 shrink-0" />
          <span>Acadastra</span>
        </button>

        {/* Zone 2: Clean single-line section navigation */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[var(--muted)]">
          <button
            type="button"
            onClick={onGoHome}
            className="whitespace-nowrap shrink-0 hover:text-[var(--text)] transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('overview-section')}
            className="whitespace-nowrap shrink-0 hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('trends-section')}
            className="whitespace-nowrap shrink-0 hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            Trends
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('guide-section')}
            className="whitespace-nowrap shrink-0 hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            Study Guide
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('history-section')}
            className="whitespace-nowrap shrink-0 hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            History
          </button>
        </nav>

        {/* Zone 3: Theme, Workspace Actions, Account */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle
            theme={theme}
            setTheme={setTheme}
            resolvedTheme={resolvedTheme}
          />

          <button
            type="button"
            onClick={onOpenAiModal}
            className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[var(--primary)] bg-[var(--primary-light)] hover:opacity-90 border border-[var(--border)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
            title="Open AI Study Guide and Practice Quiz Studio"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI Studio</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="hidden sm:inline-flex px-2.5 py-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5"
            title="Copy link"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenScoreForm}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record</span>
          </button>

          <div className="border-l border-[var(--border)] pl-2.5 ml-0.5 flex items-center">
            {user ? (
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full bg-[var(--primary-light)] text-[var(--primary)] font-bold text-xs flex items-center justify-center shrink-0 border border-[var(--border)]"
                  title={`${user.displayName || user.email}${user.educationLevel ? ` (${user.educationLevel})` : ''}`}
                >
                  {(user.displayName || user.email || 'S').charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left text-xs leading-tight">
                  <span className="block font-semibold text-[var(--text)] truncate max-w-[100px]">
                    {user.displayName || 'Student'}
                  </span>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="text-[11px] text-[var(--muted)] hover:text-[var(--danger)] transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="md:hidden p-1.5 text-[var(--muted)] hover:text-[var(--danger)] transition-colors cursor-pointer"
                  aria-label="Sign Out"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="px-2 py-1.5 text-xs font-medium text-[var(--text)] hover:text-[var(--primary)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="px-2.5 py-1.5 text-xs font-semibold text-[var(--surface)] bg-[var(--text)] hover:opacity-90 rounded-lg transition-opacity cursor-pointer whitespace-nowrap"
                >
                  Join
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <div className="flex lg:hidden px-4 py-2 border-t border-[var(--border)] overflow-x-auto gap-5 text-xs font-medium text-[var(--muted)] bg-[var(--surface-subtle)]">
        <button
          type="button"
          onClick={onGoHome}
          className="whitespace-nowrap hover:text-[var(--primary)] cursor-pointer"
        >
          Home
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('overview-section')}
          className="whitespace-nowrap hover:text-[var(--primary)] cursor-pointer"
        >
          Overview
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('score-form-section')}
          className="whitespace-nowrap hover:text-[var(--primary)] cursor-pointer"
        >
          Record Score
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('trends-section')}
          className="whitespace-nowrap hover:text-[var(--primary)] cursor-pointer"
        >
          Trends
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('guide-section')}
          className="whitespace-nowrap hover:text-[var(--primary)] cursor-pointer"
        >
          Study Guide
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('history-section')}
          className="whitespace-nowrap hover:text-[var(--primary)] cursor-pointer"
        >
          History
        </button>
      </div>
    </header>
  );
};
