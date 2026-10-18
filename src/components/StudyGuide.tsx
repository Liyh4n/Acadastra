import React, { useState } from 'react';
import { TopicHistory } from '../types.ts';

interface StudyGuideProps {
  history: TopicHistory[];
  onOpenGeminiModal?: (subject?: string, topic?: string, mode?: 'guide' | 'test') => void;
}

export const StudyGuide: React.FC<StudyGuideProps> = ({
  history,
  onOpenGeminiModal,
}) => {
  const [activeDrillTopic, setActiveDrillTopic] = useState<string | null>(null);
  const [drills, setDrills] = useState<Record<string, any[]>>({});
  const [loadingDrill, setLoadingDrill] = useState<string | null>(null);
  const [revealedSolutions, setRevealedSolutions] = useState<
    Record<string, boolean>
  >({});

  // Sort by urgency: lowest recent score first (highest priority)
  const sortedHistory = [...history].sort((a, b) => {
    return a.latest - b.latest;
  });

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

    if (drills[key]) {
      return;
    }

    setLoadingDrill(key);
    try {
      const res = await fetch('/api/ai-drill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, topic, priority }),
      });

      if (res.ok) {
        const data = await res.json();
        setDrills((prev) => ({ ...prev, [key]: data.drills || [] }));
      }
    } catch (err) {
      console.error('Failed to fetch drills:', err);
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

  return (
    <section id="guide-section" className="bg-white border border-[#e2e7f0] rounded-xl p-6 shadow-xs mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#e2e7f0] mb-4 gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#202b45] flex items-center gap-2">
            Personalized Study Guide & AI Mentor
          </h2>
          <p className="text-xs text-[#68738a] mt-0.5">
            Rule-based prescriptive actions prioritized by urgency, with on-demand Gemini AI generators
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onOpenGeminiModal && (
            <button
              onClick={() => onOpenGeminiModal()}
              className="px-3 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <span>✨</span>
              <span>Gemini AI Studio</span>
            </button>
          )}
          <span className="text-xs font-medium text-[#68738a] bg-slate-100 px-2 py-1 rounded-md">
            {sortedHistory.length} Active Tracks
          </span>
        </div>
      </div>

      {sortedHistory.length === 0 ? (
        <div className="p-8 bg-[#edf2ff] rounded-xl text-center text-[#68738a] text-sm">
          <p className="font-semibold text-[#202b45] mb-1">No practice records yet.</p>
          <p className="text-xs mb-3">Record a score or generate an AI practice test to populate your study recommendations.</p>
          {onOpenGeminiModal && (
            <button
              onClick={() => onOpenGeminiModal()}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#4169e1] rounded-lg hover:bg-[#3457c5] transition-colors cursor-pointer"
            >
              ✨ Generate First Practice Quiz with Gemini
            </button>
          )}
        </div>
      ) : (
        <div id="recommendations" className="space-y-4">
          {sortedHistory.map((item) => {
            const drillKey = `${item.subject}-${item.topic}`;
            const isDrillOpen = activeDrillTopic === drillKey;
            const currentDrills = drills[drillKey] || [];

            // Trend styling
            const getTrendIcon = (trend: TopicHistory['trend']) => {
              switch (trend) {
                case 'Improving':
                  return '↗ Improving';
                case 'Declining':
                  return '↘ Declining';
                case 'Steady':
                  return '→ Steady';
                default:
                  return '★ First attempt';
              }
            };

            const getPriorityColor = (priority: TopicHistory['priority']) => {
              switch (priority) {
                case 'High':
                  return 'text-[#dc2626] font-bold';
                case 'Medium':
                  return 'text-[#d97706] font-bold';
                default:
                  return 'text-[#16865c] font-bold';
              }
            };

            return (
              <div
                key={drillKey}
                className="bg-[#edf2ff] border border-[#d0dcfa] rounded-xl p-5 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2">
                  <div>
                    <h3 className="text-base font-bold text-[#202b45]">
                      {item.subject}: {item.topic}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#68738a] mt-1">
                      <span className="tabular-nums font-semibold text-[#202b45]">
                        Latest: {item.latest}%
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Avg: {item.average}%</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#4169e1]">
                        {getTrendIcon(item.trend)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={getPriorityColor(item.priority)}>
                        {item.priority} Priority
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.attemptCount} attempt{item.attemptCount > 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  {/* Action group */}
                  <div className="flex items-center gap-1.5 self-start">
                    {onOpenGeminiModal && (
                      <button
                        onClick={() => onOpenGeminiModal(item.subject, item.topic, 'guide')}
                        className="px-2.5 py-1.5 text-xs font-semibold text-indigo-700 bg-white border border-indigo-200 rounded-lg hover:bg-indigo-50 transition-colors cursor-pointer shadow-2xs whitespace-nowrap flex items-center gap-1"
                        title="Generate structured study guide with Gemini"
                      >
                        <span>✨</span>
                        <span>AI Guide</span>
                      </button>
                    )}

                    {onOpenGeminiModal && (
                      <button
                        onClick={() => onOpenGeminiModal(item.subject, item.topic, 'test')}
                        className="px-2.5 py-1.5 text-xs font-semibold text-[#4169e1] bg-white border border-[#d0dcfa] rounded-lg hover:bg-[#f0f4ff] transition-colors cursor-pointer shadow-2xs whitespace-nowrap flex items-center gap-1"
                        title="Take practice quiz generated by Gemini"
                      >
                        <span>🎯</span>
                        <span>AI Quiz</span>
                      </button>
                    )}

                    <button
                      onClick={() =>
                        fetchDrill(item.subject, item.topic, item.priority)
                      }
                      className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
                    >
                      {isDrillOpen ? 'Hide' : 'Quick Drills'}
                    </button>
                  </div>
                </div>

                <div className="mt-3 bg-white/80 p-3 rounded-lg border border-[#e2e7f0] text-sm text-[#202b45]">
                  <span className="font-semibold text-[#4169e1] mr-1.5">
                    Prescriptive Recommendation:
                  </span>
                  {item.activity}
                </div>

                {/* Interactive Practice Drill Expansion */}
                {isDrillOpen && (
                  <div className="mt-4 pt-4 border-t border-[#d0dcfa]/70">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-bold text-[#202b45] uppercase tracking-wider">
                        Targeted Practice Drill for {item.topic}
                      </h4>
                      <span className="text-xs text-[#68738a]">
                        Interactive AI reinforcement questions
                      </span>
                    </div>

                    {loadingDrill === drillKey ? (
                      <div className="py-6 text-center text-xs text-[#68738a] flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-[#4169e1] border-t-transparent rounded-full animate-spin" />
                        Generating targeted practice drills...
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {currentDrills.map((drill, dIdx) => {
                          const solKey = `${drillKey}-${dIdx}`;
                          const isSolRevealed = revealedSolutions[solKey];

                          return (
                            <div
                              key={dIdx}
                              className="bg-white rounded-lg p-3.5 border border-[#e2e7f0] text-xs shadow-2xs"
                            >
                              <div className="flex items-baseline justify-between mb-1.5">
                                <span className="font-bold text-[#202b45]">
                                  Question {dIdx + 1} ({drill.difficulty})
                                </span>
                                <span className="text-[#68738a]">
                                  Drill Item
                                </span>
                              </div>
                              <p className="text-[#202b45] font-medium mb-2 leading-relaxed">
                                {drill.question}
                              </p>

                              <div className="bg-[#f8fafc] p-2.5 rounded border border-[#edf2f7] mb-2.5 text-[#68738a]">
                                <strong className="text-[#202b45] mr-1">
                                  Hint:
                                </strong>
                                {drill.hint}
                              </div>

                              <button
                                onClick={() => toggleSolution(solKey)}
                                className="text-xs font-semibold text-[#4169e1] hover:underline cursor-pointer block"
                              >
                                {isSolRevealed
                                  ? 'Hide Explanation & Solution'
                                  : 'Reveal Solution'}
                              </button>

                              {isSolRevealed && (
                                <div className="mt-2.5 p-2.5 bg-[#f0fdf4] border border-[#bbf7d0] rounded text-[#166534]">
                                  <strong className="block mb-0.5">
                                    Solution & Validation:
                                  </strong>
                                  {drill.solution}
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
