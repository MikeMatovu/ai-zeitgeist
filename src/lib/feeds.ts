// External feed fetchers: Substack RSS, YouTube XML, Hacker News API, X/Nitter RSS

export interface FeedItem {
  title: string;
  url: string;
  source: string;
  description: string;
  publishedAt: string;
}

// ── Generic XML/RSS parser (no extra deps) ────────────────────────────────────

function extractField(block: string, tag: string): string {
  // CDATA content
  const cdata = block.match(
    new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, "i")
  );
  if (cdata) return cdata[1].trim();
  // Regular content
  const regular = block.match(
    new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i")
  );
  if (regular) return regular[1].replace(/<[^>]+>/g, "").trim();
  return "";
}

function extractAttr(block: string, tag: string, attr: string): string {
  const match = block.match(
    new RegExp(`<${tag}[^>]+${attr}="([^"]+)"`, "i")
  );
  return match?.[1] ?? "";
}

function isWithin48h(dateStr: string): boolean {
  if (!dateStr) return true;
  try {
    return Date.now() - new Date(dateStr).getTime() < 48 * 3600 * 1000;
  } catch {
    return true;
  }
}

async function parseFeed(
  url: string,
  sourceName: string,
  maxItems = 4
): Promise<FeedItem[]> {
  const res = await fetch(url, {
    headers: { "User-Agent": "AI-Zeitgeist/1.0 (news aggregator)" },
  });
  if (!res.ok) return [];

  const xml = await res.text();
  const items: FeedItem[] = [];
  const blockRx = /<(?:item|entry)[^>]*>([\s\S]*?)<\/(?:item|entry)>/gi;
  let m: RegExpExecArray | null;

  while ((m = blockRx.exec(xml)) !== null && items.length < maxItems) {
    const b = m[1];
    const title = extractField(b, "title");
    const link =
      extractField(b, "link") || extractAttr(b, "link", "href");
    const pubDate =
      extractField(b, "pubDate") ||
      extractField(b, "published") ||
      extractField(b, "updated");
    const desc = (
      extractField(b, "description") ||
      extractField(b, "summary") ||
      extractField(b, "content")
    ).slice(0, 220);

    if (title && link && isWithin48h(pubDate)) {
      items.push({
        title,
        url: link,
        source: sourceName,
        description: desc,
        publishedAt: pubDate,
      });
    }
  }

  return items;
}

// ── Substack ──────────────────────────────────────────────────────────────────
// Add/remove Substack newsletter slugs here

const SUBSTACK_FEEDS: { url: string; label: string }[] = [
  { url: "https://importai.substack.com/feed", label: "Import AI" },
  { url: "https://www.interconnects.ai/feed", label: "Interconnects" },
  { url: "https://www.oneusefulthing.org/feed", label: "One Useful Thing" },
  { url: "https://www.aisnakeoil.com/feed", label: "AI Snake Oil" },
];

export async function fetchSubstackPosts(): Promise<FeedItem[]> {
  const settled = await Promise.allSettled(
    SUBSTACK_FEEDS.map(({ url }) => parseFeed(url, "Substack", 3))
  );
  return settled
    .filter((r): r is PromiseFulfilledResult<FeedItem[]> => r.status === "fulfilled")
    .flatMap((r) => r.value)
    .slice(0, 6);
}

// ── YouTube ───────────────────────────────────────────────────────────────────
// Discovery mode (recommended): set YOUTUBE_API_KEY in .env.local to search ALL
// of YouTube for recent AI videos — any creator, fully open discovery.
// Get a free key at https://console.cloud.google.com → YouTube Data API v3
// Free quota: 10,000 units/day. One search = 100 units → 100 free searches/day.
//
// Fallback (no key): fetches from a small list of known AI channels only.

const YOUTUBE_FALLBACK_CHANNELS: { id: string; name: string }[] = [
  { id: "UCZHmQk67mSJgfCCTn7xBfew", name: "Yannic Kilcher" },
  { id: "UCbfYPyITQ-7l4upoX8nvctg", name: "Two Minute Papers" },
  { id: "UCNJ1Ymd5yFuUPtn21xtRbbw", name: "AI Explained" },
  { id: "UC0RhatS1pyxInC00YKjjBqQ", name: "Fireship" },
];

interface YouTubeSearchItem {
  id: { videoId: string };
  snippet: {
    title: string;
    channelTitle: string;
    description: string;
    publishedAt: string;
  };
}

async function fetchYouTubeViaAPI(apiKey: string): Promise<FeedItem[]> {
  const publishedAfter = new Date(Date.now() - 48 * 3600 * 1000).toISOString();
  const query = encodeURIComponent("AI machine learning LLM neural network");
  const url =
    `https://www.googleapis.com/youtube/v3/search` +
    `?part=snippet&q=${query}&type=video&order=date` +
    `&publishedAfter=${publishedAfter}&maxResults=6&key=${apiKey}`;

  const res = await fetch(url);
  if (!res.ok) return [];

  const data = await res.json();
  if (!Array.isArray(data.items)) return [];

  return (data.items as YouTubeSearchItem[]).map((item) => ({
    title: item.snippet.title,
    url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
    source: "YouTube",
    description: `${item.snippet.channelTitle}: ${item.snippet.description.slice(0, 180)}`,
    publishedAt: item.snippet.publishedAt,
  }));
}

