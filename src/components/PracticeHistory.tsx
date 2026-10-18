import React, { useState } from 'react';
import { ScoreEntry } from '../types.ts';

interface PracticeHistoryProps {
  scores: ScoreEntry[];
  onDeleteRecord: (id: string) => Promise<void>;
}

export const PracticeHistory: React.FC<PracticeHistoryProps> = ({
  scores,
  onDeleteRecord,
}) => {
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const subjects = Array.from(new Set(scores.map((s) => s.subject)));

  // Reverse chronological
  const reversed = [...scores].reverse();

  const filtered = reversed.filter((item) => {
    const matchesSub =
      filterSubject === 'all' || item.subject === filterSubject;
    const matchesQuery =
      searchQuery.trim() === '' ||
      item.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSub && matchesQuery;
  });

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteRecord(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section id="history-section" className="bg-white border border-[#e2e7f0] rounded-xl p-6 shadow-xs mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#e2e7f0] mb-4 gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#202b45]">
            Practice History
          </h2>
          <p className="text-xs text-[#68738a] mt-0.5">
            Log of all recorded attempts stored in the local server backend
          </p>
        </div>

        {/* Filter and search controls */}
        <div className="flex flex-wrap items-center gap-2">
          {subjects.length > 0 && (
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="text-xs bg-[#f8fafc] border border-[#e2e7f0] rounded-lg px-2.5 py-1.5 text-[#202b45] focus:outline-none focus:ring-1 focus:ring-[#4169e1]"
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
            placeholder="Search topic..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-xs bg-[#f8fafc] border border-[#e2e7f0] rounded-lg px-3 py-1.5 text-[#202b45] placeholder-[#94a3b8] focus:outline-none focus:ring-1 focus:ring-[#4169e1] w-36 sm:w-44"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#e2e7f0] text-xs font-semibold text-[#68738a]">
              <th className="py-2.5 px-3">Subject / Topic</th>
              <th className="py-2.5 px-3">Raw Score</th>
              <th className="py-2.5 px-3">Percentage</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Recorded Date</th>
              <th className="py-2.5 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody id="history" className="divide-y divide-[#e2e7f0] text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-8 text-center text-[#68738a] text-xs"
                >
                  {scores.length === 0
                    ? 'No scores recorded yet. Submit your first score above!'
                    : 'No attempts match your search filters.'}
                </td>
              </tr>
            ) : (
              filtered.map((item) => {
                const getStatusText = (pct: number) => {
                  if (pct < 60) return 'Needs Review';
                  if (pct < 80) return 'Making Progress';
                  return 'Good Progress';
                };

                const getStatusClass = (pct: number) => {
                  if (pct < 60) return 'text-[#dc2626] font-semibold';
                  if (pct < 80) return 'text-[#4169e1] font-semibold';
                  return 'text-[#16865c] font-semibold';
                };

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-[#f8fafc] transition-colors"
                  >
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#202b45]">
                        {item.topic}
                      </div>
                      <div className="text-xs text-[#68738a]">
                        {item.subject}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-[#202b45]">
                      {item.score} / {item.total}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold tabular-nums text-[#202b45]">
                      {item.percentage}%
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <span className={getStatusClass(item.percentage)}>
                        {getStatusText(item.percentage)}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-[#68738a] tabular-nums">
                      {new Date(item.date).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="text-xs text-[#68738a] hover:text-[#dc2626] font-medium transition-colors cursor-pointer"
                        title="Delete this record"
                      >
                        {deletingId === item.id ? 'Removing...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
