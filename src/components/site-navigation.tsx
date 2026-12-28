"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import InfinityMark from "@/components/infinity-mark";
import { MessageSquareText } from "lucide-react";

const links = [["Home", "/"], ["Search", "/search"], ["Intelligence", "/intelligence"], ["Technology Radar", "/technology-radar"], ["Projects", "/projects"], ["Opportunities", "/opportunities"], ["About", "/about"], ["Ventures", "/ventures"], ["CACE · Compute Analysis", "/ventures/cace"], ["Device Health", "/device-health"], ["Software", "/software"], ["Technology", "/technology"], ["Innovation", "/innovation-labs"], ["Research", "/research"], ["R-Alpha Pulse", "/pulse"], ["Motion Lab", "/motion-lab"], ["Experience Studio", "/experience"], ["Technical Newsroom", "/technology-news"], ["News & Media", "/news"], ["Business", "/business"], ["Careers", "/careers"], ["Partnerships", "/partnerships"], ["Investors", "/investors"], ["Updates", "/updates"], ["Help & Support", "/support"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Accessibility", "/accessibility"], ["Security", "/security"], ["Contact", "/contact"]];
const styleSections = [["themes", "01 · Themes"], ["effects", "02 · Effects"], ["motion", "03 · Motion"], ["elements", "04 · Elements"], ["cursor", "05 · Cursor"], ["accessibility", "06 · Accessibility"], ["globe", "07 · 3D Globe"], ["glass", "08 · Glass"], ["typography", "09 · Typography"]];
const socials = [["GitHub", "https://github.com/rayyan-anwar"], ["LinkedIn", "https://www.linkedin.com/in/rayyananwar21/"], ["Instagram", "https://www.instagram.com/rayyananwar03/"], ["X", "https://x.com/rayyananwar03"], ["YouTube", "https://www.youtube.com/@rayyananwar03"], ["Portfolio", "https://rayyan-anwar.github.io/Portfolio/"]];

export function SiteNavigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  if (pathname === "/") return null;

  const closeMenus = () => {
    setOpen(false);
  };

  return (
    <header className="global-nav">
      <Link href="/" className="global-brand"><InfinityMark /><span>R-ALPHA<small>INNOVATE · BUILD · GROW</small></span></Link>
      <div className="global-nav-context" aria-label="R-Alpha focus areas"><span className="global-nav-context-label">INDEPENDENT ECOSYSTEM</span><span className="global-nav-context-separator" /><span>TECHNOLOGY</span><span>RESEARCH</span><span>VENTURES</span><span className="global-nav-context-origin">INDIA · GLOBAL</span></div>
      {open && (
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
        <div className="global-style-shortcuts" aria-label="Style Studio sections">
          <span>STYLE STUDIO · QUICK ACCESS</span>
          {styleSections.map(([section, label]) => <button key={section} type="button" onClick={() => { window.dispatchEvent(new CustomEvent("ralpha-open-style-section", { detail: section })); closeMenus(); }}>{label}</button>)}
        </div>
      </nav>
      <div className="global-actions">
        <button className="global-menu" type="button" aria-label="Site menu" title={open ? "Close menu" : "Open all pages"} aria-expanded={open} aria-controls="global-navigation" onClick={() => setOpen((value) => !value)}>{open ? <X /> : <Menu />}</button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return <footer className="global-footer"><div><Link href="/" className="global-brand"><InfinityMark /><span>R-ALPHA<small>GLOBAL ECOSYSTEM</small></span></Link><p>Engineering Tomorrow. Creating Possibilities.</p><p className="footer-founder">Founded by Rayyan Anwaar</p></div><div className="global-footer-links"><Link href="/search">Search</Link><Link href="/intelligence">Intelligence Hub</Link><Link href="/technology-radar">Technology Radar</Link><Link href="/projects">Project Explorer</Link><Link href="/opportunities">Opportunities</Link><Link href="/ventures">Explore ventures</Link><Link href="/software">Software hub</Link><Link href="/updates">Daily updates</Link><Link href="/ventures/cace">CACE · Compute Analysis</Link><Link href="/device-health">Device health · Free premium</Link><Link href="/pulse">R-Alpha Pulse</Link><Link href="/motion-lab">Motion Lab · 37 effects</Link><Link href="/experience">Experience Studio</Link><Link href="/technology-news">Tech briefing</Link><Link href="/news">News &amp; media</Link><Link href="/partnerships">Partnerships</Link><Link href="/investors">Investors</Link><Link href="/support">Support</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/accessibility">Accessibility</Link><Link href="/security">Security</Link></div><Link className="footer-feedback-link" href="/contact?topic=Website%20feedback" aria-label="Share website feedback"><MessageSquareText size={16} /><span>Share website feedback</span><ArrowUpRight size={13} /></Link><div className="footer-socials" aria-label="Founder social and professional profiles"><span>CONNECT WITH THE FOUNDER</span>{socials.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={12} /></a>)}</div><small className="footer-copyright">Independent initiative · India · © {new Date().getFullYear()} R-Alpha</small></footer>;
}
