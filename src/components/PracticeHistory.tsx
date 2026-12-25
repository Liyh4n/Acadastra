import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ScoreEntry } from '../types.ts';
import { computeWeightedGrade } from '../analysis.ts';

interface PracticeHistoryProps {
  scores: ScoreEntry[];
  onDeleteRecord: (id: string) => Promise<void>;
  ownerName?: string;
}

const PAGE_SIZE = 5;

export const PracticeHistory: React.FC<PracticeHistoryProps> = ({
  scores,
  onDeleteRecord,
  ownerName,
}) => {
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const subjects = Array.from(new Set(scores.map((s) => s.subject)));
  const categories = Array.from(
    new Set(scores.map((s) => s.category).filter((c): c is string => Boolean(c)))
  );

  const newestFirst = [...scores].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const filtered = newestFirst.filter((item) => {
    const matchesSub =
      filterSubject === 'all' || item.subject === filterSubject;
    const matchesCat =
      filterCategory === 'all' || item.category === filterCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      q === '' ||
      item.topic.toLowerCase().includes(q) ||
      item.subject.toLowerCase().includes(q) ||
      (item.category && item.category.toLowerCase().includes(q));
    return matchesSub && matchesCat && matchesQuery;
  });

  const weighted = computeWeightedGrade(filtered);
  const visibleItems = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteRecord(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section id="history-section" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-[var(--text)]">
          {ownerName ? `${ownerName}'s outputs` : 'Outputs'}
        </h2>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
          {subjects.length > 0 && (
            <select
              value={filterSubject}
              onChange={(e) => {
                setFilterSubject(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by subject"
              className="text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md px-2.5 py-2 sm:py-1.5 text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer shrink-0 max-w-[140px]"
            >
              <option value="all">All subjects</option>
              {subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          )}

          {categories.length > 0 && (
            <select
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by category"
              className="text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md px-2.5 py-2 sm:py-1.5 text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer shrink-0 max-w-[145px]"
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}

          <input
            type="text"
            placeholder="Filter outputs…"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className="flex-1 sm:flex-none text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md px-2.5 py-2 sm:py-1.5 text-[var(--text)] placeholder-[var(--muted)]/70 focus:outline-none focus:border-[var(--primary)] sm:w-40 min-w-[120px]"
          />
        </div>
      </div>

      {/* Live Computed Weighted Grade Strip */}
      {weighted.projectedGrade !== null && (
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5 px-3.5 bg-[var(--surface)] border border-[var(--border)] rounded-md text-xs tabular-nums">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[var(--muted)]">
            <span className="font-medium text-[var(--text)]">
              {filterSubject === 'all' ? 'Computed grade' : `${filterSubject} grade`}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Earned{' '}
              <span className="font-mono font-medium text-[var(--text)]">
                {weighted.earnedPoints}%
              </span>{' '}
              of{' '}
              <span className="font-mono font-medium text-[var(--text)]">
                {weighted.totalWeight}%
              </span>{' '}
              weight
            </span>
            {weighted.totalWeight > 100 && (
              <span className="text-[var(--warning)] font-medium">
                (weight exceeds 100%)
              </span>
            )}
          </div>
          <span
            className="font-mono text-sm font-semibold"
            style={{
              color:
                weighted.projectedGrade >= 80
                  ? 'var(--success)'
                  : weighted.projectedGrade >= 60
                    ? 'var(--primary)'
                    : 'var(--danger)',
            }}
          >
            {weighted.projectedGrade}%
          </span>
        </div>
      )}

      {/* Mobile Stacked List (< md) — no horizontal scrolling */}
      <div className="md:hidden border-t border-b border-[var(--border)] divide-y divide-[var(--border)]">
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-[var(--muted)] text-xs">
            {scores.length === 0
              ? 'No outputs logged yet.'
              : 'No outputs match your filter.'}
          </p>
        ) : (
          visibleItems.map((item) => {
            const statusText =
              item.percentage < 60
                ? 'Needs Review'
                : item.percentage < 80
                  ? 'Making Progress'
                  : 'Good Progress';

            const statusColor =
              item.percentage < 60
                ? 'var(--danger)'
                : item.percentage < 80
                  ? 'var(--primary)'
                  : 'var(--success)';

            const earned =
              typeof item.weightPercent === 'number' && item.weightPercent > 0
                ? Math.round(
                    ((item.total > 0 ? item.score / item.total : item.percentage / 100) *
                      item.weightPercent) *
                      10
                  ) / 10
                : null;

            return (
              <div key={item.id} className="py-3.5 space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text)] leading-snug">
                      {item.topic}
                    </p>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      {item.subject}
                      {item.category ? ` · ${item.category}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className="font-mono text-sm font-semibold tabular-nums"
                      style={{ color: statusColor }}
                    >
                      {item.percentage}%
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      className="p-1.5 -mr-1.5 text-[var(--muted)] hover:text-[var(--danger)] transition-colors cursor-pointer disabled:opacity-30"
                      aria-label="Delete output"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--muted)] tabular-nums">
                  <span className="font-mono">
                    {item.score}/{item.total}
                  </span>
                  {earned !== null && item.weightPercent !== undefined && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[var(--text)]">
                        {earned}/{item.weightPercent}% wt
                      </span>
                    </>
                  )}
                  {typeof item.durationMinutes === 'number' &&
                    item.durationMinutes > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{item.durationMinutes}m</span>
                      </>
                    )}
                  <span aria-hidden="true">·</span>
                  <span style={{ color: statusColor }} className="font-medium">
                    {statusText}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {new Date(item.date).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop & Tablet Table (md+) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-t border-b border-[var(--border)] text-xs font-medium text-[var(--muted)]">
              <th className="py-2.5 pr-3">Output</th>
              <th className="py-2.5 px-2.5 text-right">Score</th>
              <th className="py-2.5 px-2.5 text-right">Accuracy</th>
              <th className="py-2.5 px-2.5 text-right">Grade %</th>
              <th className="py-2.5 px-2.5 text-right">Time</th>
              <th className="py-2.5 px-2.5 text-right">Date</th>
              <th className="py-2.5 pl-2 text-right">
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] text-[13px]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-14 text-center text-[var(--muted)] text-xs"
                >
                  {scores.length === 0
                    ? 'No outputs logged yet.'
                    : 'No outputs match your filter.'}
                </td>
              </tr>
            ) : (
              visibleItems.map((item) => {
                const statusColor =
                  item.percentage < 60
                    ? 'var(--danger)'
                    : item.percentage < 80
                      ? 'var(--primary)'
                      : 'var(--success)';

                const earned =
                  typeof item.weightPercent === 'number' && item.weightPercent > 0
                    ? Math.round(
                        ((item.total > 0 ? item.score / item.total : item.percentage / 100) *
                          item.weightPercent) *
                          10
                      ) / 10
                    : null;

                return (
                  <tr
                    key={item.id}
                    className="group hover:bg-[var(--surface-subtle)]/60 transition-colors"
                  >
                    <td className="py-2.5 pr-3 min-w-[160px]">
                      <p className="font-medium text-[var(--text)] leading-snug">
                        {item.topic}
                      </p>
                      <p className="text-[11px] text-[var(--muted)] mt-0.5">
                        {item.subject}
                        {item.category ? ` · ${item.category}` : ''}
                      </p>
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-[var(--muted)] whitespace-nowrap">
                      {item.score}/{item.total}
                    </td>
                    <td
                      className="py-2.5 px-2.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap"
                      style={{ color: statusColor }}
                    >
                      {item.percentage}%
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {earned !== null && item.weightPercent !== undefined ? (
                        <span className="text-[var(--text)]">
                          {earned}
                          <span className="text-[var(--muted)]">
                            /{item.weightPercent}%
                          </span>
                        </span>
                      ) : (
                        <span className="text-[var(--muted)]">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-xs tabular-nums text-[var(--muted)] whitespace-nowrap">
                      {typeof item.durationMinutes === 'number' &&
                      item.durationMinutes > 0
                        ? `${item.durationMinutes}m`
                        : '—'}
                    </td>
                    <td className="py-2.5 px-2.5 text-right text-xs text-[var(--muted)] tabular-nums whitespace-nowrap">
                      {new Date(item.date).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="py-2.5 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="text-[var(--muted)] hover:text-[var(--danger)] opacity-55 group-hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-30"
                        title="Delete output"
                        aria-label="Delete output"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > PAGE_SIZE && (
        <div className="pt-3 md:border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[var(--muted)] tabular-nums">
            Showing {visibleItems.length} of {filtered.length}
          </span>
          <div className="flex items-center gap-4">
            {visibleCount > PAGE_SIZE && (
              <button
                type="button"
                onClick={() => setVisibleCount(PAGE_SIZE)}
                className="font-medium text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer py-1"
              >
                Show less
              </button>
            )}
            {hasMore && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="font-semibold text-[var(--primary)] hover:underline cursor-pointer py-1"
              >
                Load more ({filtered.length - visibleItems.length} remaining)
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
