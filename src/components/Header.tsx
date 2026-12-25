import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Check,
  ClipboardEdit,
  ExternalLink,
  LayoutDashboard,
  ListTodo,
  Menu,
  Plus,
  RotateCcw,
  Share2,
  Timer,
  User,
  X,
} from 'lucide-react';
import { GEMINI_APP_URL, UserProfile, WorkspacePage } from '../types.ts';
import { ThemeToggle } from './ThemeToggle.tsx';
import { Theme } from '../useTheme.ts';
import { AcadastraLogo } from './AcadastraLogo.tsx';

interface AppShellNavProps {
  activePage: WorkspacePage;
  onSelectPage: (page: WorkspacePage) => void;
  onGoHome: () => void;
  onOpenScoreForm: () => void;
  onOpenReset: () => void;
  user: UserProfile | null;
  onOpenProfile: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: 'light' | 'dark';
  timerStatus?: { running: boolean; display: string } | null;
  pendingTaskCount: number;
}

const NAV_ITEMS: Array<{
  id: WorkspacePage;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'planner', label: 'Planner', icon: ListTodo },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'timer', label: 'Timer', icon: Timer },
  { id: 'scores', label: 'Scores', icon: ClipboardEdit },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
];

export const PAGE_TITLES: Record<WorkspacePage, { title: string; subtitle: string }> = {
  overview: {
    title: 'Overview',
    subtitle: 'Your schedule, recent progress, and next priorities.',
  },
  planner: {
    title: 'Planner',
    subtitle: 'Organize study tasks with due dates and estimated times.',
  },
  calendar: {
    title: 'Calendar',
    subtitle: 'Review your month and schedule tasks directly on any day.',
  },
  timer: {
    title: 'Timer',
    subtitle: 'Focus countdown or open-ended stopwatch for study sessions.',
  },
  scores: {
    title: 'Scores',
    subtitle: 'Log outputs, grade percentages, and track your computed grade.',
  },
  insights: {
    title: 'Insights',
    subtitle: 'Preview your computed grade, track subject trends, and plan what to review next.',
  },
};

