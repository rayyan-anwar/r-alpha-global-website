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
    try { window.localStorage.setItem("ralpha-universe-enabled", String(next)); } catch { /* Optional persistence. */ }
    window.dispatchEvent(new CustomEvent("ralpha-universe-mode-change", { detail: next }));
  };
  useEffect(() => {
    let initial = true;
    try {
      const saved = window.localStorage.getItem("ralpha-universe-enabled");
      if (saved !== null) initial = saved === "true";
    } catch { /* Use the default enabled state. */ }
    const syncUniverse = (event: Event) => setUniverseEnabled(Boolean((event as CustomEvent<boolean>).detail));
    window.addEventListener("ralpha-universe-mode-change", syncUniverse);
    setUniverseEnabled(initial);
    window.dispatchEvent(new CustomEvent("ralpha-universe-mode-change", { detail: initial }));
    return () => window.removeEventListener("ralpha-universe-mode-change", syncUniverse);
  }, []);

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
      let universeVisible = true;
      try {
        const saved = window.localStorage.getItem("ralpha-universe-enabled");
        if (saved !== null) universeVisible = saved === "true";
      } catch { /* Keep the lightweight globe visible by default. */ }
      host.dataset.universe = String(universeVisible);
      const onUniverseMode = (event: Event) => {
        host.dataset.universe = String(Boolean((event as CustomEvent<boolean>).detail));
      };
      window.addEventListener("ralpha-universe-mode-change", onUniverseMode);
      return () => window.removeEventListener("ralpha-universe-mode-change", onUniverseMode);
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
      try {
        const saved = window.localStorage.getItem("ralpha-universe-enabled");
        if (saved !== null) cosmicVisible = saved === "true";
      } catch { /* Keep the default visible state. */ }
      universeLayer.visible = cosmicVisible;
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

      // A layered spiral galaxy: dense core, four dust-rich arms and a faint outer halo.
      const galaxyPositions: number[] = [];
      const galaxyColours: number[] = [];
      const galaxyCount = window.innerWidth < 700 ? 720 : 1680;
      const armColours = [new THREE.Color(0x9bbaff), new THREE.Color(0xd4b8ff), new THREE.Color(0xffd5ad)];
      for (let index = 0; index < galaxyCount; index += 1) {
        const radius = Math.pow(Math.random(), 0.72) * 2.05;
        const arm = index % 4;
        const angle = arm * Math.PI / 2 + radius * 2.55 + (Math.random() - .5) * (0.12 + radius * .2);
        const spread = .045 + radius * .055;
        galaxyPositions.push(
          3.25 + Math.cos(angle) * radius + (Math.random() - .5) * spread,
          2.05 + Math.sin(angle) * radius * .48 + (Math.random() - .5) * spread,
          -6.8 + (Math.random() - .5) * (.18 + radius * .12)
        );
        const colour = armColours[index % armColours.length];
        const brightness = .48 + Math.random() * .52;
        galaxyColours.push(colour.r * brightness, colour.g * brightness, colour.b * brightness);
      }
      const galaxyGeometry = new THREE.BufferGeometry();
      galaxyGeometry.setAttribute("position", new THREE.Float32BufferAttribute(galaxyPositions, 3));
      galaxyGeometry.setAttribute("color", new THREE.Float32BufferAttribute(galaxyColours, 3));
      const galaxy = new THREE.Points(galaxyGeometry, new THREE.PointsMaterial({ vertexColors: true, size: .027, transparent: true, opacity: .86, sizeAttenuation: true, depthWrite: false }));
      universeLayer.add(galaxy);

      // Soft additive nebula layers create a volumetric impression without expensive post-processing.
      const nebulae: InstanceType<typeof THREE.Group>[] = [];
      const nebulaTextures: InstanceType<typeof THREE.CanvasTexture>[] = [];
      const nebulaPresets = [
        { x: -3.7, y: -2.05, z: -7.2, colour: "#3978d8", size: 4.8 },
        { x: 2.7, y: -2.65, z: -8.1, colour: "#9b55d8", size: 5.1 },
        { x: 4.2, y: 2.35, z: -10.2, colour: "#d18a65", size: 3.6 },
      ];
      nebulaPresets.forEach((preset, index) => {
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 256;
        const context = canvas.getContext("2d");
        if (!context) return;
        const gradient = context.createRadialGradient(128, 128, 8, 128, 128, 126);
        gradient.addColorStop(0, preset.colour + "75");
        gradient.addColorStop(.34, preset.colour + "45");
        gradient.addColorStop(.7, preset.colour + "16");
        gradient.addColorStop(1, preset.colour + "00");
        context.fillStyle = gradient;
        context.fillRect(0, 0, 256, 256);
        for (let wisp = 0; wisp < 7; wisp += 1) {
          context.save();
          context.translate(128 + (Math.random() - .5) * 42, 128 + (Math.random() - .5) * 42);
          context.rotate(Math.random() * Math.PI);
          context.scale(.45 + Math.random() * .9, .16 + Math.random() * .2);
          const wispGradient = context.createRadialGradient(0, 0, 2, 0, 0, 86);
          wispGradient.addColorStop(0, preset.colour + "35");
          wispGradient.addColorStop(1, preset.colour + "00");
          context.fillStyle = wispGradient;
          context.beginPath();
          context.arc(0, 0, 86, 0, Math.PI * 2);
          context.fill();
          context.restore();
        }
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        nebulaTextures.push(texture);
        const cloud = new THREE.Group();
        cloud.position.set(preset.x, preset.y, preset.z);
        for (let layer = 0; layer < 3; layer += 1) {
          const material = new THREE.MeshBasicMaterial({
            map: texture, transparent: true, opacity: .26 - layer * .055,
            blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
            color: index === 2 ? 0xffd0ae : 0xffffff,
          });
          const sheet = new THREE.Mesh(new THREE.PlaneGeometry(preset.size * (1 + layer * .22), preset.size * (.72 + layer * .2)), material);
          sheet.position.z = -layer * .12;
          sheet.rotation.z = (layer - 1) * .24;
          cloud.add(sheet);
        }
        universeLayer.add(cloud);
        nebulae.push(cloud);
      });

      // Black hole: a dark event horizon surrounded by a hot, turbulent accretion flow.
      const blackHole = new THREE.Group();
      blackHole.position.set(-3.55, 2.15, -5.4);
      blackHole.scale.setScalar(.82);
      const eventHorizon = new THREE.Mesh(
        new THREE.SphereGeometry(.49, 48, 36),
        new THREE.MeshBasicMaterial({ color: 0x000105 })
      );
      blackHole.add(eventHorizon);
      const diskUniforms = { uTime: { value: 0 } };
      const diskMaterial = new THREE.ShaderMaterial({
        uniforms: diskUniforms,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vec2 p = vUv - 0.5;
            float radius = length(p) * 2.0;
            float angle = atan(p.y, p.x);
            float inner = smoothstep(0.42, 0.58, radius);
            float outer = 1.0 - smoothstep(0.88, 1.0, radius);
            float spiral = sin(angle * 7.0 - radius * 20.0 + uTime * 2.2);
            float turbulence = sin(angle * 19.0 + radius * 31.0 - uTime * 3.4) * 0.5 + 0.5;
            float bands = 0.58 + 0.22 * spiral + 0.2 * turbulence;
            float heat = 1.0 - smoothstep(0.48, 1.0, radius);
            vec3 cool = vec3(0.35, 0.48, 0.95);
            vec3 gold = vec3(1.0, 0.48, 0.16);
            vec3 whiteHot = vec3(1.0, 0.88, 0.62);
            vec3 colour = mix(cool, gold, heat);
            colour = mix(colour, whiteHot, smoothstep(0.48, 0.62, bands * heat));
            float doppler = 0.68 + 0.32 * cos(angle - 0.35);
            float alpha = inner * outer * bands * doppler * 0.96;
            gl_FragColor = vec4(colour * (1.15 + heat * 0.7), alpha);
          }
        `
      });
      const accretionDisk = new THREE.Mesh(new THREE.RingGeometry(.52, 1.02, 160, 8), diskMaterial);
      accretionDisk.rotation.x = 1.22;
      blackHole.add(accretionDisk);
      const innerDisk = new THREE.Mesh(
        new THREE.TorusGeometry(.56, .035, 8, 128),
        new THREE.MeshBasicMaterial({ color: 0xffe7b1, transparent: true, opacity: .82, blending: THREE.AdditiveBlending })
      );
      innerDisk.rotation.x = 1.22;
      blackHole.add(innerDisk);
      const photonGlow = new THREE.Mesh(
        new THREE.SphereGeometry(.57, 40, 32),
        new THREE.MeshBasicMaterial({ color: 0xffc078, transparent: true, opacity: .1, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      blackHole.add(photonGlow);
      const photonRing = new THREE.Mesh(
        new THREE.TorusGeometry(.535, .018, 8, 128),
        new THREE.MeshBasicMaterial({ color: 0xffe8c4, transparent: true, opacity: .9, blending: THREE.AdditiveBlending })
      );
      photonRing.rotation.x = 1.22;
      blackHole.add(photonRing);
      const lensingArc = new THREE.Mesh(
        new THREE.TorusGeometry(.61, .012, 6, 128, Math.PI * 1.28),
        new THREE.MeshBasicMaterial({ color: 0xb8caff, transparent: true, opacity: .48, blending: THREE.AdditiveBlending })
      );
      lensingArc.rotation.set(1.12, .28, -.2);
      blackHole.add(lensingArc);
      const farDisk = new THREE.Mesh(
        new THREE.TorusGeometry(.94, .025, 6, 128),
        new THREE.MeshBasicMaterial({ color: 0x8e76d8, transparent: true, opacity: .25, blending: THREE.AdditiveBlending })
      );
      farDisk.rotation.x = 1.22;
      blackHole.add(farDisk);
      universeLayer.add(blackHole);

      // Distant planetary bodies create scale and stronger foreground/background depth.
      const distantPlanets: InstanceType<typeof THREE.Group>[] = [];
      [
        { x: 4.65, y: 1.15, z: -4.7, radius: .34, colour: 0x7e9fbd },
        { x: -4.55, y: -1.45, z: -7.1, radius: .27, colour: 0xb88b79 },
        { x: 1.15, y: 3.25, z: -10.4, radius: .43, colour: 0x6f82c4 },
      ].forEach((planetSpec, index) => {
        const planetGroup = new THREE.Group();
        planetGroup.position.set(planetSpec.x, planetSpec.y, planetSpec.z);
        const planet = new THREE.Mesh(
          new THREE.SphereGeometry(planetSpec.radius, 24, 18),
          new THREE.MeshStandardMaterial({ color: planetSpec.colour, roughness: .86, metalness: .04, emissive: planetSpec.colour, emissiveIntensity: .08 })
        );
        planetGroup.add(planet);
        if (index === 2) {
          const planetaryRing = new THREE.Mesh(
            new THREE.TorusGeometry(planetSpec.radius * 1.48, .012, 5, 64),
            new THREE.MeshBasicMaterial({ color: 0xb8a5e5, transparent: true, opacity: .52 })
          );
          planetaryRing.rotation.x = 1.2;
          planetGroup.add(planetaryRing);
        }
        universeLayer.add(planetGroup);
        distantPlanets.push(planetGroup);
      });

      // One point cloud keeps the asteroid belt inexpensive to render.
      const asteroidCount = window.innerWidth < 700 ? 90 : 240;
      const asteroidPositions: number[] = [];
      for (let index = 0; index < asteroidCount; index += 1) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 1.25 + Math.random() * .72;
        asteroidPositions.push(-4.1 + Math.cos(angle) * radius, 2.15 + Math.sin(angle) * radius * .42, -6.3 + (Math.random() - .5) * .45);
      }
      const asteroidGeometry = new THREE.BufferGeometry();
      asteroidGeometry.setAttribute("position", new THREE.Float32BufferAttribute(asteroidPositions, 3));
      const asteroids = new THREE.Points(asteroidGeometry, new THREE.PointsMaterial({ color: 0xc4b8a7, size: .018, transparent: true, opacity: .66, sizeAttenuation: true }));
      universeLayer.add(asteroids);

      // A visible comet with an icy nucleus, glowing coma, curved dust tail and blue ion tail.
      const comet = new THREE.Group();
      comet.position.set(5.8, -1.6, -4.1);
      const cometNucleus = new THREE.Mesh(
        new THREE.IcosahedronGeometry(.105, 2),
        new THREE.MeshStandardMaterial({ color: 0xc7d8e8, roughness: .38, metalness: .12, emissive: 0x38516d, emissiveIntensity: .38 })
      );
      comet.add(cometNucleus);
      const comaCanvas = document.createElement("canvas");
      comaCanvas.width = 128;
      comaCanvas.height = 128;
      const comaContext = comaCanvas.getContext("2d");
      if (comaContext) {
        const comaGradient = comaContext.createRadialGradient(64, 64, 2, 64, 64, 62);
        comaGradient.addColorStop(0, "rgba(225,245,255,0.9)");
        comaGradient.addColorStop(.18, "rgba(135,190,255,0.42)");
        comaGradient.addColorStop(.55, "rgba(75,145,255,0.12)");
        comaGradient.addColorStop(1, "rgba(75,145,255,0)");
        comaContext.fillStyle = comaGradient;
        comaContext.fillRect(0, 0, 128, 128);
      }
      const comaTexture = new THREE.CanvasTexture(comaCanvas);
      const coma = new THREE.Sprite(new THREE.SpriteMaterial({ map: comaTexture, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      coma.scale.set(.72, .72, 1);
      comet.add(coma);
      const makeCometTailMaterial = (colour: InstanceType<typeof THREE.Vector3>, intensity: number) => new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uColour: { value: colour }, uIntensity: { value: intensity } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uColour;
          uniform float uIntensity;
          varying vec2 vUv;
          void main() {
            float along = 1.0 - smoothstep(0.0, 1.0, vUv.x);
            float widthFade = 1.0 - abs(vUv.y - 0.5) * 2.0;
            float taper = pow(max(widthFade, 0.0), 1.8) * pow(max(along, 0.0), 1.35);
            float wisps = 0.72 + 0.28 * sin(vUv.x * 65.0 - uTime * 2.0 + vUv.y * 11.0);
            float alpha = taper * wisps * uIntensity;
            gl_FragColor = vec4(uColour * (0.8 + wisps * 0.5), alpha);
          }
        `
      });
      const ionTailMaterial = makeCometTailMaterial(new THREE.Vector3(.32, .64, 1.0), .56);
      const ionTail = new THREE.Mesh(new THREE.PlaneGeometry(3.5, .34, 1, 1), ionTailMaterial);
      ionTail.position.set(1.72, .04, -.025);
      ionTail.rotation.z = -.035;
      comet.add(ionTail);
      const dustTailMaterial = makeCometTailMaterial(new THREE.Vector3(1.0, .61, .31), .72);
      const dustTail = new THREE.Mesh(new THREE.PlaneGeometry(2.8, .48, 1, 1), dustTailMaterial);
      dustTail.position.set(1.38, -.08, -.04);
      dustTail.rotation.z = .075;
      comet.add(dustTail);
      const cometParticleCount = window.innerWidth < 700 ? 28 : 72;
      const cometParticlePositions = new Float32Array(cometParticleCount * 3);
      for (let index = 0; index < cometParticleCount; index += 1) {
        const progress = Math.random();
        cometParticlePositions[index * 3] = .15 + progress * 2.5;
        cometParticlePositions[index * 3 + 1] = (Math.random() - .5) * (.08 + progress * .28);
        cometParticlePositions[index * 3 + 2] = (Math.random() - .5) * .08;
      }
      const cometParticleGeometry = new THREE.BufferGeometry();
      cometParticleGeometry.setAttribute("position", new THREE.BufferAttribute(cometParticlePositions, 3));
      const cometParticles = new THREE.Points(
        cometParticleGeometry,
        new THREE.PointsMaterial({ color: 0xb9dfff, size: .018, transparent: true, opacity: .58, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true })
      );
      comet.add(cometParticles);
      universeLayer.add(comet);

      // Smaller meteors remain distant background accents, not substitutes for the comet.
      const meteors: InstanceType<typeof THREE.Group>[] = [];
      for (let index = 0; index < 2; index += 1) {
        const meteor = new THREE.Group();
        const head = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe2b0 }));
        const tail = new THREE.Mesh(
          new THREE.PlaneGeometry(.42, .025),
          new THREE.MeshBasicMaterial({ color: 0xffa45c, transparent: true, opacity: .56, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
        );
        tail.position.x = .22;
        meteor.add(head, tail);
        meteor.position.z = -7.2 - index * 1.4;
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
      scene.add(new THREE.AmbientLight(0x9dbce8, .82));
      const keyLight = new THREE.PointLight(0xd9b978, 26, 30); keyLight.position.set(4, 4, 6); scene.add(keyLight);
      const blueLight = new THREE.PointLight(0x4c8fe8, 12, 25); blueLight.position.set(-4, -2, 3); scene.add(blueLight);
      // Procedural planetary surface: muted ocean, land relief and thin cloud bands.
      // The hand-built texture avoids stock-looking neon spheres and external asset dependencies.
      const surfaceCanvas = document.createElement("canvas");
      surfaceCanvas.width = 768;
      surfaceCanvas.height = 384;
      const surfaceContext = surfaceCanvas.getContext("2d");
      if (surfaceContext) {
        const ocean = surfaceContext.createLinearGradient(0, 0, 768, 384);
        ocean.addColorStop(0, "#071526");
        ocean.addColorStop(.48, "#17354b");
        ocean.addColorStop(1, "#081a2b");
        surfaceContext.fillStyle = ocean;
        surfaceContext.fillRect(0, 0, 768, 384);
        surfaceContext.globalAlpha = .32;
        for (let band = 0; band < 22; band += 1) {
          surfaceContext.beginPath();
          const y = band * 19 + Math.sin(band * 1.7) * 8;
          surfaceContext.moveTo(0, y);
          surfaceContext.bezierCurveTo(180, y - 18, 420, y + 24, 768, y - 10);
          surfaceContext.strokeStyle = band % 3 === 0 ? "#4c7b8c" : "#254f68";
          surfaceContext.lineWidth = 2 + (band % 4);
          surfaceContext.stroke();
        }
        surfaceContext.globalAlpha = .88;
        const landShapes = [
          [[90,70],[135,42],[190,50],[220,86],[202,126],[170,145],[145,190],[112,165],[96,126]],
          [[245,205],[280,185],[315,205],[330,248],[304,300],[275,285],[255,248]],
          [[390,62],[438,45],[480,66],[500,102],[470,132],[440,122],[412,96]],
          [[510,188],[560,166],[620,182],[650,220],[625,260],[575,275],[535,244]],
          [[680,75],[720,60],[750,88],[735,125],[700,132]]
        ];
        landShapes.forEach((shape, index) => {
          surfaceContext.beginPath();
          shape.forEach(([x,y], point) => point === 0 ? surfaceContext.moveTo(x,y) : surfaceContext.lineTo(x,y));
          surfaceContext.closePath();
          surfaceContext.fillStyle = index % 2 ? "#6d786c" : "#8a8069";
          surfaceContext.fill();
          surfaceContext.strokeStyle = "rgba(190,190,157,.32)";
          surfaceContext.lineWidth = 3;
          surfaceContext.stroke();
          surfaceContext.globalAlpha = .18;
          for (let ridge = 0; ridge < 18; ridge += 1) {
            const x = 90 + Math.random() * 600;
            const y = 35 + Math.random() * 300;
            surfaceContext.fillStyle = "#d6c49b";
            surfaceContext.beginPath();
            surfaceContext.arc(x, y, 1 + Math.random() * 3, 0, Math.PI * 2);
            surfaceContext.fill();
          }
          surfaceContext.globalAlpha = .88;
        });
        surfaceContext.globalAlpha = 1;
      }
      const surfaceTexture = new THREE.CanvasTexture(surfaceCanvas);
      surfaceTexture.colorSpace = THREE.SRGBColorSpace;
      surfaceTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const cloudCanvas = document.createElement("canvas");
      cloudCanvas.width = 512;
      cloudCanvas.height = 256;
      const cloudContext = cloudCanvas.getContext("2d");
      if (cloudContext) {
        for (let band = 0; band < 95; band += 1) {
          const x = Math.random() * 512;
          const y = Math.random() * 256;
          cloudContext.beginPath();
          cloudContext.ellipse(x, y, 8 + Math.random() * 30, 1.5 + Math.random() * 5, Math.random() * .5, 0, Math.PI * 2);
          cloudContext.fillStyle = `rgba(205,222,231,${.025 + Math.random() * .07})`;
          cloudContext.fill();
        }
      }
      const cloudTexture = new THREE.CanvasTexture(cloudCanvas);
      cloudTexture.colorSpace = THREE.SRGBColorSpace;
      const coreMaterial = new THREE.MeshPhysicalMaterial({
        map: surfaceTexture, color: 0xd5e0e8, metalness: .18, roughness: .78,
        clearcoat: .24, clearcoatRoughness: .58, emissive: 0x071421, emissiveIntensity: .12,
        transmission: 0
      });
      const core = new THREE.Mesh(new THREE.SphereGeometry(1.22, 32, 24), coreMaterial);
      world.add(core);
      const cloudShell = new THREE.Mesh(
        new THREE.SphereGeometry(1.235, 48, 32),
        new THREE.MeshStandardMaterial({ map: cloudTexture, transparent: true, opacity: .32, roughness: 1, metalness: 0, depthWrite: false, side: THREE.DoubleSide })
      );
      core.add(cloudShell);
      const atmosphere = new THREE.Mesh(
        new THREE.SphereGeometry(1.29, 48, 32),
        new THREE.ShaderMaterial({
          transparent: true, side: THREE.BackSide, depthWrite: false,
          vertexShader: `varying vec3 vNormal; void main(){ vNormal=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
          fragmentShader: `varying vec3 vNormal; void main(){ float rim=pow(1.0-max(dot(normalize(vNormal),vec3(0.0,0.0,1.0)),0.0),3.0); gl_FragColor=vec4(0.18,0.42,0.62,rim*.34); }`
        })
      );
      world.add(atmosphere);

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
      const infinityGlow = new THREE.Mesh(
        new THREE.TubeGeometry(infinityCurve, 224, .07, 10, true),
        new THREE.MeshBasicMaterial({ color: 0x70bfff, transparent: true, opacity: .2, depthWrite: false })
      );
      infinityGlow.scale.setScalar(.53);
      infinityGlow.rotation.set(.18, -.22, .12);
      core.add(infinityGlow);
      const infinityMaterial = new THREE.MeshStandardMaterial({
        color: 0xffe4a2, emissive: 0xe0a94f, emissiveIntensity: 1.45,
        metalness: .58, roughness: .18, transparent: true, opacity: 1
      });
      const infinityMark = new THREE.Mesh(new THREE.TubeGeometry(infinityCurve, 224, .032, 10, true), infinityMaterial);
      infinityMark.scale.setScalar(.53);
      infinityMark.rotation.set(.18, -.22, .12);
      infinityMark.position.z = .035;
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
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(venture.size, 40, 32), material);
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
        universeLayer.scale.setScalar(compact ? 0.48 : 1);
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
        coreMaterial.color.setHex(settings.style === "orbital" ? 0xd5e0e8 : palette.core); coreMaterial.emissive.setHex(palette.glow); coreMaterial.metalness = settings.style === "orbital" ? .18 : palette.metalness; coreMaterial.roughness = settings.style === "orbital" ? .78 : palette.roughness; coreMaterial.emissiveIntensity = settings.style === "orbital" ? .12 : palette.emissive;
        coreMaterial.transmission = settings.style === "glass" ? .48 : 0; coreMaterial.thickness = settings.style === "glass" ? .8 : 0;
        wireMaterial.color.setHex(palette.wire); wireMaterial.opacity = settings.style === "minimal" ? .08 : settings.style === "hacker" || settings.style === "wireframe" ? .72 : .32;
        wire.visible = settings.style !== "minimal";
        rings.forEach((ring, index) => { const material = ring.material as InstanceType<typeof THREE.MeshBasicMaterial>; material.color.setHex(palette.ring); material.opacity = settings.orbit === 0 ? 0 : (index === 1 ? .72 : .36) * settings.orbit / 100; ring.visible = settings.orbit > 0; });
        nodeMaterial.color.setHex(palette.wire); nodeMaterial.emissive.setHex(palette.glow); nodeMaterial.emissiveIntensity = palette.emissive;
        particlesMaterial.color.setHex(palette.ring); particles.visible = settings.particles;
        world.scale.setScalar(settings.scale / 100);
        keyLight.color.setHex(palette.wire); blueLight.color.setHex(palette.ring);
        if (!reducedMotion) {
          const t = elapsed * speed;
          diskUniforms.uTime.value = t;
          accretionDisk.rotation.z = t * .035;
          innerDisk.rotation.z = -t * .12;
          photonRing.rotation.y = Math.sin(t * .16) * .06;
          lensingArc.rotation.z = Math.sin(t * .12) * .12;
          farDisk.rotation.z = -t * .045;
          ionTailMaterial.uniforms.uTime.value = t;
          dustTailMaterial.uniforms.uTime.value = t * .72;
          comet.position.x = 5.8 - ((elapsed * .34) % 11.6);
          comet.position.y = -1.6 + Math.sin(t * .22) * .48;
          comet.rotation.z = Math.sin(t * .2) * .035;
          cometNucleus.rotation.set(t * .18, t * .24, t * .11);
          cometParticles.rotation.z = Math.sin(t * .3) * .035;
          galaxy.rotation.z = t * .012;
          nebulae.forEach((cloud, index) => { cloud.rotation.z = Math.sin(t * .035 + index) * .025; });
          distantPlanets.forEach((planet, index) => { planet.rotation.y = t * (.025 + index * .009); });
          meteors.forEach((meteor, index) => {
            meteor.position.x = 5.2 - ((elapsed * .62 + index * 4.7) % 10.4);
            meteor.position.y = 3.1 - ((elapsed * .31 + index * 2.2) % 6.2);
            meteor.rotation.z = -.12;
          });
          const targetRotationY = dragRotationY + (settings.pointer ? pointer.x * .12 : 0);
          const targetRotationX = dragRotationX + (settings.pointer ? -pointer.y * .08 : 0);
          world.rotation.y += (targetRotationY - world.rotation.y) * .018;
          world.rotation.x += (targetRotationX - world.rotation.x) * .018;
          core.rotation.y = t * .045; core.rotation.x = Math.sin(t * .12) * .035;
          cloudShell.rotation.y = -t * .058; cloudShell.rotation.x = Math.sin(t * .08) * .018;
          atmosphere.rotation.y = -t * .012;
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
        nebulaTextures.forEach((texture) => texture.dispose());
        comaTexture.dispose();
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
              <button type="button" key={venture.slug} onClick={() => { setSelectedVenture(venture); setDirectoryOpen(false); }}>{venture.name}</button>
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
