"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ArrowUpRight, Search } from "lucide-react";
import InfinityMark from "@/components/infinity-mark";

const links = [["Home", "/"], ["Search", "/search"], ["Intelligence", "/intelligence"], ["Technology Radar", "/technology-radar"], ["Projects", "/projects"], ["Opportunities", "/opportunities"], ["About", "/about"], ["Ecosystem", "/ecosystem"], ["Software", "/software"], ["Technology", "/technology"], ["Innovation", "/innovation-labs"], ["Research", "/research"], ["Tech Briefing", "/technology-news"], ["Business", "/business"], ["Careers", "/careers"], ["Updates", "/updates"], ["Contact", "/contact"]];
const socials = [["GitHub", "https://github.com/rayyan-anwar"], ["LinkedIn", "https://www.linkedin.com/in/rayyananwar21/"], ["Instagram", "https://www.instagram.com/rayyananwar03/"], ["X", "https://x.com/rayyananwar03"], ["YouTube", "https://www.youtube.com/@rayyananwar03"], ["Portfolio", "https://rayyan-anwar.github.io/Portfolio/"]];

export function SiteNavigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  if (pathname === "/") return null;
  return <header className="global-nav"><Link href="/" className="global-brand"><InfinityMark /><span>R-ALPHA<small>GLOBAL ECOSYSTEM</small></span></Link><nav id="global-navigation" className={open ? "global-links expanded" : "global-links"}>{links.map(([label, url]) => <Link key={label} href={url} aria-current={pathname === url ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}</nav><div className="global-actions"><Link href="/search" className="global-cta" aria-label="Search website"><Search size={15} /></Link><Link href="/contact" className="global-cta">Connect <ArrowUpRight size={15} /></Link><button className="global-menu" aria-label="Toggle menu" aria-expanded={open} aria-controls="global-navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></div></header>;
}

export function SiteFooter() {
  return <footer className="global-footer"><div><Link href="/" className="global-brand"><InfinityMark /><span>R-ALPHA<small>GLOBAL ECOSYSTEM</small></span></Link><p>Engineering Tomorrow. Creating Possibilities.</p><p className="footer-founder">Founded by Rayyan Anwaar</p></div><div className="global-footer-links"><Link href="/search">Search</Link><Link href="/intelligence">Intelligence Hub</Link><Link href="/technology-radar">Technology Radar</Link><Link href="/projects">Project Explorer</Link><Link href="/opportunities">Opportunities</Link><Link href="/ecosystem">Ecosystem</Link><Link href="/software">Software hub</Link><Link href="/updates">Daily updates</Link><Link href="/device-health">Device health · Free premium</Link><Link href="/technology-news">Tech briefing</Link><Link href="/news">News &amp; media</Link><Link href="/partnerships">Partnerships</Link><Link href="/investors">Investors</Link><Link href="/support">Support</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/accessibility">Accessibility</Link><Link href="/security">Security</Link></div><div className="footer-socials" aria-label="Founder social and professional profiles"><span>CONNECT WITH THE FOUNDER</span>{socials.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={12} /></a>)}</div><small>Independent initiative · India · © {new Date().getFullYear()} R-Alpha</small></footer>;
}
