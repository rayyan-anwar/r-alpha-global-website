"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bell, X } from "lucide-react";

type DailySignal = {
  title: string;
  summary: string;
  href: string;
  source: string;
  publishedAt: string | null;
};

type PulseResponse = {
  announcements?: Array<{ title: string; summary?: string; source_url?: string | null; published_at?: string | null; slug: string }>;
  stories?: Array<{ title: string; summary?: string; url: string; source: string; publishedAt?: string | null }>;
};

const fallback: DailySignal = {
  title: "Your daily window into technology, research and R-Alpha progress.",
  summary: "Explore the latest verified updates, technology stories and venture developments.",
  href: "/updates",
  source: "R-ALPHA DAILY",
  publishedAt: null,
};

function safeHref(value: string | null | undefined, fallbackHref: string) {
  if (!value) return fallbackHref;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : fallbackHref;
  } catch {
    return fallbackHref;
  }
}

export default function DailyNotification() {
  const [signal, setSignal] = useState<DailySignal>(fallback);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/pulse", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json() as PulseResponse;
        const announcement = data.announcements?.[0];
        if (announcement?.title) {
          if (active) setSignal({
            title: announcement.title,
            summary: announcement.summary || "Read the latest announcement from R-Alpha.",
            href: safeHref(announcement.source_url, "/updates"),
            source: "R-ALPHA ANNOUNCEMENT",
            publishedAt: announcement.published_at || null,
          });
          return;
        }
        const story = data.stories?.[0];
        if (story?.title && active) {
          setSignal({
            title: story.title,
            summary: story.summary || "Open the latest story in R-Alpha Pulse.",
            href: safeHref(story.url, "/pulse"),
            source: story.source ? `R-ALPHA PULSE · ${story.source}` : "R-ALPHA PULSE",
            publishedAt: story.publishedAt || null,
          });
        }
      } catch {
        // Keep the useful Updates fallback visible when live feeds are unavailable.
      }
    };
    void refresh();
    const interval = window.setInterval(() => { void refresh(); }, 30 * 60 * 1000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);

  if (dismissed) return null;
  const external = signal.href.startsWith("http");
  const dateLabel = signal.publishedAt
    ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(signal.publishedAt))
    : new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date());

  return (
    <aside className="daily-notification" aria-label="Daily R-Alpha notification" aria-live="polite">
      <span className="daily-notification-icon" aria-hidden="true"><Bell size={17} /></span>
      <div className="daily-notification-copy">
        <div className="daily-notification-meta"><span>{signal.source}</span><i /> <time>{dateLabel}</time></div>
        <strong>{signal.title}</strong>
        <p>{signal.summary}</p>
      </div>
      {external
        ? <a className="daily-notification-link" href={signal.href} target="_blank" rel="noopener noreferrer">Read update <ArrowUpRight size={15} /></a>
        : <Link className="daily-notification-link" href={signal.href}>Read update <ArrowUpRight size={15} /></Link>}
      <button className="daily-notification-dismiss" type="button" aria-label="Dismiss daily notification" onClick={() => setDismissed(true)}><X size={16} /></button>
    </aside>
  );
}
