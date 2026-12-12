"use client";

import { useEffect, useRef } from "react";

type GlobeStyle = "orbital" | "glass" | "hacker" | "neon" | "gravity" | "wireframe" | "solar" | "quantum" | "minimal" | "cyber";
type GlobeSettings = { style: GlobeStyle; speed: number; scale: number; orbit: number; gravity: boolean; particles: boolean; pointer: boolean };
const defaults: GlobeSettings = { style: "orbital", speed: 100, scale: 100, orbit: 100, gravity: false, particles: true, pointer: true };
const palettes: Record<GlobeStyle, { core: number; wire: number; ring: number; glow: number; metalness: number; roughness: number; emissive: number }> = {
  orbital: { core: 0x172d4d, wire: 0xc8a96a, ring: 0x78a9e8, glow: 0x173b67, metalness: .72, roughness: .22, emissive: .42 },
  glass: { core: 0x8ecfff, wire: 0xe8f7ff, ring: 0x9ee8ff, glow: 0x2c8bb8, metalness: .12, roughness: .06, emissive: .2 },
  hacker: { core: 0x031b12, wire: 0x38ff86, ring: 0x00ff75, glow: 0x00a84f, metalness: .45, roughness: .3, emissive: .95 },
  neon: { core: 0x180a35, wire: 0xff45f6, ring: 0x00eaff, glow: 0x8c20ff, metalness: .35, roughness: .18, emissive: 1.1 },
  gravity: { core: 0x17102b, wire: 0xc3a0ff, ring: 0x9a72ff, glow: 0x6138c8, metalness: .62, roughness: .2, emissive: .7 },
  wireframe: { core: 0x0c1b2a, wire: 0x9bc9ff, ring: 0x7bb6f2, glow: 0x1e5b9a, metalness: .1, roughness: .5, emissive: .25 },
  solar: { core: 0x5a2810, wire: 0xffc36a, ring: 0xff8d3b, glow: 0xff5a16, metalness: .55, roughness: .2, emissive: .85 },
  quantum: { core: 0x211047, wire: 0xc6a2ff, ring: 0x9b7cff, glow: 0x6a32dc, metalness: .5, roughness: .16, emissive: .9 },
  minimal: { core: 0x52647b, wire: 0xdce6f2, ring: 0xaabbd0, glow: 0x8098b5, metalness: .25, roughness: .42, emissive: .08 },
  cyber: { core: 0x06213a, wire: 0x00d9ff, ring: 0x258dff, glow: 0x007bdb, metalness: .5, roughness: .2, emissive: .85 },
};

