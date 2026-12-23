import React, { useState, useRef } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Sparkles,
  Upload,
} from 'lucide-react';

interface ScoreFormProps {
  educationLevel: string;
  onScoreSubmitted: (payload: {
    subject: string;
    topic: string;
    score: number;
    total: number;
  }) => Promise<{ percentage: number; status: string }>;
  onSeedDemo: () => Promise<void>;
  onClearAll: () => Promise<void>;
  onOpenGeminiModal?: (
    subject?: string,
    topic?: string,
    mode?: 'guide' | 'test'
  ) => void;
}

interface ScanResult {
  subject: string;
  topic: string;
  activityType: string;
  score: number;
  total: number;
  detectedTitle: string;
  missedConcepts: string[];
  feedback: string;
}

export const ScoreForm: React.FC<ScoreFormProps> = ({
  educationLevel,
  onScoreSubmitted,
  onSeedDemo,
  onClearAll,
  onOpenGeminiModal,
}) => {
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [score, setScore] = useState('');
  const [total, setTotal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !topic.trim()) {
      setMessage({
        text: 'Please enter both subject and topic.',
        isError: true,
      });
      return;
    }

    const numScore = parseFloat(score);
    const numTotal = parseFloat(total);

    if (isNaN(numScore) || isNaN(numTotal)) {
      setMessage({
        text: 'Please enter valid numbers for score and total items.',
        isError: true,
      });
      return;
    }

    if (numScore < 0 || numScore > numTotal || numTotal <= 0) {
      setMessage({
        text: 'Score must be between 0 and total items, and total must be greater than 0.',
        isError: true,
      });
      return;
    }

    setIsSubmitting(true);
    setMessage({ text: 'Saving and analyzing your score…', isError: false });

    try {
      const res = await onScoreSubmitted({
        subject: subject.trim(),
        topic: topic.trim(),
        score: Math.round(numScore),
        total: Math.round(numTotal),
      });

      setMessage({
        text: `Score recorded: ${res.percentage}% · Status: ${res.status}.`,
        isError: false,
      });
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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;
      await triggerScan({
        imageBase64: base64Data,
        mimeType: file.type,
        educationLevel,
      });
    };
    reader.readAsDataURL(file);
  };

  const triggerScan = async (bodyPayload: Record<string, any>) => {
    setIsScanning(true);
    setMessage(null);
    setScanResult(null);

    try {
      const res = await fetch('/api/ai/scan-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...bodyPayload, educationLevel }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not analyze the paper image.');

      setScanResult(data as ScanResult);

      setSubject(data.subject);
      setTopic(data.topic);
      setScore(String(data.score));
      setTotal(String(data.total));

      setMessage({
        text: `Scanned ${data.activityType || 'Activity'}: "${data.detectedTitle}". Form filled with ${data.score}/${data.total}.`,
        isError: false,
      });
    } catch (err: any) {
      setMessage({
        text:
          err.message ||
          'Failed to scan activity. Please enter the score manually.',
        isError: true,
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <section
      id="score-form-section"
      className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 transition-colors"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--border)] mb-5 gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text)]">
            Record a Practice Score
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Enter a quiz, worksheet, or lab score manually—or scan a photo of your paper
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs shrink-0">
          <button
            type="button"
            onClick={onSeedDemo}
            className="px-3 py-1.5 font-medium text-[var(--primary)] bg-[var(--primary-light)] hover:opacity-90 border border-[var(--border)] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Load Sample Dataset
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="px-3 py-1.5 font-medium text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--surface-subtle)] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Clear Scores
          </button>
        </div>
      </div>

      {/* Paper Scanner */}
      <div className="mb-6 p-4 bg-[var(--primary-light)] border border-[var(--border)] rounded-xl transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[var(--primary)] text-white flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--text)]">
                Activity &amp; Quiz Paper Scanner
              </h3>
              <p className="text-xs text-[var(--muted)] mt-0.5 leading-relaxed">
                Upload a photo of a graded quiz or worksheet to extract the score and missed concepts for a {educationLevel} level.
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={isScanning}
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-50 whitespace-nowrap"
            >
              {isScanning ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Scanning…</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>Scan Paper</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-[var(--border)] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
          <span className="text-[var(--muted)] font-medium">Try sample scan:</span>
          <button
            type="button"
            disabled={isScanning}
            onClick={() => triggerScan({ sampleType: 'math-quiz' })}
            className="text-[var(--primary)] hover:underline font-medium cursor-pointer"
          >
            Math Quiz (7/10)
          </button>
          <span className="text-[var(--border)]" aria-hidden="true">·</span>
          <button
            type="button"
            disabled={isScanning}
            onClick={() => triggerScan({ sampleType: 'physics-lab' })}
            className="text-[var(--primary)] hover:underline font-medium cursor-pointer"
          >
            Physics Lab (6/10)
          </button>
          <span className="text-[var(--border)]" aria-hidden="true">·</span>
          <button
            type="button"
            disabled={isScanning}
            onClick={() => triggerScan({ sampleType: 'chem-worksheet' })}
            className="text-[var(--primary)] hover:underline font-medium cursor-pointer"
          >
            Chemistry Worksheet (8/10)
          </button>
        </div>

        {scanResult && (
          <div className="mt-4 p-4 bg-[var(--surface)] border border-[var(--border)] rounded-xl space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-[11px] font-medium text-[var(--primary)] mb-0.5">
                  {scanResult.activityType}
                </p>
                <h4 className="text-sm font-semibold text-[var(--text)]">
                  {scanResult.detectedTitle}
                </h4>
              </div>
              <span className="text-xs font-mono font-semibold text-[var(--text)] tabular-nums">
                {scanResult.score} / {scanResult.total} (
                {Math.round((scanResult.score / scanResult.total) * 100)}%)
              </span>
            </div>

            <p className="text-xs text-[var(--muted)] leading-relaxed">
              <strong className="text-[var(--text)]">Feedback:</strong>{' '}
              {scanResult.feedback}
            </p>

            {scanResult.missedConcepts && scanResult.missedConcepts.length > 0 && (
              <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg p-3 text-xs text-amber-900 dark:text-amber-200">
                <p className="font-semibold flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Areas to review</span>
                </p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                  {scanResult.missedConcepts.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {onOpenGeminiModal && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    onOpenGeminiModal(scanResult.subject, scanResult.topic, 'guide')
                  }
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Open AI Study Guide</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick fill presets */}
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <span className="font-medium text-[var(--muted)]">Quick fill:</span>
        <button
          type="button"
          onClick={() => applyPreset('Mathematics', 'Polynomial Equations', 10, 10)}
          className="text-[var(--primary)] hover:underline cursor-pointer"
        >
          Math: Polynomials (10/10)
        </button>
        <span className="text-[var(--border)]" aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => applyPreset('Mathematics', 'Polynomial Equations', 4, 10)}
          className="text-[var(--primary)] hover:underline cursor-pointer"
        >
          Math: Polynomials (4/10)
        </button>
        <span className="text-[var(--border)]" aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => applyPreset('Physics', 'Kinematics', 7, 10)}
          className="text-[var(--primary)] hover:underline cursor-pointer"
        >
          Physics: Kinematics (7/10)
        </button>
        <span className="text-[var(--border)]" aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => applyPreset('Chemistry', 'Organic Reactions', 5, 10)}
          className="text-[var(--primary)] hover:underline cursor-pointer"
        >
          Chemistry: Organic (5/10)
        </button>
      </div>

      <form
        id="scoreForm"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div>
          <label
            htmlFor="subject"
            className="block text-xs font-semibold text-[var(--text)] mb-1.5"
          >
            Subject
          </label>
          <input
            id="subject"
            type="text"
            required
            placeholder="e.g. Math, English, History, Biology"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[var(--background)] border border-[var(--border)] rounded-lg text-sm text-[var(--text)] placeholder-[var(--muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)]"
          />
        </div>

        <div>
          <label
            htmlFor="topic"
            className="block text-xs font-semibold text-[var(--text)] mb-1.5"
          >
            Topic
          </label>
          <input
            id="topic"
            type="text"
            required
            placeholder="e.g. Fractions, Grammar, World War II"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[var(--background)] border border-[var(--border)] rounded-lg text-sm text-[var(--text)] placeholder-[var(--muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)]"
          />
        </div>

        <div>
          <label
            htmlFor="score"
            className="block text-xs font-semibold text-[var(--text)] mb-1.5"
          >
            Points Earned
          </label>
          <input
            id="score"
            type="number"
            step="1"
            min="0"
            required
            placeholder="e.g. 8"
            value={score}
            onChange={(e) => setScore(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[var(--background)] border border-[var(--border)] rounded-lg text-sm text-[var(--text)] placeholder-[var(--muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div>
          <label
            htmlFor="total"
            className="block text-xs font-semibold text-[var(--text)] mb-1.5"
          >
            Total Possible Points
          </label>
          <input
            id="total"
            type="number"
            step="1"
            min="1"
            required
            placeholder="e.g. 10"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[var(--background)] border border-[var(--border)] rounded-lg text-sm text-[var(--text)] placeholder-[var(--muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)] tabular-nums"
          />
        </div>

        <div className="sm:col-span-2 mt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-semibold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {isSubmitting && (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            <span>Save Score to Progress</span>
          </button>
        </div>
      </form>

      {message && (
        <div
          role="alert"
          className={`mt-4 p-3.5 rounded-lg text-xs font-medium flex items-center gap-2 border ${
            message.isError
              ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800/60'
              : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
          }`}
        >
          {message.isError ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}
    </section>
  );
};
