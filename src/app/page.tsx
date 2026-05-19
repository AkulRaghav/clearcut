// src/app/page.tsx
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e3a5f] to-[#1d4ed8] flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-light flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
          <span className="font-display font-700 text-white text-lg tracking-tight">ClearCut</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-blue-200 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-white/10">
            Sign in
          </Link>
          <Link href="/signup" className="text-sm bg-white text-brand font-semibold px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20">
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-8 text-sm text-blue-200">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Built specifically for SSC CGL 2024–25
        </div>

        <h1 className="font-display font-800 text-5xl sm:text-6xl md:text-7xl text-white tracking-tight leading-[1.05] max-w-4xl text-balance mb-6">
          Your focused path to{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-300">
            SSC CGL success
          </span>
        </h1>

        <p className="text-blue-200 text-lg sm:text-xl max-w-2xl mb-10 leading-relaxed">
          Track your syllabus completion, log mock test scores, and visualize your progress — 
          all in one clean, focused platform designed for serious aspirants.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup" className="bg-white text-brand font-semibold text-base px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors shadow-lg shadow-brand/30">
            Start Preparing Free
          </Link>
          <Link href="/login" className="bg-white/10 border border-white/20 text-white font-semibold text-base px-8 py-3.5 rounded-xl hover:bg-white/20 transition-colors backdrop-blur-sm">
            Sign In
          </Link>
        </div>
      </section>

      {/* Feature grid */}
      <section className="max-w-6xl mx-auto w-full px-6 pb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: "✅", label: "Syllabus Tracker", desc: "Mark topics done for Prelims & Mains" },
            { icon: "📊", label: "Score Analytics", desc: "Visualize mock test performance" },
            { icon: "📝", label: "Mock Test Log", desc: "Record every test with notes" },
            { icon: "🎯", label: "Smart Insights", desc: "Know what to focus on next" },
          ].map((f) => (
            <div key={f.label} className="bg-white/8 border border-white/12 rounded-xl p-5 backdrop-blur-sm">
              <div className="text-2xl mb-3">{f.icon}</div>
              <div className="font-display font-700 text-white text-sm mb-1">{f.label}</div>
              <div className="text-blue-300 text-xs leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center text-blue-400/60 text-xs pb-8">
        ClearCut · SSC CGL Preparation Platform · All progress saved securely
      </footer>
    </main>
  );
}
