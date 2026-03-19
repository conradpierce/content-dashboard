"use client";

import { Star, Trash2, Archive, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  IDEA_PLATFORM_LABELS,
  IDEA_PLATFORM_COLORS,
  timeAgo,
  type Idea,
} from "@/lib/ideas-data";

interface IdeaCardProps {
  idea: Idea;
  onToggleStar: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

export function IdeaCard({ idea, onToggleStar, onArchive, onDelete }: IdeaCardProps) {
  const catColor = CATEGORY_COLORS[idea.category];
  const platColor = IDEA_PLATFORM_COLORS[idea.platform];
  const ago = timeAgo(idea.createdAt);

  return (
    <Card className="group relative transition-colors hover:border-muted-foreground/30">
      <CardContent className="flex flex-col gap-2.5 p-4">
        {/* Top row: badges + star */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="outline"
              className="text-[10px] font-medium"
              style={{ borderColor: `${catColor}40`, color: catColor }}
            >
              {CATEGORY_LABELS[idea.category]}
            </Badge>
            <Badge
              variant="outline"
              className="text-[10px] font-medium"
              style={{ borderColor: `${platColor}40`, color: platColor }}
            >
              <span
                className="mr-1 inline-block h-1.5 w-1.5 rounded-full"
                style={{ background: platColor }}
              />
              {IDEA_PLATFORM_LABELS[idea.platform]}
            </Badge>
          </div>
          <button
            onClick={() => onToggleStar(idea.id)}
            className="shrink-0 transition-colors hover:text-amber-600"
            aria-label={idea.starred ? "Unstar idea" : "Star idea"}
          >
            <Star
              className="h-4 w-4"
              fill={idea.starred ? "currentColor" : "none"}
              style={{ color: idea.starred ? "#d97706" : "#9ca3af" }}
            />
          </button>
        </div>

        {/* Idea text */}
        <p className="text-sm leading-relaxed">{idea.text}</p>

        {/* URL if present */}
        {idea.url && (
          <a
            href={idea.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group/link inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-500 transition-colors truncate"
          >
            <ExternalLink className="h-3 w-3 shrink-0" />
            <span className="truncate">{idea.url}</span>
          </a>
        )}

        {/* Footer: time + actions */}
        <div className="flex items-center justify-between pt-1 border-t border-border">
          <span className="text-[11px] text-muted-foreground/70">{ago}</span>
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => onArchive(idea.id)}
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              title="Move to Used"
            >
              <Archive className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => onDelete(idea.id)}
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              title="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
