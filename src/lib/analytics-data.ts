import { format, parseISO, isValid } from "date-fns";

// ── Brand config ──

export type BrandKey = "tx3_funding" | "tx3_markets";

export const BRAND_CONFIG: Record<BrandKey, { label: string; blogId: string }> = {
  tx3_funding: { label: "TX3 Funding", blogId: "5267384" },
  tx3_markets: { label: "TX3 Markets", blogId: "5701191" },
};

// ── Platform config ──

export const PLATFORMS = [
  "instagram",
  "facebook",
  "twitter",
  "linkedin",
  "tiktok",
  "youtube",
] as const;

export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  twitter: "X (Twitter)",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  youtube: "YouTube",
};

export const PLATFORM_COLORS: Record<Platform, string> = {
  instagram: "hsl(330 80% 50%)",
  facebook: "hsl(220 80% 48%)",
  twitter: "hsl(200 5% 45%)",
  linkedin: "hsl(210 80% 45%)",
  tiktok: "hsl(170 80% 40%)",
  youtube: "hsl(0 80% 48%)",
};

// ── Data types ──

export interface MetricoolPost {
  id: string;
  text: string;
  type: string;
  date: string;
  platform: Platform;
  likes: number;
  comments: number;
  impressions: number;
  reach: number;
  saves: number;
  shares: number;
  engagementRate: number;
}

export interface TimelinePoint {
  date: string;
  value: number;
}

export interface AnalyticsSummary {
  totalImpressions: number;
  totalReach: number;
  avgEngagementRate: number;
  totalFollowers: number;
  followerChange: number;
  postCount: number;
}

export interface PlatformData {
  posts: MetricoolPost[];
  impressionsTimeline: TimelinePoint[];
  followersTimeline: TimelinePoint[];
}

export interface AnalyticsData {
  /** Per-platform data (only platforms with data) */
  byPlatform: Partial<Record<Platform, PlatformData>>;
  /** Which platforms returned data */
  availablePlatforms: Platform[];
  /** Combined summary across all platforms (or filtered platform) */
  summary: AnalyticsSummary;
  /** Combined timelines */
  impressionsTimeline: TimelinePoint[];
  followersTimeline: TimelinePoint[];
  /** All posts across platforms */
  posts: MetricoolPost[];
}

// ── Post normalization ──

export function normalizePost(
  raw: Record<string, unknown>,
  platform: Platform,
  index: number,
): MetricoolPost {
  return {
    id: String(raw.id ?? `${platform}-${index}`),
    text: String(raw.text ?? raw.caption ?? raw.description ?? raw.title ?? ""),
    type: String(raw.type ?? raw.postType ?? raw.mediaType ?? raw.mediaProductType ?? "Post"),
    date: String(raw.date ?? raw.publishedAt ?? raw.createdAt ?? raw.publishDate ?? ""),
    platform,
    likes: Number(raw.likes ?? raw.likeCount ?? raw.reactions ?? 0),
    comments: Number(raw.comments ?? raw.commentCount ?? 0),
    impressions: Number(raw.impressions ?? raw.impressionCount ?? raw.views ?? raw.viewCount ?? 0),
    reach: Number(raw.reach ?? raw.reachCount ?? 0),
    saves: Number(raw.saves ?? raw.saveCount ?? raw.bookmarks ?? 0),
    shares: Number(raw.shares ?? raw.shareCount ?? raw.reposts ?? raw.retweets ?? 0),
    engagementRate: Number(raw.engagementRate ?? raw.engagement ?? 0),
  };
}

export function normalizeTimeline(raw: Record<string, unknown>[]): TimelinePoint[] {
  return raw.map((d) => ({
    date: String(d.date ?? d.day ?? d.period ?? ""),
    value: Number(d.value ?? d.followers ?? d.impressions ?? d.count ?? d.total ?? 0),
  }));
}

// ── Summary computation ──

export function computeSummary(
  posts: MetricoolPost[],
  followersTimeline: TimelinePoint[],
): AnalyticsSummary {
  const totalImpressions = posts.reduce((s, p) => s + p.impressions, 0);
  const totalReach = posts.reduce((s, p) => s + p.reach, 0);
  const avgEngagementRate =
    posts.length > 0
      ? Math.round((posts.reduce((s, p) => s + p.engagementRate, 0) / posts.length) * 100) / 100
      : 0;
  const lastFollowers = followersTimeline[followersTimeline.length - 1]?.value ?? 0;
  const firstFollowers = followersTimeline[0]?.value ?? 0;

  return {
    totalImpressions,
    totalReach,
    avgEngagementRate,
    totalFollowers: lastFollowers,
    followerChange: lastFollowers - firstFollowers,
    postCount: posts.length,
  };
}

/** Merge multiple timelines by summing values on the same date */
export function mergeTimelines(timelines: TimelinePoint[][]): TimelinePoint[] {
  const map = new Map<string, number>();
  for (const tl of timelines) {
    for (const pt of tl) {
      map.set(pt.date, (map.get(pt.date) ?? 0) + pt.value);
    }
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, value]) => ({ date, value }));
}

