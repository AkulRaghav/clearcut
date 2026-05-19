// src/app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-surface-soft">
      <div className="text-center">
        <div className="text-7xl mb-4">🔍</div>
        <h1 className="font-display font-800 text-4xl text-ink mb-2">404</h1>
        <p className="text-ink-muted text-lg mb-6">This page doesn&apos;t exist.</p>
        <Link href="/dashboard" className="btn-primary">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
