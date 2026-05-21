// src/app/api/pyq/stats/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const phase = searchParams.get("phase") || "PRELIMS";

  // Get all PYQs for this phase
  const totalPYQs = await prisma.pYQ.count({ where: { phase } });

  // Get user's attempts
  const attempts = await prisma.pYQAttempt.findMany({
    where: { userId: session.user.id, pyq: { phase } },
    include: { pyq: { select: { subject: true, topic: true, year: true } } },
  });

  const solved = attempts.filter((a) => a.status === "SOLVED").length;
  const correct = attempts.filter((a) => a.isCorrect).length;
  const revision = attempts.filter((a) => a.status === "REVISION").length;
  const important = attempts.filter((a) => a.status === "IMPORTANT").length;

  // Subject-wise breakdown
  const subjectMap: Record<string, { total: number; correct: number; attempted: number }> = {};
  attempts.forEach((a) => {
    const sub = a.pyq.subject;
    if (!subjectMap[sub]) subjectMap[sub] = { total: 0, correct: 0, attempted: 0 };
    subjectMap[sub].attempted++;
    if (a.isCorrect) subjectMap[sub].correct++;
  });

  // Get total PYQs per subject
  const subjectCounts = await prisma.pYQ.groupBy({
    by: ["subject"],
    where: { phase },
    _count: true,
  });
  subjectCounts.forEach((sc) => {
    if (!subjectMap[sc.subject]) subjectMap[sc.subject] = { total: 0, correct: 0, attempted: 0 };
    subjectMap[sc.subject].total = sc._count;
  });

  // Year-wise breakdown
  const yearMap: Record<number, { total: number; attempted: number; correct: number }> = {};
  const yearCounts = await prisma.pYQ.groupBy({
    by: ["year"],
    where: { phase },
    _count: true,
  });
  yearCounts.forEach((yc) => {
    yearMap[yc.year] = { total: yc._count, attempted: 0, correct: 0 };
  });
  attempts.forEach((a) => {
    const yr = a.pyq.year;
    if (!yearMap[yr]) yearMap[yr] = { total: 0, attempted: 0, correct: 0 };
    yearMap[yr].attempted++;
    if (a.isCorrect) yearMap[yr].correct++;
  });

  // Most repeated topics
  const topicCounts = await prisma.pYQ.groupBy({
    by: ["topic"],
    where: { phase },
    _count: true,
    orderBy: { _count: { topic: "desc" } },
    take: 10,
  });

  return NextResponse.json({
    totalPYQs,
    solved,
    correct,
    accuracy: solved > 0 ? Math.round((correct / solved) * 100) : 0,
    revision,
    important,
    subjectBreakdown: Object.entries(subjectMap).map(([subject, data]) => ({
      subject,
      ...data,
      accuracy: data.attempted > 0 ? Math.round((data.correct / data.attempted) * 100) : 0,
    })),
    yearBreakdown: Object.entries(yearMap)
      .map(([year, data]) => ({ year: parseInt(year), ...data }))
      .sort((a, b) => b.year - a.year),
    topRepeatedTopics: topicCounts.map((tc) => ({ topic: tc.topic, count: tc._count })),
  });
}
