// src/app/api/auth/verify-email/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/auth-utils";

export async function POST(req: NextRequest) {
  const { token } = await req.json();
  if (!token) return NextResponse.json({ error: "Token required" }, { status: 400 });

  const tokenHash = hashToken(token);
  const verifyToken = await prisma.verificationToken.findFirst({
    where: { token: tokenHash, usedAt: null, expiresAt: { gte: new Date() }, type: "EMAIL" },
  });

  if (!verifyToken) {
    return NextResponse.json({ error: "Invalid or expired verification link." }, { status: 400 });
  }

  // Mark email as verified
  await prisma.user.update({
    where: { id: verifyToken.userId },
    data: { emailVerified: true },
  });

  // Mark token as used
  await prisma.verificationToken.update({
    where: { id: verifyToken.id },
    data: { usedAt: new Date() },
  });

  return NextResponse.json({ message: "Email verified successfully!" });
}
