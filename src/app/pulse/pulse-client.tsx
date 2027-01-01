"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Atom, Bot, Cpu, FlaskConical, Gamepad2, Globe2, Heart, RefreshCw, Search, ShieldCheck, Sparkles, Send, Zap, ChevronLeft, ChevronRight } from "lucide-react";
import { EmptyState } from "@/components/async-ui";

type Story = { id: string; title: string; summary: string; url: string; imageUrl?: string | null; source: string; category: string; publishedAt: string | null };
type Game = { slug: string; title: string; summary?: string; body?: string; source_url?: string | null; published_at?: string | null };
type FeedResponse = { stories: Story[]; games?: Game[]; updatedAt: string; sourcesAvailable: number; sourcesChecked: number };
const categories = ["All", "Artificial Intelligence", "Technology", "Space", "Science & Research", "Cybersecurity"];
const icons = [Bot, Cpu, Globe2, FlaskConical, ShieldCheck, Atom];
const moods = [
  { id: "curious", label: "Curious", hint: "Discover something new", categories: categories.slice(1), icon: Sparkles },
  { id: "focused", label: "Focused", hint: "Research and deep learning", categories: ["Science & Research", "Artificial Intelligence"], icon: Atom },
  { id: "inspired", label: "Inspired", hint: "Ideas and innovation", categories: ["Artificial Intelligence", "Technology"], icon: Zap },
  { id: "relaxed", label: "Relaxed", hint: "Explore space and discovery", categories: ["Space", "Science & Research"], icon: Heart },
  { id: "competitive", label: "Competitive", hint: "Security and technology", categories: ["Cybersecurity", "Technology"], icon: ShieldCheck },
  { id: "adventurous", label: "Adventurous", hint: "Frontiers and exploration", categories: ["Space", "Technology"], icon: Globe2 },
];

