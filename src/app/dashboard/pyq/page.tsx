// src/app/dashboard/pyq/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import PYQClient from "./PYQClient";

export const metadata = { title: "Previous Year Questions — ClearCut" };

export default async function PYQPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  return <PYQClient />;
}
