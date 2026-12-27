import { headers } from "next/headers";
import PulseClient from "./pulse-client";

export const dynamic = "force-dynamic";

type FeedResponse = {
  stories: Array<{
    id: string;
    title: string;
    summary: string;
    url: string;
    imageUrl?: string | null;
    source: string;
    category: string;
    publishedAt: string | null;
  }>;
  games?: Array<{ slug: string; title: string; summary?: string; body?: string; source_url?: string | null; published_at?: string | null }>;
  updatedAt: string;
  sourcesAvailable: number;
  sourcesChecked: number;
};

const emptyFeed: FeedResponse = {
  stories: [],
  games: [],
  updatedAt: new Date(0).toISOString(),
  sourcesAvailable: 0,
  sourcesChecked: 10,
};

export default async function PulsePage() {
  const incoming = await headers();
  const host = (incoming.get("x-forwarded-host") || incoming.get("host") || "").split(",")[0].trim();
  const protocol = (incoming.get("x-forwarded-proto") || "https").split(",")[0].trim();
  const origin = host ? protocol + "://" + host : "https://r-alpha-global-website.vercel.app";
  let initialData = emptyFeed;

  try {
    const response = await fetch(origin + "/api/pulse", {
      cache: "no-store",
      headers: { "x-pulse-render": "server" },
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) throw new Error("Pulse feed returned HTTP " + response.status);
    initialData = await response.json() as FeedResponse;
  } catch {
    // The client performs a fresh retry if the first server-side feed request is unavailable.
  }

  return <PulseClient initialData={initialData} />;
}
