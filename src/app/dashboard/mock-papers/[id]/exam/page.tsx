// src/app/dashboard/mock-papers/[id]/exam/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ExamClient from "./ExamClient";

export const metadata = { title: "Exam — ClearCut" };

export default async function ExamPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  return <ExamClient paperId={params.id} />;
}
