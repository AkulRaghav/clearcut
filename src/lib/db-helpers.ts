// src/lib/db-helpers.ts
// These types mirror Prisma's output so we can annotate without Prisma generated types
// They are used in server components that transform raw DB results

export interface RawSubjectRow {
  id: string;
  name: string;
  phase: string;
  order: number;
  icon: string;
  topics: RawTopicRow[];
}

export interface RawTopicRow {
  id: string;
  name: string;
  order: number;
  topicProgress: Array<{ completed: boolean; completedAt: Date | null }>;
}

export interface RawMockTestRow {
  id: string;
  name: string;
  testDate: Date;
  score: number;
  totalMarks: number;
  notes: string | null;
  phase: string;
  subjectTag: string | null;
}

export function mapSubject(subject: RawSubjectRow) {
  return {
    id: subject.id,
    name: subject.name,
    phase: subject.phase,
    order: subject.order,
    icon: subject.icon,
    topics: subject.topics.map((topic: RawTopicRow) => ({
      id: topic.id,
      name: topic.name,
      order: topic.order,
      completed: topic.topicProgress[0]?.completed ?? false,
      completedAt: topic.topicProgress[0]?.completedAt?.toISOString() ?? null,
    })),
  };
}

export function mapMockTest(t: RawMockTestRow) {
  return {
    id: t.id,
    name: t.name,
    testDate: t.testDate.toISOString(),
    score: t.score,
    totalMarks: t.totalMarks,
    notes: t.notes,
    phase: t.phase,
    subjectTag: t.subjectTag,
    percentage: Math.round((t.score / t.totalMarks) * 100),
  };
}
