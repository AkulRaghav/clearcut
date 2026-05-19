// src/app/api/mock-tests/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mapMockTest, RawMockTestRow } from "@/lib/db-helpers";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const phase = searchParams.get("phase");

  const tests = await prisma.mockTest.findMany({
    where: {
      userId: session.user.id,
      ...(phase ? { phase } : {}),
    },
    orderBy: { testDate: "asc" },
  });

  return NextResponse.json((tests as unknown as RawMockTestRow[]).map(mapMockTest));
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, testDate, score, totalMarks, notes, phase, subjectTag } =
    await req.json();

  if (!name || !testDate || score == null || !totalMarks) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (score > totalMarks) {
    return NextResponse.json(
      { error: "Score cannot exceed total marks" },
      { status: 400 }
    );
  }

  const test = await prisma.mockTest.create({
    data: {
      userId: session.user.id,
      name,
      testDate: new Date(testDate),
      score: parseFloat(score),
      totalMarks: parseFloat(totalMarks),
      notes: notes || null,
      phase: phase || "PRELIMS",
      subjectTag: subjectTag || null,
    },
  });

  return NextResponse.json({
    id: test.id,
    name: test.name,
    testDate: test.testDate.toISOString(),
    score: test.score,
    totalMarks: test.totalMarks,
    notes: test.notes,
    phase: test.phase,
    subjectTag: test.subjectTag,
    percentage: Math.round((test.score / test.totalMarks) * 100),
  });
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const test = await prisma.mockTest.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!test) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.mockTest.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
