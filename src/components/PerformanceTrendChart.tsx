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

  // Extract unique subjects
  const subjects = Array.from(new Set(scores.map((s) => s.subject)));

  // Filter scores
  const filteredScores =
    selectedSubject === 'all'
      ? scores
      : scores.filter((s) => s.subject === selectedSubject);

  // Show up to the last 12 entries
  const displayScores = filteredScores.slice(-12);

  const width = 800;
  const height = 260;
  const padding = { top: 20, right: 30, bottom: 40, left: 45 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  // Coordinate mappers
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

  // Generate SVG path for line and area
  let linePath = '';
  let areaPath = '';

  if (displayScores.length > 0) {
    const points = displayScores.map((item, idx) => ({
      x: getX(idx),
      y: getY(item.percentage),
    }));

    linePath = points.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      // Smooth curve with simple cubic bezier
      const prev = points[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');

    const firstPt = points[0];
    const lastPt = points[points.length - 1];
    areaPath = `${linePath} L ${lastPt.x} ${getY(0)} L ${firstPt.x} ${getY(0)} Z`;
  }

  return (
    <section id="trends-section" className="bg-white border border-[#e2e7f0] rounded-xl p-6 shadow-xs mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#e2e7f0] mb-4 gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#202b45]">
            Performance Trend
          </h2>
          <p className="text-xs text-[#68738a] mt-0.5">
            Chronological practice test results with 60% and 80% mastery thresholds
          </p>
        </div>

        {/* Filter buttons */}
        {subjects.length > 1 && (
          <div className="flex items-center gap-1.5 p-1 bg-[#f5f7fb] rounded-lg overflow-x-auto max-w-full">
            <button
              onClick={() => setSelectedSubject('all')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                selectedSubject === 'all'
                  ? 'bg-white text-[#4169e1] shadow-xs'
                  : 'text-[#68738a] hover:text-[#202b45]'
              }`}
            >
              All Subjects
            </button>
            {subjects.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedSubject === sub
                    ? 'bg-white text-[#4169e1] shadow-xs'
                    : 'text-[#68738a] hover:text-[#202b45]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </div>

      {displayScores.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center text-center text-[#68738a] bg-[#f8fafc] rounded-lg border border-dashed border-[#e2e7f0]">
          <p className="text-sm font-medium">No score entries recorded yet</p>
          <p className="text-xs mt-1">
            Submit your first score above to see your progress chart.
          </p>
        </div>
      ) : (
        <div className="relative w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto min-w-[500px]"
          >
            <defs>
              <linearGradient
                id="areaGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#4169e1" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#edf2ff" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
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
                    stroke={
                      val === 80
                        ? '#16865c'
                        : val === 60
                        ? '#d97706'
                        : '#e2e7f0'
                    }
                    strokeWidth={isThreshold ? 1 : 0.75}
                    strokeDasharray={isThreshold ? '4,4' : undefined}
                    opacity={isThreshold ? 0.6 : 0.8}
                  />
                  <text
                    x={padding.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="text-[10px] font-mono fill-[#68738a] tabular-nums"
                  >
                    {val}%
                  </text>
                </g>
              );
            })}

            {/* Threshold Labels */}
            <text
              x={width - padding.right}
              y={getY(80) - 5}
              textAnchor="end"
              className="text-[10px] font-medium fill-[#16865c]"
            >
              Mastery (80%)
            </text>
            <text
              x={width - padding.right}
              y={getY(60) - 5}
              textAnchor="end"
              className="text-[10px] font-medium fill-[#d97706]"
            >
              Review (60%)
            </text>

            {/* Filled Area */}
            {displayScores.length > 1 && (
              <path d={areaPath} fill="url(#areaGradient)" />
            )}

            {/* Line */}
            {displayScores.length > 1 && (
              <path
                d={linePath}
                fill="none"
                stroke="#4169e1"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Data points */}
            {displayScores.map((item, idx) => {
              const cx = getX(idx);
              const cy = getY(item.percentage);
              const isHovered = hoveredIndex === idx;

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
                    r={isHovered ? 6 : 4}
                    fill={item.percentage >= 80 ? '#16865c' : item.percentage >= 60 ? '#4169e1' : '#dc2626'}
                    stroke="#ffffff"
                    strokeWidth={2}
                    className="transition-all duration-150"
                  />

                  {/* X-axis labels */}
                  <text
                    x={cx}
                    y={height - padding.bottom + 18}
                    textAnchor="middle"
                    className="text-[10px] fill-[#68738a] max-w-[80px]"
                  >
                    {item.topic.length > 12
                      ? `${item.topic.slice(0, 10)}...`
                      : item.topic}
                  </text>
                  <text
                    x={cx}
                    y={height - padding.bottom + 30}
                    textAnchor="middle"
                    className="text-[9px] fill-[#94a3b8] font-mono"
                  >
                    #{idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Interactive Tooltip Callout */}
          {hoveredIndex !== null && displayScores[hoveredIndex] && (
            <div className="mt-3 p-3 bg-[#edf2ff] border border-[#d0dcfa] rounded-lg text-xs text-[#202b45] flex flex-wrap items-center justify-between gap-3 animate-fadeIn">
              <div>
                <span className="font-bold text-[#4169e1]">
                  Attempt #{hoveredIndex + 1}:
                </span>{' '}
                <span className="font-semibold">
                  {displayScores[hoveredIndex].subject} —{' '}
                  {displayScores[hoveredIndex].topic}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="tabular-nums font-mono font-bold">
                  {displayScores[hoveredIndex].score} /{' '}
                  {displayScores[hoveredIndex].total} (
                  {displayScores[hoveredIndex].percentage}%)
                </span>
                <span
                  className={`font-semibold ${
                    displayScores[hoveredIndex].percentage >= 80
                      ? 'text-[#16865c]'
                      : displayScores[hoveredIndex].percentage >= 60
                      ? 'text-[#4169e1]'
                      : 'text-[#dc2626]'
                  }`}
                >
                  {displayScores[hoveredIndex].percentage >= 80
                    ? 'Good Progress'
                    : displayScores[hoveredIndex].percentage >= 60
                    ? 'Making Progress'
                    : 'Needs Review'}
                </span>
                <span className="text-[#68738a]">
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
