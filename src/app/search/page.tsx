"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";

const pages = [
  { title: "About R-Alpha", description: "Our purpose, principles and the people behind the independent initiative.", href: "/about", terms: "company founder mission values profile" },
  { title: "Technology", description: "Software engineering, artificial intelligence and digital platforms.", href: "/technology", terms: "AI software engineering platforms development" },
  { title: "Innovation Labs", description: "Experiments, prototypes and emerging technology concepts.", href: "/innovation-labs", terms: "innovation experiments prototypes future" },
  { title: "Research", description: "Research interests and exploration across emerging technologies.", href: "/research", terms: "research science machine learning space" },
  { title: "Business", description: "Venture building, partnerships and business opportunities.", href: "/business", terms: "business partnership collaboration opportunities" },
  { title: "Ecosystem", description: "Explore the independent ventures being developed by R-Alpha.", href: "/ecosystem", terms: "ventures portfolio products companies" },
  { title: "Software Hub", description: "Discover software products and their current availability.", href: "/software", terms: "apps tools products software" },
  { title: "Careers", description: "Explore future contribution areas and career opportunities.", href: "/careers", terms: "jobs careers internships hiring" },
  { title: "Updates", description: "Verified announcements and published R-Alpha updates.", href: "/updates", terms: "news journal announcements releases" },
  { title: "News & Media", description: "Published news coverage and media resources.", href: "/news", terms: "press media coverage articles" },
  { title: "Partnerships", description: "Ways to connect with R-Alpha for collaboration.", href: "/partnerships", terms: "partners business contact collaborate" },
  { title: "Investors", description: "Company information and investor enquiries.", href: "/investors", terms: "investors investment enquiries" },
  { title: "Contact", description: "Questions, feedback and direct enquiries.", href: "/contact", terms: "contact email support feedback" },
  { title: "Privacy", description: "How website information and personal data are handled.", href: "/privacy", terms: "privacy data personal information" },
  { title: "Accessibility", description: "Accessibility features and ways to use this website.", href: "/accessibility", terms: "accessibility keyboard screen reader contrast" },
];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return pages;
    return pages.filter(page => (page.title + " " + page.description + " " + page.terms).toLocaleLowerCase().includes(term));
  }, [query]);

  return (
    <main className="profile-shell search-page">
      <div className="profile-kicker">R-ALPHA · SITE DIRECTORY</div>
      <h1>Find your way.</h1>
      <p className="profile-intro">Search the public R-Alpha website by topic, project area or destination.</p>
      <label className="admin-search search-page-input">
        <Search size={19} aria-hidden="true" />
        <span className="sr-only">Search website pages</span>
        <input autoFocus type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try technology, research, careers…" />
        {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={17}/></button>}
      </label>
      <p className="search-result-count" aria-live="polite">{results.length} {results.length === 1 ? "destination" : "destinations"} {query.trim() ? "found" : "available"}</p>
      <div className="home-destination-grid search-results">
        {results.map(page => <Link className="home-destination" href={page.href} key={page.href}>
          <h2>{page.title}</h2><p>{page.description}</p><span className="home-destination-link">Open page <ArrowUpRight size={15}/></span>
        </Link>)}
      </div>
      {!results.length && <div className="admin-warning" role="status">No matching pages. Try a broader topic or <Link href="/contact">contact R-Alpha</Link>.</div>}
    </main>
  );
}