// ── Sample data (keyed by brand so brand switching actually changes values) ──

function generateDates(count: number, startDaysAgo: number): string[] {
  const dates: string[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - startDaysAgo + i);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

// Deterministic pseudo-random seeded by a string
function seededRandom(seed: string): () => number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  }
  return () => {
    h = (h ^ (h >>> 16)) * 0x45d9f3b;
    h = (h ^ (h >>> 16)) * 0x45d9f3b;
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  };
}

export function buildSampleData(brand: BrandKey = "tx3_funding"): AnalyticsData {
  const dates = generateDates(30, 30);
  const rand = seededRandom(brand);

  const samplePlatforms: Platform[] = ["instagram", "facebook", "twitter"];
  const postTypes: Record<Platform, string[]> = {
    instagram: ["Carousel", "Reel", "Single Image", "Story"],
    facebook: ["Photo", "Video", "Link", "Status"],
    twitter: ["Tweet", "Thread", "Quote"],
    linkedin: ["Article", "Post", "Document"],
    tiktok: ["Video"],
    youtube: ["Video", "Short"],
  };

  const baseImpressions = brand === "tx3_funding" ? 8000 : 5000;
  const baseFollowers = brand === "tx3_funding" ? 48000 : 23000;

  const byPlatform: Partial<Record<Platform, PlatformData>> = {};
  const allPosts: MetricoolPost[] = [];

  for (const platform of samplePlatforms) {
    const multiplier = platform === "instagram" ? 1.0 : platform === "facebook" ? 0.7 : 0.4;
    const types = postTypes[platform];

    const posts: MetricoolPost[] = [];
    for (let i = 0; i < 4; i++) {
      const imp = Math.round((baseImpressions + rand() * 15000) * multiplier);
      const r = Math.round(imp * (0.5 + rand() * 0.3));
      const likes = Math.round(imp * (0.02 + rand() * 0.03));
      const comments = Math.round(likes * (0.1 + rand() * 0.15));
      const saves = Math.round(likes * (0.2 + rand() * 0.3));
      const shares = Math.round(likes * (0.1 + rand() * 0.2));
      const engagement = Math.round((((likes + comments + saves + shares) / imp) * 100) * 100) / 100;

      posts.push({
        id: `sample-${brand}-${platform}-${i}`,
        text: `Sample ${PLATFORM_LABELS[platform]} post #${i + 1} for ${BRAND_CONFIG[brand].label}. Engaging content about trading and markets.`,
        type: types[Math.floor(rand() * types.length)],
        date: dates[Math.floor(rand() * dates.length)],
        platform,
        likes,
        comments,
        impressions: imp,
        reach: r,
        saves,
        shares,
        engagementRate: engagement,
      });
    }

    const impTimeline = dates.map((date, j) => ({
      date,
      value: Math.round((1000 + rand() * 2000 + Math.sin(j / 4) * 800) * multiplier),
    }));

    const follBase = Math.round(baseFollowers * multiplier);
    const follTimeline = dates.map((date, j) => ({
      date,
      value: Math.round(follBase + j * (30 + rand() * 20) * multiplier),
    }));

    byPlatform[platform] = {
      posts,
      impressionsTimeline: impTimeline,
      followersTimeline: follTimeline,
    };
    allPosts.push(...posts);
  }

  const impressionsTimeline = mergeTimelines(
    Object.values(byPlatform).map((d) => d!.impressionsTimeline),
  );
  const followersTimeline = mergeTimelines(
    Object.values(byPlatform).map((d) => d!.followersTimeline),
  );

  return {
    byPlatform,
    availablePlatforms: samplePlatforms,
    summary: computeSummary(allPosts, followersTimeline),
    impressionsTimeline,
    followersTimeline,
    posts: allPosts,
  };
}

// ── Safe date utilities ──

export function safeParseDate(raw: unknown): Date | null {
  if (raw == null || raw === "") return null;
  if (raw instanceof Date) return isValid(raw) ? raw : null;

  if (typeof raw === "number") {
    const ms = raw < 1e12 ? raw * 1000 : raw;
    const d = new Date(ms);
    return isValid(d) ? d : null;
  }

  const str = String(raw).trim();

  try {
    const d = parseISO(str);
    if (isValid(d)) return d;
  } catch {
    // fall through
  }

  if (/^\d{8}$/.test(str)) {
    const d = new Date(`${str.slice(0, 4)}-${str.slice(4, 6)}-${str.slice(6, 8)}`);
    if (isValid(d)) return d;
  }

  const d = new Date(str);
  return isValid(d) ? d : null;
}

export function safeFormatDate(raw: unknown, fmt: string = "MMM d"): string {
  const d = safeParseDate(raw);
  if (!d) return String(raw ?? "");
  try {
    return format(d, fmt);
  } catch {
    return String(raw ?? "");
  }
}
