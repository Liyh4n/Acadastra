import React, { useState } from 'react';
import { ScoreEntry } from '../types.ts';

interface PerformanceTrendChartProps {
  scores: ScoreEntry[];
}

export const PerformanceTrendChart: React.FC<PerformanceTrendChartProps> = ({
  scores,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const subjects = Array.from(new Set(scores.map((s) => s.subject)));

  // Always sort chronologically (oldest -> newest) regardless of source ordering
  const chronological = [...scores].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const filteredScores =
    selectedSubject === 'all'
      ? chronological
      : chronological.filter((s) => s.subject === selectedSubject);

  const displayScores = filteredScores.slice(-12);

  const width = 800;
  const height = 260;
  const padding = { top: 24, right: 32, bottom: 44, left: 48 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  const getY = (val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    return padding.top + innerHeight - (clamped / 100) * innerHeight;
  };

  const getX = (index: number) => {
    if (displayScores.length <= 1) {
      return padding.left + innerWidth / 2;
    }
    return padding.left + (index / (displayScores.length - 1)) * innerWidth;
  };

  let linePath = '';
  let areaPath = '';

  if (displayScores.length > 0) {
    const points = displayScores.map((item, idx) => ({
      x: getX(idx),
      y: getY(item.percentage),
    }));

    linePath = points.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');

    const firstPt = points[0];
    const lastPt = points[points.length - 1];
    areaPath = `${linePath} L ${lastPt.x} ${getY(0)} L ${firstPt.x} ${getY(0)} Z`;
  }

  return (
    <section
      id="trends-section"
      className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 transition-colors"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--border)] mb-5 gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text)]">
            Performance Trend
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Chronological scores with 60% review and 80% mastery benchmarks
          </p>
        </div>

        {subjects.length > 1 && (
          <div className="flex items-center gap-1 p-1 bg-[var(--background)] border border-[var(--border)] rounded-lg overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => {
                setSelectedSubject('all');
                setHoveredIndex(null);
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedSubject === 'all'
                  ? 'bg-[var(--surface)] text-[var(--primary)] shadow-2xs'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              All Subjects
            </button>
            {subjects.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => {
                  setSelectedSubject(sub);
                  setHoveredIndex(null);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSubject === sub
                    ? 'bg-[var(--surface)] text-[var(--primary)] shadow-2xs'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </div>

      {displayScores.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center text-center text-[var(--muted)] bg-[var(--background)] rounded-lg border border-dashed border-[var(--border)] px-4">
          <p className="text-sm font-medium text-[var(--text)]">
            No score entries recorded yet
          </p>
          <p className="text-xs mt-1">
            Submit your first score above to see your progress curve.
          </p>
        </div>
      ) : (
        <div className="relative w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto min-w-[520px]"
            role="img"
            aria-label="Line chart of chronological practice scores"
          >
            <defs>
              <linearGradient id="acadastraAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" style={{ stopColor: 'var(--primary)', stopOpacity: 0.28 }} />
                <stop offset="100%" style={{ stopColor: 'var(--primary)', stopOpacity: 0.0 }} />
              </linearGradient>
            </defs>

            {[0, 20, 40, 60, 80, 100].map((val) => {
              const y = getY(val);
              const isThreshold = val === 60 || val === 80;
              return (
                <g key={val}>
                  <line
                    x1={padding.left}
                    y1={y}
                    x2={width - padding.right}
                    y2={y}
                    style={{
                      stroke:
                        val === 80
                          ? 'var(--success)'
                          : val === 60
                          ? 'var(--warning)'
                          : 'var(--border)',
                    }}
                    strokeWidth={isThreshold ? 1.1 : 0.8}
                    strokeDasharray={isThreshold ? '5,5' : undefined}
                    opacity={isThreshold ? 0.8 : 0.7}
                  />
                  <text
                    x={padding.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="text-[11px] font-mono tabular-nums"
                    style={{ fill: 'var(--muted)' }}
                  >
                    {val}%
                  </text>
                </g>
              );
            })}

            <text
              x={width - padding.right}
              y={getY(80) - 6}
              textAnchor="end"
              className="text-[10px] font-semibold"
              style={{ fill: 'var(--success)' }}
            >
              Mastery (80%)
            </text>
            <text
              x={width - padding.right}
              y={getY(60) - 6}
              textAnchor="end"
              className="text-[10px] font-semibold"
              style={{ fill: 'var(--warning)' }}
            >
              Review (60%)
            </text>

            {displayScores.length > 1 && (
              <path d={areaPath} fill="url(#acadastraAreaGrad)" />
            )}

            {displayScores.length > 1 && (
              <path
                d={linePath}
                fill="none"
                style={{ stroke: 'var(--primary)' }}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {displayScores.map((item, idx) => {
              const cx = getX(idx);
              const cy = getY(item.percentage);
              const isHovered = hoveredIndex === idx;
              const pointColor =
                item.percentage >= 80
                  ? 'var(--success)'
                  : item.percentage >= 60
                  ? 'var(--primary)'
                  : 'var(--danger)';

              return (
                <g
                  key={item.id || idx}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 6.5 : 4.5}
                    style={{ fill: pointColor, stroke: 'var(--surface)' }}
                    strokeWidth={2}
                  />
                  <text
                    x={cx}
                    y={height - padding.bottom + 18}
                    textAnchor="middle"
                    className="text-[10px]"
                    style={{ fill: 'var(--muted)' }}
                  >
                    {item.topic.length > 12
                      ? `${item.topic.slice(0, 10)}…`
                      : item.topic}
                  </text>
                  <text
                    x={cx}
                    y={height - padding.bottom + 32}
                    textAnchor="middle"
                    className="text-[9px] font-mono tabular-nums"
                    style={{ fill: 'var(--muted)' }}
                    opacity={0.8}
                  >
                    #{idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>

          {hoveredIndex !== null && displayScores[hoveredIndex] && (
            <div className="mt-3 p-3.5 bg-[var(--primary-light)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-semibold text-[var(--primary)]">
                  Attempt #{hoveredIndex + 1}:
                </span>{' '}
                <span className="font-semibold">
                  {displayScores[hoveredIndex].subject} —{' '}
                  {displayScores[hoveredIndex].topic}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 tabular-nums">
                <span className="font-mono font-semibold">
                  {displayScores[hoveredIndex].score} /{' '}
                  {displayScores[hoveredIndex].total} (
                  {displayScores[hoveredIndex].percentage}%)
                </span>
                <span
                  className="font-semibold"
                  style={{
                    color:
                      displayScores[hoveredIndex].percentage >= 80
                        ? 'var(--success)'
                        : displayScores[hoveredIndex].percentage >= 60
                        ? 'var(--primary)'
                        : 'var(--danger)',
                  }}
                >
                  {displayScores[hoveredIndex].percentage >= 80
                    ? 'Good Progress'
                    : displayScores[hoveredIndex].percentage >= 60
                    ? 'Making Progress'
                    : 'Needs Review'}
                </span>
                <span className="text-[var(--muted)]">
                  {new Date(
                    displayScores[hoveredIndex].date
                  ).toLocaleDateString()}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
