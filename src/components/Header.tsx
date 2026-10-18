import React, { useState } from 'react';
import { UserProfile } from '../types.ts';

interface HeaderProps {
  onOpenScoreForm: () => void;
  onOpenAiModal: () => void;
  user: UserProfile | null;
  onOpenAuth: (mode?: 'signin' | 'signup') => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenScoreForm,
  onOpenAiModal,
  user,
  onOpenAuth,
  onSignOut,
}) => {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#e2e7f0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="text-xl font-bold tracking-tight text-[#4169e1] whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
        >
          Acadastra
        </a>

        {/* Zone 2: Section Navigation */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#68738a]">
          <button
            onClick={() => scrollToSection('overview-section')}
            className="whitespace-nowrap shrink-0 hover:text-[#202b45] transition-colors cursor-pointer"
          >
            Overview
          </button>
          <button
            onClick={() => scrollToSection('trends-section')}
            className="whitespace-nowrap shrink-0 hover:text-[#202b45] transition-colors cursor-pointer"
          >
            Performance Trend
          </button>
          <button
            onClick={() => scrollToSection('guide-section')}
            className="whitespace-nowrap shrink-0 hover:text-[#202b45] transition-colors cursor-pointer"
          >
            Study Guide
          </button>
          <button
            onClick={() => scrollToSection('history-section')}
            className="whitespace-nowrap shrink-0 hover:text-[#202b45] transition-colors cursor-pointer"
          >
            Practice History
          </button>
        </nav>

        {/* Zone 3: Actions + User Profile / Sign In */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Gemini AI Trigger */}
          <button
            onClick={onOpenAiModal}
            className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 shadow-xs"
            title="Generate AI Study Guide or Practice Test with Gemini"
          >
            <span>✨</span>
            <span className="hidden sm:inline">AI Studio</span>
          </button>

          {/* Share Link */}
          <button
            onClick={handleShare}
            className="hidden sm:flex px-2.5 py-1.5 text-xs font-semibold text-[#4169e1] bg-[#edf2ff] hover:bg-[#dbe6ff] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer items-center gap-1"
            title="Copy shareable link to clipboard"
          >
            <span>{copied ? '✓ Copied' : 'Share'}</span>
          </button>

          {/* Record Score */}
          <button
            onClick={onOpenScoreForm}
            className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold text-white bg-[#4169e1] rounded-lg hover:bg-[#3457c5] transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer"
          >
            + Record
          </button>

          {/* User Account State */}
          <div className="border-l border-[#e2e7f0] pl-2 sm:pl-2.5 flex items-center">
            {user ? (
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full bg-blue-100 text-[#4169e1] font-bold text-xs flex items-center justify-center shrink-0 border border-blue-200"
                  title={user.email || user.displayName || 'Student Account'}
                >
                  {(user.displayName || user.email || 'S').charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left text-xs">
                  <span className="block font-semibold text-[#202b45] leading-tight truncate max-w-[100px]">
                    {user.displayName || 'Student'}
                  </span>
                  <button
                    onClick={onSignOut}
                    className="text-[10px] text-[#68738a] hover:text-red-600 transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
                <button
                  onClick={onSignOut}
                  className="md:hidden text-xs text-[#68738a] hover:text-red-600"
                  title="Sign Out"
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onOpenAuth('signin')}
                  className="px-2.5 py-1.5 text-xs font-semibold text-[#202b45] hover:text-[#4169e1] transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onOpenAuth('signup')}
                  className="px-2.5 py-1.5 text-xs font-bold text-white bg-[#202b45] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                >
                  Create Account
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile navigation row */}
      <div className="flex lg:hidden px-4 py-2 border-t border-[#e2e7f0] overflow-x-auto gap-4 text-xs font-medium text-[#68738a] bg-[#f9fafc]">
        <button
          onClick={() => scrollToSection('overview-section')}
          className="whitespace-nowrap hover:text-[#4169e1]"
        >
          Overview
        </button>
        <button
          onClick={onOpenAiModal}
          className="whitespace-nowrap text-[#4169e1] font-bold flex items-center gap-1"
        >
          <span>✨</span> AI Studio
        </button>
        <button
          onClick={() => scrollToSection('score-form-section')}
          className="whitespace-nowrap hover:text-[#4169e1]"
        >
          Record Score
        </button>
        <button
          onClick={() => scrollToSection('trends-section')}
          className="whitespace-nowrap hover:text-[#4169e1]"
        >
          Trend
        </button>
        <button
          onClick={() => scrollToSection('guide-section')}
          className="whitespace-nowrap hover:text-[#4169e1]"
        >
          Study Guide
        </button>
        <button
          onClick={() => scrollToSection('history-section')}
          className="whitespace-nowrap hover:text-[#4169e1]"
        >
          History
        </button>
      </div>
    </header>
  );
};
