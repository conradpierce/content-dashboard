import { NextRequest, NextResponse } from "next/server";

const BASE_URL = "https://app.metricool.com/api";
const TOKEN = process.env.METRICOOL_API_TOKEN ?? "";
const USER_ID = process.env.METRICOOL_USER_ID ?? "";

const SUPPORTED_PLATFORMS = [
  "instagram",
  "facebook",
  "twitter",
  "linkedin",
  "tiktok",
  "youtube",
] as const;

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const blogId = searchParams.get("blogId");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const platform = searchParams.get("platform"); // optional — null means fetch all

  if (!blogId || !from || !to) {
    return NextResponse.json(
      { error: "blogId, from, and to are required" },
      { status: 400 },
    );
  }

  const platforms =
    platform && SUPPORTED_PLATFORMS.includes(platform as (typeof SUPPORTED_PLATFORMS)[number])
      ? [platform]
      : [...SUPPORTED_PLATFORMS];

  const results: Record<string, unknown[]> = {};
  const errors: Record<string, string> = {};

  await Promise.all(
    platforms.map(async (p) => {
      try {
        const url = new URL(`${BASE_URL}/v2/analytics/posts/${p}`);
        url.searchParams.set("userId", USER_ID);
        url.searchParams.set("blogId", blogId);
        url.searchParams.set("from", from);
        url.searchParams.set("to", to);

        const res = await fetch(url.toString(), {
          headers: { "X-Mc-Auth": TOKEN },
          signal: AbortSignal.timeout(30_000),
        });

        if (res.ok) {
          const json = await res.json();
          const posts = Array.isArray(json)
            ? json
            : json?.data ?? json?.posts ?? [];
          if (Array.isArray(posts)) {
            results[p] = posts;
          }
        } else {
          errors[p] = `HTTP ${res.status}`;
        }
      } catch (err) {
        errors[p] = err instanceof Error ? err.message : "Unknown error";
      }
    }),
  );

  return NextResponse.json({ platforms: results, errors });
}
