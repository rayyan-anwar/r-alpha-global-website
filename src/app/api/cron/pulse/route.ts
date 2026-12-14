import { revalidatePath } from "next/cache";

export const runtime = "nodejs";
export const maxDuration = 60;

// This route is private: Vercel Schedules is its only configured trigger.
export async function POST() {
  const deploymentUrl = process.env.VERCEL_URL;
  if (!deploymentUrl) {
    return Response.json({ ok: false, error: "Missing VERCEL_URL" }, { status: 500 });
  }

  revalidatePath("/api/pulse");

  const response = await fetch(`https://${deploymentUrl}/api/pulse`, {
    cache: "no-store",
    headers: { "x-pulse-refresh": "scheduled" },
    signal: AbortSignal.timeout(50_000),
  });

  if (!response.ok) {
    throw new Error(`Pulse refresh failed with HTTP ${response.status}`);
  }

  const feed = await response.json() as {
    stories?: unknown[];
    updatedAt?: string;
    sourcesAvailable?: number;
    sourcesChecked?: number;
  };

  console.info("Pulse background refresh completed", {
    updatedAt: feed.updatedAt,
    stories: feed.stories?.length ?? 0,
    sourcesAvailable: feed.sourcesAvailable,
    sourcesChecked: feed.sourcesChecked,
  });

  return Response.json({
    ok: true,
    updatedAt: feed.updatedAt,
    stories: feed.stories?.length ?? 0,
    sourcesAvailable: feed.sourcesAvailable,
    sourcesChecked: feed.sourcesChecked,
  });
}
