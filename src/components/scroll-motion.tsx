"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type MotionMode =
  | "parallax" | "fade-slide" | "scrollytelling" | "horizontal" | "pinned"
  | "stacked" | "zoom-reveal" | "marquee" | "card-lift" | "underline"
  | "magnetic" | "tilt" | "spotlight" | "image-reveal" | "ripple"
  | "split-text" | "typewriter" | "glitch" | "counter" | "preloader"
  | "off" | "curtain" | "svg-draw" | "glass" | "neumorphism" | "clay" | "blobs"
  | "aurora" | "accordion" | "lightbox" | "micro";

const modes: MotionMode[] = [\n  "off",
  "parallax", "fade-slide", "scrollytelling", "horizontal", "pinned", "stacked",
  "zoom-reveal", "marquee", "card-lift", "underline", "magnetic", "tilt",
  "spotlight", "image-reveal", "ripple", "split-text", "typewriter", "glitch",
  "counter", "preloader", "curtain", "svg-draw", "glass", "neumorphism",
  "clay", "blobs", "aurora", "accordion", "lightbox", "micro",
];

const revealSelector = [
  "#main-content section", "#main-content .profile-shell", "#main-content .admin-card",
  "#main-content .software-grid article", "#main-content .signal-grid article",
  "#main-content .venture", "#main-content .profile-focus-grid article",
].join(",");

