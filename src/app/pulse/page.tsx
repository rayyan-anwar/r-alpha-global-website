"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Atom, Bot, Cpu, FlaskConical, Globe2, RefreshCw, Search, ShieldCheck, Sparkles } from "lucide-react";

type Story = { id: string; title: string; summary: string; url: string; source: string; category: string; publishedAt: string | null };
type FeedResponse = { stories: Story[]; updatedAt: string; sourcesAvailable: number; sourcesChecked: number };
const categories = ["All", "Artificial Intelligence", "Technology", "Space", "Science & Research", "Cybersecurity"];
const icons = [Bot, Cpu, Globe2, FlaskConical, ShieldCheck, Atom];

function formatDate(value: string | null) {
  if (!value) return "Date not supplied";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function PulsePage() {
  const [data, setData] = useState<FeedResponse | null>(null);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadFeed = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const response = await fetch("/api/pulse", { cache: "no-store" });
      if (!response.ok) throw new Error("Feed unavailable");
      setData(await response.json() as FeedResponse);
    } catch { setError(true); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    void loadFeed();
    const interval = window.setInterval(() => void loadFeed(), 15 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [loadFeed]);

  const stories = useMemo(() => (data?.stories ?? []).filter(story => {
    const matchesCategory = category === "All" || story.category === category;
    const text = (story.title + " " + story.summary + " " + story.source).toLowerCase();
    return matchesCategory && text.includes(query.toLowerCase());
  }), [data, category, query]);

  return <main className="pulse-page">
    <div className="pulse-topline"><Link href="/" className="pulse-back">← R-Alpha</Link><span><i/> INDEPENDENT TECHNOLOGY & SCIENCE DESK</span><span className="pulse-edition">VOL. 01 / 24·7</span></div>
    <section className="pulse-hero">
      <div className="pulse-hero-copy">
        <div className="pulse-kicker"><Sparkles size={14}/> R-ALPHA INTELLIGENCE NETWORK</div>
        <h1>R-Alpha<br/><em>Pulse.</em></h1>
        <p>Signals from the edge of discovery. A continuously refreshed view of technology, artificial intelligence, science and space, collected from the publishers doing the work.</p>
        <div className="pulse-live-line"><span className="pulse-live-dot"/> LIVE FEED <span>·</span> {data ? data.stories.length + " STORIES INDEXED" : "CONNECTING TO SOURCES"}</div>
      </div>
      <div className="pulse-orbit-art" aria-hidden="true"><div className="pulse-orbit pulse-orbit-a"/><div className="pulse-orbit pulse-orbit-b"/><div className="pulse-orbit-core">∞</div><span className="pulse-orbit-label">KNOWLEDGE<br/>IN MOTION</span></div>
    </section>
    <section className="pulse-content">
      <div className="pulse-section-heading"><div><span className="pulse-overline">THE SIGNAL STREAM</span><h2>Latest intelligence<span>.</span></h2></div><button className="pulse-refresh" onClick={() => void loadFeed()} disabled={loading}><RefreshCw size={15} className={loading ? "pulse-spinning" : ""}/> Refresh</button></div>
      <div className="pulse-toolbar">
        <div className="pulse-categories" aria-label="Filter news by category">{categories.map((item, index) => { const Icon = icons[index]; return <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}><Icon size={14}/>{item}</button>; })}</div>
        <label className="pulse-search"><Search size={16}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search the signal stream..." aria-label="Search news"/></label>
      </div>
      <div className="pulse-feed-meta"><span>{stories.length} RESULTS</span><span>{data ? data.sourcesAvailable + "/" + data.sourcesChecked + " PUBLISHER FEEDS REACHABLE" : "CHECKING PUBLISHERS"}</span></div>
      {error && <div className="pulse-empty"><strong>News feeds are temporarily unavailable.</strong><p>Try refreshing in a moment. The newsroom will return as soon as publisher feeds respond.</p></div>}
      {!error && loading && !data && <div className="pulse-empty">Connecting to publisher feeds…</div>}
      {!loading && !error && stories.length === 0 && <div className="pulse-empty">No stories match this filter yet. Try another topic or clear your search.</div>}
      <div className="pulse-story-grid">{stories.map((story, index) => <article className={index === 0 ? "pulse-story pulse-story-featured" : "pulse-story"} key={story.id}>
        <div className="pulse-story-meta"><span>{story.category}</span><time dateTime={story.publishedAt ?? undefined}>{formatDate(story.publishedAt)}</time></div>
        <h3>{story.title}</h3>
        {story.summary && <p>{story.summary}</p>}
        <div className="pulse-story-footer"><span className="pulse-source"><span className="pulse-source-mark">{story.source.slice(0,1)}</span>{story.source}</span><a href={story.url} target="_blank" rel="noopener noreferrer">Read at source <ArrowUpRight size={14}/></a></div>
      </article>)}</div>
      <div className="pulse-integrity"><ShieldCheck size={18}/><p><strong>Source-first publishing.</strong> Headlines and short excerpts are fetched from publisher RSS feeds and remain attributed to their original sources. R-Alpha does not claim ownership of publisher reporting. Availability and refresh timing depend on each publisher&apos;s feed.</p></div>
      <div className="pulse-footer-meta"><span>R-ALPHA PULSE · BUILT FOR THE CURIOUS</span><span>{data ? "LAST INDEX REFRESH " + formatDate(data.updatedAt) : "AUTOMATED FEED INDEX"}</span></div>
    </section>
  </main>;
}
