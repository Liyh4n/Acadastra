import React, { useState, useEffect, useCallback } from 'react';
import { LandingPage } from './components/LandingPage.tsx';
import { AppShellNav, PAGE_TITLES } from './components/Header.tsx';
import { OverviewHub } from './components/OverviewHub.tsx';
import { ScoreForm } from './components/ScoreForm.tsx';
import { StudyPlanner } from './components/StudyPlanner.tsx';
import { StudyTimer } from './components/StudyTimer.tsx';
import { StudyCalendar } from './components/StudyCalendar.tsx';
import { ComputedGradePreview } from './components/ComputedGradePreview.tsx';
import { PerformanceTrendChart } from './components/PerformanceTrendChart.tsx';
import { StudyGuide } from './components/StudyGuide.tsx';
import { PracticeHistory } from './components/PracticeHistory.tsx';
import { ProfileModal } from './components/ProfileModal.tsx';
import { ResetModal } from './components/ResetModal.tsx';
import { CreatorCredit } from './components/CreatorCredit.tsx';
import { LoadingScreen } from './components/LoadingScreen.tsx';
import {
  ScoreEntry,
  StudySession,
  StudyTask,
  TopicHistory,
  UserProfile,
  WorkspacePage,
} from './types.ts';
import { analyzeScore, analyzeHistory } from './analysis.ts';
import { useTheme } from './useTheme.ts';

const PROFILE_KEY = 'acadastra_profile';
const SCORES_KEY = 'acadastra_scores';
const TASKS_KEY = 'acadastra_tasks';
const SESSIONS_KEY = 'acadastra_study_sessions';

function readStoredProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (
      typeof parsed.displayName === 'string' &&
      parsed.displayName.trim()
    ) {
      return {
        displayName: parsed.displayName.trim(),
        educationLevel:
          typeof parsed.educationLevel === 'string' && parsed.educationLevel.trim()
            ? parsed.educationLevel.trim()
            : undefined,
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

function readStoredTasks(): StudyTask[] {
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredTasks(nextTasks: StudyTask[]) {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(nextTasks));
  } catch {
    // Ignore storage quota errors
  }
}

function readStoredSessions(): StudySession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredSessions(nextSessions: StudySession[]) {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(nextSessions));
  } catch {
    // Ignore storage quota errors
  }
}

function getIsoDateOffset(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createSampleScores(): ScoreEntry[] {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: 'sample-calc-1',
      subject: 'Calculus',
      topic: 'Derivatives',
      category: 'Quiz',
      score: 16,
      total: 20,
      percentage: 80,
      weightPercent: 15,
      durationMinutes: 20,
      date: new Date(now - day * 10).toISOString(),
    },
    {
      id: 'sample-calc-2',
      subject: 'Calculus',
      topic: 'Derivatives',
      category: 'Quiz',
      score: 14,
      total: 20,
      percentage: 70,
      weightPercent: 15,
      durationMinutes: 28,
      date: new Date(now - day * 6).toISOString(),
    },
    {
      id: 'sample-calc-3',
      subject: 'Calculus',
      topic: 'Derivatives',
      category: 'Exam',
      score: 13,
      total: 20,
      percentage: 65,
      weightPercent: 20,
      durationMinutes: 35,
      date: new Date(now - day * 2).toISOString(),
    },
    {
      id: 'sample-math-1',
      subject: 'Mathematics',
      topic: 'Polynomial Equations',
      category: 'Homework',
      score: 5,
      total: 10,
      percentage: 50,
      weightPercent: 10,
      durationMinutes: 25,
      date: new Date(now - day * 9).toISOString(),
    },
    {
      id: 'sample-math-2',
      subject: 'Mathematics',
      topic: 'Polynomial Equations',
      category: 'Quiz',
      score: 7,
      total: 10,
      percentage: 70,
      weightPercent: 10,
      durationMinutes: 22,
      date: new Date(now - day * 5).toISOString(),
    },
    {
      id: 'sample-math-3',
      subject: 'Mathematics',
      topic: 'Polynomial Equations',
      category: 'Exam',
      score: 9,
      total: 10,
      percentage: 90,
      weightPercent: 15,
      durationMinutes: 18,
      date: new Date(now - day * 1).toISOString(),
    },
    {
      id: 'sample-phys-1',
      subject: 'Physics',
      topic: 'Kinematics',
      category: 'Activity / Lab',
      score: 9,
      total: 10,
      percentage: 90,
      weightPercent: 15,
      durationMinutes: 20,
      date: new Date(now - day * 7).toISOString(),
    },
    {
      id: 'sample-phys-2',
      subject: 'Physics',
      topic: 'Kinematics',
      category: 'Quiz',
      score: 7,
      total: 10,
      percentage: 70,
      weightPercent: 15,
      durationMinutes: 26,
      date: new Date(now - day * 3).toISOString(),
    },
    {
      id: 'sample-chem-1',
      subject: 'Chemistry',
      topic: 'Organic Reactions',
      category: 'Performance Task',
      score: 4,
      total: 10,
      percentage: 40,
      weightPercent: 20,
      durationMinutes: 30,
      date: new Date(now - day * 1.5).toISOString(),
    },
    {
      id: 'sample-eng-1',
      subject: 'English',
      topic: 'Reading Comprehension',
      category: 'Quiz',
      score: 9,
      total: 10,
      percentage: 90,
      weightPercent: 10,
      durationMinutes: 16,
      date: new Date(now - day * 0.5).toISOString(),
    },
  ];
}

