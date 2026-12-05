"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type EffectMode = "sparkle" | "bubbles" | "confetti" | "off";
type Particle = {
  x: number; y: number; vx: number; vy: number; life: number;
  size: number; hue: number; rotation: number; spin: number;
};

const modes: { value: EffectMode; label: string }[] = [
  { value: "sparkle", label: "Sparkles" },
  { value: "bubbles", label: "Bubbles" },
  { value: "confetti", label: "Confetti" },
  { value: "off", label: "Off" },
];

export default function InteractionSprinkles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<EffectMode>("sparkle");
  const pathname = usePathname();

  useEffect(() => {
    const canvas = canvasRef.current;
    const page = document.getElementById("main-content");
    const context = canvas?.getContext("2d");
    if (!canvas || !page || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = window.innerWidth;
    let height = window.innerHeight;
    let frame = 0;
    let lastTouchAt = 0;
    let lastTouchX = 0;
    let lastTouchY = 0;
    const particles: Particle[] = [];
    const maxParticles = 110;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const isInsidePage = (target: EventTarget | null) =>
      target instanceof Node && page.contains(target) &&
      !(target instanceof Element && target.closest(".interaction-effect-picker"));

    const addParticles = (x: number, y: number, count: number, power: number) => {
      if (mode === "off" || reducedMotion.matches) return;
      for (let i = 0; i < count && particles.length < maxParticles; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = power * (0.45 + Math.random() * 0.8);
        particles.push({
          x, y, vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (mode === "bubbles" ? 1.2 : 0.5),
          life: mode === "bubbles" ? 1.2 + Math.random() * 0.5 : 0.7 + Math.random() * 0.45,
          size: mode === "confetti" ? 2.2 + Math.random() * 3 : 1.5 + Math.random() * 2.5,
          hue: Math.random() > 0.3 ? 38 + Math.random() * 18 : 195 + Math.random() * 35,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.18,
        });
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!isInsidePage(event.target) || (event.pointerType === "mouse" && event.button !== 0)) return;
      addParticles(event.clientX, event.clientY, mode === "confetti" ? 18 : 12, mode === "bubbles" ? 1.35 : 2.2);
      if (event.pointerType === "touch") {
        lastTouchAt = performance.now();
        lastTouchX = event.clientX;
        lastTouchY = event.clientY;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !isInsidePage(event.target)) return;
      const now = performance.now();
      const dx = event.clientX - lastTouchX;
      const dy = event.clientY - lastTouchY;
      if (now - lastTouchAt < 70 || dx * dx + dy * dy < 24 * 24) return;
      addParticles(event.clientX, event.clientY, mode === "confetti" ? 4 : 3, 0.9);
      lastTouchAt = now;
      lastTouchX = event.clientX;
      lastTouchY = event.clientY;
    };

    const onWheel = (event: WheelEvent) => {
      if (!isInsidePage(event.target) || Math.abs(event.deltaY) < 8) return;
      const target = event.target as Element;
      const rect = target.getBoundingClientRect();
      const x = event.clientX || Math.min(Math.max(rect.left + rect.width / 2, 0), width);
      const y = event.clientY || Math.min(Math.max(rect.top + rect.height / 2, 0), height);
      addParticles(x, y, 2, 0.65);
    };

    const render = () => {
      context.clearRect(0, 0, width, height);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += mode === "bubbles" ? -0.012 : 0.035;
        p.vx *= 0.985;
        p.vy *= 0.99;
        p.rotation += p.spin;
        p.life -= mode === "bubbles" ? 0.009 : 0.018;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        const alpha = Math.min(1, p.life * 1.5);
        context.save();
        context.globalAlpha = alpha;
        context.fillStyle = `hsla(${p.hue}, 88%, 72%, .9)`;
        context.strokeStyle = `hsla(${p.hue}, 90%, 78%, .9)`;
        context.shadowColor = context.fillStyle;
        context.shadowBlur = mode === "sparkle" ? 10 : 5;
        if (mode === "bubbles") {
          context.beginPath();
          context.lineWidth = 1.3;
          context.arc(p.x, p.y, p.size * alpha * 1.8, 0, Math.PI * 2);
          context.stroke();
        } else if (mode === "confetti") {
          context.translate(p.x, p.y);
          context.rotate(p.rotation);
          context.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
        } else {
          context.beginPath();
          context.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
          context.fill();
        }
        context.restore();
      }
      frame = window.requestAnimationFrame(render);
    };

    resize();
    frame = window.requestAnimationFrame(render);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("wheel", onWheel);
      particles.length = 0;
    };
  }, [mode, pathname]);

  return (
    <>
      <canvas ref={canvasRef} className="interaction-sprinkles" aria-hidden="true" />
      <label className="interaction-effect-picker">
        <span>Page effect</span>
        <select value={mode} onChange={(event) => setMode(event.target.value as EffectMode)} aria-label="Choose page interaction effect">
          {modes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </label>
    </>
  );
}
