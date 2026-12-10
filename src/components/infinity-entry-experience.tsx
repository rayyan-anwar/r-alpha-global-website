"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function InfinityEntryExperience() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    setVisible(true);
    setEntering(false);
  }, [pathname]);

  function enterSite() {
    if (entering) return;
    setEntering(true);
    window.setTimeout(() => setVisible(false), 850);
  }

  if (!visible) return null;

  return (
    <div className={entering ? "infinity-entry is-entering" : "infinity-entry"} aria-label="R-Alpha welcome screen">
      <div className="infinity-entry-stars" aria-hidden="true" />
      <div className="infinity-entry-nebula" aria-hidden="true" />
      <button
        type="button"
        className="infinity-entry-core"
        onClick={enterSite}
        aria-label="♾️ R-ALPHA TAP OR CLICK TO ENTER"
        disabled={entering}
      >
        <span className="infinity-entry-symbol" role="img" aria-label="Infinity">♾️</span>
        <span className="infinity-entry-wordmark">R-ALPHA</span>
        <span className="infinity-entry-prompt">TAP OR CLICK TO ENTER</span>
      </button>
      <span className="infinity-entry-caption">INNOVATE · BUILD · GROW</span>
    </div>
  );
}
