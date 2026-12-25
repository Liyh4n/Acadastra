export const GEMINI_APP_URL = 'https://gemini.google.com/app';

export type WorkspacePage =
  | 'overview'
  | 'planner'
  | 'calendar'
  | 'timer'
  | 'scores'
  | 'insights';

export const EDUCATION_LEVEL_OPTIONS = [
  'Elementary',
  'Junior High School',
  'Senior High School',
  'College / University',
  'Graduate School',
  'Self-study',
] as const;

export const OUTPUT_CATEGORIES = [
  'Quiz',
  'Exam',
  'Performance Task',
  'Homework',
  'Project',
  'Activity / Lab',
  'Recitation',
  'Other',
] as const;

export type OutputCategory = (typeof OUTPUT_CATEGORIES)[number];

export interface ScoreEntry {
  id: string;
  userId?: string;
  subject: string;
  topic: string;
  category?: string;
  score: number;
  total: number;
  percentage: number;
  weightPercent?: number;
  durationMinutes?: number;
  date: string;
}

export interface WeightedGradeSummary {
  weightedCount: number;
  totalWeight: number;
  earnedPoints: number;
  projectedGrade: number | null;
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  estimatedMinutes: number;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
  createdAt: string;
}

export interface StudySession {
  id: string;
  subject: string;
  label: string;
  minutes: number;
  mode: 'focus' | 'stopwatch';
  completedAt: string;
}

export interface AnalysisResult {
  percentage: number;
  status: 'Needs Review' | 'Making Progress' | 'Good Progress';
  priority: 'High' | 'Medium' | 'Maintenance';
  activity: string;
}

export interface TopicHistory extends AnalysisResult {
  subject: string;
  topic: string;
  average: number;
  latest: number;
  trend: 'First attempt' | 'Improving' | 'Declining' | 'Steady';
  attemptCount: number;
  avgMinutes: number | null;
  totalMinutes: number;
  accuracyDelta: number | null;
  timeDelta: number | null;
  timeTrend: 'Increased' | 'Decreased' | 'Steady' | null;
  explanation: string;
  attempts: ScoreEntry[];
}

export interface SubjectSummary {
  subject: string;
  averageAccuracy: number;
  latestAccuracy: number;
  totalMinutes: number;
  avgMinutes: number | null;
  attemptCount: number;
  topicCount: number;
  trend: 'First attempt' | 'Improving' | 'Declining' | 'Steady';
}

export interface AnalysisResponse {
  scores: ScoreEntry[];
  history: TopicHistory[];
}

export interface UserProfile {
  displayName: string;
  educationLevel?: string;
  createdAt: string;
}
