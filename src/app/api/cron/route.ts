import { NextResponse } from "next/server";
import { getTodaysVibe } from "@/lib/data";

// Configure this URL in Vercel Cron Jobs: schedule `0 7 * * *` (7am UTC daily)
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");

  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const vibe = await getTodaysVibe();
    return NextResponse.json({
      success: true,
      score: vibe.overall_vibe_score,
      label: vibe.vibe_label,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
