export type NewsCategory =
  | "Breaking Models"
  | "The Lab"
  | "Regulation & Ethics"
  | "Vibe Shifts";

export interface NewsItem {
  title: string;
  summary: string;
  why_it_matters: string;
  category: NewsCategory;
  url: string;
  sentiment_score: number; // 1-100
  source_name: string; // e.g. "TechCrunch", "Reddit", "X"
}

export interface VibeSnapshot {
  id: string;
  created_at: string;
  overall_vibe_score: number;
  daily_brief: string;
  vibe_label: string;
  news_items: NewsItem[];
}

export interface GeminiResponse {
  overallVibeScore: number;
  vibeLabel: string;
  dailyBrief: string;
  newsItems: NewsItem[];
}
