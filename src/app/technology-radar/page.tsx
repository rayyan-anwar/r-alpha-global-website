import Link from "next/link";
import { ArrowUpRight, BrainCircuit, Cpu, ShieldCheck, Satellite, Code2, Factory } from "lucide-react";

export const metadata = {
  title: "Technology Radar",
  description: "An editorial overview of technology domains R-Alpha follows and explores.",
};

const domains = [
  { name: "Artificial intelligence", stage: "Explore", note: "Model capabilities, applied AI, evaluation, safety and useful workflow automation.", focus: "Track model quality, practical use cases, inference cost and responsible deployment.", signal: "Worth watching when new capabilities can solve a real workflow problem.", icon: BrainCircuit },
  { name: "Computing & semiconductors", stage: "Evaluate", note: "CPU/GPU architecture, efficient inference, edge computing and hardware-aware software.", focus: "Compare performance per watt, memory limits, local inference and accelerator support.", signal: "Hardware changes can alter what is practical on everyday devices.", icon: Cpu },
  { name: "Cybersecurity & trust", stage: "Explore", note: "Application security, identity, privacy engineering and resilient infrastructure.", focus: "Follow secure authentication, dependency risk, data protection and incident readiness.", signal: "Trust and security are foundations for every product, not optional add-ons.", icon: ShieldCheck },
  { name: "Space & scientific systems", stage: "Explore", note: "Space science, observation, simulation and engineering developments.", focus: "Monitor scientific missions, sensing systems, launch infrastructure and open research.", signal: "New instruments and datasets can expand what researchers can observe.", icon: Satellite },
  { name: "Developer platforms", stage: "Build", note: "Programming languages, developer experience, software tooling and reliable platforms.", focus: "Assess developer productivity, maintainability, interoperability and platform reliability.", signal: "Better tools shorten the distance between an idea and a dependable product.", icon: Code2 },
  { name: "Robotics & automation", stage: "Explore", note: "Practical automation, sensing, robotics and human-centred systems.", focus: "Watch affordable sensors, control systems, safety and useful human-machine collaboration.", signal: "The strongest advances connect automation to a clear real-world need.", icon: Factory },
];

export default function TechnologyRadarPage() {
  return <main className="profile-shell radar-page">
    <Link href="/" className="profile-back">← Back to R-Alpha</Link>
    <div className="profile-kicker">R-ALPHA · TECHNOLOGY RADAR</div>
    <h1>Signals worth<br/>understanding.</h1>
    <p className="profile-intro">A maintained editorial watchlist of technology domains relevant to R-Alpha. It is a qualitative overview, not a live market feed, investment rating or claim that every area is an active project.</p>
    <div className="radar-legend"><span><i className="radar-dot explore"/> Explore · monitor and learn</span><span><i className="radar-dot evaluate"/> Evaluate · assess practical fit</span><span><i className="radar-dot build"/> Build · active venture focus</span></div>
    <section className="radar-grid" aria-label="Technology domains">
      {domains.map(({name,stage,note,focus,signal,icon:Icon},index)=><article key={name}><div className="radar-card-top"><span>DOMAIN 0{index+1}</span><b className={"radar-stage radar-"+stage.toLowerCase()}>{stage}</b></div><div className="radar-icon-mark" aria-hidden="true"><Icon size={25}/><span/></div><h2>{name}</h2><p className="radar-note">{note}</p><div className="radar-card-detail"><span>WHAT TO WATCH</span><p>{focus}</p></div><div className="radar-card-signal"><span>WHY IT MATTERS</span><p>{signal}</p></div></article>)}
    </section>
    <p className="radar-disclaimer">Stages describe R-Alpha&apos;s current editorial orientation and may change as feasibility, evidence and priorities evolve. They are not third-party ratings.</p>
    <Link className="profile-cta" href="/technology-news">Read source-linked technology briefings <ArrowUpRight size={15}/></Link>
  </main>;
}
