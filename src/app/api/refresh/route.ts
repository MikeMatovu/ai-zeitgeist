import { NextResponse } from "next/server";
import { fetchFreshVibeData } from "@/lib/gemini";
import { getSupabaseAdmin } from "@/lib/supabase";
import { VibeSnapshot } from "@/types";

// WARNING: This endpoint bypasses cache and directly calls Gemini.
// Should be disabled or protected in production.
export async function POST() {
  try {
    const freshData = await fetchFreshVibeData();

    const { data, error } = await getSupabaseAdmin()
      .from("vibes")
      .insert({
        overall_vibe_score: freshData.overallVibeScore,
        daily_brief: freshData.dailyBrief,
        vibe_label: freshData.vibeLabel,
        news_items: freshData.newsItems,
      })
      .select()
      .single();

    if (error || !data) {
      throw new Error("Failed to save to Supabase: " + error?.message);
    }

    return NextResponse.json(data as VibeSnapshot);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
