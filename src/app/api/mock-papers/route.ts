// src/app/api/mock-papers/route.ts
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

  const where: Record<string, unknown> = { isActive: true };
  if (category && category !== "ALL") where.category = category;
  if (difficulty && difficulty !== "ALL") where.difficulty = difficulty;

  const papers = await prisma.mockPaper.findMany({
    where,
    include: {
      _count: { select: { questions: true } },
      attempts: {
        where: { userId: session.user.id, status: "COMPLETED" },
        select: { score: true, totalMarks: true },
        orderBy: { score: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const userAttemptCounts = await prisma.mockAttempt.groupBy({
    by: ["paperId"],
    where: { userId: session.user.id },
    _count: true,
  });

  const attemptMap = new Map(userAttemptCounts.map((a) => [a.paperId, a._count]));

  const result = papers.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    category: p.category,
    difficulty: p.difficulty,
    duration: p.duration,
    totalMarks: p.totalMarks,
    negativeMarking: p.negativeMarking,
    questionCount: p._count.questions,
    attemptCount: attemptMap.get(p.id) || 0,
    bestScore: p.attempts[0]
      ? Math.round((p.attempts[0].score! / p.attempts[0].totalMarks!) * 100)
      : null,
  }));

  return NextResponse.json(result);
}
