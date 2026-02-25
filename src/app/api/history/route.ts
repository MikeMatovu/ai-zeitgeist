import { NextResponse } from "next/server";
import { getSupabasePublic } from "@/lib/supabase";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const offset = Math.max(0, parseInt(searchParams.get("offset") ?? "0"));
  const limit = Math.min(20, Math.max(1, parseInt(searchParams.get("limit") ?? "7")));

  try {
    const { data, error } = await getSupabasePublic()
      .from("vibes")
      .select("*")
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw new Error(error.message);

    return NextResponse.json(data ?? [], {
      headers: { "Cache-Control": "s-maxage=3600" },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
