// src/app/signup/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import SignupForm from "./SignupForm";

export const metadata = { title: "Create Account — ClearCut" };

export default async function SignupPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");
  return <SignupForm />;
}
