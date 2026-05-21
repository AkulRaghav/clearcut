"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("Passwords do not match"); return; }
    setLoading(true);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error);
    else setSuccess(true);
    setLoading(false);
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-surface-soft">
        <div className="card p-8 text-center max-w-md">
          <div className="text-4xl mb-3">⚠️</div>
          <h2 className="font-display font-700 text-lg text-ink mb-2">Invalid Reset Link</h2>
          <p className="text-sm text-ink-muted mb-4">This link is invalid or has expired.</p>
          <Link href="/forgot-password" className="btn-primary inline-flex">Request New Link</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-surface-soft">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display font-800 text-2xl text-ink">Reset Password</h1>
          <p className="text-sm text-ink-muted mt-1">Create a new strong password</p>
        </div>

        <div className="card p-6">
          {success ? (
            <div className="text-center py-4">
              <div className="text-4xl mb-3">✅</div>
              <h2 className="font-display font-700 text-lg text-ink mb-2">Password Reset!</h2>
              <p className="text-sm text-ink-muted mb-4">Your password has been updated successfully.</p>
              <Link href="/login" className="btn-primary inline-flex">Go to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="bg-danger-faint border border-danger/20 text-danger text-sm rounded-xl px-4 py-2.5">{error}</div>}
              <div>
                <label className="block text-sm font-medium text-ink-soft mb-1.5">New Password</label>
                <div className="relative">
                  <input type={showPw ? "text" : "password"} className="input pr-10" placeholder="Min 8 chars, uppercase, number, special" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink text-xs">{showPw ? "Hide" : "Show"}</button>
                </div>
                <div className="mt-2 space-y-1">
                  {[
                    { test: password.length >= 8, label: "8+ characters" },
                    { test: /[A-Z]/.test(password), label: "Uppercase letter" },
                    { test: /[a-z]/.test(password), label: "Lowercase letter" },
                    { test: /[0-9]/.test(password), label: "Number" },
                    { test: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password), label: "Special character" },
                  ].map(r => (
                    <div key={r.label} className={`text-xs flex items-center gap-1.5 ${r.test ? "text-success" : "text-ink-faint"}`}>
                      {r.test ? "✓" : "○"} {r.label}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-soft mb-1.5">Confirm Password</label>
                <input type="password" className="input" placeholder="Re-enter password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center disabled:opacity-60">
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
