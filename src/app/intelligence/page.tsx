import Link from "next/link";
import { getServerApiBaseUrl } from "@/lib/server-api";
import { ArrowUpRight, Cpu, FlaskConical, ShieldCheck, Orbit, Layers3 } from "lucide-react";

type Brief = { slug: string; title: string; summary: string; published_at: string | null; source_url: string | null };

async function getBriefs(): Promise<Brief[]> {
  const base = getServerApiBaseUrl();
  if (!base) return [];
  try {
    const response = await fetch(base + "/api/content?content_type=technology_news&limit=4", { next: { revalidate: 300 } });
    return response.ok ? await response.json() as Brief[] : [];
  } catch { return []; }
}

export const metadata = {
  title: "Intelligence Hub | R-Alpha",
  description: "A curated entry point for technology briefings, research themes, innovation and R-Alpha projects.",
};

const destinations = [
  { title: "Technology Radar", description: "Explore the technology areas R-Alpha follows, evaluates and builds around.", href: "/technology-radar", icon: Orbit },
  { title: "Research & Innovation", description: "Research interests, experiments and clearly labelled development stages.", href: "/research", icon: FlaskConical },
  { title: "Project Explorer", description: "Browse R-Alpha ventures and their published development status.", href: "/projects", icon: Layers3 },
  { title: "Technology Briefing", description: "Human-reviewed technical news with links to original reporting.", href: "/technology-news", icon: ShieldCheck },
];

export default async function IntelligencePage() {
  const briefs = await getBriefs();
  return <main className="profile-shell intelligence-page">
    <Link href="/" className="profile-back">← Back to R-Alpha</Link>
    <div className="profile-kicker">R-ALPHA · KNOWLEDGE & INTELLIGENCE</div>
    <h1>Understand<br/>what comes next.</h1>
    <p className="profile-intro">A single starting point for technology developments, research interests, innovation work and the ventures being built across the R-Alpha ecosystem.</p>
    <div className="intelligence-principle"><ShieldCheck size={19}/><p><strong>Evidence before excitement.</strong><br/>Published briefings link to their original sources. Project stages are labelled honestly. This hub does not present estimates or editorial watchlists as live telemetry.</p></div>
    <section className="intelligence-destinations" aria-label="Explore intelligence areas">
      {destinations.map(({title,description,href,icon:Icon},index)=><Link href={href} key={href} className="intelligence-destination"><span>0{index+1}</span><Icon size={22}/><h2>{title}</h2><p>{description}</p><b>Explore <ArrowUpRight size={15}/></b></Link>)}
    </section>
    <section className="intelligence-latest">
      <div className="section-tag">EDITORIAL DESK</div><h2>Latest technical briefings</h2>
      {briefs.length ? <div className="intelligence-briefs">{briefs.map(item=><article key={item.slug}><span>{item.published_at ? new Date(item.published_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "Published"}</span><h3>{item.title}</h3><p>{item.summary}</p><Link href={"/news/"+item.slug}>Read briefing <ArrowUpRight size={14}/></Link></article>)}</div> : <p className="profile-note">No technical briefings have been published yet. The feed will populate after an editor verifies and publishes a source-backed article.</p>}
      <Link className="profile-cta" href="/technology-news">Open Technology Newsroom <ArrowUpRight size={15}/></Link>
    </section>
  </main>;
}
