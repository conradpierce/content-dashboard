"use client";

import {
  TrendingUp,
  TrendingDown,
  Minus,
  Eye,
  Heart,
  MessageCircle,
  Trophy,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  PLATFORM_LABELS,
  PLATFORM_COLORS,
  type Platform,
} from "@/lib/analytics-data";
import {
  compare,
  formatCompact,
  type ReportData,
} from "@/lib/report-data";
import { format as fmtDate } from "date-fns";

interface ReportViewProps {
  report: ReportData;
}

function TrendArrow({ direction, pctChange }: { direction: "up" | "down" | "flat"; pctChange: number }) {
  if (direction === "up")
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-emerald-600">
        <TrendingUp className="h-3.5 w-3.5" />
        +{Math.abs(pctChange)}%
      </span>
    );
  if (direction === "down")
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-red-500">
        <TrendingDown className="h-3.5 w-3.5" />
        -{Math.abs(pctChange)}%
      </span>
    );
  return (
    <span className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground">
      <Minus className="h-3.5 w-3.5" />
      0%
    </span>
  );
}

export function ReportView({ report }: ReportViewProps) {
  const imp = compare(report.current.totalImpressions, report.previous.totalImpressions);
  const eng = compare(report.current.avgEngagementRate, report.previous.avgEngagementRate);
  const fol = compare(report.current.followerChange, report.previous.followerChange);
  const posts = compare(report.current.postCount, report.previous.postCount);

  // Build text summary
  const growthDir = report.current.followerChange >= 0 ? "grew" : "declined";
  const growthPct =
    report.previous.totalFollowers > 0
      ? Math.abs(
          Math.round(
            (report.current.followerChange / report.previous.totalFollowers) * 1000,
          ) / 10,
        )
      : 0;
  const summaryText = `${report.brandLabel} ${growthDir} by ${growthPct}% this period with ${report.current.postCount} posts published across ${report.activePlatformCount} platform${report.activePlatformCount !== 1 ? "s" : ""}.`;

  return (
    <div className="space-y-8">
      {/* Report header */}
      <div className="rounded-lg border border-border bg-card p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">{report.brandLabel} — Performance Report</h2>
            <p className="text-sm text-muted-foreground">{report.periodLabel}</p>
          </div>
          <div className="flex items-center gap-2">
            {report.usingSample && (
              <Badge variant="outline" className="text-xs text-amber-600 border-amber-200">
                Sample Data
              </Badge>
            )}
            <Badge variant="secondary" className="text-xs">
              Generated {fmtDate(new Date(report.generatedAt), "h:mm a")}
            </Badge>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{summaryText}</p>
      </div>

      {/* KPI cards with comparison */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Impressions"
          value={formatCompact(report.current.totalImpressions)}
          comparison={imp}
        />
        <MetricCard
          title="Engagement Rate"
          value={`${report.current.avgEngagementRate}%`}
          comparison={eng}
        />
        <MetricCard
          title="Follower Change"
          value={`${report.current.followerChange >= 0 ? "+" : ""}${formatCompact(report.current.followerChange)}`}
          comparison={fol}
        />
        <MetricCard
          title="Posts Published"
          value={String(report.current.postCount)}
          comparison={posts}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Top 3 posts */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Trophy className="h-4 w-4 text-amber-600" />
              Top Performing Posts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.topPosts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No posts in this period.</p>
            ) : (
              report.topPosts.map((post, i) => {
                const platColor = PLATFORM_COLORS[post.platform];
                return (
                  <div key={post.id} className="rounded-md border border-border p-3">
                    <div className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center gap-1.5">
                          <Badge
                            variant="outline"
                            className="text-[10px]"
                            style={{ borderColor: `${platColor}40`, color: platColor }}
                          >
                            <span
                              className="mr-1 inline-block h-1.5 w-1.5 rounded-full"
                              style={{ background: platColor }}
                            />
                            {PLATFORM_LABELS[post.platform]}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground">{post.type}</span>
                        </div>
                        <p className="text-sm leading-snug line-clamp-2">{post.text}</p>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {formatCompact(post.impressions)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {formatCompact(post.likes)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageCircle className="h-3 w-3" />
                            {post.comments}
                          </span>
                          <span>{post.engagementRate}% eng</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Platform breakdown */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Platform Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.platformBreakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground">No platform data available.</p>
            ) : (
              report.platformBreakdown.map((pb, i) => {
                const platColor = PLATFORM_COLORS[pb.platform];
                const maxImp = Math.max(
                  ...report.platformBreakdown.map((p) => p.impressions),
                  1,
                );
                const barWidth = (pb.impressions / maxImp) * 100;
                const isBest = i === 0 && report.platformBreakdown.length > 1;
                return (
                  <div key={pb.platform} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full"
                          style={{ background: platColor }}
                        />
                        <span className="text-sm font-medium">{pb.label}</span>
                        {isBest && (
                          <Badge className="h-4 px-1.5 text-[9px] bg-amber-100 text-amber-700 border-amber-200">
                            Best
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {pb.postCount} post{pb.postCount !== 1 ? "s" : ""}
                      </span>
                    </div>
                    {/* Horizontal bar */}
                    <div className="h-5 w-full overflow-hidden rounded-full bg-muted/50">
                      <div
                        className="flex h-full items-center rounded-full px-2 text-[10px] font-medium transition-all"
                        style={{
                          width: `${Math.max(barWidth, 12)}%`,
                          background: `${platColor}40`,
                          color: platColor,
                        }}
                      >
                        {formatCompact(pb.impressions)} imp
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {pb.avgEngagement}% avg engagement
                    </p>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ── Metric card with comparison ──

function MetricCard({
  title,
  value,
  comparison,
}: {
  title: string;
  value: string;
  comparison: ReturnType<typeof compare>;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="mt-1 flex items-center gap-1.5">
          <TrendArrow direction={comparison.direction} pctChange={comparison.pctChange} />
          <span className="text-[11px] text-muted-foreground">vs prev period</span>
        </div>
      </CardContent>
    </Card>
  );
}
