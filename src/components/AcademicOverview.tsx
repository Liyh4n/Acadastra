import React from 'react';
import { ScoreEntry, StudySession, StudyTask, TopicHistory } from '../types.ts';
import { computeWeightedGrade, formatDuration } from '../analysis.ts';

interface AcademicOverviewProps {
  scores: ScoreEntry[];
  history: TopicHistory[];
  tasks: StudyTask[];
  sessions?: StudySession[];
}

export const AcademicOverview: React.FC<AcademicOverviewProps> = ({
  scores,
  history,
  tasks,
  sessions = [],
}) => {
  const average = scores.length
    ? Math.round(
        scores.reduce((sum, item) => sum + item.percentage, 0) / scores.length
      )
    : 0;

  const weighted = computeWeightedGrade(scores);

  const reviewCount = history.filter((item) => item.latest < 80).length;
  const totalMinutes =
    scores.reduce((sum, item) => sum + (item.durationMinutes || 0), 0) +
    sessions.reduce((sum, item) => sum + item.minutes, 0);

  const pendingTasks = tasks.filter((t) => !t.completed).length;
  const completedTasks = tasks.filter((t) => t.completed).length;

  const latestDate = scores.length
    ? scores.reduce((max, item) => {
        const ts = new Date(item.date).getTime();
        return ts > max ? ts : max;
      }, 0)
    : 0;

  return (
    <section
      id="overview-section"
      className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[var(--border)]"
    >
      <div className="py-4 sm:py-5 pr-4 sm:pr-6 lg:pr-8 border-r border-b lg:border-b-0 border-[var(--border)]">
        <p className="text-xs font-medium text-[var(--muted)] mb-1">
          Average accuracy
        </p>
        <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text)] tabular-nums">
          {average}%
        </p>
        <div className="w-24 sm:w-28 bg-[var(--surface-subtle)] h-1.5 rounded-full overflow-hidden mt-2.5 sm:mt-3">
          <div
            className="bg-[var(--primary)] h-full transition-all duration-300 rounded-full"
            style={{ width: `${Math.min(100, Math.max(0, average))}%` }}
          />
        </div>
        {weighted.projectedGrade !== null && (
          <p className="text-[11px] text-[var(--muted)] mt-2 tabular-nums">
            Weighted:{' '}
            <span className="font-mono font-semibold text-[var(--primary)]">
              {weighted.projectedGrade}%
            </span>
          </p>
        )}
      </div>

      <div className="py-4 sm:py-5 pl-4 sm:pl-6 lg:px-8 border-b lg:border-b-0 lg:border-r border-[var(--border)]">
        <p className="text-xs font-medium text-[var(--muted)] mb-1">
          Outputs
        </p>
        <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text)] tabular-nums">
          {scores.length}
        </p>
        <p className="text-[11px] sm:text-xs text-[var(--muted)] mt-2 sm:mt-2.5 tabular-nums truncate">
          {latestDate > 0
            ? `Updated ${new Date(latestDate).toLocaleDateString([], {
                month: 'short',
                day: 'numeric',
              })}`
            : 'No outputs yet'}
        </p>
      </div>

      <div className="py-4 sm:py-5 pr-4 sm:pr-6 lg:px-8 border-r border-[var(--border)]">
        <p className="text-xs font-medium text-[var(--muted)] mb-1">
          Study time
        </p>
        <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text)] tabular-nums">
          {totalMinutes > 0 ? formatDuration(totalMinutes) : '0 min'}
        </p>
        <p className="text-[11px] sm:text-xs text-[var(--muted)] mt-2 sm:mt-2.5 tabular-nums truncate">
          {reviewCount} {reviewCount === 1 ? 'topic' : 'topics'} below 80%
        </p>
      </div>

      <div className="py-4 sm:py-5 pl-4 sm:pl-6 lg:pl-8">
        <p className="text-xs font-medium text-[var(--muted)] mb-1">
          Open tasks
        </p>
        <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text)] tabular-nums">
          {pendingTasks}
        </p>
        <p className="text-[11px] sm:text-xs text-[var(--muted)] mt-2 sm:mt-2.5 tabular-nums truncate">
          {completedTasks} completed
        </p>
      </div>
    </section>
  );
};
