"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { WebGLRenderer } from "three";

export default function ThreeDPageAtmosphere() {
  const pathname = usePathname();
  const hostRef = useRef<HTMLDivElement>(null);
  const isHomeOrAdmin = pathname === "/" || pathname.startsWith("/admin");

  useEffect(() => {
    if (isHomeOrAdmin) return;
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let frame = 0;
    let cleanup: (() => void) | undefined;

    void import("three").then((THREE) => {
      if (disposed) return;
      let renderer: WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
      } catch {
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
      camera.position.set(0, 0, 8);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute("aria-hidden", "true");
      host.appendChild(renderer.domElement);

      const group = new THREE.Group();
      scene.add(group);
      const material = new THREE.MeshBasicMaterial({ color: 0x668dbb, wireframe: true, transparent: true, opacity: 0.42 });
      const form = new THREE.Mesh(new THREE.TorusKnotGeometry(1.3, 0.32, 110, 8, 2, 5), material);
      group.add(form);

      const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xc8a96a, transparent: true, opacity: 0.42 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.008, 6, 140), ringMaterial);
      ring.rotation.set(0.9, 0.35, 0.5);
      group.add(ring);

      const resize = () => {
        const width = Math.max(1, host.clientWidth);
        const height = Math.max(1, host.clientHeight);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(host);
      resize();

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const render = () => {
        frame = window.requestAnimationFrame(render);
        if (!reducedMotion) {
          group.rotation.y += 0.0015;
          group.rotation.x = Math.sin(performance.now() * 0.00018) * 0.12;
          ring.rotation.z += 0.0007;
        }
        renderer.render(scene, camera);
      };
      render();

      cleanup = () => {
        window.cancelAnimationFrame(frame);
        observer.disconnect();
        form.geometry.dispose();
        material.dispose();
        ring.geometry.dispose();
        ringMaterial.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }).catch(() => undefined);

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [isHomeOrAdmin, pathname]);

  if (isHomeOrAdmin) return null;
  return <div ref={hostRef} className="three-d-page-atmosphere" aria-hidden="true" />;
}
