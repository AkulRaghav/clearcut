"use client";
// src/app/dashboard/mock-papers/[id]/result/ResultClient.tsx
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { MockQuestionWithAnswer } from "@/types";

interface ReviewData {
  attempt: {
    id: string;
    score: number;
    totalMarks: number;
    correct: number;
    incorrect: number;
    unanswered: number;
    timeTaken: number;
    completedAt: string;
  };
  paper: {
    id: string;
    title: string;
    category: string;
    difficulty: string;
    negativeMarking: number;
  };
  questions: MockQuestionWithAnswer[];
}

export default function ResultClient({ paperId }: { paperId: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const attemptId = searchParams.get("attemptId");
  const [data, setData] = useState<ReviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReview, setShowReview] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "CORRECT" | "INCORRECT" | "UNANSWERED" | "BOOKMARKED">("ALL");

  useEffect(() => {
    if (!attemptId) { router.push("/dashboard/mock-papers"); return; }
    fetchResult();
  }, [attemptId]);

  async function fetchResult() {
    const res = await fetch(`/api/mock-papers/${paperId}/review?attemptId=${attemptId}`);
    if (!res.ok) { router.push("/dashboard/mock-papers"); return; }
    const result = await res.json();
    setData(result);
    setLoading(false);
  }

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin w-8 h-8 border-3 border-brand border-t-transparent rounded-full" />
      </div>
    );
  }

  const { attempt, paper, questions } = data;
  const percentage = Math.round((attempt.score / attempt.totalMarks) * 100);
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}m ${sec}s`;
  };

  const filteredQuestions = questions.filter((q) => {
    if (filter === "CORRECT") return q.isCorrect;
    if (filter === "INCORRECT") return q.selectedAns && !q.isCorrect;
    if (filter === "UNANSWERED") return !q.selectedAns;
    if (filter === "BOOKMARKED") return q.isBookmarked;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Result Header */}
      <div className="card p-8 text-center">
        <div className="text-5xl mb-4">
          {percentage >= 70 ? "🏆" : percentage >= 50 ? "📈" : "💪"}
        </div>
        <h1 className="font-display font-800 text-3xl text-ink mb-1">
          {percentage >= 70 ? "Excellent!" : percentage >= 50 ? "Good Effort!" : "Keep Practicing!"}
        </h1>
        <p className="text-ink-muted text-sm mb-6">{paper.title}</p>

        <div className="inline-flex items-center gap-1 mb-6">
          <span className={`font-display font-800 text-5xl ${
            percentage >= 70 ? "text-success" : percentage >= 50 ? "text-warning" : "text-danger"
          }`}>
            {percentage}%
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-lg mx-auto">
          <div className="p-3 rounded-xl bg-success-faint">
            <div className="font-display font-700 text-xl text-success">{attempt.correct}</div>
            <div className="text-xs text-success">Correct</div>
          </div>
          <div className="p-3 rounded-xl bg-danger-faint">
            <div className="font-display font-700 text-xl text-danger">{attempt.incorrect}</div>
            <div className="text-xs text-danger">Incorrect</div>
          </div>
          <div className="p-3 rounded-xl bg-surface-muted">
            <div className="font-display font-700 text-xl text-ink-muted">{attempt.unanswered}</div>
            <div className="text-xs text-ink-faint">Skipped</div>
          </div>
          <div className="p-3 rounded-xl bg-brand-faint">
            <div className="font-display font-700 text-xl text-brand">{attempt.score}/{attempt.totalMarks}</div>
            <div className="text-xs text-brand">Score</div>
          </div>
        </div>

        <div className="mt-4 text-xs text-ink-faint">
          Time taken: {formatTime(attempt.timeTaken)} · Negative marking: −{paper.negativeMarking}/wrong
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 justify-center">
        <button onClick={() => setShowReview(!showReview)} className="btn-primary">
          {showReview ? "Hide Review" : "📖 Review Answers"}
        </button>
        <Link href={`/dashboard/mock-papers/${paperId}/exam`} className="btn-secondary">
          🔄 Retry Test
        </Link>
        <Link href="/dashboard/mock-papers" className="btn-ghost">
          ← Back to Papers
        </Link>
      </div>

      {/* Review Section */}
      {showReview && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["ALL", "CORRECT", "INCORRECT", "UNANSWERED", "BOOKMARKED"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  filter === f ? "bg-brand text-white" : "bg-surface-muted text-ink-muted hover:bg-surface-border"
                }`}
              >
                {f === "ALL" ? `All (${questions.length})` :
                 f === "CORRECT" ? `✓ Correct (${attempt.correct})` :
                 f === "INCORRECT" ? `✗ Incorrect (${attempt.incorrect})` :
                 f === "UNANSWERED" ? `○ Skipped (${attempt.unanswered})` :
                 `★ Bookmarked (${questions.filter((q) => q.isBookmarked).length})`}
              </button>
            ))}
          </div>

          {filteredQuestions.map((q) => (
            <div key={q.id} className={`card p-5 border-l-4 ${
              q.isCorrect ? "border-l-success" : q.selectedAns ? "border-l-danger" : "border-l-ink-faint"
            }`}>
              <div className="flex items-center gap-2 mb-3">
                <span className="badge bg-surface-muted text-ink-muted">Q{q.questionNo}</span>
                {q.topic && <span className="text-xs text-ink-faint">{q.topic}</span>}
                {q.isBookmarked && <span className="text-xs">🔖</span>}
              </div>
              <p className="text-sm text-ink mb-4 whitespace-pre-wrap">{q.question}</p>
              <div className="space-y-2">
                {(["A", "B", "C", "D"] as const).map((opt) => {
                  const text = q[`option${opt}` as keyof MockQuestionWithAnswer] as string;
                  const isCorrect = opt === q.correctAns;
                  const isSelected = opt === q.selectedAns;
                  return (
                    <div
                      key={opt}
                      className={`p-3 rounded-lg text-sm flex items-start gap-2 ${
                        isCorrect
                          ? "bg-success-faint border border-success/30"
                          : isSelected && !isCorrect
                          ? "bg-danger-faint border border-danger/30"
                          : "bg-surface-soft border border-transparent"
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        isCorrect ? "bg-success text-white" : isSelected ? "bg-danger text-white" : "bg-surface-muted text-ink-muted"
                      }`}>
                        {isCorrect ? "✓" : isSelected ? "✗" : opt}
                      </span>
                      <span>{text}</span>
                    </div>
                  );
                })}
              </div>
              {q.explanation && (
                <div className="mt-4 p-3 bg-brand-faint rounded-lg border border-brand/10">
                  <div className="text-xs font-semibold text-brand mb-1">💡 Explanation</div>
                  <p className="text-xs text-ink-soft">{q.explanation}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
