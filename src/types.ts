export const EDUCATION_LEVEL_GROUPS = [
  {
    label: 'Elementary',
    levels: [
      'Grade 1',
      'Grade 2',
      'Grade 3',
      'Grade 4',
      'Grade 5',
      'Grade 6',
    ],
  },
  {
    label: 'Junior High School',
    levels: ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
  },
  {
    label: 'Senior High School',
    levels: ['Grade 11', 'Grade 12'],
  },
  {
    label: 'College / University',
    levels: [
      '1st Year College',
      '2nd Year College',
      '3rd Year College',
      '4th Year College',
    ],
  },
] as const;

export const ALL_EDUCATION_LEVELS: string[] = EDUCATION_LEVEL_GROUPS.flatMap(
  (g) => [...g.levels]
);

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
  role:
    | 'UI/UX Designer'
    | 'Frontend Developer'
    | 'Backend Developer'
    | 'Researcher / AI Designer'
    | 'Diagram Creator';
  task: string;
  completed: boolean;
  deliverable: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  educationLevel?: string;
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
