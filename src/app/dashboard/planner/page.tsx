// src/app/dashboard/planner/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import PlannerClient from "./PlannerClient";

export const metadata = { title: "AI Study Planner — ClearCut" };

export default async function PlannerPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  return <PlannerClient />;
}
