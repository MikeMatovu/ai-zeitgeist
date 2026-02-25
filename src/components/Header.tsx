"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

function getRelativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays}d ago`;
}

interface HeaderProps {
  lastUpdated: string | null;
}

export default function Header({ lastUpdated }: HeaderProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/refresh", { method: "POST" });
      if (res.ok) {
        window.location.reload();
      }
    } catch {
      // Silently fail — user can retry
    } finally {
      setIsRefreshing(false);
    }
  }

  return (
    <header
      className="flex items-center justify-between px-6 py-4 w-full"
      style={{ borderBottom: "1px solid var(--border-subtle)" }}
    >
      <div className="flex items-center gap-3">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-400" />
        </span>
        <div>
          <h1
            className="text-lg font-bold tracking-wider"
            style={{ fontFamily: "var(--font-mono), monospace" }}
          >
            AI ZEITGEIST
          </h1>
          <p
            className="text-xs tracking-widest uppercase"
            style={{ color: "var(--text-muted)" }}
          >
            The Signal. Not the Noise.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {lastUpdated && (
          <span
            className="text-xs hidden sm:inline"
            style={{ color: "var(--text-muted)" }}
          >
            Updated {getRelativeTime(lastUpdated)}
          </span>
        )}
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="p-2 rounded-full transition-colors duration-150 hover:bg-white/5 disabled:opacity-50"
          aria-label="Refresh data"
        >
          <RefreshCw
            size={18}
            className={isRefreshing ? "animate-spin" : ""}
            style={{ color: "var(--text-secondary)" }}
          />
        </button>
      </div>
    </header>
  );
}
