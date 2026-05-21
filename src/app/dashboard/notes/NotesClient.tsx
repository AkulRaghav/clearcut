"use client";
import { useState } from "react";

const NOTE_TYPES = [
  { id: "revision", label: "Quick Revision", icon: "⚡", desc: "1-minute revision notes" },
  { id: "formulas", label: "Formula Sheet", icon: "🧮", desc: "All important formulas" },
  { id: "shortcuts", label: "Shortcuts & Tricks", icon: "💡", desc: "Exam-level shortcuts" },
  { id: "vocabulary", label: "Vocabulary List", icon: "📖", desc: "Important words" },
  { id: "grammar", label: "Grammar Rules", icon: "✏️", desc: "Error spotting rules" },
  { id: "gk", label: "GK Facts", icon: "🌍", desc: "Static GK summary" },
  { id: "current", label: "Current Affairs", icon: "📰", desc: "Recent events" },
  { id: "strategy", label: "Exam Strategy", icon: "🎯", desc: "Topper strategies" },
];

const TOPICS = ["Percentage", "Profit & Loss", "Time & Work", "Ratio", "Algebra", "Geometry", "Trigonometry", "Coding-Decoding", "Series", "Blood Relations", "Error Spotting", "Idioms", "Polity", "History", "Geography"];

export default function NotesClient() {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function generateNote() {
    if (!selectedType) return;
    setLoading(true); setNote(null);
    const typeLabel = NOTE_TYPES.find(n => n.id === selectedType)?.label || "";
    const topicStr = selectedTopic || "all important topics";

    // Build a very specific prompt that the AI engine can handle properly
    let prompt = "";
    switch (selectedType) {
      case "formulas":
        prompt = `List all important ${topicStr} formulas for SSC CGL exam. Give each formula with its name, the formula itself, and a one-line usage note. Format clearly with bullet points.`;
        break;
      case "shortcuts":
        prompt = `Give me the top 10 shortcuts and tricks for ${topicStr} that are used in SSC CGL exam. For each trick, show the shortcut method and a quick example.`;
        break;
      case "revision":
        prompt = `Create a quick 1-minute revision summary for ${topicStr} covering all key points an SSC CGL aspirant must remember. Use bullet points, keep it concise.`;
        break;
      case "vocabulary":
        prompt = `Give me 20 important vocabulary words (with meanings, synonyms, and antonyms) that are frequently asked in SSC CGL English section. Format as a clear list.`;
        break;
      case "grammar":
        prompt = `Explain the top 10 grammar rules tested in SSC CGL Error Spotting questions. For each rule, give the rule, an example of the error, and the correction.`;
        break;
      case "gk":
        prompt = `Give me 25 important static GK facts for SSC CGL covering: Indian History, Polity, Geography, Science, and Economy. Format as quick-fire bullet points.`;
        break;
      case "current":
        prompt = `Summarize the 10 most important current affairs events relevant for SSC CGL exam from 2024. For each, give: event name, date, key facts, and why it matters for the exam.`;
        break;
      case "strategy":
        prompt = `Give a detailed exam strategy for SSC CGL ${topicStr !== "all important topics" ? topicStr + " section" : "Tier-I"}. Include: time allocation, attempt order, accuracy tips, negative marking strategy, and section-wise approach.`;
        break;
      default:
        prompt = `Generate ${typeLabel} for SSC CGL on ${topicStr}. Be specific, exam-focused, and include key points.`;
    }

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: prompt }),
    });
    const data = await res.json();
    setNote(data.message);
    setLoading(false);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">AI Notes Generator</h1>
        <p className="text-sm text-ink-muted mt-1">Generate personalized revision notes, formulas, and cheat sheets</p>
      </div>

      {/* Note Type Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {NOTE_TYPES.map(t => (
          <button key={t.id} onClick={() => setSelectedType(t.id)}
            className={`card p-4 text-left transition-all ${selectedType === t.id ? "ring-2 ring-brand shadow-glow" : "hover:shadow-card-hover"}`}>
            <span className="text-xl">{t.icon}</span>
            <div className="text-xs font-semibold text-ink mt-2">{t.label}</div>
            <div className="text-[10px] text-ink-faint mt-0.5">{t.desc}</div>
          </button>
        ))}
      </div>

      {/* Topic Selector */}
      {selectedType && (
        <div className="card p-5 animate-slide-up">
          <label className="label">Choose a topic (optional)</label>
          <div className="flex flex-wrap gap-2 mt-2">
            <button onClick={() => setSelectedTopic("")} className={`toggle-pill ${!selectedTopic ? "active" : ""}`}>All Topics</button>
            {TOPICS.map(t => (
              <button key={t} onClick={() => setSelectedTopic(t)} className={`toggle-pill ${selectedTopic === t ? "active" : ""}`}>{t}</button>
            ))}
          </div>
          <button onClick={generateNote} disabled={loading} className="btn-primary mt-4 w-full disabled:opacity-40">
            {loading ? "✦ Generating..." : "✦ Generate Notes"}
          </button>
        </div>
      )}

      {/* Generated Note */}
      {note && (
        <div className="card p-6 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-lg">{NOTE_TYPES.find(n => n.id === selectedType)?.icon}</span>
              <span className="text-sm font-semibold text-ink">{NOTE_TYPES.find(n => n.id === selectedType)?.label}{selectedTopic ? ` — ${selectedTopic}` : ""}</span>
            </div>
            <button onClick={() => navigator.clipboard.writeText(note)} className="btn-ghost text-xs">📋 Copy</button>
          </div>
          <div className="text-sm text-ink leading-relaxed whitespace-pre-wrap border-t border-surface-border pt-4">{note}</div>
        </div>
      )}
    </div>
  );
}
