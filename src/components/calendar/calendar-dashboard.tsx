"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  addMonths,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CalendarGrid } from "./calendar-grid";
import { PlatformFilter } from "./platform-filter";
import {
  buildCalendarGrid,
  filterPostsByPlatform,
  buildSampleCalendarPosts,
} from "@/lib/calendar-data";
import {
  BRAND_CONFIG,
  PLATFORMS,
  PLATFORM_LABELS,
  PLATFORM_COLORS,
  normalizePost,
  type BrandKey,
  type Platform,
  type MetricoolPost,
} from "@/lib/analytics-data";

export function CalendarDashboard() {
  const [brand, setBrand] = useState<BrandKey>("tx3_funding");
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()));
  const [allPosts, setAllPosts] = useState<MetricoolPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingSample, setUsingSample] = useState(false);
  const [activePlatforms, setActivePlatforms] = useState<Set<Platform>>(new Set());
  const [availablePlatforms, setAvailablePlatforms] = useState<Platform[]>([]);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setUsingSample(false);

    const blogId = BRAND_CONFIG[brand].blogId;
    const from = format(startOfMonth(currentMonth), "yyyy-MM-dd'T'00:00:00");
    const to = format(endOfMonth(currentMonth), "yyyy-MM-dd'T'23:59:59");
    const qs = `blogId=${blogId}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;

    try {
      const res = await fetch(`/api/analytics/posts?${qs}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const json = await res.json();
      console.log("[Calendar] Raw posts response:", json);
      const platformsMap: Record<string, unknown[]> = json?.platforms ?? {};

      const posts: MetricoolPost[] = [];
      const found: Platform[] = [];

      for (const [p, rawPosts] of Object.entries(platformsMap)) {
        if (!Array.isArray(rawPosts) || rawPosts.length === 0) continue;
        const platform = p as Platform;
        found.push(platform);
        for (let i = 0; i < rawPosts.length; i++) {
          posts.push(normalizePost(rawPosts[i] as Record<string, unknown>, platform, i));
        }
      }

      if (posts.length > 0) {
        setAllPosts(posts);
        setAvailablePlatforms(found);
      } else {
        throw new Error("No post data returned");
      }
    } catch {
      const sample = buildSampleCalendarPosts(currentMonth, brand);
      setAllPosts(sample);
      setUsingSample(true);
      // Derive available platforms from sample
      const found = [...new Set(sample.map((p) => p.platform))] as Platform[];
      setAvailablePlatforms(found);
    } finally {
      setLoading(false);
    }
  }, [brand, currentMonth]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const filteredPosts = useMemo(
    () => filterPostsByPlatform(allPosts, activePlatforms),
    [allPosts, activePlatforms],
  );

  const weeks = useMemo(
    () => buildCalendarGrid(currentMonth, filteredPosts),
    [currentMonth, filteredPosts],
  );

  const totalPostCount = filteredPosts.length;

  // Count posts per platform for the filter legend
  const platformCounts = useMemo(() => {
    const counts: Partial<Record<Platform, number>> = {};
    for (const post of allPosts) {
      counts[post.platform] = (counts[post.platform] ?? 0) + 1;
    }
    return counts;
  }, [allPosts]);

  function goToday() {
    setCurrentMonth(startOfMonth(new Date()));
  }

  return (
    <div className="space-y-4">
      {/* Toolbar row 1: brand + month nav */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Select value={brand} onValueChange={(v) => setBrand(v as BrandKey)}>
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

        {/* Month navigation */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToday}>
            Today
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[140px] text-center text-sm font-medium">
            {format(currentMonth, "MMMM yyyy")}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Toolbar row 2: platform filters + post count */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <PlatformFilter
          available={availablePlatforms}
          active={activePlatforms}
          onChange={setActivePlatforms}
          counts={platformCounts}
        />
        <p className="text-xs text-muted-foreground">
          {totalPostCount} {totalPostCount === 1 ? "post" : "posts"} this month
        </p>
      </div>

      {/* Calendar */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <CalendarGrid weeks={weeks} />
      )}
    </div>
  );
}
