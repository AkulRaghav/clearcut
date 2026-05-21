// src/app/api/study-plan/route.ts
// AI Daily Study Planner — generates personalized daily plan
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureUser } from "@/lib/ensure-user";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await ensureUser(session.user);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const hours = parseInt(searchParams.get("hours") || "6");

  const [allTopics, completed, mocks, pyqs] = await Promise.all([
    prisma.topic.findMany({ include: { subject: true } }),
    prisma.topicProgress.findMany({ where: { userId: user.id, completed: true }, include: { topic: { include: { subject: true } } } }),
    prisma.mockTest.findMany({ where: { userId: user.id }, orderBy: { testDate: "desc" }, take: 10 }),
    prisma.pYQAttempt.count({ where: { userId: user.id } }),
  ]);

  // Calculate subject weakness
  const subjectMap: Record<string, { total: number; done: number }> = {};
  allTopics.forEach(t => {
    const s = t.subject.name;
    if (!subjectMap[s]) subjectMap[s] = { total: 0, done: 0 };
    subjectMap[s].total++;
  });
  completed.forEach(p => {
    const s = p.topic.subject.name;
    if (subjectMap[s]) subjectMap[s].done++;
  });

  const subjects = Object.entries(subjectMap)
    .map(([name, d]) => ({ name, pct: d.total > 0 ? Math.round((d.done / d.total) * 100) : 0 }))
    .sort((a, b) => a.pct - b.pct); // weakest first

  const mockAvg = mocks.length > 0
    ? Math.round(mocks.reduce((a, t) => a + (t.score / t.totalMarks) * 100, 0) / mocks.length) : 0;

  // Generate plan blocks
  const totalMinutes = hours * 60;
  const blocks: { title: string; duration: number; type: string; subject?: string; icon: string }[] = [];

  // Allocate time based on weakness
  const weakest = subjects[0]?.name || "Quantitative Aptitude";
  const second = subjects[1]?.name || "Reasoning";

  // Morning: Weakest subject (35% of time)
  blocks.push({ title: `${weakest} — Practice`, duration: Math.round(totalMinutes * 0.25), type: "study", subject: weakest, icon: "🧮" });

  // Break
  if (hours >= 4) blocks.push({ title: "Short Break", duration: 15, type: "break", icon: "☕" });

  // Second weakest (20%)
  blocks.push({ title: `${second} — Concepts`, duration: Math.round(totalMinutes * 0.20), type: "study", subject: second, icon: "🧩" });

  // English/GK (15%)
  const english = subjects.find(s => s.name.includes("English"))?.name || "English";
  blocks.push({ title: `${english} — Vocab & Grammar`, duration: Math.round(totalMinutes * 0.15), type: "study", subject: english, icon: "📖" });

  // Break
  if (hours >= 5) blocks.push({ title: "Lunch / Rest", duration: 30, type: "break", icon: "🍽️" });

  // PYQ/Mock practice (25%)
  if (mockAvg < 50 || mocks.length < 3) {
    blocks.push({ title: "PYQ Solving — Mixed", duration: Math.round(totalMinutes * 0.20), type: "practice", icon: "📚" });
  } else {
    blocks.push({ title: "Mock Test (Sectional)", duration: Math.round(totalMinutes * 0.20), type: "mock", icon: "⏱️" });
  }

  // Revision (10%)
  blocks.push({ title: "Quick Revision & Notes", duration: Math.round(totalMinutes * 0.10), type: "revision", icon: "🔄" });

  // GK if time allows
  if (hours >= 7) {
    blocks.push({ title: "General Awareness — Current Affairs", duration: 20, type: "study", subject: "General Awareness", icon: "🌍" });
  }

  return NextResponse.json({
    date: new Date().toISOString().split("T")[0],
    totalHours: hours,
    totalMinutes,
    blocks,
    focus: weakest,
    mockRecommendation: mockAvg < 50 ? "Easy sectional mock" : mockAvg < 70 ? "Medium full-length" : "Hard full-length",
    tip: mockAvg < 50
      ? "Focus on understanding concepts before speed. Accuracy first."
      : mockAvg < 70
      ? "Good foundation. Push for 70%+ by targeting weak topics."
      : "Strong performance. Focus on time management and reducing negatives.",
  });
}
