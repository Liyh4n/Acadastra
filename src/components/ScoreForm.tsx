import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { OUTPUT_CATEGORIES } from '../types.ts';

interface ScoreFormProps {
  onScoreSubmitted: (payload: {
    subject: string;
    topic: string;
    category?: string;
    score: number;
    total: number;
    weightPercent?: number;
    durationMinutes: number;
    date: string;
  }) => Promise<{ percentage: number; status: string }>;
  onSeedDemo: () => Promise<void>;
  onClearAll: () => Promise<void>;
  prefill?: { subject: string; durationMinutes: number; key: number } | null;
}

function getTodayDateInput(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(d.getDate()).padStart(2, '0')}`;
}

export const ScoreForm: React.FC<ScoreFormProps> = ({
  onScoreSubmitted,
  onSeedDemo,
  onClearAll,
  prefill,
}) => {
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState<string>('Quiz');
  const [score, setScore] = useState('');
  const [total, setTotal] = useState('');
  const [weightPercent, setWeightPercent] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('20');
  const [attemptDate, setAttemptDate] = useState(getTodayDateInput);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.subject) setSubject(prefill.subject);
    setDurationMinutes(String(prefill.durationMinutes));
    setAttemptDate(getTodayDateInput());
    setMessage({
      text: `Loaded ${prefill.durationMinutes} min from your timer. Enter your score to save.`,
      isError: false,
    });
  }, [prefill]);

  const numScorePreview = parseFloat(score);
  const numTotalPreview = parseFloat(total);
  const numWeightPreview = parseFloat(weightPercent);
  const livePercent =
    !isNaN(numScorePreview) &&
    !isNaN(numTotalPreview) &&
    numTotalPreview > 0 &&
    numScorePreview >= 0 &&
    numScorePreview <= numTotalPreview
      ? Math.round((numScorePreview / numTotalPreview) * 100)
      : null;

  const liveContribution =
    livePercent !== null &&
    !isNaN(numWeightPreview) &&
    numWeightPreview > 0 &&
    numWeightPreview <= 100
      ? Math.round(((numScorePreview / numTotalPreview) * numWeightPreview) * 10) / 10
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !topic.trim()) {
      setMessage({ text: 'Enter both subject and topic.', isError: true });
      return;
    }

    const numScore = parseFloat(score);
    const numTotal = parseFloat(total);
    const numMinutes = parseFloat(durationMinutes);
    const hasWeight = weightPercent.trim() !== '';
    const numWeight = hasWeight ? parseFloat(weightPercent) : undefined;

    if (isNaN(numScore) || isNaN(numTotal)) {
      setMessage({
        text: 'Enter valid numbers for score and total points.',
        isError: true,
      });
      return;
    }

    if (numScore < 0 || numScore > numTotal || numTotal <= 0) {
      setMessage({
        text: 'Score must be between 0 and total, and total must be above 0.',
        isError: true,
      });
      return;
    }

    if (
      numWeight !== undefined &&
      (isNaN(numWeight) || numWeight < 0 || numWeight > 100)
    ) {
      setMessage({
        text: 'Grade percentage must be between 0 and 100.',
        isError: true,
      });
      return;
    }

    if (isNaN(numMinutes) || numMinutes <= 0 || numMinutes > 600) {
      setMessage({
        text: 'Enter a study time between 1 and 600 minutes.',
        isError: true,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const isoDate = attemptDate
        ? new Date(`${attemptDate}T12:00:00`).toISOString()
        : new Date().toISOString();

      const validWeight =
        numWeight !== undefined && numWeight > 0
          ? Math.round(numWeight * 10) / 10
          : undefined;

      const res = await onScoreSubmitted({
        subject: subject.trim(),
        topic: topic.trim(),
        category: category || undefined,
        score: Math.round(numScore),
        total: Math.round(numTotal),
        weightPercent: validWeight,
        durationMinutes: Math.round(numMinutes),
        date: isoDate,
      });

      const earnedText = validWeight
        ? ` · +${Math.round(((numScore / numTotal) * validWeight) * 10) / 10}% of grade`
        : '';

      setMessage({
        text: `Saved ${res.percentage}%${earnedText} · ${res.status}.`,
        isError: false,
      });
      setScore('');
    } catch (err: any) {
      setMessage({
        text: err.message || 'Could not save output.',
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="score-form-section" className="space-y-4">
      <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-[var(--border)]">
        <h2 className="text-sm font-semibold text-[var(--text)]">
          Log output
        </h2>
        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={onSeedDemo}
            className="font-medium text-[var(--primary)] hover:underline cursor-pointer whitespace-nowrap"
          >
            Load sample
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="font-medium text-[var(--muted)] hover:text-[var(--danger)] transition-colors cursor-pointer whitespace-nowrap"
          >
            Clear
          </button>
        </div>
      </div>

      <form
        id="scoreForm"
        onSubmit={handleSubmit}
        className="grid grid-cols-12 gap-3"
      >
        {/* Subject & Topic */}
        <div className="col-span-6 sm:col-span-4 lg:col-span-12">
          <label
            htmlFor="subject"
            className="block text-xs font-medium text-[var(--muted)] mb-1"
          >
            Subject
          </label>
          <input
            id="subject"
            type="text"
            required
            placeholder="Calculus"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] placeholder-[var(--muted)]/60 focus:outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="col-span-6 sm:col-span-4 lg:col-span-12">
          <label
            htmlFor="topic"
            className="block text-xs font-medium text-[var(--muted)] mb-1"
          >
            Output title / topic
          </label>
          <input
            id="topic"
            type="text"
            required
            placeholder="Midterm Quiz — Derivatives"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full px-3 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] placeholder-[var(--muted)]/60 focus:outline-none focus:border-[var(--primary)]"
          />
        </div>

        {/* Category */}
        <div className="col-span-6 sm:col-span-4 lg:col-span-6 order-5 sm:order-none lg:order-5">
          <label
            htmlFor="output-category"
            className="block text-xs font-medium text-[var(--muted)] mb-1"
          >
            Category
          </label>
          <select
            id="output-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-2.5 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
          >
            {OUTPUT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div className="col-span-6 sm:col-span-4 lg:col-span-6 order-6 sm:order-none lg:order-6">
          <label
            htmlFor="attempt-date"
            className="block text-xs font-medium text-[var(--muted)] mb-1"
          >
            Date
          </label>
          <input
            id="attempt-date"
            type="date"
            required
            value={attemptDate}
            onChange={(e) => setAttemptDate(e.target.value)}
            className="w-full px-3 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
          />
        </div>

        {/* Score / Out of / Grade % / Minutes */}
        <div className="col-span-6 sm:col-span-2 lg:col-span-6 order-1 sm:order-none lg:order-1">
          <label
            htmlFor="score"
            className="block text-xs font-medium text-[var(--muted)] mb-1"
          >
            Score
          </label>
          <input
            id="score"
            type="number"
            inputMode="numeric"
            step="1"
            min="0"
            required
            placeholder="16"
            value={score}
            onChange={(e) => setScore(e.target.value)}
            className="w-full px-2.5 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] placeholder-[var(--muted)]/60 tabular-nums focus:outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="col-span-6 sm:col-span-2 lg:col-span-6 order-2 sm:order-none lg:order-2">
          <label
            htmlFor="total"
            className="block text-xs font-medium text-[var(--muted)] mb-1"
          >
            Out of
          </label>
          <input
            id="total"
            type="number"
            inputMode="numeric"
            step="1"
            min="1"
            required
            placeholder="20"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            className="w-full px-2.5 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] placeholder-[var(--muted)]/60 tabular-nums focus:outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="col-span-6 sm:col-span-2 lg:col-span-6 order-3 sm:order-none lg:order-3">
          <label
            htmlFor="weight-percent"
            className="block text-xs font-medium text-[var(--muted)] mb-1 whitespace-nowrap"
          >
            Grade %
          </label>
          <input
            id="weight-percent"
            type="number"
            inputMode="decimal"
            step="0.5"
            min="0"
            max="100"
            placeholder="20"
            value={weightPercent}
            onChange={(e) => setWeightPercent(e.target.value)}
            className="w-full px-2.5 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] placeholder-[var(--muted)]/60 tabular-nums focus:outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="col-span-6 sm:col-span-2 lg:col-span-6 order-4 sm:order-none lg:order-4">
          <label
            htmlFor="duration-minutes"
            className="block text-xs font-medium text-[var(--muted)] mb-1 whitespace-nowrap"
          >
            Minutes
          </label>
          <input
            id="duration-minutes"
            type="number"
            inputMode="numeric"
            step="1"
            min="1"
            max="600"
            required
            placeholder="20"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
            className="w-full px-2.5 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-md text-sm text-[var(--text)] placeholder-[var(--muted)]/60 tabular-nums focus:outline-none focus:border-[var(--primary)]"
          />
        </div>

        {/* Live accuracy + weighted contribution preview */}
        <div className="col-span-12 sm:col-span-12 lg:col-span-12 order-7 sm:order-none lg:order-7 flex items-center justify-between gap-3">
          <p className="text-xs text-[var(--muted)] tabular-nums">
            {livePercent !== null ? (
              <>
                <strong
                  className="font-mono font-semibold text-sm"
                  style={{
                    color:
                      livePercent >= 80
                        ? 'var(--success)'
                        : livePercent >= 60
                          ? 'var(--primary)'
                          : 'var(--danger)',
                  }}
                >
                  {livePercent}%
                </strong>
                {liveContribution !== null && (
                  <span className="ml-1.5 text-[var(--muted)]">
                    · +{liveContribution}% of grade
                  </span>
                )}
              </>
            ) : (
              <span className="hidden sm:inline">Add Grade % to compute weighted score</span>
            )}
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="hidden sm:inline-flex lg:hidden py-2 px-5 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-semibold rounded-md transition-colors cursor-pointer text-sm disabled:opacity-50 whitespace-nowrap"
          >
            Save output
          </button>
        </div>

        {/* Full-width Save button on phone & desktop left column */}
        <div className="col-span-12 sm:hidden lg:block lg:col-span-12 order-8 pt-0.5">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 lg:py-2 px-4 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-semibold rounded-md transition-colors cursor-pointer text-sm disabled:opacity-50 whitespace-nowrap"
          >
            Save output
          </button>
        </div>
      </form>

      {message && (
        <p
          role="alert"
          className={`text-xs font-medium inline-flex items-start gap-1.5 leading-snug ${
            message.isError ? 'text-[var(--danger)]' : 'text-[var(--success)]'
          }`}
        >
          {message.isError ? (
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          )}
          <span>{message.text}</span>
        </p>
      )}
    </section>
  );
};
