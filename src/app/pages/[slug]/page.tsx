import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type PublishedPage = {
  slug: string;
  title: string;
  description: string;
  sections: { type: string; heading: string; body: string; position: number }[];
  updated_at: string;
};

async function getPublishedPage(slug: string): Promise<PublishedPage | null> {
  const target = process.env.API_PROXY_TARGET?.replace(/\/+$/, "");
  if (!target) return null;
  try {
    const response = await fetch(`${target}/api/pages/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    return await response.json() as PublishedPage;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPage(slug);
  return page
    ? { title: page.title, description: page.description }
    : { title: "Page not found" };
}

export default async function PublishedCmsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPublishedPage(slug);
  if (!page) notFound();

  return (
    <main className="profile-shell">
      <Link href="/search" className="profile-back">← Back to search</Link>
      <div className="profile-kicker">R-ALPHA · PUBLISHED PAGE</div>
      <h1>{page.title}</h1>
      {page.description && <p className="profile-intro">{page.description}</p>}
      <div className="profile-focus">
        {page.sections.map((section, index) => (
          <section className="cms-public-section" key={`${section.position}-${index}`}>
            {section.heading && <h2>{section.heading}</h2>}
            {section.body && <p>{section.body}</p>}
          </section>
        ))}
      </div>
      <p className="profile-note">Published content · Last updated {new Date(page.updated_at).toLocaleDateString("en-IN")}</p>
    </main>
  );
}
