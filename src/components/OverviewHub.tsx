import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Plus, Trash2, X } from 'lucide-react';
import {
  ScoreEntry,
  StudySession,
  StudyTask,
  TopicHistory,
  UserProfile,
  WorkspacePage,
} from '../types.ts';
import { AcademicOverview } from './AcademicOverview.tsx';
import { MiniCalendar } from './MiniCalendar.tsx';

interface OverviewHubProps {
  scores: ScoreEntry[];
  history: TopicHistory[];
  tasks: StudyTask[];
  sessions: StudySession[];
  onNavigate: (page: WorkspacePage) => void;
  onAddTask?: (task: Omit<StudyTask, 'id' | 'completed' | 'createdAt'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask?: (id: string) => void;
  onTrySample?: () => void;
  onOpenProfile?: () => void;
  user?: UserProfile | null;
}

function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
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
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onTrySample,
  onOpenProfile,
  user,
}) => {
  const [promptDismissed, setPromptDismissed] = useState(false);

  // Compact quick-add planner state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskSubject, setTaskSubject] = useState('');
  const [taskDue, setTaskDue] = useState(getTomorrowIsoDate);
  const [taskMinutes, setTaskMinutes] = useState('30');
  const [taskPriority, setTaskPriority] = useState<StudyTask['priority']>('Medium');
  const [taskError, setTaskError] = useState<string | null>(null);

  const taskPriorityOrder: Record<StudyTask['priority'], number> = {
    High: 0,
    Medium: 1,
    Low: 2,
  };
  const upcomingTasks = [...tasks]
    .filter((t) => !t.completed)
    .sort((a, b) => {
      if (taskPriorityOrder[a.priority] !== taskPriorityOrder[b.priority]) {
        return taskPriorityOrder[a.priority] - taskPriorityOrder[b.priority];
      }
      return a.dueDate.localeCompare(b.dueDate);
    })
    .slice(0, 6);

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

  const handleQuickAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddTask) return;
    const cleanTitle = taskTitle.trim();
    const cleanSubject = taskSubject.trim();
    if (!cleanTitle || !cleanSubject) {
      setTaskError('Enter both a task and subject.');
      return;
    }
    setTaskError(null);
    onAddTask({
      title: cleanTitle,
      subject: cleanSubject,
      dueDate: taskDue || getTomorrowIsoDate(),
      estimatedMinutes: Math.max(
        5,
        Math.min(480, Math.round(Number(taskMinutes) || 30))
      ),
      priority: taskPriority,
    });
    setTaskTitle('');
  };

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
            Exploring as a guest? Load sample tasks, study sessions, and outputs to see how everything fits together.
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

      {/* Planner + Mini Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0">
        {/* Planner (Left) */}
        <section className="lg:col-span-7 lg:pr-8 space-y-5">
          <div className="flex items-baseline justify-between pb-3 border-b border-[var(--border)]">
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Planner
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="text-xs font-medium text-[var(--primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <span>Full planner</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {onAddTask && (
            <form
              onSubmit={handleQuickAddTask}
              className="space-y-2.5 pb-4 border-b border-[var(--border)]"
            >
              <div className="grid grid-cols-2 sm:grid-cols-12 gap-2.5">
                <div className="col-span-2 sm:col-span-7">
                  <label
                    htmlFor="ov-task-title"
                    className="block text-[11px] font-medium text-[var(--muted)] mb-1"
                  >
                    Task
                  </label>
                  <input
                    id="ov-task-title"
                    type="text"
                    placeholder="Finish Derivatives problem set"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md text-[var(--text)] placeholder-[var(--muted)]/60 focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div className="col-span-2 sm:col-span-5">
                  <label
                    htmlFor="ov-task-subject"
                    className="block text-[11px] font-medium text-[var(--muted)] mb-1"
                  >
                    Subject
                  </label>
                  <input
                    id="ov-task-subject"
                    type="text"
                    placeholder="Calculus"
                    value={taskSubject}
                    onChange={(e) => setTaskSubject(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md text-[var(--text)] placeholder-[var(--muted)]/60 focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div className="col-span-2 sm:col-span-4">
                  <label
                    htmlFor="ov-task-due"
                    className="block text-[11px] font-medium text-[var(--muted)] mb-1"
                  >
                    Due date
                  </label>
                  <input
                    id="ov-task-due"
                    type="date"
                    value={taskDue}
                    onChange={(e) => setTaskDue(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div className="col-span-1 sm:col-span-2">
                  <label
                    htmlFor="ov-task-minutes"
                    className="block text-[11px] font-medium text-[var(--muted)] mb-1 whitespace-nowrap"
                  >
                    Minutes
                  </label>
                  <input
                    id="ov-task-minutes"
                    type="number"
                    inputMode="numeric"
                    min="5"
                    max="480"
                    step="5"
                    value={taskMinutes}
                    onChange={(e) => setTaskMinutes(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div className="col-span-1 sm:col-span-3">
                  <label
                    htmlFor="ov-task-priority"
                    className="block text-[11px] font-medium text-[var(--muted)] mb-1"
                  >
                    Priority
                  </label>
                  <select
                    id="ov-task-priority"
                    value={taskPriority}
                    onChange={(e) =>
                      setTaskPriority(e.target.value as StudyTask['priority'])
                    }
                    className="w-full px-2 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-3 flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2 px-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-semibold text-xs rounded-md transition-colors cursor-pointer inline-flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add task</span>
                  </button>
                </div>
              </div>
              {taskError && (
                <p role="alert" className="text-[11px] font-medium text-[var(--danger)]">
                  {taskError}
                </p>
              )}
            </form>
          )}

          {upcomingTasks.length === 0 ? (
            <div className="py-8 text-xs text-[var(--muted)]">
              <p className="font-medium text-[var(--text)] mb-1">
                You&apos;re all caught up
              </p>
              <p>Add a study task above to plan your week.</p>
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
                    className="group flex items-start justify-between gap-3 py-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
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
                        <p
                          className="text-[11px] font-semibold leading-tight"
                          style={{ color: priorityColor }}
                        >
                          {task.priority} priority
                        </p>
                        <p className="text-sm font-medium text-[var(--text)] leading-snug mt-0.5">
                          {task.title}
                        </p>
                        <p className="text-xs text-[var(--muted)] mt-0.5 tabular-nums">
                          {task.subject}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          {task.estimatedMinutes} min
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0 pt-0.5">
                      <span className="text-xs text-[var(--muted)] tabular-nums whitespace-nowrap">
                        {formatDueDate(task.dueDate)}
                      </span>
                      {onDeleteTask && (
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          className="p-0.5 text-[var(--muted)] hover:text-[var(--danger)] sm:opacity-50 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                          aria-label="Delete task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Calendar (Right) */}
        <section className="lg:col-span-5 lg:pl-8 lg:border-l border-[var(--border)] space-y-4">
          <div className="flex items-baseline justify-between pb-3 border-b border-[var(--border)]">
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Calendar
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="text-xs font-medium text-[var(--primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <span>Full calendar</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <MiniCalendar
            tasks={tasks}
            scores={scores}
            sessions={sessions}
            onToggleTask={onToggleTask}
          />
        </section>
      </div>

      {/* Needs Attention (Full width hairline 2-column grid) */}
      <section className="pt-2 border-t border-[var(--border)]">
        <div className="flex items-baseline justify-between pt-5 pb-3 border-b border-[var(--border)]">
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
          <div className="py-8 text-xs text-[var(--muted)]">
            <p className="font-medium text-[var(--text)] mb-1">
              No scores logged yet
            </p>
            <button
              type="button"
              onClick={() => onNavigate('scores')}
              className="text-[var(--primary)] font-medium hover:underline cursor-pointer"
            >
              Log an output
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 md:gap-x-10 divide-y divide-[var(--border)] md:divide-y-0">
            {focusTopics.map((item) => {
              const priorityColor =
                item.priority === 'High'
                  ? 'var(--danger)'
                  : item.priority === 'Medium'
                    ? 'var(--warning)'
                    : 'var(--success)';
              return (
                <li
                  key={`${item.subject}-${item.topic}`}
                  className="py-4 md:border-b md:border-[var(--border)]"
                >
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
  );
};
