"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type MotionMode =
  | "off" | "parallax" | "fade-slide" | "scrollytelling" | "horizontal" | "pinned"
  | "stacked" | "zoom-reveal" | "marquee" | "card-lift" | "underline"
  | "magnetic" | "tilt" | "spotlight" | "image-reveal" | "ripple"
  | "split-text" | "typewriter" | "glitch" | "counter" | "preloader"
  | "curtain" | "svg-draw" | "glass" | "neumorphism" | "clay" | "blobs"
  | "aurora" | "accordion" | "lightbox" | "micro"
  | "logo-cutout" | "letter-grid" | "portfolio-zoom" | "counter-preloader"
  | "rapid-image" | "curtain-reveal" | "cinematic-video";

const modes: MotionMode[] = [
  "off", "parallax", "fade-slide", "scrollytelling", "horizontal", "pinned",
  "stacked", "zoom-reveal", "marquee", "card-lift", "underline", "magnetic",
  "tilt", "spotlight", "image-reveal", "ripple", "split-text", "typewriter",
  "glitch", "counter", "preloader", "curtain", "svg-draw", "glass",
  "neumorphism", "clay", "blobs", "aurora", "accordion", "lightbox", "micro",
  "logo-cutout", "letter-grid", "portfolio-zoom", "counter-preloader",
  "rapid-image", "curtain-reveal", "cinematic-video",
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
    const stored = window.localStorage.getItem("ralpha-motion-mode") as MotionMode | null;
    let mode: MotionMode = stored && modes.includes(stored) ? stored : "off";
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
      target.classList.add("motion-reveal");
      target.style.setProperty("--motion-order", String(index % 6));
      if (reduced || mode === "off" || !revealObserver || !["fade-slide", "scrollytelling", "zoom-reveal", "split-text"].includes(mode)) {
        target.classList.add("motion-visible");
      } else {
        revealObserver.observe(target);
      }
    });

    const parallaxTargets = Array.from(document.querySelectorAll<HTMLElement>(
      "#main-content [data-parallax], #main-content .hero-visual, #main-content .hero-grid, #main-content .orbit"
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
    const horizontalTracks = Array.from(document.querySelectorAll<HTMLElement>(
      "#main-content [data-motion-horizontal], #main-content .motion-horizontal-track"
    ));
    const counterTargets = Array.from(document.querySelectorAll<HTMLElement>(
      "#main-content [data-count], #main-content [data-counter]"
    ));

    let frame = 0;
    let curtainTimer = 0;
    let activeLightbox: HTMLDivElement | null = null;
    let previousBodyOverflow = "";
    const savedCounterText = new WeakMap<HTMLElement, string>();
    const splitOriginalNodes = new WeakMap<HTMLElement, Node[]>();
    const splitElements: HTMLElement[] = [];

    const onPointerLeave = () => {
      [...magneticTargets, ...tiltTargets].forEach((element) => {
        ["--magnetic-x", "--magnetic-y", "--tilt-x", "--tilt-y"].forEach((property) => element.style.removeProperty(property));
      });
      spotlightTargets.forEach((element) => element.classList.remove("motion-spotlight-active"));
    };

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
        if (mode === "zoom-reveal" || mode === "portfolio-zoom") {
          targets.forEach((element) => {
            const rect = element.getBoundingClientRect();
            const progress = Math.max(0, Math.min(1, 1 - Math.abs(rect.top + rect.height / 2 - viewport / 2) / viewport));
            element.style.setProperty("--scroll-zoom", String(0.92 + progress * 0.08));
          });
        }
        if (mode === "horizontal" || mode === "pinned") {
          horizontalTracks.forEach((track) => {
            const host = track.parentElement;
            if (!host) return;
            const rect = host.getBoundingClientRect();
            const progress = Math.max(0, Math.min(1, (viewport - rect.top) / (viewport + rect.height)));
            const overflow = Math.max(0, track.scrollWidth - host.clientWidth);
            track.style.setProperty("--horizontal-shift", `${-progress * overflow}px`);
          });
        }
      });
    };

    const animateCounters = () => {
      if (mode !== "counter" || reduced) return;
      counterTargets.forEach((element) => {
        const raw = element.dataset.count ?? element.dataset.counter;
        const value = Number(raw);
        if (!Number.isFinite(value)) return;
        if (!savedCounterText.has(element)) savedCounterText.set(element, element.textContent ?? "");
        const duration = 1150;
        const start = performance.now();
        const prefix = element.dataset.prefix ?? "";
        const suffix = element.dataset.suffix ?? "";
        const tick = (now: number) => {
          if (mode !== "counter" || !element.isConnected) return;
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          element.textContent = `${prefix}${Math.round(value * eased).toLocaleString()}${suffix}`;
          if (progress < 1) window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
      });
    };

    const resetCounters = () => {
      counterTargets.forEach((element) => {
        const original = savedCounterText.get(element);
        if (original !== undefined) element.textContent = original;
      });
    };

    const applySplitText = () => {
      if ((mode !== "split-text" && mode !== "letter-grid") || reduced) return;
      document.querySelectorAll<HTMLElement>("#main-content h1, #main-content h2, #main-content [data-split-text]").forEach((element) => {
        if (element.dataset.motionSplitReady === "true") return;
        const originalNodes = Array.from(element.childNodes).map((node) => node.cloneNode(true));
        const originalText = element.textContent ?? "";
        splitOriginalNodes.set(element, originalNodes);
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        const textNodes: Text[] = [];
        while (walker.nextNode()) textNodes.push(walker.currentNode as Text);
        textNodes.forEach((node) => {
          const fragment = document.createDocumentFragment();
          Array.from(node.textContent ?? "").forEach((character, index) => {
            if (/\s/.test(character)) fragment.append(document.createTextNode(character));
            else {
              const span = document.createElement("span");
              span.className = mode === "letter-grid" ? "motion-grid-char" : "motion-split-char";
              span.style.setProperty("--char-index", String(index));
              span.textContent = character;
              fragment.append(span);
            }
          });
          node.replaceWith(fragment);
        });
        element.setAttribute("aria-label", originalText);
        element.dataset.motionSplitReady = "true";
        splitElements.push(element);
      });
    };

    const restoreSplitText = () => {
      splitElements.forEach((element) => {
        const originalNodes = splitOriginalNodes.get(element);
        if (originalNodes) element.replaceChildren(...originalNodes);
        element.removeAttribute("aria-label");
        delete element.dataset.motionSplitReady;
      });
      splitElements.length = 0;
    };

    const drawSvg = () => {
      if (mode !== "svg-draw" || reduced) return;
      document.querySelectorAll<SVGGeometryElement>("#main-content svg path, #main-content svg line, #main-content svg circle, #main-content svg polyline").forEach((shape) => {
        try {
          const length = shape instanceof SVGPathElement
            ? shape.getTotalLength()
            : shape instanceof SVGCircleElement
              ? 2 * Math.PI * shape.r.baseVal.value
              : shape.getBoundingClientRect().width + shape.getBoundingClientRect().height;
          shape.style.strokeDasharray = String(length);
          shape.style.strokeDashoffset = String(length);
          shape.classList.add("motion-svg-draw");
        } catch { /* Ignore SVG geometry that cannot be measured. */ }
      });
    };

    const runCurtain = () => {
      if ((mode !== "curtain" && mode !== "curtain-reveal") || reduced) return;
      document.body.classList.remove("motion-page-transition", "motion-curtain-reveal-active");
      void document.body.offsetWidth;
      document.body.classList.add("motion-page-transition", "motion-curtain-reveal-active");
      window.clearTimeout(curtainTimer);
      curtainTimer = window.setTimeout(() => document.body.classList.remove("motion-page-transition", "motion-curtain-reveal-active"), 1050);
    };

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
      if (next !== "split-text" && next !== "letter-grid") restoreSplitText();
      if (next === "split-text" || next === "letter-grid") applySplitText();
      if (next !== "counter" && next !== "counter-preloader") resetCounters();
      if (next === "counter" || next === "counter-preloader") animateCounters();
      const main = document.querySelector<HTMLElement>("#main-content");
      main?.classList.toggle("motion-logo-cutout", next === "logo-cutout");
      main?.classList.toggle("motion-portfolio-zoom", next === "portfolio-zoom");
      main?.classList.toggle("motion-rapid-image", next === "rapid-image");
      main?.classList.toggle("motion-cinematic-video", next === "cinematic-video");
      main?.classList.toggle("motion-counter-preloader", next === "counter-preloader");
      document.querySelectorAll<HTMLElement>("#main-content img").forEach((image, index) => {
        image.classList.toggle("motion-rapid-image-target", next === "rapid-image");
        image.style.setProperty("--rapid-image-order", String(index % 8));
      });
      document.querySelectorAll<HTMLElement>("#main-content video").forEach((video) => {
        video.classList.toggle("motion-cinematic-video-target", next === "cinematic-video");
      });
      if (next === "counter-preloader" && !reduced) {
        document.body.classList.remove("motion-counter-preloader-active");
        void document.body.offsetWidth;
        document.body.classList.add("motion-counter-preloader-active");
        window.setTimeout(() => document.body.classList.remove("motion-counter-preloader-active"), 920);
      }
      if (next === "svg-draw") drawSvg();
      if (next === "curtain" || next === "curtain-reveal") runCurtain();
      updateScroll();
    };

    const onModeChange = (event: Event) => setMode((event as CustomEvent<MotionMode>).detail);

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
        if (mode === "tilt") tiltTargets.forEach((element) => { if (element !== active) { element.style.removeProperty("--tilt-x"); element.style.removeProperty("--tilt-y"); } });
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

    const onPointerOver = (event: PointerEvent) => {
      if (reduced || mode !== "glitch") return;
      const element = event.target instanceof Element ? event.target.closest<HTMLElement>("#main-content h1, #main-content h2, #main-content [data-glitch]") : null;
      if (!element || element.dataset.scrambling === "true") return;
      element.dataset.scrambling = "true";
      const originalNodes = Array.from(element.childNodes).map((node) => node.cloneNode(true));
      const original = element.textContent ?? "";
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*";
      let iteration = 0;
      const tick = () => {
        if (!element.isConnected || mode !== "glitch") {
          element.replaceChildren(...originalNodes);
          delete element.dataset.scrambling;
          return;
        }
        const reveal = Math.floor((iteration / 12) * original.length);
        element.textContent = original.split("").map((char, index) => {
          if (char === " " || index < reveal) return char;
          return chars[Math.floor(Math.random() * chars.length)];
        }).join("");
        iteration += 1;
        if (iteration <= 12) window.setTimeout(tick, 35);
        else {
          element.replaceChildren(...originalNodes);
          delete element.dataset.scrambling;
        }
      };
      tick();
    };

    const closeLightbox = () => {
      if (!activeLightbox) return;
      activeLightbox.remove();
      activeLightbox = null;
      document.body.style.overflow = previousBodyOverflow;
    };

    const onClick = (event: MouseEvent) => {
      if (reduced) return;
      if (mode === "lightbox") {
        const image = event.target instanceof Element ? event.target.closest<HTMLImageElement>("#main-content img") : null;
        if (!image) return;
        event.preventDefault();
        closeLightbox();
        const overlay = document.createElement("div");
        overlay.className = "motion-lightbox-overlay";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-label", image.alt || "Image preview");
        const enlarged = image.cloneNode(true) as HTMLImageElement;
        enlarged.removeAttribute("width");
        enlarged.removeAttribute("height");
        const close = document.createElement("button");
        close.type = "button";
        close.className = "motion-lightbox-close";
        close.textContent = "Close";
        close.setAttribute("aria-label", "Close image preview");
        overlay.append(close, enlarged);
        overlay.addEventListener("click", (click) => {
          if (click.target === overlay || click.target === close) closeLightbox();
        });
        previousBodyOverflow = document.body.style.overflow;
        document.body.append(overlay);
        document.body.style.overflow = "hidden";
        activeLightbox = overlay;
        close.focus();
        return;
      }
      if (mode !== "ripple") return;
      const button = event.target instanceof Element ? event.target.closest<HTMLElement>("#main-content button, #main-content a, #main-content [role='button']") : null;
      if (!button) return;
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--ripple-x", `${event.clientX - rect.left}px`);
      button.style.setProperty("--ripple-y", `${event.clientY - rect.top}px`);
      button.classList.remove("motion-ripple-active");
      void button.offsetWidth;
      button.classList.add("motion-ripple-active");
      window.setTimeout(() => button.classList.remove("motion-ripple-active"), 650);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
    };

    const activateModeFeatures = () => {
      onPointerLeave();
      const main = document.querySelector<HTMLElement>("#main-content");
      main?.classList.toggle("motion-logo-cutout", mode === "logo-cutout");
      main?.classList.toggle("motion-portfolio-zoom", mode === "portfolio-zoom");
      main?.classList.toggle("motion-counter-preloader", mode === "counter-preloader");
      main?.classList.toggle("motion-rapid-image", mode === "rapid-image");
      main?.classList.toggle("motion-cinematic-video", mode === "cinematic-video");
      if (mode === "counter-preloader" && !reduced) {
        document.body.classList.remove("motion-counter-preloader-active");
        void document.body.offsetWidth;
        document.body.classList.add("motion-counter-preloader-active");
        window.setTimeout(() => document.body.classList.remove("motion-counter-preloader-active"), 920);
      }
      if (mode === "curtain-reveal") runCurtain();
      const imageTargets = Array.from(document.querySelectorAll<HTMLElement>("#main-content img"));
      imageTargets.forEach((image, index) => {
        image.classList.toggle("motion-rapid-image-target", mode === "rapid-image");
        image.style.setProperty("--rapid-image-order", String(index % 8));
      });
      const videoTargets = Array.from(document.querySelectorAll<HTMLElement>("#main-content video"));
      videoTargets.forEach((video) => video.classList.toggle("motion-cinematic-video-target", mode === "cinematic-video"));
      if (mode === "counter" || mode === "counter-preloader") animateCounters();
      if (mode === "split-text" || mode === "letter-grid") applySplitText();
      if (mode === "svg-draw") drawSvg();
      if (mode === "curtain" || mode === "curtain-reveal") runCurtain();
      updateScroll();
    };

    window.addEventListener("ralpha-motion-change", onModeChange);
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    document.addEventListener("pointermove", pointerMove, { passive: true });
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    activateModeFeatures();

    return () => {
      revealObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      window.clearTimeout(curtainTimer);
      closeLightbox();
      restoreSplitText();
      resetCounters();
      window.removeEventListener("ralpha-motion-change", onModeChange);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
      window.removeEventListener("blur", onPointerLeave);
      document.removeEventListener("pointermove", pointerMove);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("motion-page-transition", "motion-curtain-reveal-active", "motion-counter-preloader-active");
      targets.forEach((target) => {
        target.classList.remove("motion-reveal", "motion-visible");
        ["--motion-order", "--scroll-progress", "--parallax-y", "--scroll-zoom"].forEach((property) => target.style.removeProperty(property));
      });
      [...magneticTargets, ...tiltTargets].forEach((element) => {
        ["--magnetic-x", "--magnetic-y", "--tilt-x", "--tilt-y"].forEach((property) => element.style.removeProperty(property));
      });
      horizontalTracks.forEach((track) => track.style.removeProperty("--horizontal-shift"));
      spotlightTargets.forEach((element) => {
        element.classList.remove("motion-spotlight-active");
        element.style.removeProperty("--spotlight-x");
        element.style.removeProperty("--spotlight-y");
      });
      counterTargets.forEach((element) => {
        const original = savedCounterText.get(element);
        if (original !== undefined) element.textContent = original;
      });
    };
  }, [pathname]);

  return null;
}
