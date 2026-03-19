import { Trophy, Heart, MessageCircle, Eye, Bookmark, Share2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  type MetricoolPost,
  PLATFORM_LABELS,
  PLATFORM_COLORS,
  safeFormatDate,
} from "@/lib/analytics-data";

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function TopPosts({ posts }: { posts: MetricoolPost[] }) {
  const top = [...posts]
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Trophy className="h-4 w-4" />
          Top Performing Posts
        </CardTitle>
      </CardHeader>
      <CardContent>
        {top.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            No post data available for this period.
          </p>
        ) : (
          <div className="space-y-4">
            {top.map((post, i) => (
              <div
                key={post.id}
                className="flex gap-4 rounded-lg border border-border p-3"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-bold">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm leading-snug line-clamp-2">
                      {post.text}
                    </p>
                    <div className="flex shrink-0 gap-1.5">
                      <Badge
                        variant="outline"
                        className="text-xs"
                        style={{
                          borderColor: `${PLATFORM_COLORS[post.platform]}40`,
                          color: PLATFORM_COLORS[post.platform],
                        }}
                      >
                        {PLATFORM_LABELS[post.platform]}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {post.type}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {formatNumber(post.impressions)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      {formatNumber(post.likes)}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="h-3 w-3" />
                      {formatNumber(post.comments)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Bookmark className="h-3 w-3" />
                      {formatNumber(post.saves)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Share2 className="h-3 w-3" />
                      {formatNumber(post.shares)}
                    </span>
                    <span className="ml-auto text-muted-foreground">
                      {safeFormatDate(post.date, "MMM d, yyyy")}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
