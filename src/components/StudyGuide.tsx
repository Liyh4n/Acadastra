import React, { useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarPlus,
  Check,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { GEMINI_APP_URL, TopicHistory } from '../types.ts';

interface StudyGuideProps {
  history: TopicHistory[];
  educationLevel?: string;
  onScheduleTopic?: (
    subject: string,
    topic: string,
    priority: TopicHistory['priority']
  ) => void;
}

export const StudyGuide: React.FC<StudyGuideProps> = ({
  history,
  educationLevel,
  onScheduleTopic,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [scheduledKey, setScheduledKey] = useState<string | null>(null);

  const priorityOrder: Record<TopicHistory['priority'], number> = {
    High: 0,
    Medium: 1,
    Maintenance: 2,
  };
  const sortedHistory = [...history].sort((a, b) => {
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return a.latest - b.latest;
  });

  const handleCopyPrompt = (item: TopicHistory, key: string) => {
    const timeContext =
      item.avgMinutes !== null ? ` averaging ${item.avgMinutes} min per session` : '';
    const levelSuffix = educationLevel ? ` at a ${educationLevel} level` : '';
    const prompt = `I am studying ${item.subject} — specifically "${item.topic}". My latest practice score is ${item.latest}% (average ${item.average}% across ${item.attemptCount} ${
      item.attemptCount === 1 ? 'attempt' : 'attempts'
    }${timeContext}, trend: ${item.trend}). Please give me a 5-question practice test${levelSuffix} with hints and step-by-step solutions at the end.`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(prompt)
        .then(() => {
          setCopiedKey(key);
          setTimeout(() => setCopiedKey(null), 2200);
        })
        .catch(() => {});
    }
  };

  const handleSchedule = (item: TopicHistory, key: string) => {
    if (!onScheduleTopic) return;
    onScheduleTopic(item.subject, item.topic, item.priority);
    setScheduledKey(key);
    setTimeout(() => setScheduledKey(null), 2200);
  };

  const renderTrend = (
    trend: TopicHistory['trend'],
    accuracyDelta: number | null
  ) => {
    const deltaLabel =
      accuracyDelta !== null && accuracyDelta !== 0
        ? ` (${accuracyDelta > 0 ? '+' : ''}${accuracyDelta}%)`
        : '';

    switch (trend) {
      case 'Improving':
        return (
          <span className="inline-flex items-center gap-0.5 text-[var(--success)]">
            <ArrowUpRight className="w-3.5 h-3.5" />
            Improving{deltaLabel}
          </span>
        );
      case 'Declining':
        return (
          <span className="inline-flex items-center gap-0.5 text-[var(--danger)]">
            <ArrowDownRight className="w-3.5 h-3.5" />
            Declining{deltaLabel}
          </span>
        );
      case 'Steady':
        return (
          <span className="inline-flex items-center gap-0.5 text-[var(--muted)]">
            <ArrowRight className="w-3.5 h-3.5" />
            Steady
          </span>
        );
      default:
        return <span className="text-[var(--muted)]">First attempt</span>;
    }
  };

  return (
    <section id="guide-section" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div>
          <h2 className="text-base font-semibold text-[var(--text)]">
            Do you need a practice test?
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Focus areas based on recent scores and study time.
          </p>
        </div>

        <a
          href={GEMINI_APP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto justify-center px-3.5 py-2.5 sm:py-2 text-xs font-semibold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <span>Open Gemini AI</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-85" />
        </a>
      </div>

      {sortedHistory.length === 0 ? (
        <div className="py-10 text-xs text-[var(--muted)]">
          Log a practice attempt to see which topics need review first.
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border)]">
          {sortedHistory.map((item) => {
            const itemKey = `${item.subject}-${item.topic}`;
            const isCopied = copiedKey === itemKey;
            const isScheduled = scheduledKey === itemKey;
            const priorityColor =
              item.priority === 'High'
                ? 'var(--danger)'
                : item.priority === 'Medium'
                  ? 'var(--warning)'
                  : 'var(--success)';

            return (
              <li key={itemKey} className="py-5 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text)]">
                      {item.subject} — {item.topic}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--muted)] mt-1 tabular-nums">
                      <span className="font-mono font-medium text-[var(--text)]">
                        {item.latest}% latest
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.average}% avg</span>
                      {item.avgMinutes !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.avgMinutes} min avg</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      {renderTrend(item.trend, item.accuracyDelta)}
                      <span aria-hidden="true">·</span>
                      <span style={{ color: priorityColor }} className="font-medium">
                        {item.priority}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs shrink-0">
                    {onScheduleTopic && (
                      <button
                        type="button"
                        onClick={() => handleSchedule(item, itemKey)}
                        className="py-1 font-medium text-[var(--text)] hover:text-[var(--primary)] transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        {isScheduled ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                            <span className="text-[var(--success)]">Added</span>
                          </>
                        ) : (
                          <>
                            <CalendarPlus className="w-3.5 h-3.5" />
                            <span>Add to planner</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(item, itemKey)}
                      className="py-1 font-medium text-[var(--text)] hover:text-[var(--primary)] transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                          <span className="text-[var(--success)]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy prompt</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[var(--text)] leading-relaxed max-w-3xl">
                  {item.explanation}
                </p>
                <p className="text-xs text-[var(--muted)] leading-relaxed max-w-3xl">
                  Next step: {item.activity}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
