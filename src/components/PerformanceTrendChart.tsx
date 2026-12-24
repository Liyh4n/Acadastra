import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ScoreEntry } from '../types.ts';
import { analyzeBySubject, formatDuration } from '../analysis.ts';

interface PerformanceTrendChartProps {
  scores: ScoreEntry[];
}

interface TrendPoint {
  index: number;
  dateLabel: string;
  subject: string;
  topic: string;
  score: number;
  total: number;
  percentage: number;
  durationMinutes?: number;
}

const StatusDot: React.FC<{ cx?: number; cy?: number; payload?: TrendPoint }> = ({
  cx,
  cy,
  payload,
}) => {
  if (typeof cx !== 'number' || typeof cy !== 'number' || !payload) return null;
  const fill =
    payload.percentage >= 80
      ? 'var(--success)'
      : payload.percentage >= 60
        ? 'var(--primary)'
        : 'var(--danger)';

  return (
    <circle
      cx={cx}
      cy={cy}
      r={4}
      fill={fill}
      stroke="var(--background)"
      strokeWidth={2}
    />
  );
};

const TrendTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ payload: TrendPoint }>;
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  const statusColor =
    item.percentage >= 80
      ? 'var(--success)'
      : item.percentage >= 60
        ? 'var(--primary)'
        : 'var(--danger)';

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md shadow-sm p-2.5 text-xs text-[var(--text)] min-w-[170px]">
      <p className="font-semibold leading-snug">
        {item.subject}: {item.topic}
      </p>
      <p className="text-[11px] text-[var(--muted)] mb-1.5">{item.dateLabel}</p>
      <div className="space-y-0.5 tabular-nums">
        <div className="flex justify-between gap-4">
          <span className="text-[var(--muted)]">Accuracy</span>
          <span className="font-mono font-semibold" style={{ color: statusColor }}>
            {item.percentage}% ({item.score}/{item.total})
          </span>
        </div>
        {typeof item.durationMinutes === 'number' && item.durationMinutes > 0 && (
          <div className="flex justify-between gap-4">
            <span className="text-[var(--muted)]">Time</span>
            <span className="font-mono">{item.durationMinutes} min</span>
          </div>
        )}
      </div>
    </div>
  );
};

const SubjectTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{
    payload: {
      subject: string;
      averageAccuracy: number;
      totalMinutes: number;
      avgMinutes: number | null;
      attemptCount: number;
      trend: string;
    };
  }>;
  metric: 'accuracy' | 'time';
}> = ({ active, payload, metric }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md shadow-sm p-2.5 text-xs text-[var(--text)] min-w-[165px]">
      <p className="font-semibold mb-1">{item.subject}</p>
      <div className="space-y-0.5 tabular-nums">
        <div className="flex justify-between gap-4">
          <span className="text-[var(--muted)]">
            {metric === 'accuracy' ? 'Average' : 'Total time'}
          </span>
          <span className="font-mono font-semibold text-[var(--primary)]">
            {metric === 'accuracy'
              ? `${item.averageAccuracy}%`
              : formatDuration(item.totalMinutes)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[var(--muted)]">Attempts</span>
          <span className="font-mono">{item.attemptCount}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[var(--muted)]">Trend</span>
          <span>{item.trend}</span>
        </div>
      </div>
    </div>
  );
};

