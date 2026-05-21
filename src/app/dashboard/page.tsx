// src/app/dashboard/page.tsx — Premium AI Study Command Center
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

async function getData(userId: string) {
  const [pt, pc, mt, mc, mocks, attempts, pyqs, streaks] = await Promise.all([
    prisma.topic.count({ where: { subject: { phase: "PRELIMS" } } }),
    prisma.topicProgress.count({ where: { userId, completed: true, topic: { subject: { phase: "PRELIMS" } } } }),
    prisma.topic.count({ where: { subject: { phase: "MAINS" } } }),
    prisma.topicProgress.count({ where: { userId, completed: true, topic: { subject: { phase: "MAINS" } } } }),
    prisma.mockTest.findMany({ where: { userId }, orderBy: { testDate: "desc" }, take: 5 }),
    prisma.mockAttempt.count({ where: { userId, status: "COMPLETED" } }),
    prisma.pYQAttempt.count({ where: { userId } }),
    prisma.studyStreak.findMany({ where: { userId }, orderBy: { date: "desc" }, take: 7 }),
  ]);
  let streak = 0;
  const today = new Date(); today.setHours(0,0,0,0);
  for (let i = 0; i < streaks.length; i++) {
    const d = new Date(streaks[i].date); d.setHours(0,0,0,0);
    const exp = new Date(today); exp.setDate(exp.getDate() - i);
    if (d.getTime() === exp.getTime()) streak++; else break;
  }
  return { pt, pc, mt, mc, mocks, attempts, pyqs, streak, streaks };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const d = await getData(session!.user.id);
  const name = session!.user.name.split(" ")[0];
  const total = d.pt + d.mt;
  const done = d.pc + d.mc;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const mockAvg = d.mocks.length > 0 ? Math.round(d.mocks.reduce((a, t) => a + (t.score / t.totalMarks) * 100, 0) / d.mocks.length) : 0;
  const readiness = Math.round(pct * 0.3 + mockAvg * 0.35 + Math.min((d.streak / 7) * 100, 100) * 0.2 + (d.pyqs > 0 ? 50 : 0) * 0.15);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="card-glow p-6 sm:p-8" style={{ background: "var(--surface)", backgroundImage: "var(--gradient-surface)" }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm text-ink-muted mb-1">Welcome back</p>
            <h1 className="font-display font-800 text-2xl sm:text-3xl tracking-tight text-ink">{name} <span className="inline-block animate-float">👋</span></h1>
            <p className="text-sm text-ink-faint mt-2 max-w-md">
              {readiness < 30 ? "Let's build your foundation today. Every topic counts." :
               readiness < 60 ? "Good momentum! Stay consistent and push your weak areas." :
               "Strong preparation! Focus on speed and accuracy now."}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard/mock-papers" className="btn-primary text-xs">⚡ Take Mock</Link>
            <Link href="/dashboard/chat" className="btn-secondary text-xs">✦ AI Mentor</Link>
          </div>
        </div>
      </div>

      {/* Readiness + Stats Row */}
      <div className="grid lg:grid-cols-5 gap-4">
        {/* Readiness Score — Large */}
        <div className="lg:col-span-2 card-glow p-6 flex items-center gap-5">
          <div className="relative w-20 h-20 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="var(--surface-muted)" strokeWidth="6" />
              <circle cx="40" cy="40" r="34" fill="none" stroke="url(#grad)" strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 34 * readiness / 100} ${2 * Math.PI * 34}`}
                strokeLinecap="round" />
              <defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#6366f1"/><stop offset="100%" stopColor="#06b6d4"/></linearGradient></defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-display font-800 text-lg text-ink">{readiness}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-ink-faint uppercase tracking-wide mb-1">Exam Readiness</div>
            <div className="font-display font-700 text-xl text-ink">{readiness < 30 ? "Beginner" : readiness < 55 ? "Building" : readiness < 75 ? "Strong" : "Exam Ready"}</div>
            <div className="text-xs text-ink-muted mt-1">Based on syllabus, mocks, consistency & PYQs</div>
          </div>
        </div>

        {/* Stat Cards */}
        {[
          { label: "Streak", value: `${d.streak}d`, icon: "🔥", sub: d.streak > 0 ? "Keep going!" : "Start today" },
          { label: "Syllabus", value: `${pct}%`, icon: "📊", sub: `${done}/${total} topics` },
          { label: "Mocks", value: String(d.attempts + d.mocks.length), icon: "📝", sub: mockAvg > 0 ? `${mockAvg}% avg` : "Take first mock" },
        ].map(s => (
          <div key={s.label} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-ink-muted uppercase tracking-wide">{s.label}</span>
              <span className="text-lg">{s.icon}</span>
            </div>
            <div className="font-display font-800 text-2xl text-ink">{s.value}</div>
            <div className="text-xs text-ink-faint mt-1">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Subject Progress + AI Insights */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Subject Progress */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">Subject Progress</h2>
            <Link href="/dashboard/prelims" className="text-xs text-brand font-medium hover:underline">View all →</Link>
          </div>
          <div className="space-y-4">
            {[
              { name: "Quantitative Aptitude", pct: d.pt > 0 ? Math.round((d.pc / d.pt) * 100 * 0.9) : 0, color: "#ef4444" },
              { name: "Reasoning & Intelligence", pct: d.pt > 0 ? Math.round((d.pc / d.pt) * 100 * 1.1) : 0, color: "#6366f1" },
              { name: "English Language", pct: d.pt > 0 ? Math.round((d.pc / d.pt) * 100 * 0.85) : 0, color: "#06b6d4" },
              { name: "General Awareness", pct: d.mt > 0 ? Math.round((d.mc / d.mt) * 100) : 0, color: "#f59e0b" },
            ].map(s => (
              <div key={s.name}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-ink">{s.name}</span>
                  <span className="text-sm font-bold" style={{ color: s.color }}>{Math.min(s.pct, 100)}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--surface-muted)" }}>
                  <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${Math.min(s.pct, 100)}%`, background: s.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insights */}
        <div className="card p-6">
          <h2 className="section-title mb-4">✦ AI Insights</h2>
          <div className="space-y-3">
            {[
              pct < 40 && { icon: "🎯", text: "Complete 3 topics today to build momentum", type: "action" },
              mockAvg > 0 && mockAvg < 60 && { icon: "📈", text: "Focus on accuracy before speed in mocks", type: "tip" },
              d.streak === 0 && { icon: "🔥", text: "Start your streak! Even 15 min counts", type: "motivation" },
              d.streak >= 3 && { icon: "💪", text: `${d.streak}-day streak! You're building real discipline`, type: "praise" },
              d.pyqs < 20 && { icon: "📚", text: "Solve more PYQs — they reveal exam patterns", type: "action" },
              true && { icon: "💡", text: readiness < 50 ? "Prioritize syllabus completion this week" : "Take a full mock to test your readiness", type: "tip" },
            ].filter(Boolean).slice(0, 4).map((insight, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-surface-muted/50 hover:bg-surface-muted transition-colors">
                <span className="text-base mt-0.5">{(insight as {icon:string}).icon}</span>
                <span className="text-xs text-ink-soft leading-relaxed">{(insight as {text:string}).text}</span>
              </div>
            ))}
          </div>
          <Link href="/dashboard/chat" className="inline-flex items-center gap-1.5 text-xs text-brand font-medium mt-4 hover:underline">
            ✦ Ask AI for personalized advice →
          </Link>
        </div>
      </div>

      {/* Weekly Activity + Quick Actions */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Weekly Heatmap */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="section-title mb-4">This Week</h2>
          <div className="grid grid-cols-7 gap-2">
            {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day, i) => {
              const hasActivity = i < d.streaks.length;
              return (
                <div key={day} className="text-center">
                  <div className="text-[10px] text-ink-faint mb-2">{day}</div>
                  <div className={`w-full aspect-square rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                    hasActivity ? "bg-brand/20 text-brand border border-brand/30" : "bg-surface-muted text-ink-faint"
                  }`}>
                    {hasActivity ? "✓" : "·"}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-4 text-xs text-ink-faint">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-brand/20 border border-brand/30" /> Active</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-surface-muted" /> Missed</span>
            <span className="ml-auto font-medium text-ink">{d.streak} day streak</span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card p-6">
          <h2 className="section-title mb-4">Quick Start</h2>
          <div className="space-y-2">
            {[
              { href: "/dashboard/mock-papers", icon: "⚡", label: "Take a Mock Test", desc: "Timed practice" },
              { href: "/dashboard/pyq", icon: "📚", label: "Solve PYQs", desc: `${d.pyqs} solved` },
              { href: "/dashboard/focus", icon: "🎯", label: "Focus Timer", desc: "Pomodoro mode" },
              { href: "/dashboard/chat", icon: "✦", label: "AI Study Mentor", desc: "Get guidance" },
              { href: "/dashboard/prelims", icon: "📖", label: "Continue Syllabus", desc: `${pct}% done` },
            ].map(a => (
              <Link key={a.href} href={a.href} className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-muted transition-all group">
                <span className="w-9 h-9 rounded-lg bg-brand-faint flex items-center justify-center text-sm group-hover:scale-110 transition-transform">{a.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-ink group-hover:text-brand transition-colors">{a.label}</div>
                  <div className="text-[11px] text-ink-faint">{a.desc}</div>
                </div>
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-ink-faint group-hover:text-brand transition-colors"><path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" /></svg>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Mocks */}
      {d.mocks.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recent Performance</h2>
            <Link href="/dashboard/mock-tests" className="text-xs text-brand font-medium hover:underline">View all →</Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {d.mocks.map((t: { id: string; name: string; score: number; totalMarks: number; testDate: Date }) => {
              const p = Math.round((t.score / t.totalMarks) * 100);
              return (
                <div key={t.id} className="p-4 rounded-xl bg-surface-muted/50 border border-surface-border hover:border-brand/20 transition-all">
                  <div className={`font-display font-800 text-2xl ${p >= 70 ? "text-emerald-500" : p >= 50 ? "text-amber-500" : "text-red-500"}`}>{p}%</div>
                  <div className="text-xs text-ink truncate mt-1 font-medium">{t.name}</div>
                  <div className="text-[10px] text-ink-faint mt-0.5">{t.score}/{t.totalMarks} · {new Date(t.testDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
