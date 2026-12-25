import type {
  ScoreEntry,
  AnalysisResult,
  TopicHistory,
  SubjectSummary,
  WeightedGradeSummary,
} from './types.ts';

export function computeWeightedGrade(
  entries: ScoreEntry[]
): WeightedGradeSummary {
  const weighted = entries.filter(
    (item) =>
      typeof item.weightPercent === 'number' &&
      Number.isFinite(item.weightPercent) &&
      item.weightPercent > 0
  );

  if (weighted.length === 0) {
    return {
      weightedCount: 0,
      totalWeight: 0,
      earnedPoints: 0,
      projectedGrade: null,
    };
  }

  const totalWeight = weighted.reduce(
    (sum, item) => sum + (item.weightPercent || 0),
    0
  );
  const earnedPoints = weighted.reduce((sum, item) => {
    const ratio = item.total > 0 ? item.score / item.total : item.percentage / 100;
    return sum + ratio * (item.weightPercent || 0);
  }, 0);

  const round1 = (n: number) => Math.round(n * 10) / 10;

  return {
    weightedCount: weighted.length,
    totalWeight: round1(totalWeight),
    earnedPoints: round1(earnedPoints),
    projectedGrade: totalWeight > 0 ? round1((earnedPoints / totalWeight) * 100) : null,
  };
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  if (safe < 60) return `${safe} min`;
  const hrs = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem === 0 ? `${hrs} hr` : `${hrs} hr ${rem} min`;
}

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
      'Review core concepts, walk through worked examples, and complete a short untimed practice set before retrying.';
  } else if (percentage < 80) {
    status = 'Making Progress';
    priority = 'Medium';
    activity =
      'Revisit the mistakes from your latest output and practice 5–8 targeted questions on the same sub-skill.';
  } else {
    status = 'Good Progress';
    priority = 'Maintenance';
    activity =
      'Try harder mixed questions and schedule a brief spaced review to keep your recall sharp.';
  }

  return {
    percentage,
    status,
    priority,
    activity,
  };
}

function computeTimeStats(attempts: ScoreEntry[]) {
  const timed = attempts.filter(
    (item) => typeof item.durationMinutes === 'number' && item.durationMinutes > 0
  );
  const totalMinutes = timed.reduce(
    (sum, item) => sum + (item.durationMinutes || 0),
    0
  );
  const avgMinutes =
    timed.length > 0 ? Math.round(totalMinutes / timed.length) : null;

  let timeDelta: number | null = null;
  let timeTrend: TopicHistory['timeTrend'] = null;
  let firstTime: number | null = null;
  let lastTime: number | null = null;

  if (timed.length >= 2) {
    const windowSize = timed.length >= 3 ? 3 : timed.length;
    const recent = timed.slice(-windowSize);
    firstTime = recent[0].durationMinutes || 0;
    lastTime = recent[recent.length - 1].durationMinutes || 0;
    timeDelta = Math.round(lastTime - firstTime);

    if (timeDelta >= 3) {
      timeTrend = 'Increased';
    } else if (timeDelta <= -3) {
      timeTrend = 'Decreased';
    } else {
      timeTrend = 'Steady';
    }
  }

  return { totalMinutes, avgMinutes, timeDelta, timeTrend, firstTime, lastTime };
}

