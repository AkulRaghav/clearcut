// src/app/api/readiness/route.ts
// AI Readiness Score — calculates exam clearance probability
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureUser } from "@/lib/ensure-user";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await ensureUser(session.user);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [allTopics, completed, mocks, attempts, pyqs, streaks] = await Promise.all([
    prisma.topic.count(),
    prisma.topicProgress.count({ where: { userId: user.id, completed: true } }),
    prisma.mockTest.findMany({ where: { userId: user.id }, orderBy: { testDate: "desc" }, take: 20 }),
    prisma.mockAttempt.findMany({ where: { userId: user.id, status: "COMPLETED" }, take: 20, include: { paper: { select: { category: true } } } }),
    prisma.pYQAttempt.findMany({ where: { userId: user.id }, include: { pyq: { select: { subject: true } } } }),
    prisma.studyStreak.findMany({ where: { userId: user.id }, orderBy: { date: "desc" }, take: 30 }),
  ]);

  // Factor 1: Syllabus completion (30% weight)
  const syllabusScore = allTopics > 0 ? (completed / allTopics) * 100 : 0;

  // Factor 2: Mock performance (35% weight)
  const allMockScores = mocks.map(m => (m.score / m.totalMarks) * 100);
  const mockAvg = allMockScores.length > 0 ? allMockScores.reduce((a, b) => a + b, 0) / allMockScores.length : 0;
  const recentMockAvg = allMockScores.slice(0, 5).length > 0
    ? allMockScores.slice(0, 5).reduce((a, b) => a + b, 0) / allMockScores.slice(0, 5).length : 0;
  const mockScore = (mockAvg * 0.4 + recentMockAvg * 0.6); // weight recent more

  // Factor 3: Consistency (20% weight)
  let currentStreak = 0;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (let i = 0; i < streaks.length; i++) {
    const d = new Date(streaks[i].date); d.setHours(0, 0, 0, 0);
    const exp = new Date(today); exp.setDate(exp.getDate() - i);
    if (d.getTime() === exp.getTime()) currentStreak++; else break;
  }
  const activeDays = streaks.filter(s => {
    const d = new Date(s.date);
    return d >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  }).length;
  const consistencyScore = Math.min((activeDays / 30) * 100, 100);

  // Factor 4: PYQ accuracy (15% weight)
  const pyqCorrect = pyqs.filter(p => p.isCorrect).length;
  const pyqAccuracy = pyqs.length > 0 ? (pyqCorrect / pyqs.length) * 100 : 0;

  // Composite readiness score
  const readiness = Math.round(
    syllabusScore * 0.30 +
    mockScore * 0.35 +
    consistencyScore * 0.20 +
    pyqAccuracy * 0.15
  );

  // Clearance probability (based on readiness vs typical cutoff)
  const prelimsProb = Math.min(Math.round(readiness * 1.1), 99);
  const mainsProb = Math.min(Math.round(readiness * 0.85), 95);

  // Projected marks
  const projectedMarks = Math.round((readiness / 100) * 200);

  // Subject-wise readiness
  const subjectTopics = await prisma.topic.findMany({ include: { subject: true } });
  const subjectProgress = await prisma.topicProgress.findMany({ where: { userId: user.id, completed: true }, include: { topic: { include: { subject: true } } } });

  const subjectMap: Record<string, { total: number; done: number }> = {};
  subjectTopics.forEach(t => {
    const s = t.subject.name;
    if (!subjectMap[s]) subjectMap[s] = { total: 0, done: 0 };
    subjectMap[s].total++;
  });
  subjectProgress.forEach(p => {
    const s = p.topic.subject.name;
    if (subjectMap[s]) subjectMap[s].done++;
  });

  const subjects = Object.entries(subjectMap).map(([name, d]) => ({
    name,
    readiness: d.total > 0 ? Math.round((d.done / d.total) * 100) : 0,
  })).sort((a, b) => a.readiness - b.readiness);

  // Improvement suggestions
  const suggestions: string[] = [];
  if (syllabusScore < 50) suggestions.push("Complete more syllabus topics — you're below 50%");
  if (mockAvg < 60 && mocks.length > 0) suggestions.push("Focus on accuracy in mocks — aim for 60%+");
  if (mocks.length < 5) suggestions.push("Take more mock tests to build exam stamina");
  if (consistencyScore < 50) suggestions.push("Study more consistently — aim for daily practice");
  if (pyqs.length < 50) suggestions.push("Solve more PYQs — they reveal the exam pattern");
  if (subjects[0]?.readiness < 30) suggestions.push(`Priority: Improve ${subjects[0]?.name} (weakest area)`);

  // Trend (last 5 mocks vs previous 5)
  const recent5 = allMockScores.slice(0, 5);
  const prev5 = allMockScores.slice(5, 10);
  const trend = recent5.length > 0 && prev5.length > 0
    ? Math.round((recent5.reduce((a, b) => a + b, 0) / recent5.length) - (prev5.reduce((a, b) => a + b, 0) / prev5.length))
    : 0;

  return NextResponse.json({
    readiness,
    prelimsProb,
    mainsProb,
    projectedMarks,
    syllabusScore: Math.round(syllabusScore),
    mockScore: Math.round(mockScore),
    consistencyScore: Math.round(consistencyScore),
    pyqAccuracy: Math.round(pyqAccuracy),
    currentStreak,
    subjects,
    suggestions,
    trend,
    totalMocks: mocks.length + attempts.length,
    totalPyqs: pyqs.length,
  });
}
