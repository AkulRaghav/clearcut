// src/app/dashboard/mock-tests/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mapMockTest, RawMockTestRow } from "@/lib/db-helpers";
import MockTestsClient from "./MockTestsClient";

export const metadata = { title: "Mock Tests — ClearCut" };

async function getData(userId: string) {
  const [tests, preliSubjects, mainsSubjects] = await Promise.all([
    prisma.mockTest.findMany({
      where: { userId },
      orderBy: { testDate: "asc" },
    }),
    prisma.subject.findMany({
      where: { phase: "PRELIMS" },
      select: { id: true, name: true },
      orderBy: { order: "asc" },
    }),
    prisma.subject.findMany({
      where: { phase: "MAINS" },
      select: { id: true, name: true },
      orderBy: { order: "asc" },
    }),
  ]);

  return {
    tests: (tests as unknown as RawMockTestRow[]).map(mapMockTest),
    preliSubjects,
    mainsSubjects,
  };
}

export default async function MockTestsPage() {
  const session = await getServerSession(authOptions);
  const data = await getData(session!.user.id);
  return <MockTestsClient initialData={data} />;
}
