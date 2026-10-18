import React from 'react';
import { ScoreEntry, TopicHistory } from '../types.ts';

interface AcademicOverviewProps {
  scores: ScoreEntry[];
  history: TopicHistory[];
}

export const AcademicOverview: React.FC<AcademicOverviewProps> = ({
  scores,
  history,
}) => {
  const average = scores.length
    ? Math.round(
        scores.reduce((sum, item) => sum + item.percentage, 0) / scores.length
      )
    : 0;

  const reviewCount = history.filter((item) => item.latest < 80).length;
  const goodProgressCount = history.filter((item) => item.latest >= 80).length;

  return (
    <section id="overview-section" className="mb-6">
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-xl font-bold text-[#202b45] tracking-tight">
          Your Academic Overview
        </h2>
        <div className="text-xs text-[#68738a] flex items-center gap-2">
          <span>{history.length} Unique Topics</span>
          <span aria-hidden="true">·</span>
          <span>{goodProgressCount} On Track</span>
          <span aria-hidden="true">·</span>
          <span>{reviewCount} Needs Attention</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Average Practice Score */}
        <div className="bg-white border border-[#e2e7f0] rounded-xl p-5 shadow-xs">
          <p className="text-xs font-semibold text-[#68738a] uppercase tracking-wider mb-2">
            Average Practice Score
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-[#202b45] tabular-nums">
              {average}%
            </h3>
            <span className="text-xs text-[#68738a]">overall mastery</span>
          </div>
          <div className="w-full bg-[#edf2ff] h-2 rounded-full overflow-hidden mt-3">
            <div
              className="bg-[#4169e1] h-full transition-all duration-500 rounded-full"
              style={{ width: `${Math.min(100, Math.max(0, average))}%` }}
            />
          </div>
        </div>

        {/* Card 2: Recorded Attempts */}
        <div className="bg-white border border-[#e2e7f0] rounded-xl p-5 shadow-xs">
          <p className="text-xs font-semibold text-[#68738a] uppercase tracking-wider mb-2">
            Recorded Attempts
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-[#202b45] tabular-nums">
              {scores.length}
            </h3>
            <span className="text-xs text-[#68738a]">logged quizzes</span>
          </div>
          <p className="text-xs text-[#68738a] mt-3">
            {scores.length > 0
              ? `Last updated ${new Date(scores[scores.length - 1]?.date || Date.now()).toLocaleDateString()}`
              : 'Start logging scores below'}
          </p>
        </div>

        {/* Card 3: Topics to Review */}
        <div className="bg-white border border-[#e2e7f0] rounded-xl p-5 shadow-xs">
          <p className="text-xs font-semibold text-[#68738a] uppercase tracking-wider mb-2">
            Topics to Review
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-[#202b45] tabular-nums">
              {reviewCount}
            </h3>
            <span className="text-xs text-[#68738a]">
              scoring below 80%
            </span>
          </div>
          <p className="text-xs text-[#68738a] mt-3">
            {reviewCount === 0 && history.length > 0
              ? 'Great job! All topics are in maintenance range.'
              : 'Prioritized in your study guide below'}
          </p>
        </div>
      </div>
    </section>
  );
};
