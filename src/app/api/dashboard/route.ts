// src/app/api/dashboard/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;

  const [
    totalTopics,
    completedTopics,
    mockTests,
    mockAttempts,
    pyqAttempts,
    streaks,
    recommendations,
  ] = await Promise.all([
    prisma.topic.count(),
    prisma.topicProgress.count({ where: { userId, completed: true } }),
    prisma.mockTest.findMany({ where: { userId }, orderBy: { testDate: "desc" }, take: 10 }),
    prisma.mockAttempt.findMany({
      where: { userId, status: "COMPLETED" },
      orderBy: { completedAt: "desc" },
      take: 10,
      include: { paper: { select: { title: true, category: true } } },
    }),
    prisma.pYQAttempt.count({ where: { userId } }),
    prisma.studyStreak.findMany({ where: { userId }, orderBy: { date: "desc" }, take: 30 }),
    prisma.recommendation.findMany({ where: { userId }, orderBy: { priority: "desc" }, take: 5 }),
  ]);

  // Current streak
  let currentStreak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < streaks.length; i++) {
    const streakDate = new Date(streaks[i].date);
    streakDate.setHours(0, 0, 0, 0);
    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - i);
    if (streakDate.getTime() === expectedDate.getTime()) {
      currentStreak++;
    } else break;
  }

  const completionPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
  const avgMockScore = mockTests.length > 0
    ? Math.round(mockTests.reduce((a, t) => a + (t.score / t.totalMarks) * 100, 0) / mockTests.length)
    : 0;

  // Weekly activity (last 7 days)
  const weeklyActivity = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const streak = streaks.find((s) => {
      const sd = new Date(s.date);
      sd.setHours(0, 0, 0, 0);
      return sd.getTime() === date.getTime();
    });
    weeklyActivity.push({
      date: date.toISOString().split("T")[0],
      activities: streak?.activities || 0,
    });
  }

  return NextResponse.json({
    totalTopics,
    completedTopics,
    completionPct,
    avgMockScore,
    mockTestCount: mockTests.length + mockAttempts.length,
    pyqAttempts,
    currentStreak,
    weeklyActivity,
    recommendations: recommendations.map((r) => ({
      id: r.id,
      type: r.type,
      title: r.title,
      message: r.message,
      priority: r.priority,
      isRead: r.isRead,
      createdAt: r.createdAt.toISOString(),
    })),
    recentMocks: mockAttempts.slice(0, 5).map((a) => ({
      id: a.id,
      title: a.paper.title,
      score: a.score,
      totalMarks: a.totalMarks,
      percentage: a.totalMarks ? Math.round(((a.score || 0) / a.totalMarks) * 100) : 0,
      completedAt: a.completedAt?.toISOString(),
    })),
  });
}
