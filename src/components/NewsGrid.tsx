"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { NewsItem, VibeSnapshot } from "@/types";
import NewsCard from "./NewsCard";

// ── Category filter config ────────────────────────────────────────────────────

const CATEGORIES = [
  { label: "All", color: "var(--text-secondary)" },
  { label: "Breaking Models", color: "var(--neon-models)" },
  { label: "The Lab", color: "var(--neon-lab)" },
  { label: "Regulation & Ethics", color: "var(--neon-regulation)" },
  { label: "Vibe Shifts", color: "var(--neon-vibe)" },
] as const;

// ── Source platform detection ─────────────────────────────────────────────────

function getPlatform(sourceName: string): string {
  const s = sourceName.toLowerCase().trim();
  if (s.includes("reddit")) return "Reddit";
  if (s === "x" || s.includes("twitter") || s.startsWith("x/") || s === "x (twitter)") return "X";
  if (s.includes("substack")) return "Substack";
  if (s.includes("youtube")) return "YouTube";
  return "News";
}

const PLATFORM_ICONS: Record<string, string> = {
  All:       "✦",
  Reddit:    "🟠",
  X:         "𝕏",
  Substack:  "📨",
  YouTube:   "▶",
  News:      "📰",
};

// ── Types ─────────────────────────────────────────────────────────────────────

interface TaggedItem {
  item: NewsItem;
  key: string;
}

interface NewsGroup {
  date: string;
  vibeLabel: string;
  score: number;
  items: NewsItem[];
}

interface Props {
  initialItems: NewsItem[];
  initialDate: string;
  initialLabel: string;
  initialScore: number;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function NewsGrid({ initialItems, initialDate, initialLabel, initialScore }: Props) {
  const [groups, setGroups] = useState<NewsGroup[]>([{
    date: initialDate,
    vibeLabel: initialLabel,
    score: initialScore,
    items: initialItems,
  }]);
  const [nextOffset, setNextOffset] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const sentinelRef = useRef<HTMLDivElement>(null);

  // ── Infinite scroll loader ─────────────────────────────────────────────────

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/history?offset=${nextOffset}&limit=1`);
      const data: VibeSnapshot[] = await res.json();
      if (!data.length) {
        setHasMore(false);
        return;
      }
      const vibe = data[0];
      setGroups(prev => [
        ...prev,
        { date: vibe.created_at, vibeLabel: vibe.vibe_label, score: vibe.overall_vibe_score, items: vibe.news_items },
      ]);
      setNextOffset(o => o + 1);
    } catch {
      // fail silently
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, nextOffset]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => { if (entries[0].isIntersecting) loadMore(); },
      { threshold: 0.1 }
    );
    const el = sentinelRef.current;
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  // ── Flatten + tag items ────────────────────────────────────────────────────

  const tagged: TaggedItem[] = groups.flatMap((group, gi) =>
    group.items.map((item, ii) => ({ item, key: `g${gi}-i${ii}` }))
  );

  // ── Derive present source platforms ───────────────────────────────────────

  const presentPlatforms = Array.from(new Set(tagged.map(({ item }) => getPlatform(item.source_name)))).sort();
  const sourceOptions = ["All", ...presentPlatforms];

  // ── Apply filters ──────────────────────────────────────────────────────────

  const filtered = tagged.filter(({ item }) => {
    if (categoryFilter !== "All" && item.category !== categoryFilter) return false;
    if (sourceFilter !== "All" && getPlatform(item.source_name) !== sourceFilter) return false;
    return true;
  });

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <section className="w-full">

      {/* Header row */}
      <div className="flex items-center gap-3 mb-5">
        <h2
          className="text-sm font-semibold tracking-[0.2em] uppercase"
          style={{ color: "var(--text-muted)" }}
        >
          SIGNALS
        </h2>
        <span
          className="text-xs px-2 py-0.5 rounded-full font-mono"
          style={{ color: "var(--text-secondary)", background: "rgba(255,255,255,0.05)" }}
        >
          {filtered.length}
        </span>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2 mb-3">
        {CATEGORIES.map(({ label, color }) => {
          const active = categoryFilter === label;
          return (
            <button
              key={label}
              onClick={() => setCategoryFilter(label)}
              className="text-xs px-3 py-1.5 rounded-full font-medium transition-all duration-150"
              style={{
                background: active ? `${color}1a` : "rgba(255,255,255,0.04)",
                border: `1px solid ${active ? `${color}55` : "var(--border-subtle)"}`,
                color: active ? color : "var(--text-muted)",
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Source platform pills */}
      <div className="flex flex-wrap gap-2 mb-7">
        {sourceOptions.map(src => {
          const active = sourceFilter === src;
          const icon = PLATFORM_ICONS[src] ?? "•";
          return (
            <button
              key={src}
              onClick={() => setSourceFilter(src)}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium transition-all duration-150"
              style={{
                background: active ? "rgba(96,165,250,0.12)" : "rgba(255,255,255,0.04)",
                border: `1px solid ${active ? "rgba(96,165,250,0.45)" : "var(--border-subtle)"}`,
                color: active ? "#60a5fa" : "var(--text-muted)",
              }}
            >
              <span className="leading-none">{icon}</span>
              <span>{src}</span>
            </button>
          );
        })}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div
          className="flex items-center justify-center h-40 rounded-xl"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }}
        >
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No signals match this filter.
          </p>
        </div>
      )}

      {/* Cards grid */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(({ item, key }) => (
            <NewsCard key={key} item={item} />
          ))}
        </div>
      )}

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="flex items-center justify-center py-10">
        {isLoading && (
          <div className="flex items-center gap-2" style={{ color: "var(--text-muted)" }}>
            <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            <span className="text-xs">Loading older signals…</span>
          </div>
        )}
        {!hasMore && groups.length > 1 && (
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            ✦ All signals loaded
          </p>
        )}
      </div>

    </section>
  );
}
