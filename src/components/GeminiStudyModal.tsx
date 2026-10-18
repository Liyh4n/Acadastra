import React, { useState } from 'react';
import { TopicHistory, StudyGuideData, PracticeTestData } from '../types.ts';

interface GeminiStudyModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: TopicHistory[];
  defaultSubject?: string;
  defaultTopic?: string;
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
  defaultSubject = '',
  defaultTopic = '',
  onRecordQuizScore,
}) => {
  const [activeMode, setActiveMode] = useState<'guide' | 'test'>('guide');
  const [subject, setSubject] = useState(defaultSubject || (history[0]?.subject || 'Mathematics'));
  const [topic, setTopic] = useState(defaultTopic || (history[0]?.topic || 'Polynomial Equations'));
  const [difficulty, setDifficulty] = useState<'Foundational' | 'Intermediate' | 'Challenge'>('Intermediate');
  const [questionCount, setQuestionCount] = useState<number>(4);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Result state
  const [studyGuide, setStudyGuide] = useState<StudyGuideData | null>(null);
  const [practiceTest, setPracticeTest] = useState<PracticeTestData | null>(null);

  // Practice test taking state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [scoreRecorded, setScoreRecorded] = useState(false);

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
        (h) => h.subject.toLowerCase() === subject.toLowerCase() && h.topic.toLowerCase() === topic.toLowerCase()
      );

      const res = await fetch('/api/ai/generate-study-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subject.trim(),
          topic: topic.trim(),
          currentStatus: currentTopicHistory?.status || 'Needs Review',
          currentAverage: currentTopicHistory?.average || 0,
        }),
      });

      if (!res.ok) throw new Error('Could not generate study guide.');
      const data = await res.json();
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
        }),
      });

      if (!res.ok) throw new Error('Could not generate practice test.');
      const data = await res.json();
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
  };

  const handleToggleHint = (qId: string) => {
    setShowHints((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleGradeQuiz = () => {
    if (!practiceTest) return;
    const answeredCount = Object.keys(selectedAnswers).length;
    if (answeredCount < practiceTest.questions.length) {
      const confirmProceed = window.confirm
        ? window.confirm(`You answered ${answeredCount} of ${practiceTest.questions.length} questions. Submit anyway?`)
        : true;
      if (!confirmProceed) return;
    }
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

  const quickSelectTopic = (hSubject: string, hTopic: string) => {
    setSubject(hSubject);
    setTopic(hTopic);
  };

  const { score: currentScore, total: currentTotal, percentage: currentPct } = calculateScore();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl my-auto bg-white border border-[#e2e7f0] rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="p-5 sm:p-6 border-b border-[#e2e7f0] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#4169e1] font-bold text-lg">
              ✨
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#202b45] flex items-center gap-2">
                Acadastra Gemini AI Studio
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#4169e1]">
                  Gemini 2.5/3.8
                </span>
              </h3>
              <p className="text-xs text-[#68738a] mt-0.5">
                Generate personalized study guides or custom interactive practice quizzes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#68738a] hover:text-[#202b45] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-[#e2e7f0] bg-slate-50 px-6 shrink-0 text-xs font-semibold">
          <button
            onClick={() => setActiveMode('guide')}
            className={`py-3 px-4 border-b-2 transition-colors cursor-pointer ${
              activeMode === 'guide'
                ? 'border-[#4169e1] text-[#4169e1] font-bold bg-white'
                : 'border-transparent text-[#68738a] hover:text-[#202b45]'
            }`}
          >
            📖 Personalized Study Guide
          </button>
          <button
            onClick={() => setActiveMode('test')}
            className={`py-3 px-4 border-b-2 transition-colors cursor-pointer ${
              activeMode === 'test'
                ? 'border-[#4169e1] text-[#4169e1] font-bold bg-white'
                : 'border-transparent text-[#68738a] hover:text-[#202b45]'
            }`}
          >
            🎯 Interactive Practice Test
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 bg-[#fcfdfe]">
          {/* Topic Configuration Form */}
          <div className="bg-white border border-[#e2e7f0] rounded-xl p-4 shadow-xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#202b45] mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Mathematics"
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-[#e2e7f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4169e1]/20 focus:border-[#4169e1]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202b45] mb-1">
                  Topic
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Polynomial Equations"
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-[#e2e7f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4169e1]/20 focus:border-[#4169e1]"
                />
              </div>
            </div>

            {/* Quick-pick from current recorded topics */}
            {history.length > 0 && (
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[11px] text-[#68738a] font-medium mr-1">
                  Your Priority Topics:
                </span>
                {history.slice(0, 4).map((h) => (
                  <button
                    key={`${h.subject}-${h.topic}`}
                    type="button"
                    onClick={() => quickSelectTopic(h.subject, h.topic)}
                    className="px-2.5 py-1 text-[11px] rounded bg-slate-100 hover:bg-blue-50 hover:text-[#4169e1] border border-slate-200 transition-colors cursor-pointer"
                  >
                    {h.subject}: {h.topic} ({h.latest}%)
                  </button>
                ))}
              </div>
            )}

            {/* Extra options for practice test */}
            {activeMode === 'test' && (
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-[#202b45] mb-1">
                    Difficulty Level
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e: any) => setDifficulty(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-[#e2e7f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4169e1]/20 focus:border-[#4169e1] bg-white"
                  >
                    <option value="Foundational">Foundational (Core Concepts)</option>
                    <option value="Intermediate">Intermediate (Standard Exam)</option>
                    <option value="Challenge">Challenge (Advanced Mastery)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#202b45] mb-1">
                    Question Count
                  </label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-[#e2e7f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4169e1]/20 focus:border-[#4169e1] bg-white"
                  >
                    <option value={3}>3 Questions (Quick Audit)</option>
                    <option value={4}>4 Questions (Balanced Quiz)</option>
                    <option value={5}>5 Questions (Comprehensive)</option>
                  </select>
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                disabled={loading}
                onClick={activeMode === 'guide' ? handleGenerateStudyGuide : handleGeneratePracticeTest}
                className="w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-[#4169e1] hover:bg-[#3457c5] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Gemini AI is crafting your {activeMode === 'guide' ? 'Study Guide' : 'Practice Test'}...</span>
                  </>
                ) : (
                  <span>
                    Generate {activeMode === 'guide' ? 'AI Study Guide' : 'AI Practice Test'}
                  </span>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
              {error}
            </div>
          )}

          {/* Render Study Guide Content */}
          {activeMode === 'guide' && studyGuide && (
            <div className="bg-white border border-[#e2e7f0] rounded-xl p-6 shadow-xs space-y-6">
              <div className="border-b border-[#e2e7f0] pb-4">
                <span className="text-[11px] font-bold tracking-wider uppercase text-[#4169e1]">
                  AI Study Guide
                </span>
                <h4 className="text-xl font-bold text-[#202b45] mt-0.5">
                  {studyGuide.title}
                </h4>
                <p className="text-xs text-[#68738a] mt-2 leading-relaxed">
                  {studyGuide.overview}
                </p>
              </div>

              {/* Core Principles */}
              <div>
                <h5 className="text-xs font-bold uppercase tracking-wider text-[#202b45] mb-2">
                  Key Concepts & First Principles
                </h5>
                <ul className="space-y-2">
                  {studyGuide.corePrinciples.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs text-[#202b45] bg-[#edf2ff]/50 p-2.5 rounded-lg border border-[#e2e7f0]">
                      <span className="font-bold text-[#4169e1] shrink-0">0{i + 1}.</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Step by step worked problem */}
              <div className="bg-slate-50 border border-[#e2e7f0] rounded-xl p-4">
                <h5 className="text-xs font-bold uppercase tracking-wider text-[#202b45] mb-1.5">
                  Worked Problem Walkthrough
                </h5>
                <p className="text-xs font-semibold text-[#4169e1] mb-3">
                  Prompt: {studyGuide.workedExample.problem}
                </p>
                <div className="space-y-2 text-xs text-[#202b45]">
                  {studyGuide.workedExample.steps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2 pl-2 border-l-2 border-[#4169e1]">
                      <span className="font-bold text-[#68738a]">Step {idx + 1}:</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200 text-xs font-bold text-emerald-700 bg-emerald-50 p-2 rounded-lg">
                  ✓ Final Verified Answer: {studyGuide.workedExample.answer}
                </div>
              </div>

              {/* Pitfalls & Formulas Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3.5">
                  <h5 className="text-xs font-bold text-amber-900 mb-2 flex items-center gap-1.5">
                    <span>⚠️ Exam Pitfalls to Avoid</span>
                  </h5>
                  <ul className="space-y-1.5 text-xs text-amber-950">
                    {studyGuide.pitfalls.map((pf, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-amber-600 shrink-0">•</span>
                        <span>{pf}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3.5">
                  <h5 className="text-xs font-bold text-blue-900 mb-2 flex items-center gap-1.5">
                    <span>📐 Essential Formulas & Rules</span>
                  </h5>
                  <ul className="space-y-1.5 text-xs text-blue-950 font-mono">
                    {studyGuide.keyFormulas.map((kf, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-[#4169e1] shrink-0">•</span>
                        <span>{kf}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* High yield exam tip */}
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3.5 text-xs text-indigo-900 flex items-start gap-2.5">
                <span className="text-base shrink-0">💡</span>
                <div>
                  <strong className="block font-bold mb-0.5">High-Yield Exam Strategy:</strong>
                  <span>{studyGuide.examTip}</span>
                </div>
              </div>
            </div>
          )}

          {/* Render Practice Test Content */}
          {activeMode === 'test' && practiceTest && (
            <div className="bg-white border border-[#e2e7f0] rounded-xl p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#e2e7f0] gap-2">
                <div>
                  <span className="text-[11px] font-bold tracking-wider uppercase text-[#4169e1]">
                    Interactive Practice Quiz ({practiceTest.difficulty})
                  </span>
                  <h4 className="text-lg font-bold text-[#202b45] mt-0.5">
                    {practiceTest.title}
                  </h4>
                </div>

                {quizSubmitted && (
                  <div className="flex items-center gap-3 bg-[#edf2ff] border border-blue-200 px-3.5 py-1.5 rounded-xl">
                    <div className="text-right">
                      <span className="block text-[10px] text-[#68738a] uppercase font-semibold">Your Result</span>
                      <span className="text-base font-bold text-[#4169e1]">
                        {currentScore} / {currentTotal} ({currentPct}%)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Questions List */}
              <div className="space-y-6">
                {practiceTest.questions.map((q, qIndex) => {
                  const isAnswered = selectedAnswers[q.id] !== undefined;
                  const isCorrect = selectedAnswers[q.id] === q.correctIndex;

                  return (
                    <div key={q.id} className="border border-[#e2e7f0] rounded-xl p-4 bg-[#fcfdfe] space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-xs sm:text-sm font-semibold text-[#202b45] flex items-start gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-200 text-[#202b45] flex items-center justify-center text-xs shrink-0 font-bold">
                            {qIndex + 1}
                          </span>
                          <span>{q.question}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleHint(q.id)}
                          className="text-[11px] font-medium text-[#4169e1] hover:underline shrink-0 cursor-pointer"
                        >
                          {showHints[q.id] ? 'Hide Hint' : '💡 Hint'}
                        </button>
                      </div>

                      {showHints[q.id] && (
                        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
                          <strong>Hint:</strong> {q.hint}
                        </div>
                      )}

                      {/* Options */}
                      <div className="space-y-2">
                        {q.options.map((option, optIdx) => {
                          const isSelected = selectedAnswers[q.id] === optIdx;
                          let optStyle = 'border-[#e2e7f0] hover:bg-slate-50 text-[#202b45]';

                          if (quizSubmitted) {
                            if (optIdx === q.correctIndex) {
                              optStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                            } else if (isSelected) {
                              optStyle = 'border-red-400 bg-red-50 text-red-900 line-through';
                            } else {
                              optStyle = 'border-slate-200 opacity-60 text-slate-500';
                            }
                          } else if (isSelected) {
                            optStyle = 'border-[#4169e1] bg-blue-50/70 text-[#4169e1] font-semibold';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() => handleSelectAnswer(q.id, optIdx)}
                              className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm transition-all flex items-center justify-between cursor-pointer ${optStyle}`}
                            >
                              <span>{option}</span>
                              {quizSubmitted && optIdx === q.correctIndex && (
                                <span className="text-emerald-600 font-bold ml-2">✓ Correct</span>
                              )}
                              {quizSubmitted && isSelected && optIdx !== q.correctIndex && (
                                <span className="text-red-500 font-bold ml-2">✗ Incorrect</span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation after submission */}
                      {quizSubmitted && (
                        <div className={`p-3 rounded-lg text-xs ${isCorrect ? 'bg-emerald-50 border border-emerald-200 text-emerald-950' : 'bg-slate-50 border border-slate-200 text-slate-800'}`}>
                          <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#e2e7f0] flex flex-col sm:flex-row items-center justify-between gap-3">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleGradeQuiz}
                    className="w-full sm:w-auto px-6 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#4169e1] hover:bg-[#3457c5] rounded-lg transition-colors cursor-pointer shadow-xs"
                  >
                    Submit Answers & Calculate Score
                  </button>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-between">
                    <button
                      type="button"
                      disabled={scoreRecorded}
                      onClick={handleSaveScoreToHistory}
                      className={`w-full sm:w-auto px-6 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer shadow-xs ${
                        scoreRecorded
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-[#4169e1] hover:bg-[#3457c5] text-white'
                      }`}
                    >
                      {scoreRecorded ? '✓ Score Recorded to My Progress!' : 'Record Score to My Acadastra Progress'}
                    </button>

                    <button
                      type="button"
                      onClick={handleGeneratePracticeTest}
                      className="text-xs font-semibold text-[#4169e1] hover:underline cursor-pointer"
                    >
                      ↻ Try Another Quiz on this Topic
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