export default function ScrollMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let mode: MotionMode = "fade-slide";
    const stored = window.localStorage.getItem("ralpha-motion-mode") as MotionMode | null;
    if (stored && modes.includes(stored)) mode = stored;
    root.dataset.motion = mode;

    const targets = Array.from(document.querySelectorAll<HTMLElement>(revealSelector));
    const revealObserver = !reduced && "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("motion-visible");
              revealObserver?.unobserve(entry.target);
            }
          });
        }, { threshold: 0.1, rootMargin: "0px 0px -32px 0px" })
      : null;

    targets.forEach((target, index) => {
      target.classList.remove("motion-visible");
      target.classList.add("motion-reveal");
      target.style.setProperty("--motion-order", String(index % 5));
      if (reduced || mode === "off" || !revealObserver || !["fade-slide", "scrollytelling", "zoom-reveal", "split-text"].includes(mode)) {
        target.classList.add("motion-visible");
      } else {
        revealObserver.observe(target);
      }
    });

    const parallaxTargets = Array.from(document.querySelectorAll<HTMLElement>(
      "#main-content [data-parallax], #main-content .hero-visual, #main-content .hero-grid"
    ));
    const tiltTargets = Array.from(document.querySelectorAll<HTMLElement>(
      "#main-content [data-motion-tilt], #main-content .venture, #main-content .software-grid article, #main-content .profile-focus-grid article"
    ));
    const magneticTargets = Array.from(document.querySelectorAll<HTMLElement>(
      "#main-content [data-magnetic], #main-content .primary, #main-content .nav-cta, #main-content .global-cta"
    ));
    const spotlightTargets = Array.from(document.querySelectorAll<HTMLElement>(
      "#main-content [data-spotlight], #main-content .venture, #main-content .software-grid article"
    ));

    const setMode = (next: MotionMode) => {
      if (!modes.includes(next)) return;
      mode = next;
      root.dataset.motion = next;
      window.localStorage.setItem("ralpha-motion-mode", next);
      targets.forEach((target) => {
        target.classList.remove("motion-visible");
        if (["fade-slide", "scrollytelling", "zoom-reveal", "split-text"].includes(next) && !reduced && revealObserver) {
          revealObserver.observe(target);
        } else {
          target.classList.add("motion-visible");
        }
      });
      onPointerLeave();
      if (next === "counter") animateCounters();
      if (next === "svg-draw") drawSvg();
      updateScroll();
    };

    const onModeChange = (event: Event) => {
      const next = (event as CustomEvent<MotionMode>).detail;
      setMode(next);
    };

    let frame = 0;
    const updateScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (reduced || mode === "off") return;
        const viewport = Math.max(1, window.innerHeight);
        if (mode === "parallax" || mode === "scrollytelling" || mode === "zoom-reveal") {
          parallaxTargets.forEach((element) => {
            const rect = element.getBoundingClientRect();
            const progress = (viewport - rect.top) / (viewport + rect.height);
            const bounded = Math.max(-1, Math.min(1, (progress - 0.5) * 2));
            element.style.setProperty("--scroll-progress", String(Math.max(0, Math.min(1, progress))));
            element.style.setProperty("--parallax-y", `${bounded * (element.hasAttribute("data-parallax") ? 34 : 14)}px`);
          });
        }
        if (mode === "zoom-reveal") {
          targets.forEach((element) => {
            const rect = element.getBoundingClientRect();
            const progress = Math.max(0, Math.min(1, 1 - Math.abs(rect.top + rect.height / 2 - viewport / 2) / viewport));
            element.style.setProperty("--scroll-zoom", String(0.94 + progress * 0.06));
          });
        }
        if (mode === "horizontal" || mode === "pinned") {
          document.querySelectorAll<HTMLElement>("[data-motion-horizontal], .motion-horizontal-track").forEach((track) => {
            const host = track.parentElement;
            if (!host) return;
            const rect = host.getBoundingClientRect();
            const progress = Math.max(0, Math.min(1, (viewport - rect.top) / (viewport + rect.height)));
            track.style.setProperty("--horizontal-progress", String(progress));
          });
        }
      });
    };

    const pointerMove = (event: PointerEvent) => {
      if (reduced || event.pointerType === "touch") return;
      const target = event.target instanceof Element ? event.target : null;
      if (mode === "magnetic") {
        magneticTargets.forEach((element) => {
          const rect = element.getBoundingClientRect();
          const x = event.clientX - (rect.left + rect.width / 2);
          const y = event.clientY - (rect.top + rect.height / 2);
          const inside = Math.abs(x) < rect.width * 0.9 && Math.abs(y) < rect.height * 1.2;
          element.style.setProperty("--magnetic-x", inside ? `${x * 0.16}px` : "0px");
          element.style.setProperty("--magnetic-y", inside ? `${y * 0.16}px` : "0px");
        });
      }
      if (mode === "tilt" || mode === "spotlight") {
        const active = target?.closest<HTMLElement>("[data-motion-tilt], .venture, .software-grid article, .profile-focus-grid article");
        if (active && mode === "tilt") {
          const rect = active.getBoundingClientRect();
          const x = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const y = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          active.style.setProperty("--tilt-x", `${-y * 9}deg`);
          active.style.setProperty("--tilt-y", `${x * 11}deg`);
        }
        if (mode === "spotlight") {
          const activeSpot = target?.closest<HTMLElement>("[data-spotlight], .venture, .software-grid article");
          spotlightTargets.forEach((element) => {
            if (element !== activeSpot) element.classList.remove("motion-spotlight-active");
          });
          if (activeSpot) {
            const rect = activeSpot.getBoundingClientRect();
            activeSpot.classList.add("motion-spotlight-active");
            activeSpot.style.setProperty("--spotlight-x", `${event.clientX - rect.left}px`);
            activeSpot.style.setProperty("--spotlight-y", `${event.clientY - rect.top}px`);
          }
        }
      }
    };

    const onClick = (event: MouseEvent) => {
      if (reduced || mode !== "ripple") return;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("button, a, [role='button']") : null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--ripple-x", `${event.clientX - rect.left}px`);
      target.style.setProperty("--ripple-y", `${event.clientY - rect.top}px`);
      target.classList.remove("motion-ripple-active");
      void target.offsetWidth;
      target.classList.add("motion-ripple-active");
      window.setTimeout(() => target.classList.remove("motion-ripple-active"), 650);
    };

    const onPointerLeave = () => {
      [...magneticTargets, ...tiltTargets].forEach((element) => {
        element.style.removeProperty("--magnetic-x");
        element.style.removeProperty("--magnetic-y");
        element.style.removeProperty("--tilt-x");
        element.style.removeProperty("--tilt-y");
      });
      spotlightTargets.forEach((element) => element.classList.remove("motion-spotlight-active"));
    };

    const animateCounters = () => {
      if (mode !== "counter" || reduced) return;
      document.querySelectorAll<HTMLElement>("[data-count], [data-counter]").forEach((element) => {
        if (element.dataset.counterDone === "true") return;
        const targetValue = Number(element.dataset.count ?? element.dataset.counter);
        if (!Number.isFinite(targetValue)) return;
        element.dataset.counterDone = "true";
        const duration = 1100;
        const start = performance.now();
        const prefix = element.dataset.prefix ?? "";
        const suffix = element.dataset.suffix ?? "";
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          element.textContent = `${prefix}${Math.round(targetValue * eased).toLocaleString()}${suffix}`;
          if (progress < 1) window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
      });
    };

    const drawSvg = () => {
      if (mode !== "svg-draw" || reduced) return;
      document.querySelectorAll<SVGGeometryElement>("#main-content svg path, #main-content svg line, #main-content svg circle, #main-content svg polyline").forEach((shape) => {
        try {
          const length = shape instanceof SVGPathElement ? shape.getTotalLength() : shape instanceof SVGCircleElement ? 2 * Math.PI * shape.r.baseVal.value : shape.getBoundingClientRect().width + shape.getBoundingClientRect().height;
          shape.style.strokeDasharray = String(length);
          shape.style.strokeDashoffset = String(length);
          shape.classList.add("motion-svg-draw");
        } catch { /* Ignore non-measurable SVG shapes. */ }
      });
    };

    const activateModeFeatures = () => {
      onPointerLeave();
      if (mode === "counter") animateCounters();
      if (mode === "svg-draw") drawSvg();
      updateScroll();
    };

    window.addEventListener("ralpha-motion-change", onModeChange);
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    document.addEventListener("pointermove", pointerMove, { passive: true });
    document.addEventListener("click", onClick);
    window.addEventListener("blur", onPointerLeave);
    activateModeFeatures();

    return () => {
      revealObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("ralpha-motion-change", onModeChange);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
      document.removeEventListener("pointermove", pointerMove);
      document.removeEventListener("click", onClick);
      window.removeEventListener("blur", onPointerLeave);
      targets.forEach((target) => {
        target.classList.remove("motion-reveal", "motion-visible");
        target.style.removeProperty("--motion-order");
        target.style.removeProperty("--scroll-progress");
        target.style.removeProperty("--parallax-y");
        target.style.removeProperty("--scroll-zoom");
      });
      [...magneticTargets, ...tiltTargets].forEach((element) => {
        ["--magnetic-x", "--magnetic-y", "--tilt-x", "--tilt-y"].forEach((property) => element.style.removeProperty(property));
      });
      spotlightTargets.forEach((element) => {
        element.classList.remove("motion-spotlight-active");
        element.style.removeProperty("--spotlight-x");
        element.style.removeProperty("--spotlight-y");
      });
    };
  }, [pathname]);

  return null;
}
