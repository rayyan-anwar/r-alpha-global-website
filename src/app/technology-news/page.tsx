import Link from "next/link";
import { getServerApiBaseUrl } from "@/lib/server-api";
import { ArrowUpRight, Cpu, FlaskConical, ShieldCheck, Sparkles } from "lucide-react";

type Brief = { slug: string; title: string; summary: string; content_type: string; source_url: string | null; published_at: string | null };

async function getBriefs(): Promise<Brief[]> {
  const base = getServerApiBaseUrl();
  if (!base) return [];
  try {
    const response = await fetch(base + "/api/content?content_type=technology_news&limit=50", { cache: "no-store" });
    if (!response.ok) return [];
    return await response.json() as Brief[];
  } catch { return []; }
}

export const metadata = {
  title: "Tech Briefing | R-Alpha",
  description: "Carefully edited technology, science, AI, cybersecurity and innovation news, with links to original reporting.",
};

const topics = [
  { icon: Cpu, title: "Technology", detail: "Computing, chips, software and the infrastructure shaping what comes next." },
  { icon: Sparkles, title: "Artificial intelligence", detail: "AI research, model releases, robotics and practical breakthroughs." },
  { icon: ShieldCheck, title: "Cybersecurity", detail: "Security research, vulnerabilities and digital trust." },
  { icon: FlaskConical, title: "Science & research", detail: "Peer-reviewed findings and meaningful scientific developments." },
];

export default async function TechnologyNewsPage() {
  const briefs = await getBriefs();
  return <main className="profile-shell tech-briefing">
    <Link href="/" className="profile-back">← Back to R-Alpha</Link>
    <div className="profile-kicker">R-ALPHA · EDITORIAL DESK</div>
    <h1>Tech, clearly<br/>explained.</h1>
    <p className="profile-intro">A focused briefing on technology, artificial intelligence, cybersecurity, science and engineering. Important developments, carefully checked and explained without the noise.</p>
    <div className="tech-briefing-note"><ShieldCheck size={18}/><p><strong>Editorial standard</strong><br/>Every article is reviewed before publication, dated and linked to its original source. We distinguish confirmed facts from analysis and do not publish unverified rumours.</p></div>
    <section className="tech-topic-grid" aria-label="Coverage areas">{topics.map(({icon: Icon,title,detail})=><article key={title}><Icon size={20}/><h2>{title}</h2><p>{detail}</p></article>)}</section>
    <section className="tech-feed" aria-labelledby="tech-feed-heading">
      <div className="section-tag">THE LATEST BRIEFING</div><h2 id="tech-feed-heading">Technology, without the noise.</h2>
      {briefs.length ? <div className="tech-feed-list">{briefs.map(item=><article className="tech-brief-card" key={item.slug}>
        <div className="tech-brief-meta"><span>TECHNICAL NEWS</span><time dateTime={item.published_at ?? undefined}>{item.published_at ? new Date(item.published_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "Published"}</time></div>
        <h3>{item.title}</h3><p>{item.summary}</p><div className="tech-brief-links"><Link href={"/news/"+item.slug}>Read editorial brief <ArrowUpRight size={14}/></Link>{item.source_url && <a href={item.source_url} target="_blank" rel="noopener noreferrer">Original source <ArrowUpRight size={14}/></a>}</div>
      </article>)}</div> : <div className="profile-note">The editorial desk has not published a technical briefing yet. New articles will appear here after source verification and editorial review.</div>}
    </section>
    <Link href="/news" className="profile-cta">Browse company news and announcements</Link>
  </main>;
}
