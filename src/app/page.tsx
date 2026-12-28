"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import ThreeDExperience from "@/components/three-d-experience";
import InfinityMark from "@/components/infinity-mark";
import DailyNotification from "@/components/daily-notification";
import { ArrowUpRight, Cpu, Lightbulb, FlaskConical, BriefcaseBusiness, Layers3, Code2, Users, Menu, X, Newspaper, Sparkles } from "lucide-react";

const heroMessages = [
  { first: "Engineering", second: "Tomorrow." },
  { first: "Building", second: "What’s Next." },
  { first: "Turning Ideas", second: "Into Impact." },
  { first: "Creating", second: "Possibilities." },
  { first: "Designing", second: "A Smarter Future." },
];

const styleSections = [["themes", "01 · Themes"], ["effects", "02 · Effects"], ["motion", "03 · Motion"], ["elements", "04 · Elements"], ["cursor", "05 · Cursor"], ["accessibility", "06 · Accessibility"], ["globe", "07 · 3D Globe"], ["glass", "08 · Glass"], ["typography", "09 · Typography"]];

const destinations = [
  { title: "Technology", description: "Software, artificial intelligence, developer platforms and product engineering.", href: "/technology", icon: Cpu, index: "01" },
  { title: "Innovation Labs", description: "Experiments, emerging concepts and new product experiences.", href: "/innovation-labs", icon: Lightbulb, index: "02" },
  { title: "Research", description: "Research interests and exploration across emerging technologies.", href: "/research", icon: FlaskConical, index: "03" },
  { title: "Business", description: "Venture building, partnerships and business opportunities.", href: "/business", icon: BriefcaseBusiness, index: "04" },
  { title: "Explore Ventures", description: "Discover each R-Alpha venture, its purpose and current development stage.", href: "/ventures", icon: Layers3, index: "05" },
  { title: "Intelligence Hub", description: "A curated entry point for technology briefings, research and innovation.", href: "/intelligence", icon: Cpu, index: "06" },
  { title: "Technology Radar", description: "Explore the technology domains R-Alpha follows and evaluates.", href: "/technology-radar", icon: Layers3, index: "07" },
  { title: "Project Explorer", description: "Browse ventures, their focus and published development stages.", href: "/projects", icon: Code2, index: "08" },
  { title: "Software Hub", description: "Discover software products and their current availability.", href: "/software", icon: Code2, index: "09" },
  { title: "Opportunities", description: "Explore careers, partnerships and collaboration pathways.", href: "/opportunities", icon: Users, index: "10" },
  { title: "Experience Studio", description: "Explore the interactive R-Alpha ecosystem, live destinations and planned premium experiences.", href: "/experience", icon: Sparkles, index: "11" },
  { title: "R-Alpha Pulse", description: "A continuously refreshed newsroom for technology, AI, science and space.", href: "/pulse", icon: Newspaper, index: "12" },
  { title: "CACE · Compute Analysis", description: "Analyze device capabilities, benchmark CPU performance and explore local computing readiness.", href: "/ventures/cace", icon: Cpu, index: "13" },
];

