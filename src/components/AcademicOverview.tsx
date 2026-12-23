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

  const latestDate = scores.length
    ? scores.reduce((max, item) => {
        const ts = new Date(item.date).getTime();
        return ts > max ? ts : max;
      }, 0)
    : 0;

  return (
    <section id="overview-section">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-4">
        <h2 className="text-xl font-bold text-[var(--text)] tracking-tight">
          Academic Overview
        </h2>
        <div className="text-xs text-[var(--muted)] flex flex-wrap items-center gap-2 tabular-nums">
          <span>{history.length} topics</span>
          <span aria-hidden="true">·</span>
          <span>{goodProgressCount} on track</span>
          <span aria-hidden="true">·</span>
          <span>{reviewCount} to review</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 transition-colors">
          <p className="text-xs font-medium text-[var(--muted)] mb-2">
            Average practice score
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-[var(--text)] tabular-nums">
              {average}%
            </h3>
            <span className="text-xs text-[var(--muted)]">overall</span>
          </div>
          <div className="w-full bg-[var(--primary-light)] h-2 rounded-full overflow-hidden mt-3.5">
            <div
              className="bg-[var(--primary)] h-full transition-all duration-300 rounded-full"
              style={{ width: `${Math.min(100, Math.max(0, average))}%` }}
            />
          </div>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 transition-colors">
          <p className="text-xs font-medium text-[var(--muted)] mb-2">
            Recorded attempts
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-[var(--text)] tabular-nums">
              {scores.length}
            </h3>
            <span className="text-xs text-[var(--muted)]">logged activities</span>
          </div>
          <p className="text-xs text-[var(--muted)] mt-3.5 tabular-nums">
            {latestDate > 0
              ? `Last updated ${new Date(latestDate).toLocaleDateString()}`
              : 'Log your first score below'}
          </p>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 transition-colors">
          <p className="text-xs font-medium text-[var(--muted)] mb-2">
            Topics to review
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-[var(--text)] tabular-nums">
              {reviewCount}
            </h3>
            <span className="text-xs text-[var(--muted)]">below 80%</span>
          </div>
          <p className="text-xs text-[var(--muted)] mt-3.5">
            {reviewCount === 0 && history.length > 0
              ? 'All topics are currently on track.'
              : 'Prioritized in your study guide below'}
          </p>
        </div>
      </div>
    </section>
  );
};
