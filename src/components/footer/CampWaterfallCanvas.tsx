// src/components/footer/CampWaterfallCanvas.tsx
"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getWaterfallBounds } from "@/components/contact/scene/CampRiverCanvas";

interface WaterfallStreak {
  u: number; // Horizontal position normalized inside waterfall band (0..1)
  yNorm: number; // Vertical position normalized (0..1)
  speed: number;
  len: number;
  width: number;
  alpha: number;
  warm: boolean;
}

interface MistPuff {
  u: number; // Position across splash pool
  yOffset: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface CampWaterfallCanvasProps {
  footerRef: RefObject<HTMLElement | null>;
  active: boolean;
  reduced: boolean;
}

function makeStreaks(count: number): WaterfallStreak[] {
  const streaks: WaterfallStreak[] = [];
  for (let i = 0; i < count; i++) {
    const u = Math.random();
    streaks.push({
      u,
      yNorm: Math.random(),
      speed: 0.45 + Math.random() * 0.75,
      len: 28 + Math.random() * 68,
      width: 1.1 + Math.random() * 2.2,
      alpha: 0.14 + Math.random() * 0.3,
      warm: u < 0.34 && Math.random() < 0.38,
    });
  }
  return streaks;
}

function makeMistPuffs(count: number): MistPuff[] {
  const puffs: MistPuff[] = [];
  for (let i = 0; i < count; i++) {
    puffs.push({
      u: Math.random(),
      yOffset: Math.random() * 32,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(0.18 + Math.random() * 0.42),
      r: 12 + Math.random() * 26,
      life: Math.random() * 110,
      maxLife: 85 + Math.random() * 65,
    });
  }
  return puffs;
}

export function CampWaterfallCanvas({
  footerRef,
  active,
  reduced,
}: CampWaterfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollProgressRef = useRef(0.35);

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: footerEl,
        start: "top bottom",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, footerEl);

