"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { subDays, format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { Loader2, AlertTriangle } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { SummaryCards } from "./summary-cards";
import { ImpressionsChart } from "./impressions-chart";
import { FollowersChart } from "./followers-chart";
import { TopPosts } from "./top-posts";
import { DateRangePicker } from "./date-range-picker";
import {
  BRAND_CONFIG,
  PLATFORMS,
  PLATFORM_LABELS,
  PLATFORM_COLORS,
  buildSampleData,
  normalizePost,
  normalizeTimeline,
  computeSummary,
  mergeTimelines,
  type BrandKey,
  type Platform,
  type AnalyticsData,
  type PlatformData,
} from "@/lib/analytics-data";

function formatISO(date: Date): string {
  return format(date, "yyyy-MM-dd'T'HH:mm:ss");
}

export function AnalyticsDashboard() {
  const [brand, setBrand] = useState<BrandKey>("tx3_funding");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [usingSample, setUsingSample] = useState(false);
  const [activePlatform, setActivePlatform] = useState<"all" | Platform>("all");

  const fetchData = useCallback(async () => {
    if (!dateRange?.from || !dateRange?.to) return;

    setLoading(true);
    setUsingSample(false);

    const blogId = BRAND_CONFIG[brand].blogId;
    const from = formatISO(dateRange.from);
    const to = formatISO(dateRange.to);
    const qs = `blogId=${blogId}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;

    try {
      const [postsRes, impressionsRes, followersRes] = await Promise.allSettled([
        fetch(`/api/analytics/posts?${qs}`),
        fetch(`/api/analytics/timelines?${qs}&metric=impressions&subject=account`),
        fetch(`/api/analytics/timelines?${qs}&metric=followers&subject=account`),
      ]);

      const byPlatform: Partial<Record<Platform, PlatformData>> = {};
      let anyData = false;

      // Parse posts grouped by platform
      if (postsRes.status === "fulfilled" && postsRes.value.ok) {
        const json = await postsRes.value.json();
        console.log("[Analytics] Raw posts response:", json);
        const platformsMap: Record<string, unknown[]> = json?.platforms ?? {};

        for (const [p, rawPosts] of Object.entries(platformsMap)) {
          if (!Array.isArray(rawPosts) || rawPosts.length === 0) continue;
          const platform = p as Platform;
          if (!byPlatform[platform]) {
            byPlatform[platform] = { posts: [], impressionsTimeline: [], followersTimeline: [] };
          }
          byPlatform[platform]!.posts = rawPosts.map((raw, i) =>
            normalizePost(raw as Record<string, unknown>, platform, i),
          );
          anyData = true;
        }
      }

      // Parse impressions timelines by network
      if (impressionsRes.status === "fulfilled" && impressionsRes.value.ok) {
        const json = await impressionsRes.value.json();
        console.log("[Analytics] Raw impressions response:", json);
        const networksMap: Record<string, unknown[]> = json?.networks ?? {};

        for (const [n, rawTimeline] of Object.entries(networksMap)) {
          if (!Array.isArray(rawTimeline) || rawTimeline.length === 0) continue;
          const platform = n as Platform;
          if (!byPlatform[platform]) {
            byPlatform[platform] = { posts: [], impressionsTimeline: [], followersTimeline: [] };
          }
          byPlatform[platform]!.impressionsTimeline = normalizeTimeline(
            rawTimeline as Record<string, unknown>[],
          );
          anyData = true;
        }
      }

      // Parse followers timelines by network
      if (followersRes.status === "fulfilled" && followersRes.value.ok) {
        const json = await followersRes.value.json();
        console.log("[Analytics] Raw followers response:", json);
        const networksMap: Record<string, unknown[]> = json?.networks ?? {};

        for (const [n, rawTimeline] of Object.entries(networksMap)) {
          if (!Array.isArray(rawTimeline) || rawTimeline.length === 0) continue;
          const platform = n as Platform;
          if (!byPlatform[platform]) {
            byPlatform[platform] = { posts: [], impressionsTimeline: [], followersTimeline: [] };
          }
          byPlatform[platform]!.followersTimeline = normalizeTimeline(
            rawTimeline as Record<string, unknown>[],
          );
          anyData = true;
        }
      }

      if (!anyData) {
        setData(buildSampleData(brand));
        setUsingSample(true);
      } else {
        const availablePlatforms = PLATFORMS.filter((p) => byPlatform[p]);
        const allPosts = availablePlatforms.flatMap((p) => byPlatform[p]!.posts);
        const impressionsTimeline = mergeTimelines(
          availablePlatforms.map((p) => byPlatform[p]!.impressionsTimeline),
        );
        const followersTimeline = mergeTimelines(
          availablePlatforms.map((p) => byPlatform[p]!.followersTimeline),
        );

        setData({
          byPlatform,
          availablePlatforms,
          summary: computeSummary(allPosts, followersTimeline),
          impressionsTimeline,
          followersTimeline,
          posts: allPosts,
        });
      }
    } catch {
      setData(buildSampleData(brand));
      setUsingSample(true);
    } finally {
      setLoading(false);
    }
  }, [brand, dateRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Reset platform tab when switching brands if platform no longer available
  useEffect(() => {
    if (
      data &&
      activePlatform !== "all" &&
      !data.availablePlatforms.includes(activePlatform)
    ) {
      setActivePlatform("all");
    }
  }, [data, activePlatform]);

  // Derive filtered view from the selected platform tab
  const filtered = useMemo(() => {
    if (!data) return null;
    if (activePlatform === "all") {
      return {
        posts: data.posts,
        impressionsTimeline: data.impressionsTimeline,
        followersTimeline: data.followersTimeline,
        summary: data.summary,
      };
    }
    const pd = data.byPlatform[activePlatform];
    if (!pd) return null;
    return {
      posts: pd.posts,
      impressionsTimeline: pd.impressionsTimeline,
      followersTimeline: pd.followersTimeline,
      summary: computeSummary(pd.posts, pd.followersTimeline),
    };
  }, [data, activePlatform]);

  return (
    <div className="space-y-8">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Select value={brand} onValueChange={(val) => setBrand(val as BrandKey)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select brand" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tx3_funding">{BRAND_CONFIG.tx3_funding.label}</SelectItem>
              <SelectItem value="tx3_markets">{BRAND_CONFIG.tx3_markets.label}</SelectItem>
            </SelectContent>
          </Select>
          {usingSample && !loading && (
            <Badge
              variant="outline"
              className="gap-1 text-xs text-amber-600 border-amber-200"
            >
              <AlertTriangle className="h-3 w-3" />
              Sample data
            </Badge>
          )}
        </div>
        <DateRangePicker dateRange={dateRange} onDateRangeChange={setDateRange} />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : data && filtered ? (
        <>
          {/* Platform tabs */}
          <Tabs
            value={activePlatform}
            onValueChange={(v) => setActivePlatform(v as "all" | Platform)}
          >
            <TabsList className="w-full flex-wrap">
              <TabsTrigger value="all">
                All Platforms
                <Badge variant="secondary" className="ml-1.5 h-5 min-w-5 px-1.5 text-[10px]">
                  {data.posts.length}
                </Badge>
              </TabsTrigger>
              {data.availablePlatforms.map((p) => (
                <TabsTrigger key={p} value={p}>
                  <span
                    className="mr-1.5 inline-block h-2 w-2 rounded-full"
                    style={{ background: PLATFORM_COLORS[p] }}
                  />
                  {PLATFORM_LABELS[p]}
                  <Badge variant="secondary" className="ml-1.5 h-5 min-w-5 px-1.5 text-[10px]">
                    {data.byPlatform[p]?.posts.length ?? 0}
                  </Badge>
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Single content area — all tabs show the same layout, data changes via `filtered` */}
            <TabsContent value={activePlatform} className="mt-0">
              <div className="space-y-6 pt-4">
                <SummaryCards
                  summary={filtered.summary}
                  platformBreakdown={
                    activePlatform === "all"
                      ? data.availablePlatforms.map((p) => ({
                          platform: p,
                          label: PLATFORM_LABELS[p],
                          color: PLATFORM_COLORS[p],
                          postCount: data.byPlatform[p]?.posts.length ?? 0,
                          impressions: (data.byPlatform[p]?.posts ?? []).reduce(
                            (s, post) => s + post.impressions,
                            0,
                          ),
                        }))
                      : undefined
                  }
                />
                <div className="grid gap-4 lg:grid-cols-2">
                  <ImpressionsChart data={filtered.impressionsTimeline} />
                  <FollowersChart data={filtered.followersTimeline} />
                </div>
                <TopPosts posts={filtered.posts} />
              </div>
            </TabsContent>
          </Tabs>
        </>
      ) : null}
    </div>
  );
}
