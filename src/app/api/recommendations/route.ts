// src/app/api/recommendations/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface SubjectPerformance {
  subject: string;
  completion: number;
  mockAccuracy: number;
  pyqAccuracy: number;
  overallScore: number;
}

function calculateReadinessLevel(
  completionPct: number,
  avgMockScore: number,
  consistency: number
): "Beginner" | "Intermediate" | "Advanced" | "Exam Ready" {
  const composite = completionPct * 0.3 + avgMockScore * 0.5 + consistency * 0.2;
  if (composite >= 75) return "Exam Ready";
  if (composite >= 55) return "Advanced";
  if (composite >= 30) return "Intermediate";
  return "Beginner";
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;

  // Gather all user data
  const [
    allTopics,
    completedTopics,
    mockTests,
    mockAttempts,
    pyqAttempts,
    streaks,
  ] = await Promise.all([
    prisma.topic.count(),
    prisma.topicProgress.count({ where: { userId, completed: true } }),
    prisma.mockTest.findMany({ where: { userId }, orderBy: { testDate: "desc" } }),
    prisma.mockAttempt.findMany({
      where: { userId, status: "COMPLETED" },
      include: { paper: { select: { category: true, title: true } } },
      orderBy: { completedAt: "desc" },
    }),
    prisma.pYQAttempt.findMany({
      where: { userId },
      include: { pyq: { select: { subject: true, topic: true } } },
    }),
    prisma.studyStreak.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 30,
    }),
  ]);

  const completionPct = allTopics > 0 ? (completedTopics / allTopics) * 100 : 0;
  const avgMockScore = mockTests.length > 0
    ? mockTests.reduce((a, t) => a + (t.score / t.totalMarks) * 100, 0) / mockTests.length
    : 0;

  // Calculate consistency (days active in last 14 days)
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
  const recentStreaks = streaks.filter((s) => new Date(s.date) >= twoWeeksAgo);
  const consistency = (recentStreaks.length / 14) * 100;

  // Calculate current streak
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
    } else {
      break;
    }
  }

  // Subject-wise performance analysis
  const subjectData: Record<string, { completed: number; total: number; mockScores: number[]; pyqCorrect: number; pyqTotal: number }> = {};

  const topicsWithSubject = await prisma.topic.findMany({ include: { subject: true } });
  topicsWithSubject.forEach((t) => {
    const sub = t.subject.name;
    if (!subjectData[sub]) subjectData[sub] = { completed: 0, total: 0, mockScores: [], pyqCorrect: 0, pyqTotal: 0 };
    subjectData[sub].total++;
  });

  const userProgress = await prisma.topicProgress.findMany({
    where: { userId, completed: true },
    include: { topic: { include: { subject: true } } },
  });
  userProgress.forEach((tp) => {
    const sub = tp.topic.subject.name;
    if (subjectData[sub]) subjectData[sub].completed++;
  });

  pyqAttempts.forEach((a) => {
    const sub = a.pyq.subject;
    if (!subjectData[sub]) subjectData[sub] = { completed: 0, total: 0, mockScores: [], pyqCorrect: 0, pyqTotal: 0 };
    subjectData[sub].pyqTotal++;
    if (a.isCorrect) subjectData[sub].pyqCorrect++;
  });

  const subjectPerformance: SubjectPerformance[] = Object.entries(subjectData).map(([subject, data]) => ({
    subject,
    completion: data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0,
    mockAccuracy: data.mockScores.length > 0 ? Math.round(data.mockScores.reduce((a, b) => a + b, 0) / data.mockScores.length) : 0,
    pyqAccuracy: data.pyqTotal > 0 ? Math.round((data.pyqCorrect / data.pyqTotal) * 100) : 0,
    overallScore: 0,
  })).map((sp) => ({
    ...sp,
    overallScore: Math.round(sp.completion * 0.4 + sp.pyqAccuracy * 0.6),
  }));

  // Generate recommendations
  const recommendations: { type: string; title: string; message: string; priority: number }[] = [];

  // Weak subject detection
  const weakSubjects = subjectPerformance
    .filter((sp) => sp.overallScore < 40 && sp.completion < 50)
    .sort((a, b) => a.overallScore - b.overallScore);

  weakSubjects.slice(0, 3).forEach((ws, i) => {
    recommendations.push({
      type: "WEAK_TOPIC",
      title: `Focus on ${ws.subject}`,
      message: `Your ${ws.subject} completion is only ${ws.completion}%${ws.pyqAccuracy > 0 ? ` with ${ws.pyqAccuracy}% PYQ accuracy` : ""}. This needs immediate attention for a competitive score.`,
      priority: 90 - i * 5,
    });
  });

  // Consistency recommendations
  if (consistency < 50) {
    recommendations.push({
      type: "MOTIVATION",
      title: "Build your study habit",
      message: `You've been active only ${recentStreaks.length} of the last 14 days. Consistency beats intensity — try to study at least 30 minutes daily.`,
      priority: 85,
    });
  }

  // Mock test recommendations
  if (mockTests.length === 0 && mockAttempts.length === 0) {
    recommendations.push({
      type: "PRIORITY",
      title: "Take your first mock test",
      message: "Mock tests are the best way to gauge your preparation. Start with an easy full-length test to establish your baseline.",
      priority: 80,
    });
  } else if (mockTests.length > 0) {
    const recentMocks = mockTests.slice(0, 5);
    const recentAvg = recentMocks.reduce((a, t) => a + (t.score / t.totalMarks) * 100, 0) / recentMocks.length;
    if (recentAvg < 50) {
      recommendations.push({
        type: "REVISION",
        title: "Strengthen fundamentals",
        message: `Your recent mock average is ${Math.round(recentAvg)}%. Focus on completing the syllabus topics before attempting more mocks.`,
        priority: 75,
      });
    } else if (recentAvg >= 70) {
      recommendations.push({
        type: "MOTIVATION",
        title: "Great progress!",
        message: `Your recent mock average is ${Math.round(recentAvg)}%. You're on track! Now focus on speed and reducing negative marks.`,
        priority: 40,
      });
    }
  }

  // PYQ recommendations
  if (pyqAttempts.length === 0) {
    recommendations.push({
      type: "PRIORITY",
      title: "Start solving PYQs",
      message: "Previous year questions reveal the exam pattern. Start with the most recent year and work backwards.",
      priority: 70,
    });
  }

  // Revision recommendations based on completion
  if (completionPct > 60 && completionPct < 90) {
    recommendations.push({
      type: "REVISION",
      title: "Revision phase approaching",
      message: `You've completed ${Math.round(completionPct)}% of the syllabus. Start revising completed topics while finishing the rest.`,
      priority: 60,
    });
  }

  // Study priority ranking
  const priorityTopics = subjectPerformance
    .sort((a, b) => a.overallScore - b.overallScore)
    .slice(0, 3)
    .map((sp) => sp.subject);

  if (priorityTopics.length > 0) {
    recommendations.push({
      type: "PRIORITY",
      title: "Today's study priority",
      message: `Based on your performance, focus on: ${priorityTopics.join(" → ")}. These subjects need the most attention.`,
      priority: 65,
    });
  }

  // Performance prediction
  const readinessLevel = calculateReadinessLevel(completionPct, avgMockScore, consistency);
  recommendations.push({
    type: "PREDICTION",
    title: `Readiness: ${readinessLevel}`,
    message: getReadinessMessage(readinessLevel, completionPct, avgMockScore),
    priority: 50,
  });

  // Sort by priority
  recommendations.sort((a, b) => b.priority - a.priority);

  // Save recommendations to DB
  await prisma.recommendation.deleteMany({ where: { userId } });
  if (recommendations.length > 0) {
    await prisma.recommendation.createMany({
      data: recommendations.map((r) => ({ ...r, userId })),
    });
  }

  return NextResponse.json({
    readinessLevel,
    completionPct: Math.round(completionPct),
    avgMockScore: Math.round(avgMockScore),
    consistency: Math.round(consistency),
    currentStreak,
    longestStreak: Math.max(currentStreak, streaks.length > 0 ? currentStreak : 0),
    subjectPerformance,
    recommendations: recommendations.slice(0, 8),
    weeklyActivity: streaks.slice(0, 7).map((s) => ({
      date: s.date.toISOString().split("T")[0],
      activities: s.activities,
    })),
  });
}

function getReadinessMessage(level: string, completion: number, mockAvg: number): string {
  switch (level) {
    case "Exam Ready":
      return `Excellent! With ${Math.round(completion)}% syllabus done and ${Math.round(mockAvg)}% mock average, you're well-prepared. Focus on time management and revision.`;
    case "Advanced":
      return `Strong progress! You're at ${Math.round(completion)}% completion with ${Math.round(mockAvg)}% mock average. Push for 70%+ in mocks consistently.`;
    case "Intermediate":
      return `You're building momentum. Complete more syllabus topics and aim for regular mock practice to move to Advanced level.`;
    default:
      return `You're just getting started. Focus on completing the syllabus systematically and take your first mock test soon.`;
  }
}
