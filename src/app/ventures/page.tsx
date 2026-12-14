import type { Metadata } from "next";
import Link from "next/link";
import VentureDirectory from "@/components/venture-directory";
import { ventures as fallbackVentures, type Venture, type VentureStatus } from "@/lib/ventures";
import { getServerApiBaseUrl } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Explore Ventures | R-Alpha",
  description: "Explore R-Alpha ventures, their focus areas and their current published development stages.",
};

function formatStage(stage: string): VentureStatus {
  const labels: Record<string, VentureStatus> = {
    concept: "Concept", planning: "Planning", in_development: "In Development",
    internal_testing: "Internal Testing", beta: "Beta", live: "Live", paused: "Paused", archived: "Archived",
  };
  return labels[stage] ?? "Planning";
}

async function getDirectoryVentures(): Promise<Venture[]> {
  const api = getServerApiBaseUrl();
  if (!api) return fallbackVentures;
  try {
    const response = await fetch(api + "/api/ventures", { next: { revalidate: 300 }, signal: AbortSignal.timeout(4000) });
    if (!response.ok) return fallbackVentures;
    const records = await response.json() as Array<{ slug: string; name: string; summary?: string; category?: string; stage?: string }>;
    const merged = new Map(fallbackVentures.map(item => [item.slug, item]));
    for (const record of records) {
      if (!record.slug || !record.name) continue;
      const fallback = merged.get(record.slug);
      merged.set(record.slug, {
        name: record.name,
        slug: record.slug,
        category: record.category || fallback?.category || "Other",
        description: record.summary || fallback?.description || "R-Alpha venture initiative.",
        status: formatStage(record.stage || "planning"),
        detail: fallback?.detail || "A venture in the R-Alpha ecosystem. Its published stage is shown above.",
      });
    }
    return [...merged.values()].sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return fallbackVentures;
  }
}

export default async function VenturesPage() {
  const items = await getDirectoryVentures();
  return <main className="profile-shell ventures-index-page">
    <Link href="/" className="profile-back">← Back to R-Alpha</Link>
    <div className="profile-kicker">R-ALPHA · VENTURE DIRECTORY</div>
    <h1>Ideas with a direction.</h1>
    <p className="profile-intro">Explore the independent initiatives across the R-Alpha ecosystem. Each venture has its own purpose, profile and development path. Search by name or focus area, or filter by its current published status.</p>
    <VentureDirectory items={items} />
  </main>;
}
