import { ventures as fallbackVentures, type Venture, type VentureStatus } from "@/lib/ventures";
import { getServerApiBaseUrl } from "@/lib/server-api";

type PublicVentureRecord = {
  slug: string;
  name: string;
  summary?: string | null;
  category?: string | null;
  stage?: string | null;
};

function formatStage(stage: string): VentureStatus {
  const labels: Record<string, VentureStatus> = {
    concept: "Concept",
    planning: "Planning",
    in_development: "In Development",
    internal_testing: "Internal Testing",
    beta: "Beta",
    live: "Live",
    paused: "Paused",
    archived: "Archived",
  };
  return labels[stage] ?? "Planning";
}

/** Use published admin-managed venture records, retaining safe fallback copy for unseeded ventures. */
export async function getDirectoryVentures(): Promise<Venture[]> {
  const api = getServerApiBaseUrl();
  if (!api) return fallbackVentures;

  try {
    const response = await fetch(api + "/api/ventures", {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return fallbackVentures;

    const records = await response.json() as PublicVentureRecord[];
    const merged = new Map(fallbackVentures.map((item) => [item.slug, item]));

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
