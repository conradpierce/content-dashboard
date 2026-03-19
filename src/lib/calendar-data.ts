import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  format,
} from "date-fns";
import type { MetricoolPost, Platform } from "./analytics-data";
import { safeParseDate } from "./analytics-data";

export interface CalendarDay {
  date: Date;
  dateKey: string; // "YYYY-MM-DD"
  isCurrentMonth: boolean;
  isToday: boolean;
  posts: MetricoolPost[];
}

export interface CalendarWeek {
  days: CalendarDay[];
}

/**
 * Build a 6-row calendar grid for a given month, with posts bucketed by day.
 */
export function buildCalendarGrid(
  month: Date,
  posts: MetricoolPost[],
): CalendarWeek[] {
  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const allDays = eachDayOfInterval({ start: gridStart, end: gridEnd });

  // Index posts by date key for fast lookup
  const postsByDate = new Map<string, MetricoolPost[]>();
  for (const post of posts) {
    const parsed = safeParseDate(post.date);
    if (!parsed) continue;
    const key = format(parsed, "yyyy-MM-dd");
    if (!postsByDate.has(key)) postsByDate.set(key, []);
    postsByDate.get(key)!.push(post);
  }

  const weeks: CalendarWeek[] = [];
  for (let i = 0; i < allDays.length; i += 7) {
    const weekDays = allDays.slice(i, i + 7);
    weeks.push({
      days: weekDays.map((date) => {
        const dateKey = format(date, "yyyy-MM-dd");
        return {
          date,
          dateKey,
          isCurrentMonth: isSameMonth(date, month),
          isToday: isToday(date),
          posts: postsByDate.get(dateKey) ?? [],
        };
      }),
    });
  }

  return weeks;
}

/**
 * Filter posts by selected platforms. Empty set = show all.
 */
export function filterPostsByPlatform(
  posts: MetricoolPost[],
  activePlatforms: Set<Platform>,
): MetricoolPost[] {
  if (activePlatforms.size === 0) return posts;
  return posts.filter((p) => activePlatforms.has(p.platform));
}

/**
 * Build sample calendar posts for a given month when the API fails.
 */
export function buildSampleCalendarPosts(
  month: Date,
  brand: string,
): MetricoolPost[] {
  const platforms: Platform[] = ["instagram", "facebook", "twitter"];
  const types: Record<Platform, string[]> = {
    instagram: ["Carousel", "Reel", "Story"],
    facebook: ["Photo", "Video", "Link"],
    twitter: ["Tweet", "Thread"],
    linkedin: ["Post", "Article"],
    tiktok: ["Video"],
    youtube: ["Video", "Short"],
  };

  // Seed based on month + brand so it's stable across re-renders
  let h = 0;
  const seed = `${format(month, "yyyy-MM")}-${brand}`;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  }
  const rand = () => {
    h = (h ^ (h >>> 16)) * 0x45d9f3b;
    h = (h ^ (h >>> 16)) * 0x45d9f3b;
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  };

  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const posts: MetricoolPost[] = [];

  for (const day of days) {
    // ~60% chance of having posts on a day, up to 3
    if (rand() > 0.6) continue;
    const count = 1 + Math.floor(rand() * 3);
    for (let j = 0; j < count; j++) {
      const platform = platforms[Math.floor(rand() * platforms.length)];
      const t = types[platform];
      const imp = Math.round(2000 + rand() * 15000);
      const likes = Math.round(imp * (0.02 + rand() * 0.04));
      posts.push({
        id: `cal-${format(day, "MMdd")}-${j}`,
        text: `Sample ${t[Math.floor(rand() * t.length)]} post on ${format(day, "MMM d")}`,
        type: t[Math.floor(rand() * t.length)],
        date: format(day, "yyyy-MM-dd"),
        platform,
        likes,
        comments: Math.round(likes * 0.15),
        impressions: imp,
        reach: Math.round(imp * 0.7),
        saves: Math.round(likes * 0.2),
        shares: Math.round(likes * 0.1),
        engagementRate: Math.round(rand() * 500) / 100,
      });
    }
  }

  return posts;
}
