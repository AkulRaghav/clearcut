// src/types/index.ts
import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
    };
  }
}

export interface SubjectWithTopics {
  id: string;
  name: string;
  phase: string;
  order: number;
  icon: string;
  topics: TopicWithProgress[];
}

export interface TopicWithProgress {
  id: string;
  name: string;
  order: number;
  completed: boolean;
  completedAt?: string | null;
}

export interface MockTestEntry {
  id: string;
  name: string;
  testDate: string;
  score: number;
  totalMarks: number;
  notes?: string | null;
  phase: string;
  subjectTag?: string | null;
  percentage: number;
}

export interface AnalyticsSummary {
  totalTopics: number;
  completedTopics: number;
  completionPercent: number;
  avgScore: number;
  subjectStats: {
    subjectId: string;
    subjectName: string;
    totalTopics: number;
    completedTopics: number;
    completionPercent: number;
  }[];
}

// Mock Paper Types
export interface MockPaperSummary {
  id: string;
  title: string;
  description: string | null;
  category: string;
  difficulty: string;
  duration: number;
  totalMarks: number;
  negativeMarking: number;
  questionCount: number;
  attemptCount: number;
  bestScore: number | null;
}

export interface MockQuestionData {
  id: string;
  questionNo: number;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  topic: string | null;
  marks: number;
}

export interface MockQuestionWithAnswer extends MockQuestionData {
  correctAns: string;
  explanation: string | null;
  selectedAns: string | null;
  isCorrect: boolean;
  isBookmarked: boolean;
}

export interface MockAttemptResult {
  id: string;
  paperId: string;
  paperTitle: string;
  score: number;
  totalMarks: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  timeTaken: number;
  percentage: number;
  completedAt: string;
}

// PYQ Types
export interface PYQData {
  id: string;
  year: number;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAns: string;
  explanation: string | null;
  subject: string;
  topic: string;
  difficulty: string;
  phase: string;
  tags: string[];
  userStatus?: string;
  userAnswer?: string | null;
}

// Chat Types
export interface ChatSessionData {
  id: string;
  title: string;
  createdAt: string;
  lastMessage?: string;
}

export interface ChatMessageData {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

// Recommendation Types
export interface RecommendationData {
  id: string;
  type: string;
  title: string;
  message: string;
  priority: number;
  isRead: boolean;
  createdAt: string;
}

// Analytics Types
export interface DashboardAnalytics {
  totalTopics: number;
  completedTopics: number;
  completionPercent: number;
  avgMockScore: number;
  mockTestCount: number;
  currentStreak: number;
  longestStreak: number;
  readinessLevel: "Beginner" | "Intermediate" | "Advanced" | "Exam Ready";
  weeklyActivity: { date: string; activities: number }[];
  subjectPerformance: { subject: string; score: number; completion: number }[];
  recommendations: RecommendationData[];
  recentActivity: { type: string; title: string; date: string }[];
}
