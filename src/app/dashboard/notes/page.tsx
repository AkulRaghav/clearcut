import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import NotesClient from "./NotesClient";
export const metadata = { title: "AI Notes — ClearCut" };
export default async function Page() {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  return <NotesClient />;
}
