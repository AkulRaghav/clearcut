"use client";
// src/app/dashboard/prelims/PrelimsClient.tsx
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import SyllabusAccordion from "@/components/syllabus/SyllabusAccordion";
import { SubjectWithTopics } from "@/types";

export default function PrelimsClient({
  initialSubjects,
}: {
  initialSubjects: SubjectWithTopics[];
}) {
  const router = useRouter();
  const [showPopup, setShowPopup] = useState(false);

  const handleToggle = useCallback(async (topicId: string, completed: boolean) => {
    const res = await fetch("/api/topics/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topicId, completed }),
    });
    if (!res.ok) throw new Error("Failed to save");
  }, []);

  const handleGoToMains = () => {
    setShowPopup(true);
  };

  const handleNavigateToMains = () => {
    setShowPopup(false);
    router.push("/dashboard/mains");
  };

  const totalTopics = initialSubjects.reduce((a, s) => a + s.topics.length, 0);
  const completedTopics = initialSubjects.reduce(
    (a, s) => a + s.topics.filter((t) => t.completed).length,
    0
  );
  const pct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge bg-brand-faint text-brand text-xs">Tier I</span>
            <span className="text-ink-faint text-xs">Computer Based Test</span>
          </div>
          <h1 className="page-title">Prelims Syllabus</h1>
          <p className="text-ink-muted text-sm mt-1">
            100 Questions · 200 Marks · 60 minutes · −0.50 for wrong answers
          </p>
        </div>
        <div className="flex-shrink-0 text-right">
          <div className="font-display font-700 text-3xl text-brand">{pct}%</div>
          <div className="text-xs text-ink-faint">{completedTopics}/{totalTopics} done</div>
        </div>
      </div>

      {/* Exam Pattern Table */}
      <div className="card p-5">
        <h2 className="font-display font-700 text-sm text-ink mb-3">Tier I — Exam Pattern (Official)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border">
                <th className="text-left py-2 text-xs font-semibold text-ink-muted">Section</th>
                <th className="text-right py-2 text-xs font-semibold text-ink-muted">Questions</th>
                <th className="text-right py-2 text-xs font-semibold text-ink-muted">Marks</th>
                <th className="text-right py-2 text-xs font-semibold text-ink-muted">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border/60 text-ink-soft">
              <tr><td className="py-2">General Intelligence & Reasoning</td><td className="text-right">25</td><td className="text-right">50</td><td className="text-right" rowSpan={4}><span className="text-brand font-medium">60 min</span></td></tr>
              <tr><td className="py-2">General Awareness</td><td className="text-right">25</td><td className="text-right">50</td></tr>
              <tr><td className="py-2">Quantitative Aptitude</td><td className="text-right">25</td><td className="text-right">50</td></tr>
              <tr><td className="py-2">English Comprehension</td><td className="text-right">25</td><td className="text-right">50</td></tr>
              <tr className="font-semibold bg-surface-muted">
                <td className="py-2">Total</td><td className="text-right">100</td><td className="text-right text-brand">200</td><td className="text-right">60 min</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-3 space-y-1">
          <p className="text-xs text-ink-faint">❌ Negative marking: −0.50 for each wrong answer</p>
          <p className="text-xs text-ink-faint">🌐 Language: English & Hindi (except English Comprehension section)</p>
          <p className="text-xs text-ink-faint">💻 Mode: Computer Based Test (CBT) — Online only</p>
        </div>
      </div>

      {/* Strategy tip */}
      <div className="bg-brand-faint border border-brand/20 rounded-xl px-4 py-3 flex items-start gap-3">
        <span className="text-xl mt-0.5">💡</span>
        <div>
          <div className="text-sm font-semibold text-ink">Prelims Strategy</div>
          <div className="text-xs text-ink-muted mt-0.5">
            <strong>Attempt order:</strong> Start with your strongest section to build confidence and save time.
            Most toppers attempt Reasoning → Quant → English → GK. Skip uncertain GK questions — guessing costs −0.50.
            Target: Attempt 85-90 questions with 85%+ accuracy for a safe score of 150+.
          </div>
        </div>
      </div>

      {/* Accordion */}
      <SyllabusAccordion subjects={initialSubjects} onToggle={handleToggle} />

      {/* Go to Mains CTA */}
      <div className="card p-6 text-center border-2 border-dashed border-brand/20 bg-brand-faint/30">
        <div className="text-2xl mb-2">🎯</div>
        <h3 className="font-display font-700 text-lg text-ink mb-1">
          Ready to go further?
        </h3>
        <p className="text-sm text-ink-muted mb-4">
          Once you&apos;re confident with Prelims, it&apos;s time to level up to Mains.
        </p>
        <button onClick={handleGoToMains} className="btn-primary px-8">
          Proceed to Mains →
        </button>
      </div>

      {/* Congratulatory Popup */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
            onClick={() => setShowPopup(false)}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-dialog max-w-sm w-full p-8 text-center animate-confetti">
            {/* Emoji burst */}
            <div className="text-6xl mb-4 leading-none">🏆</div>

            <h2 className="font-display font-800 text-2xl text-ink mb-2 tracking-tight">
              Congratulations!
            </h2>
            <p className="text-ink-soft text-base mb-1">
              You&apos;ve cleared the first hurdle.
            </p>
            <p className="text-brand font-semibold text-lg mb-6">
              Just one more push — Mains awaits!
            </p>

            {/* Confetti dots */}
            <div className="flex justify-center gap-2 mb-6">
              {["#1d4ed8", "#7c3aed", "#059669", "#d97706", "#dc2626"].map((c) => (
                <div
                  key={c}
                  className="w-2.5 h-2.5 rounded-full animate-bounce"
                  style={{ backgroundColor: c, animationDelay: `${Math.random() * 0.4}s` }}
                />
              ))}
            </div>

            <p className="text-xs text-ink-faint mb-6">
              &quot;The difference between ordinary and extraordinary is that little extra.&quot;
            </p>

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setShowPopup(false)}
                className="btn-secondary"
              >
                Stay on Prelims
              </button>
              <button
                onClick={handleNavigateToMains}
                className="btn-primary px-6"
              >
                Let&apos;s Go! 🚀
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
