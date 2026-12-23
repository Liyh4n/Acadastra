import type { ScoreEntry, AnalysisResult, TopicHistory } from './types.ts';

export function analyzeScore(score: number, total: number): AnalysisResult {
  if (
    typeof score !== 'number' ||
    typeof total !== 'number' ||
    !Number.isFinite(score) ||
    !Number.isFinite(total) ||
    total <= 0 ||
    score < 0 ||
    score > total
  ) {
    throw new Error('Please enter a valid score and total.');
  }

  const percentage = Math.round((score / total) * 100);

  let status: AnalysisResult['status'];
  let priority: AnalysisResult['priority'];
  let activity: string;

  if (percentage < 60) {
    status = 'Needs Review';
    priority = 'High';
    activity =
      'Review your lesson, study worked examples, and answer five guided practice questions.';
  } else if (percentage < 80) {
    status = 'Making Progress';
    priority = 'Medium';
    activity =
      'Practice similar questions and review the mistakes from your last attempt.';
  } else {
    status = 'Good Progress';
    priority = 'Maintenance';
    activity =
      'Try challenging questions and schedule a short review to maintain your progress.';
  }

  return {
    percentage,
    status,
    priority,
    activity,
  };
}

export function analyzeHistory(scores: ScoreEntry[]): TopicHistory[] {
  const groups: Record<
    string,
    {
      subject: string;
      topic: string;
      attempts: ScoreEntry[];
    }
  > = {};

  for (const entry of scores) {
    const key =
      entry.subject.trim().toLowerCase() +
      '|' +
      entry.topic.trim().toLowerCase();

    if (!groups[key]) {
      groups[key] = {
        subject: entry.subject.trim(),
        topic: entry.topic.trim(),
        attempts: [],
      };
    }

    groups[key].attempts.push(entry);
  }

  return Object.values(groups).map((group) => {
    const attempts = [...group.attempts].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const latest = attempts[attempts.length - 1];

    const average = Math.round(
      attempts.reduce((sum, item) => sum + item.percentage, 0) / attempts.length
    );

    let trend: TopicHistory['trend'] = 'First attempt';

    if (attempts.length >= 2) {
      const previous = attempts[attempts.length - 2];

      if (latest.percentage > previous.percentage) {
        trend = 'Improving';
      } else if (latest.percentage < previous.percentage) {
        trend = 'Declining';
      } else {
        trend = 'Steady';
      }
    }

    const singleResult = analyzeScore(latest.score, latest.total);

    return {
      subject: group.subject,
      topic: group.topic,
      average,
      latest: latest.percentage,
      trend,
      attemptCount: attempts.length,
      attempts,
      ...singleResult,
    };
  });
}
