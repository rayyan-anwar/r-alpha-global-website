"use client";

import { useEffect, useRef } from "react";

type Sprinkle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  hue: number;
};

export default function InteractionSprinkles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let frame = 0;
    let lastTouchAt = 0;
    let lastTouchX = 0;
    let lastTouchY = 0;
    const particles: Sprinkle[] = [];
    const maxParticles = 150;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const burst = (x: number, y: number, amount: number, power: number) => {
      for (let index = 0; index < amount && particles.length < maxParticles; index += 1) {
        const angle = (Math.PI * 2 * index) / amount + Math.random() * 0.45;
        const speed = power * (0.45 + Math.random() * 0.8);
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * 0.7,
          life: 0.65 + Math.random() * 0.45,
          size: 1.1 + Math.random() * 2.2,
          hue: Math.random() > 0.28 ? 42 + Math.random() * 10 : 205 + Math.random() * 25,
        });
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      burst(event.clientX, event.clientY, event.pointerType === "touch" ? 15 : 12, 2.4);
      if (event.pointerType === "touch") {
        lastTouchAt = performance.now();
        lastTouchX = event.clientX;
        lastTouchY = event.clientY;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      const now = performance.now();
      const dx = event.clientX - lastTouchX;
      const dy = event.clientY - lastTouchY;
      if (now - lastTouchAt < 65 || dx * dx + dy * dy < 22 * 22) return;
      burst(event.clientX, event.clientY, 3, 1.05);
      lastTouchAt = now;
      lastTouchX = event.clientX;
      lastTouchY = event.clientY;
    };

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 8) return;
      burst(event.clientX || width * 0.5, event.clientY || height * 0.5, 2, 0.8);
    };

    const render = () => {
      context.clearRect(0, 0, width, height);
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.035;
        particle.vx *= 0.985;
        particle.vy *= 0.985;
        particle.life -= 0.018;

        if (particle.life <= 0) {
          particles.splice(index, 1);
          continue;
        }

        const alpha = Math.min(1, particle.life * 1.5);
        context.save();
        context.globalAlpha = alpha;
        context.fillStyle = `hsla(${particle.hue}, 82%, 72%, 1)`;
        context.shadowColor = `hsla(${particle.hue}, 90%, 68%, .9)`;
        context.shadowBlur = 9;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size * alpha, 0, Math.PI * 2);
        context.fill();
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
  }, []);

  return <canvas ref={canvasRef} className="interaction-sprinkles" aria-hidden="true" />;
}
