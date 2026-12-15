import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
export const metadata: Metadata = { title: "About", description: "Learn about R-Alpha, its founder, principles and independent technology venture ecosystem." };

const profiles = [
  { label: "GitHub", href: "https://github.com/rayyan-anwar", detail: "Projects and open-source work" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/rayyananwar21/", detail: "Professional profile" },
  { label: "Instagram", href: "https://www.instagram.com/rayyananwar03/", detail: "Updates and posts" },
  { label: "X", href: "https://x.com/rayyananwar03", detail: "Public updates" },
  { label: "YouTube", href: "https://www.youtube.com/@rayyananwar03", detail: "Videos and demonstrations" },
  { label: "Portfolio", href: "https://rayyan-anwar.github.io/Portfolio/", detail: "Selected work and experience" },
];
export default function Page(){return <main className="profile-shell"><Link href="/" className="profile-back">← Back to R-Alpha</Link><div className="profile-kicker">R-ALPHA · GLOBAL ECOSYSTEM</div><h1>About R-Alpha</h1><p className="profile-intro">A small, independent initiative exploring technology-led ideas and building digital ventures with long-term intent. R-Alpha is at an early stage, and its ecosystem includes projects at different levels of exploration and development.</p><section className="profile-focus"><h2>What we believe</h2><div className="profile-focus-grid"><article key={0}><span>01</span><h3>Build useful technology</h3></article><article key={1}><span>02</span><h3>Explore ambitious ideas responsibly</h3></article><article key={2}><span>03</span><h3>Keep products distinct and focused</h3></article><article key={3}><span>04</span><h3>Learn through thoughtful iteration</h3></article></div></section><section className="founder-profile"><div className="section-tag">FOUNDER & BUILDER</div><h2>Rayyan Anwaar</h2><p>Founder of R-Alpha, working across artificial intelligence, software, research and technology-led ventures.</p><div className="founder-links">{profiles.map((profile)=><a key={profile.label} href={profile.href} target="_blank" rel="noopener noreferrer"><span><strong>{profile.label}</strong><small>{profile.detail}</small></span><ArrowUpRight size={16}/></a>)}</div></section><Link href="/#ecosystem" className="profile-cta">Explore the ecosystem <ArrowUpRight size={16}/></Link></main>}