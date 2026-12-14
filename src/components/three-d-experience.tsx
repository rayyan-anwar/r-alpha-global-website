"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type GlobeStyle = "orbital" | "glass" | "hacker" | "neon" | "gravity" | "wireframe" | "solar" | "quantum" | "minimal" | "cyber";
type GlobeSettings = { style: GlobeStyle; speed: number; scale: number; orbit: number; gravity: boolean; particles: boolean; pointer: boolean };
const defaults: GlobeSettings = { style: "orbital", speed: 100, scale: 100, orbit: 100, gravity: false, particles: true, pointer: true };
type VenturePlanet = { name: string; slug: string; summary: string; status: string; radius: number; size: number; color: number; speed: number; tilt: number };
const venturePlanets: VenturePlanet[] = [
  { name: "AIVORA", slug: "aivora", summary: "Universal AI workspace and multi-model ecosystem.", status: "In Development", radius: 1.72, size: 0.105, color: 0x73b9ff, speed: 0.34, tilt: 0.18 },
  { name: "FORTIS", slug: "fortis", summary: "Programming language and developer ecosystem.", status: "In Development", radius: 2.02, size: 0.11, color: 0x8bd6cf, speed: 0.29, tilt: -0.24 },
  { name: "CACE", slug: "cace", summary: "Local-first compute analysis and workload readiness.", status: "In Development", radius: 2.32, size: 0.12, color: 0x75d6cf, speed: 0.25, tilt: 0.31 },
  { name: "BOTFORGE", slug: "botforge", summary: "AI bot development platform.", status: "Planning", radius: 2.62, size: 0.105, color: 0xffb879, speed: 0.21, tilt: -0.16 },
  { name: "FORTISNI", slug: "fortisni", summary: "AI companion and interactive character.", status: "Concept", radius: 2.92, size: 0.105, color: 0x9e9aff, speed: 0.18, tilt: 0.25 },
  { name: "COOKSY", slug: "cooksy", summary: "Food, cooking, planning and discovery ecosystem.", status: "In Development", radius: 3.22, size: 0.11, color: 0xff9f78, speed: 0.15, tilt: -0.29 },
  { name: "VAYRO", slug: "vayro", summary: "Footwear and commerce marketplace.", status: "In Development", radius: 3.52, size: 0.105, color: 0x6ee0a5, speed: 0.13, tilt: 0.12 },
  { name: "R-TRADE", slug: "r-trade", summary: "Business-to-business marketplace.", status: "Planning", radius: 3.82, size: 0.11, color: 0xd4a6ff, speed: 0.115, tilt: -0.2 },
  { name: "R-ALPHA AYURVEDA", slug: "r-alpha-ayurveda", summary: "Consumer wellness products initiative.", status: "Planning", radius: 4.12, size: 0.12, color: 0xe4c77f, speed: 0.1, tilt: 0.22 },
];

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
  const [selectedVenture, setSelectedVenture] = useState<VenturePlanet | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [universeEnabled, setUniverseEnabled] = useState(true);
  const toggleUniverse = () => {
    const next = !universeEnabled;
    setUniverseEnabled(next);
    window.dispatchEvent(new CustomEvent("ralpha-universe-mode-change", { detail: next }));
  };
  useEffect(() => {
    if (!selectedVenture) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedVenture(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedVenture]);

  useEffect(() => {
    let disposed = false;
    let frame = 0;
    let cleanup: (() => void) | undefined;
    const host = hostRef.current;
    if (!host) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    if (reducedMotion || saveData) {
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
      const universeLayer = new THREE.Group();
      universeLayer.name = "R-Alpha cosmic environment";
      scene.add(universeLayer);
      let cosmicVisible = true;
      const onUniverseMode = (event: Event) => {
        cosmicVisible = Boolean((event as CustomEvent<boolean>).detail);
        universeLayer.visible = cosmicVisible;
      };
      window.addEventListener("ralpha-universe-mode-change", onUniverseMode);

      // Distant star field: one low-cost point cloud rather than hundreds of DOM objects.
      const starCount = window.innerWidth < 700 ? 220 : 460;
      const starPositions = new Float32Array(starCount * 3);
      const starSizes = new Float32Array(starCount);
      for (let index = 0; index < starCount; index += 1) {
        starPositions[index * 3] = (Math.random() - .5) * 28;
        starPositions[index * 3 + 1] = (Math.random() - .5) * 18;
        starPositions[index * 3 + 2] = -7 - Math.random() * 13;
        starSizes[index] = .35 + Math.random() * .9;
      }
      const starGeometry = new THREE.BufferGeometry();
      starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
      starGeometry.setAttribute("aSize", new THREE.BufferAttribute(starSizes, 1));
      const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xc8d9f4, size: .035, transparent: true, opacity: .72, sizeAttenuation: true }));
      universeLayer.add(stars);

      // A spiral galaxy and two soft nebula clouds provide depth behind the central globe.
      const galaxyPositions: number[] = [];
      for (let index = 0; index < 520; index += 1) {
        const arm = index % 4;
        const radius = .12 + Math.random() * 1.45;
        const angle = arm * Math.PI / 2 + radius * 2.1 + (Math.random() - .5) * .42;
        galaxyPositions.push(3.35 + Math.cos(angle) * radius, 2.25 + Math.sin(angle) * radius * .62, -6.8 + (Math.random() - .5) * .28);
      }
      const galaxyGeometry = new THREE.BufferGeometry();
      galaxyGeometry.setAttribute("position", new THREE.Float32BufferAttribute(galaxyPositions, 3));
      const galaxy = new THREE.Points(galaxyGeometry, new THREE.PointsMaterial({ color: 0xb9a3ff, size: .035, transparent: true, opacity: .7, sizeAttenuation: true }));
      universeLayer.add(galaxy);
      const nebulae: InstanceType<typeof THREE.Points>[] = [];
      [[-3.5, -2.2, -7.5, 1.25, 0x4b78c8], [2.6, -2.7, -8.5, 1.45, 0x8a4fc4]].forEach(([cx, cy, cz, spread, colour]) => {
        const positions: number[] = [];
        for (let index = 0; index < 150; index += 1) {
          positions.push(cx + (Math.random() - .5) * spread * 2, cy + (Math.random() - .5) * spread, cz + (Math.random() - .5) * .7);
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        const cloud = new THREE.Points(geometry, new THREE.PointsMaterial({ color: colour, size: .075, transparent: true, opacity: .2, sizeAttenuation: true, depthWrite: false }));
        universeLayer.add(cloud);
        nebulae.push(cloud);
      });

      // Black hole: dark event horizon, luminous accretion disk and subtle gravitational rings.
      const blackHole = new THREE.Group();
      blackHole.position.set(-3.55, 2.15, -5.4);
      blackHole.scale.setScalar(.82);
      const eventHorizon = new THREE.Mesh(new THREE.SphereGeometry(.48, 24, 20), new THREE.MeshBasicMaterial({ color: 0x010208 }));
      blackHole.add(eventHorizon);
      const diskMaterial = new THREE.MeshBasicMaterial({ color: 0xffa45c, transparent: true, opacity: .82, side: THREE.DoubleSide });
      const accretionDisk = new THREE.Mesh(new THREE.TorusGeometry(.72, .13, 8, 64), diskMaterial);
      accretionDisk.rotation.x = 1.22;
      blackHole.add(accretionDisk);
      const innerDisk = new THREE.Mesh(new THREE.TorusGeometry(.55, .045, 6, 64), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: .72, side: THREE.DoubleSide }));
      innerDisk.rotation.x = 1.22;
      blackHole.add(innerDisk);
      const lensingRing = new THREE.Mesh(new THREE.TorusGeometry(.57, .018, 5, 64), new THREE.MeshBasicMaterial({ color: 0xb8a7ff, transparent: true, opacity: .55 }));
      blackHole.add(lensingRing);
      universeLayer.add(blackHole);

      // Three small meteor streaks move through the far background.
      const meteors: InstanceType<typeof THREE.Group>[] = [];
      for (let index = 0; index < 3; index += 1) {
        const meteor = new THREE.Group();
        const head = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe2b0 }));
        const tailGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-.55, .22, 0)]);
        const tail = new THREE.Line(tailGeometry, new THREE.LineBasicMaterial({ color: 0xffa45c, transparent: true, opacity: .68 }));
        meteor.add(head, tail);
        meteor.position.z = -4.5 - index * 1.2;
        universeLayer.add(meteor);
        meteors.push(meteor);
      }

      const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
      camera.position.set(0, 0, 10.2);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1 : 1.5));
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

      // A true 3D infinity filament embedded in the centre of the globe.
      const infinityPoints: InstanceType<typeof THREE.Vector3>[] = [];
      for (let index = 0; index <= 160; index += 1) {
        const angle = (index / 160) * Math.PI * 2;
        const denominator = 1 + Math.cos(angle) * Math.cos(angle);
        infinityPoints.push(new THREE.Vector3(
          (1.55 * Math.sin(angle)) / denominator,
          (1.55 * Math.sin(angle) * Math.cos(angle)) / denominator,
          0
        ));
      }
      const infinityCurve = new THREE.CatmullRomCurve3(infinityPoints, true, "centripetal");
      const infinityMaterial = new THREE.MeshStandardMaterial({
        color: 0xe4c77f, emissive: 0xc8a96a, emissiveIntensity: 1.15,
        metalness: .68, roughness: .2, transparent: true, opacity: .94
      });
      const infinityMark = new THREE.Mesh(new THREE.TubeGeometry(infinityCurve, 192, .027, 8, true), infinityMaterial);
      infinityMark.scale.setScalar(.48);
      infinityMark.rotation.set(.18, -.22, .12);
      core.add(infinityMark);
      const wireMaterial = new THREE.MeshBasicMaterial({ color: 0xc8a96a, wireframe: true, transparent: true, opacity: .32 });
      const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.27, 2), wireMaterial); world.add(wire);
      const rings: InstanceType<typeof THREE.Mesh>[] = [];
      [1.42, 1.53, 1.64].forEach((radius, index) => {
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

      // R-Alpha venture universe: the globe is the centre, and real ventures orbit it like planets.
      const ventureSystem = new THREE.Group();
      world.add(ventureSystem);
      const ventureOrbits: { pivot: InstanceType<typeof THREE.Group>; speed: number; mesh: InstanceType<typeof THREE.Mesh>; slug: string; label: InstanceType<typeof THREE.Sprite> }[] = [];
      const ventureTargets: InstanceType<typeof THREE.Mesh>[] = [];
      const pointer = { x: 0, y: 0 };
      let dragging = false;
      let dragged = false;
      let dragPointerId: number | null = null;
      let previousX = 0;
      let previousY = 0;
      let dragRotationX = 0;
      let dragRotationY = 0;
      let zoomOffset = 0;
      const raycaster = new THREE.Raycaster();
      let baseCameraDistance = 10.2;
      venturePlanets.forEach((venture, index) => {
        const orbit = new THREE.Mesh(
          new THREE.TorusGeometry(venture.radius, 0.006, 5, 128),
          new THREE.MeshBasicMaterial({ color: venture.color, transparent: true, opacity: 0.19 })
        );
        orbit.rotation.set(0.72 + venture.tilt, index * 0.19, index * 0.11);
        ventureSystem.add(orbit);

        const pivot = new THREE.Group();
        pivot.rotation.copy(orbit.rotation);
        pivot.rotateZ((index / venturePlanets.length) * Math.PI * 2);
        ventureSystem.add(pivot);
        const material = new THREE.MeshStandardMaterial({
          color: venture.color,
          roughness: 0.34,
          metalness: 0.2,
          emissive: venture.color,
          emissiveIntensity: 0.2,
        });
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(venture.size, 24, 18), material);
        mesh.position.set(venture.radius, 0, 0);
        pivot.add(mesh);
        ventureTargets.push(mesh);

        // Small, readable nameplates make each moving point identifiable without a heavy HTML overlay.
        const labelCanvas = document.createElement("canvas");
        labelCanvas.width = 512;
        labelCanvas.height = 128;
        const context = labelCanvas.getContext("2d");
        if (context) {
          context.clearRect(0, 0, 512, 128);
          context.fillStyle = "rgba(5, 12, 24, 0.78)";
          context.strokeStyle = "#9bbce6";
          context.lineWidth = 3;
          context.beginPath();
          context.roundRect(8, 12, 496, 104, 24);
          context.fill();
          context.stroke();
          context.fillStyle = "#f3f7ff";
          context.font = "600 42px system-ui, sans-serif";
          context.textAlign = "center";
          context.textBaseline = "middle";
          context.fillText(venture.name, 256, 66, 460);
        }
        const labelTexture = new THREE.CanvasTexture(labelCanvas);
        labelTexture.colorSpace = THREE.SRGBColorSpace;
        const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture, transparent: true, depthWrite: false }));
        label.scale.set(0.78, 0.2, 1);
        label.visible = false;
        label.position.set(0, venture.size + 0.16, 0);
        mesh.add(label);

        ventureOrbits.push({ pivot, speed: venture.speed, mesh, slug: venture.slug, label });
      });
      const onPointerMove = (event: PointerEvent) => {
        const bounds = host.getBoundingClientRect();
        pointer.x = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
        pointer.y = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
        if (dragging && event.pointerId === dragPointerId) {
          const deltaX = event.clientX - previousX;
          const deltaY = event.clientY - previousY;
          if (Math.abs(deltaX) + Math.abs(deltaY) > 2) dragged = true;
          dragRotationY += deltaX * 0.006;
          dragRotationX = Math.max(-0.48, Math.min(0.48, dragRotationX + deltaY * 0.004));
          previousX = event.clientX;
          previousY = event.clientY;
          ventureOrbits.forEach(({ label }) => { label.visible = false; });
          host.style.cursor = "grabbing";
          return;
        }
        raycaster.setFromCamera(new THREE.Vector2(pointer.x, -pointer.y), camera);
        const hit = raycaster.intersectObjects(ventureTargets, false)[0];
        ventureOrbits.forEach(({ mesh, label }) => { label.visible = Boolean(hit && hit.object === mesh); });
        host.style.cursor = hit ? "pointer" : "grab";
      };
      const onPointerDown = (event: PointerEvent) => {
        if (event.target instanceof Element && event.target.closest(".orbital-universe-ui, .orbital-info-panel")) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        const bounds = host.getBoundingClientRect();
        pointer.x = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
        pointer.y = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
        dragging = true;
        dragged = false;
        dragPointerId = event.pointerId;
        previousX = event.clientX;
        previousY = event.clientY;
        host.setPointerCapture(event.pointerId);
      };
      const onPointerUp = (event: PointerEvent) => {
        if (event.pointerId !== dragPointerId) return;
        dragging = false;
        dragPointerId = null;
        host.style.cursor = "grab";
        if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
      };
      const onPointerLeave = () => {
        if (!dragging) ventureOrbits.forEach(({ label }) => { label.visible = false; });
      };
      const onWheel = (event: WheelEvent) => {
        zoomOffset = Math.max(-2.5, Math.min(3.5, zoomOffset + event.deltaY * 0.003));
        camera.position.z = baseCameraDistance + zoomOffset;
      };
      const onVentureClick = (event: MouseEvent) => {
        if (event.target instanceof Element && event.target.closest(".orbital-universe-ui, .orbital-info-panel")) return;
        if (dragged) { dragged = false; return; }
        raycaster.setFromCamera(new THREE.Vector2(pointer.x, -pointer.y), camera);
        const hit = raycaster.intersectObjects(ventureTargets, false)[0];
        if (!hit) return;
        const target = venturePlanets.find((venture) => venture.slug === ventureOrbits.find((item) => item.mesh === hit.object)?.slug);
        if (target) setSelectedVenture(target);
      };
      host.style.touchAction = "pan-y";
      host.style.cursor = "grab";
      host.addEventListener("pointermove", onPointerMove, { passive: true });
      host.addEventListener("pointerdown", onPointerDown);
      host.addEventListener("pointerup", onPointerUp);
      host.addEventListener("pointercancel", onPointerUp);
      host.addEventListener("pointerleave", onPointerLeave);
      host.addEventListener("wheel", onWheel, { passive: true });
      host.addEventListener("click", onVentureClick);
      host.dataset.orbitalUniverse = "active";
      const particleCount = window.innerWidth < 700 ? 40 : 160;
      const particlePositions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i += 1) { particlePositions[i * 3] = (Math.random() - .5) * 11; particlePositions[i * 3 + 1] = (Math.random() - .5) * 8; particlePositions[i * 3 + 2] = (Math.random() - .5) * 5; }
      const particleGeometry = new THREE.BufferGeometry(); particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
      const particlesMaterial = new THREE.PointsMaterial({ color: 0x9bbce6, size: .018, transparent: true, opacity: .55, sizeAttenuation: true });
      const particles = new THREE.Points(particleGeometry, particlesMaterial); scene.add(particles);
      const resize = () => {
        const width = Math.max(1, host.clientWidth);
        const height = Math.max(1, host.clientHeight);
        const compact = width < 760;
        camera.aspect = width / height;
        camera.position.x = compact ? 0.15 : 0;
        baseCameraDistance = compact ? 12.5 : 10.2;
        camera.position.z = baseCameraDistance + zoomOffset;
        ventureSystem.scale.setScalar(compact ? 0.55 : 0.82);
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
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
          accretionDisk.rotation.z = t * .18;
          innerDisk.rotation.z = -t * .24;
          lensingRing.rotation.y = Math.sin(t * .16) * .12;
          galaxy.rotation.z = t * .012;
          nebulae.forEach((cloud, index) => { cloud.rotation.z = Math.sin(t * .035 + index) * .025; });
          meteors.forEach((meteor, index) => {
            meteor.position.x = 5.2 - ((elapsed * .48 + index * 3.4) % 10.4);
            meteor.position.y = 3.1 - ((elapsed * .25 + index * 1.7) % 6.2);
          });
          const targetRotationY = dragRotationY + (settings.pointer ? pointer.x * .12 : 0);
          const targetRotationX = dragRotationX + (settings.pointer ? -pointer.y * .08 : 0);
          world.rotation.y += (targetRotationY - world.rotation.y) * .018;
          world.rotation.x += (targetRotationX - world.rotation.x) * .018;
          core.rotation.y = t * .12; core.rotation.x = Math.sin(t * .22) * .12;
          infinityMark.rotation.z = t * .34;
          infinityMark.rotation.x = .18 + Math.sin(t * .42) * .12;
          infinityMark.rotation.y = -.22 + Math.cos(t * .31) * .16;
          infinityMaterial.emissiveIntensity = .9 + (Math.sin(t * 1.35) + 1) * .22;
          wire.rotation.copy(core.rotation);
          rings.forEach((ring, index) => { ring.rotation.z += (index % 2 ? -1 : 1) * .0009 * speed * settings.orbit / 100; });
          nodes.rotation.y = -t * .045;
          ventureOrbits.forEach(({ pivot, speed: orbitSpeed, mesh }) => {
            pivot.rotateZ(orbitSpeed * speed * 0.012);
            mesh.rotation.y += 0.009 * speed;
            mesh.rotation.x += 0.002 * speed;
          });
          particles.rotation.y = t * (settings.gravity ? .035 : .006);
          world.position.y = settings.gravity ? Math.sin(t * .75) * .16 : Math.sin(t * .22) * .025;
          if (settings.style === "gravity") world.rotation.z = Math.sin(t * .35) * .12;
        }
        renderer.render(scene, camera);
      };
      render();
      cleanup = () => {
        window.cancelAnimationFrame(frame); observer.disconnect(); visibilityObserver.disconnect();
        window.removeEventListener("ralpha-universe-mode-change", onUniverseMode);
        host.removeEventListener("pointermove", onPointerMove); host.removeEventListener("pointerdown", onPointerDown); host.removeEventListener("pointerup", onPointerUp); host.removeEventListener("pointercancel", onPointerUp); host.removeEventListener("pointerleave", onPointerLeave); host.removeEventListener("wheel", onWheel); host.removeEventListener("click", onVentureClick);
        scene.traverse((object) => { if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line) { object.geometry.dispose(); const material = object.material; if (Array.isArray(material)) material.forEach((item) => item.dispose()); else material.dispose(); } });
        renderer.dispose(); renderer.domElement.remove();
      };
    }).catch(() => { if (host) host.dataset.webgl = "unavailable"; });
    return () => { disposed = true; cleanup?.(); window.removeEventListener("ralpha-globe-settings-change", onSettings); };
  }, []);

  return (
    <div ref={hostRef} className="hero-3d-scene" data-webgl="loading">
      <div className="orbital-universe-ui">
        <div className="orbital-universe-actions">
          <button type="button" className="orbital-universe-toggle" aria-pressed={universeEnabled} onClick={toggleUniverse}>
            Universe: {universeEnabled ? "On" : "Off"}
          </button>
          <button type="button" className="orbital-explore-button" aria-expanded={directoryOpen} onClick={() => setDirectoryOpen((open) => !open)}>
            {directoryOpen ? "Close venture list" : "Explore ventures"}
          </button>
        </div>
        {directoryOpen && (
          <nav className="orbital-venture-list" aria-label="Ventures orbiting the R-Alpha globe">
            {venturePlanets.map((venture) => (
              <button type="button" key={venture.slug} onClick={() => setSelectedVenture(venture)}>{venture.name}</button>
            ))}
          </nav>
        )}
      </div>
      {selectedVenture && (
        <section className="orbital-info-panel" role="dialog" aria-label={selectedVenture.name + " venture details"}>
          <button type="button" className="orbital-panel-close" aria-label="Close venture details" onClick={() => setSelectedVenture(null)}>×</button>
          <span>R-ALPHA · ORBITAL VENTURE</span>
          <h2>{selectedVenture.name}</h2>
          <p>{selectedVenture.summary}</p>
          <small>{selectedVenture.status}</small>
          <Link href={"/ventures/" + selectedVenture.slug}>Open venture profile ↗</Link>
        </section>
      )}
    </div>
  );
}
