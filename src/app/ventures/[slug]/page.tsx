import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ArrowRight } from "lucide-react";
import { ventureContent, ventureSections } from "@/lib/venture-content";

export default async function VentureProfile({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const venture = ventureContent[slug];
  if (!venture) return <main className="profile-shell"><p>Profile not found.</p><Link href="/">Return to R-Alpha</Link></main>;

  return (
    <main className="profile-shell">
      <Link href="/ecosystem" className="profile-back"><ArrowLeft size={16} /> Back to ecosystem</Link>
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
      <Link href={`/ventures/${slug}/overview`} className="profile-cta">Read the full profile <ArrowRight size={16} /></Link>
    </main>
  );
}
