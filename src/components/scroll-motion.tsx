"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll(
      "#main-content section, #main-content .profile-shell, #main-content .admin-card, #main-content .software-grid article, #main-content .signal-grid article"
    );
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("motion-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("motion-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    targets.forEach((target, index) => {
      target.classList.add("motion-reveal");
      (target as HTMLElement).style.setProperty("--motion-order", String(index % 5));
      observer.observe(target);
    });

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
