// src/app/layout.tsx
import type { Metadata } from "next";
import { DM_Sans, Sora } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/ui/SessionProvider";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ClearCut — SSC CGL Preparation",
  description:
    "Your focused, structured companion for SSC CGL exam preparation. Track syllabus, mock tests, and performance.",
  keywords: ["SSC CGL", "exam preparation", "mock tests", "syllabus tracker"],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  return (
    <html lang="en" className={`${dmSans.variable} ${sora.variable}`}>
      <body className="bg-surface-soft font-sans text-ink antialiased">
        <SessionProvider session={session}>{children}</SessionProvider>
      </body>
    </html>
  );
}
