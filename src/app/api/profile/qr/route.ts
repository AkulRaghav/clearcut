// src/app/api/profile/qr/route.ts
// Generates a signed QR code containing user's public stats summary
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureUser } from "@/lib/ensure-user";
import QRCode from "qrcode";
import crypto from "crypto";

const SECRET = process.env.NEXTAUTH_SECRET || "clearcut-qr-secret";

function signPayload(payload: object): string {
  const data = JSON.stringify(payload);
  const encoded = Buffer.from(data).toString("base64url");
  const signature = crypto.createHmac("sha256", SECRET).update(encoded).digest("base64url");
  return `${encoded}.${signature}`;
}

function verifyToken(token: string): object | null {
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const expected = crypto.createHmac("sha256", SECRET).update(encoded).digest("base64url");
  if (signature !== expected) return null;
  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString());
  } catch { return null; }
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await ensureUser(session.user);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 401 });

  // Gather stats
  const [mockCount, mockTests, pyqCount, topicsDone, totalTopics] = await Promise.all([
    prisma.mockAttempt.count({ where: { userId: user.id, status: "COMPLETED" } }),
    prisma.mockTest.findMany({ where: { userId: user.id }, select: { score: true, totalMarks: true } }),
    prisma.pYQAttempt.count({ where: { userId: user.id, status: "SOLVED" } }),
    prisma.topicProgress.count({ where: { userId: user.id, completed: true } }),
    prisma.topic.count(),
  ]);

  const totalScore = mockTests.reduce((a, t) => a + t.score, 0);
  const avgScore = mockTests.length > 0 ? Math.round(mockTests.reduce((a, t) => a + (t.score / t.totalMarks) * 100, 0) / mockTests.length) : 0;
  const completion = totalTopics > 0 ? Math.round((topicsDone / totalTopics) * 100) : 0;

  // Create signed payload
  const payload = {
    uid: user.id,
    name: user.name,
    mocks: mockCount + mockTests.length,
    avgScore,
    pyqs: pyqCount,
    completion,
    ts: Date.now(),
  };

  const token = signPayload(payload);
  const qrUrl = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/profile/${token}`;

  // Generate QR code as data URL
  const qrDataUrl = await QRCode.toDataURL(qrUrl, {
    width: 280,
    margin: 2,
    color: { dark: "#1e293b", light: "#ffffff" },
    errorCorrectionLevel: "M",
  });

  return NextResponse.json({
    qrCode: qrDataUrl,
    stats: payload,
    token,
  });
}
