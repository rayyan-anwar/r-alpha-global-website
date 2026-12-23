"use client";

import { useEffect } from "react";

export default function IconInfinityInteraction() {
  useEffect(() => {
    const overlay = document.createElement("span");
    overlay.className = "icon-infinity-overlay";
    overlay.textContent = "♾️";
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
      if (icon.closest("[aria-hidden='true'][width='0']")) return;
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

    const iconFrom = (target: EventTarget | null) =>
      target instanceof Element ? target.closest("svg") as SVGElement | null : null;

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const icon = iconFrom(event.target);
      if (icon) show(icon);
    };
    const onPointerOut = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const icon = iconFrom(event.target);
      if (icon && icon === activeIcon && (!event.relatedTarget || !icon.contains(event.relatedTarget as Node))) hide();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (activeIcon) place(activeIcon);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      const icon = iconFrom(event.target);
      if (!icon) return;
      window.clearTimeout(touchTimer);
      show(icon);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !activeIcon) return;
      window.clearTimeout(touchTimer);
      touchTimer = window.setTimeout(hide, 520);
    };
    const onPointerCancel = () => {
      window.clearTimeout(touchTimer);
      hide();
    };

    document.addEventListener("pointerover", onPointerOver, true);
    document.addEventListener("pointerout", onPointerOut, true);
    document.addEventListener("pointermove", onPointerMove, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerup", onPointerUp, true);
    document.addEventListener("pointercancel", onPointerCancel, true);

    return () => {
      window.clearTimeout(touchTimer);
      document.removeEventListener("pointerover", onPointerOver, true);
      document.removeEventListener("pointerout", onPointerOut, true);
      document.removeEventListener("pointermove", onPointerMove, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerup", onPointerUp, true);
      document.removeEventListener("pointercancel", onPointerCancel, true);
      overlay.remove();
    };
  }, []);

  return null;
}
