// src/app/api/mock-papers/[id]/start/route.ts
// Dynamic mock generation — picks random questions from pool each time

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleOptions(q: {
  id: string; question: string; optionA: string; optionB: string;
  optionC: string; optionD: string; correctAns: string; topic: string | null; marks: number;
}) {
  // Randomly reorder options and update correctAns accordingly
  const options = [
    { key: "A", text: q.optionA },
    { key: "B", text: q.optionB },
    { key: "C", text: q.optionC },
    { key: "D", text: q.optionD },
  ];
  const shuffled = shuffle(options);
  const correctText = options.find(o => o.key === q.correctAns)!.text;
  const newCorrectKey = (["A", "B", "C", "D"] as const)[
    shuffled.findIndex(o => o.text === correctText)
  ];
  return {
    id: q.id,
    question: q.question,
    optionA: shuffled[0].text,
    optionB: shuffled[1].text,
    optionC: shuffled[2].text,
    optionD: shuffled[3].text,
    correctAns: newCorrectKey,
    topic: q.topic,
    marks: q.marks,
  };
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const paper = await prisma.mockPaper.findUnique({ where: { id: params.id } });
  if (!paper)
    return NextResponse.json({ error: "Paper not found" }, { status: 404 });

  const userId = session.user.id;

  // Check for existing in-progress attempt
  const existing = await prisma.mockAttempt.findFirst({
    where: { userId, paperId: params.id, status: "IN_PROGRESS" },
    include: { answers: { select: { questionId: true, selectedAns: true, isBookmarked: true } } },
  });

  if (existing) {
    // Resume: fetch the questions that were assigned to this attempt
    const attemptQuestionIds = existing.answers.map(a => a.questionId);
    let questions;
    if (attemptQuestionIds.length > 0) {
      questions = await prisma.mockQuestion.findMany({
        where: { id: { in: attemptQuestionIds } },
        select: { id: true, question: true, optionA: true, optionB: true, optionC: true, optionD: true, topic: true, marks: true },
      });
    } else {
      // Fallback: get paper's questions
      questions = await prisma.mockQuestion.findMany({
        where: { paperId: params.id },
        select: { id: true, question: true, optionA: true, optionB: true, optionC: true, optionD: true, topic: true, marks: true },
      });
    }

    return NextResponse.json({
      attemptId: existing.id,
      paper: { id: paper.id, title: paper.title, duration: paper.duration, totalMarks: paper.totalMarks, negativeMarking: paper.negativeMarking, category: paper.category },
      questions: questions.map((q, i) => ({ ...q, questionNo: i + 1 })),
      savedAnswers: existing.answers,
      startedAt: existing.startedAt.toISOString(),
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // DYNAMIC QUESTION GENERATION — Pick from pool, avoid recent questions
  // ═══════════════════════════════════════════════════════════════════════════

  // Get questions the user has seen recently (last 3 attempts of same category)
  const recentAttempts = await prisma.mockAttempt.findMany({
    where: { userId, paper: { category: paper.category }, status: "COMPLETED" },
    orderBy: { completedAt: "desc" },
    take: 3,
    include: { answers: { select: { questionId: true } } },
  });
  const recentQuestionIds = new Set(
    recentAttempts.flatMap(a => a.answers.map(ans => ans.questionId))
  );

  // Get ALL questions matching this paper's category from the entire pool
  const allPoolQuestions = await prisma.mockQuestion.findMany({
    where: {
      paper: { category: paper.category, isActive: true },
    },
    select: { id: true, question: true, optionA: true, optionB: true, optionC: true, optionD: true, correctAns: true, topic: true, marks: true, difficulty: true },
  });

  // Separate into unseen and seen
  const unseenQuestions = allPoolQuestions.filter(q => !recentQuestionIds.has(q.id));
  const seenQuestions = allPoolQuestions.filter(q => recentQuestionIds.has(q.id));

  // Determine how many questions we need
  const paperQuestionCount = await prisma.mockQuestion.count({ where: { paperId: params.id } });
  const targetCount = Math.min(paperQuestionCount, allPoolQuestions.length);

  // Pick questions: prioritize unseen, fill with seen if needed
  let selectedQuestions;
  if (unseenQuestions.length >= targetCount) {
    selectedQuestions = shuffle(unseenQuestions).slice(0, targetCount);
  } else {
    // Use all unseen + fill remainder from seen (shuffled)
    selectedQuestions = [
      ...shuffle(unseenQuestions),
      ...shuffle(seenQuestions).slice(0, targetCount - unseenQuestions.length),
    ];
  }

  // Shuffle question order and options
  const finalQuestions = shuffle(selectedQuestions).map((q, idx) => ({
    ...shuffleOptions(q),
    questionNo: idx + 1,
  }));

  // Create new attempt
  const attempt = await prisma.mockAttempt.create({
    data: { userId, paperId: params.id, totalMarks: paper.totalMarks },
  });

  // Pre-create answer slots so we know which questions belong to this attempt
  await prisma.mockAnswer.createMany({
    data: finalQuestions.map(q => ({
      attemptId: attempt.id,
      questionId: q.id,
      selectedAns: null,
      isCorrect: false,
      isBookmarked: false,
    })),
  });

  // Track study activity
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  await prisma.studyStreak.upsert({
    where: { userId_date: { userId, date: today } },
    update: { activities: { increment: 1 } },
    create: { userId, date: today, activities: 1 },
  });

  // Return questions WITHOUT correctAns (don't expose answers to client)
  const clientQuestions = finalQuestions.map(q => ({
    id: q.id,
    questionNo: q.questionNo,
    question: q.question,
    optionA: q.optionA,
    optionB: q.optionB,
    optionC: q.optionC,
    optionD: q.optionD,
    topic: q.topic,
    marks: q.marks,
  }));

  return NextResponse.json({
    attemptId: attempt.id,
    paper: { id: paper.id, title: paper.title, duration: paper.duration, totalMarks: paper.totalMarks, negativeMarking: paper.negativeMarking, category: paper.category },
    questions: clientQuestions,
    savedAnswers: [],
    startedAt: attempt.startedAt.toISOString(),
  });
}
