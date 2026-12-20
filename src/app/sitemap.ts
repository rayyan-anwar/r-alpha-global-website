import type { MetadataRoute } from "next";
import { ventureSlugs, ventureSections } from "@/lib/venture-content";
import { getServerApiBaseUrl } from "@/lib/server-api";

const routes = ["", "updates", "about", "ecosystem", "technology", "innovation-labs", "research", "solutions", "business", "partnerships", "investors", "careers", "news", "pulse", "media", "contact", "support", "faq", "privacy", "terms", "cookies", "security", "accessibility", "sitemap", "device-health", "intelligence", "technology-news", "technology-radar", "experience", "search", "projects", "opportunities", "software", "ventures", "ventures/aivora", "ventures/fortis", "ventures/botforge", "ventures/fortisni", "ventures/cooksy", "ventures/vayro", "ventures/r-trade", "ventures/r-alpha-ayurveda"];

const ventureRoutes = ventureSlugs.flatMap(slug => [
  "ventures/" + slug,
  ...ventureSections.map(section => "ventures/" + slug + "/" + section.slug),
]);

const allRoutes = [...new Set([...routes, ...ventureRoutes])];

type PublishedEntry = {
  slug: string;
  published_at?: string | null;
};

function isPublishedEntry(value: unknown): value is PublishedEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return typeof entry.slug === "string" && entry.slug.trim().length > 0;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const configuredSite = process.env.NEXT_PUBLIC_SITE_URL || "https://r-alpha-global-website.vercel.app";

  let base: string;
  try {
    const siteUrl = new URL(configuredSite);
    if (siteUrl.protocol !== "https:" && siteUrl.protocol !== "http:") {
      base = "https://r-alpha-global-website.vercel.app";
    } else {
      base = siteUrl.origin;
    }
  } catch {
    base = "https://r-alpha-global-website.vercel.app";
  }

  // Static pages intentionally omit lastModified: generating the sitemap is
  // not evidence that the page content itself changed.
  const pages: MetadataRoute.Sitemap = allRoutes.map(route => ({
    url: route ? base + "/" + route : base + "/",
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.6,
  }));

  const api = getServerApiBaseUrl();
  if (!api) return pages;

  try {
    const response = await fetch(api + "/api/content?limit=100", {
      next: { revalidate: 300 },
    });
    if (!response.ok) return pages;

    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) return pages;

    const staticUrls = new Set(pages.map(page => page.url));
    const seenSlugs = new Set<string>();

    for (const item of payload) {
      if (!isPublishedEntry(item)) continue;
      const slug = item.slug.trim();
      if (seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);

      const url = base + "/news/" + encodeURIComponent(slug);
      if (staticUrls.has(url)) continue;

      const publishedAt = typeof item.published_at === "string"
        ? new Date(item.published_at)
        : null;
      const lastModified = publishedAt && !Number.isNaN(publishedAt.getTime())
        ? publishedAt
        : undefined;

      pages.push({
        url,
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  } catch {
    // Keep the static sitemap available when the editorial API is offline.
  }

  return pages;
}
