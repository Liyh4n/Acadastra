import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ScoreEntry, WeightedGradeSummary } from '../types.ts';
import { computeWeightedGrade } from '../analysis.ts';

interface ComputedGradePreviewProps {
  scores: ScoreEntry[];
  onOpenScores?: () => void;
}

interface SubjectGradeRow {
  subject: string;
  entries: ScoreEntry[];
  weighted: WeightedGradeSummary;
  averageAccuracy: number;
  standing: number;
  isWeighted: boolean;
  remainingWeight: number;
  overWeight: boolean;
  bestCase: number | null;
}

interface CategoryRow {
  category: string;
  count: number;
  averageAccuracy: number;
  weighted: WeightedGradeSummary;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

function gradeColor(value: number): string {
  if (value >= 80) return 'var(--success)';
  if (value >= 60) return 'var(--primary)';
  return 'var(--danger)';
}

function gradeLabel(value: number): string {
  if (value >= 90) return 'Strong';
  if (value >= 80) return 'Good standing';
  if (value >= 60) return 'On track';
  return 'Needs review';
}

export const ComputedGradePreview: React.FC<ComputedGradePreviewProps> = ({
  scores,
  onOpenScores,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');

  const subjectRows = useMemo<SubjectGradeRow[]>(() => {
    const map = new Map<string, ScoreEntry[]>();
    for (const entry of scores) {
      const key = entry.subject.trim().toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.push(entry);
      } else {
        map.set(key, [entry]);
      }
    }

    return Array.from(map.values())
      .map((entries) => {
        const subject = entries[0].subject.trim();
        const weighted = computeWeightedGrade(entries);
        const averageAccuracy = round1(
          entries.reduce((sum, item) => sum + item.percentage, 0) / entries.length
        );
        const isWeighted = weighted.projectedGrade !== null;
        const standing = isWeighted ? (weighted.projectedGrade as number) : averageAccuracy;
        const overWeight = weighted.totalWeight > 100;
        const remainingWeight = isWeighted
          ? round1(Math.max(0, 100 - weighted.totalWeight))
          : 100;
        const bestCase =
          isWeighted && !overWeight
            ? round1(Math.min(100, weighted.earnedPoints + remainingWeight))
            : null;

        return {
          subject,
          entries,
          weighted,
          averageAccuracy,
          standing,
          isWeighted,
          remainingWeight,
          overWeight,
          bestCase,
        };
      })
      .sort((a, b) => a.subject.localeCompare(b.subject));
  }, [scores]);

  // Reset filter if the selected subject was deleted or reset
  const activeSubjectRow = useMemo(
    () =>
      selectedSubject === 'all'
        ? null
        : subjectRows.find((row) => row.subject === selectedSubject) ?? null,
    [selectedSubject, subjectRows]
  );

  const overallSummary = useMemo(() => {
    if (subjectRows.length === 0) return null;
    const weightedSubjects = subjectRows.filter((row) => row.isWeighted);
    const basis = weightedSubjects.length > 0 ? weightedSubjects : subjectRows;
    const avgStanding = round1(
      basis.reduce((sum, row) => sum + row.standing, 0) / basis.length
    );
    const sortedByStanding = [...basis].sort((a, b) => b.standing - a.standing);
    const totalOutputs = scores.length;
    const totalWeightedOutputs = scores.filter(
      (s) => typeof s.weightPercent === 'number' && s.weightPercent > 0
    ).length;

    return {
      avgStanding,
      weightedSubjectCount: weightedSubjects.length,
      subjectCount: subjectRows.length,
      highest: sortedByStanding[0],
      lowest: sortedByStanding[sortedByStanding.length - 1],
      totalOutputs,
      totalWeightedOutputs,
      usesWeights: weightedSubjects.length > 0,
    };
  }, [subjectRows, scores]);

  const categoryRows = useMemo<CategoryRow[]>(() => {
    if (!activeSubjectRow) return [];
    const map = new Map<string, ScoreEntry[]>();
    for (const entry of activeSubjectRow.entries) {
      const cat = entry.category?.trim() || 'Uncategorized';
      const existing = map.get(cat);
      if (existing) {
        existing.push(entry);
      } else {
        map.set(cat, [entry]);
      }
    }

    return Array.from(map.entries())
      .map(([category, entries]) => ({
        category,
        count: entries.length,
        averageAccuracy: round1(
          entries.reduce((sum, item) => sum + item.percentage, 0) / entries.length
        ),
        weighted: computeWeightedGrade(entries),
      }))
      .sort((a, b) => b.weighted.totalWeight - a.weighted.totalWeight || a.category.localeCompare(b.category));
  }, [activeSubjectRow]);

  return (
    <section
      id="computed-grade-section"
      className="space-y-5 pb-8 border-b border-[var(--border)]"
    >
      {/* Header + Subject selector */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div>
          <h2 className="text-base font-semibold text-[var(--text)]">
            Computed grade
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Estimated standing from your logged outputs before official grades are released.
          </p>
        </div>

        {subjectRows.length > 0 && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {activeSubjectRow && (
              <button
                type="button"
                onClick={() => setSelectedSubject('all')}
                className="text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap py-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All subjects</span>
              </button>
            )}
            <select
              value={activeSubjectRow ? activeSubjectRow.subject : 'all'}
              onChange={(e) => setSelectedSubject(e.target.value)}
              aria-label="Select subject for computed grade"
              className="flex-1 sm:flex-none text-xs bg-[var(--surface)] border border-[var(--border)] rounded-md px-2.5 py-2 sm:py-1.5 text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer sm:min-w-[170px]"
            >
              <option value="all">All subjects ({subjectRows.length})</option>
              {subjectRows.map((row) => (
                <option key={row.subject} value={row.subject}>
                  {row.subject} ({row.standing}%)
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Empty state */}
      {subjectRows.length === 0 || !overallSummary ? (
        <div className="py-10 text-center text-xs text-[var(--muted)] space-y-3">
          <div>
            <p className="font-medium text-sm text-[var(--text)] mb-1">
              No grade estimate yet
            </p>
            <p>
              Log your outputs with optional grade weights on the Scores page to see your standing ahead of time.
            </p>
          </div>
          {onOpenScores && (
            <button
              type="button"
              onClick={onOpenScores}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-md transition-colors cursor-pointer"
            >
              <span>Log outputs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : activeSubjectRow ? (
        /* Single-subject detailed grade estimate */
        <div className="space-y-5">
          {/* 4-column hairline stat strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--border)] rounded-md bg-[var(--surface)] overflow-hidden">
            <div className="p-3.5 sm:p-4 border-b border-r sm:border-b-0 border-[var(--border)]">
              <p className="text-[11px] text-[var(--muted)]">
                {activeSubjectRow.isWeighted ? 'Current standing' : 'Average accuracy'}
              </p>
              <p
                className="font-mono text-2xl font-semibold tabular-nums mt-1"
                style={{ color: gradeColor(activeSubjectRow.standing) }}
              >
                {activeSubjectRow.standing}%
              </p>
              <p className="text-[11px] text-[var(--muted)] mt-0.5">
                {activeSubjectRow.isWeighted
                  ? gradeLabel(activeSubjectRow.standing)
                  : 'Unweighted estimate'}
              </p>
            </div>

            <div className="p-3.5 sm:p-4 border-b sm:border-b-0 sm:border-r border-[var(--border)]">
              <p className="text-[11px] text-[var(--muted)]">Earned so far</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[var(--text)] mt-1">
                {activeSubjectRow.isWeighted ? `${activeSubjectRow.weighted.earnedPoints}%` : '—'}
              </p>
              <p className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                {activeSubjectRow.isWeighted
                  ? `of ${activeSubjectRow.weighted.totalWeight}% logged`
                  : 'No weights added yet'}
              </p>
            </div>

            <div className="p-3.5 sm:p-4 border-r border-[var(--border)]">
              <p className="text-[11px] text-[var(--muted)]">Remaining weight</p>
              <p
                className="font-mono text-2xl font-semibold tabular-nums mt-1"
                style={{
                  color: activeSubjectRow.overWeight ? 'var(--warning)' : 'var(--text)',
                }}
              >
                {activeSubjectRow.isWeighted
                  ? activeSubjectRow.overWeight
                    ? `+${round1(activeSubjectRow.weighted.totalWeight - 100)}%`
                    : `${activeSubjectRow.remainingWeight}%`
                  : '—'}
              </p>
              <p className="text-[11px] text-[var(--muted)] mt-0.5">
                {activeSubjectRow.isWeighted
                  ? activeSubjectRow.overWeight
                    ? 'Weights exceed 100%'
                    : activeSubjectRow.remainingWeight === 0
                      ? 'Full 100% logged'
                      : 'Still to be graded'
                  : 'Add Grade % in Scores'}
              </p>
            </div>

            <div className="p-3.5 sm:p-4">
              <p className="text-[11px] text-[var(--muted)]">Best possible</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[var(--text)] mt-1">
                {activeSubjectRow.bestCase !== null ? `${activeSubjectRow.bestCase}%` : '—'}
              </p>
              <p className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                {activeSubjectRow.bestCase !== null
                  ? activeSubjectRow.remainingWeight === 0
                    ? 'Final computed grade'
                    : 'If remaining scores 100%'
                  : `${activeSubjectRow.entries.length} ${
                      activeSubjectRow.entries.length === 1 ? 'output' : 'outputs'
                    } logged`}
              </p>
            </div>
          </div>

          {/* Progress toward 100% weight */}
          {activeSubjectRow.isWeighted && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[var(--muted)] tabular-nums">
                <span>Progress toward 100% final grade</span>
                <span className="font-mono">
                  {activeSubjectRow.weighted.earnedPoints}% earned ·{' '}
                  {activeSubjectRow.weighted.totalWeight}% logged
                </span>
              </div>
              <div className="relative h-2 w-full rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
                {/* Logged weight track */}
                <div
                  className="absolute inset-y-0 left-0 bg-[var(--border)]/80"
                  style={{
                    width: `${Math.min(100, activeSubjectRow.weighted.totalWeight)}%`,
                  }}
                />
                {/* Earned points fill */}
                <div
                  className="absolute inset-y-0 left-0 transition-all duration-300"
                  style={{
                    width: `${Math.min(100, activeSubjectRow.weighted.earnedPoints)}%`,
                    backgroundColor: gradeColor(activeSubjectRow.standing),
                  }}
                />
              </div>
            </div>
          )}

          {/* Breakdown by category */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[var(--text)]">
              {activeSubjectRow.subject} breakdown by category
            </h3>
            <div className="overflow-x-auto border-t border-b border-[var(--border)]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted)] font-medium">
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2 px-2.5 text-right">Outputs</th>
                    <th className="py-2 px-2.5 text-right">Avg. score</th>
                    <th className="py-2 px-2.5 text-right">Earned / Weight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] tabular-nums">
                  {categoryRows.map((cat) => (
                    <tr key={cat.category}>
                      <td className="py-2.5 pr-3 font-medium text-[var(--text)]">
                        {cat.category}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-[var(--muted)]">
                        {cat.count}
                      </td>
                      <td
                        className="py-2.5 px-2.5 text-right font-mono font-semibold"
                        style={{ color: gradeColor(cat.averageAccuracy) }}
                      >
                        {cat.averageAccuracy}%
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono">
                        {cat.weighted.totalWeight > 0 ? (
                          <span className="text-[var(--text)]">
                            {cat.weighted.earnedPoints}
                            <span className="text-[var(--muted)]">
                              /{cat.weighted.totalWeight}%
                            </span>
                          </span>
                        ) : (
                          <span className="text-[var(--muted)]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* All-subjects overview */
        <div className="space-y-5">
          {/* Summary strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--border)] rounded-md bg-[var(--surface)] overflow-hidden">
            <div className="p-3.5 sm:p-4 border-b border-r sm:border-b-0 border-[var(--border)]">
              <p className="text-[11px] text-[var(--muted)]">Overall standing</p>
              <p
                className="font-mono text-2xl font-semibold tabular-nums mt-1"
                style={{ color: gradeColor(overallSummary.avgStanding) }}
              >
                {overallSummary.avgStanding}%
              </p>
              <p className="text-[11px] text-[var(--muted)] mt-0.5">
                {overallSummary.usesWeights
                  ? `Avg. of ${overallSummary.weightedSubjectCount} weighted ${
                      overallSummary.weightedSubjectCount === 1 ? 'subject' : 'subjects'
                    }`
                  : 'Unweighted average'}
              </p>
            </div>

            <div className="p-3.5 sm:p-4 border-b sm:border-b-0 sm:border-r border-[var(--border)]">
              <p className="text-[11px] text-[var(--muted)]">Weighted outputs</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[var(--text)] mt-1">
                {overallSummary.totalWeightedOutputs}
                <span className="text-sm font-normal text-[var(--muted)]">
                  /{overallSummary.totalOutputs}
                </span>
              </p>
              <p className="text-[11px] text-[var(--muted)] mt-0.5">
                {overallSummary.weightedSubjectCount} of {overallSummary.subjectCount}{' '}
                subjects weighted
              </p>
            </div>

            <div className="p-3.5 sm:p-4 border-r border-[var(--border)]">
              <p className="text-[11px] text-[var(--muted)]">Highest subject</p>
              <p
                className="font-mono text-2xl font-semibold tabular-nums mt-1"
                style={{ color: gradeColor(overallSummary.highest.standing) }}
              >
                {overallSummary.highest.standing}%
              </p>
              <p className="text-[11px] text-[var(--muted)] mt-0.5 truncate">
                {overallSummary.highest.subject}
              </p>
            </div>

            <div className="p-3.5 sm:p-4">
              <p className="text-[11px] text-[var(--muted)]">Lowest subject</p>
              <p
                className="font-mono text-2xl font-semibold tabular-nums mt-1"
                style={{ color: gradeColor(overallSummary.lowest.standing) }}
              >
                {overallSummary.lowest.standing}%
              </p>
              <p className="text-[11px] text-[var(--muted)] mt-0.5 truncate">
                {overallSummary.lowest.subject}
              </p>
            </div>
          </div>

          {/* Mobile Stacked List (< md) */}
          <div className="md:hidden border-t border-b border-[var(--border)] divide-y divide-[var(--border)]">
            {subjectRows.map((row) => (
              <button
                key={row.subject}
                type="button"
                onClick={() => setSelectedSubject(row.subject)}
                className="w-full text-left py-3.5 space-y-2 cursor-pointer"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text)] truncate">
                      {row.subject}
                    </p>
                    <p className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                      {row.entries.length}{' '}
                      {row.entries.length === 1 ? 'output' : 'outputs'}
                      {row.isWeighted
                        ? ` · ${row.weighted.earnedPoints}/${row.weighted.totalWeight}% logged`
                        : ' · Unweighted'}
                    </p>
                  </div>
                  <span
                    className="font-mono text-base font-semibold tabular-nums shrink-0"
                    style={{ color: gradeColor(row.standing) }}
                  >
                    {row.standing}%
                  </span>
                </div>

                {row.isWeighted && (
                  <div className="relative h-1.5 w-full rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-[var(--border)]/80"
                      style={{ width: `${Math.min(100, row.weighted.totalWeight)}%` }}
                    />
                    <div
                      className="absolute inset-y-0 left-0"
                      style={{
                        width: `${Math.min(100, row.weighted.earnedPoints)}%`,
                        backgroundColor: gradeColor(row.standing),
                      }}
                    />
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-[var(--muted)] tabular-nums">
                  <span>
                    {row.overWeight
                      ? 'Weights exceed 100%'
                      : row.bestCase !== null
                        ? `Best possible: ${row.bestCase}% (${row.remainingWeight}% left)`
                        : 'Add Grade % on Scores for weighted estimate'}
                  </span>
                  <span className="text-[var(--primary)] font-medium shrink-0 ml-2">
                    Details →
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Desktop & Tablet Table (md+) */}
          <div className="hidden md:block overflow-x-auto border-t border-b border-[var(--border)]">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs font-medium text-[var(--muted)]">
                  <th className="py-2.5 pr-3">Subject</th>
                  <th className="py-2.5 px-2.5 text-right">Outputs</th>
                  <th className="py-2.5 px-2.5 text-right">Earned / Weight</th>
                  <th className="py-2.5 px-2.5 text-right">Remaining</th>
                  <th className="py-2.5 px-2.5 text-right">Best possible</th>
                  <th className="py-2.5 pl-2.5 text-right">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] tabular-nums">
                {subjectRows.map((row) => (
                  <tr
                    key={row.subject}
                    onClick={() => setSelectedSubject(row.subject)}
                    className="group hover:bg-[var(--surface-subtle)]/60 transition-colors cursor-pointer"
                  >
                    <td className="py-3 pr-3 min-w-[160px]">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[var(--text)] group-hover:text-[var(--primary)] transition-colors">
                          {row.subject}
                        </span>
                        {!row.isWeighted && (
                          <span className="text-[11px] text-[var(--muted)]">
                            (Unweighted)
                          </span>
                        )}
                      </div>
                      {row.isWeighted && (
                        <div className="relative h-1.5 w-36 mt-1.5 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
                          <div
                            className="absolute inset-y-0 left-0 bg-[var(--border)]/80"
                            style={{ width: `${Math.min(100, row.weighted.totalWeight)}%` }}
                          />
                          <div
                            className="absolute inset-y-0 left-0"
                            style={{
                              width: `${Math.min(100, row.weighted.earnedPoints)}%`,
                              backgroundColor: gradeColor(row.standing),
                            }}
                          />
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-2.5 text-right font-mono text-xs text-[var(--muted)]">
                      {row.entries.length}
                    </td>
                    <td className="py-3 px-2.5 text-right font-mono text-xs whitespace-nowrap">
                      {row.isWeighted ? (
                        <span className="text-[var(--text)]">
                          {row.weighted.earnedPoints}
                          <span className="text-[var(--muted)]">
                            /{row.weighted.totalWeight}%
                          </span>
                        </span>
                      ) : (
                        <span className="text-[var(--muted)]">—</span>
                      )}
                    </td>
                    <td className="py-3 px-2.5 text-right font-mono text-xs whitespace-nowrap">
                      {row.isWeighted ? (
                        <span
                          style={{
                            color: row.overWeight ? 'var(--warning)' : 'var(--muted)',
                          }}
                        >
                          {row.overWeight
                            ? `+${round1(row.weighted.totalWeight - 100)}% over`
                            : `${row.remainingWeight}%`}
                        </span>
                      ) : (
                        <span className="text-[var(--muted)]">—</span>
                      )}
                    </td>
                    <td className="py-3 px-2.5 text-right font-mono text-xs text-[var(--muted)] whitespace-nowrap">
                      {row.bestCase !== null ? `${row.bestCase}%` : '—'}
                    </td>
                    <td
                      className="py-3 pl-2.5 text-right font-mono text-sm font-semibold whitespace-nowrap"
                      style={{ color: gradeColor(row.standing) }}
                    >
                      {row.standing}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-[var(--muted)]">
            Standing reflects your weighted score across logged outputs so far. Earned shows points already secured toward 100%. Select any subject for a category breakdown.
          </p>
        </div>
      )}
    </section>
  );
};
