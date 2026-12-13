"use client";

import { useEffect, useState } from "react";

type CursorStyle = "system" | "infinity" | "dot" | "ring" | "glow" | "magnetic" | "crosshair" | "trail";

const styles: CursorStyle[] = ["system", "infinity", "dot", "ring", "glow", "magnetic", "crosshair", "trail"];

export default function CursorStudio() {
  const [style, setStyle] = useState<CursorStyle>("system");

  useEffect(() => {
    const apply = (value: string) => {
      const next = styles.includes(value as CursorStyle) ? value as CursorStyle : "system";
      setStyle(next);
      document.documentElement.dataset.cursor = next;
    };
    apply(window.localStorage.getItem("ralpha-cursor-style") || "system");
    const onChange = (event: Event) => apply((event as CustomEvent<string>).detail);
    window.addEventListener("ralpha-cursor-change", onChange);
    return () => window.removeEventListener("ralpha-cursor-change", onChange);
  }, []);

  useEffect(() => {
    if (style === "system") return;
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    const cursor = document.createElement("div");
    cursor.className = "ralpha-custom-cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.dataset.style = style;
    document.body.append(cursor);

    let x = -100, y = -100, frame = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        frame = 0;
      });
    };
    const hide = () => cursor.classList.add("is-hidden");
    const show = () => cursor.classList.remove("is-hidden");
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    document.addEventListener("pointerenter", show);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      document.removeEventListener("pointerenter", show);
      if (frame) window.cancelAnimationFrame(frame);
      cursor.remove();
    };
  }, [style]);

  return null;
}
