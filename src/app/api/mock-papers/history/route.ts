// src/app/api/mock-papers/history/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const difficulty = searchParams.get("difficulty");

  const where: Record<string, unknown> = { userId: session.user.id, status: "COMPLETED" };
  if (category || difficulty) {
    where.paper = {};
    if (category && category !== "ALL") (where.paper as Record<string, unknown>).category = category;
    if (difficulty && difficulty !== "ALL") (where.paper as Record<string, unknown>).difficulty = difficulty;
  }

  const attempts = await prisma.mockAttempt.findMany({
    where,
    include: {
      paper: { select: { id: true, title: true, category: true, difficulty: true, duration: true, negativeMarking: true } },
      _count: { select: { answers: true } },
    },
    orderBy: { completedAt: "desc" },
    take: 50,
  });

  const result = attempts.map(a => ({
    id: a.id,
    paperId: a.paper.id,
    paperTitle: a.paper.title,
    category: a.paper.category,
    difficulty: a.paper.difficulty,
    score: a.score,
    totalMarks: a.totalMarks,
    percentage: a.totalMarks ? Math.round(((a.score || 0) / a.totalMarks) * 100) : 0,
    correct: a.correct,
    incorrect: a.incorrect,
    unanswered: a.unanswered,
    totalQuestions: a._count.answers,
    timeTaken: a.timeTaken,
    duration: a.paper.duration,
    completedAt: a.completedAt?.toISOString(),
    startedAt: a.startedAt.toISOString(),
  }));

  // Summary stats
  const totalAttempts = result.length;
  const avgScore = totalAttempts > 0 ? Math.round(result.reduce((a, r) => a + r.percentage, 0) / totalAttempts) : 0;
  const bestScore = totalAttempts > 0 ? Math.max(...result.map(r => r.percentage)) : 0;
  const totalTime = result.reduce((a, r) => a + (r.timeTaken || 0), 0);

  return NextResponse.json({
    attempts: result,
    stats: { totalAttempts, avgScore, bestScore, totalTime },
  });
}
