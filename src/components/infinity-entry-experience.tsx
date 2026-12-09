"use client";

import { useState } from "react";

export default function InfinityEntryExperience() {
  const [visible, setVisible] = useState(true);
  const [entering, setEntering] = useState(false);

  function enter() {
    if (entering) return;
    setEntering(true);
    window.setTimeout(() => setVisible(false), 1900);
  }

  if (!visible) return null;

  return (
    <div className={entering ? "infinity-entry is-entering" : "infinity-entry"} role="dialog" aria-modal="true" aria-label="Enter the R-Alpha universe">
      <div className="infinity-entry-stars" aria-hidden="true" />
      <div className="infinity-entry-nebula" aria-hidden="true" />
      <button className="infinity-entry-core" type="button" onClick={enter} disabled={entering} aria-label="Enter R-Alpha">
        <span className="infinity-entry-symbol" aria-hidden="true">∞</span>
        <span className="infinity-entry-wordmark">R-ALPHA</span>
        <span className="infinity-entry-prompt">{entering ? "TRAVELLING THROUGH THE UNIVERSE" : "TAP THE INFINITY TO ENTER"}</span>
      </button>
      <span className="infinity-entry-caption">ENGINEERING TOMORROW · CREATING POSSIBILITIES</span>
    </div>
  );
}
