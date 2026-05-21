"use client";
// src/app/dashboard/mock-papers/[id]/exam/ExamClient.tsx
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { MockQuestionData } from "@/types";

interface PaperInfo {
  id: string;
  title: string;
  duration: number;
  totalMarks: number;
  negativeMarking: number;
  category: string;
}

interface SavedAnswer {
  questionId: string;
  selectedAns: string | null;
  isBookmarked: boolean;
}

export default function ExamClient({ paperId }: { paperId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [paper, setPaper] = useState<PaperInfo | null>(null);
  const [questions, setQuestions] = useState<MockQuestionData[]>([]);
  const [attemptId, setAttemptId] = useState("");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [timeLeft, setTimeLeft] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    startExam();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  useEffect(() => {
    if (timeLeft <= 0 && paper && !loading) {
      handleSubmit();
    }
  }, [timeLeft]);

  async function startExam() {
    const res = await fetch(`/api/mock-papers/${paperId}/start`, { method: "POST" });
    if (!res.ok) { router.push("/dashboard/mock-papers"); return; }
    const data = await res.json();
    setPaper(data.paper);
    setQuestions(data.questions);
    setAttemptId(data.attemptId);

    // Restore saved answers
    const savedAns: Record<string, string | null> = {};
    const savedBookmarks = new Set<string>();
    data.savedAnswers.forEach((sa: SavedAnswer) => {
      savedAns[sa.questionId] = sa.selectedAns;
      if (sa.isBookmarked) savedBookmarks.add(sa.questionId);
    });
    setAnswers(savedAns);
    setBookmarks(savedBookmarks);

    // Calculate remaining time
    const elapsed = Math.floor((Date.now() - new Date(data.startedAt).getTime()) / 1000);
    const remaining = Math.max(0, data.paper.duration * 60 - elapsed);
    setTimeLeft(remaining);
    startTimeRef.current = Date.now() - elapsed * 1000;

    // Start timer
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    setLoading(false);
  }

  const selectAnswer = useCallback((questionId: string, ans: string | null) => {
    setAnswers((prev) => {
      const current = prev[questionId];
      const newAns = current === ans ? null : ans;
      // Save to server in background
      fetch("/api/mock-papers/save-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId, questionId, selectedAns: newAns, isBookmarked: bookmarks.has(questionId) }),
      });
      return { ...prev, [questionId]: newAns };
    });
  }, [attemptId, bookmarks]);

  const toggleBookmark = useCallback((questionId: string) => {
    setBookmarks((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  }, []);

  async function handleSubmit() {
    if (submitting) return;
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const answerData = questions.map((q) => ({
      questionId: q.id,
      selectedAns: answers[q.id] || null,
      isBookmarked: bookmarks.has(q.id),
    }));

    const res = await fetch(`/api/mock-papers/${paperId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId, answers: answerData, timeTaken }),
    });

    if (res.ok) {
      const result = await res.json();
      router.push(`/dashboard/mock-papers/${paperId}/result?attemptId=${result.id}`);
    }
  }

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-3 border-brand border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-ink-muted">Loading exam...</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQ];
  const answered = Object.values(answers).filter((a) => a !== null && a !== undefined).length;
  const isUrgent = timeLeft < 300; // less than 5 minutes

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      {/* Top bar */}
      <div className="border-b border-surface-border px-4 py-3 flex items-center justify-between bg-white shadow-sm">
        <div className="flex items-center gap-3">
          <h1 className="font-display font-700 text-sm text-ink truncate max-w-[200px]">
            {paper?.title}
          </h1>
          <span className="badge bg-surface-muted text-ink-muted text-[10px]">
            {paper?.category}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className={`font-mono font-bold text-lg ${isUrgent ? "text-danger animate-pulse" : "text-ink"}`}>
            ⏱ {formatTime(timeLeft)}
          </div>
          <button
            onClick={() => setShowSubmitModal(true)}
            className="btn-primary text-xs px-4 py-2"
          >
            Submit Test
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-surface-muted">
        <div
          className="h-full bg-brand transition-all duration-300"
          style={{ width: `${(answered / questions.length) * 100}%` }}
        />
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Question panel */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-3xl mx-auto">
            {/* Question header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className="badge bg-brand-faint text-brand">Q{currentQuestion.questionNo}</span>
                {currentQuestion.topic && (
                  <span className="text-xs text-ink-faint">{currentQuestion.topic}</span>
                )}
              </div>
              <button
                onClick={() => toggleBookmark(currentQuestion.id)}
                className={`p-2 rounded-lg transition-colors ${
                  bookmarks.has(currentQuestion.id)
                    ? "text-warning bg-warning-faint"
                    : "text-ink-faint hover:text-warning hover:bg-warning-faint"
                }`}
              >
                {bookmarks.has(currentQuestion.id) ? "🔖" : "🏷️"}
              </button>
            </div>

            {/* Question text */}
            <div className="text-base text-ink leading-relaxed mb-8 whitespace-pre-wrap">
              {currentQuestion.question}
            </div>

            {/* Options */}
            <div className="space-y-3">
              {(["A", "B", "C", "D"] as const).map((opt) => {
                const optionText = currentQuestion[`option${opt}` as keyof MockQuestionData] as string;
                const isSelected = answers[currentQuestion.id] === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => selectAnswer(currentQuestion.id, opt)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? "border-brand bg-brand-faint text-ink"
                        : "border-surface-border hover:border-brand/30 hover:bg-surface-soft"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        isSelected ? "bg-brand text-white" : "bg-surface-muted text-ink-muted"
                      }`}>
                        {opt}
                      </span>
                      <span className="text-sm">{optionText}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-surface-border">
              <button
                onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
                disabled={currentQ === 0}
                className="btn-secondary text-xs disabled:opacity-40"
              >
                ← Previous
              </button>
              <span className="text-xs text-ink-faint">
                {currentQ + 1} of {questions.length}
              </span>
              <button
                onClick={() => setCurrentQ(Math.min(questions.length - 1, currentQ + 1))}
                disabled={currentQ === questions.length - 1}
                className="btn-secondary text-xs"
              >
                Next →
              </button>
            </div>
          </div>
        </div>

        {/* Question palette (sidebar) */}
        <div className="hidden md:block w-64 border-l border-surface-border bg-surface-soft p-4 overflow-y-auto">
          <h3 className="font-display font-700 text-xs text-ink-muted uppercase tracking-wide mb-3">
            Question Palette
          </h3>
          <div className="grid grid-cols-5 gap-2 mb-4">
            {questions.map((q, i) => {
              const isAnswered = answers[q.id] !== null && answers[q.id] !== undefined;
              const isBookmarked = bookmarks.has(q.id);
              const isCurrent = i === currentQ;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentQ(i)}
                  className={`w-9 h-9 rounded-lg text-xs font-bold transition-all relative ${
                    isCurrent
                      ? "bg-brand text-white ring-2 ring-brand/30"
                      : isAnswered
                      ? "bg-success-faint text-success border border-success/30"
                      : "bg-white text-ink-muted border border-surface-border hover:border-brand/30"
                  }`}
                >
                  {i + 1}
                  {isBookmarked && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-warning rounded-full text-[8px] flex items-center justify-center">
                      ★
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="space-y-2 text-xs text-ink-muted">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-success-faint border border-success/30" />
              Answered ({answered})
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-white border border-surface-border" />
              Not Answered ({questions.length - answered})
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-warning-faint border border-warning/30" />
              Bookmarked ({bookmarks.size})
            </div>
          </div>
          <div className="mt-4 p-3 bg-white rounded-lg border border-surface-border">
            <div className="text-xs text-ink-faint mb-1">Marks: +{currentQuestion.marks} / −{paper?.negativeMarking}</div>
            <div className="text-xs text-ink-faint">Total: {paper?.totalMarks} marks</div>
          </div>
        </div>
      </div>

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setShowSubmitModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-dialog max-w-sm w-full p-6 animate-scale-in">
            <h2 className="font-display font-700 text-lg text-ink mb-2">Submit Test?</h2>
            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-ink-muted">Answered</span>
                <span className="font-medium text-success">{answered}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-muted">Unanswered</span>
                <span className="font-medium text-danger">{questions.length - answered}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-muted">Bookmarked</span>
                <span className="font-medium text-warning">{bookmarks.size}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-muted">Time Remaining</span>
                <span className="font-medium">{formatTime(timeLeft)}</span>
              </div>
            </div>
            {questions.length - answered > 0 && (
              <div className="bg-warning-faint border border-warning/20 rounded-lg px-3 py-2 mb-4">
                <p className="text-xs text-warning">
                  ⚠️ You have {questions.length - answered} unanswered questions. Are you sure?
                </p>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => setShowSubmitModal(false)} className="btn-secondary flex-1">
                Continue Test
              </button>
              <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex-1 disabled:opacity-60">
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
