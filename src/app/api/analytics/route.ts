// src/app/api/analytics/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface SubjectRow {
  id: string;
  name: string;
  topics: Array<{ topicProgress: Array<{ completed: boolean }> }>;
}

interface MockTestRow {
  id: string;
  name: string;
  testDate: Date;
  score: number;
  totalMarks: number;
  phase: string;
  subjectTag: string | null;
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const phase = searchParams.get("phase") || "PRELIMS";

  const subjects = await prisma.subject.findMany({
    where: { phase },
    orderBy: { order: "asc" },
    include: {
      topics: {
        include: {
          topicProgress: {
            where: { userId: session.user.id },
          },
        },
      },
    },
  });

  const subjectStats = (subjects as unknown as SubjectRow[]).map((s) => {
    const total = s.topics.length;
    const completed = s.topics.filter((t) => t.topicProgress[0]?.completed).length;
    return {
      subjectId: s.id,
      subjectName: s.name,
      totalTopics: total,
      completedTopics: completed,
      completionPercent: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  });

  const totalTopics = subjectStats.reduce((a: number, s: typeof subjectStats[0]) => a + s.totalTopics, 0);
  const completedTopics = subjectStats.reduce((a: number, s: typeof subjectStats[0]) => a + s.completedTopics, 0);

  const mockTests = await prisma.mockTest.findMany({
    where: { userId: session.user.id, phase },
    orderBy: { testDate: "asc" },
  });

  const avgScore =
    mockTests.length > 0
      ? Math.round(
          (mockTests as unknown as MockTestRow[]).reduce((a: number, t: MockTestRow) => a + (t.score / t.totalMarks) * 100, 0) /
            mockTests.length
        )
      : 0;

  return NextResponse.json({
    totalTopics,
    completedTopics,
    completionPercent: totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0,
    avgScore,
    subjectStats,
    mockTests: (mockTests as unknown as MockTestRow[]).map((t: MockTestRow) => ({
      id: t.id,
      name: t.name,
      testDate: t.testDate.toISOString(),
      score: t.score,
      totalMarks: t.totalMarks,
      percentage: Math.round((t.score / t.totalMarks) * 100),
      phase: t.phase,
      subjectTag: t.subjectTag,
    })),
  });
}

