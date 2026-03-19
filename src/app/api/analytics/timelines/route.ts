import { NextRequest, NextResponse } from "next/server";

const BASE_URL = "https://app.metricool.com/api";
const TOKEN = process.env.METRICOOL_API_TOKEN ?? "";
const USER_ID = process.env.METRICOOL_USER_ID ?? "";

const SUPPORTED_NETWORKS = [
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
  const metric = searchParams.get("metric") ?? "followers";
  const subject = searchParams.get("subject") ?? "account";
  const network = searchParams.get("network"); // optional — null means fetch all

  if (!blogId || !from || !to) {
    return NextResponse.json(
      { error: "blogId, from, and to are required" },
      { status: 400 },
    );
  }

  const networks =
    network &&
    SUPPORTED_NETWORKS.includes(network as (typeof SUPPORTED_NETWORKS)[number])
      ? [network]
      : [...SUPPORTED_NETWORKS];

  const results: Record<string, unknown[]> = {};
  const errors: Record<string, string> = {};

  await Promise.all(
    networks.map(async (n) => {
      try {
        const url = new URL(`${BASE_URL}/v2/analytics/timelines`);
        url.searchParams.set("userId", USER_ID);
        url.searchParams.set("blogId", blogId);
        url.searchParams.set("network", n);
        url.searchParams.set("subject", subject);
        url.searchParams.set("metric", metric);
        url.searchParams.set("from", from);
        url.searchParams.set("to", to);

        const res = await fetch(url.toString(), {
          headers: { "X-Mc-Auth": TOKEN },
          signal: AbortSignal.timeout(30_000),
        });

        if (res.ok) {
          const json = await res.json();
          const timeline = Array.isArray(json)
            ? json
            : json?.data ?? json?.timeline ?? [];
          if (Array.isArray(timeline)) {
            results[n] = timeline;
          }
        } else {
          errors[n] = `HTTP ${res.status}`;
        }
      } catch (err) {
        errors[n] = err instanceof Error ? err.message : "Unknown error";
      }
    }),
  );

  return NextResponse.json({ networks: results, errors });
}
