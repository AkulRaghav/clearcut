// src/app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateToken, hashToken, validateEmail } from "@/lib/auth-utils";
import { sendPasswordResetEmail } from "@/lib/services/email";

export async function POST(req: NextRequest) {
  const { email } = await req.json();

  if (!email || !validateEmail(email)) {
    return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

  // Always return success to prevent email enumeration
  if (!user) {
    return NextResponse.json({ message: "If an account exists with this email, a reset link has been sent." });
  }

  // Rate limit: max 3 reset requests per hour
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentTokens = await prisma.passwordResetToken.count({
    where: { userId: user.id, createdAt: { gte: oneHourAgo } },
  });
  if (recentTokens >= 3) {
    return NextResponse.json({ message: "If an account exists with this email, a reset link has been sent." });
  }

  // Invalidate old tokens
  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, usedAt: null },
    data: { usedAt: new Date() },
  });

  // Generate new token
  const token = generateToken();
  const tokenHash = hashToken(token);

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      token: tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    },
  });

  // Send email
  await sendPasswordResetEmail(user.email, user.name, token);

  return NextResponse.json({ message: "If an account exists with this email, a reset link has been sent." });
}
