// src/app/api/mock-papers/[id]/review/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const attemptId = searchParams.get("attemptId");

  if (!attemptId) return NextResponse.json({ error: "attemptId required" }, { status: 400 });

  const attempt = await prisma.mockAttempt.findFirst({
    where: { id: attemptId, userId: session.user.id },
    include: {
      paper: true,
      answers: {
        include: {
          question: true,
        },
        orderBy: { question: { questionNo: "asc" } },
      },
    },
  });

  if (!attempt) return NextResponse.json({ error: "Attempt not found" }, { status: 404 });

  const questions = attempt.answers.map((a) => ({
    id: a.question.id,
    questionNo: a.question.questionNo,
    question: a.question.question,
    optionA: a.question.optionA,
    optionB: a.question.optionB,
    optionC: a.question.optionC,
    optionD: a.question.optionD,
    correctAns: a.question.correctAns,
    explanation: a.question.explanation,
    topic: a.question.topic,
    marks: a.question.marks,
    selectedAns: a.selectedAns,
    isCorrect: a.isCorrect,
    isBookmarked: a.isBookmarked,
    timeTaken: a.timeTaken,
  }));

  return NextResponse.json({
    attempt: {
      id: attempt.id,
      score: attempt.score,
      totalMarks: attempt.totalMarks,
      correct: attempt.correct,
      incorrect: attempt.incorrect,
      unanswered: attempt.unanswered,
      timeTaken: attempt.timeTaken,
      completedAt: attempt.completedAt?.toISOString(),
    },
    paper: {
      id: attempt.paper.id,
      title: attempt.paper.title,
      category: attempt.paper.category,
      difficulty: attempt.paper.difficulty,
      negativeMarking: attempt.paper.negativeMarking,
    },
    questions,
  });
}
