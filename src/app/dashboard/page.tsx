// src/app/dashboard/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

async function getDashboardData(userId: string) {
  const [
    preliTopics,
    preliComplete,
    mainsTopics,
    mainsComplete,
    recentTests,
    totalTests,
  ] = await Promise.all([
    prisma.topic.count({ where: { subject: { phase: "PRELIMS" } } }),
    prisma.topicProgress.count({
      where: { userId, completed: true, topic: { subject: { phase: "PRELIMS" } } },
    }),
    prisma.topic.count({ where: { subject: { phase: "MAINS" } } }),
    prisma.topicProgress.count({
      where: { userId, completed: true, topic: { subject: { phase: "MAINS" } } },
    }),
    prisma.mockTest.findMany({
      where: { userId },
      orderBy: { testDate: "desc" },
      take: 5,
    }),
    prisma.mockTest.count({ where: { userId } }),
  ]);

  return {
    preliTopics,
    preliComplete,
    mainsTopics,
    mainsComplete,
    recentTests,
    totalTests,
  };
}

function ProgressRing({
  percent,
  size = 80,
  stroke = 6,
  color = "#1d4ed8",
}: {
  percent: number;
  size?: number;
  stroke?: number;
  color?: string;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (percent / 100) * circ;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 1s ease" }}
      />
    </svg>
  );
}

