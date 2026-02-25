import { getLatestVibe } from "@/lib/data";
import Header from "@/components/Header";
import VibeMeter from "@/components/VibeMeter";
import DailyBrief from "@/components/DailyBrief";
import NewsGrid from "@/components/NewsGrid";
import VibeHistory from "@/components/VibeHistory";
import SkeletonLoader from "@/components/SkeletonLoader";

export const dynamic = "force-dynamic";

export default async function Home() {
  const vibe = await getLatestVibe();

  if (!vibe) {
    return (
      <main className="min-h-screen">
        <Header lastUpdated={null} />
        <SkeletonLoader />
        <div className="text-center py-12">
          <p style={{ color: "var(--text-muted)" }} className="text-sm">
            No data yet. Hit the refresh button or trigger the cron endpoint to fetch your first vibe.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <Header lastUpdated={vibe.created_at} />
      <div className="flex flex-col gap-8 w-full max-w-6xl mx-auto px-6 py-8">
        <VibeMeter score={vibe.overall_vibe_score} label={vibe.vibe_label} />
        <DailyBrief text={vibe.daily_brief} timestamp={vibe.created_at} />
        <NewsGrid
          initialItems={vibe.news_items}
          initialDate={vibe.created_at}
          initialLabel={vibe.vibe_label}
          initialScore={vibe.overall_vibe_score}
        />
        <VibeHistory />
      </div>
    </main>
  );
}
