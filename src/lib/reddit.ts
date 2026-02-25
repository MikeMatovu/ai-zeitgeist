const SUBREDDITS = ["MachineLearning", "artificial", "LocalLLaMA", "OpenAI"];

interface RedditApiPost {
  title: string;
  selftext: string;
  url: string;
  subreddit: string;
  score: number;
  num_comments: number;
  permalink: string;
  created_utc: number;
}

export interface RedditPost {
  title: string;
  body: string;
  url: string;
  subreddit: string;
  score: number;
  comments: number;
  hoursAgo: number;
}

export async function fetchAIRedditPosts(): Promise<RedditPost[]> {
  const now = Math.floor(Date.now() / 1000);
  const cutoffSeconds = 24 * 3600;
  const results: RedditPost[] = [];

  await Promise.allSettled(
    SUBREDDITS.map(async (sub) => {
      try {
        const res = await fetch(
          `https://www.reddit.com/r/${sub}/hot.json?limit=10`,
          {
            headers: {
              "User-Agent": "AI-Zeitgeist/1.0 (news aggregator)",
              Accept: "application/json",
            },
          }
        );
        if (!res.ok) return;

        const data = await res.json();
        const posts: RedditPost[] = (
          data?.data?.children ?? []
        )
          .map((c: { data: RedditApiPost }) => c.data)
          .filter(
            (p: RedditApiPost) =>
              now - p.created_utc <= cutoffSeconds && p.score >= 5
          )
          .slice(0, 3)
          .map((p: RedditApiPost) => ({
            title: p.title,
            body: p.selftext?.slice(0, 350) ?? "",
            url: `https://www.reddit.com${p.permalink}`,
            subreddit: p.subreddit,
            score: p.score,
            comments: p.num_comments,
            hoursAgo: Math.round((now - p.created_utc) / 3600),
          }));

        results.push(...posts);
      } catch {
        // skip failed subreddit silently
      }
    })
  );

  return results;
}
