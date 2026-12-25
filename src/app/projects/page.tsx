import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getDirectoryVentures } from "@/lib/public-ventures";

export const metadata = {
  title: "Project Explorer",
  description: "Explore R-Alpha ventures, their focus and their published development stages.",
};

export default async function ProjectsPage() {
  const ventures = await getDirectoryVentures();
  return <main className="profile-shell projects-page">
    <Link href="/ventures" className="profile-back">← All ventures</Link>
    <div className="profile-kicker">R-ALPHA · PROJECT EXPLORER</div>
    <h1>Ideas in motion.</h1>
    <p className="profile-intro">Explore the independent ventures in the R-Alpha ecosystem. Each initiative has a separate focus and development path. Status labels describe the current published stage, not a delivery promise.</p>
    <div className="projects-grid">{ventures.map((venture,index)=><article key={venture.slug}><div className="project-meta"><span>PROJECT {String(index+1).padStart(2,"0")}</span><b>{venture.status}</b></div><span className="project-category">{venture.category}</span><h2>{venture.name}</h2><p className="project-summary">{venture.description}</p><p className="project-detail">{venture.detail}</p><div className="project-card-footer"><span>PUBLIC DEVELOPMENT STAGE</span><Link href={"/ventures/"+venture.slug}>View project profile <ArrowUpRight size={15}/></Link></div></article>)}</div>
    <p className="radar-disclaimer">Project details and availability can change. Only information published on each venture profile should be treated as the current public record.</p>
  </main>;
}
