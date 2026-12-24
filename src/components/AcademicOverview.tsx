import React from 'react';
import { ScoreEntry, StudySession, StudyTask, TopicHistory } from '../types.ts';
import { formatDuration } from '../analysis.ts';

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
      className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[var(--border)] divide-y sm:divide-y-0 lg:divide-x divide-[var(--border)]"
    >
      <div className="py-5 pr-6 lg:pr-8">
        <p className="text-xs font-medium text-[var(--muted)] mb-1.5">
          Average accuracy
        </p>
        <p className="text-3xl font-semibold tracking-tight text-[var(--text)] tabular-nums">
          {average}%
        </p>
        <div className="w-28 bg-[var(--surface-subtle)] h-1.5 rounded-full overflow-hidden mt-3">
          <div
            className="bg-[var(--primary)] h-full transition-all duration-300 rounded-full"
            style={{ width: `${Math.min(100, Math.max(0, average))}%` }}
          />
        </div>
      </div>

      <div className="py-5 pl-6 lg:px-8 sm:border-l border-[var(--border)] lg:border-l-0">
        <p className="text-xs font-medium text-[var(--muted)] mb-1.5">
          Practice attempts
        </p>
        <p className="text-3xl font-semibold tracking-tight text-[var(--text)] tabular-nums">
          {scores.length}
        </p>
        <p className="text-xs text-[var(--muted)] mt-2.5 tabular-nums">
          {latestDate > 0
            ? `Updated ${new Date(latestDate).toLocaleDateString([], {
                month: 'short',
                day: 'numeric',
              })}`
            : 'No attempts logged yet'}
        </p>
      </div>

      <div className="py-5 pr-6 lg:px-8 border-t lg:border-t-0 border-[var(--border)]">
        <p className="text-xs font-medium text-[var(--muted)] mb-1.5">
          Study time
        </p>
        <p className="text-3xl font-semibold tracking-tight text-[var(--text)] tabular-nums">
          {totalMinutes > 0 ? formatDuration(totalMinutes) : '0 min'}
        </p>
        <p className="text-xs text-[var(--muted)] mt-2.5 tabular-nums">
          {reviewCount} {reviewCount === 1 ? 'topic' : 'topics'} below 80%
        </p>
      </div>

      <div className="py-5 pl-6 lg:pl-8 border-t lg:border-t-0 sm:border-l lg:border-l-0 border-[var(--border)]">
        <p className="text-xs font-medium text-[var(--muted)] mb-1.5">
          Open tasks
        </p>
        <p className="text-3xl font-semibold tracking-tight text-[var(--text)] tabular-nums">
          {pendingTasks}
        </p>
        <p className="text-xs text-[var(--muted)] mt-2.5 tabular-nums">
          {completedTasks} completed
        </p>
      </div>
    </section>
  );
};
