"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { RefreshCw, Rss, AlertTriangle, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CATEGORY_CONFIG,
  timeAgo,
  type NewsArticle,
  type NewsCategory,
} from "@/lib/news-data";
import { NewsCard } from "./news-card";

interface FeedResponse {
  articles: NewsArticle[];
  totalSources: number;
  successCount: number;
  failedSources: string[];
  fetchedAt: string;
}

export function NewsDashboard() {
  const [data, setData] = useState<FeedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<NewsCategory | "all">("all");

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/news");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: FeedResponse = await res.json();
      setData(json);
    } catch (err) {
      console.error("[News] Fetch error:", err);
      setError("Failed to load news feeds. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const filtered = useMemo(() => {
    if (!data) return [];
    if (category === "all") return data.articles;
    return data.articles.filter((a) => a.category === category);
  }, [data, category]);

  const categoryCounts = useMemo(() => {
    if (!data) return {};
    const counts: Partial<Record<NewsCategory, number>> = {};
    for (const a of data.articles) {
      counts[a.category] = (counts[a.category] ?? 0) + 1;
    }
    return counts;
  }, [data]);

  return (
    <div className="space-y-8">
      {/* Summary row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Articles
            </CardTitle>
            <Newspaper className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? <Skeleton className="h-7 w-16" /> : (data?.articles.length ?? 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              From {data?.successCount ?? "–"} of {data?.totalSources ?? "–"} feeds
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Feed Status
            </CardTitle>
            <Rss className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? (
                <Skeleton className="h-7 w-24" />
              ) : data?.failedSources.length === 0 ? (
                <span className="text-emerald-600">All Live</span>
              ) : (
                <span className="text-amber-600">
                  {data?.failedSources.length} Failed
                </span>
              )}
            </div>
            {data && data.failedSources.length > 0 && (
              <p className="text-xs text-amber-600/70">
                {data.failedSources.join(", ")}
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Last Updated
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? (
                <Skeleton className="h-7 w-20" />
              ) : data ? (
                timeAgo(data.fetchedAt) || "Just now"
              ) : (
                "–"
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {data?.fetchedAt
                ? new Date(data.fetchedAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : ""}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Failed feeds warning */}
      {data && data.failedSources.length > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <p className="text-sm text-amber-600">
            Could not load:{" "}
            <span className="font-medium">{data.failedSources.join(", ")}</span>.
            Showing articles from remaining feeds.
          </p>
        </div>
      )}

      {/* Toolbar: category filters + refresh */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            variant={category === "all" ? "default" : "outline"}
            size="xs"
            onClick={() => setCategory("all")}
            className="text-xs"
          >
            All ({data?.articles.length ?? 0})
          </Button>
          {(Object.keys(CATEGORY_CONFIG) as NewsCategory[]).map((cat) => {
            const conf = CATEGORY_CONFIG[cat];
            const count = categoryCounts[cat] ?? 0;
            const isActive = category === cat;
            return (
              <Button
                key={cat}
                variant="outline"
                size="xs"
                onClick={() => setCategory(isActive ? "all" : cat)}
                className="gap-1.5 text-xs"
                style={{
                  borderColor: isActive ? `${conf.color}60` : undefined,
                  background: isActive ? `${conf.color}15` : undefined,
                  color: isActive ? conf.color : undefined,
                }}
              >
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ background: conf.color, opacity: isActive ? 1 : 0.4 }}
                />
                {conf.label} ({count})
              </Button>
            );
          })}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchNews}
          disabled={loading}
          className="gap-2"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Error state */}
      {error && !loading && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-red-200 py-16 text-center">
          <AlertTriangle className="h-8 w-8 text-destructive" />
          <p className="text-sm font-medium">{error}</p>
          <Button variant="outline" size="sm" onClick={fetchNews}>
            Try Again
          </Button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="space-y-3 p-4">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Articles grid */}
      {!loading && !error && filtered.length > 0 && (
        <>
          <p className="text-xs text-muted-foreground">
            Showing {filtered.length} article{filtered.length !== 1 ? "s" : ""}
            {category !== "all" && (
              <> in <span className="font-medium">{CATEGORY_CONFIG[category].label}</span></>
            )}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </>
      )}

      {/* Empty state */}
      {!loading && !error && filtered.length === 0 && data && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border py-16 text-center">
          <Newspaper className="h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm font-medium text-muted-foreground">
            No articles found
          </p>
          <p className="text-xs text-muted-foreground">
            {category !== "all"
              ? "Try selecting a different category."
              : "All feeds may be down. Try refreshing."}
          </p>
        </div>
      )}
    </div>
  );
}