export default function ThreeDExperience() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    let frame = 0;
    let cleanup: (() => void) | undefined;
    const host = hostRef.current;
    if (!host) return;
    const compactScreen = window.matchMedia("(max-width: 760px)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    if (compactScreen || reducedMotion || saveData) {
      host.dataset.webgl = "lightweight";
      return;
    }
    let settings = defaults;
    try {
      const saved = window.localStorage.getItem("ralpha-globe-settings");
      if (saved) settings = { ...defaults, ...JSON.parse(saved) } as GlobeSettings;
    } catch { /* Keep defaults when saved settings are invalid. */ }
    const onSettings = (event: Event) => {
      const next = (event as CustomEvent<GlobeSettings>).detail;
      if (!next || !Object.prototype.hasOwnProperty.call(palettes, next.style)) return;
      settings = { ...defaults, ...next };
    };
    window.addEventListener("ralpha-globe-settings-change", onSettings);
    void import("three").then((THREE) => {
      if (disposed || !host) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); }
      catch { host.dataset.webgl = "unavailable"; return; }
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
      camera.position.set(0, 0, 9);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.className = "three-d-canvas";
      host.appendChild(renderer.domElement);
      const world = new THREE.Group();
      scene.add(world);
      scene.add(new THREE.AmbientLight(0x9dbce8, 1.7));
      const keyLight = new THREE.PointLight(0xd9b978, 34, 30); keyLight.position.set(4, 4, 6); scene.add(keyLight);
      const blueLight = new THREE.PointLight(0x4c8fe8, 24, 25); blueLight.position.set(-4, -2, 3); scene.add(blueLight);
      const coreMaterial = new THREE.MeshPhysicalMaterial({ color: 0x172d4d, metalness: .72, roughness: .22, clearcoat: 1, clearcoatRoughness: .16, emissive: 0x173b67, emissiveIntensity: .42, transmission: 0 });
      const core = new THREE.Mesh(new THREE.SphereGeometry(1.22, 32, 24), coreMaterial);
      world.add(core);
      const wireMaterial = new THREE.MeshBasicMaterial({ color: 0xc8a96a, wireframe: true, transparent: true, opacity: .32 });
      const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.27, 2), wireMaterial); world.add(wire);
      const rings: InstanceType<typeof THREE.Mesh>[] = [];
      [1.8, 2.18, 2.55].forEach((radius, index) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, index === 1 ? .012 : .008, 6, 96), new THREE.MeshBasicMaterial({ color: index === 1 ? 0xc8a96a : 0x78a9e8, transparent: true, opacity: index === 1 ? .72 : .36 }));
        ring.rotation.set(.72 + index * .38, .35 + index * .22, index * .7); world.add(ring); rings.push(ring);
      });
      const nodes = new THREE.Group();
      const nodeGeometry = new THREE.OctahedronGeometry(.075, 0);
      const nodeMaterial = new THREE.MeshStandardMaterial({ color: 0xd9b978, metalness: .6, roughness: .24, emissive: 0x8b682c, emissiveIntensity: .5 });
      for (let i = 0; i < 24; i += 1) {
        const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
        const angle = (i / 24) * Math.PI * 2; const radius = 2.85 + (i % 3) * .16;
        node.position.set(Math.cos(angle) * radius, Math.sin(angle * 1.7) * 1.65, Math.sin(angle) * 1.1); nodes.add(node);
      }
      world.add(nodes);

      // A compact secondary solar system complements the existing Earth globe.
      const solarSystem = new THREE.Group();
      solarSystem.position.set(3.15, -1.45, -0.35);
      solarSystem.scale.setScalar(0.58);
      scene.add(solarSystem);
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 20, 16),
        new THREE.MeshBasicMaterial({ color: 0xffc66d })
      );
      solarSystem.add(sun);
      const solarGlow = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xffa640, transparent: true, opacity: 0.12 })
      );
      solarSystem.add(solarGlow);
      const solarOrbits: { mesh: InstanceType<typeof THREE.Mesh>; radius: number; speed: number; phase: number }[] = [];
      const planets = [
        { radius: 0.48, size: 0.045, color: 0xaeb5c0, speed: 1.55 },
        { radius: 0.69, size: 0.065, color: 0xe5b77c, speed: 1.15 },
        { radius: 0.94, size: 0.07, color: 0x4d9de0, speed: 0.9 },
        { radius: 1.2, size: 0.058, color: 0xc96f55, speed: 0.72 },
        { radius: 1.58, size: 0.13, color: 0xd7b58a, speed: 0.48 },
        { radius: 1.92, size: 0.105, color: 0xe6d2a7, speed: 0.36 },
        { radius: 2.22, size: 0.085, color: 0x8bd4dc, speed: 0.27 },
        { radius: 2.48, size: 0.082, color: 0x6689d6, speed: 0.21 },
      ];
      planets.forEach((planet, index) => {
        const orbit = new THREE.Mesh(
          new THREE.TorusGeometry(planet.radius, 0.005, 4, 72),
          new THREE.MeshBasicMaterial({ color: 0x9bbce6, transparent: true, opacity: 0.2 })
        );
        solarSystem.add(orbit);
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(planet.size, 12, 10),
          new THREE.MeshStandardMaterial({ color: planet.color, roughness: 0.72, metalness: 0.08 })
        );
        solarSystem.add(mesh);
        solarOrbits.push({ mesh, radius: planet.radius, speed: planet.speed, phase: (index / planets.length) * Math.PI * 2 });
        if (index === 5) {
          const saturnRing = new THREE.Mesh(
            new THREE.TorusGeometry(planet.size * 1.55, 0.012, 4, 36),
            new THREE.MeshBasicMaterial({ color: 0xd9c39e, transparent: true, opacity: 0.62 })
          );
          saturnRing.rotation.x = Math.PI / 2.7;
          mesh.add(saturnRing);
        }
      });
      const particleCount = window.innerWidth < 700 ? 72 : 160;
      const particlePositions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i += 1) { particlePositions[i * 3] = (Math.random() - .5) * 11; particlePositions[i * 3 + 1] = (Math.random() - .5) * 8; particlePositions[i * 3 + 2] = (Math.random() - .5) * 5; }
      const particleGeometry = new THREE.BufferGeometry(); particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
      const particlesMaterial = new THREE.PointsMaterial({ color: 0x9bbce6, size: .018, transparent: true, opacity: .55, sizeAttenuation: true });
      const particles = new THREE.Points(particleGeometry, particlesMaterial); scene.add(particles);
      const pointer = { x: 0, y: 0 };
      const onPointerMove = (event: PointerEvent) => { if (!settings.pointer) return; const bounds = host.getBoundingClientRect(); pointer.x = ((event.clientX - bounds.left) / bounds.width - .5) * 2; pointer.y = ((event.clientY - bounds.top) / bounds.height - .5) * 2; };
      host.addEventListener("pointermove", onPointerMove, { passive: true });
      const resize = () => { const width = Math.max(1, host.clientWidth); const height = Math.max(1, host.clientHeight); camera.aspect = width / height; camera.position.x = width < 600 ? .35 : 0; camera.position.z = width < 600 ? 10.5 : 9; camera.updateProjectionMatrix(); renderer.setSize(width, height, false); };
      const observer = new ResizeObserver(resize); observer.observe(host); resize();
      let visible = true;
      const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); visibilityObserver.observe(host);
      const clock = new THREE.Clock();
      const render = () => {
        frame = window.requestAnimationFrame(render);
        if (!visible) return;
        const elapsed = clock.getElapsedTime();
        const palette = palettes[settings.style] || palettes.orbital;
        const speed = settings.speed / 100;
        coreMaterial.color.setHex(palette.core); coreMaterial.emissive.setHex(palette.glow); coreMaterial.metalness = palette.metalness; coreMaterial.roughness = palette.roughness; coreMaterial.emissiveIntensity = palette.emissive;
        coreMaterial.transmission = settings.style === "glass" ? .72 : 0; coreMaterial.thickness = settings.style === "glass" ? 1.2 : 0;
        wireMaterial.color.setHex(palette.wire); wireMaterial.opacity = settings.style === "minimal" ? .08 : settings.style === "hacker" || settings.style === "wireframe" ? .72 : .32;
        wire.visible = settings.style !== "minimal";
        rings.forEach((ring, index) => { const material = ring.material as InstanceType<typeof THREE.MeshBasicMaterial>; material.color.setHex(palette.ring); material.opacity = settings.orbit === 0 ? 0 : (index === 1 ? .72 : .36) * settings.orbit / 100; ring.visible = settings.orbit > 0; });
        nodeMaterial.color.setHex(palette.wire); nodeMaterial.emissive.setHex(palette.glow); nodeMaterial.emissiveIntensity = palette.emissive;
        particlesMaterial.color.setHex(palette.ring); particles.visible = settings.particles;
        world.scale.setScalar(settings.scale / 100);
        keyLight.color.setHex(palette.wire); blueLight.color.setHex(palette.ring);
        if (!reducedMotion) {
          const t = elapsed * speed;
          if (settings.pointer) { world.rotation.y += (pointer.x * .12 - world.rotation.y) * .018; world.rotation.x += (-pointer.y * .08 - world.rotation.x) * .018; }
          core.rotation.y = t * .12; core.rotation.x = Math.sin(t * .22) * .12;
          wire.rotation.copy(core.rotation);
          rings.forEach((ring, index) => { ring.rotation.z += (index % 2 ? -1 : 1) * .0009 * speed * settings.orbit / 100; });
          nodes.rotation.y = -t * .045;
          solarOrbits.forEach(({ mesh, radius, speed: orbitSpeed, phase }) => {
            const angle = phase + t * orbitSpeed * 0.12;
            mesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.72, 0);
            mesh.rotation.y = angle;
          });
          solarSystem.rotation.x = -0.18;
          solarSystem.rotation.z = Math.sin(t * 0.08) * 0.025;
          particles.rotation.y = t * (settings.gravity ? .035 : .006);
          world.position.y = settings.gravity ? Math.sin(t * .75) * .16 : Math.sin(t * .22) * .025;
          if (settings.style === "gravity") world.rotation.z = Math.sin(t * .35) * .12;
        }
        renderer.render(scene, camera);
      };
      render();
      cleanup = () => {
        window.cancelAnimationFrame(frame); observer.disconnect(); visibilityObserver.disconnect(); host.removeEventListener("pointermove", onPointerMove);
        scene.traverse((object) => { if (object instanceof THREE.Mesh || object instanceof THREE.Points) { object.geometry.dispose(); const material = object.material; if (Array.isArray(material)) material.forEach((item) => item.dispose()); else material.dispose(); } });
        renderer.dispose(); renderer.domElement.remove();
      };
    }).catch(() => { if (host) host.dataset.webgl = "unavailable"; });
    return () => { disposed = true; cleanup?.(); window.removeEventListener("ralpha-globe-settings-change", onSettings); };
  }, []);

  return <div ref={hostRef} className="hero-3d-scene" aria-hidden="true" data-webgl="loading" />;
}
