"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";

const links = [["Home", "/"], ["About", "/about"], ["Ecosystem", "/ecosystem"], ["Software", "/software"], ["Technology", "/technology"], ["Innovation", "/innovation-labs"], ["Research", "/research"], ["Business", "/business"], ["Careers", "/careers"], ["Updates", "/updates"], ["Contact", "/contact"]];
const socials = [["GitHub", "https://github.com/rayyan-anwar"], ["LinkedIn", "https://www.linkedin.com/in/rayyananwar21/"], ["Instagram", "https://www.instagram.com/rayyananwar03/"], ["X", "https://x.com/rayyananwar03"], ["YouTube", "https://www.youtube.com/@rayyananwar03"], ["Portfolio", "https://rayyan-anwar.github.io/Portfolio/"]];

export function SiteNavigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  if (pathname === "/") return null;
  return <header className="global-nav"><Link href="/" className="global-brand"><svg className="infinity-brand-symbol" viewBox="0 0 320 160" aria-hidden="true" focusable="false"><path d="M160 80 C125 25 95 25 65 80 C35 135 5 135 5 80 C5 25 35 25 65 80 C95 135 125 135 160 80 C195 25 225 25 255 80 C285 135 315 135 315 80 C315 25 285 25 255 80 C225 135 195 135 160 80" /></svg><span>R-ALPHA<small>GLOBAL ECOSYSTEM</small></span></Link><nav id="global-navigation" className={open ? "global-links expanded" : "global-links"}>{links.map(([label, url]) => <Link key={label} href={url} aria-current={pathname === url ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}</nav><div className="global-actions"><Link href="/contact" className="global-cta">Connect <ArrowUpRight size={15} /></Link><button className="global-menu" aria-label="Toggle menu" aria-expanded={open} aria-controls="global-navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></div></header>;
}

export function SiteFooter() {
  return <footer className="global-footer"><div><Link href="/" className="global-brand"><span>R-ALPHA<small>GLOBAL ECOSYSTEM</small></span></Link><p>Engineering Tomorrow. Creating Possibilities.</p><p className="footer-founder">Founded by Rayyan Anwaar</p></div><div className="global-footer-links"><Link href="/ecosystem">Ecosystem</Link><Link href="/software">Software hub</Link><Link href="/updates">Daily updates</Link><Link href="/device-health">Device health · Free premium</Link><Link href="/news">News &amp; media</Link><Link href="/partnerships">Partnerships</Link><Link href="/investors">Investors</Link><Link href="/support">Support</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/accessibility">Accessibility</Link><Link href="/security">Security</Link></div><div className="footer-socials" aria-label="Founder social and professional profiles"><span>CONNECT WITH THE FOUNDER</span>{socials.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={12} /></a>)}</div><small>Independent initiative · India · © {new Date().getFullYear()} R-Alpha</small></footer>;
}
