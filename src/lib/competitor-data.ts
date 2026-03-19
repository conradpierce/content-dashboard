import type { Platform } from "./analytics-data";

export interface Competitor {
  id: string;
  name: string;
  handle: string;
  platform: Platform;
  followers: number;
  avgEngagement: number; // percentage
  postsPerWeek: number;
  notes: string;
  addedAt: string; // ISO date
  updatedAt: string; // ISO date
}

export type SortField =
  | "name"
  | "platform"
  | "followers"
  | "avgEngagement"
  | "postsPerWeek"
  | "updatedAt";

export type SortDir = "asc" | "desc";

export function sortCompetitors(
  list: Competitor[],
  field: SortField,
  dir: SortDir,
): Competitor[] {
  const sorted = [...list].sort((a, b) => {
    const av = a[field];
    const bv = b[field];
    if (typeof av === "string" && typeof bv === "string") {
      return av.localeCompare(bv);
    }
    return Number(av) - Number(bv);
  });
  return dir === "desc" ? sorted.reverse() : sorted;
}

export function formatFollowers(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export const SEED_COMPETITORS: Competitor[] = [
  {
    id: "seed-1",
    name: "Apex Trading Co",
    handle: "@apextrading",
    platform: "instagram",
    followers: 125000,
    avgEngagement: 3.8,
    postsPerWeek: 5,
    notes: "Strong reel content, runs weekly market recaps.",
    addedAt: "2026-02-15T10:00:00Z",
    updatedAt: "2026-03-10T14:00:00Z",
  },
  {
    id: "seed-2",
    name: "TradeView Daily",
    handle: "@tradeviewdaily",
    platform: "twitter",
    followers: 89000,
    avgEngagement: 2.1,
    postsPerWeek: 14,
    notes: "High frequency poster. Mostly text threads and chart screenshots.",
    addedAt: "2026-02-20T09:00:00Z",
    updatedAt: "2026-03-12T11:00:00Z",
  },
  {
    id: "seed-3",
    name: "MarketPulse",
    handle: "@marketpulse",
    platform: "facebook",
    followers: 210000,
    avgEngagement: 1.5,
    postsPerWeek: 3,
    notes: "Large following but lower engagement. Heavy on news resharing.",
    addedAt: "2026-01-10T08:00:00Z",
    updatedAt: "2026-03-08T16:00:00Z",
  },
  {
    id: "seed-4",
    name: "FundedTraders",
    handle: "@fundedtraders",
    platform: "instagram",
    followers: 67000,
    avgEngagement: 5.2,
    postsPerWeek: 7,
    notes: "Very high engagement. User-generated content strategy with challenges.",
    addedAt: "2026-03-01T12:00:00Z",
    updatedAt: "2026-03-15T09:00:00Z",
  },
  {
    id: "seed-5",
    name: "Capital Insights",
    handle: "@capitalinsights",
    platform: "twitter",
    followers: 42000,
    avgEngagement: 3.4,
    postsPerWeek: 10,
    notes: "Growing fast. Strong thread game with data-driven analysis.",
    addedAt: "2026-02-28T15:00:00Z",
    updatedAt: "2026-03-14T10:00:00Z",
  },
];
