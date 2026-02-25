"use client";

import { NewsItem, NewsCategory } from "@/types";
import { ExternalLink } from "lucide-react";

const categoryColors: Record<string, string> = {
  "Breaking Models": "var(--neon-models)",
  "The Lab": "var(--neon-lab)",
  "Regulation & Ethics": "var(--neon-regulation)",
  "Vibe Shifts": "var(--neon-vibe)",
};

const defaultAccent = "var(--neon-models)";

function getSentimentColor(score: number): string {
  if (score >= 65) return "var(--vibe-hype)";
  if (score >= 35) return "var(--vibe-neutral)";
  return "var(--vibe-doom)";
}

interface NewsCardProps {
  item: NewsItem;
}

export default function NewsCard({ item }: NewsCardProps) {
  const accentColor = categoryColors[item.category] ?? defaultAccent;
  const sentimentColor = getSentimentColor(item.sentiment_score);

  return (
    <article
      className="group flex flex-col rounded-xl p-5 transition-all duration-150 ease-in-out cursor-default"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-subtle)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "var(--bg-card-hover)";
        e.currentTarget.style.borderColor = "var(--border-active)";
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "var(--bg-card)";
        e.currentTarget.style.borderColor = "var(--border-subtle)";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {/* Top row: category + source/sentiment */}
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-[11px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider"
          style={{
            color: accentColor,
            background: `${accentColor}15`,
            border: `1px solid ${accentColor}30`,
          }}
        >
          {item.category}
        </span>
        <div className="flex items-center gap-2">
          <span
            className="text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
            {item.source_name}
          </span>
          <span
            className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded"
            style={{
              color: sentimentColor,
              background: `${sentimentColor}15`,
            }}
          >
            {item.sentiment_score}
          </span>
        </div>
      </div>

      {/* Title */}
      <h3
        className="font-bold text-[15px] leading-snug mb-2 line-clamp-2"
        style={{ color: "var(--text-primary)" }}
      >
        {item.title}
      </h3>

      {/* Summary */}
      <p
        className="text-sm leading-relaxed mb-3 line-clamp-3 flex-1"
        style={{ color: "var(--text-secondary)" }}
      >
        {item.summary}
      </p>

      {/* Why it matters */}
      <div
        className="pt-3 mb-4"
        style={{ borderTop: "1px solid var(--border-subtle)" }}
      >
        <p
          className="text-xs italic"
          style={{ color: "var(--text-muted)" }}
        >
          {item.why_it_matters}
        </p>
      </div>

      {/* Footer: Read Source link */}
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs font-medium mt-auto transition-colors duration-150"
        style={{ color: accentColor }}
      >
        Read Source <ExternalLink size={12} />
      </a>
    </article>
  );
}
