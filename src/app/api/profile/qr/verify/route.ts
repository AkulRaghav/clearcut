// src/app/api/profile/qr/verify/route.ts
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const SECRET = process.env.NEXTAUTH_SECRET || "clearcut-qr-secret";

export async function POST(req: NextRequest) {
  const { token } = await req.json();
  if (!token) return NextResponse.json({ error: "Token required" }, { status: 400 });

  // Verify signature
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return NextResponse.json({ error: "Invalid token format" }, { status: 400 });

  const expected = crypto.createHmac("sha256", SECRET).update(encoded).digest("base64url");
  if (signature !== expected) return NextResponse.json({ error: "Invalid or tampered QR code" }, { status: 403 });

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString());
    return NextResponse.json({ valid: true, profile: payload });
  } catch {
    return NextResponse.json({ error: "Failed to decode" }, { status: 400 });
  }
}
