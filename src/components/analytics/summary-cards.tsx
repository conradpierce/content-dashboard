import { Eye, TrendingUp, Heart, Users } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { AnalyticsSummary } from "@/lib/analytics-data";

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

interface PlatformBreakdownItem {
  platform: string;
  label: string;
  color: string;
  postCount: number;
  impressions: number;
}

interface SummaryCardsProps {
  summary: AnalyticsSummary;
  platformBreakdown?: PlatformBreakdownItem[];
}

const cards = [
  {
    key: "impressions" as const,
    label: "Total Impressions",
    icon: Eye,
    getValue: (s: AnalyticsSummary) => formatNumber(s.totalImpressions),
    getSub: (s: AnalyticsSummary) => `${formatNumber(s.totalReach)} reach`,
  },
  {
    key: "engagement" as const,
    label: "Avg Engagement Rate",
    icon: Heart,
    getValue: (s: AnalyticsSummary) => `${s.avgEngagementRate}%`,
    getSub: (s: AnalyticsSummary) => `Across ${s.postCount} posts`,
  },
  {
    key: "followers" as const,
    label: "Followers",
    icon: Users,
    getValue: (s: AnalyticsSummary) => formatNumber(s.totalFollowers),
    getSub: (s: AnalyticsSummary) =>
      `${s.followerChange >= 0 ? "+" : ""}${formatNumber(s.followerChange)} in period`,
  },
  {
    key: "posts" as const,
    label: "Posts Published",
    icon: TrendingUp,
    getValue: (s: AnalyticsSummary) => s.postCount.toString(),
    getSub: () => "In selected range",
  },
];

export function SummaryCards({ summary, platformBreakdown }: SummaryCardsProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.key}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {c.label}
              </CardTitle>
              <c.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{c.getValue(summary)}</div>
              <p className="text-xs text-muted-foreground">{c.getSub(summary)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Platform breakdown bar (only in "All Platforms" view) */}
      {platformBreakdown && platformBreakdown.length > 1 && (
        <div className="rounded-lg border border-border p-3">
          <p className="mb-2 text-xs font-medium text-muted-foreground">
            Impressions by Platform
          </p>
          <div className="flex h-3 overflow-hidden rounded-full">
            {platformBreakdown
              .filter((p) => p.impressions > 0)
              .map((p) => {
                const total = platformBreakdown.reduce((s, x) => s + x.impressions, 0);
                const pct = total > 0 ? (p.impressions / total) * 100 : 0;
                return (
                  <div
                    key={p.platform}
                    className="transition-all"
                    style={{ width: `${pct}%`, background: p.color }}
                    title={`${p.label}: ${formatNumber(p.impressions)} (${Math.round(pct)}%)`}
                  />
                );
              })}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {platformBreakdown
              .filter((p) => p.impressions > 0)
              .map((p) => (
                <span key={p.platform} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ background: p.color }}
                  />
                  {p.label}: {formatNumber(p.impressions)} ({p.postCount} posts)
                </span>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
