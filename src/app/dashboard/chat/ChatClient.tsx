"use client";
import { useState, useEffect, useRef } from "react";
import { ChatSessionData, ChatMessageData } from "@/types";

const STARTERS = [
  { icon: "📋", text: "Create a 10-hour study plan with breaks" },
  { icon: "📊", text: "Analyze my mock performance" },
  { icon: "💡", text: "Explain percentage shortcuts" },
  { icon: "⏱️", text: "How many months to crack SSC CGL?" },
  { icon: "📝", text: "Give me 5 practice questions" },
  { icon: "🎯", text: "What should I study today?" },
  { icon: "🔄", text: "Create a revision plan for weak topics" },
  { icon: "🧮", text: "Explain Time & Work LCM method" },
];

export default function ChatClient() {
  const [sessions, setSessions] = useState<ChatSessionData[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageData[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchSessions(); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function fetchSessions() {
    const r = await fetch("/api/chat/sessions");
    if (r.ok) setSessions(await r.json());
  }
  async function loadSession(id: string) {
    setActiveSession(id); setShowSidebar(false);
    const r = await fetch(`/api/chat/sessions/${id}`);
    if (r.ok) { const d = await r.json(); setMessages(d.messages); }
  }
  function startNew() { setActiveSession(null); setMessages([]); setSuggestions([]); setShowSidebar(false); }
  async function deleteSession(id: string) {
    await fetch(`/api/chat/sessions?id=${id}`, { method: "DELETE" });
    setSessions(p => p.filter(s => s.id !== id));
    if (activeSession === id) startNew();
  }

  async function send(text?: string) {
    const msg = text || input.trim();
    if (!msg || sending) return;
    setInput(""); setSending(true); setSuggestions([]);
    setMessages(p => [...p, { id: `u-${Date.now()}`, role: "user", content: msg, createdAt: new Date().toISOString() }]);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: msg, sessionId: activeSession }) });
      const data = await res.json();
      if (!activeSession && data.sessionId) { setActiveSession(data.sessionId); fetchSessions(); }
      if (data.suggestions) setSuggestions(data.suggestions);
      setMessages(p => [...p, { id: `a-${Date.now()}`, role: "assistant", content: data.message, createdAt: new Date().toISOString() }]);
    } catch { setMessages(p => [...p, { id: `e-${Date.now()}`, role: "assistant", content: "Something went wrong. Please try again.", createdAt: new Date().toISOString() }]); }
    finally { setSending(false); }
  }

  async function regenerate() {
    const lastUser = [...messages].reverse().find(m => m.role === "user");
    if (!lastUser) return;
    setMessages(p => p.slice(0, -1));
    await send(lastUser.content);
  }

  function copyText(id: string, text: string) { navigator.clipboard.writeText(text); setCopiedId(id); setTimeout(() => setCopiedId(null), 2000); }
  async function feedback(msgId: string, value: number) { await fetch("/api/chat/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messageId: msgId, feedback: value }) }); }
  function onKey(e: React.KeyboardEvent) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }

  return (
    <div className="flex h-[calc(100vh-7rem)] md:h-[calc(100vh-4rem)] -mx-4 sm:-mx-6 -my-6 md:-my-8 overflow-hidden">
      {/* Sidebar — Chat History */}
      <div className={`${showSidebar ? "fixed inset-0 z-40 md:relative md:inset-auto" : "hidden md:block"} md:w-72 flex-shrink-0`}>
        {showSidebar && <div className="absolute inset-0 bg-black/40 md:hidden" onClick={() => setShowSidebar(false)} />}
        <div className="relative h-full w-72 flex flex-col z-10 border-r border-surface-border" style={{ background: "var(--surface)" }}>
          <div className="p-4 border-b border-surface-border">
            <button onClick={startNew} className="btn-primary w-full text-xs">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg>
              New Conversation
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {sessions.length === 0 ? (
              <div className="text-center py-12 px-4">
                <div className="text-2xl mb-2 opacity-40">💬</div>
                <p className="text-xs text-ink-faint">No conversations yet</p>
                <p className="text-[10px] text-ink-faint mt-1">Start a chat to get personalized study help</p>
              </div>
            ) : sessions.map(s => (
              <div key={s.id} onClick={() => loadSession(s.id)}
                className={`group flex items-center gap-2 p-3 rounded-xl cursor-pointer transition-all ${activeSession === s.id ? "bg-brand-faint border border-brand/20" : "hover:bg-surface-muted"}`}>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-ink truncate">{s.title}</div>
                  <div className="text-[10px] text-ink-faint truncate mt-0.5">{s.lastMessage}</div>
                </div>
                <button onClick={e => { e.stopPropagation(); deleteSession(s.id); }} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-ink-faint hover:text-danger hover:bg-danger-faint transition-all">
                  <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path d="M5.28 4.22a.75.75 0 00-1.06 1.06L6.94 8l-2.72 2.72a.75.75 0 101.06 1.06L8 9.06l2.72 2.72a.75.75 0 101.06-1.06L9.06 8l2.72-2.72a.75.75 0 00-1.06-1.06L8 6.94 5.28 4.22z" /></svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0" style={{ background: "var(--surface-soft)" }}>
        {/* Header */}
        <div className="px-4 py-3 border-b border-surface-border flex items-center gap-3" style={{ background: "var(--surface)" }}>
          <button onClick={() => setShowSidebar(!showSidebar)} className="md:hidden p-2 rounded-xl hover:bg-surface-muted transition-colors">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-ink-muted"><path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10zm0 5.25a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" /></svg>
          </button>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg, var(--brand), var(--accent))" }}>
            <span className="text-white text-sm font-bold">✦</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-ink">ClearCut AI</div>
            <div className="text-[11px] text-ink-faint">Your SSC CGL Study Mentor</div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-glow" />
            <span className="text-[10px] text-ink-faint">Online</span>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          {messages.length === 0 ? (
            /* Empty State — Premium Welcome */
            <div className="max-w-2xl mx-auto text-center py-8 animate-fade-in">
              {/* AI Orb */}
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full animate-glow" style={{ background: "radial-gradient(circle, rgba(0,136,145,0.3) 0%, transparent 70%)" }} />
                <div className="absolute inset-2 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, var(--brand), var(--accent))", boxShadow: "var(--shadow-glow)" }}>
                  <span className="text-white text-2xl">✦</span>
                </div>
              </div>

              <h2 className="font-display font-800 text-xl text-ink mb-2">How can I help you prepare?</h2>
              <p className="text-sm text-ink-muted mb-8 max-w-md mx-auto">I'm your personalized SSC CGL mentor. I know your strengths, weaknesses, and progress. Ask me anything.</p>

              {/* Quick Action Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg mx-auto">
                {STARTERS.map(s => (
                  <button key={s.text} onClick={() => send(s.text)}
                    className="flex items-center gap-3 p-3.5 rounded-xl text-left transition-all hover:scale-[1.02] border border-surface-border hover:border-brand/30 hover:shadow-glow"
                    style={{ background: "var(--surface)" }}>
                    <span className="text-lg flex-shrink-0">{s.icon}</span>
                    <span className="text-xs text-ink-soft leading-snug">{s.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Conversation */
            <div className="max-w-3xl mx-auto space-y-5">
              {messages.map((msg, idx) => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-slide-up`} style={{ animationDelay: `${idx * 0.05}s` }}>
                  <div className={`max-w-[85%] group relative`}>
                    {/* Avatar for assistant */}
                    {msg.role === "assistant" && (
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: "linear-gradient(135deg, var(--brand), var(--accent))" }}>
                          <span className="text-white text-[9px] font-bold">✦</span>
                        </div>
                        <span className="text-[10px] text-ink-faint font-medium">ClearCut AI</span>
                      </div>
                    )}

                    {/* Message Bubble */}
                    <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "text-white rounded-br-md"
                        : "rounded-bl-md border border-surface-border"
                    }`} style={msg.role === "user"
                      ? { background: "linear-gradient(135deg, #008891, #006d75)", boxShadow: "0 2px 12px rgba(0,136,145,0.2)" }
                      : { background: "var(--surface)", boxShadow: "var(--shadow-card)" }
                    }>
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    </div>

                    {/* Actions for assistant messages */}
                    {msg.role === "assistant" && (
                      <div className="flex items-center gap-0.5 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => copyText(msg.id, msg.content)} className="p-1.5 rounded-lg text-ink-faint hover:text-brand hover:bg-brand-faint transition-colors" title="Copy">
                          {copiedId === msg.id
                            ? <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 text-teal-500"><path d="M12.416 3.376a.75.75 0 01.208 1.04l-5 7.5a.75.75 0 01-1.154.114l-3-3a.75.75 0 011.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 011.04-.207z" /></svg>
                            : <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5"><path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 010 1.5h-1.5a.25.25 0 00-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 00.25-.25v-1.5a.75.75 0 011.5 0v1.5A1.75 1.75 0 019.25 16h-7.5A1.75 1.75 0 010 14.25v-7.5z" /><path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0114.25 11h-7.5A1.75 1.75 0 015 9.25v-7.5zm1.75-.25a.25.25 0 00-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 00.25-.25v-7.5a.25.25 0 00-.25-.25h-7.5z" /></svg>
                          }
                        </button>
                        <button onClick={() => feedback(msg.id, 1)} className="p-1.5 rounded-lg text-ink-faint hover:text-teal-500 hover:bg-teal-faint transition-colors" title="Helpful">
                          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5"><path d="M8.834.066C7.494-.04 6.5 1.097 6.5 2.5v1.65c0 .603-.223 1.178-.625 1.623L4.1 7.7a1.5 1.5 0 00-.45 1.07V13.5a1.5 1.5 0 001.5 1.5h6.1a1.5 1.5 0 001.471-1.206l.96-4.8A1.5 1.5 0 0012.21 7H9.5V2.5c0-.652.326-1.108.834-1.434z" /></svg>
                        </button>
                        <button onClick={() => feedback(msg.id, -1)} className="p-1.5 rounded-lg text-ink-faint hover:text-danger hover:bg-danger-faint transition-colors" title="Not helpful">
                          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5"><path d="M7.166 15.934C8.506 16.04 9.5 14.903 9.5 13.5v-1.65c0-.603.223-1.178.625-1.623L11.9 8.3a1.5 1.5 0 00.45-1.07V2.5A1.5 1.5 0 0010.85 1H4.75a1.5 1.5 0 00-1.471 1.206l-.96 4.8A1.5 1.5 0 003.79 9H6.5v4.5c0 .652-.326 1.108-.834 1.434z" /></svg>
                        </button>
                        {idx === messages.length - 1 && (
                          <button onClick={regenerate} className="p-1.5 rounded-lg text-ink-faint hover:text-brand hover:bg-brand-faint transition-colors" title="Regenerate">
                            <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5"><path d="M11.534 7h3.932a.25.25 0 01.192.41l-1.966 2.36a.25.25 0 01-.384 0l-1.966-2.36a.25.25 0 01.192-.41zm-11 2h3.932a.25.25 0 00.192-.41L2.692 6.23a.25.25 0 00-.384 0L.342 8.59A.25.25 0 00.534 9z" /><path d="M8 3a5 5 0 11-4.546 2.914.5.5 0 00-.908-.417A6 6 0 108 2v1z" /></svg>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {sending && (
                <div className="flex justify-start animate-fade-in">
                  <div className="flex items-center gap-2 px-4 py-3 rounded-2xl rounded-bl-md border border-surface-border" style={{ background: "var(--surface)" }}>
                    <div className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-brand animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 rounded-full bg-brand animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-2 h-2 rounded-full bg-brand animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                    <span className="text-[11px] text-ink-faint ml-1">Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && !sending && (
          <div className="px-4 py-2 border-t border-surface-border" style={{ background: "var(--surface)" }}>
            <div className="max-w-3xl mx-auto flex gap-2 overflow-x-auto pb-1">
              {suggestions.map(s => (
                <button key={s} onClick={() => send(s)} className="flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-medium border border-surface-border hover:border-brand/40 hover:shadow-glow transition-all whitespace-nowrap" style={{ background: "var(--surface-muted)", color: "var(--ink-soft)" }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="px-4 py-4 border-t border-surface-border" style={{ background: "var(--surface)" }}>
          <div className="max-w-3xl mx-auto">
            <div className="flex items-end gap-2 p-2 rounded-2xl border border-surface-border transition-all focus-within:border-brand focus-within:shadow-glow" style={{ background: "var(--surface-muted)" }}>
              <textarea
                value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKey}
                placeholder="Ask about SSC CGL preparation..."
                rows={1}
                className="flex-1 bg-transparent border-none outline-none resize-none text-sm px-2 py-1.5 min-h-[36px] max-h-[120px] placeholder:text-ink-faint"
                style={{ color: "var(--ink)" }}
                onInput={e => { const t = e.target as HTMLTextAreaElement; t.style.height = "36px"; t.style.height = Math.min(t.scrollHeight, 120) + "px"; }}
              />
              <button onClick={() => send()} disabled={!input.trim() || sending}
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-30"
                style={{ background: input.trim() ? "linear-gradient(135deg, #008891, #006d75)" : "var(--surface-border)" }}>
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white">
                  <path d="M3.105 2.289a.75.75 0 00-.826.95l1.414 4.925A1.5 1.5 0 005.135 9.25h6.115a.75.75 0 010 1.5H5.135a1.5 1.5 0 00-1.442 1.086l-1.414 4.926a.75.75 0 00.826.95 28.896 28.896 0 0015.293-7.154.75.75 0 000-1.115A28.897 28.897 0 003.105 2.289z" />
                </svg>
              </button>
            </div>
            <p className="text-[10px] text-ink-faint text-center mt-2">ClearCut AI uses your performance data to personalize responses. Press Enter to send.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