function formatDate(value: string | null | undefined) {
  if (!value) return "Date not supplied";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date not supplied" : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function PulseClient({ initialData }: { initialData: FeedResponse }) {
  const [data, setData] = useState<FeedResponse | null>(initialData);
  const [games, setGames] = useState<Game[]>(initialData.games ?? []);
  const [category, setCategory] = useState("All");
  const [mood, setMood] = useState("curious");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [gameName, setGameName] = useState("");
  const [gameEmail, setGameEmail] = useState("");
  const [gameTitle, setGameTitle] = useState("");
  const [gameCategory, setGameCategory] = useState("Puzzle");
  const [gameUrl, setGameUrl] = useState("");
  const [gameDescription, setGameDescription] = useState("");
  const [gameWebsite, setGameWebsite] = useState("");
  const [gameSubmitState, setGameSubmitState] = useState<"idle" | "sending" | "success" | "error" | "unconfigured">("idle");
  const orbitArtRef = useRef<HTMLDivElement | null>(null);
  const featuredTrackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = orbitArtRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.dataset.visible = entry.isIntersecting ? "true" : "false";
    }, { threshold: 0.18 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const loadFeed = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const response = await fetch("/api/pulse", { cache: "no-store" });
      if (!response.ok) throw new Error("Feed unavailable");
      const payload = await response.json() as FeedResponse;
      setData(payload);
      setGames(payload.games ?? []);
    } catch { setError(true); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    void loadFeed();
    const interval = window.setInterval(() => void loadFeed(), 15 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [loadFeed]);

  const stories = useMemo(() => (data?.stories ?? []).filter(story => {
    const activeMood = moods.find(item => item.id === mood);
    const moodAllows = mood === "curious" || !activeMood || activeMood.categories.includes(story.category);
    const matchesCategory = category === "All" || story.category === category;
    const text = (story.title + " " + story.summary + " " + story.source).toLowerCase();
    return moodAllows && matchesCategory && text.includes(query.toLowerCase());
  }), [data, category, mood, query]);

  async function submitGame(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (gameWebsite.trim()) return;
    const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? (process.env.NEXT_PUBLIC_API_PROXY_ENABLED === "true" ? "" : null);
    if (base === null) { setGameSubmitState("unconfigured"); return; }
    setGameSubmitState("sending");
    const message = ["COMMUNITY GAME SUBMISSION", "Game: " + gameTitle, "Category: " + gameCategory, "Game URL: " + gameUrl, "Description: " + gameDescription].join("\n");
    try {
      const response = await fetch(base.replace(/\/$/, "") + "/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: gameName, email: gameEmail, topic: "Community game submission", message, website: gameWebsite }),
      });
      if (!response.ok) throw new Error("Submission failed");
      setGameSubmitState("success");
      setGameName(""); setGameEmail(""); setGameTitle(""); setGameUrl(""); setGameDescription("");
    } catch { setGameSubmitState("error"); }
  }

  return <main className="pulse-page">
    <div className="pulse-topline"><Link href="/" className="pulse-back">← R-Alpha</Link><span><i/> INDEPENDENT TECHNOLOGY & SCIENCE DESK</span><span className="pulse-edition">VOL. 01 / 24·7</span></div>
    <section className="pulse-hero">
      <div className="pulse-hero-copy">
        <div className="pulse-kicker"><Sparkles size={14}/> R-ALPHA INTELLIGENCE NETWORK</div>
        <h1>R-Alpha<br/><em>Pulse.</em></h1>
        <p>Signals from the edge of discovery. A continuously refreshed view of technology, artificial intelligence, science and space, collected from the publishers doing the work.</p>
        <div className="pulse-live-line"><span className="pulse-live-dot"/> LIVE FEED <span>·</span> {data ? data.stories.length + " STORIES INDEXED" : "CONNECTING TO SOURCES"}</div>
      </div>
      <div ref={orbitArtRef} className="pulse-orbit-art" data-visible="false" aria-hidden="true"><div className="pulse-orbit pulse-orbit-a"/><div className="pulse-orbit pulse-orbit-b"/><div className="pulse-orbit-core"><span className="pulse-infinity-rotator">∞</span></div><span className="pulse-orbit-label">KNOWLEDGE<br/>IN MOTION</span></div>
    </section>
    <section className="pulse-content">
      <div className="pulse-section-heading"><div><span className="pulse-overline">YOUR MOMENT, YOUR SIGNAL</span><h2>What&apos;s your mood<span>?</span></h2></div></div>
      <div className="pulse-mood-grid" role="group" aria-label="Choose a mood">
        {moods.map(item => { const Icon = item.icon; return <button type="button" key={item.id} className={mood === item.id ? "pulse-mood-card active" : "pulse-mood-card"} aria-pressed={mood === item.id} onClick={() => { setMood(item.id); setCategory("All"); }}><Icon size={18}/><strong>{item.label}</strong><small>{item.hint}</small></button>; })}
      </div>
      <div className="pulse-section-heading"><div><span className="pulse-overline">THE SIGNAL STREAM</span><h2>Latest intelligence<span>.</span></h2></div><button className="pulse-refresh" onClick={() => void loadFeed()} disabled={loading}><RefreshCw size={15} className={loading ? "pulse-spinning" : ""}/> Refresh</button></div>
      <div className="pulse-toolbar">
        <div className="pulse-categories" role="group" aria-label="Filter news by category">{categories.map((item, index) => { const Icon = icons[index]; return <button key={item} type="button" aria-pressed={category === item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}><Icon size={14}/>{item}</button>; })}</div>
        <label className="pulse-search"><Search size={16}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search the signal stream..." aria-label="Search news"/></label>
      </div>
      <div className="pulse-feed-meta"><span>{stories.length} RESULTS</span><span>{data ? data.sourcesAvailable + "/" + data.sourcesChecked + " PUBLISHER FEEDS REACHABLE" : "CHECKING PUBLISHERS"}</span></div>
      {error && <EmptyState title="News feeds are temporarily unavailable" description="Your current filters are preserved. Try refreshing in a moment; the newsroom will return when publisher feeds respond." action={<button type="button" className="ra-empty-link" onClick={() => void loadFeed()} disabled={loading}>Retry feed <RefreshCw size={14}/></button>} />}
      {!error && loading && (!data || data.stories.length === 0) && <div className="pulse-loading-grid" aria-label="Loading stories" aria-busy="true">{Array.from({length:6},(_,index)=><div className="pulse-loading-card" key={index}><span/><span/><span/><span/></div>)}</div>}
      {!loading && !error && stories.length === 0 && <EmptyState title="No stories match these filters" description="Change your mood or category, or clear the search to see more of the signal stream." action={<button type="button" className="ra-empty-link" onClick={() => { setMood("curious"); setCategory("All"); setQuery(""); }}>Clear filters <RefreshCw size={14}/></button>} />}
      {stories.length > 0 && <section className="pulse-featured-section" aria-label="Featured news thumbnails">
        <div className="pulse-featured-heading"><div><span className="pulse-overline">VISUAL BRIEFING</span><h3>Stories in focus</h3></div>
          <div className="pulse-featured-controls"><button type="button" aria-label="Previous featured stories" onClick={() => featuredTrackRef.current?.scrollBy({ left: -340, behavior: "smooth" })}><ChevronLeft size={17}/></button><button type="button" aria-label="Next featured stories" onClick={() => featuredTrackRef.current?.scrollBy({ left: 340, behavior: "smooth" })}><ChevronRight size={17}/></button></div>
        </div>
        <div className="pulse-featured-track" ref={featuredTrackRef}>{stories.slice(0, 12).map(story => <a className="pulse-featured-card" href={story.url} target="_blank" rel="noopener noreferrer" key={story.id}>
          <div className="pulse-featured-image">{story.imageUrl ? <Image src={story.imageUrl} alt="" fill sizes="(max-width: 640px) 78vw, 29vw" unoptimized loading="lazy" referrerPolicy="no-referrer"/> : <span className="pulse-featured-placeholder" aria-hidden="true"><Sparkles size={25}/><small>{story.category}</small></span>}<span>{story.category}</span></div>
          <strong>{story.title}</strong><small>{story.source}</small>
        </a>)}</div>
      </section>}
      <div className="pulse-story-grid">{stories.map((story, index) => <article className={index === 0 ? "pulse-story pulse-story-featured" : "pulse-story"} key={story.id}>
        {story.imageUrl && <div className="pulse-story-thumbnail"><Image src={story.imageUrl} alt="" fill sizes="(max-width: 640px) 100vw, 50vw" unoptimized loading="lazy" referrerPolicy="no-referrer"/></div>}
        <div className="pulse-story-meta"><span>{story.category}</span><time dateTime={story.publishedAt ?? undefined}>{formatDate(story.publishedAt)}</time></div>
        <h3>{story.title}</h3>
        {story.summary && <p>{story.summary}</p>}
        <div className="pulse-story-footer"><span className="pulse-source"><span className="pulse-source-mark">{story.source.slice(0,1)}</span>{story.source}</span><a href={story.url} target="_blank" rel="noopener noreferrer">Read at source <ArrowUpRight size={14}/></a></div>
      </article>)}</div>
      <section className="pulse-games-section" id="community-games">
        <div className="pulse-section-heading"><div><span className="pulse-overline">MADE BY THE COMMUNITY</span><h2>Community games<span>.</span></h2><p>Discover games shared by creators. Every submission is reviewed before it appears here.</p></div></div>
        {games.length ? <div className="pulse-game-grid">{games.map(game => <article className="pulse-game-card" key={game.slug}><span className="pulse-game-tag">COMMUNITY GAME</span><h3>{game.title}</h3><p>{game.summary || game.body || "A game shared by the R-Alpha community."}</p>{game.source_url && <a href={game.source_url} target="_blank" rel="noopener noreferrer">Play / Open game <ArrowUpRight size={14}/></a>}</article>)}</div> : <div className="pulse-games-empty"><Gamepad2 size={24}/><strong>First games are waiting to be discovered.</strong><span>Submit your game below. Approved games will appear in this gallery.</span></div>}
        <form className="pulse-game-form" onSubmit={submitGame} aria-busy={gameSubmitState === "sending"}>
          <div><span className="pulse-overline">SUBMIT YOUR CREATION</span><h3>Have a game to share?</h3><p>Send the game link and a short description. The R-Alpha team will review it before publishing.</p></div>
          <div className="pulse-game-fields">
            <label>Your name<input required minLength={2} maxLength={100} value={gameName} onChange={e => setGameName(e.target.value)} placeholder="Creator name"/></label>
            <label>Email address<input required type="email" maxLength={254} value={gameEmail} onChange={e => setGameEmail(e.target.value)} placeholder="you@example.com"/></label>
            <label>Game title<input required minLength={2} maxLength={120} value={gameTitle} onChange={e => setGameTitle(e.target.value)} placeholder="Name of your game"/></label>
            <label>Game category<select value={gameCategory} onChange={e => setGameCategory(e.target.value)}><option>Puzzle</option><option>Arcade</option><option>Strategy</option><option>Adventure</option><option>Educational</option><option>Action</option><option>Other</option></select></label>
            <label className="pulse-game-url">Game URL<input required type="url" maxLength={2048} value={gameUrl} onChange={e => setGameUrl(e.target.value)} placeholder="https://..."/></label>
            <label className="pulse-game-description">Short description<textarea required minLength={10} maxLength={1000} rows={3} value={gameDescription} onChange={e => setGameDescription(e.target.value)} placeholder="What is the game about?"/></label>
            <label className="pulse-game-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={gameWebsite} onChange={e => setGameWebsite(e.target.value)}/></label>
          </div>
          <button type="submit" disabled={gameSubmitState === "sending"}><Send size={15}/>{gameSubmitState === "sending" ? "Submitting…" : "Submit game for review"}</button>
          {gameSubmitState === "sending" && <p className="pulse-game-notice pulse-pending-notice" role="status"><span className="pending-dot" /> Sending for review. The server will confirm receipt before this is marked complete.</p>}
          {gameSubmitState === "success" && <p className="pulse-game-notice" role="status">Submission received. It has been sent to the R-Alpha admin contact inbox for review.</p>}
          {gameSubmitState === "error" && <p className="pulse-game-notice" role="alert">Submission failed. Please try again later.</p>}
          {gameSubmitState === "unconfigured" && <p className="pulse-game-notice" role="alert">The submission service is not configured yet. Your game has not been sent.</p>}
        </form>
      </section>
      <div className="pulse-integrity"><ShieldCheck size={18}/><p><strong>Source-first publishing.</strong> Headlines and short excerpts are fetched from publisher RSS feeds and remain attributed to their original sources. Community games are reviewed before publication. R-Alpha does not claim ownership of publisher reporting. Availability and refresh timing depend on each publisher&apos;s feed.</p></div>
      <div className="pulse-footer-meta"><span>R-ALPHA PULSE · BUILT FOR THE CURIOUS</span><span>{data ? "LAST INDEX REFRESH " + formatDate(data.updatedAt) : "AUTOMATED FEED INDEX"}</span></div>
    </section>
  </main>;
}
