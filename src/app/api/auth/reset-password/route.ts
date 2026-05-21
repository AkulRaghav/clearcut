// src/app/api/auth/reset-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashToken, validatePassword } from "@/lib/auth-utils";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  const { token, password } = await req.json();

  if (!token) return NextResponse.json({ error: "Reset token is required" }, { status: 400 });

  // Validate password strength
  const validation = validatePassword(password);
  if (!validation.valid) {
    return NextResponse.json({ error: validation.errors[0] }, { status: 400 });
  }

  // Find token
  const tokenHash = hashToken(token);
  const resetToken = await prisma.passwordResetToken.findFirst({
    where: { token: tokenHash, usedAt: null, expiresAt: { gte: new Date() } },
    include: { user: true },
  });

  if (!resetToken) {
    return NextResponse.json({ error: "Invalid or expired reset link. Please request a new one." }, { status: 400 });
  }

  // Update password
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.update({
    where: { id: resetToken.userId },
    data: { passwordHash },
  });

  // Mark token as used
  await prisma.passwordResetToken.update({
    where: { id: resetToken.id },
    data: { usedAt: new Date() },
  });

  return NextResponse.json({ message: "Password reset successfully. You can now log in." });
}
