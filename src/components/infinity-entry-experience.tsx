"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function InfinityEntryExperience() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [entering, setEntering] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  useEffect(() => {
    setLastPathname(pathname);
    setVisible(true);
    setEntering(false);

    // Every page visit begins with the same exact Unicode infinity glyph.
    const start = window.setTimeout(() => setEntering(true), 40);
    const finish = window.setTimeout(() => setVisible(false), 2200);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(finish);
    };
  }, [pathname]);

  // Render the overlay immediately on a route change, before the effect runs.\n  if (!visible && pathname === lastPathname) return null;

  return (
    <div
      className={entering ? "infinity-entry is-entering" : "infinity-entry"}
      role="status"
      aria-label="R-Alpha infinity introduction"
    >
      <div className="infinity-entry-stars" aria-hidden="true" />
      <div className="infinity-entry-nebula" aria-hidden="true" />
      <div className="infinity-entry-core">
        <span className="infinity-entry-symbol" role="img" aria-label="Infinity">♾️</span>
        <span className="infinity-entry-wordmark">R-ALPHA</span>
        <span className="infinity-entry-prompt">ENGINEERING TOMORROW · CREATING POSSIBILITIES</span>
      </div>
      <span className="infinity-entry-caption">INNOVATE · BUILD · GROW</span>
    </div>
  );
}
