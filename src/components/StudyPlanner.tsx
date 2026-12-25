import React, { useState } from 'react';
import { CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import { StudyTask, TopicHistory } from '../types.ts';
import { formatDuration } from '../analysis.ts';

interface StudyPlannerProps {
  tasks: StudyTask[];
  history: TopicHistory[];
  onAddTask: (task: Omit<StudyTask, 'id' | 'completed' | 'createdAt'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onClearCompleted: () => void;
}

type TaskFilter = 'all' | 'upcoming' | 'completed';

function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function getTodayIsoDate(): string {
  const d = new Date();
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

export const StudyPlanner: React.FC<StudyPlannerProps> = ({
  tasks,
  history,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onClearCompleted,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState(getTomorrowIsoDate);
  const [estimatedMinutes, setEstimatedMinutes] = useState('30');
  const [priority, setPriority] = useState<StudyTask['priority']>('Medium');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const todayStr = getTodayIsoDate();

  const weakTopics = history
    .filter((item) => item.latest < 80)
    .sort((a, b) => a.latest - b.latest);

  const unscheduledWeakTopics = weakTopics.filter(
    (topic) =>
      !tasks.some(
        (task) =>
          !task.completed &&
          task.subject.toLowerCase() === topic.subject.toLowerCase() &&
          task.title.toLowerCase().includes(topic.topic.toLowerCase())
      )
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanSubject = subject.trim();
    const minutes = Math.max(
      5,
      Math.min(480, Math.round(Number(estimatedMinutes) || 30))
    );

    if (!cleanTitle || !cleanSubject) {
      setError('Enter both a task title and subject.');
      return;
    }

    setError(null);
    setNotice(null);
    onAddTask({
      title: cleanTitle,
      subject: cleanSubject,
      dueDate: dueDate || todayStr,
      estimatedMinutes: minutes,
      priority,
    });

    setTitle('');
    setNotice(`Added "${cleanTitle}".`);
  };

  const handleSuggestWeakTopics = () => {
    if (unscheduledWeakTopics.length === 0) return;

    const baseDate = new Date();
    const count = Math.min(3, unscheduledWeakTopics.length);
    unscheduledWeakTopics.slice(0, 3).forEach((item, index) => {
      const target = new Date(baseDate);
      target.setDate(baseDate.getDate() + index + 1);
      const iso = `${target.getFullYear()}-${String(
        target.getMonth() + 1
      ).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`;

      onAddTask({
        title: `Review ${item.topic}`,
        subject: item.subject,
        dueDate: iso,
        estimatedMinutes: item.priority === 'High' ? 40 : 25,
        priority: item.priority === 'High' ? 'High' : 'Medium',
      });
    });

    setNotice(`Scheduled ${count} review ${count === 1 ? 'task' : 'tasks'}.`);
  };

  const upcomingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const remainingMinutes = tasks
    .filter((t) => !t.completed)
    .reduce((sum, t) => sum + t.estimatedMinutes, 0);

  const priorityRank: Record<StudyTask['priority'], number> = {
    High: 0,
    Medium: 1,
    Low: 2,
  };

  const visibleTasks = [...tasks]
    .filter((task) => {
      if (filter === 'upcoming') return !task.completed;
      if (filter === 'completed') return task.completed;
      return true;
    })
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (priorityRank[a.priority] !== priorityRank[b.priority]) {
        return priorityRank[a.priority] - priorityRank[b.priority];
      }
      return a.dueDate.localeCompare(b.dueDate);
    });

  return (
    <section id="planner-section" className="space-y-8">
      {/* Add Task Form directly on canvas */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-2 lg:grid-cols-12 gap-3 pb-6 border-b border-[var(--border)]"
      >
        <div className="col-span-2 lg:col-span-4">
          <label
            htmlFor="task-title"
            className="block text-xs font-medium text-[var(--muted)] mb-1.5"
          >
            Task
          </label>
          <input
            id="task-title"
            type="text"
            placeholder="Finish Derivatives problem set"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2.5 sm:py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] placeholder-[var(--muted)]/60 focus:outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="col-span-2 sm:col-span-1 lg:col-span-2">
          <label
            htmlFor="task-subject"
            className="block text-xs font-medium text-[var(--muted)] mb-1.5"
          >
            Subject
          </label>
          <input
            id="task-subject"
            type="text"
            placeholder="Calculus"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3 py-2.5 sm:py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] placeholder-[var(--muted)]/60 focus:outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="col-span-2 sm:col-span-1 lg:col-span-2">
          <label
            htmlFor="task-due"
            className="block text-xs font-medium text-[var(--muted)] mb-1.5"
          >
            Due date
          </label>
          <input
            id="task-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3 py-2.5 sm:py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="col-span-1 lg:col-span-1">
          <label
            htmlFor="task-minutes"
            className="block text-xs font-medium text-[var(--muted)] mb-1.5 whitespace-nowrap"
          >
            Minutes
          </label>
          <input
            id="task-minutes"
            type="number"
            inputMode="numeric"
            min="5"
            max="480"
            step="5"
            value={estimatedMinutes}
            onChange={(e) => setEstimatedMinutes(e.target.value)}
            className="w-full px-3 py-2.5 sm:py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="col-span-1 lg:col-span-1">
          <label
            htmlFor="task-priority"
            className="block text-xs font-medium text-[var(--muted)] mb-1.5"
          >
            Priority
          </label>
          <select
            id="task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as StudyTask['priority'])}
            className="w-full px-2.5 py-2.5 sm:py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="col-span-2 lg:col-span-2 flex items-end pt-1 lg:pt-0">
          <button
            type="submit"
            className="w-full py-2.5 sm:py-2 px-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-semibold text-sm rounded-md transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add task</span>
          </button>
        </div>

        {(error || notice) && (
          <div className="col-span-2 lg:col-span-12">
            <p
              role={error ? 'alert' : undefined}
              className={`text-xs font-medium ${
                error ? 'text-[var(--danger)]' : 'text-[var(--success)]'
              }`}
            >
              {error || notice}
            </p>
          </div>
        )}
      </form>

      {/* Toolbar: Underline Filter Tabs + Actions */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)]">
          <div className="flex items-center gap-5 text-sm">
            {(
              [
                { id: 'all', label: `All (${tasks.length})` },
                { id: 'upcoming', label: `Upcoming (${upcomingCount})` },
                { id: 'completed', label: `Completed (${completedCount})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`pb-2.5 -mb-px border-b-2 transition-colors cursor-pointer whitespace-nowrap tabular-nums text-xs font-medium ${
                    active
                      ? 'border-[var(--primary)] text-[var(--text)] font-semibold'
                      : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 pb-2 text-xs">
            {upcomingCount > 0 && (
              <span className="text-[var(--muted)] tabular-nums">
                {formatDuration(remainingMinutes)} remaining
              </span>
            )}
            {unscheduledWeakTopics.length > 0 && (
              <button
                type="button"
                onClick={handleSuggestWeakTopics}
                className="font-medium text-[var(--primary)] hover:underline cursor-pointer whitespace-nowrap"
              >
                Suggest from low scores
              </button>
            )}
            {completedCount > 0 && (
              <button
                type="button"
                onClick={onClearCompleted}
                className="font-medium text-[var(--muted)] hover:text-[var(--danger)] transition-colors cursor-pointer whitespace-nowrap"
              >
                Clear completed
              </button>
            )}
          </div>
        </div>

        {/* Clean Flat Hairline Task Rows */}
        {visibleTasks.length === 0 ? (
          <div className="py-14 text-center text-sm text-[var(--muted)]">
            <p className="font-medium text-[var(--text)]">
              {tasks.length === 0
                ? 'No tasks scheduled yet'
                : filter === 'upcoming'
                  ? 'All caught up'
                  : 'No completed tasks yet'}
            </p>
            <p className="text-xs mt-1">
              Add a task above to start planning your study week.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {visibleTasks.map((task) => {
              const isOverdue = !task.completed && task.dueDate < todayStr;
              const priorityColor =
                task.priority === 'High'
                  ? 'var(--danger)'
                  : task.priority === 'Medium'
                    ? 'var(--warning)'
                    : 'var(--success)';

              return (
                <li
                  key={task.id}
                  className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3.5 hover:bg-[var(--surface-subtle)]/60 sm:-mx-2 sm:px-2 rounded-md transition-colors ${
                    task.completed ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="p-1 -ml-1 -mt-0.5 shrink-0 text-[var(--muted)] hover:text-[var(--primary)] transition-colors cursor-pointer"
                      aria-label={
                        task.completed ? 'Mark task incomplete' : 'Mark task complete'
                      }
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-[18px] h-[18px] sm:w-4 sm:h-4 text-[var(--success)]" />
                      ) : (
                        <Circle className="w-[18px] h-[18px] sm:w-4 sm:h-4" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <p
                        className="text-[11px] font-semibold leading-tight"
                        style={{ color: priorityColor }}
                      >
                        {task.priority} priority
                      </p>
                      <p
                        className={`text-sm font-medium text-[var(--text)] leading-snug mt-0.5 ${
                          task.completed ? 'line-through text-[var(--muted)]' : ''
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-[var(--muted)] mt-0.5 tabular-nums">
                        {task.subject}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {task.estimatedMinutes} min
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pl-7 sm:pl-0 shrink-0">
                    <span
                      className={`text-xs tabular-nums whitespace-nowrap ${
                        isOverdue
                          ? 'font-medium text-[var(--danger)]'
                          : 'text-[var(--muted)]'
                      }`}
                    >
                      {formatDueDate(task.dueDate)}
                      {isOverdue ? ' · Overdue' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      className="p-1 -mr-1 text-[var(--muted)] hover:text-[var(--danger)] sm:opacity-60 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Delete task"
                      aria-label="Delete task"
                    >
                      <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
};
