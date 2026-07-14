import { NextResponse } from "next/server";

import { ApiError, runDemoAnalysis } from "@/lib/api";

/**
 * POST /api/demo/analyze
 *
 * Public, unauthenticated. Body: { url }. Validates that it is an Instagram
 * reel link, runs it through the demo key with a fixed prompt, and returns
 * a trimmed result. Cost is bounded by the demo key's per-day limit on the
 * Python API, surfaced here as a 429.
 */

const REEL_URL = /^https?:\/\/(www\.)?instagram\.com\/(reel|reels|p)\/[\w-]+/i;

export async function POST(request: Request) {
  let url = "";
  try {
    const body = (await request.json()) as { url?: unknown };
    url = typeof body.url === "string" ? body.url.trim() : "";
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!REEL_URL.test(url)) {
    return NextResponse.json(
      { error: "Paste a valid Instagram reel link." },
      { status: 400 },
    );
  }

  try {
    const result = await runDemoAnalysis(url);
    if (!result.success || !result.analysis) {
      return NextResponse.json(
        { error: result.error ?? "Could not analyze that reel." },
        { status: 502 },
      );
    }
    return NextResponse.json({
      analysis: result.analysis,
      cached: result.cache_hit,
      durationSeconds: result.duration_seconds,
    });
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 429) {
        return NextResponse.json(
          { error: "The demo has hit its daily limit. Try again tomorrow." },
          { status: 429 },
        );
      }
      if (err.status === 503) {
        return NextResponse.json(
          { error: "The live demo isn't set up yet." },
          { status: 503 },
        );
      }
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Something went wrong analyzing that reel." },
      { status: 502 },
    );
  }
}
