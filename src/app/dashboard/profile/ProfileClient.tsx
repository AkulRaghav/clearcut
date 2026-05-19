"use client";
// src/app/dashboard/profile/ProfileClient.tsx
import { useState } from "react";
import { format } from "date-fns";
import { useSession } from "next-auth/react";

interface ProfileData {
  user: { id: string; name: string; email: string; createdAt: string };
  stats: {
    preliDone: number;
    mainsDone: number;
    totalTests: number;
    preliTotal: number;
    mainsTotal: number;
  };
}

export default function ProfileClient({ data }: { data: ProfileData }) {
  const { update } = useSession();
  const [name, setName] = useState(data.user.name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error });
      } else {
        await update({ name: data.name });
        setMessage({ type: "success", text: "Profile updated successfully." });
        setCurrentPassword("");
        setNewPassword("");
      }
    } catch {
      setMessage({ type: "error", text: "Something went wrong." });
    } finally {
      setSaving(false);
    }
  };

  const preliPct = data.stats.preliTotal
    ? Math.round((data.stats.preliDone / data.stats.preliTotal) * 100)
    : 0;
  const mainsPct = data.stats.mainsTotal
    ? Math.round((data.stats.mainsDone / data.stats.mainsTotal) * 100)
    : 0;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="page-title">Profile & Settings</h1>
        <p className="text-ink-muted text-sm mt-1">
          Manage your account and view your preparation summary.
        </p>
      </div>

      {/* Stats summary */}
      <div className="card p-5">
        <h2 className="font-display font-700 text-sm text-ink mb-4">Your Progress Summary</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-xl bg-brand-faint">
            <div className="font-display font-700 text-2xl text-brand">{preliPct}%</div>
            <div className="text-xs text-ink-muted mt-1">Prelims Done</div>
            <div className="text-xs text-ink-faint">{data.stats.preliDone}/{data.stats.preliTotal}</div>
          </div>
          <div className="text-center p-3 rounded-xl bg-violet-50">
            <div className="font-display font-700 text-2xl text-violet-700">{mainsPct}%</div>
            <div className="text-xs text-ink-muted mt-1">Mains Done</div>
            <div className="text-xs text-ink-faint">{data.stats.mainsDone}/{data.stats.mainsTotal}</div>
          </div>
          <div className="text-center p-3 rounded-xl bg-success-faint">
            <div className="font-display font-700 text-2xl text-success">{data.stats.totalTests}</div>
            <div className="text-xs text-ink-muted mt-1">Mocks Logged</div>
            <div className="text-xs text-ink-faint">total tests</div>
          </div>
        </div>
      </div>

      {/* Account info */}
      <div className="card p-5">
        <h2 className="font-display font-700 text-sm text-ink mb-1">Account Information</h2>
        <p className="text-xs text-ink-faint mb-4">
          Member since {format(new Date(data.user.createdAt), "d MMMM yyyy")}
        </p>
        <div className="flex items-center gap-4 p-4 bg-surface-soft rounded-xl">
          <div className="w-14 h-14 rounded-full bg-brand/10 flex items-center justify-center flex-shrink-0">
            <span className="font-display font-700 text-2xl text-brand">
              {data.user.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <div className="font-display font-700 text-base text-ink">{data.user.name}</div>
            <div className="text-sm text-ink-muted">{data.user.email}</div>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="card p-5">
        <h2 className="font-display font-700 text-sm text-ink mb-4">Edit Profile</h2>

        {message && (
          <div
            className={`text-sm rounded-lg px-4 py-2.5 mb-4 ${
              message.type === "success"
                ? "bg-success-faint border border-success/20 text-success"
                : "bg-danger-faint border border-danger/20 text-danger"
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Email Address</label>
            <input
              className="input bg-surface-muted cursor-not-allowed"
              value={data.user.email}
              disabled
            />
            <p className="text-xs text-ink-faint mt-1">Email cannot be changed.</p>
          </div>

          <div className="border-t border-surface-border pt-4">
            <p className="text-sm font-medium text-ink mb-3">Change Password</p>
            <div className="space-y-3">
              <div>
                <label className="label">Current Password</label>
                <input
                  type="password"
                  className="input"
                  placeholder="Leave blank to keep current"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div>
                <label className="label">New Password</label>
                <input
                  type="password"
                  className="input"
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={newPassword ? 6 : undefined}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>

      {/* Motivational footer */}
      <div className="text-center py-4">
        <p className="text-sm text-ink-faint italic">
          &quot;Success is the sum of small efforts, repeated day in and day out.&quot;
        </p>
        <p className="text-xs text-ink-faint mt-1">— Robert Collier</p>
      </div>
    </div>
  );
}
