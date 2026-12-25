import type { Metadata } from "next";
import Link from "next/link";
import VentureDirectory from "@/components/venture-directory";
import { getDirectoryVentures } from "@/lib/public-ventures";

export const metadata: Metadata = {
  title: "Explore Ventures",
  description: "Explore R-Alpha ventures, their focus areas and their current published development stages.",
};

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
