"use client";

import { useEffect } from "react";

const surfaces = [
  ".global-nav", ".nav", ".global-footer", ".theme-picker-panel",
  ".venture", ".home-destination", ".profile-focus-grid article", ".software-grid article", ".software-page-grid article",
  ".profile-focus-grid article", ".updates-roadmap-grid article",
  ".signal-grid article", ".contact-form", ".contact-method",
  ".admin-card", ".admin-panel", ".research-card", ".business-card",
  ".career-card", ".technology-card", ".innovation-card",
].join(",");

export default function LiquidGlassMotion() {
  useEffect(() => {
    let active: HTMLElement | null = null;

    function move(event: PointerEvent) {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(surfaces) : null;
      if (active && active !== target) {
        active.style.removeProperty("--liquid-x");
        active.style.removeProperty("--liquid-y");
      }
      active = target;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--liquid-x", `${((event.clientX - rect.left) / rect.width) * 100}%`);
      target.style.setProperty("--liquid-y", `${((event.clientY - rect.top) / rect.height) * 100}%`);
    }

    function clear() {
      active?.style.removeProperty("--liquid-x");
      active?.style.removeProperty("--liquid-y");
      active = null;
    }

    window.addEventListener("pointermove", move, { passive: true });
    function pointerOut(event: PointerEvent) {
      if (!event.relatedTarget) clear();
    }

    window.addEventListener("pointerout", pointerOut);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", pointerOut);
      window.removeEventListener("blur", clear);
      clear();
    };
  }, []);

  return null;
}
