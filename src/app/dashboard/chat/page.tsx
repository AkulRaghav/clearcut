// src/app/dashboard/chat/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ChatClient from "./ChatClient";

export const metadata = { title: "AI Assistant — ClearCut" };

export default async function ChatPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  return <ChatClient />;
}
