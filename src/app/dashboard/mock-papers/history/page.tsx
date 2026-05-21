// src/app/dashboard/mock-papers/history/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import HistoryClient from "./HistoryClient";

export const metadata = { title: "Attempt History — ClearCut" };

export default async function HistoryPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  return <HistoryClient />;
}
