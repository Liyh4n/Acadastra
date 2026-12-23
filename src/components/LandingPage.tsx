import React from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  GraduationCap,
  LineChart,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle.tsx';
import { Theme } from '../useTheme.ts';
import { UserProfile } from '../types.ts';
import { AcadastraLogo } from './AcadastraLogo.tsx';
import { CreatorCredit } from './CreatorCredit.tsx';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  user: UserProfile | null;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: 'light' | 'dark';
}

const STEPS = [
  {
    number: '01',
    title: 'Set your grade level',
    description:
      'Pick Grade 1 to 4th Year College when signing up—or jump straight in as a guest.',
    icon: UserCheck,
  },
  {
    number: '02',
    title: 'Log or scan any score',
    description:
      'Enter a quiz or upload a photo from any subject—math, science, English, history, and more.',
    icon: Camera,
  },
  {
    number: '03',
    title: 'Spot real weak areas',
    description:
      'Check your trend chart and prioritized study list to see what needs review first.',
    icon: LineChart,
  },
  {
    number: '04',
    title: 'Practice with Gemini AI',
    description:
      'Generate level-matched study guides, drills, and quizzes on any topic, then save your new score.',
    icon: Sparkles,
  },
];

const LEVEL_TIERS = [
  {
    group: 'Elementary',
    range: 'Grade 1 – Grade 6',
    detail: 'Clear, friendly wording with concrete examples and foundational arithmetic or reading practice.',
  },
  {
    group: 'Junior High',
    range: 'Grade 7 – Grade 10',
    detail: 'Structured step-by-step problem solving across algebra, science, and core high school subjects.',
  },
  {
    group: 'Senior High',
    range: 'Grade 11 – Grade 12',
    detail: 'Exam-focused review with multi-step reasoning, formulas, and concept connections.',
  },
  {
    group: 'College',
    range: '1st – 4th Year College',
    detail: 'University-level rigor featuring derivations, deeper analysis, and higher-order challenges.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterApp,
  onOpenAuth,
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
      {/* Top Bar — clean 3-zone contract */}
      <header className="sticky top-0 z-30 bg-[var(--surface)]/95 backdrop-blur-sm border-b border-[var(--border)] transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-xl font-bold tracking-tight text-[var(--primary)] whitespace-nowrap shrink-0"
          >
            <AcadastraLogo className="w-7 h-7 shrink-0" />
            <span>Acadastra</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--muted)]">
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
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollTo('grade-levels')}
              className="hover:text-[var(--text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Grade Levels
            </button>
            {!user && (
              <button
                type="button"
                onClick={() => onOpenAuth('signin')}
                className="hover:text-[var(--text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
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
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <span>Open App</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section (clean typographic layout without photo) */}
        <section
          id="about-acadastra"
          className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-14 sm:pt-20 sm:pb-20"
        >
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
            <AcadastraLogo className="w-16 h-16 sm:w-20 sm:h-20 text-[var(--primary)] mb-5" />

            <p className="text-xs font-semibold text-[var(--primary)] tracking-wide mb-3">
              Academic progress &amp; guided study
            </p>

            <h1
              className="font-bold tracking-tight text-[var(--text)] leading-[1.08] mb-5"
              style={{
                fontSize: 'clamp(2.25rem, 4.4vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              Turn practice scores into a clear study plan.
            </h1>

            <p className="text-base sm:text-[17px] leading-relaxed text-[var(--muted)] max-w-[62ch] mb-9">
              Acadastra helps you improve your grades by turning your practice
              scores into a clear study plan. Track every quiz or activity
              across subjects to spot real weak areas—not just one-off
              mistakes. Instead of vague advice, Acadastra shows you exactly
              what to review next and why, backed by your own progress data.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={onEnterApp}
                className="px-6 py-3 text-sm font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Proceed to Main Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={onEnterApp}
                  className="text-sm font-semibold text-[var(--text)] hover:text-[var(--primary)] transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>
                    Signed in as {user.displayName || user.email}
                    {user.educationLevel ? ` · ${user.educationLevel}` : ''}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="px-5 py-3 text-sm font-semibold text-[var(--text)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)]/50 hover:text-[var(--primary)] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Create Account
                </button>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--border)] w-full flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[var(--muted)]">
              <span>Grade 1 to 4th Year College</span>
              <span aria-hidden="true">·</span>
              <span>Guest mode available</span>
            </div>
          </div>

          {/* Full-width quiet summary row below the hero */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 border-t border-b border-[var(--border)] divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
            <div className="py-6 md:pr-8">
              <p className="text-xs font-medium text-[var(--muted)] mb-1">
                Every subject covered
              </p>
              <p className="text-lg font-semibold text-[var(--text)]">
                Math, science, English, history, languages &amp; more
              </p>
            </div>
            <div className="py-6 md:pl-8">
              <p className="text-xs font-medium text-[var(--muted)] mb-1">
                Adaptive difficulty
              </p>
              <p className="text-lg font-semibold text-[var(--text)]">
                16 levels from Grade 1 to 4th Year College
              </p>
            </div>
          </div>
        </section>

        {/* How to Use */}
        <section
          id="how-it-works"
          className="bg-[var(--surface)] border-t border-b border-[var(--border)] transition-colors"
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
            <div className="mb-8">
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] mb-2"
                style={{ textWrap: 'balance' }}
              >
                How to use Acadastra
              </h2>
              <p className="text-sm sm:text-base text-[var(--muted)]">
                Four quick steps for any class or topic.
              </p>
            </div>

            <ol className="max-w-3xl divide-y divide-[var(--border)] border-t border-[var(--border)]">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.number}
                    className="flex items-start gap-4 sm:gap-6 py-5 sm:py-6"
                  >
                    <div className="flex items-center gap-2.5 shrink-0 pt-0.5 text-[var(--primary)]">
                      <span className="font-mono text-xs font-semibold tabular-nums w-6">
                        {step.number}
                      </span>
                      <span className="w-9 h-9 rounded-lg bg-[var(--primary-light)] flex items-center justify-center">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-base font-semibold text-[var(--text)] leading-snug">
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

            <div className="pt-6 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[var(--muted)] inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                <span>Works with any subject using Gemini AI.</span>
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

        {/* Grade & Educational Levels */}
        <section
          id="grade-levels"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[var(--primary)] tracking-wide mb-2">
                Built for your stage
              </p>
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] mb-4"
                style={{ textWrap: 'balance' }}
              >
                One study companion from Grade 1 to 4th Year College
              </h2>
              <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed mb-6">
                When you sign up, choose your current grade or college year.
                Acadastra passes that level to its AI tutor so every practice
                drill, study guide, quiz question, and paper scan matches your
                classroom challenge.
              </p>
              <div className="flex flex-wrap gap-3">
                {!user && (
                  <button
                    type="button"
                    onClick={() => onOpenAuth('signup')}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Sign Up with Grade Level</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onEnterApp}
                  className="px-5 py-2.5 text-sm font-semibold text-[var(--text)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)]/50 hover:text-[var(--primary)] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Open Main Page
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8 pt-2">
              {LEVEL_TIERS.map((tier) => (
                <div
                  key={tier.group}
                  className="pb-6 border-b border-[var(--border)]"
                >
                  <p className="text-xs font-mono font-medium text-[var(--primary)] mb-1">
                    {tier.range}
                  </p>
                  <h3 className="text-base font-semibold text-[var(--text)] mb-2">
                    {tier.group}
                  </h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {tier.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[var(--surface)] border-t border-[var(--border)] py-6 transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--muted)]">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <span className="font-medium text-[var(--text)]">
              Acadastra
            </span>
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
              How It Works
            </button>
            <button
              type="button"
              onClick={onEnterApp}
              className="hover:text-[var(--text)] transition-colors cursor-pointer"
            >
              Main Workspace
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
