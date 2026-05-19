// src/app/dashboard/profile/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ProfileClient from "./ProfileClient";

export const metadata = { title: "Profile — ClearCut" };

async function getProfileData(userId: string) {
  const [user, preliDone, mainsDone, totalTests, preliTotal, mainsTotal] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, createdAt: true },
    }),
    prisma.topicProgress.count({
      where: { userId, completed: true, topic: { subject: { phase: "PRELIMS" } } },
    }),
    prisma.topicProgress.count({
      where: { userId, completed: true, topic: { subject: { phase: "MAINS" } } },
    }),
    prisma.mockTest.count({ where: { userId } }),
    prisma.topic.count({ where: { subject: { phase: "PRELIMS" } } }),
    prisma.topic.count({ where: { subject: { phase: "MAINS" } } }),
  ]);

  return {
    user: {
      ...user!,
      createdAt: user!.createdAt.toISOString(),
    },
    stats: {
      preliDone,
      mainsDone,
      totalTests,
      preliTotal,
      mainsTotal,
    },
  };
}

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const data = await getProfileData(session!.user.id);
  return <ProfileClient data={data} />;
}