async function fetchYouTubeViaChannelXML(): Promise<FeedItem[]> {
  const settled = await Promise.allSettled(
    YOUTUBE_FALLBACK_CHANNELS.map(({ id, name }) =>
      parseFeed(
        `https://www.youtube.com/feeds/videos.xml?channel_id=${id}`,
        "YouTube",
        2
      ).then((items) =>
        items.map((item) => ({
          ...item,
          description: `${name}: ${item.description}`,
        }))
      )
    )
  );
  return settled
    .filter((r): r is PromiseFulfilledResult<FeedItem[]> => r.status === "fulfilled")
    .flatMap((r) => r.value)
    .slice(0, 5);
}

export async function fetchYouTubePosts(): Promise<FeedItem[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  // Use discovery API if key is present and not the placeholder
  if (apiKey && !apiKey.startsWith("your_")) {
    try {
      const results = await fetchYouTubeViaAPI(apiKey);
      if (results.length > 0) return results;
    } catch {
      // fall through to XML fallback
    }
  }
  return fetchYouTubeViaChannelXML();
}

// ── Hacker News ───────────────────────────────────────────────────────────────
// Firebase JSON API — completely free, no auth

const AI_KEYWORDS = [
  "ai", "llm", "gpt", "claude", "gemini", "openai", "anthropic",
  "machine learning", "neural", "language model", "deepmind", "mistral",
  "llama", "diffusion", "transformer",
];

interface HNStory {
  id: number;
  title: string;
  url?: string;
  score: number;
  time: number;
  descendants?: number;
}

export async function fetchHackerNewsPosts(): Promise<FeedItem[]> {
  const res = await fetch(
    "https://hacker-news.firebaseio.com/v0/topstories.json"
  );
  if (!res.ok) return [];

  const ids: number[] = await res.json();
  const settled = await Promise.allSettled(
    ids.slice(0, 40).map((id) =>
      fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).then(
        (r) => r.json() as Promise<HNStory>
      )
    )
  );

  return settled
    .filter((r): r is PromiseFulfilledResult<HNStory> => r.status === "fulfilled")
    .map((r) => r.value)
    .filter(
      (s) =>
        s?.title &&
        s?.time &&
        AI_KEYWORDS.some((kw) => s.title.toLowerCase().includes(kw)) &&
        isWithin48h(new Date(s.time * 1000).toISOString())
    )
    .slice(0, 5)
    .map((s) => ({
      title: s.title,
      url: s.url ?? `https://news.ycombinator.com/item?id=${s.id}`,
      source: "Hacker News",
      description: `${s.score} points · ${s.descendants ?? 0} comments`,
      publishedAt: new Date(s.time * 1000).toISOString(),
    }));
}

// ── X / Twitter (via Nitter search) ──────────────────────────────────────────
// X API requires $100/month minimum — no free tier.
// Nitter is a free open-source proxy. We use its SEARCH endpoint so results are
// fully discovery-based (any user's post, not just hardcoded accounts).
// Multiple public instances tried in order; all gracefully skipped if down.

const NITTER_INSTANCES = [
  "https://nitter.privacydev.net",
  "https://nitter.cz",
  "https://nitter.unixfox.eu",
  "https://nitter.net",
];

// Search queries to run — results from ANY user on X who matches
const X_SEARCH_QUERIES = [
  "AI machine learning",
  "LLM GPT Claude Gemini",
];

export async function fetchXPosts(): Promise<FeedItem[]> {
  for (const instance of NITTER_INSTANCES) {
    try {
      // Probe with a 4s timeout
      const probeUrl = `${instance}/search?q=AI&f=tweets`;
      const probe = await Promise.race([
        fetch(probeUrl, { headers: { "User-Agent": "AI-Zeitgeist/1.0" } }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("timeout")), 4000)
        ),
      ]);
      if (!probe.ok) continue;

      // Instance is up — run all search queries in parallel
      const settled = await Promise.allSettled(
        X_SEARCH_QUERIES.map((q) =>
          parseFeed(
            `${instance}/search?q=${encodeURIComponent(q)}&f=tweets`,
            "X",
            4
          )
        )
      );

      const posts = settled
        .filter((r): r is PromiseFulfilledResult<FeedItem[]> => r.status === "fulfilled")
        .flatMap((r) => r.value)
        .slice(0, 6);

      if (posts.length > 0) return posts;
    } catch {
      // try next instance
    }
  }

  return []; // all instances down — skip silently
}
