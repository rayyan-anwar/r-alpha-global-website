"use client";

import { useEffect, useRef } from "react";

export default function ThreeDExperience() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    let frame = 0;
    let cleanup: (() => void) | undefined;

    const host = hostRef.current;
    if (!host) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    void import("three").then((THREE) => {
      if (disposed || !host) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
      } catch {
        host.dataset.webgl = "unavailable";
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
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
      const keyLight = new THREE.PointLight(0xd9b978, 34, 30);
      keyLight.position.set(4, 4, 6);
      scene.add(keyLight);
      const blueLight = new THREE.PointLight(0x4c8fe8, 24, 25);
      blueLight.position.set(-4, -2, 3);
      scene.add(blueLight);

      const coreGeometry = new THREE.IcosahedronGeometry(1.22, 2);
      const coreMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x172d4d,
        metalness: 0.72,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.16,
        emissive: 0x173b67,
        emissiveIntensity: 0.42,
      });
      const core = new THREE.Mesh(coreGeometry, coreMaterial);
      world.add(core);

      const wire = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.27, 1),
        new THREE.MeshBasicMaterial({ color: 0xc8a96a, wireframe: true, transparent: true, opacity: 0.32 }),
      );
      world.add(wire);

      const rings: InstanceType<typeof THREE.Mesh>[] = [];
      [1.8, 2.18, 2.55].forEach((radius, index) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(radius, index === 1 ? 0.012 : 0.008, 8, 180),
          new THREE.MeshBasicMaterial({
            color: index === 1 ? 0xc8a96a : 0x78a9e8,
            transparent: true,
            opacity: index === 1 ? 0.72 : 0.36,
          }),
        );
        ring.rotation.set(0.72 + index * 0.38, 0.35 + index * 0.22, index * 0.7);
        world.add(ring);
        rings.push(ring);
      });

      const nodes = new THREE.Group();
      const nodeGeometry = new THREE.OctahedronGeometry(0.075, 0);
      const nodeMaterial = new THREE.MeshStandardMaterial({ color: 0xd9b978, metalness: 0.6, roughness: 0.24, emissive: 0x8b682c, emissiveIntensity: 0.5 });
      for (let i = 0; i < 18; i += 1) {
        const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
        const angle = (i / 18) * Math.PI * 2;
        const radius = 2.85 + (i % 3) * 0.16;
        node.position.set(Math.cos(angle) * radius, Math.sin(angle * 1.7) * 1.65, Math.sin(angle) * 1.1);
        nodes.add(node);
      }
      world.add(nodes);

      const particleCount = window.innerWidth < 700 ? 240 : 520;
      const particlePositions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i += 1) {
        particlePositions[i * 3] = (Math.random() - 0.5) * 11;
        particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
        particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 5;
      }
      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
      const particles = new THREE.Points(
        particleGeometry,
        new THREE.PointsMaterial({ color: 0x9bbce6, size: 0.018, transparent: true, opacity: 0.55, sizeAttenuation: true }),
      );
      scene.add(particles);

      const pointer = { x: 0, y: 0 };
      const onPointerMove = (event: PointerEvent) => {
        const bounds = host.getBoundingClientRect();
        pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
        pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
      };
      host.addEventListener("pointermove", onPointerMove, { passive: true });

      const resize = () => {
        const width = Math.max(1, host.clientWidth);
        const height = Math.max(1, host.clientHeight);
        camera.aspect = width / height;
        camera.position.x = width < 600 ? 0.35 : 0;
        camera.position.z = width < 600 ? 10.5 : 9;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(host);
      resize();

      let visible = true;
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      });
      visibilityObserver.observe(host);

      const clock = new THREE.Clock();
      const render = () => {
        frame = window.requestAnimationFrame(render);
        if (!visible) return;
        const elapsed = clock.getElapsedTime();
        if (!reducedMotion) {
          world.rotation.y += (pointer.x * 0.12 - world.rotation.y) * 0.018;
          world.rotation.x += (-pointer.y * 0.08 - world.rotation.x) * 0.018;
          core.rotation.y = elapsed * 0.12;
          core.rotation.x = Math.sin(elapsed * 0.22) * 0.12;
          wire.rotation.copy(core.rotation);
          rings.forEach((ring, index) => {
            ring.rotation.z += (index % 2 ? -1 : 1) * 0.0009;
          });
          nodes.rotation.y = -elapsed * 0.045;
          particles.rotation.y = elapsed * 0.006;
        }
        renderer.render(scene, camera);
      };
      render();

      cleanup = () => {
        window.cancelAnimationFrame(frame);
        observer.disconnect();
        visibilityObserver.disconnect();
        host.removeEventListener("pointermove", onPointerMove);
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
            object.geometry.dispose();
            const material = object.material;
            if (Array.isArray(material)) material.forEach((item) => item.dispose());
            else material.dispose();
          }
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    }).catch(() => {
      if (host) host.dataset.webgl = "unavailable";
    });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return <div ref={hostRef} className="hero-3d-scene" aria-hidden="true" data-webgl="loading" />;
}
