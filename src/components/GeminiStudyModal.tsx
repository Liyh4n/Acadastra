import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import {
  EDUCATION_LEVEL_GROUPS,
  TopicHistory,
  StudyGuideData,
  PracticeTestData,
} from '../types.ts';

interface GeminiStudyModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: TopicHistory[];
  educationLevel: string;
  onChangeEducationLevel: (level: string) => void;
  defaultSubject?: string;
  defaultTopic?: string;
  defaultMode?: 'guide' | 'test';
  onRecordQuizScore: (payload: {
    subject: string;
    topic: string;
    score: number;
    total: number;
  }) => Promise<any>;
}

export const GeminiStudyModal: React.FC<GeminiStudyModalProps> = ({
  isOpen,
  onClose,
  history,
  educationLevel,
  onChangeEducationLevel,
  defaultSubject = '',
  defaultTopic = '',
  defaultMode = 'guide',
  onRecordQuizScore,
}) => {
  const [activeMode, setActiveMode] = useState<'guide' | 'test'>(defaultMode);
  const [subject, setSubject] = useState(
    defaultSubject || history[0]?.subject || 'Mathematics'
  );
  const [topic, setTopic] = useState(
    defaultTopic || history[0]?.topic || 'Polynomial Equations'
  );
  const [difficulty, setDifficulty] = useState<
    'Foundational' | 'Intermediate' | 'Challenge'
  >('Intermediate');
  const [questionCount, setQuestionCount] = useState<number>(4);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [studyGuide, setStudyGuide] = useState<StudyGuideData | null>(null);
  const [practiceTest, setPracticeTest] = useState<PracticeTestData | null>(null);

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
    {}
  );
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [confirmIncomplete, setConfirmIncomplete] = useState(false);
  const [scoreRecorded, setScoreRecorded] = useState(false);

  // Sync props cleanly each time modal is opened
  useEffect(() => {
    if (isOpen) {
      setActiveMode(defaultMode);
      setSubject(defaultSubject || history[0]?.subject || 'Mathematics');
      setTopic(defaultTopic || history[0]?.topic || 'Polynomial Equations');
      setError(null);
      setConfirmIncomplete(false);
    }
  }, [isOpen, defaultMode, defaultSubject, defaultTopic, history]);

  if (!isOpen) return null;

  const handleGenerateStudyGuide = async () => {
    if (!subject.trim() || !topic.trim()) {
      setError('Please provide both subject and topic.');
      return;
    }
    setError(null);
    setLoading(true);
    setStudyGuide(null);

    try {
      const currentTopicHistory = history.find(
        (h) =>
          h.subject.toLowerCase() === subject.toLowerCase() &&
          h.topic.toLowerCase() === topic.toLowerCase()
      );

      const res = await fetch('/api/ai/generate-study-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subject.trim(),
          topic: topic.trim(),
          currentStatus: currentTopicHistory?.status || 'Needs Review',
          currentAverage: currentTopicHistory?.average || 0,
          educationLevel,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error ||
            `Could not generate study guide (HTTP ${res.status}). Make sure the backend API is running and GEMINI_API_KEY is configured.`
        );
      }
      setStudyGuide(data.guide);
    } catch (err: any) {
      setError(err.message || 'Failed to generate study guide.');
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePracticeTest = async () => {
    if (!subject.trim() || !topic.trim()) {
      setError('Please provide both subject and topic.');
      return;
    }
    setError(null);
    setLoading(true);
    setPracticeTest(null);
    setSelectedAnswers({});
    setShowHints({});
    setQuizSubmitted(false);
    setConfirmIncomplete(false);
    setScoreRecorded(false);

    try {
      const res = await fetch('/api/ai/generate-practice-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subject.trim(),
          topic: topic.trim(),
          questionCount,
          difficulty,
          educationLevel,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error ||
            `Could not generate practice test (HTTP ${res.status}). Make sure the backend API is running and GEMINI_API_KEY is configured.`
        );
      }
      setPracticeTest(data.test);
    } catch (err: any) {
      setError(err.message || 'Failed to generate practice test.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (qId: string, optIndex: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIndex }));
    setConfirmIncomplete(false);
  };

  const handleToggleHint = (qId: string) => {
    setShowHints((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleGradeQuiz = (force = false) => {
    if (!practiceTest) return;
    const answeredCount = Object.keys(selectedAnswers).length;
    if (!force && answeredCount < practiceTest.questions.length) {
      setConfirmIncomplete(true);
      return;
    }
    setConfirmIncomplete(false);
    setQuizSubmitted(true);
  };

  const calculateScore = () => {
    if (!practiceTest) return { score: 0, total: 0, percentage: 0 };
    let correct = 0;
    practiceTest.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    });
    const total = practiceTest.questions.length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { score: correct, total, percentage };
  };

  const handleSaveScoreToHistory = async () => {
    const { score, total } = calculateScore();
    try {
      await onRecordQuizScore({
        subject,
        topic,
        score,
        total,
      });
      setScoreRecorded(true);
    } catch (err) {
      console.error(err);
    }
  };

  const {
    score: currentScore,
    total: currentTotal,
    percentage: currentPct,
  } = calculateScore();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/65 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-studio-title"
    >
      <div className="relative w-full max-w-3xl my-auto bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden transition-colors">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary-light)] border border-[var(--border)] flex items-center justify-center text-[var(--primary)] shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="ai-studio-title"
                className="text-base sm:text-lg font-bold text-[var(--text)]"
              >
                Acadastra AI Study Studio
              </h3>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Study guides and practice quizzes matched to {educationLevel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Studio"
            className="p-1.5 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex border-b border-[var(--border)] bg-[var(--background)] px-5 sm:px-6 shrink-0 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveMode('guide')}
            className={`py-3 px-4 border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
              activeMode === 'guide'
                ? 'border-[var(--primary)] text-[var(--primary)]'
                : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Study Guide</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('test')}
            className={`py-3 px-4 border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
              activeMode === 'test'
                ? 'border-[var(--primary)] text-[var(--primary)]'
                : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Practice Quiz</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 bg-[var(--background)]">
          {/* Config */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Math, English, History, Science"
                  className="w-full px-3 py-2 text-sm bg-[var(--background)] text-[var(--text)] placeholder-[var(--muted)]/70 border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">
                  Topic
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Any topic you want to learn"
                  className="w-full px-3 py-2 text-sm bg-[var(--background)] text-[var(--text)] placeholder-[var(--muted)]/70 border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label className="flex items-center gap-1 text-xs font-semibold text-[var(--text)] mb-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>Grade Level</span>
                </label>
                <select
                  value={educationLevel}
                  onChange={(e) => onChangeEducationLevel(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[var(--background)] text-[var(--text)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)] cursor-pointer"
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
              </div>
            </div>

            {history.length > 0 && (
              <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                <span className="text-[var(--muted)] font-medium">
                  Your topics:
                </span>
                {history.slice(0, 4).map((h) => (
                  <button
                    key={`${h.subject}-${h.topic}`}
                    type="button"
                    onClick={() => {
                      setSubject(h.subject);
                      setTopic(h.topic);
                    }}
                    className="text-[var(--primary)] hover:underline cursor-pointer tabular-nums"
                  >
                    {h.subject}: {h.topic} ({h.latest}%)
                  </button>
                ))}
              </div>
            )}

            {activeMode === 'test' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--border)]">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">
                    Challenge within {educationLevel}
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e: any) => setDifficulty(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[var(--background)] text-[var(--text)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)] cursor-pointer"
                  >
                    <option value="Foundational">Foundational (Core Basics)</option>
                    <option value="Intermediate">Intermediate (Standard Quiz)</option>
                    <option value="Challenge">Challenge (Stretch Goal)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">
                    Question Count
                  </label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-[var(--background)] text-[var(--text)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)] cursor-pointer"
                  >
                    <option value={3}>3 Questions (Quick Check)</option>
                    <option value={4}>4 Questions (Balanced Quiz)</option>
                    <option value={5}>5 Questions (Deep Practice)</option>
                  </select>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={
                activeMode === 'guide'
                  ? handleGenerateStudyGuide
                  : handleGeneratePracticeTest
              }
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>
                    Creating {educationLevel}{' '}
                    {activeMode === 'guide' ? 'study guide' : 'practice quiz'}…
                  </span>
                </>
              ) : (
                <span>
                  Generate{' '}
                  {activeMode === 'guide' ? 'Study Guide' : 'Practice Quiz'}
                </span>
              )}
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-xs rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Study Guide Result */}
          {activeMode === 'guide' && studyGuide && (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 space-y-6">
              <div className="border-b border-[var(--border)] pb-4">
                <p className="text-xs font-medium text-[var(--primary)]">
                  Study Guide · {educationLevel}
                </p>
                <h4 className="text-xl font-bold text-[var(--text)] mt-1">
                  {studyGuide.title}
                </h4>
                <p className="text-sm text-[var(--muted)] mt-2 leading-relaxed">
                  {studyGuide.overview}
                </p>
              </div>

              <div>
                <h5 className="text-xs font-semibold text-[var(--text)] mb-2.5">
                  Core ideas
                </h5>
                <ul className="space-y-2">
                  {studyGuide.corePrinciples.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text)] bg-[var(--background)] p-3 rounded-lg border border-[var(--border)]"
                    >
                      <span className="font-mono font-semibold text-[var(--primary)] shrink-0 tabular-nums">
                        0{i + 1}.
                      </span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[var(--background)] border border-[var(--border)] rounded-xl p-4">
                <h5 className="text-xs font-semibold text-[var(--text)] mb-1.5">
                  Worked example
                </h5>
                <p className="text-sm font-medium text-[var(--primary)] mb-3">
                  {studyGuide.workedExample.problem}
                </p>
                <ol className="space-y-2 text-xs sm:text-sm text-[var(--text)]">
                  {studyGuide.workedExample.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--muted)] shrink-0 pt-0.5 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-3 pt-3 border-t border-[var(--border)] text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Answer: {studyGuide.workedExample.answer}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4">
                  <h5 className="text-xs font-semibold text-amber-900 dark:text-amber-200 mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Common mistakes to avoid</span>
                  </h5>
                  <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
                    {studyGuide.pitfalls.map((pf, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span aria-hidden="true">·</span>
                        <span>{pf}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-[var(--primary-light)] border border-[var(--border)] rounded-xl p-4">
                  <h5 className="text-xs font-semibold text-[var(--text)] mb-2">
                    Key formulas &amp; rules
                  </h5>
                  <ul className="space-y-1.5 text-xs text-[var(--text)] font-mono leading-relaxed">
                    {studyGuide.keyFormulas.map((kf, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-[var(--primary)]" aria-hidden="true">·</span>
                        <span>{kf}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl p-4 text-xs sm:text-sm text-[var(--text)] flex items-start gap-2.5">
                <Lightbulb className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold block mb-0.5">Study tip</strong>
                  <span className="text-[var(--muted)] leading-relaxed">
                    {studyGuide.examTip}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Practice Quiz Result */}
          {activeMode === 'test' && practiceTest && (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--border)] gap-2">
                <div>
                  <p className="text-xs font-medium text-[var(--primary)]">
                    Practice Quiz · {educationLevel} · {practiceTest.difficulty}
                  </p>
                  <h4 className="text-lg font-bold text-[var(--text)] mt-0.5">
                    {practiceTest.title}
                  </h4>
                </div>

                {quizSubmitted && (
                  <div className="bg-[var(--primary-light)] border border-[var(--border)] px-3.5 py-2 rounded-lg text-right shrink-0">
                    <span className="block text-[11px] text-[var(--muted)]">
                      Result
                    </span>
                    <span className="text-base font-bold text-[var(--primary)] font-mono tabular-nums">
                      {currentScore} / {currentTotal} ({currentPct}%)
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {practiceTest.questions.map((q, qIndex) => {
                  const isCorrect = selectedAnswers[q.id] === q.correctIndex;

                  return (
                    <div
                      key={q.id}
                      className="border border-[var(--border)] rounded-xl p-4 bg-[var(--background)] space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-[var(--text)] flex items-start gap-2 leading-snug">
                          <span className="font-mono text-xs text-[var(--primary)] pt-0.5 tabular-nums shrink-0">
                            {qIndex + 1}.
                          </span>
                          <span>{q.question}</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => handleToggleHint(q.id)}
                          className="text-xs font-medium text-[var(--primary)] hover:underline shrink-0 cursor-pointer inline-flex items-center gap-1"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          <span>{showHints[q.id] ? 'Hide' : 'Hint'}</span>
                        </button>
                      </div>

                      {showHints[q.id] && (
                        <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg text-xs text-amber-900 dark:text-amber-200">
                          <strong>Hint:</strong> {q.hint}
                        </div>
                      )}

                      <div className="space-y-2">
                        {q.options.map((option, optIdx) => {
                          const isSelected = selectedAnswers[q.id] === optIdx;
                          let optClass =
                            'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-subtle)]';

                          if (quizSubmitted) {
                            if (optIdx === q.correctIndex) {
                              optClass =
                                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                            } else if (isSelected) {
                              optClass =
                                'border-red-400 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-200 line-through';
                            } else {
                              optClass =
                                'border-[var(--border)] bg-[var(--surface)] opacity-60 text-[var(--muted)]';
                            }
                          } else if (isSelected) {
                            optClass =
                              'border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)] font-semibold';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() => handleSelectAnswer(q.id, optIdx)}
                              className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${optClass}`}
                            >
                              <span>{option}</span>
                              {quizSubmitted && optIdx === q.correctIndex && (
                                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold text-xs shrink-0">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Correct
                                </span>
                              )}
                              {quizSubmitted &&
                                isSelected &&
                                optIdx !== q.correctIndex && (
                                  <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-semibold text-xs shrink-0">
                                    <XCircle className="w-3.5 h-3.5" />
                                    Incorrect
                                  </span>
                                )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div
                          className={`p-3 rounded-lg text-xs leading-relaxed border ${
                            isCorrect
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
                              : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)]'
                          }`}
                        >
                          <strong className="text-[var(--text)]">
                            Explanation:
                          </strong>{' '}
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {confirmIncomplete && (
                <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-3">
                  <span>
                    You have unanswered questions. Submit anyway?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmIncomplete(false)}
                      className="px-3 py-1.5 rounded-md border border-amber-300 dark:border-amber-700 font-medium cursor-pointer"
                    >
                      Keep Answering
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGradeQuiz(true)}
                      className="px-3 py-1.5 rounded-md bg-[var(--primary)] text-white font-semibold cursor-pointer"
                    >
                      Submit Now
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-3">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={() => handleGradeQuiz(false)}
                    className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors cursor-pointer"
                  >
                    Submit Answers
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={scoreRecorded}
                      onClick={handleSaveScoreToHistory}
                      className={`w-full sm:w-auto px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer inline-flex items-center justify-center gap-2 ${
                        scoreRecorded
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white'
                      }`}
                    >
                      {scoreRecorded && <CheckCircle2 className="w-4 h-4" />}
                      <span>
                        {scoreRecorded
                          ? 'Score Saved to Progress'
                          : 'Save Score to My Progress'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleGeneratePracticeTest}
                      className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Try Another Quiz</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
