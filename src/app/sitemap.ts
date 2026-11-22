import type { MetadataRoute } from "next";

const routes = ["", "about", "ecosystem", "technology", "innovation-labs", "research", "solutions", "business", "partnerships", "investors", "careers", "news", "media", "contact", "support", "faq", "privacy", "terms", "cookies", "security", "accessibility", "sitemap", "ventures/aivora", "ventures/fortis", "ventures/botforge", "ventures/fortisni", "ventures/cooksy", "ventures/vayro", "ventures/r-trade", "ventures/r-alpha-ayurveda"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site) return [];
  const base = site.replace(/\/$/, "");
  const pages: MetadataRoute.Sitemap = routes.map(route => ({
    url: base + "/" + route,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.6,
  }));
  const api = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!api) return pages;
  try {
    const response = await fetch(api.replace(/\/$/, "") + "/api/content?limit=100", { cache: "no-store" });
    if (response.ok) {
      const entries = await response.json() as { slug: string; published_at: string | null }[];
      pages.push(...entries.map(entry => ({
        url: base + "/news/" + encodeURIComponent(entry.slug),
        lastModified: entry.published_at ? new Date(entry.published_at) : new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })));
    }
  } catch {
    // Keep the static sitemap available when the editorial API is offline.
  }
  return pages;
}
