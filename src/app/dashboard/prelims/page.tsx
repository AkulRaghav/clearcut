// src/app/dashboard/prelims/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mapSubject, RawSubjectRow } from "@/lib/db-helpers";
import PrelimsClient from "./PrelimsClient";

export const metadata = { title: "Prelims — ClearCut" };

async function getPrelimsData(userId: string) {
  const subjects = await prisma.subject.findMany({
    where: { phase: "PRELIMS" },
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

export default async function PrelimsPage() {
  const session = await getServerSession(authOptions);
  const subjects = await getPrelimsData(session!.user.id);
  return <PrelimsClient initialSubjects={subjects} />;
}
