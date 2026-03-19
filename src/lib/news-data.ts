// ── Feed configuration ──

export type NewsCategory = "trading" | "entertainment" | "general";

export interface FeedSource {
  url: string;
  name: string;
  category: NewsCategory;
}

export const FEED_SOURCES: FeedSource[] = [
  {
    url: "http://feeds.feedburner.com/OANDAForexBlog",
    name: "OANDA",
    category: "trading",
  },
  {
    url: "https://www.fxstreet.com/rss/news",
    name: "FXStreet",
    category: "trading",
  },
  {
    url: "https://www.morningbrew.com/feed",
    name: "Morning Brew",
    category: "general",
  },
  {
    url: "https://www.eonline.com/syndication/feeds/rssfeeds/topstories",
    name: "E! Online",
    category: "entertainment",
  },
  {
    url: "https://investing.com/rss/news_1.rss",
    name: "Investing.com",
    category: "general",
  },
];

export const CATEGORY_CONFIG: Record<
  NewsCategory,
  { label: string; color: string }
> = {
  trading: { label: "Trading", color: "hsl(150 60% 38%)" },
  entertainment: { label: "Entertainment", color: "hsl(280 60% 50%)" },
  general: { label: "General News", color: "hsl(210 60% 48%)" },
};

// ── Article type ──

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  link: string;
  pubDate: string; // ISO string
  source: string;
  category: NewsCategory;
}

// ── Time-ago helper ──

export function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  if (isNaN(then)) return "";

  const diffMs = now - then;
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  const weeks = Math.floor(days / 7);
  return `${weeks}w ago`;
}
