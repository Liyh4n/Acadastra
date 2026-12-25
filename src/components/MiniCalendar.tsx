import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
} from 'lucide-react';
import { ScoreEntry, StudySession, StudyTask } from '../types.ts';

interface MiniCalendarProps {
  tasks: StudyTask[];
  scores: ScoreEntry[];
  sessions: StudySession[];
  onToggleTask: (id: string) => void;
}

const WEEKDAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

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

function formatDayHeading(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function priorityColor(priority: StudyTask['priority']): string {
  if (priority === 'High') return 'var(--danger)';
  if (priority === 'Medium') return 'var(--warning)';
  return 'var(--success)';
}

export const MiniCalendar: React.FC<MiniCalendarProps> = ({
  tasks,
  scores,
  sessions,
  onToggleTask,
}) => {
  const today = useMemo(() => new Date(), []);
  const todayIso = toIsoDate(today);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString([], {
    month: 'long',
    year: 'numeric',
  });

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: Array<{ iso: string; day: number; inMonth: boolean }> = [];

    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const date = new Date(viewYear, viewMonth - 1, d);
      cells.push({ iso: toIsoDate(date), day: d, inMonth: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth, d);
      cells.push({ iso: toIsoDate(date), day: d, inMonth: true });
    }

    const remaining = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);
    for (let d = 1; d <= remaining; d++) {
      const date = new Date(viewYear, viewMonth + 1, d);
      cells.push({ iso: toIsoDate(date), day: d, inMonth: false });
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
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => {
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
    if (!inMonth) {
      const [y, m] = iso.split('-').map(Number);
      if (y && m) {
        setViewYear(y);
        setViewMonth(m - 1);
      }
    }
  };

  const dayTasks = tasksByDate[selectedDate] || [];
  const dayScores = scoresByDate[selectedDate] || [];
  const daySessions = sessionsByDate[selectedDate] || [];

  return (
    <div className="space-y-4">
      {/* Compact Month Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--text)] tabular-nums">
          {monthLabel}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goToday}
            className="px-2 py-0.5 text-[11px] font-medium text-[var(--text)] bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-subtle)] rounded transition-colors cursor-pointer"
          >
            Today
          </button>
          <button
            type="button"
            onClick={goPrevMonth}
            className="p-1 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] rounded transition-colors cursor-pointer"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={goNextMonth}
            className="p-1 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] rounded transition-colors cursor-pointer"
            aria-label="Next month"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Hairline Mini Grid */}
      <div>
        <div className="grid grid-cols-7 pb-1.5">
          {WEEKDAYS_SHORT.map((d, idx) => (
            <div
              key={`${d}-${idx}`}
              className="text-center text-[10px] font-medium text-[var(--muted)]"
            >
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 border-l border-t border-[var(--border)]">
          {calendarDays.map((cell) => {
            const isToday = cell.iso === todayIso;
            const isSelected = cell.iso === selectedDate;
            const cellOpenTasks = (tasksByDate[cell.iso] || []).filter(
              (t) => !t.completed
            );
            const cellHasScores = (scoresByDate[cell.iso] || []).length > 0;
            const cellHasSessions = (sessionsByDate[cell.iso] || []).length > 0;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => handleSelectDay(cell.iso, cell.inMonth)}
                className={`h-10 sm:h-11 border-r border-b border-[var(--border)] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--primary-light)]'
                    : cell.inMonth
                      ? 'bg-[var(--surface)] hover:bg-[var(--surface-subtle)]'
                      : 'bg-transparent opacity-35 hover:opacity-70'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 text-[11px] font-medium rounded-full tabular-nums leading-none ${
                    isToday
                      ? 'bg-[var(--primary)] text-white font-semibold'
                      : 'text-[var(--text)]'
                  }`}
                >
                  {cell.day}
                </span>
                <div className="flex items-center justify-center gap-0.5 h-1.5">
                  {cellOpenTasks.slice(0, 3).map((t) => (
                    <span
                      key={t.id}
                      className="w-1 h-1 rounded-full"
                      style={{ backgroundColor: priorityColor(t.priority) }}
                      aria-hidden="true"
                    />
                  ))}
                  {cellOpenTasks.length === 0 && cellHasScores && (
                    <span
                      className="w-1 h-1 rounded-full bg-[var(--primary)]"
                      aria-hidden="true"
                    />
                  )}
                  {cellOpenTasks.length === 0 && !cellHasScores && cellHasSessions && (
                    <span
                      className="w-1 h-1 rounded-full bg-[var(--muted)]"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Agenda (stacked priority + task) */}
      <div className="pt-2 space-y-2">
        <p className="text-[11px] font-semibold text-[var(--muted)]">
          {selectedDate === todayIso ? 'Today' : formatDayHeading(selectedDate)}
        </p>

        {dayTasks.length === 0 && dayScores.length === 0 && daySessions.length === 0 ? (
          <p className="text-xs text-[var(--muted)] py-1">
            Nothing scheduled on this day.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
            {dayTasks.map((task) => {
              const color = priorityColor(task.priority);
              return (
                <li key={task.id} className="py-2">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className="w-full flex items-start gap-2 text-left cursor-pointer"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-[var(--muted)] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p
                        className="text-[10px] font-semibold leading-tight"
                        style={{ color }}
                      >
                        {task.priority} priority
                      </p>
                      <p
                        className={`text-xs font-medium text-[var(--text)] leading-snug mt-0.5 ${
                          task.completed ? 'line-through text-[var(--muted)]' : ''
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-[11px] text-[var(--muted)] tabular-nums">
                        {task.subject} · {task.estimatedMinutes} min
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}

            {dayScores.map((entry) => (
              <li
                key={entry.id}
                className="py-2 flex items-center justify-between gap-2 text-xs tabular-nums"
              >
                <span className="truncate text-[var(--text)]">
                  {entry.subject}: {entry.topic}
                </span>
                <span className="font-mono font-semibold text-[var(--primary)] shrink-0">
                  {entry.percentage}%
                </span>
              </li>
            ))}

            {daySessions.map((session) => (
              <li
                key={session.id}
                className="py-2 flex items-center justify-between gap-2 text-xs tabular-nums text-[var(--muted)]"
              >
                <span className="truncate">
                  {session.subject}: {session.label}
                </span>
                <span className="font-mono shrink-0">{session.minutes} min</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
