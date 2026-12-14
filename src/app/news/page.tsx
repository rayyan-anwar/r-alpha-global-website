import type { Metadata } from "next";
import Link from "next/link";
import { getServerApiBaseUrl } from "@/lib/server-api";

export const metadata: Metadata = { title: "News & Updates", description: "Official announcements, research notes and published project updates from R-Alpha." };

type NewsItem = { slug: string; title: string; summary: string; content_type: string; published_at: string | null };

async function getNews(): Promise<NewsItem[]> {
  const base = getServerApiBaseUrl();
  if (!base) return [];
  try {
    const response = await fetch(base + "/api/content?limit=50", { cache: "no-store" });
    if (!response.ok) return [];
    return await response.json() as NewsItem[];
  } catch {
    return [];
  }
}

export default async function NewsPage() {
  const items = await getNews();
  return <main className="profile-shell">
    <Link href="/" className="profile-back">← Back to R-Alpha</Link>
    <div className="profile-kicker">R-ALPHA · GLOBAL ECOSYSTEM</div>
    <h1>News &amp; updates.</h1>
    <p className="profile-intro">Official announcements, research notes and project updates published by the R-Alpha editorial team.</p>
    {items.length ? <section className="admin-list">{items.map(item => <article className="admin-user-row" key={item.slug}>
      <span>{item.content_type.replaceAll("_", " ").toUpperCase()} · {item.published_at ? new Date(item.published_at).toLocaleDateString() : ""}</span>
      <h2>{item.title}</h2><p>{item.summary}</p><Link href={"/news/" + item.slug}>Read update →</Link>
    </article>)}</section> : <div className="profile-note">No news items have been published yet. Updates will appear here when approved and published.</div>}
    <Link href="/#ecosystem" className="profile-cta">Explore the ecosystem</Link>
  </main>;
}
