import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { auth, db, validateFirestoreConnection } from './firebase.ts';
import { Header } from './components/Header.tsx';
import { AcademicOverview } from './components/AcademicOverview.tsx';
import { ScoreForm } from './components/ScoreForm.tsx';
import { PerformanceTrendChart } from './components/PerformanceTrendChart.tsx';
import { StudyGuide } from './components/StudyGuide.tsx';
import { PracticeHistory } from './components/PracticeHistory.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { GeminiStudyModal } from './components/GeminiStudyModal.tsx';
import { ScoreEntry, TopicHistory, UserProfile } from './types.ts';
import { analyzeScore, analyzeHistory } from './analysis.ts';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');

  // Gemini AI Modal state
  const [geminiModalOpen, setGeminiModalOpen] = useState(false);
  const [geminiModalSubject, setGeminiModalSubject] = useState('');
  const [geminiModalTopic, setGeminiModalTopic] = useState('');

  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [history, setHistory] = useState<TopicHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Validate connection on boot
  useEffect(() => {
    validateFirestoreConnection();
  }, []);

  // Listen to Auth State
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser: User | null) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
          isAnonymous: firebaseUser.isAnonymous,
        });
      } else {
        setUser(null);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Sync scores based on user authentication state
  useEffect(() => {
    if (user) {
      // Authenticated User: sync from private Firestore subcollection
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
          console.warn('Firestore subscription error, falling back to local API:', err);
          loadLocalApiData();
        }
      );

      return () => unsubscribeScores();
    } else {
      // Guest / Not logged in: load from local Express backend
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

  const handleScoreSubmitted = async (payload: {
    subject: string;
    topic: string;
    score: number;
    total: number;
  }) => {
    const percentage = Math.round((payload.score / payload.total) * 100);
    const scoreId = 'rec-' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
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
      // Save directly to user's Firestore cloud collection
      await setDoc(doc(db, 'users', user.uid, 'scores', scoreId), newEntry);
    } else {
      // Guest: persist to local Express server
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

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleOpenGeminiModal = (subject = '', topic = '', mode: 'guide' | 'test' = 'guide') => {
    setGeminiModalSubject(subject);
    setGeminiModalTopic(topic);
    setGeminiModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7fb] text-[#202b45]">
      {/* Top Navigation */}
      <Header
        onOpenScoreForm={handleOpenScoreForm}
        onOpenAiModal={() => handleOpenGeminiModal()}
        user={user}
        onOpenAuth={handleOpenAuth}
        onSignOut={handleSignOut}
      />

      {/* Guest Mode Banner if not logged in */}
      {!user && (
        <div className="bg-[#edf2ff] border-b border-[#d0dcfa] px-4 py-2.5">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-[#202b45] gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#4169e1]">👤 Guest Mode:</span>
              <span>Create an Acadastra account to save your practice history and sync AI study guides across devices.</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleOpenAuth('signup')}
                className="font-bold text-[#4169e1] hover:underline cursor-pointer"
              >
                Create Account →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Acadastra Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {error && (
          <div className="mb-6 p-4 bg-[#fef2f2] border border-[#fecaca] text-[#dc2626] rounded-xl text-xs flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={loadLocalApiData}
              className="font-bold underline ml-4 cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-center">
            <div className="w-8 h-8 border-3 border-[#4169e1] border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm font-semibold text-[#202b45]">
              Loading Acadastra...
            </p>
            <p className="text-xs text-[#68738a] mt-1">
              {user ? `Syncing ${user.displayName || user.email}'s cloud records` : 'Initializing academic records'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <AcademicOverview scores={scores} history={history} />
            <ScoreForm
              onScoreSubmitted={handleScoreSubmitted}
              onSeedDemo={handleSeedDemo}
              onClearAll={handleClearAll}
            />
            <PerformanceTrendChart scores={scores} />
            <StudyGuide
              history={history}
              onOpenGeminiModal={handleOpenGeminiModal}
            />
            <PracticeHistory
              scores={scores}
              onDeleteRecord={handleDeleteRecord}
            />
          </div>
        )}
      </main>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
      />

      {/* Gemini AI Study Guide & Practice Test Modal */}
      <GeminiStudyModal
        isOpen={geminiModalOpen}
        onClose={() => setGeminiModalOpen(false)}
        history={history}
        defaultSubject={geminiModalSubject}
        defaultTopic={geminiModalTopic}
        onRecordQuizScore={handleScoreSubmitted}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-[#e2e7f0] py-6 text-center text-xs text-[#68738a]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-medium">
            Acadastra · Every improvement starts with a step.
          </span>
          <span className="text-[11px] text-[#94a3b8]">
            Integrated with Firebase Cloud Auth & Google Gemini AI Studio
          </span>
        </div>
      </footer>
    </div>
  );
}
