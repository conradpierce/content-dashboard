"use client";

import { ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CATEGORY_CONFIG,
  timeAgo,
  type NewsArticle,
} from "@/lib/news-data";

interface NewsCardProps {
  article: NewsArticle;
}

export function NewsCard({ article }: NewsCardProps) {
  const cat = CATEGORY_CONFIG[article.category];
  const ago = timeAgo(article.pubDate);

  return (
    <Card className="group transition-colors hover:border-muted-foreground/30">
      <CardContent className="flex flex-col gap-2 p-4">
        {/* Meta row: source + category + time */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge
            variant="outline"
            className="text-[10px] font-medium"
            style={{ borderColor: `${cat.color}40`, color: cat.color }}
          >
            {cat.label}
          </Badge>
          <span className="font-medium text-muted-foreground">{article.source}</span>
          {ago && (
            <>
              <span className="text-muted-foreground/50">·</span>
              <span className="text-muted-foreground/70">{ago}</span>
            </>
          )}
        </div>

        {/* Headline */}
        <a
          href={article.link}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link flex items-start gap-2"
        >
          <h3 className="text-sm font-semibold leading-snug group-hover/link:text-blue-600 transition-colors line-clamp-2">
            {article.title}
          </h3>
          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/50 opacity-0 group-hover/link:opacity-100 transition-opacity" />
        </a>

        {/* Summary */}
        {article.summary && (
          <p className="text-xs leading-relaxed text-muted-foreground line-clamp-3">
            {article.summary}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
