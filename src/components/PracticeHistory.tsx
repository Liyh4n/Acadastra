import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ScoreEntry } from '../types.ts';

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
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const subjects = Array.from(new Set(scores.map((s) => s.subject)));

  const newestFirst = [...scores].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const filtered = newestFirst.filter((item) => {
    const matchesSub =
      filterSubject === 'all' || item.subject === filterSubject;
    const matchesQuery =
      searchQuery.trim() === '' ||
      item.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSub && matchesQuery;
  });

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
        <div>
          <h2 className="text-sm font-semibold text-[var(--text)]">
            {ownerName ? `${ownerName}'s history` : 'Practice history'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {subjects.length > 0 && (
            <select
              value={filterSubject}
              onChange={(e) => {
                setFilterSubject(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by subject"
              className="text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md px-2.5 py-1.5 text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
            >
              <option value="all">All subjects</option>
              {subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          )}

          <input
            type="text"
            placeholder="Filter topics…"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className="text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md px-2.5 py-1.5 text-[var(--text)] placeholder-[var(--muted)]/70 focus:outline-none focus:border-[var(--primary)] w-44"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-t border-b border-[var(--border)] text-xs font-medium text-[var(--muted)]">
              <th className="py-2.5 pr-4">Topic</th>
              <th className="py-2.5 px-3 text-right">Score</th>
              <th className="py-2.5 px-3 text-right">Accuracy</th>
              <th className="py-2.5 px-3 text-right">Time</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Date</th>
              <th className="py-2.5 pl-3 text-right">
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] text-[13px]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-12 text-center text-[var(--muted)] text-xs"
                >
                  {scores.length === 0
                    ? 'No practice attempts logged yet.'
                    : 'No attempts match your filter.'}
                </td>
              </tr>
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

                return (
                  <tr
                    key={item.id}
                    className="group hover:bg-[var(--surface-subtle)]/60 transition-colors"
                  >
                    <td className="py-3 pr-4">
                      <span className="font-medium text-[var(--text)]">
                        {item.topic}
                      </span>
                      <span className="text-xs text-[var(--muted)] ml-2">
                        {item.subject}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--muted)] whitespace-nowrap">
                      {item.score}/{item.total}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-[var(--text)]">
                      {item.percentage}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[var(--muted)] whitespace-nowrap">
                      {typeof item.durationMinutes === 'number' &&
                      item.durationMinutes > 0
                        ? `${item.durationMinutes}m`
                        : '—'}
                    </td>
                    <td className="py-3 px-3 text-xs font-medium whitespace-nowrap">
                      <span style={{ color: statusColor }}>{statusText}</span>
                    </td>
                    <td className="py-3 px-3 text-right text-xs text-[var(--muted)] tabular-nums whitespace-nowrap">
                      {new Date(item.date).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="text-[var(--muted)] hover:text-[var(--danger)] opacity-55 group-hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-30"
                        title="Delete record"
                        aria-label="Delete record"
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
        <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[var(--muted)] tabular-nums">
            Showing {visibleItems.length} of {filtered.length}
          </span>
          <div className="flex items-center gap-4">
            {visibleCount > PAGE_SIZE && (
              <button
                type="button"
                onClick={() => setVisibleCount(PAGE_SIZE)}
                className="font-medium text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
              >
                Show less
              </button>
            )}
            {hasMore && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="font-semibold text-[var(--primary)] hover:underline cursor-pointer"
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
