"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

interface Task {
  id: string;
  title: string;
  duration: number;
  type: string;
  subject?: string;
  icon: string;
  completed: boolean;
}

interface PlanData {
  date: string;
  totalHours: number;
  totalMinutes: number;
  blocks: { title: string; duration: number; type: string; subject?: string; icon: string }[];
  focus: string;
  tip: string;
  mockRecommendation: string;
}

export default function PlannerClient() {
  const [plan, setPlan] = useState<PlanData | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [hours, setHours] = useState(6);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchPlan(); }, [hours]);

  async function fetchPlan() {
    setLoading(true);
    const res = await fetch(`/api/study-plan?hours=${hours}`);
    if (res.ok) {
      const data = await res.json();
      setPlan(data);
      setTasks(data.blocks.map((b: PlanData["blocks"][0], i: number) => ({
        id: `task-${i}`,
        title: b.title,
        duration: b.duration,
        type: b.type,
        subject: b.subject,
        icon: b.icon,
        completed: false,
      })));
    }
    setLoading(false);
  }

  function toggleTask(id: string) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  }

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">AI Study Planner</h1>
          <p className="text-sm text-ink-muted mt-1">Personalized daily plan based on your weak areas</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-ink-faint">Hours:</span>
          <div className="toggle-group">
            {[4, 6, 8, 10].map(h => (
              <button key={h} onClick={() => setHours(h)} className={`toggle-pill ${hours === h ? "active" : ""}`}>{h}h</button>
            ))}
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="card-glow p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-xs text-ink-faint uppercase tracking-wide">Today&apos;s Progress</div>
            <div className="font-display font-800 text-2xl text-ink mt-1">{completedCount}/{tasks.length} tasks</div>
          </div>
          <div className="relative w-16 h-16">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="28" fill="none" stroke="var(--surface-muted)" strokeWidth="5" />
              <circle cx="32" cy="32" r="28" fill="none" stroke="var(--brand)" strokeWidth="5"
                strokeDasharray={`${2 * Math.PI * 28 * progress / 100} ${2 * Math.PI * 28}`} strokeLinecap="round" style={{ transition: "stroke-dasharray 0.5s" }} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-ink">{progress}%</span>
            </div>
          </div>
        </div>
        <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
      </div>

      {/* AI Tip */}
      {plan && (
        <div className="card p-4 border-l-4" style={{ borderLeftColor: "var(--brand)" }}>
          <div className="flex items-start gap-3">
            <span className="text-lg">💡</span>
            <div>
              <div className="text-xs font-semibold text-ink mb-0.5">AI Recommendation</div>
              <p className="text-xs text-ink-muted">{plan.tip}</p>
              <p className="text-[11px] text-ink-faint mt-1">Focus area: <strong className="text-brand">{plan.focus}</strong> · Next mock: {plan.mockRecommendation}</p>
            </div>
          </div>
        </div>
      )}

      {/* Task List */}
      {loading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="card p-4 animate-pulse"><div className="h-4 rounded w-2/3" style={{ background: "var(--surface-muted)" }} /></div>)}</div>
      ) : (
        <div className="space-y-2">
          {tasks.map(task => (
            <div key={task.id} onClick={() => toggleTask(task.id)}
              className={`card p-4 flex items-center gap-4 cursor-pointer transition-all ${task.completed ? "opacity-60" : "hover:shadow-card-hover hover:-translate-y-0.5"}`}>
              {/* Checkbox */}
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all ${task.completed ? "border-brand bg-brand" : "border-surface-border"}`}>
                {task.completed && <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </div>
              {/* Icon */}
              <span className="text-lg flex-shrink-0">{task.icon}</span>
              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-medium ${task.completed ? "line-through text-ink-faint" : "text-ink"}`}>{task.title}</div>
                <div className="text-[11px] text-ink-faint mt-0.5">{task.duration} min · {task.type}</div>
              </div>
              {/* Duration badge */}
              <span className="badge text-[10px]" style={{ background: "var(--brand-faint)", color: "var(--brand)" }}>{task.duration}m</span>
            </div>
          ))}
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex gap-3">
        <button onClick={fetchPlan} className="btn-secondary text-xs flex-1">🔄 Regenerate Plan</button>
        <Link href="/dashboard/focus" className="btn-primary text-xs flex-1">🎯 Start Focus Timer</Link>
      </div>
    </div>
  );
}