const MOTIVATIONAL = [
  "Every topic you complete is one less obstacle between you and your rank.",
  "The exam doesn't care about your intentions. Your preparation does.",
  "Small daily improvements compound into massive results on exam day.",
  "ClearCut your path. One topic at a time.",
  "Discipline is choosing what you want most over what you want now.",
];

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const data = await getDashboardData(session!.user.id);

  const preliPct = data.preliTopics
    ? Math.round((data.preliComplete / data.preliTopics) * 100)
    : 0;
  const mainsPct = data.mainsTopics
    ? Math.round((data.mainsComplete / data.mainsTopics) * 100)
    : 0;
  const quote = MOTIVATIONAL[Math.floor(Math.random() * MOTIVATIONAL.length)];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            Welcome back, {session!.user.name.split(" ")[0]} 👋
          </h1>
          <p className="text-ink-muted text-sm mt-1">{quote}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/prelims" className="btn-primary">
            Continue Prelims
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Prelims Topics Done",
            value: `${data.preliComplete}/${data.preliTopics}`,
            pct: preliPct,
            color: "#1d4ed8",
            href: "/dashboard/prelims",
          },
          {
            label: "Mains Topics Done",
            value: `${data.mainsComplete}/${data.mainsTopics}`,
            pct: mainsPct,
            color: "#7c3aed",
            href: "/dashboard/mains",
          },
          {
            label: "Mock Tests Logged",
            value: String(data.totalTests),
            pct: null,
            color: "#059669",
            href: "/dashboard/mock-tests",
          },
          {
            label: "Overall Progress",
            value: `${Math.round(((data.preliComplete + data.mainsComplete) / (data.preliTopics + data.mainsTopics)) * 100)}%`,
            pct: Math.round(
              ((data.preliComplete + data.mainsComplete) /
                (data.preliTopics + data.mainsTopics)) *
                100
            ),
            color: "#0891b2",
            href: "/dashboard",
          },
        ].map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="card p-5 hover:shadow-card-hover transition-shadow group"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-ink-muted mb-1 uppercase tracking-wide">
                  {stat.label}
                </div>
                <div className="font-display font-700 text-2xl text-ink">
                  {stat.value}
                </div>
                {stat.pct !== null && (
                  <div className="mt-3">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${stat.pct}%`,
                          backgroundColor: stat.color,
                        }}
                      />
                    </div>
                    <div className="text-xs text-ink-faint mt-1">{stat.pct}% complete</div>
                  </div>
                )}
              </div>
              {stat.pct !== null && (
                <div className="ml-3 flex-shrink-0 relative">
                  <ProgressRing percent={stat.pct} size={52} stroke={5} color={stat.color} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[10px] font-bold" style={{ color: stat.color }}>
                      {stat.pct}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Two column */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Phase cards */}
        <div className="card p-6">
          <h2 className="section-title mb-4">Exam Phases</h2>
          <div className="space-y-3">
            <Link
              href="/dashboard/prelims"
              className="flex items-center justify-between p-4 rounded-xl bg-brand-faint border border-brand/10 hover:border-brand/30 transition-colors group"
            >
              <div>
                <div className="font-display font-700 text-brand text-sm">Tier I — Prelims</div>
                <div className="text-xs text-ink-muted mt-0.5">
                  {data.preliComplete} of {data.preliTopics} topics done · {preliPct}%
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-ink-faint">
                  <span>100 Qs · 200 Marks · 60 min</span>
                </div>
              </div>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-brand group-hover:translate-x-1 transition-transform">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </Link>
            <Link
              href="/dashboard/mains"
              className="flex items-center justify-between p-4 rounded-xl bg-violet-50 border border-violet-100 hover:border-violet-300 transition-colors group"
            >
              <div>
                <div className="font-display font-700 text-violet-700 text-sm">Tier II — Mains</div>
                <div className="text-xs text-ink-muted mt-0.5">
                  {data.mainsComplete} of {data.mainsTopics} topics done · {mainsPct}%
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-ink-faint">
                  <span>Multiple papers · Descriptive + Objective</span>
                </div>
              </div>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-violet-600 group-hover:translate-x-1 transition-transform">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Recent tests */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recent Mock Tests</h2>
            <Link href="/dashboard/mock-tests" className="text-xs text-brand font-medium hover:underline">
              View all
            </Link>
          </div>
          {data.recentTests.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-3xl mb-2">📝</div>
              <p className="text-sm text-ink-muted">No mock tests logged yet.</p>
              <Link href="/dashboard/mock-tests" className="text-xs text-brand font-medium mt-1 inline-block hover:underline">
                Add your first test →
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.recentTests.map((test: { id: string; name: string; score: number; totalMarks: number; testDate: Date; phase: string }) => {
                const pct = Math.round((test.score / test.totalMarks) * 100);
                return (
                  <div key={test.id} className="flex items-center gap-3 p-3 rounded-lg bg-surface-soft">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold"
                      style={{
                        background:
                          pct >= 70 ? "#f0fdf4" : pct >= 50 ? "#fffbeb" : "#fef2f2",
                        color: pct >= 70 ? "#16a34a" : pct >= 50 ? "#d97706" : "#dc2626",
                      }}
                    >
                      {pct}%
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-ink truncate">{test.name}</div>
                      <div className="text-xs text-ink-faint">
                        {test.score}/{test.totalMarks} ·{" "}
                        {new Date(test.testDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </div>
                    </div>
                    <span
                      className={`badge text-[10px] ${
                        test.phase === "PRELIMS"
                          ? "bg-brand-faint text-brand"
                          : "bg-violet-50 text-violet-700"
                      }`}
                    >
                      {test.phase}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Exam pattern quick ref */}
      <div className="card p-6">
        <h2 className="section-title mb-4">SSC CGL Exam Pattern — Quick Reference</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="badge bg-brand-faint text-brand">Tier I — Prelims</span>
              <span className="text-xs text-ink-faint">Computer Based Test</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border">
                  <th className="text-left py-1.5 text-xs font-semibold text-ink-muted">Subject</th>
                  <th className="text-right py-1.5 text-xs font-semibold text-ink-muted">Qs</th>
                  <th className="text-right py-1.5 text-xs font-semibold text-ink-muted">Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {[
                  ["General Intelligence & Reasoning", 25, 50],
                  ["General Awareness", 25, 50],
                  ["Quantitative Aptitude", 25, 50],
                  ["English Language", 25, 50],
                ].map(([s, q, m]) => (
                  <tr key={String(s)}>
                    <td className="py-1.5 text-ink-soft">{s}</td>
                    <td className="py-1.5 text-right text-ink-muted">{q}</td>
                    <td className="py-1.5 text-right font-medium text-ink">{m}</td>
                  </tr>
                ))}
                <tr className="font-semibold bg-surface-soft">
                  <td className="py-1.5 text-ink">Total</td>
                  <td className="py-1.5 text-right">100</td>
                  <td className="py-1.5 text-right text-brand">200</td>
                </tr>
              </tbody>
            </table>
            <p className="text-xs text-ink-faint mt-2">⏱ 60 minutes · Negative marking: −0.50/wrong</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="badge bg-violet-50 text-violet-700">Tier II — Mains</span>
              <span className="text-xs text-ink-faint">Computer Based Test</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border">
                  <th className="text-left py-1.5 text-xs font-semibold text-ink-muted">Paper</th>
                  <th className="text-right py-1.5 text-xs font-semibold text-ink-muted">Qs</th>
                  <th className="text-right py-1.5 text-xs font-semibold text-ink-muted">Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {[
                  ["Mathematical Abilities", 30, 90],
                  ["Reasoning & GI", 30, 90],
                  ["English Language", 45, 135],
                  ["General Awareness", 25, 75],
                  ["Computer Knowledge", 20, 60],
                ].map(([s, q, m]) => (
                  <tr key={String(s)}>
                    <td className="py-1.5 text-ink-soft">{s}</td>
                    <td className="py-1.5 text-right text-ink-muted">{q}</td>
                    <td className="py-1.5 text-right font-medium text-ink">{m}</td>
                  </tr>
                ))}
                <tr className="font-semibold bg-surface-soft">
                  <td className="py-1.5 text-ink">Total</td>
                  <td className="py-1.5 text-right">150</td>
                  <td className="py-1.5 text-right text-violet-700">450</td>
                </tr>
              </tbody>
            </table>
            <p className="text-xs text-ink-faint mt-2">⏱ 2 hours 15 min · Negative: −1/wrong (Maths), −0.25 (others)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
