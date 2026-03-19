import {
  BRAND_CONFIG,
  PLATFORMS,
  PLATFORM_LABELS,
  normalizePost,
  normalizeTimeline,
  computeSummary,
  mergeTimelines,
  buildSampleData,
  type BrandKey,
  type Platform,
  type MetricoolPost,
  type AnalyticsSummary,
} from "./analytics-data";
import { format as fmtDate } from "date-fns";

// ── Report types ──

export type TimePeriod = "7d" | "30d" | "custom";

export interface PlatformBreakdown {
  platform: Platform;
  label: string;
  postCount: number;
  impressions: number;
  avgEngagement: number;
}

export interface ReportData {
  brand: BrandKey;
  brandLabel: string;
  periodLabel: string;
  fromDate: string;
  toDate: string;
  current: AnalyticsSummary;
  previous: AnalyticsSummary;
  topPosts: MetricoolPost[];
  platformBreakdown: PlatformBreakdown[];
  activePlatformCount: number;
  generatedAt: string;
  usingSample: boolean;
}

// ── Comparison helpers ──

export interface Comparison {
  value: number;
  prevValue: number;
  delta: number;
  pctChange: number;
  direction: "up" | "down" | "flat";
}

export function compare(current: number, previous: number): Comparison {
  const delta = current - previous;
  const pctChange = previous !== 0 ? Math.round((delta / previous) * 1000) / 10 : 0;
  return {
    value: current,
    prevValue: previous,
    delta,
    pctChange,
    direction: delta > 0 ? "up" : delta < 0 ? "down" : "flat",
  };
}

export function formatCompact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

// ── Date helpers ──

function formatISO(date: Date): string {
  return fmtDate(date, "yyyy-MM-dd'T'HH:mm:ss");
}

function subtractDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() - days);
  return d;
}

// ── Fetch a period's analytics ──

async function fetchPeriod(
  blogId: string,
  from: Date,
  to: Date,
): Promise<{
  summary: AnalyticsSummary;
  posts: MetricoolPost[];
  byPlatform: Record<string, { posts: MetricoolPost[]; impressions: number; avgEngagement: number }>;
} | null> {
  const qs = `blogId=${blogId}&from=${encodeURIComponent(formatISO(from))}&to=${encodeURIComponent(formatISO(to))}`;

  try {
    const [postsRes, followersRes] = await Promise.allSettled([
      fetch(`/api/analytics/posts?${qs}`),
      fetch(`/api/analytics/timelines?${qs}&metric=followers&subject=account`),
    ]);

    const byPlatform: Record<string, { posts: MetricoolPost[]; impressions: number; avgEngagement: number }> = {};
    let anyData = false;

    // Parse posts
    if (postsRes.status === "fulfilled" && postsRes.value.ok) {
      const json = await postsRes.value.json();
      const platformsMap: Record<string, unknown[]> = json?.platforms ?? {};

      for (const [p, rawPosts] of Object.entries(platformsMap)) {
        if (!Array.isArray(rawPosts) || rawPosts.length === 0) continue;
        const posts = rawPosts.map((raw, i) =>
          normalizePost(raw as Record<string, unknown>, p as Platform, i),
        );
        const totalImp = posts.reduce((s, post) => s + post.impressions, 0);
        const avgEng =
          posts.length > 0
            ? Math.round((posts.reduce((s, post) => s + post.engagementRate, 0) / posts.length) * 100) / 100
            : 0;
        byPlatform[p] = { posts, impressions: totalImp, avgEngagement: avgEng };
        anyData = true;
      }
    }

    // Parse followers timeline
    let followersTimeline: { date: string; value: number }[] = [];
    if (followersRes.status === "fulfilled" && followersRes.value.ok) {
      const json = await followersRes.value.json();
      const networksMap: Record<string, unknown[]> = json?.networks ?? {};
      const allTimelines = Object.values(networksMap)
        .filter((tl): tl is unknown[] => Array.isArray(tl) && tl.length > 0)
        .map((tl) => normalizeTimeline(tl as Record<string, unknown>[]));
      if (allTimelines.length > 0) {
        followersTimeline = mergeTimelines(allTimelines);
        anyData = true;
      }
    }

    if (!anyData) return null;

    const allPosts = Object.values(byPlatform).flatMap((p) => p.posts);
    const summary = computeSummary(allPosts, followersTimeline);

    return { summary, posts: allPosts, byPlatform };
  } catch {
    return null;
  }
}

// ── Generate a full report ──

