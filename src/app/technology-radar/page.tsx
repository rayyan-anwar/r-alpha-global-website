import Link from "next/link";
import { ArrowUpRight, BrainCircuit, Cpu, ShieldCheck, Satellite, Code2, Factory } from "lucide-react";

export const metadata = {
  title: "Technology Radar | R-Alpha",
  description: "An editorial overview of technology domains R-Alpha follows and explores.",
};

const domains = [
  { name: "Artificial intelligence", stage: "Explore", note: "Model capabilities, applied AI, evaluation, safety and useful workflow automation.", icon: BrainCircuit },
  { name: "Computing & semiconductors", stage: "Evaluate", note: "CPU/GPU architecture, efficient inference, edge computing and hardware-aware software.", icon: Cpu },
  { name: "Cybersecurity & trust", stage: "Explore", note: "Application security, identity, privacy engineering and resilient infrastructure.", icon: ShieldCheck },
  { name: "Space & scientific systems", stage: "Explore", note: "Space science, observation, simulation and engineering developments.", icon: Satellite },
  { name: "Developer platforms", stage: "Build", note: "Programming languages, developer experience, software tooling and reliable platforms.", icon: Code2 },
  { name: "Robotics & automation", stage: "Explore", note: "Practical automation, sensing, robotics and human-centred systems.", icon: Factory },
];

export default function TechnologyRadarPage() {
  return <main className="profile-shell radar-page">
    <Link href="/" className="profile-back">← Back to R-Alpha</Link>
    <div className="profile-kicker">R-ALPHA · TECHNOLOGY RADAR</div>
    <h1>Signals worth<br/>understanding.</h1>
    <p className="profile-intro">A maintained editorial watchlist of technology domains relevant to R-Alpha. It is a qualitative overview, not a live market feed, investment rating or claim that every area is an active project.</p>
    <div className="radar-legend"><span><i className="radar-dot explore"/> Explore · monitor and learn</span><span><i className="radar-dot evaluate"/> Evaluate · assess practical fit</span><span><i className="radar-dot build"/> Build · active venture focus</span></div>
    <section className="radar-grid" aria-label="Technology domains">
      {domains.map(({name,stage,note,icon:Icon},index)=><article key={name}><div className="radar-card-top"><span>DOMAIN 0{index+1}</span><b className={"radar-stage radar-"+stage.toLowerCase()}>{stage}</b></div><Icon size={25}/><h2>{name}</h2><p>{note}</p></article>)}
    </section>
    <p className="radar-disclaimer">Stages describe R-Alpha&apos;s current editorial orientation and may change as feasibility, evidence and priorities evolve. They are not third-party ratings.</p>
    <Link className="profile-cta" href="/technology-news">Read source-linked technology briefings <ArrowUpRight size={15}/></Link>
  </main>;
}
