import { GoogleGenerativeAI } from "@google/generative-ai";
import { GeminiResponse } from "@/types";
import { fetchAIRedditPosts, RedditPost } from "./reddit";
import {
  fetchSubstackPosts,
  fetchYouTubePosts,
  fetchHackerNewsPosts,
  fetchXPosts,
  FeedItem,
} from "./feeds";

// ── Context formatters ────────────────────────────────────────────────────────

function fmtReddit(posts: RedditPost[]): string {
  if (!posts.length) return "(none retrieved)";
  return posts
    .map(
      (p, i) =>
        `[${i + 1}] r/${p.subreddit} | ↑${p.score} | ${p.hoursAgo}h ago\nTitle: ${p.title}\nURL: ${p.url}${p.body ? `\nContext: ${p.body}` : ""}`
    )
    .join("\n\n");
}

function fmtFeedItems(items: FeedItem[]): string {
  if (!items.length) return "(none retrieved)";
  return items
    .map(
      (item, i) =>
        `[${i + 1}] ${item.source} | ${item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : ""}\nTitle: ${item.title}\nURL: ${item.url}${item.description ? `\nContext: ${item.description}` : ""}`
    )
    .join("\n\n");
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function fetchFreshVibeData(): Promise<GeminiResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }

  // Fetch all sources in parallel — no Gemini calls yet, just free API reads
  const [redditPosts, substackItems, youtubeItems, hnItems, xItems] =
    await Promise.all([
      fetchAIRedditPosts(),
      fetchSubstackPosts(),
      fetchYouTubePosts(),
      fetchHackerNewsPosts(),
      fetchXPosts(),
    ]);

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    tools: [{ googleSearch: {} } as never],
  });

  const todayStr = new Date().toDateString();

  const prompt = `Today is ${todayStr}.

You are an AI news intelligence analyst. Curate exactly 10 AI news items from the pre-fetched data below PLUS your Google Search results. The goal is DIVERSE SOURCES — Reddit, Substack, YouTube, Hacker News, X, and traditional news.

══════════════════════════════════════════
SECTION A — REDDIT (r/MachineLearning, r/artificial, r/LocalLLaMA, r/OpenAI)
══════════════════════════════════════════
IMPORTANT: Include at least 2 items from Reddit. Use source_name "Reddit" and the exact URL.

${fmtReddit(redditPosts)}

══════════════════════════════════════════
SECTION B — SUBSTACK NEWSLETTERS
══════════════════════════════════════════
Include 1–2 items from Substack newsletters if relevant. Use source_name "Substack".

${fmtFeedItems(substackItems)}

══════════════════════════════════════════
SECTION C — YOUTUBE (AI research channels)
══════════════════════════════════════════
Include 1 item from YouTube if it covers a significant AI topic. Use source_name "YouTube".

${fmtFeedItems(youtubeItems)}

══════════════════════════════════════════
SECTION D — HACKER NEWS
══════════════════════════════════════════
Include 1 item from Hacker News if relevant. Use source_name "Hacker News".

${fmtFeedItems(hnItems)}

══════════════════════════════════════════
SECTION E — X / TWITTER
══════════════════════════════════════════
${xItems.length > 0 ? 'Include 1 item from X if relevant. Use source_name "X".' : "(X/Twitter data unavailable — Nitter instances down. Skip this section.)"}

${fmtFeedItems(xItems)}

══════════════════════════════════════════
SECTION F — YOUR GOOGLE SEARCH TASK
══════════════════════════════════════════
Use your Google Search tool to find additional AI stories not covered above (tech media, research blogs). Fill remaining slots up to 10 total items.

══════════════════════════════════════════
RULES (non-negotiable)
══════════════════════════════════════════
- Total newsItems: exactly 10
- At least 2 must come from Reddit (Section A) — use exact URLs
- Use at least 3 DIFFERENT source platforms across the 10 items
- category MUST be exactly one of: "Breaking Models" | "The Lab" | "Regulation & Ethics" | "Vibe Shifts"
- source_name: use "Reddit", "Substack", "YouTube", "Hacker News", "X", or the publication name

After reviewing all sources, perform overall sentiment analysis and return:

{
  "overallVibeScore": <integer 1-100, where 1=doomer panic, 50=neutral, 100=euphoric hype>,
  "vibeLabel": <one evocative phrase like "Model Drop Euphoria" or "Quiet Optimism">,
  "dailyBrief": <exactly 3 sentences for a non-technical reader>,
  "newsItems": [
    {
      "title": <headline, max 12 words>,
      "summary": <2 sentences explaining what happened>,
      "why_it_matters": <1 sentence on real-world impact>,
      "category": <one of the 4 exact strings>,
      "url": <source URL>,
      "sentiment_score": <integer 1-100>,
      "source_name": <platform or publication>
    }
  ]
}

Return ONLY raw JSON — no markdown, no backticks, no explanation.`;

  try {
    const result = await model.generateContent(prompt);
    let text = result.response.text();

    text = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

    const parsed: GeminiResponse = JSON.parse(text);

    if (
      !parsed.overallVibeScore ||
      !parsed.vibeLabel ||
      !parsed.dailyBrief ||
      !Array.isArray(parsed.newsItems)
    ) {
      throw new Error(
        "Gemini response missing required fields: " + JSON.stringify(parsed)
      );
    }

    return parsed;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(
        "Failed to parse Gemini response as JSON: " + error.message
      );
    }
    throw new Error(
      "Gemini API call failed: " +
        (error instanceof Error ? error.message : String(error))
    );
  }
}
