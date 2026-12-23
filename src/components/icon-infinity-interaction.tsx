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
      // Some touch browsers and synthetic pointer events omit coordinates.
      const hit = document.elementFromPoint(x, y);
      const target = hit instanceof Element ? hit : eventTarget instanceof Element ? eventTarget : null;
      return target?.closest("svg") as SVGElement | null;
    };

    // Track the pointer continuously. This also catches icons whose children
    // receive the event and avoids relying on a one-time hover transition.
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
      if (event.pointerType !== "touch") return;
      const icon = iconAt(event.clientX, event.clientY, event.target);
      if (!icon) return;
      window.clearTimeout(touchTimer);
      show(icon);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !activeIcon) return;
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
