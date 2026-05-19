// src/app/api/subjects/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mapSubject, RawSubjectRow } from "@/lib/db-helpers";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const phase = searchParams.get("phase") || "PRELIMS";

  const subjects = await prisma.subject.findMany({
    where: { phase },
    orderBy: { order: "asc" },
    include: {
      topics: {
        orderBy: { order: "asc" },
        include: {
          topicProgress: {
            where: { userId: session.user.id },
          },
        },
      },
    },
  });

  return NextResponse.json((subjects as unknown as RawSubjectRow[]).map(mapSubject));
}
