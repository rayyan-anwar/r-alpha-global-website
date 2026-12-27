import { NextResponse } from "next/server";
import { getServerApiBaseUrl } from "@/lib/server-api";

export const revalidate = 900;

const FEEDS = [
  { name: "NASA", url: "https://www.nasa.gov/feed/", category: "Space" },
  { name: "ESA", url: "https://www.esa.int/rssfeed/Our_Activities/Space_Science", category: "Space" },
  { name: "Google AI", url: "https://blog.google/technology/ai/rss/", category: "Artificial Intelligence" },
  { name: "MIT News", url: "https://news.mit.edu/rss/topic/artificial-intelligence2", category: "Artificial Intelligence" },
  { name: "arXiv", url: "https://export.arxiv.org/rss/cs.AI", category: "Science & Research" },
  { name: "ScienceDaily", url: "https://www.sciencedaily.com/rss/computers_math/artificial_intelligence.xml", category: "Artificial Intelligence" },
  { name: "Nature", url: "https://www.nature.com/subjects/artificial-intelligence.rss", category: "Science & Research" },
  { name: "TechCrunch", url: "https://techcrunch.com/feed/", category: "Technology" },
  { name: "The Verge", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", category: "Artificial Intelligence" },
  { name: "BleepingComputer", url: "https://www.bleepingcomputer.com/feed/", category: "Cybersecurity" },
];

type Story = { id: string; title: string; summary: string; url: string; imageUrl: string | null; source: string; category: string; publishedAt: string | null };

function decodeXml(value: string) {
  const decodeEntities = (input: string) => input
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)));
  const cdata = value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  const withoutChrome = decodeEntities(cdata)
    .replace(/<(script|style|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<[^>]+role=["']navigation["'][^>]*>[\s\S]*?<\/[^>]+>/gi, " ");
  let plain = decodeEntities(withoutChrome)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ").trim();
  const apodNavStart = plain.indexOf("Today’s APOD Archive");
  const apodIntroStart = apodNavStart >= 0 ? plain.indexOf("Discover the cosmos!", apodNavStart) : -1;
  if (apodNavStart >= 0 && apodIntroStart >= 0) {
    plain = plain.slice(0, apodNavStart) + plain.slice(apodIntroStart);
  }
  return plain.replace("APOD Science APOD", "").replace(/\s+/g, " ").trim();
}

function tagValue(block: string, tag: string) {
  const match = block.match(new RegExp("<(?:[\\w.-]+:)?" + tag + "\\b[^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?" + tag + "\\s*>", "i"));
  return match?.[1] ? decodeXml(match[1]) : "";
}

function safeImageUrl(value: string | undefined) {
  if (!value) return null;
  try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null; } catch { return null; }
}

function storyImage(block: string, rawSummary: string) {
  const candidates = [
    block.match(/<(?:media:)?(?:content|thumbnail)\b[^>]*url=["']([^"']+)["']/i)?.[1],
    block.match(/<enclosure\b[^>]*url=["']([^"']+)["'][^>]*type=["']image\//i)?.[1],
    rawSummary.match(/<img\b[^>]*src=["']([^"']+)["']/i)?.[1],
  ];
  for (const candidate of candidates) { const safe = safeImageUrl(candidate); if (safe) return safe; }
  return null;
}

function parseFeed(xml: string, feed: typeof FEEDS[number]): Story[] {
  const blocks = [...xml.matchAll(/<(item|entry)\b[^>]*>[\s\S]*?<\/\1>/gi)].map(match => match[0]);
  return blocks.map(block => {
    const title = tagValue(block, "title");
    const rawLink = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i)?.[1] || tagValue(block, "link") || tagValue(block, "guid");
    const rawSummary = tagValue(block, "description") || tagValue(block, "summary") || tagValue(block, "content");
    const imageUrl = storyImage(block, block);
    const rawDate = tagValue(block, "pubDate") || tagValue(block, "published") || tagValue(block, "updated") || tagValue(block, "date");
    let url = "";
    try { const parsed = new URL(rawLink); if (parsed.protocol === "https:" || parsed.protocol === "http:") url = parsed.toString(); } catch {}
    if (!title || !url) return null;
    const date = rawDate ? new Date(rawDate) : null;
    return { id: url, title: title.slice(0, 240), summary: rawSummary.slice(0, 360), url, imageUrl, source: feed.name, category: feed.category, publishedAt: date && !Number.isNaN(date.getTime()) ? date.toISOString() : null };
  }).filter((story): story is Story => story !== null);
}

export async function GET() {
  let communityGames: Array<{ slug: string; title: string; summary?: string; source_url?: string | null; published_at?: string | null }> = [];
  let announcements: Array<{ slug: string; title: string; summary?: string; source_url?: string | null; published_at?: string | null }> = [];
  const results = await Promise.allSettled(FEEDS.map(async feed => {
    const response = await fetch(feed.url, {
      headers: { "User-Agent": "R-Alpha-Pulse/1.0 (+https://r-alpha-global-website.vercel.app)" },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Feed unavailable");
    return parseFeed(await response.text(), feed);
  }));
  const stories = results.flatMap(result => result.status === "fulfilled"
    ? [...result.value].sort((a, b) => (b.publishedAt ? Date.parse(b.publishedAt) : 0) - (a.publishedAt ? Date.parse(a.publishedAt) : 0)).slice(0, 12)
    : []);

  const apiBase = getServerApiBaseUrl();
  if (apiBase) {
    try {
      const response = await fetch(`${apiBase}/api/content?content_type=pulse_story&limit=30`, { next: { revalidate: 900 }, signal: AbortSignal.timeout(5000) });
      if (response.ok) {
        const editorial = await response.json() as Array<{ slug: string; title: string; summary?: string; source_url?: string | null; published_at?: string | null }>;
        for (const entry of editorial) stories.push({ id: `editorial:${entry.slug}`, title: entry.title, summary: (entry.summary || "").slice(0, 360), url: entry.source_url || `/news/${encodeURIComponent(entry.slug)}`, imageUrl: null, source: "R-Alpha Editorial", category: "Technology", publishedAt: entry.published_at || null });
      }
    } catch { /* Publisher RSS remains available when the optional editorial API is offline. */ }
    try {
      const response = await fetch(`${apiBase}/api/content?content_type=announcement&limit=10`, { next: { revalidate: 900 }, signal: AbortSignal.timeout(5000) });
      if (response.ok) announcements = await response.json() as typeof announcements;
    } catch { /* Daily signal falls back to the public Pulse feed when no CMS announcement is available. */ }
    try {
      const response = await fetch(`${apiBase}/api/content?content_type=community_game&limit=40`, { next: { revalidate: 900 }, signal: AbortSignal.timeout(5000) });
      if (response.ok) {
        communityGames = await response.json() as typeof communityGames;
      }
    } catch { /* Game discovery is optional when the CMS API is offline. */ }
  }

  const unique = [...new Map(stories.map(story => [story.url, story])).values()]
    .sort((a, b) => (b.publishedAt ? Date.parse(b.publishedAt) : 0) - (a.publishedAt ? Date.parse(a.publishedAt) : 0)).slice(0, 80);
  return NextResponse.json({
    stories: unique,
    announcements,
    games: communityGames,
    updatedAt: new Date().toISOString(),
    sourcesAvailable: results.filter(result => result.status === "fulfilled").length,
    sourcesChecked: FEEDS.length,
  }, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
}
