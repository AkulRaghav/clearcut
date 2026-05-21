"use client";
import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error);
    else setSent(true);
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-surface-soft">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-brand flex items-center justify-center mx-auto mb-4">
            <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7 text-white" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
          <h1 className="font-display font-800 text-2xl text-ink">Forgot Password</h1>
          <p className="text-sm text-ink-muted mt-1">Enter your email to receive a reset link</p>
        </div>

        <div className="card p-6">
          {sent ? (
            <div className="text-center py-4">
              <div className="text-4xl mb-3">📧</div>
              <h2 className="font-display font-700 text-lg text-ink mb-2">Check your email</h2>
              <p className="text-sm text-ink-muted mb-4">
                If an account exists with <strong>{email}</strong>, we've sent a password reset link.
              </p>
              <p className="text-xs text-ink-faint">The link expires in 1 hour. Check your spam folder if you don't see it.</p>
              <Link href="/login" className="btn-primary mt-6 inline-flex">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="bg-danger-faint border border-danger/20 text-danger text-sm rounded-xl px-4 py-2.5">{error}</div>}
              <div>
                <label className="block text-sm font-medium text-ink-soft mb-1.5">Email Address</label>
                <input type="email" className="input" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center disabled:opacity-60">
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
              <div className="text-center">
                <Link href="/login" className="text-sm text-brand hover:underline">← Back to Login</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
