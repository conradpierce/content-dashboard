import type { Platform } from "./analytics-data";

// ── Idea categories ──

export const IDEA_CATEGORIES = [
  "caption",
  "visual",
  "campaign",
  "trend",
  "competitor-inspo",
] as const;

export type IdeaCategory = (typeof IDEA_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<IdeaCategory, string> = {
  caption: "Caption",
  visual: "Visual",
  campaign: "Campaign",
  trend: "Trend",
  "competitor-inspo": "Competitor Inspo",
};

export const CATEGORY_COLORS: Record<IdeaCategory, string> = {
  caption: "hsl(45 80% 45%)",
  visual: "hsl(280 60% 50%)",
  campaign: "hsl(150 60% 38%)",
  trend: "hsl(200 70% 48%)",
  "competitor-inspo": "hsl(15 70% 48%)",
};

// ── Platform options (extends analytics with "general") ──

export const IDEA_PLATFORMS = [
  "instagram",
  "facebook",
  "twitter",
  "tiktok",
  "youtube",
  "general",
] as const;

export type IdeaPlatform = (typeof IDEA_PLATFORMS)[number];

export const IDEA_PLATFORM_LABELS: Record<IdeaPlatform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  twitter: "X (Twitter)",
  tiktok: "TikTok",
  youtube: "YouTube",
  general: "General",
};

export const IDEA_PLATFORM_COLORS: Record<IdeaPlatform, string> = {
  instagram: "hsl(330 80% 50%)",
  facebook: "hsl(220 80% 48%)",
  twitter: "hsl(200 5% 45%)",
  tiktok: "hsl(170 80% 40%)",
  youtube: "hsl(0 80% 48%)",
  general: "hsl(220 15% 45%)",
};

// ── Idea type ──

export interface Idea {
  id: string;
  text: string;
  url: string;
  category: IdeaCategory;
  platform: IdeaPlatform;
  starred: boolean;
  archived: boolean;
  createdAt: string; // ISO
}

export type IdeasSort = "newest" | "favorites";

export function sortIdeas(list: Idea[], sort: IdeasSort): Idea[] {
  return [...list].sort((a, b) => {
    if (sort === "favorites") {
      if (a.starred !== b.starred) return a.starred ? -1 : 1;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

// ── URL detection ──

export function extractUrl(text: string): { url: string; rest: string } {
  const urlRegex = /(https?:\/\/[^\s]+)/;
  const match = text.match(urlRegex);
  if (match) {
    return {
      url: match[1],
      rest: text.replace(match[1], "").trim(),
    };
  }
  return { url: "", rest: text };
}

// ── Time-ago (reuse-friendly) ──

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

// ── Seed data ──

export const SEED_IDEAS: Idea[] = [
  {
    id: "seed-idea-1",
    text: "Create a behind-the-scenes reel showing the team reviewing trading charts at market open. Raw, unfiltered energy.",
    url: "",
    category: "visual",
    platform: "instagram",
    starred: true,
    archived: false,
    createdAt: "2026-03-17T14:30:00Z",
  },
  {
    id: "seed-idea-2",
    text: "Thread idea: '5 mistakes every new funded trader makes' — use data from our top performers",
    url: "",
    category: "caption",
    platform: "twitter",
    starred: true,
    archived: false,
    createdAt: "2026-03-16T10:00:00Z",
  },
  {
    id: "seed-idea-3",
    text: "Competitor is running a 30-day challenge with daily chart breakdowns. Audience loves it — 3x their normal engagement.",
    url: "https://www.instagram.com/p/example",
    category: "competitor-inspo",
    platform: "instagram",
    starred: false,
    archived: false,
    createdAt: "2026-03-15T09:00:00Z",
  },
  {
    id: "seed-idea-4",
    text: "Trending audio on TikTok — 'show me your workspace' format. Perfect for showing trading setups and funded accounts.",
    url: "https://www.tiktok.com/@example/video/123",
    category: "trend",
    platform: "tiktok",
    starred: false,
    archived: false,
    createdAt: "2026-03-14T16:00:00Z",
  },
  {
    id: "seed-idea-5",
    text: "Q2 campaign: 'Fund Your Future' — testimonial series from successful traders with before/after account growth screenshots.",
    url: "",
    category: "campaign",
    platform: "general",
    starred: true,
    archived: false,
    createdAt: "2026-03-13T11:00:00Z",
  },
  {
    id: "seed-idea-6",
    text: "YouTube Shorts: 60-second market recap format. Monday morning and Friday close. Quick edits with chart overlays.",
    url: "",
    category: "visual",
    platform: "youtube",
    starred: false,
    archived: false,
    createdAt: "2026-03-12T08:00:00Z",
  },
  {
    id: "seed-idea-7",
    text: "Caption template: 'Most traders do [X]. Top 1% traders do [Y].' — works great as a hook for carousel posts.",
    url: "",
    category: "caption",
    platform: "general",
    starred: false,
    archived: false,
    createdAt: "2026-03-11T15:00:00Z",
  },
];
