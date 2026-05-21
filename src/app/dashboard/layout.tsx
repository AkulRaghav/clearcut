// src/app/dashboard/layout.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppShell from "@/components/ui/AppShell";
import FloatingChatButton from "@/components/ui/FloatingChatButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <>
      <AppShell user={session.user}>{children}</AppShell>
      <FloatingChatButton />
    </>
  );
}