export const PerformanceTrendChart: React.FC<PerformanceTrendChartProps> = ({
  scores,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [barMetric, setBarMetric] = useState<'accuracy' | 'time'>('accuracy');

  const subjects = Array.from(new Set(scores.map((s) => s.subject)));
  const subjectSummaries = analyzeBySubject(scores);

  const chronological = [...scores].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const filteredScores =
    selectedSubject === 'all'
      ? chronological
      : chronological.filter((s) => s.subject === selectedSubject);

  const displayData: TrendPoint[] = filteredScores.slice(-14).map((item, idx) => ({
    index: idx + 1,
    dateLabel: new Date(item.date).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
    }),
    subject: item.subject,
    topic: item.topic,
    score: item.score,
    total: item.total,
    percentage: item.percentage,
    durationMinutes: item.durationMinutes,
  }));

  const hasTimeData = subjectSummaries.some((s) => s.totalMinutes > 0);

  return (
    <section id="trends-section" className="space-y-8 pb-8 border-b border-[var(--border)]">
      {displayData.length === 0 ? (
        <div className="py-14 text-center text-xs text-[var(--muted)] border-t border-b border-[var(--border)]">
          <p className="font-medium text-sm text-[var(--text)] mb-1">
            No trend data yet
          </p>
          <p>Log a few practice attempts on the Scores page to see charts here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
          {/* Line Chart */}
          <div className="xl:col-span-7 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-2.5">
              <h2 className="text-sm font-semibold text-[var(--text)]">
                Accuracy over time
              </h2>
              {subjects.length > 1 && (
                <div className="w-full sm:w-auto flex items-center gap-3 overflow-x-auto pb-1 sm:pb-0 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedSubject('all')}
                    className={`cursor-pointer whitespace-nowrap transition-colors py-0.5 ${
                      selectedSubject === 'all'
                        ? 'text-[var(--primary)] font-semibold'
                        : 'text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    All
                  </button>
                  {subjects.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setSelectedSubject(sub)}
                      className={`cursor-pointer whitespace-nowrap transition-colors py-0.5 ${
                        selectedSubject === sub
                          ? 'text-[var(--primary)] font-semibold'
                          : 'text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={displayData}
                  margin={{ top: 10, right: 16, bottom: 4, left: 0 }}
                >
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="dateLabel"
                    tick={{ fill: 'var(--muted)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--border)' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 20, 40, 60, 80, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fill: 'var(--muted)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={40}
                  />
                  <Tooltip content={<TrendTooltip />} />
                  <ReferenceLine
                    y={80}
                    stroke="var(--success)"
                    strokeDasharray="4 4"
                    strokeOpacity={0.75}
                  />
                  <ReferenceLine
                    y={60}
                    stroke="var(--warning)"
                    strokeDasharray="4 4"
                    strokeOpacity={0.75}
                  />
                  <Line
                    type="monotone"
                    dataKey="percentage"
                    stroke="var(--primary)"
                    strokeWidth={2}
                    dot={<StatusDot />}
                    activeDot={{ r: 6, stroke: 'var(--background)', strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              Dashed guides mark 60% review and 80% target thresholds.
            </p>
          </div>

          {/* Bar Chart */}
          <div className="xl:col-span-5 space-y-4">
            <div className="flex items-baseline justify-between gap-2 border-b border-[var(--border)] pb-2.5">
              <h2 className="text-sm font-semibold text-[var(--text)]">
                By subject
              </h2>
              {hasTimeData && (
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setBarMetric('accuracy')}
                    className={`cursor-pointer whitespace-nowrap transition-colors ${
                      barMetric === 'accuracy'
                        ? 'text-[var(--primary)] font-semibold'
                        : 'text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    Accuracy
                  </button>
                  <button
                    type="button"
                    onClick={() => setBarMetric('time')}
                    className={`cursor-pointer whitespace-nowrap transition-colors ${
                      barMetric === 'time'
                        ? 'text-[var(--primary)] font-semibold'
                        : 'text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    Minutes
                  </button>
                </div>
              )}
            </div>

            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={subjectSummaries}
                  margin={{ top: 10, right: 12, bottom: 4, left: 0 }}
                >
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="subject"
                    interval={0}
                    tickFormatter={(v: string) =>
                      v.length > 8 ? `${v.slice(0, 6)}…` : v
                    }
                    tick={{ fill: 'var(--muted)', fontSize: 10 }}
                    axisLine={{ stroke: 'var(--border)' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={barMetric === 'accuracy' ? [0, 100] : [0, 'auto']}
                    tickFormatter={(v) =>
                      barMetric === 'accuracy' ? `${v}%` : `${v}m`
                    }
                    tick={{ fill: 'var(--muted)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={42}
                  />
                  <Tooltip content={<SubjectTooltip metric={barMetric} />} />
                  <Bar
                    dataKey={
                      barMetric === 'accuracy' ? 'averageAccuracy' : 'totalMinutes'
                    }
                    radius={[4, 4, 0, 0]}
                    maxBarSize={44}
                    isAnimationActive={false}
                  >
                    {subjectSummaries.map((entry) => {
                      const fill =
                        barMetric === 'time'
                          ? 'var(--primary)'
                          : entry.averageAccuracy >= 80
                            ? 'var(--success)'
                            : entry.averageAccuracy >= 60
                              ? 'var(--primary)'
                              : 'var(--danger)';
                      return <Cell key={entry.subject} fill={fill} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
