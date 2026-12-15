"use client";

import { useEffect, useRef } from "react";
import type { WebGLRenderer } from "three";

export default function ThreeDPageAtmosphere() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let frame = 0;
    let renderer: WebGLRenderer | undefined;
    let observer: ResizeObserver | undefined;
    let enabled = true;

    void import("three").then((THREE) => {
      if (disposed) return;
      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: false,
          powerPreference: "low-power",
        });
      } catch {
        host.dataset.webgl = "unavailable";
        return;
      }

      try {
        const saved = window.localStorage.getItem("ralpha-universe-enabled");
        if (saved !== null) enabled = saved === "true";
      } catch { /* Use the default visible state when storage is unavailable. */ }
      const onUniverseMode = (event: Event) => {
        enabled = Boolean((event as CustomEvent<boolean>).detail);
        host.style.visibility = enabled ? "visible" : "hidden";
      };
      window.addEventListener("ralpha-universe-mode-change", onUniverseMode);
      host.style.visibility = enabled ? "visible" : "hidden";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
      camera.position.set(0, 0, 9);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute("aria-hidden", "true");
      host.appendChild(renderer.domElement);

      // A restrained star field provides depth across every route without competing with content.
      const count = window.innerWidth < 700 ? 150 : 300;
      const positions = new Float32Array(count * 3);
      const sizes = new Float32Array(count);
      for (let i = 0; i < count; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 24;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
        positions[i * 3 + 2] = -2 - Math.random() * 22;
        sizes[i] = 0.35 + Math.random() * 0.65;
      }
      const starGeometry = new THREE.BufferGeometry();
      starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const stars = new THREE.Points(
        starGeometry,
        new THREE.PointsMaterial({
          color: 0xb9d4f4,
          size: 0.035,
          transparent: true,
          opacity: 0.48,
          sizeAttenuation: true,
          depthWrite: false,
        }),
      );
      scene.add(stars);

      // Soft, distant colour clouds: no foreground geometry or bright decorative rings.
      const nebulaTextures: InstanceType<typeof THREE.CanvasTexture>[] = [];
      const nebulae: InstanceType<typeof THREE.Mesh>[] = [];
      const presets = [
        { x: -5.2, y: 2.8, z: -8, color: "#3269b8", size: 8.5 },
        { x: 5.4, y: -2.6, z: -11, color: "#7046a8", size: 9.5 },
        { x: -1.2, y: -5.4, z: -14, color: "#397d9d", size: 7.5 },
      ];

      for (const preset of presets) {
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 256;
        const context = canvas.getContext("2d");
        if (!context) continue;
        const gradient = context.createRadialGradient(128, 128, 4, 128, 128, 126);
        gradient.addColorStop(0, preset.color + "38");
        gradient.addColorStop(0.42, preset.color + "1b");
        gradient.addColorStop(1, preset.color + "00");
        context.fillStyle = gradient;
        context.fillRect(0, 0, 256, 256);

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        nebulaTextures.push(texture);
        const material = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        });
        const cloud = new THREE.Mesh(
          new THREE.PlaneGeometry(preset.size, preset.size * 0.72),
          material,
        );
        cloud.position.set(preset.x, preset.y, preset.z);
        cloud.rotation.z = preset.x * 0.035;
        scene.add(cloud);
        nebulae.push(cloud);
      }

      const resize = () => {
        const width = Math.max(1, host.clientWidth);
        const height = Math.max(1, host.clientHeight);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer?.setSize(width, height, false);
      };
      observer = new ResizeObserver(resize);
      observer.observe(host);
      resize();

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const render = () => {
        if (!reducedMotion) {
          frame = window.requestAnimationFrame(render);
          stars.rotation.y += 0.000025;
          nebulae.forEach((cloud, index) => {
            cloud.rotation.z += index % 2 === 0 ? 0.000035 : -0.000025;
          });
        }
        if (enabled) renderer?.render(scene, camera);
      };
      render();

      const cleanup = () => {
        window.removeEventListener("ralpha-universe-mode-change", onUniverseMode);
        window.cancelAnimationFrame(frame);
        observer?.disconnect();
        starGeometry.dispose();
        (stars.material as InstanceType<typeof THREE.PointsMaterial>).dispose();
        nebulae.forEach((cloud) => {
          cloud.geometry.dispose();
          (cloud.material as InstanceType<typeof THREE.MeshBasicMaterial>).dispose();
        });
        nebulaTextures.forEach((texture) => texture.dispose());
        renderer?.dispose();
        renderer?.domElement.remove();
      };
      host.dataset.cleanupReady = "true";
      host.addEventListener("universe-cleanup", cleanup, { once: true });
    }).catch(() => {
      if (host) host.dataset.webgl = "unavailable";
    });

    return () => {
      disposed = true;
      host.dispatchEvent(new Event("universe-cleanup"));
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={hostRef} className="three-d-page-atmosphere" aria-hidden="true" />;
}
