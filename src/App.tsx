import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { GraduationCap, User as UserIcon } from 'lucide-react';
import { auth, db, validateFirestoreConnection } from './firebase.ts';
import { LandingPage } from './components/LandingPage.tsx';
import { Header } from './components/Header.tsx';
import { AcademicOverview } from './components/AcademicOverview.tsx';
import { ScoreForm } from './components/ScoreForm.tsx';
import { PerformanceTrendChart } from './components/PerformanceTrendChart.tsx';
import { StudyGuide } from './components/StudyGuide.tsx';
import { PracticeHistory } from './components/PracticeHistory.tsx';
import { AuthModal } from './components/AuthModal.tsx';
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

const GUEST_LEVEL_KEY = 'acadastra_guest_level';

export default function App() {
  const { theme, setTheme, resolvedTheme } = useTheme();

  // Start on the front page before entering the main workspace
  const [showSplash, setShowSplash] = useState(true);
  const [showLanding, setShowLanding] = useState(true);
  const handleSplashDone = useCallback(() => setShowSplash(false), []);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [guestLevel, setGuestLevel] = useState<string>(() => {
    try {
      return localStorage.getItem(GUEST_LEVEL_KEY) || 'Grade 10';
    } catch {
      return 'Grade 10';
    }
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');

  const [geminiModalOpen, setGeminiModalOpen] = useState(false);
  const [geminiModalSubject, setGeminiModalSubject] = useState('');
  const [geminiModalTopic, setGeminiModalTopic] = useState('');
  const [geminiModalMode, setGeminiModalMode] = useState<'guide' | 'test'>(
    'guide'
  );

  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [history, setHistory] = useState<TopicHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeEducationLevel = user?.educationLevel || guestLevel;

  useEffect(() => {
    validateFirestoreConnection();
  }, []);

  // Listen to Firebase Auth state and load user's saved educationLevel
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(
      auth,
      async (firebaseUser: User | null) => {
        if (firebaseUser) {
          let savedLevel: string | undefined;
          try {
            const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
            if (snap.exists()) {
              const data = snap.data() as { educationLevel?: string };
              if (data.educationLevel) {
                savedLevel = data.educationLevel;
              }
            }
          } catch (err) {
            console.warn('Could not read user profile level:', err);
          }

          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            educationLevel: savedLevel,
            photoURL: firebaseUser.photoURL,
            isAnonymous: firebaseUser.isAnonymous,
          });
        } else {
          setUser(null);
        }
      }
    );

    return () => unsubscribeAuth();
  }, []);

  // Sync scores based on auth state
  useEffect(() => {
    if (user) {
      setLoading(true);
      const scoresRef = collection(db, 'users', user.uid, 'scores');
      const q = query(scoresRef, orderBy('date', 'desc'));

      const unsubscribeScores = onSnapshot(
        q,
        (snapshot) => {
          const userScores: ScoreEntry[] = [];
          snapshot.forEach((docSnap) => {
            userScores.push({ id: docSnap.id, ...(docSnap.data() as any) });
          });
          setScores(userScores);
          setHistory(analyzeHistory(userScores));
          setLoading(false);
          setError(null);
        },
        (err) => {
          console.warn(
            'Firestore subscription error, falling back to local API:',
            err
          );
          loadLocalApiData();
        }
      );

      return () => unsubscribeScores();
    } else {
      loadLocalApiData();
    }
  }, [user?.uid]);

  const loadLocalApiData = async () => {
    try {
      const res = await fetch('/api/analysis');
      if (!res.ok) {
        throw new Error('Unable to load initial records.');
      }
      const data = await res.json();
      setScores(data.scores || []);
      setHistory(data.history || []);
      setError(null);
    } catch (err: any) {
      console.warn('Local API load note:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeEducationLevel = async (newLevel: string) => {
    setGuestLevel(newLevel);
    try {
      localStorage.setItem(GUEST_LEVEL_KEY, newLevel);
    } catch {
      // Ignore storage errors
    }

    if (user) {
      setUser((prev) => (prev ? { ...prev, educationLevel: newLevel } : prev));
      try {
        await setDoc(
          doc(db, 'users', user.uid),
          { educationLevel: newLevel },
          { merge: true }
        );
      } catch (err) {
        console.warn('Could not update education level in Firestore:', err);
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
      userId: user?.uid,
      subject: payload.subject.trim(),
      topic: payload.topic.trim(),
      score: payload.score,
      total: payload.total,
      percentage,
      date: new Date().toISOString(),
    };

    if (user) {
      await setDoc(doc(db, 'users', user.uid, 'scores', scoreId), newEntry);
    } else {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to record score.');
      setScores(data.scores || []);
      setHistory(data.history || []);
    }

    const evaluation = analyzeScore(payload.score, payload.total);
    return {
      percentage: evaluation.percentage,
      status: evaluation.status,
    };
  };

  const handleSeedDemo = async () => {
    if (user) {
      const seedScores: ScoreEntry[] = [
        {
          id: 'seed-1',
          userId: user.uid,
          subject: 'Mathematics',
          topic: 'Polynomial Equations',
          score: 5,
          total: 10,
          percentage: 50,
          date: new Date(Date.now() - 86400000 * 2).toISOString(),
        },
        {
          id: 'seed-2',
          userId: user.uid,
          subject: 'Mathematics',
          topic: 'Polynomial Equations',
          score: 7,
          total: 10,
          percentage: 70,
          date: new Date(Date.now() - 86400000 * 1).toISOString(),
        },
        {
          id: 'seed-3',
          userId: user.uid,
          subject: 'Mathematics',
          topic: 'Polynomial Equations',
          score: 9,
          total: 10,
          percentage: 90,
          date: new Date().toISOString(),
        },
        {
          id: 'seed-4',
          userId: user.uid,
          subject: 'Physics',
          topic: 'Kinematics',
          score: 9,
          total: 10,
          percentage: 90,
          date: new Date(Date.now() - 86400000 * 1.5).toISOString(),
        },
        {
          id: 'seed-5',
          userId: user.uid,
          subject: 'Physics',
          topic: 'Kinematics',
          score: 6,
          total: 10,
          percentage: 60,
          date: new Date().toISOString(),
        },
        {
          id: 'seed-6',
          userId: user.uid,
          subject: 'Chemistry',
          topic: 'Organic Reactions',
          score: 4,
          total: 10,
          percentage: 40,
          date: new Date().toISOString(),
        },
      ];

      for (const entry of seedScores) {
        await setDoc(doc(db, 'users', user.uid, 'scores', entry.id), entry);
      }
    } else {
      const res = await fetch('/api/scores/seed', { method: 'POST' });
      const data = await res.json();
      setScores(data.scores || []);
      setHistory(data.history || []);
    }
  };

  const handleClearAll = async () => {
    if (user) {
      for (const item of scores) {
        await deleteDoc(doc(db, 'users', user.uid, 'scores', item.id));
      }
    } else {
      const res = await fetch('/api/scores/clear', { method: 'POST' });
      const data = await res.json();
      setScores(data.scores || []);
      setHistory(data.history || []);
    }
  };

  const handleDeleteRecord = async (id: string) => {
    if (user) {
      await deleteDoc(doc(db, 'users', user.uid, 'scores', id));
    } else {
      const res = await fetch(`/api/scores/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete record.');
      setScores(data.scores || []);
      setHistory(data.history || []);
    }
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

  const handleOpenAuth = (mode: 'signin' | 'signup' = 'signup') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthComplete = (levelFromSignup?: string) => {
    if (levelFromSignup) {
      setGuestLevel(levelFromSignup);
      setUser((prev) =>
        prev ? { ...prev, educationLevel: levelFromSignup } : prev
      );
    }
    setShowLanding(false);
  };

  const handleSignOut = async () => {
    await signOut(auth);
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
          onOpenAuth={handleOpenAuth}
          user={user}
          theme={theme}
          setTheme={setTheme}
          resolvedTheme={resolvedTheme}
        />
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          initialMode={authMode}
          defaultEducationLevel={activeEducationLevel}
          onAuthComplete={handleAuthComplete}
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
        onOpenAuth={handleOpenAuth}
        onSignOut={handleSignOut}
        theme={theme}
        setTheme={setTheme}
        resolvedTheme={resolvedTheme}
      />

      {/* Context bar: Guest notice + Active Grade Level control */}
      <div className="bg-[var(--primary-light)] border-b border-[var(--border)] px-4 sm:px-6 py-2.5 transition-colors">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          {!user ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[var(--text)]">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--primary)]">
                <UserIcon className="w-3.5 h-3.5" />
                Guest Mode
              </span>
              <span className="text-[var(--muted)]">
                Sign up to save scores across devices and lock in your grade level.
              </span>
              <button
                type="button"
                onClick={() => handleOpenAuth('signup')}
                className="font-semibold text-[var(--primary)] hover:underline cursor-pointer"
              >
                Create Account
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[var(--muted)]">
              <span className="font-medium text-[var(--text)]">
                {user.displayName || user.email}
              </span>
              <span aria-hidden="true">·</span>
              <span>Cloud sync active</span>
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
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 rounded-xl text-xs flex items-center justify-between gap-4">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadLocalApiData}
              className="font-semibold underline cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-center">
            <div className="w-8 h-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm font-semibold text-[var(--text)]">
              Loading Acadastra…
            </p>
            <p className="text-xs text-[var(--muted)] mt-1">
              {user
                ? `Syncing ${user.displayName || user.email}'s progress`
                : 'Loading academic records'}
            </p>
          </div>
        ) : (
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
            />
          </div>
        )}
      </main>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        defaultEducationLevel={activeEducationLevel}
        onAuthComplete={handleAuthComplete}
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
