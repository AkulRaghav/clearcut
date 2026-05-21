// src/lib/ensure-user.ts
// Ensures the authenticated user exists in the database.
// This handles the case where the DB was reset but the JWT session is still valid.
import { prisma } from "./prisma";

export async function ensureUser(sessionUser: { id: string; email: string; name: string }) {
  const existing = await prisma.user.findUnique({ where: { id: sessionUser.id } });
  if (existing) return existing;

  // Try by email
  const byEmail = await prisma.user.findUnique({ where: { email: sessionUser.email } });
  if (byEmail) return byEmail;

  // User doesn't exist — create a placeholder (they'll need to reset password)
  // This prevents crashes when DB is reset but session persists
  const bcrypt = await import("bcryptjs");
  const tempHash = await bcrypt.hash("temp-" + Date.now(), 10);
  
  try {
    return await prisma.user.create({
      data: {
        id: sessionUser.id,
        email: sessionUser.email,
        name: sessionUser.name,
        passwordHash: tempHash,
      },
    });
  } catch {
    // If creation fails (e.g., race condition), try finding again
    return await prisma.user.findUnique({ where: { email: sessionUser.email } });
  }
}
