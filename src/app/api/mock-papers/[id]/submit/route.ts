// src/app/api/mock-papers/[id]/submit/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { attemptId, answers, timeTaken } = body as {
    attemptId: string;
    answers: { questionId: string; selectedAns: string | null; isBookmarked?: boolean; timeTaken?: number }[];
    timeTaken: number;
  };

  // Verify attempt belongs to user
  const attempt = await prisma.mockAttempt.findFirst({
    where: { id: attemptId, userId: session.user.id, status: "IN_PROGRESS" },
    include: { paper: { include: { questions: true } } },
  });

  if (!attempt) return NextResponse.json({ error: "Attempt not found" }, { status: 404 });

  const questionMap = new Map(attempt.paper.questions.map((q) => [q.id, q]));
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;
  let score = 0;

  const answerData = answers.map((a) => {
    const question = questionMap.get(a.questionId);
    if (!question) return null;

    const isCorrect = a.selectedAns === question.correctAns;
    if (!a.selectedAns) {
      unanswered++;
    } else if (isCorrect) {
      correct++;
      score += question.marks;
    } else {
      incorrect++;
      score -= attempt.paper.negativeMarking;
    }

    return {
      attemptId,
      questionId: a.questionId,
      selectedAns: a.selectedAns,
      isCorrect: a.selectedAns ? isCorrect : false,
      isBookmarked: a.isBookmarked || false,
      timeTaken: a.timeTaken || null,
    };
  }).filter(Boolean);

  // Upsert answers (in case some were saved during the test)
  for (const ans of answerData) {
    if (!ans) continue;
    await prisma.mockAnswer.upsert({
      where: { attemptId_questionId: { attemptId: ans.attemptId, questionId: ans.questionId } },
      update: { selectedAns: ans.selectedAns, isCorrect: ans.isCorrect, isBookmarked: ans.isBookmarked, timeTaken: ans.timeTaken },
      create: ans,
    });
  }

  // Update attempt
  const updatedAttempt = await prisma.mockAttempt.update({
    where: { id: attemptId },
    data: {
      status: "COMPLETED",
      completedAt: new Date(),
      score: Math.max(0, score),
      totalMarks: attempt.paper.totalMarks,
      correct,
      incorrect,
      unanswered,
      timeTaken,
    },
  });

  return NextResponse.json({
    id: updatedAttempt.id,
    score: Math.max(0, score),
    totalMarks: attempt.paper.totalMarks,
    correct,
    incorrect,
    unanswered,
    timeTaken,
    percentage: Math.round((Math.max(0, score) / attempt.paper.totalMarks) * 100),
  });
}
