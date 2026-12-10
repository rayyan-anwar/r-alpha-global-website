"use client";

import { useState } from "react";

export default function InfinityEntryExperience() {
  const [visible, setVisible] = useState(true);
  const [entering, setEntering] = useState(false);

  function enter() {
    if (entering) return;
    setEntering(true);
    // WebKit can occasionally omit animationend for a visibility-changing overlay.
    // Keep the intro from trapping visitors if that event is missed.
    window.setTimeout(() => setVisible(false), 2100);
  }

  if (!visible) return null;

  return (
    <div className={entering ? "infinity-entry is-entering" : "infinity-entry"} role="dialog" aria-modal="true" aria-label="Enter the R-Alpha universe" onAnimationEnd={(event) => { if (event.animationName === "infinity-entry-collapse") setVisible(false); }}>
      <div className="infinity-entry-stars" aria-hidden="true" />
      <div className="infinity-entry-nebula" aria-hidden="true" />
      <button className="infinity-entry-core" type="button" onClick={enter} disabled={entering}>
        <svg className="infinity-entry-symbol" viewBox="0 0 320 160" role="img" aria-label="Infinity symbol" focusable="false">
          <path d="M160 80 C125 25 95 25 65 80 C35 135 5 135 5 80 C5 25 35 25 65 80 C95 135 125 135 160 80 C195 25 225 25 255 80 C285 135 315 135 315 80 C315 25 285 25 255 80 C225 135 195 135 160 80" />
        </svg>
        <span className="infinity-entry-wordmark">R-ALPHA</span>
        <span className="infinity-entry-prompt">{entering ? "TRAVELLING THROUGH THE UNIVERSE" : "TAP THE INFINITY TO ENTER"}</span>
      </button>
      <span className="infinity-entry-caption">ENGINEERING TOMORROW · CREATING POSSIBILITIES</span>
    </div>
  );
}
