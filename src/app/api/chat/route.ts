// src/app/api/chat/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureUser } from "@/lib/ensure-user";
import { processMessage } from "@/lib/ai/engine";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await ensureUser(session.user);
    if (!user) return NextResponse.json({ error: "Could not verify user" }, { status: 401 });

    const body = await req.json();
    const message = body?.message?.trim();
    const sessionId = body?.sessionId;

    if (!message) return NextResponse.json({ error: "Message required" }, { status: 400 });

    // Get or create chat session
    let chatSession;
    if (sessionId) {
      chatSession = await prisma.chatSession.findFirst({ where: { id: sessionId, userId: user.id } });
    }
    if (!chatSession) {
      chatSession = await prisma.chatSession.create({
        data: { userId: user.id, title: message.slice(0, 50) + (message.length > 50 ? "..." : "") },
      });
    }

    // Save user message
    await prisma.chatMessage.create({
      data: { sessionId: chatSession.id, role: "user", content: message },
    });

    // Get chat history
    const history = await prisma.chatMessage.findMany({
      where: { sessionId: chatSession.id },
      orderBy: { createdAt: "asc" },
      take: 12,
    });
    const chatHistory = history.map(m => ({ role: m.role, content: m.content }));

    // Process through AI engine
    const result = await processMessage(user.id, message, chatHistory);

    // Save assistant response
    await prisma.chatMessage.create({
      data: { sessionId: chatSession.id, role: "assistant", content: result.message, intent: result.intent },
    });

    // Update session title
    const count = await prisma.chatMessage.count({ where: { sessionId: chatSession.id } });
    if (count <= 2) {
      await prisma.chatSession.update({
        where: { id: chatSession.id },
        data: { title: message.slice(0, 60) + (message.length > 60 ? "..." : "") },
      });
    }

    return NextResponse.json({
      message: result.message,
      sessionId: chatSession.id,
      intent: result.intent,
      suggestions: result.suggestions,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json({
      message: "I hit a technical issue. Please try your question again — I'm here to help.",
      sessionId: null,
      suggestions: ["Create a study plan", "Analyze my performance", "Give me practice questions"],
    });
  }
}
