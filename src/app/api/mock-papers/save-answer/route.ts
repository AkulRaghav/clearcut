// src/app/api/mock-papers/save-answer/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { attemptId, questionId, selectedAns, isBookmarked } = await req.json();

  // Verify attempt belongs to user and is in progress
  const attempt = await prisma.mockAttempt.findFirst({
    where: { id: attemptId, userId: session.user.id, status: "IN_PROGRESS" },
  });

  if (!attempt) return NextResponse.json({ error: "Invalid attempt" }, { status: 400 });

  await prisma.mockAnswer.upsert({
    where: { attemptId_questionId: { attemptId, questionId } },
    update: { selectedAns, isBookmarked: isBookmarked || false },
    create: { attemptId, questionId, selectedAns, isBookmarked: isBookmarked || false },
  });

  return NextResponse.json({ success: true });
}
