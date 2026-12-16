"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "ralpha-universe-enabled";
const EVENT_NAME = "ralpha-universe-mode-change";

export default function UniverseToggle() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    let initial = true;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved !== null) initial = saved === "true";
    } catch {
      // Keep the default enabled state when storage is unavailable.
    }
    setEnabled(initial);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: initial }));
    const sync = (event: Event) => {
      const next = Boolean((event as CustomEvent<boolean>).detail);
      setEnabled(next);
    };
    window.addEventListener(EVENT_NAME, sync);
    return () => window.removeEventListener(EVENT_NAME, sync);
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // The control still works for the current page when storage is blocked.
    }
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  };

  return (
    <button
      className="global-universe-toggle"
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Universe ON. Turn universe effects off" : "Universe OFF. Turn universe effects on"}
      title="Show or hide the universe background"
    >
      <span className="global-universe-indicator" aria-hidden="true" />
      <span>Universe</span>
      <strong>{enabled ? "ON" : "OFF"}</strong>
    </button>
  );
}
