"use client";

import { useEffect, useState } from "react";

interface VibeMeterProps {
  score: number;
  label: string;
}

function getVibeColor(score: number): string {
  if (score <= 33) {
    // doom → neutral interpolation
    const t = score / 33;
    return interpolateColor("#ef4444", "#eab308", t);
  } else if (score <= 66) {
    const t = (score - 33) / 33;
    return interpolateColor("#eab308", "#22c55e", t);
  } else {
    const t = (score - 66) / 34;
    return interpolateColor("#22c55e", "#22c55e", t);
  }
}

function interpolateColor(c1: string, c2: string, t: number): string {
  const r1 = parseInt(c1.slice(1, 3), 16);
  const g1 = parseInt(c1.slice(3, 5), 16);
  const b1 = parseInt(c1.slice(5, 7), 16);
  const r2 = parseInt(c2.slice(1, 3), 16);
  const g2 = parseInt(c2.slice(3, 5), 16);
  const b2 = parseInt(c2.slice(5, 7), 16);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

export default function VibeMeter({ score, label }: VibeMeterProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => setAnimatedScore(score), 100);
    return () => clearTimeout(timeout);
  }, [score]);

  const vibeColor = getVibeColor(score);

  // SVG arc math
  const radius = 120;
  const strokeWidth = 12;
  const cx = 150;
  const cy = 140;
  const circumference = Math.PI * radius; // Half circle
  const fillLength = (animatedScore / 100) * circumference;

  // Arc path for a semicircle (left to right, sweeping upward)
  const arcPath = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`;

  return (
    <div
      className="relative flex flex-col items-center p-8 rounded-2xl mx-auto max-w-md w-full"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-subtle)",
        boxShadow: `0 0 60px -20px ${vibeColor}33`,
      }}
    >
      <svg
        viewBox="0 0 300 160"
        className="w-full max-w-[300px]"
      >
        {/* Background arc */}
        <path
          d={arcPath}
          fill="none"
          stroke="var(--text-muted)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          opacity={0.3}
        />
        {/* Filled arc */}
        <path
          d={arcPath}
          fill="none"
          stroke={vibeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - fillLength}
          style={{
            transition: "stroke-dashoffset 1.2s ease-out, stroke 1.2s ease-out",
          }}
        />
        {/* Score text */}
        <text
          x={cx}
          y={cy - 30}
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="48"
          fontWeight="700"
          fontFamily="var(--font-mono), monospace"
        >
          {animatedScore}
        </text>
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="14"
          fontFamily="var(--font-mono), monospace"
        >
          / 100
        </text>
      </svg>

      {/* Vibe label */}
      <p
        className="text-lg font-semibold mt-2 text-center"
        style={{ color: vibeColor }}
      >
        {label}
      </p>

      {/* Scale labels */}
      <div className="flex justify-between w-full mt-4 px-4">
        <span className="text-xs" style={{ color: "var(--vibe-doom)" }}>
          Doomer 💀
        </span>
        <span className="text-xs" style={{ color: "var(--vibe-neutral)" }}>
          Neutral 😐
        </span>
        <span className="text-xs" style={{ color: "var(--vibe-hype)" }}>
          Euphoric 🚀
        </span>
      </div>
    </div>
  );
}
