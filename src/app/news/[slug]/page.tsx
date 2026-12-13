import Link from "next/link";
import { getServerApiBaseUrl } from "@/lib/server-api";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Article = { slug: string; title: string; summary: string; body: string; content_type: string; source_url: string | null; published_at: string | null };

async function getArticle(slug: string): Promise<Article | null> {
  const base = getServerApiBaseUrl();
  if (!base) return null;
  try {
    const response = await fetch(base + "/api/content/" + encodeURIComponent(slug), { cache: "no-store" });
    if (!response.ok) return null;
    return await response.json() as Article;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.title,
    description: article.summary,
    openGraph: { type: "article", title: article.title, description: article.summary },
  };
}

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  return <main className="profile-shell">
    <Link href="/news" className="profile-back">← All news</Link>
    <div className="profile-kicker">R-ALPHA · {article.content_type.replaceAll("_", " ").toUpperCase()}</div>
    <h1>{article.title}</h1>
    <p className="profile-intro">{article.summary}</p>
    {article.published_at && <p className="profile-note">Published {new Date(article.published_at).toLocaleDateString()}</p>}
    <article className="public-article-body">{article.body}</article>
    {article.source_url && <p className="profile-note">Original source: <a href={article.source_url} target="_blank" rel="noopener noreferrer">Read the source publication ↗</a></p>}
  </main>;
}
