// src/app/dashboard/mains/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mapSubject, RawSubjectRow } from "@/lib/db-helpers";
import MainsClient from "./MainsClient";

export const metadata = { title: "Mains — ClearCut" };

async function getMainsData(userId: string) {
  const subjects = await prisma.subject.findMany({
    where: { phase: "MAINS" },
    orderBy: { order: "asc" },
    include: {
      topics: {
        orderBy: { order: "asc" },
        include: {
          topicProgress: { where: { userId } },
        },
      },
    },
  });

  return (subjects as unknown as RawSubjectRow[]).map(mapSubject);
}

export default async function MainsPage() {
  const session = await getServerSession(authOptions);
  const subjects = await getMainsData(session!.user.id);
  return <MainsClient initialSubjects={subjects} />;
}
