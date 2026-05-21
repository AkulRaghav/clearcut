// src/app/layout.tsx
import type { Metadata } from "next";
import { DM_Sans, Sora } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/ui/SessionProvider";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Toaster } from "@/components/ui/Toaster";
import { LocaleProvider } from "@/components/ui/LocaleProvider";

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
    "Your AI-powered companion for SSC CGL exam preparation. Track syllabus, take mock tests, solve PYQs, and get personalized recommendations.",
  keywords: ["SSC CGL", "exam preparation", "mock tests", "syllabus tracker", "AI tutor", "PYQ"],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  return (
    <html lang="en" className={`${dmSans.variable} ${sora.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.theme==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}` }} />
      </head>
      <body className="bg-surface-soft font-sans text-ink antialiased">
        <SessionProvider session={session}>
          <LocaleProvider>
            {children}
            <Toaster />
          </LocaleProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
