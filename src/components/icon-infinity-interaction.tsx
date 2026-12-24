"use client";

import { useEffect } from "react";

export default function IconInfinityInteraction() {
  useEffect(() => {
    const overlay = document.createElement("span");
    overlay.className = "icon-infinity-overlay";
    overlay.textContent = "∞";
    overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);

    let activeIcon: SVGElement | null = null;
    let touchTimer: number | undefined;

    const place = (icon: SVGElement) => {
      const rect = icon.getBoundingClientRect();
      overlay.style.left = `${rect.left + rect.width / 2}px`;
      overlay.style.top = `${rect.top + rect.height / 2}px`;
    };

    const show = (icon: SVGElement) => {
      const rect = icon.getBoundingClientRect();
      if (!rect.width || !rect.height || icon.closest("[aria-hidden='true'][width='0']")) return;
      if (activeIcon && activeIcon !== icon) activeIcon.removeAttribute("data-infinity-hovered");
      activeIcon = icon;
      icon.setAttribute("data-infinity-hovered", "true");
      place(icon);
      overlay.classList.add("is-visible");
    };

    const hide = () => {
      if (activeIcon) activeIcon.removeAttribute("data-infinity-hovered");
      activeIcon = null;
      overlay.classList.remove("is-visible");
    };

    const iconAt = (x: number, y: number, eventTarget?: EventTarget | null): SVGElement | null => {
      // Prefer the coordinate hit only when it actually resolves to an SVG.
      // Synthetic and touch events can report (0, 0) while targeting a real icon.
      const hit = document.elementFromPoint(x, y);
      const hitIcon = hit instanceof Element ? hit.closest("svg") : null;
      const eventIcon = eventTarget instanceof Element ? eventTarget.closest("svg") : null;
      const candidate = (hitIcon || eventIcon) as SVGElement | null;
      // Homepage destination cards render their own in-place infinity transition.
      // Keep the global floating overlay away from these marks so it cannot hide them.
      return candidate?.closest(".home-destination-mark") ? null : candidate;
    };

    // Track pointer movement continuously so the mark follows the icon under it.
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        if (activeIcon) {
          const icon = iconAt(event.clientX, event.clientY, event.target);
          if (icon) show(icon);
        }
        return;
      }
      const icon = iconAt(event.clientX, event.clientY, event.target);
      if (icon) show(icon);
      else if (activeIcon) hide();
    };

    const onPointerDown = (event: PointerEvent) => {
      // Playwright and some embedded webviews dispatch synthetic PointerEvents
      // with an empty pointerType. Accept those when the actual target is an SVG.
      if (event.pointerType && event.pointerType !== "touch") return;
      const icon = iconAt(event.clientX, event.clientY, event.target);
      if (!icon) return;
      window.clearTimeout(touchTimer);
      show(icon);
    };

    const onPointerUp = (event: PointerEvent) => {
      if ((event.pointerType && event.pointerType !== "touch") || !activeIcon) return;
      window.clearTimeout(touchTimer);
      touchTimer = window.setTimeout(hide, 900);
    };

    const onPointerCancel = () => {
      window.clearTimeout(touchTimer);
      hide();
    };

    const onScrollOrResize = () => {
      if (activeIcon?.isConnected) place(activeIcon);
      else hide();
    };

    document.addEventListener("pointermove", onPointerMove, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerup", onPointerUp, true);
    document.addEventListener("pointercancel", onPointerCancel, true);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);

    return () => {
      window.clearTimeout(touchTimer);
      document.removeEventListener("pointermove", onPointerMove, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerup", onPointerUp, true);
      document.removeEventListener("pointercancel", onPointerCancel, true);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
      if (activeIcon) activeIcon.removeAttribute("data-infinity-hovered");
      overlay.remove();
    };
  }, []);

  return null;
}
