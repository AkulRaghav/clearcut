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
