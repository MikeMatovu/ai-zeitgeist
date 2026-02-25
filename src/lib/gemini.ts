import { GoogleGenerativeAI } from "@google/generative-ai";
import { GeminiResponse } from "@/types";

export async function fetchFreshVibeData(): Promise<GeminiResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    tools: [{ googleSearch: {} } as never],
  });

  const todayStr = new Date().toDateString();

  const prompt = `Today is ${todayStr}.

You are an AI news intelligence analyst. Using your Google Search tool, find the 10 most significant AI-related stories from the LAST 24 HOURS ONLY.

Search ACROSS DIVERSE SOURCES — you must include a mix of:
- Reddit communities (r/MachineLearning, r/artificial, r/LocalLLaMA, r/OpenAI) — search for hot posts from today
- X/Twitter — posts from AI researchers, engineers, founders (search "AI" site:twitter.com OR site:x.com today)
- Substack newsletters (Import AI, The Batch, AI Breakfast, Interconnects)
- Tech media: TechCrunch, The Verge, Ars Technica, VentureBeat, Wired
- Research blogs: Google DeepMind, Anthropic, OpenAI, HuggingFace

For the source_name field, use the PLATFORM name specifically:
- For Reddit posts → "Reddit"
- For X/Twitter posts → "X"
- For Substack newsletters → "Substack"
- For YouTube videos → "YouTube"
- For news outlets → the outlet name (e.g., "TechCrunch", "The Verge")

After gathering the news, perform sentiment analysis across the AI community tone.

Return a SINGLE valid JSON object with NO markdown, no backticks, no explanation. Just raw JSON:

{
  "overallVibeScore": <integer 1-100, where 1=doomer panic, 50=neutral, 100=euphoric hype>,
  "vibeLabel": <one evocative phrase like "Model Drop Euphoria" or "Regulation Anxiety" or "Quiet Optimism">,
  "dailyBrief": <exactly 3 sentences summarizing the entire AI landscape today in plain English for a non-technical reader>,
  "newsItems": [
    {
      "title": <headline, max 12 words>,
      "summary": <2 sentence explanation of what happened>,
      "why_it_matters": <1 sentence on the real-world impact>,
      "category": <MUST be exactly one of: "Breaking Models", "The Lab", "Regulation & Ethics", "Vibe Shifts">,
      "url": <the actual source URL from your search>,
      "sentiment_score": <integer 1-100 for this specific story>,
      "source_name": <platform or publication name as described above>
    }
  ]
}

IMPORTANT: category must be ONLY one of the 4 exact strings listed above — no other values are valid.`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    let text = response.text();

    // Strip any accidental markdown code fences
    text = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "");
    text = text.trim();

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
      throw new Error("Failed to parse Gemini response as JSON: " + error.message);
    }
    throw new Error(
      "Gemini API call failed: " +
        (error instanceof Error ? error.message : String(error))
    );
  }
}
