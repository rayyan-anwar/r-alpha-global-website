import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ArrowRight } from "lucide-react";
import { ventureContent, ventureSections } from "@/lib/venture-content";
import { getServerApiBaseUrl } from "@/lib/server-api";
import { safeWebsiteUrl } from "@/lib/website-url";

type PublicVenture = { slug: string; name: string; summary: string; category: string; stage: string; website_url?: string | null };

async function getPublicVenture(slug: string): Promise<PublicVenture | null> {
  const api = getServerApiBaseUrl();
  if (!api) return null;
  try {
    const response = await fetch(api + "/api/ventures", { next: { revalidate: 300 }, signal: AbortSignal.timeout(4000) });
    if (!response.ok) return null;
    const records = await response.json() as PublicVenture[];
    return records.find(item => item.slug === slug) ?? null;
  } catch {
    return null;
  }
}

export default async function VentureProfile({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const venture = ventureContent[slug];
  const record = await getPublicVenture(slug);
  const officialWebsite = safeWebsiteUrl(record?.website_url);

  if (!venture) {
    if (!record) notFound();
    return <main className="profile-shell">
      <Link href="/ventures" className="profile-back"><ArrowLeft size={16}/> All ventures</Link>
      <div className="profile-kicker">R-ALPHA · ECOSYSTEM PROFILE</div>
      <span className="profile-status">{record.stage.replaceAll("_", " ")}</span>
      <h1>{record.name}</h1>
      <p className="profile-type">{record.category}</p>
      <p className="profile-intro">{record.summary || "An initiative in the R-Alpha ecosystem."}</p>
      <div className="profile-note">This venture record is managed through the R-Alpha admin workspace. Additional overview, capabilities and roadmap content will appear when published.</div>
      {officialWebsite && <a className="profile-cta" href={officialWebsite} target="_blank" rel="noopener noreferrer">Official website <ArrowUpRight size={16}/></a>}
    </main>;
  }

  return (
    <main className="profile-shell">
      <Link href="/ventures" className="profile-back"><ArrowLeft size={16} /> Back to ventures</Link>
      <div className="profile-kicker">R-ALPHA · ECOSYSTEM PROFILE</div>
      <span className="profile-status">{venture.status}</span>
      <h1>{venture.name}</h1>
      <p className="profile-type">{venture.type}</p>
      <p className="profile-intro">{venture.summary}</p>
      <section className="profile-focus">
        <h2>Explore this initiative</h2>
        <div className="profile-focus-grid venture-page-cards">
          {ventureSections.map((item, index) => (
            <article key={item.slug}>
              <span>0{index + 1} · {item.label.toUpperCase()}</span>
              <h3>{item.description}</h3>
              <Link href={`/ventures/${slug}/${item.slug}`}>Open page <ArrowUpRight size={15} /></Link>
            </article>
          ))}
        </div>
      </section>
      <div className="profile-note">This venture is part of the R-Alpha ecosystem. Its status reflects the current stage; planned capabilities may change as research and validation progress.</div>
      {officialWebsite && <a className="profile-cta" href={officialWebsite} target="_blank" rel="noopener noreferrer">Official website <ArrowUpRight size={16}/></a>}
      <Link href={`/ventures/${slug}/overview`} className="profile-cta">Read the full profile <ArrowRight size={16} /></Link>
    </main>
  );
}
