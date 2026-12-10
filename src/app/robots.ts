import type { MetadataRoute } from "next";

const DEFAULT_PUBLIC_SITE_URL = "https://r-alpha-global-website.vercel.app";

function getPublicSiteUrl(): string {
  const configuredSite = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_PUBLIC_SITE_URL;

  try {
    const siteUrl = new URL(configuredSite);
    if (siteUrl.protocol !== "https:" && siteUrl.protocol !== "http:") {
      return DEFAULT_PUBLIC_SITE_URL;
    }
    return siteUrl.origin;
  } catch {
    return DEFAULT_PUBLIC_SITE_URL;
  }
}

export default function robots(): MetadataRoute.Robots {
  const base = getPublicSiteUrl();
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    ],
    sitemap: base + "/sitemap.xml",
  };
}
