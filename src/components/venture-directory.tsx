"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { ventures, type VentureStatus } from "@/lib/ventures";

const filters = ["All", "In Development", "Planning", "Concept", "Paused"] as const;

export default function VentureDirectory() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<(typeof filters)[number]>("All");
  const visible = useMemo(() => ventures.filter((venture) => {
    const matchesStatus = status === "All" || venture.status === status;
    const haystack = [venture.name, venture.category, venture.description, venture.detail].join(" ").toLowerCase();
    return matchesStatus && haystack.includes(query.trim().toLowerCase());
  }), [query, status]);

  const counts = useMemo(() => filters.reduce<Record<string, number>>((result, filter) => {
    result[filter] = filter === "All" ? ventures.length : ventures.filter((venture) => venture.status === filter).length;
    return result;
  }, {}), []);

  return <>
    <div className="venture-directory-tools">
      <label className="venture-directory-search"><Search size={17} /><span className="sr-only">Search ventures</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ventures, categories or focus areas" />{query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={16}/></button>}</label>
      <div className="venture-directory-filters" aria-label="Filter ventures by status">{filters.map((filter) => <button key={filter} type="button" className={status === filter ? "active" : ""} aria-pressed={status === filter} onClick={() => setStatus(filter)}>{filter}<span>{counts[filter]}</span></button>)}</div>
    </div>
    <p className="venture-directory-count" aria-live="polite">Showing {visible.length} of {ventures.length} ventures</p>
    <div className="profile-focus-grid ecosystem-directory venture-directory-grid">
      {visible.map((venture, index) => <article key={venture.slug}>
        <div className="venture-directory-card-top"><span>{String(index + 1).padStart(2, "0")} / {venture.category.toUpperCase()}</span><b className={"venture-status venture-status-" + venture.status.toLowerCase().replaceAll(" ", "-")}>{venture.status}</b></div>
        <h3>{venture.name}</h3>
        <p>{venture.description}</p>
        <small>{venture.detail}</small>
        <Link href={"/ventures/" + venture.slug}>Explore venture <ArrowUpRight size={15}/></Link>
      </article>)}
    </div>
    {visible.length === 0 && <div className="venture-directory-empty"><h2>No matching ventures</h2><p>Try another search term or clear the status filter.</p><button type="button" onClick={() => { setQuery(""); setStatus("All"); }}>Reset filters</button></div>}
    <p className="profile-note">Status labels describe the currently published stage, not a delivery promise. Planned features, partnerships and future services are not represented as live unless explicitly marked Live and verified.</p>
  </>;
}
