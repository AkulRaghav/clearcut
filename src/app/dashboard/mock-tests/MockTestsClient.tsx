"use client";
// src/app/dashboard/mock-tests/MockTestsClient.tsx
import { useState, useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, BarChart, Bar, Legend,
} from "recharts";
import { MockTestEntry } from "@/types";
import { format } from "date-fns";

interface SubjectOption { id: string; name: string; }

interface InitialData {
  tests: MockTestEntry[];
  preliSubjects: SubjectOption[];
  mainsSubjects: SubjectOption[];
}

const EMPTY_FORM = {
  name: "",
  testDate: new Date().toISOString().split("T")[0],
  score: "",
  totalMarks: "200",
  phase: "PRELIMS",
  subjectTag: "",
  notes: "",
};

type FormState = typeof EMPTY_FORM;

export default function MockTestsClient({ initialData }: { initialData: InitialData }) {
  const [tests, setTests] = useState<MockTestEntry[]>(initialData.tests);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activePhase, setActivePhase] = useState<"ALL" | "PRELIMS" | "MAINS">("ALL");
  const [deleting, setDeleting] = useState<string | null>(null);

  const allSubjects =
    form.phase === "PRELIMS" ? initialData.preliSubjects : initialData.mainsSubjects;

  const filteredTests = useMemo(
    () =>
      activePhase === "ALL"
        ? tests
        : tests.filter((t) => t.phase === activePhase),
    [tests, activePhase]
  );

  // Chart data
  const chartData = filteredTests.map((t) => ({
    name: t.name.length > 12 ? t.name.slice(0, 12) + "…" : t.name,
    fullName: t.name,
    score: t.percentage,
    date: format(new Date(t.testDate), "d MMM"),
  }));

  // Subject-wise breakdown (for bar chart)
  const subjectBreakdown = useMemo(() => {
    const map: Record<string, { total: number; count: number }> = {};
    filteredTests.forEach((t) => {
      if (t.subjectTag) {
        if (!map[t.subjectTag]) map[t.subjectTag] = { total: 0, count: 0 };
        map[t.subjectTag].total += t.percentage;
        map[t.subjectTag].count++;
      }
    });
    return Object.entries(map).map(([name, v]) => ({
      name: name.length > 14 ? name.slice(0, 14) + "…" : name,
      avg: Math.round(v.total / v.count),
    }));
  }, [filteredTests]);

  const avgScore =
    filteredTests.length > 0
      ? Math.round(filteredTests.reduce((a, t) => a + t.percentage, 0) / filteredTests.length)
      : 0;

  const bestScore = filteredTests.length > 0 ? Math.max(...filteredTests.map((t) => t.percentage)) : 0;
  const latestTrend =
    filteredTests.length >= 2
      ? filteredTests[filteredTests.length - 1].percentage -
        filteredTests[filteredTests.length - 2].percentage
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/mock-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          score: parseFloat(form.score),
          totalMarks: parseFloat(form.totalMarks),
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setTests((prev) => [...prev, data].sort((a, b) => new Date(a.testDate).getTime() - new Date(b.testDate).getTime()));
      setForm(EMPTY_FORM);
      setShowForm(false);
    } catch {
      setError("Failed to save test");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await fetch(`/api/mock-tests?id=${id}`, { method: "DELETE" });
      setTests((prev) => prev.filter((t) => t.id !== id));
    } finally {
      setDeleting(null);
    }
  };

  const pctColor = (p: number) =>
    p >= 70 ? "#16a34a" : p >= 50 ? "#d97706" : "#dc2626";
  const pctBg = (p: number) =>
    p >= 70 ? "#f0fdf4" : p >= 50 ? "#fffbeb" : "#fef2f2";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Mock Tests & Analytics</h1>
          <p className="text-ink-muted text-sm mt-1">
            Log every test. Track every point. Know exactly where you stand.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="btn-primary flex-shrink-0"
        >
          {showForm ? "Cancel" : "+ Add Test"}
        </button>
      </div>

      {/* Add Test Form */}
      {showForm && (
        <div className="card p-6 border-2 border-brand/20 animate-slide-up">
          <h2 className="font-display font-700 text-base text-ink mb-4">Log a Mock Test</h2>
          {error && (
            <div className="bg-danger-faint border border-danger/20 text-danger text-sm rounded-lg px-4 py-2.5 mb-4">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Test Name *</label>
              <input
                className="input"
                placeholder="e.g. SSC CGL Mock #14 — Pinnacle"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Date *</label>
              <input
                type="date"
                className="input"
                value={form.testDate}
                onChange={(e) => setForm({ ...form, testDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Phase</label>
              <select
                className="input"
                value={form.phase}
                onChange={(e) => setForm({ ...form, phase: e.target.value, subjectTag: "" })}
              >
                <option value="PRELIMS">Prelims (Tier I)</option>
                <option value="MAINS">Mains (Tier II)</option>
              </select>
            </div>
            <div>
              <label className="label">Score *</label>
              <input
                type="number"
                step="0.5"
                min="0"
                className="input"
                placeholder="e.g. 142.5"
                value={form.score}
                onChange={(e) => setForm({ ...form, score: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Total Marks *</label>
              <input
                type="number"
                step="0.5"
                min="1"
                className="input"
                placeholder="e.g. 200"
                value={form.totalMarks}
                onChange={(e) => setForm({ ...form, totalMarks: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Subject Focus (optional)</label>
              <select
                className="input"
                value={form.subjectTag}
                onChange={(e) => setForm({ ...form, subjectTag: e.target.value })}
              >
                <option value="">Full Test / Mixed</option>
                {allSubjects.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Notes</label>
              <textarea
                className="input resize-none"
                rows={2}
                placeholder="What went well? What needs work?"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2 flex gap-3 justify-end">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
                {saving ? "Saving…" : "Save Test"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Summary stats */}
      {tests.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Tests Logged", value: tests.length, sub: "total", color: "#1d4ed8" },
            { label: "Average Score", value: `${avgScore}%`, sub: "across all tests", color: avgScore >= 70 ? "#16a34a" : avgScore >= 50 ? "#d97706" : "#dc2626" },
            { label: "Best Score", value: `${bestScore}%`, sub: "personal best", color: "#7c3aed" },
            {
              label: "Latest Trend",
              value: latestTrend !== null ? `${latestTrend > 0 ? "+" : ""}${latestTrend}%` : "—",
              sub: "vs previous test",
              color: latestTrend !== null ? (latestTrend >= 0 ? "#16a34a" : "#dc2626") : "#94a3b8",
            },
          ].map((stat) => (
            <div key={stat.label} className="card p-4">
              <div className="text-xs text-ink-faint uppercase tracking-wide mb-1">{stat.label}</div>
              <div className="font-display font-700 text-2xl" style={{ color: stat.color }}>
                {stat.value}
              </div>
              <div className="text-xs text-ink-faint mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>
      )}

      {/* Phase filter */}
      {tests.length > 0 && (
        <div className="flex items-center gap-2">
          {(["ALL", "PRELIMS", "MAINS"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setActivePhase(p)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activePhase === p
                  ? "bg-brand text-white"
                  : "bg-surface-muted text-ink-muted hover:bg-surface-border"
              }`}
            >
              {p === "ALL" ? "All Tests" : p === "PRELIMS" ? "Prelims" : "Mains"}
            </button>
          ))}
          <span className="text-xs text-ink-faint ml-2">{filteredTests.length} tests</span>
        </div>
      )}

      {/* Charts */}
      {filteredTests.length >= 2 && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Score trend */}
          <div className="card p-5">
            <h3 className="font-display font-700 text-sm text-ink mb-4">Score Trend Over Time</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 4, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}
                  formatter={(v: number) => [`${v}%`, "Score"]}
                  labelFormatter={(_, p) => p?.[0]?.payload?.fullName ?? ""}
                />
                <ReferenceLine y={70} stroke="#16a34a" strokeDasharray="4 4" label={{ value: "70%", position: "right", fontSize: 10, fill: "#16a34a" }} />
                <ReferenceLine y={50} stroke="#d97706" strokeDasharray="4 4" label={{ value: "50%", position: "right", fontSize: 10, fill: "#d97706" }} />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#1d4ed8"
                  strokeWidth={2.5}
                  dot={{ fill: "#1d4ed8", r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2 text-xs text-ink-faint">
              <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-success inline-block" /> 70% target</span>
              <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-warning inline-block" /> 50% passing</span>
            </div>
          </div>

          {/* Subject-wise breakdown */}
          {subjectBreakdown.length >= 2 ? (
            <div className="card p-5">
              <h3 className="font-display font-700 text-sm text-ink mb-4">Avg Score by Subject</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={subjectBreakdown} margin={{ top: 4, right: 8, bottom: 4, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}
                    formatter={(v: number) => [`${v}%`, "Avg Score"]}
                  />
                  <Bar dataKey="avg" fill="#1d4ed8" radius={[4, 4, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="card p-5 flex flex-col items-center justify-center text-center">
              <div className="text-3xl mb-2">📊</div>
              <p className="text-sm font-medium text-ink mb-1">Subject Breakdown</p>
              <p className="text-xs text-ink-faint">Tag tests with a subject focus to see performance by subject here.</p>
            </div>
          )}
        </div>
      )}

      {/* Smart insights */}
      {filteredTests.length >= 3 && (
        <div className="card p-5">
          <h3 className="font-display font-700 text-sm text-ink mb-3">💡 Smart Insights</h3>
          <div className="space-y-2">
            {avgScore < 50 && (
              <div className="flex items-start gap-2 text-sm text-danger bg-danger-faint rounded-lg px-3 py-2">
                <span className="mt-0.5">⚠️</span>
                <span>Your average is below 50%. Focus on fundamentals — revisit the syllabus and solve more previous year questions.</span>
              </div>
            )}
            {avgScore >= 50 && avgScore < 70 && (
              <div className="flex items-start gap-2 text-sm text-warning bg-warning-faint rounded-lg px-3 py-2">
                <span className="mt-0.5">📈</span>
                <span>You&apos;re in the zone but need a push. Target your weakest subject first and aim for 70%+ in the next 5 tests.</span>
              </div>
            )}
            {avgScore >= 70 && (
              <div className="flex items-start gap-2 text-sm text-success bg-success-faint rounded-lg px-3 py-2">
                <span className="mt-0.5">🎯</span>
                <span>Excellent! You&apos;re consistently above 70%. Now focus on accuracy under time pressure and eliminate negative marking.</span>
              </div>
            )}
            {latestTrend !== null && latestTrend < -5 && (
              <div className="flex items-start gap-2 text-sm text-danger bg-danger-faint rounded-lg px-3 py-2">
                <span className="mt-0.5">📉</span>
                <span>Your score dropped by {Math.abs(latestTrend)}% in the last test. Review what went wrong and don&apos;t let it become a trend.</span>
              </div>
            )}
            {latestTrend !== null && latestTrend >= 5 && (
              <div className="flex items-start gap-2 text-sm text-success bg-success-faint rounded-lg px-3 py-2">
                <span className="mt-0.5">🚀</span>
                <span>Your score improved by {latestTrend}% in the last test! Keep up the momentum and maintain consistency.</span>
              </div>
            )}
            {subjectBreakdown.length > 0 && (
              (() => {
                const worst = subjectBreakdown.sort((a, b) => a.avg - b.avg)[0];
                if (worst && worst.avg < 60) {
                  return (
                    <div className="flex items-start gap-2 text-sm text-ink-soft bg-surface-muted rounded-lg px-3 py-2">
                      <span className="mt-0.5">🎯</span>
                      <span>Your weakest area is <strong>{worst.name}</strong> ({worst.avg}% avg). Dedicate extra time to this subject this week.</span>
                    </div>
                  );
                }
                return null;
              })()
            )}
          </div>
        </div>
      )}

      {/* Test list */}
      {tests.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">📝</div>
          <h3 className="font-display font-700 text-lg text-ink mb-2">No tests logged yet</h3>
          <p className="text-sm text-ink-muted mb-6">
            Start logging your mock tests to track progress and get performance insights.
          </p>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            Log your first test
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-surface-border flex items-center justify-between">
            <h3 className="font-display font-700 text-sm text-ink">All Tests</h3>
            <span className="text-xs text-ink-faint">{filteredTests.length} entries</span>
          </div>
          <div className="divide-y divide-surface-border">
            {[...filteredTests].reverse().map((test) => (
              <div key={test.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-soft transition-colors">
                {/* Score badge */}
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 font-display font-700 text-sm"
                  style={{ background: pctBg(test.percentage), color: pctColor(test.percentage) }}
                >
                  {test.percentage}%
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-ink truncate">{test.name}</div>
                  <div className="text-xs text-ink-faint mt-0.5 flex items-center gap-2 flex-wrap">
                    <span>{format(new Date(test.testDate), "d MMM yyyy")}</span>
                    <span>·</span>
                    <span>{test.score}/{test.totalMarks} marks</span>
                    {test.subjectTag && (
                      <>
                        <span>·</span>
                        <span className="text-ink-soft">{test.subjectTag}</span>
                      </>
                    )}
                  </div>
                  {test.notes && (
                    <div className="text-xs text-ink-faint mt-1 italic truncate">{test.notes}</div>
                  )}
                </div>

                <span
                  className={`badge text-[10px] flex-shrink-0 ${
                    test.phase === "PRELIMS"
                      ? "bg-brand-faint text-brand"
                      : "bg-violet-50 text-violet-700"
                  }`}
                >
                  {test.phase}
                </span>

                <button
                  onClick={() => handleDelete(test.id)}
                  disabled={deleting === test.id}
                  className="p-1.5 rounded-lg text-ink-faint hover:text-danger hover:bg-danger-faint transition-colors disabled:opacity-40"
                  title="Delete test"
                >
                  {deleting === test.id ? (
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
