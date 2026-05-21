"use client";
import { useState, useEffect, useRef } from "react";

type Mode = "focus" | "short_break" | "long_break";

const DURATIONS: Record<Mode, number> = { focus: 25 * 60, short_break: 5 * 60, long_break: 15 * 60 };
const LABELS: Record<Mode, string> = { focus: "Focus", short_break: "Short Break", long_break: "Long Break" };

export default function FocusClient() {
  const [mode, setMode] = useState<Mode>("focus");
  const [timeLeft, setTimeLeft] = useState(DURATIONS.focus);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [totalFocusTime, setTotalFocusTime] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { handleComplete(); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  function handleComplete() {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (mode === "focus") {
      setSessions(s => s + 1);
      setTotalFocusTime(t => t + DURATIONS.focus);
      // Auto switch to break
      const nextMode = (sessions + 1) % 4 === 0 ? "long_break" : "short_break";
      setMode(nextMode);
      setTimeLeft(DURATIONS[nextMode]);
    } else {
      setMode("focus");
      setTimeLeft(DURATIONS.focus);
    }
  }

  function switchMode(m: Mode) {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setMode(m);
    setTimeLeft(DURATIONS[m]);
  }

  function toggleTimer() { setRunning(!running); }
  function resetTimer() { setRunning(false); if (intervalRef.current) clearInterval(intervalRef.current); setTimeLeft(DURATIONS[mode]); }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = 1 - (timeLeft / DURATIONS[mode]);
  const circumference = 2 * Math.PI * 120;

  return (
    <div className="max-w-lg mx-auto space-y-8 animate-fade-in">
      <div className="text-center">
        <h1 className="page-title">Focus Timer</h1>
        <p className="text-sm text-ink-muted mt-1">Stay focused. One session at a time.</p>
      </div>

      {/* Mode selector */}
      <div className="toggle-group mx-auto w-fit">
        {(["focus", "short_break", "long_break"] as Mode[]).map(m => (
          <button key={m} onClick={() => switchMode(m)} className={`toggle-pill ${mode === m ? "active" : ""}`}>
            {LABELS[m]}
          </button>
        ))}
      </div>

      {/* Timer circle */}
      <div className="flex justify-center">
        <div className="relative w-64 h-64">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 260 260">
            <circle cx="130" cy="130" r="120" fill="none" stroke="var(--surface-muted)" strokeWidth="8" />
            <circle cx="130" cy="130" r="120" fill="none" stroke={mode === "focus" ? "var(--brand)" : "var(--accent)"} strokeWidth="8"
              strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)}
              strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s linear" }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="font-display font-800 text-5xl text-ink tabular-nums">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </div>
            <div className="text-sm text-ink-muted mt-2">{LABELS[mode]}</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-3">
        <button onClick={resetTimer} className="btn-ghost text-xs">Reset</button>
        <button onClick={toggleTimer} className={`px-8 py-3 rounded-xl font-semibold text-sm transition-all ${running ? "bg-danger/10 text-danger border border-danger/30 hover:bg-danger/20" : "btn-primary"}`}>
          {running ? "Pause" : "Start"}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <div className="font-display font-700 text-xl text-ink">{sessions}</div>
          <div className="text-[10px] text-ink-faint uppercase">Sessions</div>
        </div>
        <div className="card p-4 text-center">
          <div className="font-display font-700 text-xl text-ink">{Math.round(totalFocusTime / 60)}m</div>
          <div className="text-[10px] text-ink-faint uppercase">Focus Time</div>
        </div>
        <div className="card p-4 text-center">
          <div className="font-display font-700 text-xl text-brand">{sessions >= 4 ? "🔥" : sessions >= 2 ? "💪" : "🎯"}</div>
          <div className="text-[10px] text-ink-faint uppercase">{sessions >= 4 ? "On Fire" : sessions >= 2 ? "Good" : "Start"}</div>
        </div>
      </div>

      {/* Tips */}
      <div className="card p-4 border-l-4 border-l-brand">
        <div className="text-xs font-medium text-ink mb-1">💡 Pomodoro Technique</div>
        <div className="text-xs text-ink-muted">25 min focus → 5 min break → repeat. After 4 sessions, take a 15 min break. This method improves retention and prevents burnout.</div>
      </div>
    </div>
  );
}
