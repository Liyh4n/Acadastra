import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPlus,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { StudySession, StudyTask } from '../types.ts';
import { formatDuration } from '../analysis.ts';

interface StudyTimerProps {
  tasks: StudyTask[];
  sessions: StudySession[];
  onSaveSession: (session: Omit<StudySession, 'id' | 'completedAt'>) => void;
  onDeleteSession: (id: string) => void;
  onUseInAttemptLog: (subject: string, durationMinutes: number) => void;
  onTimerStatusChange?: (status: { running: boolean; display: string }) => void;
}

type TimerMode = 'focus' | 'stopwatch';

const FOCUS_PRESETS = [
  { label: '5 min', minutes: 5 },
  { label: '25 min', minutes: 25 },
  { label: '45 min', minutes: 45 },
  { label: '60 min', minutes: 60 },
];

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function playSoftChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.6);
    });
  } catch {
    // Ignore browsers blocking audio
  }
}

function isSameLocalDay(isoTimestamp: string, refDate: Date): boolean {
  const d = new Date(isoTimestamp);
  return (
    d.getFullYear() === refDate.getFullYear() &&
    d.getMonth() === refDate.getMonth() &&
    d.getDate() === refDate.getDate()
  );
}

export const StudyTimer: React.FC<StudyTimerProps> = ({
  tasks,
  sessions,
  onSaveSession,
  onDeleteSession,
  onUseInAttemptLog,
  onTimerStatusChange,
}) => {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [targetMinutes, setTargetMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState('25');
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [subject, setSubject] = useState('');
  const [label, setLabel] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const activeTasks = useMemo(() => tasks.filter((t) => !t.completed), [tasks]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      if (mode === 'focus') {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setFinished(true);
            setElapsedSeconds((e) => e + 1);
            if (soundRef.current) playSoftChime();
            return 0;
          }
          return prev - 1;
        });
        setElapsedSeconds((e) => e + 1);
      } else {
        setElapsedSeconds((e) => e + 1);
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, mode]);

  useEffect(() => {
    const baseTitle = 'Acadastra';
    const display =
      mode === 'focus'
        ? formatClock(remainingSeconds)
        : formatClock(elapsedSeconds);

    if (onTimerStatusChange) {
      onTimerStatusChange({ running: isRunning, display });
    }
    document.title = isRunning ? `(${display}) ${baseTitle}` : baseTitle;
    return () => {
      document.title = baseTitle;
    };
  }, [isRunning, mode, remainingSeconds, elapsedSeconds, onTimerStatusChange]);

  const handleSelectMode = (nextMode: TimerMode) => {
    setMode(nextMode);
    setIsRunning(false);
    setFinished(false);
    setNotice(null);
    setElapsedSeconds(0);
    setRemainingSeconds(targetMinutes * 60);
  };

  const handleApplyPreset = (minutes: number) => {
    setTargetMinutes(minutes);
    setCustomMinutes(String(minutes));
    setRemainingSeconds(minutes * 60);
    setElapsedSeconds(0);
    setIsRunning(false);
    setFinished(false);
    setNotice(null);
  };

  const handleCustomMinutesBlur = () => {
    const parsed = Math.max(
      1,
      Math.min(180, Math.round(Number(customMinutes) || 25))
    );
    setCustomMinutes(String(parsed));
    if (!isRunning && mode === 'focus') {
      setTargetMinutes(parsed);
      setRemainingSeconds(parsed * 60);
      setElapsedSeconds(0);
      setFinished(false);
    }
  };

  const handlePickTask = (taskId: string) => {
    const match = activeTasks.find((t) => t.id === taskId);
    if (!match) return;
    setSubject(match.subject);
    setLabel(match.title);
    if (!isRunning && mode === 'focus') {
      const mins = Math.max(5, Math.min(180, match.estimatedMinutes));
      setTargetMinutes(mins);
      setCustomMinutes(String(mins));
      setRemainingSeconds(mins * 60);
      setElapsedSeconds(0);
      setFinished(false);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setFinished(false);
    setNotice(null);
    setElapsedSeconds(0);
    setRemainingSeconds(targetMinutes * 60);
  };

  const loggedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
  const canLog = elapsedSeconds >= 30 || finished;

  const handleSaveSession = () => {
    const mins = finished && mode === 'focus' ? targetMinutes : loggedMinutes;
    const cleanSubject = subject.trim() || 'General Study';
    const cleanLabel =
      label.trim() || (mode === 'focus' ? 'Focus session' : 'Stopwatch session');

    onSaveSession({ subject: cleanSubject, label: cleanLabel, minutes: mins, mode });
    setNotice(`Saved ${mins} min session for ${cleanSubject}.`);
    setIsRunning(false);
    setFinished(false);
    setElapsedSeconds(0);
    setRemainingSeconds(targetMinutes * 60);
  };

  const handleSendToAttemptLog = () => {
    const mins = finished && mode === 'focus' ? targetMinutes : loggedMinutes;
    onUseInAttemptLog(subject.trim(), mins);
  };

  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const progress =
    mode === 'focus'
      ? Math.max(0, Math.min(1, remainingSeconds / Math.max(1, targetMinutes * 60)))
      : (elapsedSeconds % 60) / 60;
  const dashOffset = circumference * (1 - progress);

  const today = new Date();
  const todaySessions = sessions.filter((s) => isSameLocalDay(s.completedAt, today));
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.minutes, 0);

  return (
    <section id="timer-section" className="space-y-8">
      {/* Mode bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-6 text-xs font-medium">
          {(
            [
              { id: 'focus', label: 'Focus timer' },
              { id: 'stopwatch', label: 'Stopwatch' },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectMode(tab.id)}
                className={`pb-2.5 -mb-px border-b-2 transition-colors cursor-pointer ${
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

        <div className="flex items-center gap-4 pb-2 text-xs text-[var(--muted)]">
          {todayMinutes > 0 && (
            <span className="tabular-nums">
              {formatDuration(todayMinutes)} today
            </span>
          )}
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="inline-flex items-center gap-1.5 hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>Chime on</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>Muted</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Timer Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 flex flex-col items-center py-2 sm:py-4">
          <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 212 212">
              <circle
                cx="106"
                cy="106"
                r={radius}
                fill="none"
                stroke="var(--border)"
                strokeWidth="4"
              />
              <circle
                cx="106"
                cy="106"
                r={radius}
                fill="none"
                stroke={finished ? 'var(--success)' : 'var(--primary)'}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-4xl font-semibold tracking-tight text-[var(--text)] font-mono tabular-nums">
                {mode === 'focus'
                  ? formatClock(remainingSeconds)
                  : formatClock(elapsedSeconds)}
              </span>
              <span className="text-xs text-[var(--muted)] mt-1.5">
                {finished
                  ? 'Complete'
                  : isRunning
                    ? 'Running'
                    : mode === 'focus'
                      ? `${targetMinutes} min`
                      : 'Ready'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 mt-6 w-full max-w-xs sm:w-auto sm:max-w-none">
            <button
              type="button"
              onClick={() => {
                setFinished(false);
                setNotice(null);
                setIsRunning((prev) => !prev);
              }}
              className="flex-1 sm:flex-none justify-center px-5 py-2.5 sm:py-2 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>{elapsedSeconds > 0 && !finished ? 'Resume' : 'Start'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="justify-center px-4 sm:px-3.5 py-2.5 sm:py-2 bg-[var(--surface)] hover:bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text)] text-sm font-medium rounded-md transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          {mode === 'focus' && (
            <div>
              <p className="text-xs font-medium text-[var(--muted)] mb-2">
                Duration
              </p>
              <div className="grid grid-cols-4 sm:flex sm:flex-wrap items-center gap-2">
                {FOCUS_PRESETS.map((preset) => (
                  <button
                    key={preset.minutes}
                    type="button"
                    disabled={isRunning}
                    onClick={() => handleApplyPreset(preset.minutes)}
                    className={`px-2 sm:px-3 py-2 sm:py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                      targetMinutes === preset.minutes
                        ? 'bg-[var(--surface-subtle)] text-[var(--text)] border-[var(--text)]/25 font-semibold'
                        : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
                <div className="col-span-4 sm:col-span-1 inline-flex items-center gap-1.5 text-xs text-[var(--muted)] sm:ml-1 pt-1 sm:pt-0">
                  <span className="sm:hidden">Custom:</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="180"
                    disabled={isRunning}
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value)}
                    onBlur={handleCustomMinutesBlur}
                    aria-label="Custom minutes"
                    className="w-20 sm:w-16 px-2.5 py-2 sm:py-1.5 bg-[var(--surface)] border border-[var(--border)] rounded-md text-xs text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)] disabled:opacity-50"
                  />
                  <span>min</span>
                </div>
              </div>
            </div>
          )}

          {activeTasks.length > 0 && (
            <div>
              <label
                htmlFor="timer-task-pick"
                className="block text-xs font-medium text-[var(--muted)] mb-1.5"
              >
                Link to task
              </label>
              <select
                id="timer-task-pick"
                defaultValue=""
                onChange={(e) => handlePickTask(e.target.value)}
                className="w-full px-3 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
              >
                <option value="">Optional — select an upcoming task</option>
                {activeTasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.subject}: {task.title} ({task.estimatedMinutes} min)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="timer-subject"
                className="block text-xs font-medium text-[var(--muted)] mb-1.5"
              >
                Subject
              </label>
              <input
                id="timer-subject"
                type="text"
                placeholder="Calculus"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] placeholder-[var(--muted)]/60 focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="timer-label"
                className="block text-xs font-medium text-[var(--muted)] mb-1.5"
              >
                Topic or task
              </label>
              <input
                id="timer-label"
                type="text"
                placeholder="Derivatives review"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full px-3 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] placeholder-[var(--muted)]/60 focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={!canLog}
              onClick={handleSaveSession}
              className="justify-center px-3.5 py-2.5 sm:py-2 text-xs font-semibold text-white bg-[var(--success)] hover:opacity-90 rounded-md transition-opacity cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                Save session
                {canLog
                  ? ` (${finished && mode === 'focus' ? targetMinutes : loggedMinutes}m)`
                  : ''}
              </span>
            </button>
            <button
              type="button"
              disabled={!canLog}
              onClick={handleSendToAttemptLog}
              className="justify-center px-3.5 py-2.5 sm:py-2 text-xs font-semibold text-[var(--text)] bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-subtle)] rounded-md transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <ClipboardPlus className="w-3.5 h-3.5 shrink-0" />
              <span>Log with score</span>
            </button>
          </div>

          {notice && (
            <p className="text-xs font-medium text-[var(--success)]">{notice}</p>
          )}

          {todaySessions.length > 0 && (
            <div className="pt-5 border-t border-[var(--border)]">
              <div className="flex items-baseline justify-between text-xs mb-2">
                <span className="font-medium text-[var(--text)]">
                  Today&apos;s sessions
                </span>
                <span className="text-[var(--muted)] font-mono tabular-nums">
                  {formatDuration(todayMinutes)}
                </span>
              </div>
              <ul className="divide-y divide-[var(--border)]">
                {todaySessions.map((session) => (
                  <li
                    key={session.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <span className="truncate text-[var(--text)]">
                      {session.subject}
                      <span className="text-[var(--muted)]"> · {session.label}</span>
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-[var(--muted)] tabular-nums">
                        {session.minutes}m
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteSession(session.id)}
                        className="text-[var(--muted)] hover:text-[var(--danger)] transition-colors cursor-pointer"
                        aria-label="Delete session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
