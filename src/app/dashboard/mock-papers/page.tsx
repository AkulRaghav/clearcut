// src/app/dashboard/mock-papers/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import MockPapersClient from "./MockPapersClient";

export const metadata = { title: "Mock Papers — ClearCut" };

export default async function MockPapersPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  return <MockPapersClient />;
}
