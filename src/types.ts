export interface ScoreEntry {
  id: string;
  userId?: string;
  subject: string;
  topic: string;
  score: number;
  total: number;
  percentage: number;
  date: string;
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
  attempts: ScoreEntry[];
}

export interface AnalysisResponse {
  scores: ScoreEntry[];
  history: TopicHistory[];
}

export interface ChecklistItem {
  id: string;
  role: 'UI/UX Designer' | 'Frontend Developer' | 'Backend Developer' | 'Researcher / AI Designer' | 'Diagram Creator';
  task: string;
  completed: boolean;
  deliverable: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
  isAnonymous?: boolean;
}

export interface StudyGuideData {
  title: string;
  overview: string;
  corePrinciples: string[];
  workedExample: {
    problem: string;
    steps: string[];
    answer: string;
  };
  pitfalls: string[];
  keyFormulas: string[];
  examTip: string;
}

export interface PracticeQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface PracticeTestData {
  title: string;
  difficulty: string;
  questions: PracticeQuestion[];
}
