// src/components/hero/HeroParticles.tsx
"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

type HeroParticlesProps = {
  active?: boolean;
};

const LINK_DISTANCE = 120;
const LINK_DISTANCE_SQ = LINK_DISTANCE * LINK_DISTANCE;
const MAX_DPR = 2;
const DESKTOP_COUNT = 40;
const MOBILE_COUNT = 24;
const PARTICLE_SPEED = 0.35;

function createParticles(width: number, height: number, count: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (0.4 + Math.random() * 0.8) * PARTICLE_SPEED;
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 1 + Math.random() * 2,
    });
  }
  return particles;
}

export default function HeroParticles({ active = true }: HeroParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let rafId: number | null = null;
    let isDocumentHidden = document.hidden;

    const renderFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height);

      const len = particles.length;
      if (advance) {
        for (let i = 0; i < len; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) {
            p.x = 0;
            p.vx = Math.abs(p.vx);
          } else if (p.x > width) {
            p.x = width;
            p.vx = -Math.abs(p.vx);
          }

          if (p.y < 0) {
            p.y = 0;
            p.vy = Math.abs(p.vy);
          } else if (p.y > height) {
            p.y = height;
            p.vy = -Math.abs(p.vy);
          }
        }
      }

      // Draw connecting lines
      ctx.lineWidth = 1;
      for (let i = 0; i < len; i++) {
        const a = particles[i];
        for (let j = i + 1; j < len; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < LINK_DISTANCE_SQ) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / LINK_DISTANCE) * 0.1;
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(4)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw dots
      ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
      for (let i = 0; i < len; i++) {
        const p = particles[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.floor(rect.width));
      const nextHeight = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 768 ? MOBILE_COUNT : DESKTOP_COUNT;
      if (particles.length !== targetCount) {
        particles = createParticles(width, height, targetCount);
      } else {
        for (let i = 0; i < particles.length; i++) {
          particles[i].x = Math.min(particles[i].x, width);
          particles[i].y = Math.min(particles[i].y, height);
        }
      }

      renderFrame(false);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = () => {
      if (!active || isDocumentHidden || prefersReducedMotion) {
        rafId = null;
        return;
      }
      renderFrame(true);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (active && !isDocumentHidden && !prefersReducedMotion) {
        if (rafId === null) {
          rafId = window.requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
      }
    };

    const handleVisibilityChange = () => {
      isDocumentHidden = document.hidden;
      syncLoop();
    };

    resize();
    syncLoop();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      stopLoop();
      ro.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
    />
  );
}
