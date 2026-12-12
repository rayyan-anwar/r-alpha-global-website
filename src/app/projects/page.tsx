import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata = {
  title: "Project Explorer | R-Alpha",
  description: "Explore R-Alpha ventures, their focus and their published development stages.",
};

const projects = [
  ["AIVora","Universal AI workspace and multi-model ecosystem","In Development","aivora"],
  ["FORTIS","Programming language and developer ecosystem","In Development","fortis"],
  ["CACE","Local-first compute analysis and workload readiness","In Development","cace"],
  ["BotForge","AI bot development platform","Planning","botforge"],
  ["Fortisni","AI companion and interactive character","Concept","fortisni"],
  ["COOKSY","Food, cooking, planning and discovery ecosystem","In Development","cooksy"],
  ["VAYRO","Footwear and commerce marketplace","In Development","vayro"],
  ["R-Trade","Business-to-business marketplace","Planning","r-trade"],
  ["R-Alpha Ayurveda","Consumer wellness products","Planning","r-alpha-ayurveda"],
] as const;

export default function ProjectsPage() {
  return <main className="profile-shell projects-page">
    <Link href="/" className="profile-back">← Back to R-Alpha</Link>
    <div className="profile-kicker">R-ALPHA · PROJECT EXPLORER</div>
    <h1>Ideas in motion.</h1>
    <p className="profile-intro">Explore the independent ventures in the R-Alpha ecosystem. Each initiative has a separate focus and development path. Status labels describe the current published stage, not a delivery promise.</p>
    <div className="projects-grid">{projects.map(([name,description,status,slug],index)=><article key={slug}><div className="project-meta"><span>PROJECT 0{index+1}</span><b>{status}</b></div><h2>{name}</h2><p>{description}</p><Link href={"/ventures/"+slug}>View project profile <ArrowUpRight size={15}/></Link></article>)}</div>
    <p className="radar-disclaimer">Project details and availability can change. Only information published on each venture profile should be treated as the current public record.</p>
  </main>;
}
