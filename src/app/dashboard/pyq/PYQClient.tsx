"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { PYQData } from "@/types";

const SUBJECTS = ["General Intelligence & Reasoning", "General Awareness", "Quantitative Aptitude", "English Language"];
const YEARS = [2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017];
const STATUSES = ["ALL", "UNSOLVED", "SOLVED", "REVISION", "IMPORTANT"];
const MODES = [
  { value: "", label: "All Questions" },
  { value: "unseen", label: "Unseen Only" },
];

export default function PYQClient() {
  const [questions, setQuestions] = useState<PYQData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const [subject, setSubject] = useState("");
  const [year, setYear] = useState<number | null>(null);
  const [status, setStatus] = useState("ALL");
  const [difficulty, setDifficulty] = useState("ALL");
  const [phase, setPhase] = useState("PRELIMS");
  const [mode, setMode] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const observerRef = useRef<HTMLDivElement>(null);

  // Reset and fetch on filter change
  useEffect(() => {
    setQuestions([]);
    setPage(1);
    setHasMore(true);
    fetchQuestions(1, true);
    fetchStats();
  }, [subject, year, status, difficulty, phase, mode, search]);

  // Infinite scroll observer
  const lastElementRef = useCallback((node: HTMLDivElement | null) => {
    if (loadingMore) return;
    if (observerRef.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        loadMore();
      }
    });
    if (node) observer.observe(node);
  }, [loadingMore, hasMore, loading]);

  async function fetchQuestions(p: number, reset: boolean) {
    if (reset) setLoading(true); else setLoadingMore(true);
    const params = new URLSearchParams({ phase, page: String(p), limit: "20" });
    if (subject) params.set("subject", subject);
    if (year) params.set("year", String(year));
    if (status !== "ALL") params.set("status", status);
    if (difficulty !== "ALL") params.set("difficulty", difficulty);
    if (mode) params.set("mode", mode);
    if (search) params.set("search", search);

    const res = await fetch(`/api/pyq?${params}`);
    const data = await res.json();

    if (reset) {
      setQuestions(data.questions || []);
    } else {
      setQuestions(prev => [...prev, ...(data.questions || [])]);
    }
    setTotal(data.pagination?.total || 0);
    setHasMore(data.pagination?.hasMore || false);
    setPage(p);
    setLoading(false);
    setLoadingMore(false);
  }

  function loadMore() {
    if (hasMore && !loadingMore) fetchQuestions(page + 1, false);
  }

  async function fetchStats() {
    const res = await fetch(`/api/pyq/stats?phase=${phase}`);
    if (res.ok) setStats(await res.json());
  }

  function handleSearch() { setSearch(searchInput); }

  async function handleAttempt(pyqId: string, selectedAns: string) {
    const res = await fetch("/api/pyq/attempt", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pyqId, selectedAns }) });
    const result = await res.json();
    setQuestions(prev => prev.map(p => p.id === pyqId ? { ...p, userAnswer: selectedAns, userStatus: "SOLVED" } : p));
    setExpandedId(pyqId);
    return result;
  }

  async function markStatus(pyqId: string, newStatus: string) {
    await fetch("/api/pyq/attempt", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pyqId, selectedAns: null, status: newStatus }) });
    setQuestions(prev => prev.map(p => p.id === pyqId ? { ...p, userStatus: newStatus } : p));
  }

  const statusColor: Record<string, string> = { SOLVED: "bg-success-faint text-success", UNSOLVED: "bg-surface-muted text-ink-muted", REVISION: "bg-warning-faint text-warning", IMPORTANT: "bg-brand-faint text-brand" };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Previous Year Questions</h1>
          <p className="text-ink-muted text-sm mt-1">
            {total > 0 ? `${total} questions available` : "Loading..."} · Solve, track, and master PYQs.
          </p>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: "Total", value: (stats as {totalPYQs:number}).totalPYQs, color: "text-ink" },
            { label: "Solved", value: (stats as {solved:number}).solved, color: "text-success" },
            { label: "Accuracy", value: `${(stats as {accuracy:number}).accuracy}%`, color: "text-brand" },
            { label: "Revision", value: (stats as {revision:number}).revision, color: "text-warning" },
            { label: "Important", value: (stats as {important:number}).important, color: "text-violet-600" },
          ].map(s => (
            <div key={s.label} className="card p-3 text-center">
              <div className={`font-display font-700 text-xl ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-ink-faint uppercase tracking-wide">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <div className="toggle-group">
            {["PRELIMS", "MAINS"].map(p => (
              <button key={p} onClick={() => setPhase(p)} className={`toggle-pill ${phase === p ? "active" : ""}`}>{p === "PRELIMS" ? "Prelims" : "Mains"}</button>
            ))}
          </div>
          <select className="input w-auto text-xs py-1.5" value={year || ""} onChange={e => setYear(e.target.value ? parseInt(e.target.value) : null)}>
            <option value="">All Years</option>
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <select className="input w-auto text-xs py-1.5" value={subject} onChange={e => setSubject(e.target.value)}>
            <option value="">All Subjects</option>
            {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input w-auto text-xs py-1.5" value={mode} onChange={e => setMode(e.target.value)}>
            {MODES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          <div className="toggle-group">
            {STATUSES.map(s => (
              <button key={s} onClick={() => setStatus(s)} className={`toggle-pill ${status === s ? "active" : ""}`}>{s === "ALL" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}</button>
            ))}
          </div>
          <div className="flex-1 flex gap-1">
            <input className="input text-xs py-1.5 flex-1" placeholder="Search questions..." value={searchInput} onChange={e => setSearchInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSearch()} />
            <button onClick={handleSearch} className="btn-secondary text-xs px-3 py-1.5">Search</button>
          </div>
        </div>
      </div>

      {/* Questions */}
      {loading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="card p-5 animate-pulse"><div className="h-4 bg-surface-muted rounded w-3/4 mb-3" /><div className="h-3 bg-surface-muted rounded w-1/2" /></div>)}</div>
      ) : questions.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">📚</div>
          <h3 className="font-display font-700 text-lg text-ink mb-2">No questions found</h3>
          <p className="text-sm text-ink-muted">Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((pyq, idx) => (
            <div key={pyq.id} ref={idx === questions.length - 1 ? lastElementRef : null}>
              <PYQCard pyq={pyq} expanded={expandedId === pyq.id} onToggle={() => setExpandedId(expandedId === pyq.id ? null : pyq.id)} onAttempt={handleAttempt} onMarkStatus={markStatus} statusColor={statusColor} />
            </div>
          ))}
          {loadingMore && (
            <div className="text-center py-4">
              <div className="inline-flex items-center gap-2 text-sm text-ink-faint">
                <div className="w-4 h-4 border-2 border-brand border-t-transparent rounded-full animate-spin" />
                Loading more questions...
              </div>
            </div>
          )}
          {!hasMore && questions.length > 0 && (
            <div className="text-center py-4 text-xs text-ink-faint">All {total} questions loaded</div>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════

function PYQCard({ pyq, expanded, onToggle, onAttempt, onMarkStatus, statusColor }: {
  pyq: PYQData; expanded: boolean; onToggle: () => void;
  onAttempt: (id: string, ans: string) => Promise<unknown>;
  onMarkStatus: (id: string, status: string) => void;
  statusColor: Record<string, string>;
}) {
  const [selected, setSelected] = useState<string | null>(pyq.userAnswer || null);
  const [revealed, setRevealed] = useState(pyq.userStatus === "SOLVED");

  async function handleSelect(ans: string) {
    if (revealed) return;
    setSelected(ans);
    await onAttempt(pyq.id, ans);
    setRevealed(true);
  }

  return (
    <div className="card overflow-hidden">
      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="badge bg-surface-muted text-ink-muted text-[10px]">{pyq.year}</span>
            <span className="text-xs text-ink-faint">{pyq.subject}</span>
            <span className="text-xs text-ink-faint">· {pyq.topic}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`badge text-[10px] ${statusColor[pyq.userStatus || "UNSOLVED"]}`}>{pyq.userStatus || "UNSOLVED"}</span>
            <span className={`badge text-[10px] ${pyq.difficulty === "EASY" ? "bg-success-faint text-success" : pyq.difficulty === "HARD" ? "bg-danger-faint text-danger" : "bg-warning-faint text-warning"}`}>{pyq.difficulty}</span>
          </div>
        </div>
        <p className="text-sm text-ink mb-4 whitespace-pre-wrap">{pyq.question}</p>
        <div className="space-y-2">
          {(["A","B","C","D"] as const).map(opt => {
            const text = pyq[`option${opt}` as keyof PYQData] as string;
            const isCorrect = revealed && opt === pyq.correctAns;
            const isWrong = revealed && opt === selected && opt !== pyq.correctAns;
            return (
              <button key={opt} onClick={() => handleSelect(opt)} disabled={revealed}
                className={`w-full text-left p-3 rounded-lg text-sm flex items-start gap-2 transition-all ${isCorrect ? "bg-success-faint border border-success/30" : isWrong ? "bg-danger-faint border border-danger/30" : opt === selected && !revealed ? "bg-brand-faint border border-brand/30" : "bg-surface-soft border border-transparent hover:border-surface-border"} ${revealed ? "cursor-default" : "cursor-pointer"}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${isCorrect ? "bg-success text-white" : isWrong ? "bg-danger text-white" : "bg-surface-muted text-ink-muted"}`}>
                  {isCorrect ? "✓" : isWrong ? "✗" : opt}
                </span>
                <span>{text}</span>
              </button>
            );
          })}
        </div>
        {revealed && pyq.explanation && (
          <div className="mt-4 p-3 bg-brand-faint rounded-lg border border-brand/10">
            <div className="text-xs font-semibold text-brand mb-1">💡 Explanation</div>
            <p className="text-xs text-ink-soft whitespace-pre-wrap">{pyq.explanation}</p>
          </div>
        )}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-surface-border">
          <button onClick={() => onMarkStatus(pyq.id, "REVISION")} className={`text-xs px-2.5 py-1 rounded-full transition-colors ${pyq.userStatus === "REVISION" ? "bg-warning-faint text-warning" : "text-ink-faint hover:bg-warning-faint hover:text-warning"}`}>📝 Revision</button>
          <button onClick={() => onMarkStatus(pyq.id, "IMPORTANT")} className={`text-xs px-2.5 py-1 rounded-full transition-colors ${pyq.userStatus === "IMPORTANT" ? "bg-brand-faint text-brand" : "text-ink-faint hover:bg-brand-faint hover:text-brand"}`}>⭐ Important</button>
          {revealed && <button onClick={() => { setRevealed(false); setSelected(null); }} className="text-xs px-2.5 py-1 rounded-full text-ink-faint hover:bg-surface-muted">🔄 Retry</button>}
        </div>
      </div>
    </div>
  );
}
