// src/app/api/topics/progress/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { topicId, completed } = await req.json();

  if (!topicId || typeof completed !== "boolean") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const progress = await prisma.topicProgress.upsert({
    where: {
      userId_topicId: { userId: session.user.id, topicId },
    },
    update: {
      completed,
      completedAt: completed ? new Date() : null,
    },
    create: {
      userId: session.user.id,
      topicId,
      completed,
      completedAt: completed ? new Date() : null,
    },
  });

  return NextResponse.json({ id: progress.id, completed: progress.completed });
}
