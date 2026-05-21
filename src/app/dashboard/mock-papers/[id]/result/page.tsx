// src/app/dashboard/mock-papers/[id]/result/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ResultClient from "./ResultClient";

export const metadata = { title: "Test Result — ClearCut" };

export default async function ResultPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  return <ResultClient paperId={params.id} />;
}