export const AppShellNav: React.FC<AppShellNavProps> = ({
  activePage,
  onSelectPage,
  onGoHome,
  onOpenScoreForm,
  onOpenReset,
  user,
  onOpenProfile,
  theme,
  setTheme,
  resolvedTheme,
  timerStatus,
  pendingTaskCount,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleNav = (page: WorkspacePage) => {
    onSelectPage(page);
    setMobileOpen(false);
  };

  const handleShare = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(window.location.href)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {});
    }
  };

  return (
    <>
      {/* Desktop & Tablet Top Panel (md+) */}
      <header className="hidden md:block sticky top-0 z-30 h-14 bg-[var(--surface)]/95 backdrop-blur-sm border-b border-[var(--border)] transition-colors">
        <div className="max-w-6xl h-full mx-auto px-5 sm:px-8 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 text-[15px] font-bold tracking-tight text-[var(--primary)] hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
            title="Acadastra"
          >
            <AcadastraLogo className="w-6 h-6 shrink-0" />
            <span>Acadastra</span>
          </button>

          {/* Horizontal Navigation */}
          <nav
            className="flex items-center h-full gap-0.5 lg:gap-1"
            aria-label="Workspace navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              const showLiveTimer = item.id === 'timer' && timerStatus?.running;
              const showTaskCount = item.id === 'planner' && pendingTaskCount > 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative h-full px-2 lg:px-2.5 inline-flex items-center gap-1.5 text-[13px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[var(--primary)] font-semibold'
                      : 'text-[var(--muted)] hover:text-[var(--text)] font-medium'
                  }`}
                >
                  <span>{item.label}</span>
                  {showLiveTimer && (
                    <span className="font-mono text-[11px] font-semibold text-[var(--primary)] tabular-nums">
                      {timerStatus.display}
                    </span>
                  )}
                  {!showLiveTimer && showTaskCount && (
                    <span className="hidden lg:inline font-mono text-[11px] text-[var(--muted)] tabular-nums">
                      {pendingTaskCount}
                    </span>
                  )}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-1.5 bottom-0 h-[2px] bg-[var(--primary)] rounded-t-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            <a
              href={GEMINI_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="Open AI Studio"
              aria-label="Open AI Studio"
              className="p-1.5 lg:px-2 lg:py-1.5 rounded-md text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">AI Studio</span>
            </a>

            <button
              type="button"
              onClick={handleShare}
              title={copied ? 'Link copied' : 'Copy link'}
              aria-label={copied ? 'Link copied' : 'Copy link'}
              className="p-1.5 rounded-md text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer shrink-0"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[var(--success)]" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenReset}
              title="Reset workspace"
              aria-label="Reset workspace"
              className="p-1.5 rounded-md text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <ThemeToggle
              theme={theme}
              setTheme={setTheme}
              resolvedTheme={resolvedTheme}
              labelBreakpoint="xl"
            />

            <button
              type="button"
              onClick={onOpenProfile}
              title={
                user
                  ? `${user.displayName}${user.educationLevel ? ` · ${user.educationLevel}` : ''}`
                  : 'Add your name & educational level'
              }
              aria-label={
                user ? `Edit profile (${user.displayName})` : 'Add your name and educational level'
              }
              className="w-7 h-7 rounded-full bg-[var(--background)] border border-[var(--border)] hover:border-[var(--primary)]/50 text-[var(--text)] text-[11px] font-semibold inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {user ? (
                user.displayName.charAt(0).toUpperCase()
              ) : (
                <User className="w-3.5 h-3.5 text-[var(--muted)]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenScoreForm}
              className="px-2.5 lg:px-3 py-1.5 rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="lg:hidden">Log</span>
              <span className="hidden lg:inline">Log Output</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Header (< md) */}
      <header className="md:hidden sticky top-0 z-30 h-14 px-4 bg-[var(--surface)]/95 backdrop-blur-sm border-b border-[var(--border)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 text-[var(--text)] hover:bg-[var(--surface-subtle)] rounded-md cursor-pointer"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <AcadastraLogo className="w-5 h-5 text-[var(--primary)] shrink-0" />
          <span className="text-sm font-semibold text-[var(--text)] truncate">
            {PAGE_TITLES[activePage].title}
          </span>
          {timerStatus?.running && activePage !== 'timer' && (
            <button
              type="button"
              onClick={() => handleNav('timer')}
              className="font-mono text-[11px] font-semibold text-[var(--primary)] tabular-nums shrink-0 cursor-pointer"
            >
              {timerStatus.display}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenScoreForm}
          className="px-2.5 py-1.5 rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Log</span>
        </button>
      </header>

      {/* Mobile Slide-Over Sidebar Drawer (< md) */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[82vw] bg-[var(--sidebar)] border-r border-[var(--border)] h-full z-10 shadow-xl flex flex-col">
            {/* Brand */}
            <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border)] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onGoHome();
                }}
                className="inline-flex items-center gap-2 text-[15px] font-bold tracking-tight text-[var(--primary)] hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap"
              >
                <AcadastraLogo className="w-6 h-6 shrink-0" />
                <span>Acadastra</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1 text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Primary Action */}
            <div className="px-3 pt-4 pb-2">
              <button
                type="button"
                onClick={() => {
                  onOpenScoreForm();
                  setMobileOpen(false);
                }}
                className="w-full py-2 px-3 rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Output</span>
              </button>
            </div>

            {/* Pages */}
            <nav
              className="flex-1 px-2.5 py-2 space-y-0.5 overflow-y-auto"
              aria-label="Mobile navigation"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                const showLiveTimer = item.id === 'timer' && timerStatus?.running;
                const showTaskCount = item.id === 'planner' && pendingTaskCount > 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--primary-light)] text-[var(--primary)] font-semibold'
                        : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] font-medium'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[var(--primary)]' : 'opacity-75'
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>

                    {showLiveTimer && (
                      <span className="font-mono text-[11px] font-semibold text-[var(--primary)] tabular-nums shrink-0">
                        {timerStatus.display}
                      </span>
                    )}
                    {!showLiveTimer && showTaskCount && (
                      <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums shrink-0">
                        {pendingTaskCount}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="my-3 mx-2.5 border-t border-[var(--border)]" />

              <a
                href={GEMINI_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] transition-colors"
              >
                <ExternalLink className="w-4 h-4 opacity-75 shrink-0" />
                <span>AI Studio</span>
              </a>

              <button
                type="button"
                onClick={handleShare}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[var(--success)] shrink-0" />
                    <span className="text-[var(--success)]">Link copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 opacity-75 shrink-0" />
                    <span>Copy link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenReset();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 opacity-75 shrink-0" />
                <span>Reset workspace</span>
              </button>
            </nav>

            {/* Bottom Profile + Theme */}
            <div className="p-3 border-t border-[var(--border)] space-y-2.5 shrink-0">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-medium text-[var(--muted)]">
                  Appearance
                </span>
                <ThemeToggle
                  theme={theme}
                  setTheme={setTheme}
                  resolvedTheme={resolvedTheme}
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  onOpenProfile();
                  setMobileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2 py-2 rounded-md hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] text-[11px] font-semibold flex items-center justify-center shrink-0">
                  {user ? (
                    user.displayName.charAt(0).toUpperCase()
                  ) : (
                    <User className="w-3.5 h-3.5 text-[var(--muted)]" />
                  )}
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-xs font-semibold text-[var(--text)] truncate">
                    {user ? user.displayName : 'Set profile'}
                  </p>
                  <p className="text-[11px] text-[var(--muted)] truncate">
                    {user
                      ? user.educationLevel || 'Add educational level'
                      : 'Add name & level'}
                  </p>
                </div>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
