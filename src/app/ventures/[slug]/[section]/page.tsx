import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { ventureContent, ventureSections, ventureSlugs } from "@/lib/venture-content";

export function generateStaticParams() {
  return ventureSlugs.flatMap((slug) => ventureSections.map((section) => ({ slug, section: section.slug })));
}

export default async function VentureDetailPage({ params }: { params: Promise<{ slug: string; section: string }> }) {
  const { slug, section } = await params;
  const venture = ventureContent[slug];
  const selected = ventureSections.find((item) => item.slug === section);
  if (!venture || !selected || !(section in venture.pages)) notFound();
  const page = venture.pages[section as keyof typeof venture.pages];
  const currentIndex = ventureSections.findIndex((item) => item.slug === section);
  const previous = ventureSections[currentIndex - 1];
  const next = ventureSections[currentIndex + 1];

  return (
    <main className="profile-shell venture-detail-page">
      <Link href={`/ventures/${slug}`} className="profile-back"><ArrowLeft size={16} /> {venture.name} overview</Link>
      <div className="profile-kicker">R-ALPHA · {venture.name.toUpperCase()} · {page.eyebrow}</div>
      <span className="profile-status">{venture.status}</span>
      <h1>{page.title}</h1>
      <p className="profile-type">{venture.type}</p>
      <p className="profile-intro">{page.intro}</p>
      <nav className="venture-section-nav" aria-label={`${venture.name} pages`}>
        {ventureSections.map((item, index) => (
          <Link key={item.slug} href={`/ventures/${slug}/${item.slug}`} aria-current={item.slug === section ? "page" : undefined} className={item.slug === section ? "active" : ""}>
            <span>0{index + 1}</span><strong>{item.label}</strong><small>{item.description}</small>
          </Link>
        ))}
      </nav>
      <div className="venture-article-content">
        {page.sections.map((item, index) => (
          <section className="profile-focus venture-content-section" key={item.heading}>
            <span className="venture-content-index">0{index + 1} / {venture.name.toUpperCase()}</span>
            <h2>{item.heading}</h2>
            <p className="profile-intro">{item.body}</p>
            {item.points && <ul className="venture-points">{item.points.map((point) => <li key={point}>{point}</li>)}</ul>}
          </section>
        ))}
      </div>
      <div className="venture-page-pagination">
        {previous ? <Link href={`/ventures/${slug}/${previous.slug}`}><ArrowLeft size={16} /><span><small>PREVIOUS</small>{previous.label}</span></Link> : <span />}
        {next ? <Link href={`/ventures/${slug}/${next.slug}`}><span><small>NEXT</small>{next.label}</span><ArrowRight size={16} /></Link> : <Link href="/ecosystem"><span><small>EXPLORE</small>All ventures</span><ArrowUpRight size={16} /></Link>}
      </div>
      <p className="profile-note">This page describes the initiative&apos;s current direction. Planned capabilities are not represented as released features, verified partnerships or completed work.</p>
    </main>
  );
}
