// src/app/dashboard/focus/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import FocusClient from "./FocusClient";

export const metadata = { title: "Focus Timer — ClearCut" };

export default async function FocusPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  return <FocusClient />;
}
