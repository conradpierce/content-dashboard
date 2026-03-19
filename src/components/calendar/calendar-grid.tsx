"use client";

import { useState } from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { PLATFORM_LABELS, PLATFORM_COLORS, type MetricoolPost } from "@/lib/analytics-data";
import { safeFormatDate } from "@/lib/analytics-data";
import type { CalendarWeek } from "@/lib/calendar-data";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_CHIPS = 3;

function PostChip({ post }: { post: MetricoolPost }) {
  const color = PLATFORM_COLORS[post.platform];
  return (
    <div
      className="flex items-center gap-1 truncate rounded px-1.5 py-0.5 text-[10px] leading-tight font-medium"
      style={{ background: `${color}20`, color }}
    >
      <span
        className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ background: color }}
      />
      <span className="truncate">{post.type}</span>
    </div>
  );
}

function PostDetail({ post }: { post: MetricoolPost }) {
  const color = PLATFORM_COLORS[post.platform];
  return (
    <div className="space-y-1.5 border-b border-border pb-2 last:border-0 last:pb-0">
      <div className="flex items-center gap-2">
        <Badge
          variant="outline"
          className="text-[10px] px-1.5 py-0"
          style={{ borderColor: `${color}40`, color }}
        >
          {PLATFORM_LABELS[post.platform]}
        </Badge>
        <Badge variant="outline" className="text-[10px] px-1.5 py-0">
          {post.type}
        </Badge>
        <span className="ml-auto text-[10px] text-muted-foreground">
          {safeFormatDate(post.date, "h:mm a")}
        </span>
      </div>
      <p className="text-xs leading-snug line-clamp-2 text-foreground/80">
        {post.text}
      </p>
      <div className="flex gap-3 text-[10px] text-muted-foreground">
        <span>{post.impressions.toLocaleString()} imp</span>
        <span>{post.likes.toLocaleString()} likes</span>
        <span>{post.comments.toLocaleString()} comments</span>
      </div>
    </div>
  );
}

export function CalendarGrid({ weeks }: { weeks: CalendarWeek[] }) {
  const [openDay, setOpenDay] = useState<string | null>(null);

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      {/* Weekday header */}
      <div className="grid grid-cols-7 border-b border-border bg-muted/30">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="px-2 py-2 text-center text-xs font-medium text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Day rows */}
      {weeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7 border-b border-border last:border-0">
          {week.days.map((day) => {
            const hasPostsToShow = day.posts.length > 0;
            const overflow = day.posts.length - MAX_CHIPS;

            return (
              <Popover
                key={day.dateKey}
                open={openDay === day.dateKey && hasPostsToShow}
                onOpenChange={(open) => setOpenDay(open ? day.dateKey : null)}
              >
                <PopoverTrigger
                  className={cn(
                    "flex min-h-[100px] flex-col gap-0.5 border-r border-border p-1.5 text-left transition-colors last:border-r-0 hover:bg-muted/30",
                    !day.isCurrentMonth && "bg-muted/10 opacity-40",
                  )}
                  disabled={!hasPostsToShow}
                >
                  {/* Day number + post count */}
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full text-xs",
                        day.isToday && "bg-primary text-primary-foreground font-bold",
                        !day.isToday && "text-foreground/70",
                      )}
                    >
                      {format(day.date, "d")}
                    </span>
                    {day.posts.length > 0 && (
                      <span className="text-[10px] text-muted-foreground">
                        {day.posts.length}
                      </span>
                    )}
                  </div>

                  {/* Post chips */}
                  <div className="flex flex-col gap-0.5 mt-0.5">
                    {day.posts.slice(0, MAX_CHIPS).map((post) => (
                      <PostChip key={post.id} post={post} />
                    ))}
                    {overflow > 0 && (
                      <span className="px-1.5 text-[10px] text-muted-foreground">
                        +{overflow} more
                      </span>
                    )}
                  </div>
                </PopoverTrigger>

                {hasPostsToShow && (
                  <PopoverContent
                    className="w-80 max-h-80 overflow-y-auto"
                    align="start"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-sm font-medium">
                        {format(day.date, "EEEE, MMM d")}
                      </p>
                      <Badge variant="secondary" className="text-[10px]">
                        {day.posts.length} {day.posts.length === 1 ? "post" : "posts"}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      {day.posts.map((post) => (
                        <PostDetail key={post.id} post={post} />
                      ))}
                    </div>
                  </PopoverContent>
                )}
              </Popover>
            );
          })}
        </div>
      ))}
    </div>
  );
}
