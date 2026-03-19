import { NextResponse } from "next/server";
import Parser from "rss-parser";
import { FEED_SOURCES, type NewsArticle } from "@/lib/news-data";

const parser = new Parser({
  timeout: 10_000,
  headers: {
    "User-Agent":
      "Mozilla/5.0 (compatible; ContentDashboard/1.0; +https://example.com)",
    Accept: "application/rss+xml, application/xml, text/xml, */*",
  },
  customFields: {
    item: [
      ["content:encoded", "contentEncoded"],
      ["media:description", "mediaDescription"],
    ],
  },
});

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function extractSummary(item: Record<string, unknown>): string {
  // Try various fields that might contain a summary
  const candidates = [
    item.contentSnippet,
    item.summary,
    item.mediaDescription,
    item.contentEncoded,
    item.content,
    item.description,
  ];
  for (const c of candidates) {
    if (typeof c === "string" && c.trim()) {
      const clean = stripHtml(c);
      if (clean.length > 10) {
        return clean.length > 280 ? clean.slice(0, 277) + "…" : clean;
      }
    }
  }
  return "";
}

export async function GET() {
  const results = await Promise.allSettled(
    FEED_SOURCES.map(async (source) => {
      try {
        const feed = await parser.parseURL(source.url);
        const articles: NewsArticle[] = (feed.items ?? [])
          .slice(0, 15) // cap per feed
          .map((item, idx) => ({
            id: `${source.name.toLowerCase().replace(/\s+/g, "-")}-${idx}-${Date.now()}`,
            title: item.title?.trim() ?? "Untitled",
            summary: extractSummary(item as unknown as Record<string, unknown>),
            link: item.link ?? "",
            pubDate: item.isoDate ?? item.pubDate ?? new Date().toISOString(),
            source: source.name,
            category: source.category,
          }));
        return articles;
      } catch (err) {
        console.error(`[News] Failed to fetch ${source.name} (${source.url}):`, err);
        return [] as NewsArticle[];
      }
    }),
  );

  const articles: NewsArticle[] = [];
  const failedSources: string[] = [];

  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      if (result.value.length === 0) {
        failedSources.push(FEED_SOURCES[i].name);
      } else {
        articles.push(...result.value);
      }
    } else {
      failedSources.push(FEED_SOURCES[i].name);
    }
  });

  // Sort by publish date descending (newest first)
  articles.sort(
    (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime(),
  );

  return NextResponse.json({
    articles,
    totalSources: FEED_SOURCES.length,
    successCount: FEED_SOURCES.length - failedSources.length,
    failedSources,
    fetchedAt: new Date().toISOString(),
  });
}
