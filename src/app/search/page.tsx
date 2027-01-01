"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { EmptyState } from "@/components/async-ui";

type SearchResult = {
  kind: "directory" | "page" | "article";
  title: string;
  summary: string;
  href: string;
  published_at?: string | null;
};

type PublishedSearchResult = Omit<SearchResult, "kind"> & { kind: "page" | "article" };

const pages: SearchResult[] = [
  { kind: "directory", title: "About R-Alpha", summary: "Our purpose, principles and the people behind the independent initiative.", href: "/about" },
  { kind: "directory", title: "Intelligence Hub", summary: "A curated entry point for technology briefings, research and innovation.", href: "/intelligence" },
  { kind: "directory", title: "Technology Radar", summary: "Explore technology domains R-Alpha follows and evaluates.", href: "/technology-radar" },
  { kind: "directory", title: "Project Explorer", summary: "Browse ventures and their published development stages.", href: "/projects" },
  { kind: "directory", title: "Opportunities", summary: "Explore careers, partnerships and collaboration pathways.", href: "/opportunities" },
  { kind: "directory", title: "Technology", summary: "Software engineering, artificial intelligence and digital platforms.", href: "/technology" },
  { kind: "directory", title: "Innovation Labs", summary: "Experiments, prototypes and emerging technology concepts.", href: "/innovation-labs" },
  { kind: "directory", title: "Research", summary: "Research interests and exploration across emerging technologies.", href: "/research" },
  { kind: "directory", title: "Business", summary: "Venture building, partnerships and business opportunities.", href: "/business" },
  { kind: "directory", title: "Ecosystem", summary: "Explore the independent ventures being developed by R-Alpha.", href: "/ecosystem" },
  { kind: "directory", title: "Software Hub", summary: "Discover software products and their current availability.", href: "/software" },
  { kind: "directory", title: "Careers", summary: "Explore future contribution areas and career opportunities.", href: "/careers" },
  { kind: "directory", title: "Updates", summary: "Verified announcements and published R-Alpha updates.", href: "/updates" },
  { kind: "directory", title: "News & Media", summary: "Published news coverage and media resources.", href: "/news" },
  { kind: "directory", title: "Partnerships", summary: "Ways to connect with R-Alpha for collaboration.", href: "/partnerships" },
  { kind: "directory", title: "Investors", summary: "Company information and investor enquiries.", href: "/investors" },
  { kind: "directory", title: "Contact", summary: "Questions, feedback and direct enquiries.", href: "/contact" },
  { kind: "directory", title: "Privacy", summary: "How website information and personal data are handled.", href: "/privacy" },
  { kind: "directory", title: "Accessibility", summary: "Accessibility features and ways to use this website.", href: "/accessibility" },
];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [publishedResults, setPublishedResults] = useState<SearchResult[]>([]);
  const [searchStatus, setSearchStatus] = useState<"idle" | "loading" | "ready" | "unavailable">("idle");

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setPublishedResults([]);
      setSearchStatus("idle");
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchStatus("loading");
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(term)}&limit=30`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("Search service unavailable");
        const payload = await response.json() as { items?: PublishedSearchResult[] };
        setPublishedResults(payload.items || []);
        setSearchStatus("ready");
      } catch {
        if (controller.signal.aborted) return;
        setPublishedResults([]);
        setSearchStatus("unavailable");
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    const directoryResults = term
      ? pages.filter(page => (page.title + " " + page.summary).toLocaleLowerCase().includes(term))
      : pages;
    const combined = [...directoryResults, ...publishedResults];
    return combined.filter((item, index) => combined.findIndex(candidate => candidate.href === item.href) === index);
  }, [query, publishedResults]);

  return (
    <main className="profile-shell search-page">
      <div className="profile-kicker">R-ALPHA · SITE SEARCH</div>
      <h1>Find your way.</h1>
      <p className="profile-intro">Search destinations, published pages and official R-Alpha updates.</p>
      <label className="admin-search search-page-input">
        <Search size={19} aria-hidden="true" className="search-page-icon" />
        <input autoFocus type="search" aria-label="Search website pages" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try technology, research, careers…" />
        {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={17}/></button>}
      </label>
      <p className="search-result-count" aria-live="polite">
        {results.length} {results.length === 1 ? "result" : "results"} {query.trim() ? "found" : "destinations"}
        {searchStatus === "loading" ? " · Searching published content…" : ""}
      </p>
      {searchStatus === "unavailable" && <p className="profile-note" role="status">Published content search is temporarily unavailable. The website directory is still searchable.</p>}
      <div className="home-destination-grid search-results">
        {results.map(item => <Link className="home-destination" href={item.href} key={item.href}>
          <span className="search-result-type">{item.kind === "article" ? "PUBLISHED UPDATE" : item.kind === "page" ? "PUBLISHED PAGE" : "SITE DIRECTORY"}</span>
          <h2>{item.title}</h2><p>{item.summary}</p><span className="home-destination-link">Open {item.kind === "article" ? "update" : "page"} <ArrowUpRight size={15}/></span>
        </Link>)}
      </div>
      {!results.length && searchStatus !== "loading" && <EmptyState title="No matching destinations" description="Try a broader search term, check the spelling, or contact R-Alpha if you cannot find what you need." action={<Link href="/contact" className="ra-empty-link">Contact R-Alpha <ArrowUpRight size={14}/></Link>} />}
    </main>
  );
}