export default function Home() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [heroMessageIndex, setHeroMessageIndex] = useState(0);

  useEffect(() => setHydrated(true), []);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = window.setInterval(() => {
      setHeroMessageIndex((current) => (current + 1) % heroMessages.length);
    }, 6000);
    return () => window.clearInterval(interval);
  }, []);
  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);
  return (
    <main className="site home-page">
      <header className="nav">
        <Link className="brand" href="/"><InfinityMark /><span>R-ALPHA<small>INNOVATE · BUILD · GROW</small></span></Link>
        <div className="home-nav-context" aria-label="R-Alpha focus areas"><span className="home-nav-context-label">INDEPENDENT ECOSYSTEM</span><span className="home-nav-context-separator" /><span>TECHNOLOGY</span><span>RESEARCH</span><span>VENTURES</span><span className="home-nav-context-origin">INDIA · GLOBAL</span></div>
        {menuOpen && <button className="home-menu-backdrop" type="button" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} />}
        <div className="nav-actions">
          <button className="menubtn home-menu-button" type="button" aria-label="Site menu" aria-expanded={menuOpen} aria-controls="home-site-menu" data-hydrated={hydrated ? "true" : "false"} onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
        <nav id="home-site-menu" className={menuOpen ? "home-site-menu expanded" : "home-site-menu"} aria-label="All R-Alpha pages">
          {destinations.map((item) => <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.title}</Link>)}
          <Link href="/careers" onClick={() => setMenuOpen(false)}>Careers</Link>
          <Link href="/search" onClick={() => setMenuOpen(false)}>Search</Link>
          <Link href="/about" onClick={() => setMenuOpen(false)}>About R-Alpha</Link>
          <Link href="/device-health" onClick={() => setMenuOpen(false)}>Device Health</Link>
          <Link href="/motion-lab" onClick={() => setMenuOpen(false)}>Motion Lab</Link>
          <Link href="/technology-news" onClick={() => setMenuOpen(false)}>Technical Newsroom</Link>
          <Link href="/news" onClick={() => setMenuOpen(false)}>News &amp; Media</Link>
          <Link href="/partnerships" onClick={() => setMenuOpen(false)}>Partnerships</Link>
          <Link href="/investors" onClick={() => setMenuOpen(false)}>Investors</Link>
          <Link href="/support" onClick={() => setMenuOpen(false)}>Help &amp; Support</Link>
          <Link href="/privacy" onClick={() => setMenuOpen(false)}>Privacy</Link>
          <Link href="/terms" onClick={() => setMenuOpen(false)}>Terms</Link>
          <Link href="/accessibility" onClick={() => setMenuOpen(false)}>Accessibility</Link>
          <Link href="/security" onClick={() => setMenuOpen(false)}>Security</Link>
          <Link href="/contact" onClick={() => setMenuOpen(false)}>Contact</Link>
          <div className="home-style-shortcuts" aria-label="Style Studio sections"><span>STYLE STUDIO · QUICK ACCESS</span>{styleSections.map(([section, label]) => <button key={section} type="button" onClick={() => { window.dispatchEvent(new CustomEvent("ralpha-open-style-section", { detail: section })); setMenuOpen(false); }}>{label}</button>)}</div>
        </nav>
      </header>

      <DailyNotification />

      <section className="hero home-hero" id="top">
        <div className="hero-grid" aria-hidden="true" />
        <ThreeDExperience />
        <div className="hero-copy">
          <p className="eyebrow"><span className="pulse" /> INDEPENDENT VENTURE ECOSYSTEM</p>
          <h1 className="hero-rotating-headline" aria-live="off" aria-label={`${heroMessages[heroMessageIndex].first} ${heroMessages[heroMessageIndex].second}`}><span key={heroMessageIndex} className="hero-rotating-copy">{heroMessages[heroMessageIndex].first}<br /><em>{heroMessages[heroMessageIndex].second}</em></span></h1>
          <p className="subhead">Creating possibilities through technology, research and ventures that move the world forward.</p>
          <div className="hero-links">
            <Link className="primary" href="/ventures">Explore ventures <ArrowUpRight size={17} /></Link>
            <Link className="secondary" href="/about">Discover R-Alpha</Link>
          </div>
          <div className="hero-meta"><span>INDIA · BUILDING FOR THE WORLD</span><span>INNOVATE · BUILD · GROW</span></div>
        </div>
      </section>

      <section className="intro section home-intro">
        <div className="section-tag">01 — WHO WE ARE</div>
        <div className="intro-content">
          <h2>Ideas are only<br />the <em>beginning.</em></h2>
          <div><p>R-Alpha is an independent initiative building a portfolio of technology-led ideas and ventures. We explore what is possible, turn concepts into products, and create foundations for the next generation of digital experiences.</p><Link className="textlink" href="/about">More about R-Alpha <ArrowUpRight size={16} /></Link></div>
        </div>
      </section>

      <section className="section home-directory" aria-labelledby="explore-heading">
        <div className="section-tag">02 — EXPLORE R-ALPHA</div>
        <div className="section-head"><h2 id="explore-heading">One ecosystem.<br /><em>Distinct destinations.</em></h2><p>Each area has its own page, content and address. Choose where you want to go.</p></div>
        <div className="home-destination-grid">
          {destinations.map(({ title, description, href, icon: Icon, index }) => (
            <Link className="home-destination" href={href} key={href}>
              <span className="home-destination-index">{index}</span><span className="home-destination-mark" aria-hidden="true" data-mark-index={index} style={{ animationDelay: `${Number(index) * 75}ms` }}><Icon size={22} strokeWidth={1.5} /></span>
              <h3>{title}</h3><p>{description}</p><span className="home-destination-link">Explore <ArrowUpRight size={15} /></span>
            </Link>
          ))}
          <Link className="home-destination home-contact-card" href="/contact"><span className="home-destination-index">14</span><span className="home-destination-mark" aria-hidden="true" data-mark-index="14" style={{ animationDelay: "1050ms" }}><ArrowUpRight size={22} /></span><h3>Contact</h3><p>Questions, feedback, collaboration and enquiries.</p><span className="home-destination-link">Get in touch <ArrowUpRight size={15} /></span></Link>
        </div>
      </section>
    </main>
  );
}
