"use client";
// src/app/dashboard/mock-papers/MockPapersClient.tsx
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MockPaperSummary } from "@/types";

const CATEGORIES = [
  { value: "ALL", label: "All Papers" },
  { value: "FULL_LENGTH", label: "Full Length" },
  { value: "QUANT", label: "Quantitative Aptitude" },
  { value: "REASONING", label: "Reasoning" },
  { value: "ENGLISH", label: "English" },
  { value: "GK", label: "General Awareness" },
];

const DIFFICULTIES = [
  { value: "ALL", label: "All Levels" },
  { value: "EASY", label: "Easy" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HARD", label: "Hard" },
];

const difficultyColor: Record<string, string> = {
  EASY: "text-success bg-success-faint",
  MEDIUM: "text-warning bg-warning-faint",
  HARD: "text-danger bg-danger-faint",
};

const categoryIcon: Record<string, string> = {
  FULL_LENGTH: "📋",
  QUANT: "🔢",
  REASONING: "🧩",
  ENGLISH: "📝",
  GK: "🌍",
};

export default function MockPapersClient() {
  const router = useRouter();
  const [papers, setPapers] = useState<MockPaperSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("ALL");
  const [difficulty, setDifficulty] = useState("ALL");

  useEffect(() => {
    fetchPapers();
  }, [category, difficulty]);

  async function fetchPapers() {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== "ALL") params.set("category", category);
    if (difficulty !== "ALL") params.set("difficulty", difficulty);
    const res = await fetch(`/api/mock-papers?${params}`);
    const data = await res.json();
    setPapers(data);
    setLoading(false);
  }

  async function startTest(paperId: string) {
    router.push(`/dashboard/mock-papers/${paperId}/exam`);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Mock Papers</h1>
          <p className="text-ink-muted text-sm mt-1">
            Practice with timed tests, negative marking, and detailed solutions.
          </p>
        </div>
        <Link href="/dashboard/mock-papers/history" className="btn-secondary text-xs">
          📋 Attempt History
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="toggle-group">
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`toggle-pill ${category === c.value ? "active" : ""}`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="toggle-group">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.value}
              onClick={() => setDifficulty(d.value)}
              className={`toggle-pill ${difficulty === d.value ? "active" : ""}`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Papers Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-surface-muted rounded w-3/4 mb-3" />
              <div className="h-3 bg-surface-muted rounded w-1/2 mb-4" />
              <div className="h-8 bg-surface-muted rounded w-full" />
            </div>
          ))}
        </div>
      ) : papers.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">📄</div>
          <h3 className="font-display font-700 text-lg text-ink mb-2">No papers available</h3>
          <p className="text-sm text-ink-muted">
            Mock papers will appear here once they are added to the system.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {papers.map((paper) => (
            <div key={paper.id} className="card p-5 hover:shadow-card-hover transition-shadow group">
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl">{categoryIcon[paper.category] || "📋"}</span>
                <span className={`badge text-[10px] ${difficultyColor[paper.difficulty]}`}>
                  {paper.difficulty}
                </span>
              </div>
              <h3 className="font-display font-700 text-sm text-ink mb-1 group-hover:text-brand transition-colors">
                {paper.title}
              </h3>
              {paper.description && (
                <p className="text-xs text-ink-faint mb-3 line-clamp-2">{paper.description}</p>
              )}
              <div className="flex items-center gap-3 text-xs text-ink-faint mb-4">
                <span>⏱ {paper.duration} min</span>
                <span>📝 {paper.questionCount} Qs</span>
                <span>🎯 {paper.totalMarks} marks</span>
              </div>
              {paper.bestScore !== null && (
                <div className="flex items-center gap-2 mb-3">
                  <div className="text-xs text-ink-muted">Best: </div>
                  <div className={`text-xs font-bold ${paper.bestScore >= 70 ? "text-success" : paper.bestScore >= 50 ? "text-warning" : "text-danger"}`}>
                    {paper.bestScore}%
                  </div>
                  <div className="text-xs text-ink-faint">({paper.attemptCount} attempts)</div>
                </div>
              )}
              <button
                onClick={() => startTest(paper.id)}
                className="w-full btn-primary text-xs justify-center"
              >
                {paper.attemptCount > 0 ? "Retry Test" : "Start Test"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
