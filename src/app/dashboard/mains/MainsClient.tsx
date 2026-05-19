"use client";
// src/app/dashboard/mains/MainsClient.tsx
import { useCallback } from "react";
import SyllabusAccordion from "@/components/syllabus/SyllabusAccordion";
import { SubjectWithTopics } from "@/types";
import Link from "next/link";

export default function MainsClient({
  initialSubjects,
}: {
  initialSubjects: SubjectWithTopics[];
}) {
  const handleToggle = useCallback(async (topicId: string, completed: boolean) => {
    const res = await fetch("/api/topics/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topicId, completed }),
    });
    if (!res.ok) throw new Error("Failed to save");
  }, []);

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
            <span className="badge bg-violet-50 text-violet-700 text-xs">Tier II</span>
            <span className="text-ink-faint text-xs">Computer Based Test + Descriptive</span>
          </div>
          <h1 className="page-title">Mains Syllabus</h1>
          <p className="text-ink-muted text-sm mt-1">
            150 Questions · 450 Marks · 2h 15min · Advanced-level preparation
          </p>
        </div>
        <div className="flex-shrink-0 text-right">
          <div className="font-display font-700 text-3xl text-violet-700">{pct}%</div>
          <div className="text-xs text-ink-faint">{completedTopics}/{totalTopics} done</div>
        </div>
      </div>

      {/* Mains pattern quick ref */}
      <div className="card p-5">
        <h2 className="font-display font-700 text-sm text-ink mb-3">Tier II — Exam Pattern</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border">
                <th className="text-left py-2 text-xs font-semibold text-ink-muted">Paper / Section</th>
                <th className="text-right py-2 text-xs font-semibold text-ink-muted">Questions</th>
                <th className="text-right py-2 text-xs font-semibold text-ink-muted">Marks</th>
                <th className="text-right py-2 text-xs font-semibold text-ink-muted">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border/60 text-ink-soft">
              <tr><td className="py-2">Mathematical Abilities</td><td className="text-right">30</td><td className="text-right">90</td><td className="text-right" rowSpan={5}><span className="text-violet-700 font-medium">2h 15m</span></td></tr>
              <tr><td className="py-2">Reasoning & General Intelligence</td><td className="text-right">30</td><td className="text-right">90</td></tr>
              <tr><td className="py-2">English Language & Comprehension</td><td className="text-right">45</td><td className="text-right">135</td></tr>
              <tr><td className="py-2">General Awareness</td><td className="text-right">25</td><td className="text-right">75</td></tr>
              <tr><td className="py-2">Computer Knowledge</td><td className="text-right">20</td><td className="text-right">60</td></tr>
              <tr className="font-semibold bg-surface-soft">
                <td className="py-2">Total (Paper I)</td><td className="text-right">150</td><td className="text-right text-violet-700">450</td><td />
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-ink-faint mt-3">
          📝 Paper II (Statistics) — for JSO post only · 100 Qs · 200 Marks · 2 hours
        </p>
      </div>

      {/* Strategy tip */}
      <div className="bg-violet-50 border border-violet-200 rounded-xl px-4 py-3 flex items-start gap-3">
        <span className="text-xl mt-0.5">🧠</span>
        <div>
          <div className="text-sm font-semibold text-violet-900">Mains Strategy</div>
          <div className="text-xs text-violet-800 mt-0.5">
            Mains is significantly harder than Prelims. English Comprehension and Math together
            contribute 225 marks — prioritize these. For GK, focus on last 6 months of current
            affairs plus static topics from History, Polity, and Economy.
          </div>
        </div>
      </div>

      {/* Accordion */}
      <SyllabusAccordion subjects={initialSubjects} onToggle={handleToggle} />

      {/* Mock tests CTA */}
      <div className="card p-6 text-center border-2 border-dashed border-violet-200 bg-violet-50/30">
        <div className="text-2xl mb-2">📊</div>
        <h3 className="font-display font-700 text-lg text-ink mb-1">
          Track your mock test scores
        </h3>
        <p className="text-sm text-ink-muted mb-4">
          Log every mock test and watch your performance improve over time.
        </p>
        <Link href="/dashboard/mock-tests" className="btn-primary px-8 inline-flex" style={{ background: "#7c3aed" }}>
          Go to Mock Tests →
        </Link>
      </div>
    </div>
  );
}