    return () => ctx.revert();
  }, [footerRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let rafId = 0;
    let lastNow = performance.now();

    const streaks = makeStreaks(72);
    const mistPuffs = makeMistPuffs(28);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(rect.width));
      H = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("resize", resize);

    const drawFrame = (dtSec: number, tSec: number, animate: boolean) => {
      ctx.clearRect(0, 0, W, H);
      if (W <= 0 || H <= 0) return;

      const wf = getWaterfallBounds(W);
      const progress = reduced ? 1 : Math.max(0.08, scrollProgressRef.current);
      const poolTop = H * 0.72;

      // 1. Dark midnight stone cliff face behind the waterfall
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, "#0b122b");
      bgGrad.addColorStop(0.55, "#070c1e");
      bgGrad.addColorStop(1, "#040714");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle layered cliff ledges left & right of the waterfall chute
      ctx.fillStyle = "rgba(15, 24, 52, 0.55)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(wf.left + 12, 0);
      ctx.quadraticCurveTo(wf.left - 8, H * 0.45, wf.left - 24, poolTop + 18);
      ctx.lineTo(0, poolTop + 34);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(W, 0);
      ctx.lineTo(wf.right - 12, 0);
      ctx.quadraticCurveTo(wf.right + 8, H * 0.45, wf.right + 24, poolTop + 18);
      ctx.lineTo(W, poolTop + 34);
      ctx.closePath();
      ctx.fill();

      // 2. Main falling waterfall column flaring gently into the splash pool
      const flare = 24 + progress * 22;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(wf.left, 0);
      ctx.lineTo(wf.right, 0);
      ctx.quadraticCurveTo(wf.right + flare * 0.45, poolTop * 0.65, wf.right + flare, poolTop + 26);
      ctx.lineTo(wf.left - flare, poolTop + 26);
      ctx.quadraticCurveTo(wf.left - flare * 0.45, poolTop * 0.65, wf.left, 0);
      ctx.closePath();

      const cascadeGrad = ctx.createLinearGradient(0, 0, 0, poolTop + 28);
      cascadeGrad.addColorStop(0, `rgba(74, 128, 212, ${(0.22 + progress * 0.24).toFixed(3)})`);
      cascadeGrad.addColorStop(0.5, `rgba(92, 162, 238, ${(0.2 + progress * 0.26).toFixed(3)})`);
      cascadeGrad.addColorStop(1, `rgba(145, 210, 255, ${(0.28 + progress * 0.28).toFixed(3)})`);
      ctx.fillStyle = cascadeGrad;
      ctx.fill();
      ctx.clip();

      // Vertical waterfall streaks
      const speedBoost = 0.55 + progress * 1.45;
      for (const s of streaks) {
        if (animate) {
          s.yNorm += s.speed * speedBoost * dtSec;
          if (s.yNorm > 1.15) s.yNorm = -0.15;
        }
        const spreadFactor = Math.max(0, s.yNorm) * flare;
        const x =
          wf.left -
          spreadFactor +
          s.u * (wf.spanWidth + spreadFactor * 2) +
          Math.sin(tSec * 2.2 + s.u * 12) * 2;
        const y = s.yNorm * (poolTop + 24);
        const a = s.alpha * (0.45 + progress * 0.75);

        ctx.strokeStyle = s.warm
          ? `rgba(255, 192, 118, ${(a * 0.55).toFixed(3)})`
          : `rgba(205, 236, 255, ${a.toFixed(3)})`;
        ctx.lineWidth = s.width;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, y - s.len);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Glowing bottom splash pool across the base of the footer
      const poolGlow = ctx.createRadialGradient(
        wf.center,
        H * 0.88,
        16,
        wf.center,
        H * 0.88,
        Math.max(wf.spanWidth * 0.92, W * 0.42),
      );
      poolGlow.addColorStop(0, `rgba(118, 200, 255, ${(0.24 + progress * 0.16).toFixed(3)})`);
      poolGlow.addColorStop(0.48, `rgba(48, 96, 178, ${(0.18 + progress * 0.1).toFixed(3)})`);
      poolGlow.addColorStop(1, "rgba(7, 12, 30, 0)");
      ctx.fillStyle = poolGlow;
      ctx.fillRect(0, poolTop - 40, W, H - poolTop + 40);

      // Pool water plane & calm elliptical wave rings at bottom
      const poolBaseGrad = ctx.createLinearGradient(0, poolTop, 0, H);
      poolBaseGrad.addColorStop(0, "rgba(11, 20, 48, 0)");
      poolBaseGrad.addColorStop(0.35, "rgba(15, 29, 68, 0.72)");
      poolBaseGrad.addColorStop(1, "rgba(8, 14, 34, 0.96)");
      ctx.fillStyle = poolBaseGrad;
      ctx.fillRect(0, poolTop, W, H - poolTop);

      // Frothy splash rings where the waterfall hits the pool
      for (let r = 0; r < 3; r++) {
        const phase = animate ? (tSec * 0.6 + r * 0.33) % 1 : 0.25 + r * 0.28;
        const rx = (wf.spanWidth * 0.56 + 40) * (0.55 + phase * 0.72);
        const ry = 10 + phase * 14;
        const alpha = (1 - phase) * (0.22 + progress * 0.18);
        ctx.strokeStyle = `rgba(190, 232, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(wf.center, poolTop + 14, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Rising splash mist puffs along the impact zone
      for (const puff of mistPuffs) {
        if (animate) {
          puff.life += dtSec * 60;
          puff.u += (puff.vx * dtSec * 60) / Math.max(200, wf.spanWidth);
          puff.yOffset += puff.vy * dtSec * 60;
          if (puff.life >= puff.maxLife) {
            puff.life = 0;
            puff.u = Math.random();
            puff.yOffset = Math.random() * 20;
          }
        }
        const lifeRatio = puff.life / puff.maxLife;
        const alpha = Math.sin(lifeRatio * Math.PI) * (0.09 + progress * 0.08);
        const px = wf.left - 28 + puff.u * (wf.spanWidth + 56);
        const py = poolTop + 16 + puff.yOffset;

        const mGrad = ctx.createRadialGradient(px, py, 2, px, py, puff.r);
        mGrad.addColorStop(0, `rgba(196, 232, 255, ${alpha.toFixed(3)})`);
        mGrad.addColorStop(1, "rgba(196, 232, 255, 0)");
        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.arc(px, py, puff.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (reduced || !active) {
      drawFrame(0, 0, false);
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", resize);
      };
    }

    const loop = (now: number) => {
      const dtSec = Math.min((now - lastNow) * 0.001, 0.05);
      lastNow = now;
      drawFrame(dtSec, now * 0.001, true);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [active, reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 block h-full w-full"
    />
  );
}
