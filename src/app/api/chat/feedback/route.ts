// src/app/api/chat/feedback/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { messageId, feedback, feedbackNote } = await req.json();
  // feedback: 1 (helpful) or -1 (not helpful)
  // feedbackNote: "too_short" | "too_long" | "too_generic" | "not_relevant" | "perfect"

  if (!messageId) return NextResponse.json({ error: "messageId required" }, { status: 400 });

  await prisma.chatMessage.update({
    where: { id: messageId },
    data: { feedback: feedback || 0, feedbackNote: feedbackNote || null },
  });

  // Update user preference based on feedback patterns
  if (feedbackNote === "too_short") {
    await prisma.userPreference.upsert({
      where: { userId: session.user.id },
      update: { preferredLength: "detailed" },
      create: { userId: session.user.id, preferredLength: "detailed" },
    });
  } else if (feedbackNote === "too_long") {
    await prisma.userPreference.upsert({
      where: { userId: session.user.id },
      update: { preferredLength: "short" },
      create: { userId: session.user.id, preferredLength: "short" },
    });
  }

  return NextResponse.json({ success: true });
}