function createSampleTasks(): StudyTask[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'task-sample-1',
      title: 'Review chain rule & product rule examples (Derivatives)',
      subject: 'Calculus',
      dueDate: getIsoDateOffset(1),
      estimatedMinutes: 40,
      priority: 'High',
      completed: false,
      createdAt: nowIso,
    },
    {
      id: 'task-sample-2',
      title: 'Complete Organic Reactions functional groups drill',
      subject: 'Chemistry',
      dueDate: getIsoDateOffset(2),
      estimatedMinutes: 30,
      priority: 'High',
      completed: false,
      createdAt: nowIso,
    },
    {
      id: 'task-sample-3',
      title: 'Rework missed Kinematics velocity-time graph problems',
      subject: 'Physics',
      dueDate: getIsoDateOffset(3),
      estimatedMinutes: 25,
      priority: 'Medium',
      completed: false,
      createdAt: nowIso,
    },
    {
      id: 'task-sample-4',
      title: 'Skim Polynomial Equations summary notes',
      subject: 'Mathematics',
      dueDate: getIsoDateOffset(-1),
      estimatedMinutes: 15,
      priority: 'Low',
      completed: true,
      createdAt: nowIso,
    },
  ];
}

function createSampleSessions(): StudySession[] {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: 'sess-sample-1',
      subject: 'Calculus',
      label: 'Chain rule practice problems',
      minutes: 35,
      mode: 'focus',
      completedAt: new Date(now - day * 2).toISOString(),
    },
    {
      id: 'sess-sample-2',
      subject: 'Physics',
      label: 'Velocity-time graphs review',
      minutes: 25,
      mode: 'focus',
      completedAt: new Date(now - day * 1).toISOString(),
    },
    {
      id: 'sess-sample-3',
      subject: 'English',
      label: 'Reading passage timing drill',
      minutes: 16,
      mode: 'stopwatch',
      completedAt: new Date(now - day * 0.5).toISOString(),
    },
  ];
}

