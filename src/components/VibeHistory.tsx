"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { VibeSnapshot } from "@/types";

interface ChartDataPoint {
  day: string;
  score: number;
  label: string;
  date: string;
}

function formatDay(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "short" });
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartDataPoint }>;
}) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;

  return (
    <div
      className="rounded-lg px-3 py-2 text-xs"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-active)",
      }}
    >
      <p style={{ color: "var(--text-primary)" }} className="font-semibold">
        {data.date}
      </p>
      <p style={{ color: "var(--vibe-hype)" }} className="font-mono">
        Score: {data.score}
      </p>
      <p style={{ color: "var(--text-secondary)" }}>{data.label}</p>
    </div>
  );
}

export default function VibeHistory() {
  const [data, setData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/history")
      .then((res) => res.json())
      .then((vibes: VibeSnapshot[]) => {
        const chartData = vibes
          .reverse()
          .map((v) => ({
            day: formatDay(v.created_at),
            score: v.overall_vibe_score,
            label: v.vibe_label,
            date: new Date(v.created_at).toLocaleDateString(),
          }));
        setData(chartData);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="w-full">
        <h2
          className="text-sm font-semibold tracking-[0.2em] uppercase mb-6"
          style={{ color: "var(--text-muted)" }}
        >
          7-DAY VIBE HISTORY
        </h2>
        <div
          className="h-48 rounded-xl animate-pulse"
          style={{ background: "var(--bg-card)" }}
        />
      </section>
    );
  }

  if (data.length === 0) {
    return (
      <section className="w-full">
        <h2
          className="text-sm font-semibold tracking-[0.2em] uppercase mb-6"
          style={{ color: "var(--text-muted)" }}
        >
          7-DAY VIBE HISTORY
        </h2>
        <div
          className="h-48 rounded-xl flex items-center justify-center"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Not enough data yet. Check back tomorrow.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full">
      <h2
        className="text-sm font-semibold tracking-[0.2em] uppercase mb-6"
        style={{ color: "var(--text-muted)" }}
      >
        7-DAY VIBE HISTORY
      </h2>
      <div
        className="rounded-xl p-4"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="vibeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#44445a", fontSize: 12 }}
            />
            <YAxis
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#44445a", fontSize: 12 }}
              width={30}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#22c55e"
              strokeWidth={2}
              fill="url(#vibeGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
