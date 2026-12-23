import React, { useState, useEffect, useCallback } from 'react';
import { GraduationCap, Pencil, User as UserIcon } from 'lucide-react';
import { LandingPage } from './components/LandingPage.tsx';
import { Header } from './components/Header.tsx';
import { AcademicOverview } from './components/AcademicOverview.tsx';
import { ScoreForm } from './components/ScoreForm.tsx';
import { PerformanceTrendChart } from './components/PerformanceTrendChart.tsx';
import { StudyGuide } from './components/StudyGuide.tsx';
import { PracticeHistory } from './components/PracticeHistory.tsx';
import { ProfileModal } from './components/ProfileModal.tsx';
import { GeminiStudyModal } from './components/GeminiStudyModal.tsx';
import { CreatorCredit } from './components/CreatorCredit.tsx';
import { LoadingScreen } from './components/LoadingScreen.tsx';
import {
  EDUCATION_LEVEL_GROUPS,
  ScoreEntry,
  TopicHistory,
  UserProfile,
} from './types.ts';
import { analyzeScore, analyzeHistory } from './analysis.ts';
import { useTheme } from './useTheme.ts';

const PROFILE_KEY = 'acadastra_profile';
const SCORES_KEY = 'acadastra_scores';
const LEVEL_KEY = 'acadastra_guest_level';

function readStoredProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (
      typeof parsed.displayName === 'string' &&
      parsed.displayName.trim() &&
      typeof parsed.educationLevel === 'string' &&
      parsed.educationLevel.trim()
    ) {
      return {
        displayName: parsed.displayName.trim(),
        educationLevel: parsed.educationLevel,
        createdAt: parsed.createdAt || new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function readStoredScores(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredScores(nextScores: ScoreEntry[]) {
  try {
    localStorage.setItem(SCORES_KEY, JSON.stringify(nextScores));
  } catch {
    // Ignore storage quota errors
  }
}

function createSampleScores(): ScoreEntry[] {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: 'sample-1',
      subject: 'Mathematics',
      topic: 'Polynomial Equations',
      score: 5,
      total: 10,
      percentage: 50,
      date: new Date(now - day * 6).toISOString(),
    },
    {
      id: 'sample-2',
      subject: 'Mathematics',
      topic: 'Polynomial Equations',
      score: 7,
      total: 10,
      percentage: 70,
      date: new Date(now - day * 4).toISOString(),
    },
    {
      id: 'sample-3',
      subject: 'Mathematics',
      topic: 'Polynomial Equations',
      score: 9,
      total: 10,
      percentage: 90,
      date: new Date(now - day * 2).toISOString(),
    },
    {
      id: 'sample-4',
      subject: 'Physics',
      topic: 'Kinematics',
      score: 9,
      total: 10,
      percentage: 90,
      date: new Date(now - day * 5).toISOString(),
    },
    {
      id: 'sample-5',
      subject: 'Physics',
      topic: 'Kinematics',
      score: 6,
      total: 10,
      percentage: 60,
      date: new Date(now - day * 3).toISOString(),
    },
    {
      id: 'sample-6',
      subject: 'Chemistry',
      topic: 'Organic Reactions',
      score: 4,
      total: 10,
      percentage: 40,
      date: new Date(now - day * 1.5).toISOString(),
    },
    {
      id: 'sample-7',
      subject: 'English',
      topic: 'Reading Comprehension',
      score: 8,
      total: 10,
      percentage: 80,
      date: new Date(now - day * 0.5).toISOString(),
    },
  ];
}

export default function App() {
  const { theme, setTheme, resolvedTheme } = useTheme();

  // Start on the front page before entering the main workspace
  const [showSplash, setShowSplash] = useState(true);
  const [showLanding, setShowLanding] = useState(true);
  const handleSplashDone = useCallback(() => setShowSplash(false), []);

  const [user, setUser] = useState<UserProfile | null>(() =>
    readStoredProfile()
  );
  const [savedLevel, setSavedLevel] = useState<string>(() => {
    const profile = readStoredProfile();
    if (profile?.educationLevel) return profile.educationLevel;
    try {
      return localStorage.getItem(LEVEL_KEY) || 'Grade 10';
    } catch {
      return 'Grade 10';
    }
  });

  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [geminiModalOpen, setGeminiModalOpen] = useState(false);
  const [geminiModalSubject, setGeminiModalSubject] = useState('');
  const [geminiModalTopic, setGeminiModalTopic] = useState('');
  const [geminiModalMode, setGeminiModalMode] = useState<'guide' | 'test'>(
    'guide'
  );

  const [scores, setScores] = useState<ScoreEntry[]>(() => readStoredScores());
  const [history, setHistory] = useState<TopicHistory[]>(() =>
    analyzeHistory(readStoredScores())
  );

  const activeEducationLevel = user?.educationLevel || savedLevel;

  // Keep open tabs on the same device synced
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SCORES_KEY) {
        const next = readStoredScores();
        setScores(next);
        setHistory(analyzeHistory(next));
      } else if (e.key === PROFILE_KEY) {
        const nextProfile = readStoredProfile();
        setUser(nextProfile);
        if (nextProfile?.educationLevel) {
          setSavedLevel(nextProfile.educationLevel);
        }
      } else if (e.key === LEVEL_KEY && e.newValue) {
        setSavedLevel(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const applyScores = (nextScores: ScoreEntry[]) => {
    writeStoredScores(nextScores);
    setScores(nextScores);
    setHistory(analyzeHistory(nextScores));
  };

  const handleSaveProfile = (profile: UserProfile) => {
    setUser(profile);
    setSavedLevel(profile.educationLevel);
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      localStorage.setItem(LEVEL_KEY, profile.educationLevel);
    } catch {
      // Ignore storage errors
    }
    setShowLanding(false);
  };

  const handleClearProfile = () => {
    setUser(null);
    try {
      localStorage.removeItem(PROFILE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleChangeEducationLevel = (newLevel: string) => {
    setSavedLevel(newLevel);
    try {
      localStorage.setItem(LEVEL_KEY, newLevel);
    } catch {
      // Ignore storage errors
    }

    if (user) {
      const updated: UserProfile = { ...user, educationLevel: newLevel };
      setUser(updated);
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
    }
  };

  const handleScoreSubmitted = async (payload: {
    subject: string;
    topic: string;
    score: number;
    total: number;
  }) => {
    const percentage = Math.round((payload.score / payload.total) * 100);
    const scoreId =
      'rec-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const newEntry: ScoreEntry = {
      id: scoreId,
      subject: payload.subject.trim(),
      topic: payload.topic.trim(),
      score: payload.score,
      total: payload.total,
      percentage,
      date: new Date().toISOString(),
    };

    const nextScores = [newEntry, ...scores];
    applyScores(nextScores);

    const evaluation = analyzeScore(payload.score, payload.total);
    return {
      percentage: evaluation.percentage,
      status: evaluation.status,
    };
  };

  const handleSeedDemo = async () => {
    applyScores(createSampleScores());
  };

  const handleClearAll = async () => {
    applyScores([]);
  };

  const handleDeleteRecord = async (id: string) => {
    applyScores(scores.filter((item) => item.id !== id));
  };

  const handleEnterApp = () => {
    setShowLanding(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    setShowLanding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenScoreForm = () => {
    const el = document.getElementById('score-form-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      const subInput = document.getElementById('subject');
      if (subInput) subInput.focus();
    }
  };

  const handleOpenProfile = () => {
    setProfileModalOpen(true);
  };

  const handleOpenGeminiModal = (
    subject = '',
    topic = '',
    mode: 'guide' | 'test' = 'guide'
  ) => {
    setGeminiModalSubject(subject);
    setGeminiModalTopic(topic);
    setGeminiModalMode(mode);
    setGeminiModalOpen(true);
  };

  if (showLanding) {
    return (
      <>
        {showSplash && <LoadingScreen onDone={handleSplashDone} />}
        <LandingPage
          onEnterApp={handleEnterApp}
          onOpenProfile={handleOpenProfile}
          user={user}
          theme={theme}
          setTheme={setTheme}
          resolvedTheme={resolvedTheme}
        />
        <ProfileModal
          isOpen={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
          currentProfile={user}
          defaultEducationLevel={activeEducationLevel}
          onSaveProfile={handleSaveProfile}
          onClearProfile={handleClearProfile}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--text)] transition-colors duration-200">
      <Header
        onGoHome={handleGoHome}
        onOpenScoreForm={handleOpenScoreForm}
        onOpenAiModal={() => handleOpenGeminiModal('', '', 'guide')}
        user={user}
        onOpenProfile={handleOpenProfile}
        theme={theme}
        setTheme={setTheme}
        resolvedTheme={resolvedTheme}
      />

      {/* Context bar: Device profile + Active Grade Level control */}
      <div className="bg-[var(--primary-light)] border-b border-[var(--border)] px-4 sm:px-6 py-2.5 transition-colors">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          {!user ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[var(--text)]">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--primary)]">
                <UserIcon className="w-3.5 h-3.5" />
                This Device
              </span>
              <span className="text-[var(--muted)]">
                Add your name and grade level to personalize your history—no
                sign-up needed.
              </span>
              <button
                type="button"
                onClick={handleOpenProfile}
                className="font-semibold text-[var(--primary)] hover:underline cursor-pointer"
              >
                Set Profile
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[var(--muted)]">
              <span className="font-semibold text-[var(--text)]">
                {user.displayName}
              </span>
              <span aria-hidden="true">·</span>
              <span>Saved on this device</span>
              <button
                type="button"
                onClick={handleOpenProfile}
                className="inline-flex items-center gap-1 font-semibold text-[var(--primary)] hover:underline cursor-pointer ml-1"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit</span>
              </button>
            </div>
          )}

          <label className="flex items-center gap-2 text-[var(--muted)] shrink-0">
            <GraduationCap className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span className="font-medium">AI Level:</span>
            <select
              value={activeEducationLevel}
              onChange={(e) => handleChangeEducationLevel(e.target.value)}
              aria-label="Grade or educational level"
              className="text-xs font-semibold text-[var(--text)] bg-[var(--surface)] border border-[var(--border)] rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 cursor-pointer"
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
          </label>
        </div>
      </div>

      {/* Main Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="space-y-6">
          <AcademicOverview scores={scores} history={history} />
          <ScoreForm
            educationLevel={activeEducationLevel}
            onScoreSubmitted={handleScoreSubmitted}
            onSeedDemo={handleSeedDemo}
            onClearAll={handleClearAll}
            onOpenGeminiModal={handleOpenGeminiModal}
          />
          <PerformanceTrendChart scores={scores} />
          <StudyGuide
            history={history}
            educationLevel={activeEducationLevel}
            onOpenGeminiModal={handleOpenGeminiModal}
          />
          <PracticeHistory
            scores={scores}
            onDeleteRecord={handleDeleteRecord}
            ownerName={user?.displayName}
            educationLevel={activeEducationLevel}
          />
        </div>
      </main>

      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        currentProfile={user}
        defaultEducationLevel={activeEducationLevel}
        onSaveProfile={handleSaveProfile}
        onClearProfile={handleClearProfile}
      />

      <GeminiStudyModal
        isOpen={geminiModalOpen}
        onClose={() => setGeminiModalOpen(false)}
        history={history}
        educationLevel={activeEducationLevel}
        onChangeEducationLevel={handleChangeEducationLevel}
        defaultSubject={geminiModalSubject}
        defaultTopic={geminiModalTopic}
        defaultMode={geminiModalMode}
        onRecordQuizScore={handleScoreSubmitted}
      />

      <footer className="bg-[var(--surface)] border-t border-[var(--border)] py-6 text-xs text-[var(--muted)] transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <span className="font-medium text-[var(--text)]">
              Acadastra
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[var(--border)]">
              ·
            </span>
            <CreatorCredit />
          </div>
          <button
            type="button"
            onClick={handleGoHome}
            className="hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            Back to Front Page
          </button>
        </div>
      </footer>
    </div>
  );
}
