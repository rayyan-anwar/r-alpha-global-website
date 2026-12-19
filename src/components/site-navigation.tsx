"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight, Search, MoreHorizontal } from "lucide-react";
import InfinityMark from "@/components/infinity-mark";

const links = [["Home", "/"], ["Search", "/search"], ["Intelligence", "/intelligence"], ["Technology Radar", "/technology-radar"], ["Projects", "/projects"], ["Opportunities", "/opportunities"], ["About", "/about"], ["Ventures", "/ventures"], ["Software", "/software"], ["Technology", "/technology"], ["Innovation", "/innovation-labs"], ["Research", "/research"], ["R-Alpha Pulse", "/pulse"], ["Motion Lab", "/motion-lab"], ["Tech Briefing", "/technology-news"], ["Business", "/business"], ["Careers", "/careers"], ["Updates", "/updates"], ["Contact", "/contact"]];
const socials = [["GitHub", "https://github.com/rayyan-anwar"], ["LinkedIn", "https://www.linkedin.com/in/rayyananwar21/"], ["Instagram", "https://www.instagram.com/rayyananwar03/"], ["X", "https://x.com/rayyananwar03"], ["YouTube", "https://www.youtube.com/@rayyananwar03"], ["Portfolio", "https://rayyan-anwar.github.io/Portfolio/"]];

export function SiteNavigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    setQuickOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open && !quickOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setQuickOpen(false);
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open, quickOpen]);

  if (pathname === "/") return null;

  const closeMenus = () => {
    setOpen(false);
    setQuickOpen(false);
  };

  return (
    <header className="global-nav">
      <Link href="/" className="global-brand"><InfinityMark /><span>R-ALPHA<small>GLOBAL ECOSYSTEM</small></span></Link>
      {(open || quickOpen) && (
        <button
          className="global-menu-backdrop"
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMenus}
        />
      )}
      <nav id="global-navigation" className={open ? "global-links expanded" : "global-links"} aria-label="Main navigation">
        {links.map(([label, url]) => (
          <Link key={label} href={url} aria-current={pathname === url ? "page" : undefined} onClick={closeMenus}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="global-actions">
        <Link href="/search" className="global-cta" aria-label="Search website"><Search size={15} /></Link>
        <div className="global-quick-menu">
          <button className="global-quick-menu-trigger" type="button" aria-label="More R-Alpha destinations" title="More destinations" aria-expanded={quickOpen} aria-controls="global-quick-menu-panel" onClick={() => setQuickOpen((value) => !value)}><MoreHorizontal size={19}/></button>
          {quickOpen && (
            <div className="global-quick-menu-panel" id="global-quick-menu-panel">
              <strong>Explore R-Alpha</strong>
              <Link href="/ventures/cace" onClick={closeMenus}>CACE · Compute Analysis</Link>
              <Link href="/pulse" onClick={closeMenus}>R-Alpha Pulse · Live News</Link>\n              <Link href="/motion-lab" onClick={closeMenus}>Motion Lab · 37 live previews</Link>
              <Link href="/technology-news" onClick={closeMenus}>Technical Newsroom</Link>
              <Link href="/technology-radar" onClick={closeMenus}>Technology Radar</Link>
              <Link href="/device-health" onClick={closeMenus}>Device Health</Link>
              <Link href="/projects" onClick={closeMenus}>All Projects</Link>
              <Link href="/updates" onClick={closeMenus}>Verified Updates</Link>
              <Link href="/support" onClick={closeMenus}>Help &amp; Support</Link>
            </div>
          )}
        </div>
        <Link href="/contact" className="global-cta">Connect <ArrowUpRight size={15} /></Link>
        <button className="global-menu" type="button" aria-label={open ? "Close site menu" : "Open site menu"} title={open ? "Close menu" : "Open all pages"} aria-expanded={open} aria-controls="global-navigation" onClick={() => setOpen((value) => !value)}>{open ? <X /> : <Menu />}</button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return <footer className="global-footer"><div><Link href="/" className="global-brand"><InfinityMark /><span>R-ALPHA<small>GLOBAL ECOSYSTEM</small></span></Link><p>Engineering Tomorrow. Creating Possibilities.</p><p className="footer-founder">Founded by Rayyan Anwaar</p></div><div className="global-footer-links"><Link href="/search">Search</Link><Link href="/intelligence">Intelligence Hub</Link><Link href="/technology-radar">Technology Radar</Link><Link href="/projects">Project Explorer</Link><Link href="/opportunities">Opportunities</Link><Link href="/ventures">Explore ventures</Link><Link href="/software">Software hub</Link><Link href="/updates">Daily updates</Link><Link href="/ventures/cace">CACE · Compute Analysis</Link><Link href="/device-health">Device health · Free premium</Link><Link href="/pulse">R-Alpha Pulse</Link><Link href="/motion-lab">Motion Lab · 37 effects</Link><Link href="/technology-news">Tech briefing</Link><Link href="/news">News &amp; media</Link><Link href="/partnerships">Partnerships</Link><Link href="/investors">Investors</Link><Link href="/support">Support</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/accessibility">Accessibility</Link><Link href="/security">Security</Link></div><div className="footer-socials" aria-label="Founder social and professional profiles"><span>CONNECT WITH THE FOUNDER</span>{socials.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={12} /></a>)}</div><small className="footer-copyright">Independent initiative · India · © {new Date().getFullYear()} R-Alpha</small></footer>;
}
