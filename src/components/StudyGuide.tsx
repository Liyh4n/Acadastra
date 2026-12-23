import React, { useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Sparkles,
  Target,
} from 'lucide-react';
import { TopicHistory } from '../types.ts';

interface StudyGuideProps {
  history: TopicHistory[];
  educationLevel: string;
  onOpenGeminiModal?: (
    subject?: string,
    topic?: string,
    mode?: 'guide' | 'test'
  ) => void;
}

export const StudyGuide: React.FC<StudyGuideProps> = ({
  history,
  educationLevel,
  onOpenGeminiModal,
}) => {
  const [activeDrillTopic, setActiveDrillTopic] = useState<string | null>(null);
  const [drills, setDrills] = useState<Record<string, any[]>>({});
  const [drillLevelCache, setDrillLevelCache] = useState<Record<string, string>>(
    {}
  );
  const [loadingDrill, setLoadingDrill] = useState<string | null>(null);
  const [drillErrors, setDrillErrors] = useState<Record<string, string>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<
    Record<string, boolean>
  >({});

  // Lowest recent score first (highest priority)
  const sortedHistory = [...history].sort((a, b) => a.latest - b.latest);

  const fetchDrill = async (
    subject: string,
    topic: string,
    priority: string
  ) => {
    const key = `${subject}-${topic}`;

    if (activeDrillTopic === key) {
      setActiveDrillTopic(null);
      return;
    }

    setActiveDrillTopic(key);

    if (drills[key] && drillLevelCache[key] === educationLevel) {
      return;
    }

    setLoadingDrill(key);
    setDrillErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    try {
      const res = await fetch('/api/ai-drill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, topic, priority, educationLevel }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDrillErrors((prev) => ({
          ...prev,
          [key]: data.error || 'Could not generate practice drills.',
        }));
        return;
      }
      setDrills((prev) => ({ ...prev, [key]: data.drills || [] }));
      setDrillLevelCache((prev) => ({ ...prev, [key]: educationLevel }));
    } catch (err: any) {
      setDrillErrors((prev) => ({
        ...prev,
        [key]: err?.message || 'Network error while generating drills.',
      }));
    } finally {
      setLoadingDrill(null);
    }
  };

  const toggleSolution = (drillKey: string) => {
    setRevealedSolutions((prev) => ({
      ...prev,
      [drillKey]: !prev[drillKey],
    }));
  };

  const renderTrend = (trend: TopicHistory['trend']) => {
    switch (trend) {
      case 'Improving':
        return (
          <span className="inline-flex items-center gap-1 font-medium text-[var(--success)]">
            <ArrowUpRight className="w-3.5 h-3.5" />
            Improving
          </span>
        );
      case 'Declining':
        return (
          <span className="inline-flex items-center gap-1 font-medium text-[var(--danger)]">
            <ArrowDownRight className="w-3.5 h-3.5" />
            Declining
          </span>
        );
      case 'Steady':
        return (
          <span className="inline-flex items-center gap-1 font-medium text-[var(--primary)]">
            <ArrowRight className="w-3.5 h-3.5" />
            Steady
          </span>
        );
      default:
        return (
          <span className="font-medium text-[var(--primary)]">
            First attempt
          </span>
        );
    }
  };

  return (
    <section
      id="guide-section"
      className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 transition-colors"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--border)] mb-5 gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text)]">
            Personalized Study Guide
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Prioritized topics tuned for <span className="font-medium text-[var(--text)]">{educationLevel}</span>, with on-demand AI guides and drills
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs shrink-0">
          <span className="text-[var(--muted)] tabular-nums">
            {sortedHistory.length} active {sortedHistory.length === 1 ? 'topic' : 'topics'}
          </span>
          {onOpenGeminiModal && (
            <button
              type="button"
              onClick={() => onOpenGeminiModal('', '', 'guide')}
              className="px-3 py-1.5 font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Studio</span>
            </button>
          )}
        </div>
      </div>

      {sortedHistory.length === 0 ? (
        <div className="p-8 bg-[var(--background)] border border-dashed border-[var(--border)] rounded-xl text-center">
          <p className="font-semibold text-sm text-[var(--text)] mb-1">
            No practice records yet
          </p>
          <p className="text-xs text-[var(--muted)] mb-4">
            Record a score or launch a practice quiz to populate your study plan.
          </p>
          {onOpenGeminiModal && (
            <button
              type="button"
              onClick={() => onOpenGeminiModal('', '', 'test')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[var(--primary)] rounded-lg hover:bg-[var(--primary-hover)] transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Take First AI Practice Quiz</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {sortedHistory.map((item) => {
            const drillKey = `${item.subject}-${item.topic}`;
            const isDrillOpen = activeDrillTopic === drillKey;
            const currentDrills = drills[drillKey] || [];
            const priorityColor =
              item.priority === 'High'
                ? 'var(--danger)'
                : item.priority === 'Medium'
                ? 'var(--warning)'
                : 'var(--success)';

            return (
              <div
                key={drillKey}
                className="bg-[var(--primary-light)] border border-[var(--border)] rounded-xl p-5 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="text-base font-bold text-[var(--text)]">
                      {item.subject}: {item.topic}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)] mt-1 tabular-nums">
                      <span className="font-semibold text-[var(--text)]">
                        Latest: {item.latest}%
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Avg: {item.average}%</span>
                      <span aria-hidden="true">·</span>
                      {renderTrend(item.trend)}
                      <span aria-hidden="true">·</span>
                      <span
                        className="font-semibold"
                        style={{ color: priorityColor }}
                      >
                        {item.priority} Priority
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.attemptCount} attempt
                        {item.attemptCount > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {onOpenGeminiModal && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenGeminiModal(item.subject, item.topic, 'guide')
                        }
                        className="px-2.5 py-1.5 text-xs font-semibold text-[var(--text)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>AI Guide</span>
                      </button>
                    )}

                    {onOpenGeminiModal && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenGeminiModal(item.subject, item.topic, 'test')
                        }
                        className="px-2.5 py-1.5 text-xs font-semibold text-[var(--primary)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Target className="w-3.5 h-3.5" />
                        <span>AI Quiz</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        fetchDrill(item.subject, item.topic, item.priority)
                      }
                      className="px-2.5 py-1.5 text-xs font-semibold text-[var(--text)] bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-subtle)] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isDrillOpen ? 'Hide Drills' : 'Quick Drills'}
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[var(--text)] leading-relaxed">
                  <span className="font-semibold text-[var(--primary)] mr-1.5">
                    Recommended next step:
                  </span>
                  {item.activity}
                </p>

                {isDrillOpen && (
                  <div className="mt-4 pt-4 border-t border-[var(--border)]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                      <h4 className="text-xs font-bold text-[var(--text)]">
                        Practice Drill for {item.topic}
                      </h4>
                      <span className="text-[11px] text-[var(--muted)]">
                        Calibrated for {educationLevel}
                      </span>
                    </div>

                    {loadingDrill === drillKey ? (
                      <div className="py-6 text-center text-xs text-[var(--muted)] flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
                        <span>Generating targeted drills…</span>
                      </div>
                    ) : drillErrors[drillKey] ? (
                      <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 rounded-lg text-xs">
                        {drillErrors[drillKey]}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {currentDrills.map((drill, dIdx) => {
                          const solKey = `${drillKey}-${dIdx}`;
                          const isSolRevealed = revealedSolutions[solKey];

                          return (
                            <div
                              key={dIdx}
                              className="bg-[var(--surface)] rounded-lg p-4 border border-[var(--border)] text-xs"
                            >
                              <div className="flex items-baseline justify-between mb-1.5">
                                <span className="font-semibold text-[var(--text)]">
                                  Question {dIdx + 1} · {drill.difficulty}
                                </span>
                              </div>
                              <p className="text-[var(--text)] font-medium mb-2.5 leading-relaxed">
                                {drill.question}
                              </p>

                              <div className="bg-[var(--background)] p-2.5 rounded-md border border-[var(--border)] mb-2.5 text-[var(--muted)]">
                                <strong className="text-[var(--text)] mr-1">
                                  Hint:
                                </strong>
                                {drill.hint}
                              </div>

                              <button
                                type="button"
                                onClick={() => toggleSolution(solKey)}
                                className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
                              >
                                {isSolRevealed ? 'Hide Solution' : 'Reveal Solution'}
                              </button>

                              {isSolRevealed && (
                                <div className="mt-2.5 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-lg text-emerald-900 dark:text-emerald-200">
                                  <strong className="block mb-1">
                                    Step-by-step solution:
                                  </strong>
                                  <span className="whitespace-pre-line leading-relaxed">
                                    {drill.solution}
                                  </span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
