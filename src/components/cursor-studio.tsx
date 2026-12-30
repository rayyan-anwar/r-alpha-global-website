"use client";

import { useEffect, useState } from "react";

type CursorStyle = "system" | "infinity" | "dot" | "ring" | "glow" | "magnetic" | "crosshair" | "trail";
const styles: CursorStyle[] = ["system", "infinity", "dot", "ring", "glow", "magnetic", "crosshair", "trail"];

export default function CursorStudio() {
  const [style, setStyle] = useState<CursorStyle>("system");

  useEffect(() => {
    const apply = (value: string) => {
      const next = styles.includes(value as CursorStyle) ? (value as CursorStyle) : "system";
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
    if (reducedMotion.matches) return;

    if (!finePointer.matches) {
      const tapCursor = document.createElement("div");
      tapCursor.className = "ralpha-touch-cursor";
      tapCursor.dataset.style = style;
      tapCursor.setAttribute("aria-hidden", "true");
      document.body.append(tapCursor);
      let hideTimer = 0;
      const showTap = (event: PointerEvent) => {
        if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
        tapCursor.style.transform = "translate3d(" + event.clientX + "px, " + event.clientY + "px, 0) translate(-50%, -50%)";
        tapCursor.classList.remove("is-active");
        void tapCursor.offsetWidth;
        tapCursor.classList.add("is-active");
        if (hideTimer) window.clearTimeout(hideTimer);
        hideTimer = window.setTimeout(() => tapCursor.classList.remove("is-active"), 1800);
      };
      document.addEventListener("pointerdown", showTap, { passive: true, capture: true });
      return () => {
        document.removeEventListener("pointerdown", showTap, true);
        if (hideTimer) window.clearTimeout(hideTimer);
        tapCursor.remove();
      };
    }

    const cursor = document.createElement("div");
    cursor.className = "ralpha-custom-cursor";
    cursor.dataset.style = style;
    cursor.setAttribute("aria-hidden", "true");
    Object.assign(cursor.style, { position: "fixed", left: "0", top: "0", zIndex: "2147483647", pointerEvents: "none", visibility: "visible" });
    document.body.append(cursor);

    const cursorStyle = document.createElement("style");
    cursorStyle.dataset.ralphaCursor = "active";
    cursorStyle.textContent = [
      "@media (pointer: fine) and (prefers-reduced-motion: no-preference) {",
      "html[data-cursor-active=true], html[data-cursor-active=true] * { cursor: none !important; }",
      "}",
    ].join("\n");
    document.head.append(cursorStyle);

    let x = -100;
    let y = -100;
    let frame = 0;
    const updateHover = (target: EventTarget | null) => {
      const interactive = target instanceof Element && Boolean(target.closest("a, button, input, select, textarea, summary, [role=button], [data-cursor-hover]"));
      cursor.dataset.hovering = interactive ? "true" : "false";
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      updateHover(event.target);
      document.documentElement.dataset.cursorActive = "true";
      cursor.classList.add("is-visible");
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        cursor.style.transform = "translate3d(" + x + "px, " + y + "px, 0) translate(-50%, -50%)";
        frame = 0;
      });
    };
    const onPointerOver = (event: PointerEvent) => updateHover(event.target);
    const onPointerOut = (event: PointerEvent) => updateHover(event.relatedTarget);
    const hide = () => { cursor.classList.add("is-hidden"); delete document.documentElement.dataset.cursorActive; };
    const show = () => cursor.classList.remove("is-hidden");

    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    window.addEventListener("blur", hide);
    window.addEventListener("focus", show);

    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", hide);
      window.removeEventListener("focus", show);
      if (frame) window.cancelAnimationFrame(frame);
      delete document.documentElement.dataset.cursorActive;
      cursor.remove();
      cursorStyle.remove();
    };
  }, [style]);

  return null;
}