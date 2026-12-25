import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Plus,
  Trash2,
} from 'lucide-react';
import { ScoreEntry, StudySession, StudyTask } from '../types.ts';

interface StudyCalendarProps {
  tasks: StudyTask[];
  scores: ScoreEntry[];
  sessions: StudySession[];
  onAddTask: (task: Omit<StudyTask, 'id' | 'completed' | 'createdAt'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(date.getDate()).padStart(2, '0')}`;
}

function getLocalIsoFromTimestamp(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return '';
  return toIsoDate(parsed);
}

function formatReadableDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export const StudyCalendar: React.FC<StudyCalendarProps> = ({
  tasks,
  scores,
  sessions,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) => {
  const today = useMemo(() => new Date(), []);
  const todayIso = toIsoDate(today);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newMinutes, setNewMinutes] = useState('30');
  const [newPriority, setNewPriority] = useState<StudyTask['priority']>('Medium');
  const [formError, setFormError] = useState<string | null>(null);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString([], {
    month: 'long',
    year: 'numeric',
  });

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: Array<{ iso: string; day: number; inMonth: boolean }> = [];
    const prevMonthLastDay = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, prevMonthLastDay - i);
      cells.push({ iso: toIsoDate(d), day: d.getDate(), inMonth: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({ iso: toIsoDate(d), day, inMonth: true });
    }
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      for (let day = 1; day <= 7 - remainder; day++) {
        const d = new Date(viewYear, viewMonth + 1, day);
        cells.push({ iso: toIsoDate(d), day, inMonth: false });
      }
    }
    return cells;
  }, [viewYear, viewMonth]);

  const tasksByDate = useMemo(() => {
    const rank: Record<StudyTask['priority'], number> = {
      High: 0,
      Medium: 1,
      Low: 2,
    };
    const map: Record<string, StudyTask[]> = {};
    for (const task of tasks) {
      if (!task.dueDate) continue;
      if (!map[task.dueDate]) map[task.dueDate] = [];
      map[task.dueDate].push(task);
    }
    for (const dateKey of Object.keys(map)) {
      map[dateKey].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return rank[a.priority] - rank[b.priority];
      });
    }
    return map;
  }, [tasks]);

  const scoresByDate = useMemo(() => {
    const map: Record<string, ScoreEntry[]> = {};
    for (const entry of scores) {
      const key = getLocalIsoFromTimestamp(entry.date);
      if (!key) continue;
      if (!map[key]) map[key] = [];
      map[key].push(entry);
    }
    return map;
  }, [scores]);

  const sessionsByDate = useMemo(() => {
    const map: Record<string, StudySession[]> = {};
    for (const s of sessions) {
      const key = getLocalIsoFromTimestamp(s.completedAt);
      if (!key) continue;
      if (!map[key]) map[key] = [];
      map[key].push(s);
    }
    return map;
  }, [sessions]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDate(toIsoDate(now));
  };

  const handleSelectDay = (iso: string, inMonth: boolean) => {
    setSelectedDate(iso);
    setFormError(null);
    if (!inMonth) {
      const [y, m] = iso.split('-').map(Number);
      if (y && m) {
        setViewYear(y);
        setViewMonth(m - 1);
      }
    }
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newTitle.trim();
    const cleanSubject = newSubject.trim();
    if (!cleanTitle || !cleanSubject) {
      setFormError('Enter both a task title and subject.');
      return;
    }
    setFormError(null);
    onAddTask({
      title: cleanTitle,
      subject: cleanSubject,
      dueDate: selectedDate,
      estimatedMinutes: Math.max(5, Math.min(480, Math.round(Number(newMinutes) || 30))),
      priority: newPriority,
    });
    setNewTitle('');
  };

  const dayTasks = tasksByDate[selectedDate] || [];
  const dayScores = scoresByDate[selectedDate] || [];
  const daySessions = sessionsByDate[selectedDate] || [];
  const dayTimerMinutes = daySessions.reduce((sum, s) => sum + s.minutes, 0);

  return (
    <section
      id="calendar-section"
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 border-t border-[var(--border)] pt-6"
    >
      {/* Left: Crisp Hairline Month Grid */}
      <div className="lg:col-span-8 lg:pr-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-[var(--text)] tabular-nums">
            {monthLabel}
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goToday}
              className="px-2.5 py-1 text-xs font-medium text-[var(--text)] bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-subtle)] rounded-md transition-colors cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={goPrevMonth}
              className="p-1.5 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] rounded-md transition-colors cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              className="p-1.5 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] rounded-md transition-colors cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-[var(--border)] pb-2 mb-1">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="text-center text-[11px] font-medium text-[var(--muted)]"
            >
              <span className="sm:hidden">{day.charAt(0)}</span>
              <span className="hidden sm:inline">{day}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 border-l border-t border-[var(--border)]">
          {calendarDays.map((cell) => {
            const isToday = cell.iso === todayIso;
            const isSelected = cell.iso === selectedDate;
            const cellTasks = tasksByDate[cell.iso] || [];
            const cellScores = scoresByDate[cell.iso] || [];
            const cellSessions = sessionsByDate[cell.iso] || [];
            const openTasks = cellTasks.filter((t) => !t.completed);
            const totalItems = cellTasks.length + cellScores.length + cellSessions.length;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => handleSelectDay(cell.iso, cell.inMonth)}
                className={`min-h-[54px] sm:min-h-[96px] p-1 sm:p-2 border-r border-b border-[var(--border)] text-left transition-colors cursor-pointer flex flex-col justify-between sm:justify-start items-center sm:items-stretch gap-1 overflow-hidden ${
                  isSelected
                    ? 'bg-[var(--primary-light)]'
                    : cell.inMonth
                      ? 'bg-[var(--surface)] hover:bg-[var(--surface-subtle)]'
                      : 'bg-transparent opacity-40 hover:opacity-75'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 text-xs font-medium rounded-full tabular-nums shrink-0 ${
                    isToday
                      ? 'bg-[var(--primary)] text-white font-semibold'
                      : 'text-[var(--text)]'
                  }`}
                >
                  {cell.day}
                </span>

                {totalItems > 0 && (
                  <>
                    {/* Compact priority dots on phone */}
                    <div className="flex sm:hidden items-center justify-center gap-1 pb-0.5 flex-wrap">
                      {openTasks.slice(0, 3).map((t) => (
                        <span
                          key={t.id}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            backgroundColor:
                              t.priority === 'High'
                                ? 'var(--danger)'
                                : t.priority === 'Medium'
                                  ? 'var(--warning)'
                                  : 'var(--success)',
                          }}
                          aria-hidden="true"
                        />
                      ))}
                      {openTasks.length === 0 && cellScores.length > 0 && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]"
                          aria-hidden="true"
                        />
                      )}
                      {openTasks.length === 0 &&
                        cellScores.length === 0 &&
                        cellSessions.length > 0 && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-[var(--muted)]"
                            aria-hidden="true"
                          />
                        )}
                    </div>

                    {/* Stacked priority + task previews on tablet/desktop */}
                    <div className="hidden sm:flex flex-col gap-0.5 text-[10px] leading-tight min-w-0 w-full tabular-nums">
                      {openTasks.slice(0, 2).map((t) => {
                        const dotColor =
                          t.priority === 'High'
                            ? 'var(--danger)'
                            : t.priority === 'Medium'
                              ? 'var(--warning)'
                              : 'var(--success)';
                        return (
                          <div
                            key={t.id}
                            className="flex items-center gap-1 min-w-0 text-[var(--text)]"
                            title={`${t.priority} priority: ${t.title} (${t.subject})`}
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: dotColor }}
                              aria-hidden="true"
                            />
                            <span className="truncate font-medium">
                              {t.subject}
                            </span>
                          </div>
                        );
                      })}
                      {openTasks.length > 2 && (
                        <p className="text-[var(--muted)] pl-2.5 truncate">
                          +{openTasks.length - 2} more
                        </p>
                      )}
                      {cellScores.length > 0 && openTasks.length <= 2 && (
                        <p className="truncate text-[var(--primary)] pl-2.5">
                          {cellScores.length}{' '}
                          {cellScores.length === 1 ? 'output' : 'outputs'}
                        </p>
                      )}
                      {openTasks.length === 0 &&
                        cellScores.length === 0 &&
                        cellSessions.length > 0 && (
                          <p className="truncate text-[var(--muted)] pl-2.5">
                            {cellSessions.reduce((sum, s) => sum + s.minutes, 0)} min
                          </p>
                        )}
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Day Agenda Panel separated by hairline */}
      <div className="lg:col-span-4 lg:pl-8 lg:border-l border-[var(--border)] space-y-6">
        <div className="pb-3 border-b border-[var(--border)]">
          <p className="text-[11px] font-medium text-[var(--primary)]">
            {selectedDate === todayIso ? 'Today' : 'Selected day'}
          </p>
          <h3 className="text-sm font-semibold text-[var(--text)] mt-0.5">
            {formatReadableDate(selectedDate)}
          </h3>
          {dayTimerMinutes > 0 && (
            <p className="text-xs text-[var(--muted)] mt-1 tabular-nums">
              {dayTimerMinutes} min focused study logged
            </p>
          )}
        </div>

        <div>
          <p className="text-xs font-medium text-[var(--muted)] mb-2">
            Tasks ({dayTasks.length})
          </p>
          {dayTasks.length === 0 ? (
            <p className="text-xs text-[var(--muted)] py-2">
              Nothing scheduled for this day.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {dayTasks.map((task) => {
                const color =
                  task.priority === 'High'
                    ? 'var(--danger)'
                    : task.priority === 'Medium'
                      ? 'var(--warning)'
                      : 'var(--success)';
                return (
                  <li
                    key={task.id}
                    className="flex items-start justify-between gap-2 py-2.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="flex items-start gap-2 text-left min-w-0 cursor-pointer"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-[var(--muted)] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <p
                          className="text-[11px] font-semibold leading-tight"
                          style={{ color }}
                        >
                          {task.priority} priority
                        </p>
                        <p
                          className={`font-medium text-[var(--text)] leading-snug mt-0.5 ${
                            task.completed ? 'line-through text-[var(--muted)]' : ''
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                          {task.subject} · {task.estimatedMinutes} min
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      className="text-[var(--muted)] hover:text-[var(--danger)] transition-colors cursor-pointer shrink-0 p-0.5"
                      aria-label="Remove task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {(dayScores.length > 0 || daySessions.length > 0) && (
          <div className="pt-4 border-t border-[var(--border)] space-y-2">
            <p className="text-xs font-medium text-[var(--muted)]">
              Logged activity
            </p>
            {dayScores.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-2 text-xs tabular-nums"
              >
                <span className="truncate text-[var(--text)]">
                  {entry.subject}: {entry.topic}
                </span>
                <span className="font-mono font-semibold text-[var(--primary)] shrink-0">
                  {entry.percentage}%
                </span>
              </div>
            ))}
            {daySessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between gap-2 text-xs tabular-nums text-[var(--muted)]"
              >
                <span className="truncate">
                  {session.subject}: {session.label}
                </span>
                <span className="font-mono shrink-0">{session.minutes}m</span>
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={handleQuickAdd}
          className="pt-4 border-t border-[var(--border)] space-y-2.5"
        >
          <p className="text-xs font-medium text-[var(--text)]">
            Schedule task
          </p>
          <div>
            <label
              htmlFor="cal-task-title"
              className="block text-[11px] font-medium text-[var(--muted)] mb-1"
            >
              Task title
            </label>
            <input
              id="cal-task-title"
              type="text"
              placeholder="Finish problem set"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full px-3 py-2.5 sm:py-1.5 text-sm sm:text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md text-[var(--text)] placeholder-[var(--muted)]/60 focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div className="col-span-2 sm:col-span-1">
              <label
                htmlFor="cal-task-subject"
                className="block text-[11px] font-medium text-[var(--muted)] mb-1"
              >
                Subject
              </label>
              <input
                id="cal-task-subject"
                type="text"
                placeholder="Calculus"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="w-full px-2.5 py-2.5 sm:py-1.5 text-sm sm:text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md text-[var(--text)] placeholder-[var(--muted)]/60 focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="cal-task-minutes"
                className="block text-[11px] font-medium text-[var(--muted)] mb-1"
              >
                Minutes
              </label>
              <input
                id="cal-task-minutes"
                type="number"
                inputMode="numeric"
                min="5"
                max="480"
                step="5"
                value={newMinutes}
                onChange={(e) => setNewMinutes(e.target.value)}
                className="w-full px-2.5 py-2.5 sm:py-1.5 text-sm sm:text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="cal-task-priority"
                className="block text-[11px] font-medium text-[var(--muted)] mb-1"
              >
                Priority
              </label>
              <select
                id="cal-task-priority"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as StudyTask['priority'])}
                className="w-full px-2 py-2.5 sm:py-1.5 text-sm sm:text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
          {formError && (
            <p className="text-[11px] font-medium text-[var(--danger)]">
              {formError}
            </p>
          )}
          <button
            type="submit"
            className="w-full py-2.5 sm:py-2 px-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-sm sm:text-xs font-semibold rounded-md transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add to day</span>
          </button>
        </form>
      </div>
    </section>
  );
};