function buildExplanation(params: {
  subject: string;
  topic: string;
  average: number;
  latest: number;
  attemptCount: number;
  accuracyDelta: number | null;
  windowCount: number;
  trend: TopicHistory['trend'];
  avgMinutes: number | null;
  timeDelta: number | null;
  timeTrend: TopicHistory['timeTrend'];
  firstTime: number | null;
  lastTime: number | null;
}): string {
  const {
    topic,
    average,
    latest,
    attemptCount,
    accuracyDelta,
    windowCount,
    avgMinutes,
    timeDelta,
    timeTrend,
    firstTime,
    lastTime,
  } = params;

  const timeNote =
    timeTrend === 'Increased' && firstTime !== null && lastTime !== null
      ? `, and your time per session increased from ${firstTime} min to ${lastTime} min`
      : timeTrend === 'Decreased' && firstTime !== null && lastTime !== null
        ? `, while your time per session dropped from ${firstTime} min to ${lastTime} min`
        : avgMinutes !== null
          ? ` (avg ${avgMinutes} min per session)`
          : '';

  if (attemptCount === 1) {
    if (latest < 60) {
      return `Focus on ${topic}: your first logged attempt scored ${latest}%${timeNote}, which is below the 60% review threshold.`;
    }
    if (latest < 80) {
      return `Build momentum on ${topic}: your baseline attempt scored ${latest}%${timeNote}. One more focused session can push you past 80%.`;
    }
    return `Strong start on ${topic}: your first attempt scored ${latest}%${timeNote}. Schedule a quick review later this week to lock it in.`;
  }

  const windowPhrase =
    windowCount >= 3
      ? `over your last ${windowCount} attempts`
      : `across your last 2 attempts`;

  if (accuracyDelta !== null && accuracyDelta <= -10) {
    return `Focus on ${topic}: your accuracy dropped by ${Math.abs(accuracyDelta)}% ${windowPhrase} (latest ${latest}%, avg ${average}%)${timeNote}.`;
  }

  if (accuracyDelta !== null && accuracyDelta < 0) {
    return `Keep an eye on ${topic}: your accuracy dipped by ${Math.abs(accuracyDelta)}% ${windowPhrase} (latest ${latest}%, avg ${average}%)${timeNote}.`;
  }

  if (accuracyDelta !== null && accuracyDelta >= 10) {
    return `Great progress on ${topic}: your accuracy jumped by ${accuracyDelta}% ${windowPhrase} (latest ${latest}%, avg ${average}%)${timeNote}.`;
  }

  if (accuracyDelta !== null && accuracyDelta > 0) {
    return `Steady improvement in ${topic}: your accuracy rose by ${accuracyDelta}% ${windowPhrase} (latest ${latest}%, avg ${average}%)${timeNote}.`;
  }

  if (timeDelta !== null && timeDelta >= 5 && latest < 80) {
    return `Revisit ${topic}: accuracy held flat at ${latest}% ${windowPhrase}, but each session took ${timeDelta} min longer—try breaking the topic into smaller sub-skills.`;
  }

  if (latest < 60) {
    return `Prioritize ${topic}: accuracy remained around ${average}% ${windowPhrase}${timeNote}, still below the 60% review mark.`;
  }

  if (latest < 80) {
    return `Practice ${topic} again: scores stayed steady around ${average}% ${windowPhrase}${timeNote}. Target missed problem types to clear 80%.`;
  }

  return `Well maintained in ${topic}: scores stayed strong around ${average}% ${windowPhrase}${timeNote}.`;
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

    const windowCount = attempts.length >= 3 ? 3 : attempts.length;
    const recentWindow = attempts.slice(-windowCount);

    let trend: TopicHistory['trend'] = 'First attempt';
    let accuracyDelta: number | null = null;

    if (attempts.length >= 2) {
      accuracyDelta =
        recentWindow[recentWindow.length - 1].percentage -
        recentWindow[0].percentage;

      if (accuracyDelta > 0) {
        trend = 'Improving';
      } else if (accuracyDelta < 0) {
        trend = 'Declining';
      } else {
        trend = 'Steady';
      }
    }

    const { totalMinutes, avgMinutes, timeDelta, timeTrend, firstTime, lastTime } =
      computeTimeStats(attempts);

    const singleResult = analyzeScore(latest.score, latest.total);

    // Upgrade priority if accuracy dropped sharply over recent attempts even if score is borderline
    let priority: TopicHistory['priority'] = singleResult.priority;
    if (accuracyDelta !== null && accuracyDelta <= -15 && latest.percentage < 80) {
      priority = 'High';
    }

    const explanation = buildExplanation({
      subject: group.subject,
      topic: group.topic,
      average,
      latest: latest.percentage,
      attemptCount: attempts.length,
      accuracyDelta,
      windowCount,
      trend,
      avgMinutes,
      timeDelta,
      timeTrend,
      firstTime,
      lastTime,
    });

    return {
      subject: group.subject,
      topic: group.topic,
      average,
      latest: latest.percentage,
      trend,
      attemptCount: attempts.length,
      avgMinutes,
      totalMinutes,
      accuracyDelta,
      timeDelta,
      timeTrend,
      explanation,
      attempts,
      ...singleResult,
      priority,
    };
  });
}

export function analyzeBySubject(scores: ScoreEntry[]): SubjectSummary[] {
  const groups: Record<
    string,
    { subject: string; attempts: ScoreEntry[]; topics: Set<string> }
  > = {};

  for (const entry of scores) {
    const key = entry.subject.trim().toLowerCase();
    if (!groups[key]) {
      groups[key] = {
        subject: entry.subject.trim(),
        attempts: [],
        topics: new Set(),
      };
    }
    groups[key].attempts.push(entry);
    groups[key].topics.add(entry.topic.trim().toLowerCase());
  }

  return Object.values(groups)
    .map((group) => {
      const sorted = [...group.attempts].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      const averageAccuracy = Math.round(
        sorted.reduce((sum, item) => sum + item.percentage, 0) / sorted.length
      );
      const latestAccuracy = sorted[sorted.length - 1].percentage;

      const timed = sorted.filter(
        (item) => typeof item.durationMinutes === 'number' && item.durationMinutes > 0
      );
      const totalMinutes = timed.reduce(
        (sum, item) => sum + (item.durationMinutes || 0),
        0
      );
      const avgMinutes =
        timed.length > 0 ? Math.round(totalMinutes / timed.length) : null;

      let trend: SubjectSummary['trend'] = 'First attempt';
      if (sorted.length >= 2) {
        const delta =
          sorted[sorted.length - 1].percentage - sorted[0].percentage;
        trend = delta > 0 ? 'Improving' : delta < 0 ? 'Declining' : 'Steady';
      }

      return {
        subject: group.subject,
        averageAccuracy,
        latestAccuracy,
        totalMinutes,
        avgMinutes,
        attemptCount: sorted.length,
        topicCount: group.topics.size,
        trend,
      };
    })
    .sort((a, b) => a.averageAccuracy - b.averageAccuracy);
}