export async function generateReport(
  brand: BrandKey,
  from: Date,
  to: Date,
): Promise<ReportData> {
  const blogId = BRAND_CONFIG[brand].blogId;
  const brandLabel = BRAND_CONFIG[brand].label;
  const daysInRange = Math.max(1, Math.round((to.getTime() - from.getTime()) / 86_400_000));
  const prevFrom = subtractDays(from, daysInRange);
  const prevTo = subtractDays(to, daysInRange);

  const periodLabel =
    daysInRange === 7
      ? "Last 7 Days"
      : daysInRange === 30
        ? "Last 30 Days"
        : `${fmtDate(from, "MMM d")} – ${fmtDate(to, "MMM d, yyyy")}`;

  // Fetch current + previous period in parallel
  const [currentResult, previousResult] = await Promise.all([
    fetchPeriod(blogId, from, to),
    fetchPeriod(blogId, prevFrom, prevTo),
  ]);

  // If API failed, fall back to sample data
  if (!currentResult) {
    const sample = buildSampleData(brand);
    const prevSample = buildSampleData(brand === "tx3_funding" ? "tx3_markets" : "tx3_funding");

    const breakdown: PlatformBreakdown[] = sample.availablePlatforms.map((p) => {
      const pd = sample.byPlatform[p]!;
      return {
        platform: p,
        label: PLATFORM_LABELS[p],
        postCount: pd.posts.length,
        impressions: pd.posts.reduce((s, post) => s + post.impressions, 0),
        avgEngagement:
          pd.posts.length > 0
            ? Math.round((pd.posts.reduce((s, post) => s + post.engagementRate, 0) / pd.posts.length) * 100) / 100
            : 0,
      };
    });

    const topPosts = [...sample.posts]
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 3);

    return {
      brand,
      brandLabel,
      periodLabel,
      fromDate: fmtDate(from, "yyyy-MM-dd"),
      toDate: fmtDate(to, "yyyy-MM-dd"),
      current: sample.summary,
      previous: prevSample.summary,
      topPosts,
      platformBreakdown: breakdown,
      activePlatformCount: sample.availablePlatforms.length,
      generatedAt: new Date().toISOString(),
      usingSample: true,
    };
  }

  // Build platform breakdown
  const breakdown: PlatformBreakdown[] = Object.entries(currentResult.byPlatform)
    .map(([p, data]) => ({
      platform: p as Platform,
      label: PLATFORM_LABELS[p as Platform],
      postCount: data.posts.length,
      impressions: data.impressions,
      avgEngagement: data.avgEngagement,
    }))
    .sort((a, b) => b.impressions - a.impressions);

  const topPosts = [...currentResult.posts]
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 3);

  const emptySummary: AnalyticsSummary = {
    totalImpressions: 0,
    totalReach: 0,
    avgEngagementRate: 0,
    totalFollowers: 0,
    followerChange: 0,
    postCount: 0,
  };

  return {
    brand,
    brandLabel,
    periodLabel,
    fromDate: fmtDate(from, "yyyy-MM-dd"),
    toDate: fmtDate(to, "yyyy-MM-dd"),
    current: currentResult.summary,
    previous: previousResult?.summary ?? emptySummary,
    topPosts,
    platformBreakdown: breakdown,
    activePlatformCount: breakdown.length,
    generatedAt: new Date().toISOString(),
    usingSample: false,
  };
}

// ── Export as plain text ──

export function reportToText(r: ReportData): string {
  const lines: string[] = [];
  const imp = compare(r.current.totalImpressions, r.previous.totalImpressions);
  const eng = compare(r.current.avgEngagementRate, r.previous.avgEngagementRate);
  const fol = compare(r.current.followerChange, r.previous.followerChange);
  const posts = compare(r.current.postCount, r.previous.postCount);

  lines.push(`📊 ${r.brandLabel} — Performance Report`);
  lines.push(`Period: ${r.periodLabel}`);
  lines.push(`Generated: ${fmtDate(new Date(r.generatedAt), "MMM d, yyyy 'at' h:mm a")}`);
  lines.push("");

  // Summary sentence
  const growthDir = r.current.followerChange >= 0 ? "grew" : "declined";
  const growthPct =
    r.previous.totalFollowers > 0
      ? Math.abs(Math.round((r.current.followerChange / r.previous.totalFollowers) * 1000) / 10)
      : 0;
  lines.push(
    `${r.brandLabel} ${growthDir} by ${growthPct}% this period with ${r.current.postCount} posts published across ${r.activePlatformCount} platform${r.activePlatformCount !== 1 ? "s" : ""}.`,
  );
  lines.push("");

  // Key metrics
  lines.push("── Key Metrics ──");
  lines.push(`Total Impressions: ${formatCompact(r.current.totalImpressions)} (${imp.direction === "up" ? "↑" : imp.direction === "down" ? "↓" : "→"} ${Math.abs(imp.pctChange)}% vs prev period)`);
  lines.push(`Engagement Rate: ${r.current.avgEngagementRate}% (${eng.direction === "up" ? "↑" : eng.direction === "down" ? "↓" : "→"} ${Math.abs(eng.pctChange)}% vs prev period)`);
  lines.push(`Follower Change: ${r.current.followerChange >= 0 ? "+" : ""}${formatCompact(r.current.followerChange)} (${fol.direction === "up" ? "↑" : fol.direction === "down" ? "↓" : "→"} vs prev period)`);
  lines.push(`Posts Published: ${r.current.postCount} (${posts.direction === "up" ? "↑" : posts.direction === "down" ? "↓" : "→"} ${Math.abs(posts.pctChange)}% vs prev period)`);
  lines.push("");

  // Top posts
  if (r.topPosts.length > 0) {
    lines.push("── Top Performing Posts ──");
    r.topPosts.forEach((p, i) => {
      const snippet = p.text.length > 80 ? p.text.slice(0, 77) + "…" : p.text;
      lines.push(
        `${i + 1}. [${PLATFORM_LABELS[p.platform]}] ${snippet}`,
      );
      lines.push(
        `   ${formatCompact(p.impressions)} impressions · ${p.engagementRate}% engagement · ${p.likes} likes`,
      );
    });
    lines.push("");
  }

  // Platform breakdown
  if (r.platformBreakdown.length > 0) {
    lines.push("── Platform Breakdown ──");
    r.platformBreakdown.forEach((pb) => {
      lines.push(
        `• ${pb.label}: ${pb.postCount} posts · ${formatCompact(pb.impressions)} impressions · ${pb.avgEngagement}% avg engagement`,
      );
    });
  }

  return lines.join("\n");
}
