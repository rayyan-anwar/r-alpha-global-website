"use client";

import type { ReactNode } from "react";

export function PageSkeleton({ label = "Loading page" }: { label?: string }) {
  return (
    <main className="profile-shell async-page-skeleton" aria-label={label} aria-busy="true">
      <span className="skeleton-line skeleton-kicker" />
      <span className="skeleton-line skeleton-title" />
      <span className="skeleton-line skeleton-intro" />
      <span className="skeleton-line skeleton-intro skeleton-intro-short" />
      <div className="skeleton-card-grid" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => <div className="skeleton-card" key={index}><span /><span /><span /></div>)}
      </div>
      <span className="skeleton-sr-only">Loading content. Please wait.</span>
    </main>
  );
}

export function EmptyState({ title, description, icon, action }: { title: string; description: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <section className="ra-empty-state" role="status">
      {icon && <span className="ra-empty-state-icon" aria-hidden="true">{icon}</span>}
      <h2>{title}</h2>
      <p>{description}</p>
      {action && <div className="ra-empty-state-action">{action}</div>}
    </section>
  );
}
