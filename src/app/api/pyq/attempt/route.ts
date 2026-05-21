// src/app/api/pyq/attempt/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { pyqId, selectedAns, status } = await req.json();

  if (!pyqId) return NextResponse.json({ error: "pyqId required" }, { status: 400 });

  const pyq = await prisma.pYQ.findUnique({ where: { id: pyqId } });
  if (!pyq) return NextResponse.json({ error: "PYQ not found" }, { status: 404 });

  const isCorrect = selectedAns === pyq.correctAns;

  const attempt = await prisma.pYQAttempt.upsert({
    where: {
      id: `${session.user.id}-${pyqId}`,
    },
    update: {
      selectedAns,
      isCorrect,
      status: status || (selectedAns ? "SOLVED" : "UNSOLVED"),
      attemptedAt: new Date(),
    },
    create: {
      id: `${session.user.id}-${pyqId}`,
      userId: session.user.id,
      pyqId,
      selectedAns,
      isCorrect,
      status: status || (selectedAns ? "SOLVED" : "UNSOLVED"),
    },
  });

  // Track study activity
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  await prisma.studyStreak.upsert({
    where: { userId_date: { userId: session.user.id, date: today } },
    update: { activities: { increment: 1 } },
    create: { userId: session.user.id, date: today, activities: 1 },
  });

  return NextResponse.json({
    isCorrect,
    correctAns: pyq.correctAns,
    explanation: pyq.explanation,
    status: attempt.status,
  });
}
