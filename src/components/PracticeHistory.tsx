import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ScoreEntry } from '../types.ts';

interface PracticeHistoryProps {
  scores: ScoreEntry[];
  onDeleteRecord: (id: string) => Promise<void>;
  ownerName?: string;
  educationLevel?: string;
}

const PAGE_SIZE = 5;

export const PracticeHistory: React.FC<PracticeHistoryProps> = ({
  scores,
  onDeleteRecord,
  ownerName,
  educationLevel,
}) => {
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const subjects = Array.from(new Set(scores.map((s) => s.subject)));

  // Always sort newest first regardless of entry insertion order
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
    <section
      id="history-section"
      className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 transition-colors"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--border)] mb-4 gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text)]">
            {ownerName ? `${ownerName}'s Practice History` : 'Practice History'}
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {ownerName && educationLevel
              ? `${educationLevel} · Saved on this device, newest first`
              : educationLevel
                ? `${educationLevel} · All recorded quizzes and activities, newest first`
                : 'All recorded quizzes and activities, newest first'}
          </p>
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
              className="text-xs bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)] cursor-pointer"
            >
              <option value="all">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          )}

          <input
            type="text"
            placeholder="Search topic…"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className="text-xs bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)] w-40 sm:w-48"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border)] text-xs font-medium text-[var(--muted)]">
              <th className="py-2.5 px-3">Topic &amp; Subject</th>
              <th className="py-2.5 px-3">Score</th>
              <th className="py-2.5 px-3">Percent</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Recorded</th>
              <th className="py-2.5 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-10 text-center text-[var(--muted)] text-xs"
                >
                  {scores.length === 0
                    ? 'No scores recorded yet. Log your first attempt above.'
                    : 'No attempts match your current filters.'}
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
                    className="hover:bg-[var(--surface-subtle)] transition-colors"
                  >
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[var(--text)]">
                        {item.topic}
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        {item.subject}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-[var(--text)]">
                      {item.score} / {item.total}
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold tabular-nums text-[var(--text)]">
                      {item.percentage}%
                    </td>
                    <td className="py-3 px-3 text-xs font-semibold">
                      <span style={{ color: statusColor }}>{statusText}</span>
                    </td>
                    <td className="py-3 px-3 text-xs text-[var(--muted)] tabular-nums whitespace-nowrap">
                      {new Date(item.date).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="inline-flex items-center gap-1 text-xs text-[var(--muted)] hover:text-[var(--danger)] font-medium transition-colors cursor-pointer disabled:opacity-50"
                        title="Delete this record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{deletingId === item.id ? 'Removing…' : 'Delete'}</span>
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
        <div className="mt-4 pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-[var(--muted)] tabular-nums">
            Showing {visibleItems.length} of {filtered.length} entries
          </span>
          <div className="flex items-center gap-3">
            {visibleCount > PAGE_SIZE && (
              <button
                type="button"
                onClick={() => setVisibleCount(PAGE_SIZE)}
                className="text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
              >
                Show Less
              </button>
            )}
            {hasMore && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="px-4 py-1.5 text-xs font-semibold text-[var(--primary)] bg-[var(--primary-light)] hover:opacity-90 border border-[var(--border)] rounded-lg transition-colors cursor-pointer"
              >
                Load More ({filtered.length - visibleItems.length} remaining)
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
