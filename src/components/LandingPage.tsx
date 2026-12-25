import React from 'react';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardEdit,
  LineChart,
  Timer,
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle.tsx';
import { Theme } from '../useTheme.ts';
import { UserProfile } from '../types.ts';
import { AcadastraLogo } from './AcadastraLogo.tsx';
import { CreatorCredit } from './CreatorCredit.tsx';

interface LandingPageProps {
  onEnterApp: () => void;
  onTrySample: () => void;
  onOpenProfile: () => void;
  user: UserProfile | null;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: 'light' | 'dark';
}

const STEPS = [
  {
    number: '01',
    title: 'Plan your study tasks',
    description:
      'Add subjects, due dates, priorities, and time estimates in the Planner, or drop tasks directly onto any day in the Calendar.',
    icon: CalendarCheck,
  },
  {
    number: '02',
    title: 'Focus with the study timer',
    description:
      'Start a countdown session or an open-ended stopwatch. Your timer keeps running while you switch between pages.',
    icon: Timer,
  },
  {
    number: '03',
    title: 'Log outputs & grade weights',
    description:
      'Record your score, total items, grade percentage, time spent, and date for every quiz, project, or output.',
    icon: ClipboardEdit,
  },
  {
    number: '04',
    title: 'Review trends & focus areas',
    description:
      'Check subject accuracy charts and prioritized topics in Insights—and jump straight to Gemini AI when you need a practice test.',
    icon: LineChart,
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterApp,
  onTrySample,
  onOpenProfile,
  user,
  theme,
  setTheme,
  resolvedTheme,
}) => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--text)] transition-colors duration-200">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[var(--background)]/95 backdrop-blur-sm border-b border-[var(--border)] transition-colors">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-[var(--primary)] whitespace-nowrap shrink-0"
          >
            <AcadastraLogo className="w-6 h-6 shrink-0" />
            <span>Acadastra</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[var(--muted)]">
            <button
              type="button"
              onClick={() => scrollTo('about-acadastra')}
              className="hover:text-[var(--text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => scrollTo('how-it-works')}
              className="hover:text-[var(--text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How it works
            </button>
            {!user && (
              <button
                type="button"
                onClick={onOpenProfile}
                className="hover:text-[var(--text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Set profile
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle
              theme={theme}
              setTheme={setTheme}
              resolvedTheme={resolvedTheme}
            />
            <button
              type="button"
              onClick={onEnterApp}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Open App</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section
          id="about-acadastra"
          className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 pb-12 sm:pt-24 sm:pb-20"
        >
          <div className="max-w-2xl mx-auto text-center flex flex-col items-center">
            <AcadastraLogo className="w-12 h-12 sm:w-16 sm:h-16 text-[var(--primary)] mb-5 sm:mb-6" />

            <p className="text-xs font-medium text-[var(--primary)] tracking-wide mb-2.5 sm:mb-3">
              Personal study planner
            </p>

            <h1
              className="font-bold tracking-tight text-[var(--text)] leading-[1.08] mb-4 sm:mb-5"
              style={{
                fontSize: 'clamp(2rem, 4.3vw, 3.4rem)',
                textWrap: 'balance',
              }}
            >
              Plan smarter. Master every subject.
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-[var(--muted)] max-w-[56ch] mb-7 sm:mb-8">
              Acadastra brings your study tasks, calendar, focus timer, practice
              scores, and subject trends together in one calm workspace. Know
              what to study next and walk into every exam prepared.
            </p>

            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onEnterApp}
                className="justify-center px-5 py-3 sm:py-2.5 text-sm font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-md transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Open workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenProfile}
                className="justify-center px-5 py-3 sm:py-2.5 text-sm font-medium text-[var(--primary)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary-light)]/60 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                {user
                  ? `${user.displayName}${user.educationLevel ? ` · ${user.educationLevel}` : ''}`
                  : 'Set your name & level'}
              </button>
            </div>

            <button
              type="button"
              onClick={onTrySample}
              className="mt-4 text-xs font-medium text-[var(--muted)] hover:text-[var(--primary)] transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              <span>Try sample data first</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Quiet flat summary strip */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 border-t border-b border-[var(--border)] divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
            <div className="py-5 md:pr-6">
              <p className="text-xs font-medium text-[var(--muted)] mb-1">
                Schedule &amp; focus
              </p>
              <p className="text-sm font-semibold text-[var(--text)]">
                Task planner, monthly calendar, and built-in study timer
              </p>
            </div>
            <div className="py-5 md:px-6">
              <p className="text-xs font-medium text-[var(--muted)] mb-1">
                Score tracking
              </p>
              <p className="text-sm font-semibold text-[var(--text)]">
                Log outputs with grade percentages and automatic computation
              </p>
            </div>
            <div className="py-5 md:pl-6">
              <p className="text-xs font-medium text-[var(--muted)] mb-1">
                Clear priorities
              </p>
              <p className="text-sm font-semibold text-[var(--text)]">
                Subject trend charts and focused recommendations
              </p>
            </div>
          </div>
        </section>

        {/* How to Use Acadastra — centered vertical stack */}
        <section
          id="how-it-works"
          className="bg-[var(--surface)] border-t border-[var(--border)] transition-colors"
        >
          <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <div className="mb-8">
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] mb-2"
                style={{ textWrap: 'balance' }}
              >
                How to use Acadastra
              </h2>
              <p className="text-sm text-[var(--muted)]">
                Four straightforward steps for any subject or exam.
              </p>
            </div>

            <ol className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.number}
                    className="flex items-start gap-4 sm:gap-6 py-5 sm:py-6"
                  >
                    <div className="flex items-center gap-3 shrink-0 pt-0.5 text-[var(--primary)]">
                      <span className="font-mono text-xs font-semibold tabular-nums w-5">
                        {step.number}
                      </span>
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-[15px] font-semibold text-[var(--text)] leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-sm text-[var(--muted)] leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="pt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-[var(--muted)] inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                <span>Everything you need to keep your study weeks calm and structured.</span>
              </p>
              <button
                type="button"
                onClick={onEnterApp}
                className="text-sm font-semibold text-[var(--primary)] hover:underline cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>Open workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[var(--background)] border-t border-[var(--border)] py-6 transition-colors">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--muted)]">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
            <span className="font-semibold text-[var(--primary)]">Acadastra</span>
            <span aria-hidden="true" className="hidden sm:inline text-[var(--border)]">
              ·
            </span>
            <CreatorCredit />
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => scrollTo('how-it-works')}
              className="hover:text-[var(--text)] transition-colors cursor-pointer"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={onEnterApp}
              className="hover:text-[var(--text)] transition-colors cursor-pointer"
            >
              Open workspace
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
