import React, { useState } from 'react';

interface ScoreFormProps {
  onScoreSubmitted: (payload: {
    subject: string;
    topic: string;
    score: number;
    total: number;
  }) => Promise<{ percentage: number; status: string }>;
  onSeedDemo: () => Promise<void>;
  onClearAll: () => Promise<void>;
}

export const ScoreForm: React.FC<ScoreFormProps> = ({
  onScoreSubmitted,
  onSeedDemo,
  onClearAll,
}) => {
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [score, setScore] = useState('');
  const [total, setTotal] = useState('10');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !topic.trim()) {
      setMessage({
        text: 'Please enter both subject and topic.',
        isError: true,
      });
      return;
    }

    const numScore = parseInt(score, 10);
    const numTotal = parseInt(total, 10);

    if (isNaN(numScore) || isNaN(numTotal)) {
      setMessage({
        text: 'Please enter valid numbers for score and total items.',
        isError: true,
      });
      return;
    }

    if (numScore < 0 || numScore > numTotal || numTotal <= 0) {
      setMessage({
        text: 'Score must be between 0 and total items, and total must be > 0.',
        isError: true,
      });
      return;
    }

    setIsSubmitting(true);
    setMessage({ text: 'Analyzing your progress...', isError: false });

    try {
      const res = await onScoreSubmitted({
        subject: subject.trim(),
        topic: topic.trim(),
        score: numScore,
        total: numTotal,
      });

      setMessage({
        text: `Score recorded: ${res.percentage}%. Status: ${res.status}`,
        isError: false,
      });

      // Clear score but retain subject & topic to make logging repeated attempts frictionless
      setScore('');
    } catch (err: any) {
      setMessage({
        text: err.message || 'Failed to submit score.',
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const applyPreset = (
    pSubject: string,
    pTopic: string,
    pScore: number,
    pTotal: number
  ) => {
    setSubject(pSubject);
    setTopic(pTopic);
    setScore(String(pScore));
    setTotal(String(pTotal));
    setMessage(null);
  };

  return (
    <section id="score-form-section" className="bg-white border border-[#e2e7f0] rounded-xl p-6 shadow-xs mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#e2e7f0] mb-5 gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#202b45]">
            Record a Practice Score
          </h2>
          <p className="text-xs text-[#68738a] mt-0.5">
            Log quiz or homework scores to trigger real-time AI performance analysis
          </p>
        </div>

        {/* Quick action controls */}
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={onSeedDemo}
            className="px-3 py-1.5 text-xs font-medium text-[#4169e1] bg-[#edf2ff] hover:bg-[#dbe6ff] rounded-md transition-colors cursor-pointer"
          >
            Load Sample Dataset
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="px-3 py-1.5 text-xs font-medium text-[#68738a] hover:text-[#dc2626] hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
          >
            Clear Scores
          </button>
        </div>
      </div>

      {/* Preset suggestions */}
      <div className="mb-4">
        <span className="text-xs font-semibold text-[#68738a] mr-2">
          Quick Test Presets:
        </span>
        <div className="inline-flex flex-wrap gap-2 mt-1">
          <button
            type="button"
            onClick={() =>
              applyPreset('Mathematics', 'Polynomial Equations', 10, 10)
            }
            className="text-xs text-[#4169e1] hover:underline cursor-pointer"
          >
            Math: Polynomials (10/10)
          </button>
          <span className="text-xs text-[#e2e7f0]">·</span>
          <button
            type="button"
            onClick={() =>
              applyPreset('Mathematics', 'Polynomial Equations', 4, 10)
            }
            className="text-xs text-[#4169e1] hover:underline cursor-pointer"
          >
            Math: Polynomials (4/10)
          </button>
          <span className="text-xs text-[#e2e7f0]">·</span>
          <button
            type="button"
            onClick={() => applyPreset('Physics', 'Kinematics', 7, 10)}
            className="text-xs text-[#4169e1] hover:underline cursor-pointer"
          >
            Physics: Kinematics (7/10)
          </button>
          <span className="text-xs text-[#e2e7f0]">·</span>
          <button
            type="button"
            onClick={() =>
              applyPreset('Chemistry', 'Organic Reactions', 5, 10)
            }
            className="text-xs text-[#4169e1] hover:underline cursor-pointer"
          >
            Chemistry: Organic (5/10)
          </button>
        </div>
      </div>

      <form id="scoreForm" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="subject"
            className="block text-xs font-bold text-[#202b45] uppercase tracking-wider mb-1.5"
          >
            Subject
          </label>
          <input
            id="subject"
            type="text"
            required
            placeholder="e.g. Mathematics"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-[#e2e7f0] rounded-lg text-sm text-[#202b45] focus:outline-none focus:ring-2 focus:ring-[#4169e1]/20 focus:border-[#4169e1] transition-all"
          />
        </div>

        <div>
          <label
            htmlFor="topic"
            className="block text-xs font-bold text-[#202b45] uppercase tracking-wider mb-1.5"
          >
            Topic
          </label>
          <input
            id="topic"
            type="text"
            required
            placeholder="e.g. Polynomial Equations"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-[#e2e7f0] rounded-lg text-sm text-[#202b45] focus:outline-none focus:ring-2 focus:ring-[#4169e1]/20 focus:border-[#4169e1] transition-all"
          />
        </div>

        <div>
          <label
            htmlFor="score"
            className="block text-xs font-bold text-[#202b45] uppercase tracking-wider mb-1.5"
          >
            Score (Items Correct)
          </label>
          <input
            id="score"
            type="number"
            min="0"
            step="1"
            required
            placeholder="7"
            value={score}
            onChange={(e) => setScore(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-[#e2e7f0] rounded-lg text-sm text-[#202b45] focus:outline-none focus:ring-2 focus:ring-[#4169e1]/20 focus:border-[#4169e1] transition-all tabular-nums"
          />
        </div>

        <div>
          <label
            htmlFor="total"
            className="block text-xs font-bold text-[#202b45] uppercase tracking-wider mb-1.5"
          >
            Total Items
          </label>
          <input
            id="total"
            type="number"
            min="1"
            step="1"
            required
            placeholder="10"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-[#e2e7f0] rounded-lg text-sm text-[#202b45] focus:outline-none focus:ring-2 focus:ring-[#4169e1]/20 focus:border-[#4169e1] transition-all tabular-nums"
          />
        </div>

        <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          {message ? (
            <p
              id="formMessage"
              role="status"
              className={`text-xs font-medium ${
                message.isError ? 'text-[#dc2626]' : 'text-[#16865c]'
              }`}
            >
              {message.text}
            </p>
          ) : (
            <span className="text-xs text-[#68738a]">
              Results immediately update the chart and recommendations
            </span>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 text-sm font-bold text-white bg-[#4169e1] hover:bg-[#3457c5] disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap self-end sm:self-auto shadow-xs"
          >
            {isSubmitting ? 'Analyzing...' : 'Analyze My Progress'}
          </button>
        </div>
      </form>
    </section>
  );
};
