import type { MetadataRoute } from "next";

function getPublicSiteUrl(): string | undefined {
  const configuredSite = process.env.NEXT_PUBLIC_SITE_URL;
  if (!configuredSite) return undefined;

  try {
    const siteUrl = new URL(configuredSite);
    if (siteUrl.protocol !== "https:" && siteUrl.protocol !== "http:") return undefined;
    return siteUrl.origin;
  } catch {
    return undefined;
  }
}

export default function robots(): MetadataRoute.Robots {
  const base = getPublicSiteUrl();
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    ],
    ...(base ? { sitemap: base + "/sitemap.xml" } : {}),
  };
}
