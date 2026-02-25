import { getSupabasePublic, getSupabaseAdmin } from "./supabase";
import { fetchFreshVibeData } from "./gemini";
import { VibeSnapshot } from "@/types";

export async function getLatestVibe(): Promise<VibeSnapshot | null> {
  const { data, error } = await getSupabasePublic()
    .from("vibes")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error || !data) return null;
  return data as VibeSnapshot;
}

export async function getTodaysVibe(): Promise<VibeSnapshot> {
  const latest = await getLatestVibe();

  if (latest) {
    const createdDate = new Date(latest.created_at).toDateString();
    const todayDate = new Date().toDateString();
    if (createdDate === todayDate) {
      return latest;
    }
  }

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
    throw new Error("Failed to save vibe data to Supabase: " + error?.message);
  }

  return data as VibeSnapshot;
}

export async function getVibeHistory(days: number = 7): Promise<VibeSnapshot[]> {
  const { data, error } = await getSupabasePublic()
    .from("vibes")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(days);

  if (error) {
    throw new Error("Failed to fetch vibe history: " + error.message);
  }

  return (data ?? []) as VibeSnapshot[];
}
