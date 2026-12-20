import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bot, BriefcaseBusiness, Activity, Cpu, Globe2, Layers3, Network, Radar, Sparkles } from "lucide-react";

const experiences = [
  { n: "01", title: "R-Alpha Universe", detail: "Explore the ecosystem through the existing interactive universe and its connected destinations.", href: "/ecosystem", action: "Enter the ecosystem", icon: Globe2, state: "LIVE" },
  { n: "02", title: "Command Center", detail: "A central route into published projects, intelligence, newsroom updates and verified platform information.", href: "/intelligence", action: "Open intelligence", icon: ChartNoAxesCombined, state: "LIVE" },
  { n: "03", title: "Product Playground", detail: "Explore product pages, current demos and published capabilities. Only working demonstrations are presented as live.", href: "/software", action: "Explore software", icon: Layers3, state: "LIVE" },
  { n: "04", title: "Intelligence Radar", detail: "Follow technology domains, research signals and source-linked briefings.", href: "/technology-radar", action: "Open radar", icon: Radar, state: "LIVE" },
  { n: "05", title: "Living Project Showcase", detail: "Browse ventures, project descriptions and their published development stages.", href: "/projects", action: "Explore projects", icon: Network, state: "LIVE" },
  { n: "06", title: "Personal Experience", detail: "Choose a visual theme, typography, motion style and universe settings using the the global theme controls and Motion Lab.", href: "/motion-lab", action: "Open Motion Lab", icon: Sparkles, state: "LIVE" },
  { n: "07", title: "Project Consultant", detail: "Prepare a structured project brief and send it to R-Alpha for a human-reviewed response. No automated AI advice is implied.", href: "/contact", action: "Start a project brief", icon: Bot, state: "GUIDED" },
  { n: "08", title: "Client Collaboration", detail: "Client accounts, private project rooms, file exchange and milestone tracking require a secure authenticated service before launch.", href: "/contact", action: "Discuss collaboration", icon: BriefcaseBusiness, state: "IN DEVELOPMENT" },
];

export default function ExperiencePage() {
  return <main className="experience-page">
    <section className="experience-hero">
      <p className="experience-kicker"><span /> R-ALPHA / INTERACTIVE ECOSYSTEM</p>
      <h1>Technology you can <em>explore.</em></h1>
      <p className="experience-lead">A connected front door to R-Alpha's universe, intelligence, ventures and product experiences. Explore what is live today and see what is being built next.</p>
      <div className="experience-actions"><Link href="/ecosystem">Explore the universe <ArrowUpRight size={16}/></Link><Link href="/contact">Build with R-Alpha <ArrowRight size={16}/></Link></div>
      <div className="experience-orbit" aria-hidden="true"><span/><i/><b>∞</b></div>
    </section>
    <section className="experience-section">
      <div className="experience-section-head"><div><span>THE EXPERIENCE LAYER</span><h2>Eight ways to explore.</h2></div><p>Live destinations are linked directly. Planned services are labelled honestly, not presented as finished products.</p></div>
      <div className="experience-grid">{experiences.map(({n,title,detail,href,action,icon:Icon,state})=><article className="experience-card" key={n}>
        <div className="experience-card-top"><span>{n}</span><small data-state={state}>{state}</small></div><Icon size={25} strokeWidth={1.4}/><h3>{title}</h3><p>{detail}</p><Link href={href}>{action}<ArrowUpRight size={15}/></Link>
      </article>)}</div>
    </section>
    <section className="experience-bottom"><div><span>HAVE A SPECIFIC IDEA?</span><h2>Turn a possibility into a plan.</h2><p>Share the problem, audience and outcome you want to achieve. R-Alpha can review the brief and discuss a practical next step.</p></div><Link href="/contact">Start a conversation <ArrowUpRight size={16}/></Link></section>
  </main>;
}
