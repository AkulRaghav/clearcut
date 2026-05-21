"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { format } from "date-fns";

interface Attempt {
  id: string; paperId: string; paperTitle: string; category: string; difficulty: string;
  score: number; totalMarks: number; percentage: number;
  correct: number; incorrect: number; unanswered: number; totalQuestions: number;
  timeTaken: number | null; duration: number; completedAt: string; startedAt: string;
}

const CATEGORIES = ["ALL", "FULL_LENGTH", "QUANT", "REASONING", "ENGLISH", "GK"];
const DIFFICULTIES = ["ALL", "EASY", "MEDIUM", "HARD"];

export default function HistoryClient() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [stats, setStats] = useState({ totalAttempts: 0, avgScore: 0, bestScore: 0, totalTime: 0 });
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("ALL");
  const [difficulty, setDifficulty] = useState("ALL");

  useEffect(() => { fetchHistory(); }, [category, difficulty]);

  async function fetchHistory() {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== "ALL") params.set("category", category);
    if (difficulty !== "ALL") params.set("difficulty", difficulty);
    const res = await fetch(`/api/mock-papers/history?${params}`);
    const data = await res.json();
    setAttempts(data.attempts || []);
    setStats(data.stats || { totalAttempts: 0, avgScore: 0, bestScore: 0, totalTime: 0 });
    setLoading(false);
  }

  const formatTime = (s: number | null) => {
    if (!s) return "—";
    const m = Math.floor(s / 60); const sec = s % 60;
    return `${m}m ${sec}s`;
  };

  const pctColor = (p: number) => p >= 70 ? "text-success" : p >= 50 ? "text-warning" : "text-danger";
  const pctBg = (p: number) => p >= 70 ? "bg-success-faint" : p >= 50 ? "bg-warning-faint" : "bg-danger-faint";

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Attempt History</h1>
          <p className="text-ink-muted text-sm mt-1">Review your solved papers and track improvement over time.</p>
        </div>
        <Link href="/dashboard/mock-papers" className="btn-primary text-xs">← Back to Papers</Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 text-center">
          <div className="font-display font-700 text-2xl text-brand">{stats.totalAttempts}</div>
          <div className="text-[10px] text-ink-faint uppercase">Tests Taken</div>
        </div>
        <div className="card p-4 text-center">
          <div className={`font-display font-700 text-2xl ${pctColor(stats.avgScore)}`}>{stats.avgScore}%</div>
          <div className="text-[10px] text-ink-faint uppercase">Avg Score</div>
        </div>
        <div className="card p-4 text-center">
          <div className="font-display font-700 text-2xl text-violet-600">{stats.bestScore}%</div>
          <div className="text-[10px] text-ink-faint uppercase">Best Score</div>
        </div>
        <div className="card p-4 text-center">
          <div className="font-display font-700 text-2xl text-ink">{formatTime(stats.totalTime)}</div>
          <div className="text-[10px] text-ink-faint uppercase">Total Time</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="toggle-group">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)} className={`toggle-pill ${category === c ? "active" : ""}`}>
              {c === "ALL" ? "All" : c === "FULL_LENGTH" ? "Full" : c}
            </button>
          ))}
        </div>
        <div className="toggle-group">
          {DIFFICULTIES.map(d => (
            <button key={d} onClick={() => setDifficulty(d)} className={`toggle-pill ${difficulty === d ? "active" : ""}`}>
              {d === "ALL" ? "All" : d}
            </button>
          ))}
        </div>
      </div>

      {/* Attempts list */}
      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="card p-5 animate-pulse"><div className="h-4 bg-surface-muted rounded w-1/2 mb-2" /><div className="h-3 bg-surface-muted rounded w-1/3" /></div>)}</div>
      ) : attempts.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-4xl mb-3">📋</div>
          <h3 className="font-display font-700 text-lg text-ink mb-2">No attempts yet</h3>
          <p className="text-sm text-ink-muted mb-4">Complete a mock test to see your history here.</p>
          <Link href="/dashboard/mock-papers" className="btn-primary">Take a Mock Test</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {attempts.map(a => (
            <Link key={a.id} href={`/dashboard/mock-papers/${a.paperId}/result?attemptId=${a.id}`} className="card p-4 flex items-center gap-4 hover:shadow-card-hover transition-shadow group">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center font-display font-700 text-lg ${pctBg(a.percentage)} ${pctColor(a.percentage)}`}>
                {a.percentage}%
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-ink truncate group-hover:text-brand transition-colors">{a.paperTitle}</div>
                <div className="text-xs text-ink-faint mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                  <span>{format(new Date(a.completedAt), "d MMM yyyy, h:mm a")}</span>
                  <span>✓{a.correct} ✗{a.incorrect} ○{a.unanswered}</span>
                  <span>⏱ {formatTime(a.timeTaken)}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`badge text-[10px] ${a.difficulty === "EASY" ? "bg-success-faint text-success" : a.difficulty === "HARD" ? "bg-danger-faint text-danger" : "bg-warning-faint text-warning"}`}>{a.difficulty}</span>
                <span className="badge text-[10px] bg-surface-muted text-ink-muted">{a.category}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