export default function App() {
  const { theme, setTheme, resolvedTheme } = useTheme();

  // Start on the front page before entering the main workspace
  const [showSplash, setShowSplash] = useState(true);
  const [showLanding, setShowLanding] = useState(true);
  const [activePage, setActivePage] = useState<WorkspacePage>('overview');
  const handleSplashDone = useCallback(() => setShowSplash(false), []);

  const [timerStatus, setTimerStatus] = useState<{
    running: boolean;
    display: string;
  } | null>(null);
  const handleTimerStatusChange = useCallback(
    (status: { running: boolean; display: string }) => {
      setTimerStatus((prev) =>
        prev &&
        prev.running === status.running &&
        prev.display === status.display
          ? prev
          : status
      );
    },
    []
  );

  const [user, setUser] = useState<UserProfile | null>(() =>
    readStoredProfile()
  );

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const [scores, setScores] = useState<ScoreEntry[]>(() => readStoredScores());
  const [history, setHistory] = useState<TopicHistory[]>(() =>
    analyzeHistory(readStoredScores())
  );
  const [tasks, setTasks] = useState<StudyTask[]>(() => readStoredTasks());
  const [sessions, setSessions] = useState<StudySession[]>(() =>
    readStoredSessions()
  );
  const [attemptPrefill, setAttemptPrefill] = useState<{
    subject: string;
    durationMinutes: number;
    key: number;
  } | null>(null);

  // Keep open tabs synced
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SCORES_KEY) {
        const next = readStoredScores();
        setScores(next);
        setHistory(analyzeHistory(next));
      } else if (e.key === TASKS_KEY) {
        setTasks(readStoredTasks());
      } else if (e.key === SESSIONS_KEY) {
        setSessions(readStoredSessions());
      } else if (e.key === PROFILE_KEY) {
        setUser(readStoredProfile());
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

  const applyTasks = (nextTasks: StudyTask[]) => {
    writeStoredTasks(nextTasks);
    setTasks(nextTasks);
  };

  const applySessions = (nextSessions: StudySession[]) => {
    writeStoredSessions(nextSessions);
    setSessions(nextSessions);
  };

  const handleSaveProfile = (profile: UserProfile) => {
    setUser(profile);
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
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

  const handleScoreSubmitted = async (payload: {
    subject: string;
    topic: string;
    category?: string;
    score: number;
    total: number;
    weightPercent?: number;
    durationMinutes: number;
    date: string;
  }) => {
    const percentage = Math.round((payload.score / payload.total) * 100);
    const scoreId =
      'rec-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const newEntry: ScoreEntry = {
      id: scoreId,
      subject: payload.subject.trim(),
      topic: payload.topic.trim(),
      category: payload.category,
      score: payload.score,
      total: payload.total,
      percentage,
      weightPercent: payload.weightPercent,
      durationMinutes: payload.durationMinutes,
      date: payload.date || new Date().toISOString(),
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
    if (tasks.length === 0) {
      applyTasks(createSampleTasks());
    }
    if (sessions.length === 0) {
      applySessions(createSampleSessions());
    }
  };

  const handleTrySample = () => {
    applyScores(createSampleScores());
    applyTasks(createSampleTasks());
    applySessions(createSampleSessions());
    setShowLanding(false);
    setActivePage('overview');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleClearAll = async () => {
    applyScores([]);
  };

  const handleConfirmReset = (includeProfile: boolean) => {
    applyScores([]);
    applyTasks([]);
    applySessions([]);
    setAttemptPrefill(null);
    if (includeProfile) {
      handleClearProfile();
    }
  };

  const handleDeleteRecord = async (id: string) => {
    applyScores(scores.filter((item) => item.id !== id));
  };

  const handleAddTask = (
    payload: Omit<StudyTask, 'id' | 'completed' | 'createdAt'>
  ) => {
    const newTask: StudyTask = {
      ...payload,
      id:
        'task-' +
        Date.now().toString(36) +
        Math.random().toString(36).slice(2, 7),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    applyTasks([newTask, ...tasks]);
  };

  const handleToggleTask = (id: string) => {
    applyTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    applyTasks(tasks.filter((task) => task.id !== id));
  };

  const handleClearCompletedTasks = () => {
    applyTasks(tasks.filter((task) => !task.completed));
  };

  const handleSaveSession = (
    payload: Omit<StudySession, 'id' | 'completedAt'>
  ) => {
    const newSession: StudySession = {
      ...payload,
      id:
        'sess-' +
        Date.now().toString(36) +
        Math.random().toString(36).slice(2, 7),
      completedAt: new Date().toISOString(),
    };
    applySessions([newSession, ...sessions]);
  };

  const handleDeleteSession = (id: string) => {
    applySessions(sessions.filter((s) => s.id !== id));
  };

  const handleSelectPage = (page: WorkspacePage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleUseInAttemptLog = (subject: string, durationMinutes: number) => {
    setAttemptPrefill({ subject, durationMinutes, key: Date.now() });
    setActivePage('scores');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleScheduleTopic = (
    subject: string,
    topic: string,
    priority: TopicHistory['priority']
  ) => {
    handleAddTask({
      title: `Review ${topic}`,
      subject,
      dueDate: getIsoDateOffset(1),
      estimatedMinutes: priority === 'High' ? 40 : 25,
      priority: priority === 'High' ? 'High' : priority === 'Medium' ? 'Medium' : 'Low',
    });
  };

  const handleEnterApp = () => {
    setShowLanding(false);
    setActivePage('overview');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleGoHome = () => {
    setShowLanding(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenScoreForm = () => {
    setActivePage('scores');
    window.scrollTo({ top: 0, behavior: 'auto' });
    setTimeout(() => {
      const subInput = document.getElementById('subject');
      if (subInput) subInput.focus();
    }, 60);
  };

  const handleOpenProfile = () => {
    setProfileModalOpen(true);
  };

  if (showLanding) {
    return (
      <>
        {showSplash && <LoadingScreen onDone={handleSplashDone} />}
        <LandingPage
          onEnterApp={handleEnterApp}
          onTrySample={handleTrySample}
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
          onSaveProfile={handleSaveProfile}
          onClearProfile={handleClearProfile}
        />
      </>
    );
  }

  const pendingTaskCount = tasks.filter((t) => !t.completed).length;
  const pageMeta = PAGE_TITLES[activePage];

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--background)] text-[var(--text)] transition-colors duration-200">
      <AppShellNav
        activePage={activePage}
        onSelectPage={handleSelectPage}
        onGoHome={handleGoHome}
        onOpenScoreForm={handleOpenScoreForm}
        onOpenReset={() => setResetModalOpen(true)}
        user={user}
        onOpenProfile={handleOpenProfile}
        theme={theme}
        setTheme={setTheme}
        resolvedTheme={resolvedTheme}
        timerStatus={timerStatus}
        pendingTaskCount={pendingTaskCount}
      />

      <div className="min-h-screen flex flex-col">
        {/* Quiet top page header */}
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 pt-5 pb-4 sm:pt-7 sm:pb-5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text)]">
            {pageMeta.title}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
            {activePage === 'overview' && user
              ? `Welcome, ${user.displayName}!`
              : pageMeta.subtitle}
          </p>
        </div>

        {/* Main Workspace Canvas */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 pb-10 sm:pb-12">
        {activePage === 'overview' && (
          <OverviewHub
            scores={scores}
            history={history}
            tasks={tasks}
            sessions={sessions}
            onNavigate={handleSelectPage}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onTrySample={handleTrySample}
            onOpenProfile={handleOpenProfile}
            user={user}
          />
        )}

        {activePage === 'planner' && (
          <StudyPlanner
            tasks={tasks}
            history={history}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onClearCompleted={handleClearCompletedTasks}
          />
        )}

        {activePage === 'calendar' && (
          <StudyCalendar
            tasks={tasks}
            scores={scores}
            sessions={sessions}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {/* Kept mounted so a running focus session continues uninterrupted across pages */}
        <div className={activePage === 'timer' ? 'block' : 'hidden'}>
          <StudyTimer
            tasks={tasks}
            sessions={sessions}
            onSaveSession={handleSaveSession}
            onDeleteSession={handleDeleteSession}
            onUseInAttemptLog={handleUseInAttemptLog}
            onTimerStatusChange={handleTimerStatusChange}
          />
        </div>

        {activePage === 'scores' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-start">
            <div className="lg:col-span-4 lg:pr-8">
              <ScoreForm
                onScoreSubmitted={handleScoreSubmitted}
                onSeedDemo={handleSeedDemo}
                onClearAll={handleClearAll}
                prefill={attemptPrefill}
              />
            </div>
            <div className="lg:col-span-8 lg:pl-8 lg:border-l border-[var(--border)] min-w-0">
              <PracticeHistory
                scores={scores}
                onDeleteRecord={handleDeleteRecord}
                ownerName={user?.displayName}
              />
            </div>
          </div>
        )}

        {activePage === 'insights' && (
          <div className="space-y-6">
            <ComputedGradePreview
              scores={scores}
              onOpenScores={() => handleSelectPage('scores')}
            />
            <PerformanceTrendChart scores={scores} />
            <StudyGuide
              history={history}
              educationLevel={user?.educationLevel}
              onScheduleTopic={handleScheduleTopic}
            />
          </div>
        )}
        </main>

        <footer className="border-t border-[var(--border)] py-5 text-xs text-[var(--muted)] transition-colors">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
              <span className="font-semibold text-[var(--primary)]">Acadastra</span>
              <span aria-hidden="true" className="hidden sm:inline text-[var(--border)]">
                ·
              </span>
              <CreatorCredit />
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setResetModalOpen(true)}
                className="hover:text-[var(--danger)] transition-colors cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={handleGoHome}
                className="hover:text-[var(--text)] transition-colors cursor-pointer"
              >
                Welcome page
              </button>
            </div>
          </div>
        </footer>
      </div>

      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        currentProfile={user}
        onSaveProfile={handleSaveProfile}
        onClearProfile={handleClearProfile}
      />

      <ResetModal
        isOpen={resetModalOpen}
        hasProfile={Boolean(user)}
        onClose={() => setResetModalOpen(false)}
        onConfirmReset={handleConfirmReset}
      />
    </div>
  );
}
