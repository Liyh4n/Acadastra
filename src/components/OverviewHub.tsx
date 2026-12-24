import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, X } from 'lucide-react';
import {
  ScoreEntry,
  StudySession,
  StudyTask,
  TopicHistory,
  UserProfile,
  WorkspacePage,
} from '../types.ts';
import { AcademicOverview } from './AcademicOverview.tsx';

interface OverviewHubProps {
  scores: ScoreEntry[];
  history: TopicHistory[];
  tasks: StudyTask[];
  sessions: StudySession[];
  onNavigate: (page: WorkspacePage) => void;
  onToggleTask: (id: string) => void;
  onTrySample?: () => void;
  onOpenProfile?: () => void;
  user?: UserProfile | null;
}

function formatDueDate(isoDate: string): string {
  if (!isoDate) return 'No date';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  });
}

export const OverviewHub: React.FC<OverviewHubProps> = ({
  scores,
  history,
  tasks,
  sessions,
  onNavigate,
  onToggleTask,
  onTrySample,
  onOpenProfile,
  user,
}) => {
  const [promptDismissed, setPromptDismissed] = useState(false);
  const upcomingTasks = [...tasks]
    .filter((t) => !t.completed)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const priorityOrder: Record<TopicHistory['priority'], number> = {
    High: 0,
    Medium: 1,
    Maintenance: 2,
  };
  const focusTopics = [...history]
    .sort((a, b) => {
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return a.latest - b.latest;
    })
    .slice(0, 4);

  const isEmpty =
    scores.length === 0 && tasks.length === 0 && sessions.length === 0;

  return (
    <div className="space-y-10">
      <AcademicOverview
        scores={scores}
        history={history}
        tasks={tasks}
        sessions={sessions}
      />

      {isEmpty && onTrySample ? (
        <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 px-4 border border-[var(--border)] bg-[var(--surface)] rounded-md text-xs">
          <span className="text-[var(--muted)]">
            Exploring as a guest? Load sample tasks, study sessions, and practice scores to see how everything fits together.
          </span>
          <button
            type="button"
            onClick={onTrySample}
            className="font-semibold text-[var(--primary)] hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            Try sample
          </button>
        </div>
      ) : (
        !user &&
        !promptDismissed &&
        onOpenProfile && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 py-3 px-4 border border-[var(--border)] bg-[var(--surface)] rounded-md text-xs">
            <span className="text-[var(--muted)] leading-relaxed">
              Add your name and educational level to personalize your workspace and practice test prompts.
            </span>
            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenProfile}
                className="font-semibold text-[var(--primary)] hover:underline cursor-pointer whitespace-nowrap py-1"
              >
                Add profile
              </button>
              <button
                type="button"
                onClick={() => setPromptDismissed(true)}
                className="text-[var(--muted)] hover:text-[var(--text)] cursor-pointer p-1 -mr-1"
                aria-label="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )
      )}

      {/* Flat Two-Column Agenda & Focus List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Upcoming Tasks */}
        <section className="lg:col-span-7">
          <div className="flex items-baseline justify-between pb-3 border-b border-[var(--border)]">
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Upcoming tasks
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="text-xs font-medium text-[var(--primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <span>All tasks</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="py-10 text-xs text-[var(--muted)]">
              <p className="font-medium text-[var(--text)] mb-1">
                You&apos;re all caught up
              </p>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="text-[var(--primary)] font-medium hover:underline cursor-pointer"
              >
                Add a study task
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {upcomingTasks.map((task) => {
                const priorityColor =
                  task.priority === 'High'
                    ? 'var(--danger)'
                    : task.priority === 'Medium'
                      ? 'var(--warning)'
                      : 'var(--success)';
                return (
                  <li
                    key={task.id}
                    className="flex items-start justify-between gap-4 py-3.5"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        className="mt-0.5 text-[var(--muted)] hover:text-[var(--primary)] transition-colors cursor-pointer shrink-0"
                        aria-label="Mark task complete"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--text)] leading-snug">
                          {task.title}
                        </p>
                        <p className="text-xs text-[var(--muted)] mt-0.5 tabular-nums">
                          {task.subject}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span style={{ color: priorityColor }}>
                            {task.priority}
                          </span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          {task.estimatedMinutes} min
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-[var(--muted)] tabular-nums whitespace-nowrap shrink-0 pt-0.5">
                      {formatDueDate(task.dueDate)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Focus Next */}
        <section className="lg:col-span-5">
          <div className="flex items-baseline justify-between pb-3 border-b border-[var(--border)]">
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Needs attention
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('insights')}
              className="text-xs font-medium text-[var(--primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <span>Insights</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {focusTopics.length === 0 ? (
            <div className="py-10 text-xs text-[var(--muted)]">
              <p className="font-medium text-[var(--text)] mb-1">
                No scores logged yet
              </p>
              <button
                type="button"
                onClick={() => onNavigate('scores')}
                className="text-[var(--primary)] font-medium hover:underline cursor-pointer"
              >
                Log a practice attempt
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {focusTopics.map((item) => {
                const priorityColor =
                  item.priority === 'High'
                    ? 'var(--danger)'
                    : item.priority === 'Medium'
                      ? 'var(--warning)'
                      : 'var(--success)';
                return (
                  <li key={`${item.subject}-${item.topic}`} className="py-3.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm font-medium text-[var(--text)] truncate">
                        {item.subject} — {item.topic}
                      </p>
                      <span
                        className="text-xs font-mono font-semibold tabular-nums shrink-0"
                        style={{ color: priorityColor }}
                      >
                        {item.latest}%
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
                      {item.explanation}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
