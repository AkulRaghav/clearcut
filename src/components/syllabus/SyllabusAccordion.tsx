"use client";
// src/components/syllabus/SyllabusAccordion.tsx
import { useState, useCallback } from "react";
import { SubjectWithTopics } from "@/types";

interface Props {
  subjects: SubjectWithTopics[];
  onToggle: (topicId: string, completed: boolean) => Promise<void>;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Brain: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
    </svg>
  ),
  Globe: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
    </svg>
  ),
  Calculator: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-7.5-6.75h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V13.5Zm0 2.25h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V18Zm2.498-6.75h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V13.5Zm0 2.25h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V18Zm2.504-6.75h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V13.5Zm0 2.25h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V18Zm2.498-6.75h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V13.5ZM8.25 6h7.5v2.25h-7.5V6ZM12 2.25c-1.892 0-3.758.11-5.593.322C5.307 2.7 4.5 3.65 4.5 4.757V19.5a2.25 2.25 0 0 0 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25V4.757c0-1.108-.806-2.057-1.907-2.185A48.507 48.507 0 0 0 12 2.25Z" />
    </svg>
  ),
  BookOpen: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
  ),
  Monitor: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 7.91a2.25 2.25 0 0 1-1.07-1.916V5.25" />
    </svg>
  ),
  BarChart2: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
    </svg>
  ),
};

function SubjectCard({
  subject,
  onToggle,
  accentColor = "brand",
}: {
  subject: SubjectWithTopics;
  onToggle: (topicId: string, completed: boolean) => Promise<void>;
  accentColor?: string;
}) {
  const [open, setOpen] = useState(false);
  const [localTopics, setLocalTopics] = useState(subject.topics);
  const [saving, setSaving] = useState<string | null>(null);

  const completed = localTopics.filter((t) => t.completed).length;
  const total = localTopics.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const handleCheck = useCallback(
    async (topicId: string, checked: boolean) => {
      setSaving(topicId);
      setLocalTopics((prev) =>
        prev.map((t) => (t.id === topicId ? { ...t, completed: checked } : t))
      );
      try {
        await onToggle(topicId, checked);
      } catch {
        // revert on error
        setLocalTopics((prev) =>
          prev.map((t) => (t.id === topicId ? { ...t, completed: !checked } : t))
        );
      } finally {
        setSaving(null);
      }
    },
    [onToggle]
  );

  const colorMap: Record<string, { ring: string; badge: string; bar: string; icon: string; text: string }> = {
    brand: {
      ring: "border-brand/20 bg-brand-faint",
      badge: "bg-brand-faint text-brand",
      bar: "bg-brand",
      icon: "text-brand bg-brand-faint",
      text: "text-brand",
    },
    violet: {
      ring: "border-violet-200 bg-violet-50",
      badge: "bg-violet-50 text-violet-700",
      bar: "bg-violet-600",
      icon: "text-violet-600 bg-violet-50",
      text: "text-violet-700",
    },
  };
  const c = colorMap[accentColor] ?? colorMap.brand;

  return (
    <div className={`card border-2 transition-colors ${open ? c.ring : "border-surface-border"}`}>
      {/* Header */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-4 p-5 text-left"
      >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${c.icon}`}>
          {ICON_MAP[subject.icon] ?? ICON_MAP.BookOpen}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <span className="font-display font-700 text-base text-ink leading-tight">{subject.name}</span>
            <span className={`badge flex-shrink-0 ${c.badge} text-[11px]`}>
              {completed}/{total}
            </span>
          </div>
          <div className="progress-bar mt-2 w-full">
            <div
              className={`h-full rounded-full transition-all duration-700 ${c.bar}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`w-5 h-5 text-ink-faint flex-shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {/* Topics */}
      <div className="accordion-content" data-open={String(open)}>
        <div className="border-t border-surface-border px-5 py-3">
          {/* Bulk actions */}
          <div className="flex items-center gap-3 mb-3 pb-3 border-b border-surface-border/60">
            <span className={`text-xs font-medium ${c.text}`}>{pct}% complete</span>
            <div className="flex-1" />
            <button
              onClick={() => localTopics.forEach((t) => !t.completed && handleCheck(t.id, true))}
              className="text-xs text-ink-muted hover:text-success transition-colors"
            >
              Mark all done
            </button>
            <span className="text-ink-faint text-xs">·</span>
            <button
              onClick={() => localTopics.forEach((t) => t.completed && handleCheck(t.id, false))}
              className="text-xs text-ink-muted hover:text-danger transition-colors"
            >
              Clear all
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-0.5">
            {localTopics.map((topic) => (
              <label
                key={topic.id}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors group ${
                  topic.completed
                    ? "bg-success-faint"
                    : "hover:bg-surface-soft"
                }`}
              >
                <input
                  type="checkbox"
                  className="topic-checkbox"
                  checked={topic.completed}
                  disabled={saving === topic.id}
                  onChange={(e) => handleCheck(topic.id, e.target.checked)}
                />
                <span
                  className={`text-sm transition-colors leading-snug ${
                    topic.completed
                      ? "text-ink-muted line-through decoration-ink-faint"
                      : "text-ink-soft group-hover:text-ink"
                  }`}
                >
                  {topic.name}
                </span>
                {saving === topic.id && (
                  <svg className="animate-spin w-3 h-3 text-ink-faint ml-auto" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                )}
                {topic.completed && saving !== topic.id && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 text-success ml-auto flex-shrink-0">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                )}
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SyllabusAccordion({ subjects, onToggle }: Props) {
  const totalTopics = subjects.reduce((a, s) => a + s.topics.length, 0);
  const completedTopics = subjects.reduce(
    (a, s) => a + s.topics.filter((t) => t.completed).length,
    0
  );
  const overallPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Overall progress bar */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-ink-soft">
            Overall: {completedTopics} of {totalTopics} topics completed
          </span>
          <span className="font-display font-700 text-brand text-lg">{overallPct}%</span>
        </div>
        <div className="progress-bar h-2.5">
          <div
            className="progress-fill h-full"
            style={{ width: `${overallPct}%` }}
          />
        </div>
        <div className="flex gap-4 mt-3">
          {subjects.map((s) => {
            const c = s.topics.filter((t) => t.completed).length;
            const p = s.topics.length > 0 ? Math.round((c / s.topics.length) * 100) : 0;
            return (
              <div key={s.id} className="text-center">
                <div className="text-xs text-ink-faint truncate max-w-[80px]">{s.name.split(" ")[0]}</div>
                <div className="text-xs font-semibold text-ink">{p}%</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Accordion cards */}
      {subjects.map((subject) => (
        <SubjectCard
          key={subject.id}
          subject={subject}
          onToggle={onToggle}
          accentColor={subject.phase === "MAINS" ? "violet" : "brand"}
        />
      ))}
    </div>
  );
}
