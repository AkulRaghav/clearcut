// src/app/api/pyq/route.ts
// Paginated PYQ API with smart question rotation
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
  const year = searchParams.get("year");
  const subject = searchParams.get("subject");
  const topic = searchParams.get("topic");
  const difficulty = searchParams.get("difficulty");
  const phase = searchParams.get("phase") || "PRELIMS";
  const status = searchParams.get("status");
  const search = searchParams.get("search");
  const mode = searchParams.get("mode"); // "unseen" | "weak" | "revision" | null

  // Build where clause
  const where: Record<string, unknown> = { phase };
  if (year) where.year = parseInt(year);
  if (subject) where.subject = subject;
  if (topic) where.topic = topic;
  if (difficulty && difficulty !== "ALL") where.difficulty = difficulty;
  if (search) where.question = { contains: search };

  // For "unseen" mode, exclude already-attempted questions
  let excludeIds: string[] = [];
  if (mode === "unseen") {
    const attempted = await prisma.pYQAttempt.findMany({
      where: { userId: session.user.id, status: "SOLVED" },
      select: { pyqId: true },
    });
    excludeIds = attempted.map(a => a.pyqId);
    if (excludeIds.length > 0) {
      where.id = { notIn: excludeIds };
    }
  }

  // For status filter, we need to join with attempts
  let statusFilter: string | null = null;
  if (status && status !== "ALL") statusFilter = status;

  // Get total count for pagination
  const totalCount = await prisma.pYQ.count({ where });

  // Fetch paginated questions
  const skip = (page - 1) * limit;
  const pyqs = await prisma.pYQ.findMany({
    where,
    include: {
      attempts: {
        where: { userId: session.user.id },
        orderBy: { attemptedAt: "desc" },
        take: 1,
      },
    },
    orderBy: [{ year: "desc" }, { subject: "asc" }],
    skip,
    take: limit,
  });

  let result = pyqs.map(p => ({
    id: p.id,
    year: p.year,
    question: p.question,
    optionA: p.optionA,
    optionB: p.optionB,
    optionC: p.optionC,
    optionD: p.optionD,
    correctAns: p.correctAns,
    explanation: p.explanation,
    subject: p.subject,
    topic: p.topic,
    difficulty: p.difficulty,
    phase: p.phase,
    tags: JSON.parse(p.tags || "[]"),
    userStatus: p.attempts[0]?.status || "UNSOLVED",
    userAnswer: p.attempts[0]?.selectedAns || null,
  }));

  // Client-side status filter (since it depends on user attempts)
  if (statusFilter) {
    result = result.filter(p => p.userStatus === statusFilter);
  }

  return NextResponse.json({
    questions: result,
    pagination: {
      page,
      limit,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limit),
      hasMore: skip + limit < totalCount,
    },
  });
}
