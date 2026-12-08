// src/components/contact/scene/CampRiverCanvas.tsx
"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// ============================================================================
// TWEAKABLE RIVER & WATERFALL LIP SETTINGS
// ============================================================================
export const WATER_CONFIG = {
  /** Horizontal waterfall cascade bounds as viewport width ratio [left, right] */
  waterfallDesktopSpan: [0.3, 0.7] as const,
  waterfallMobileSpan: [0.18, 0.82] as const,
  /** River pond surface bounds as viewport width ratio [left, right] */
  riverDesktopSpan: [0.16, 0.78] as const,
  riverMobileSpan: [0.06, 0.94] as const,
  /** Maximum active cursor/click ripples */
  maxRipples: 14,
} as const;

export function getWaterfallBounds(width: number) {
  const isMobile = width < 640;
  const [leftPct, rightPct] = isMobile
    ? WATER_CONFIG.waterfallMobileSpan
    : WATER_CONFIG.waterfallDesktopSpan;
  return {
    left: width * leftPct,
    right: width * rightPct,
    center: width * ((leftPct + rightPct) / 2),
    spanWidth: width * (rightPct - leftPct),
  };
}

interface WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
}

interface CampRiverCanvasProps {
  active: boolean;
  reduced: boolean;
  fireRgb: string;
  fireIntensity: "embers" | "cozy" | "roaring" | "burst";
  fireAnchorRef: RefObject<HTMLDivElement | null>;
}

const FIRE_INTENSITY_FACTOR: Record<
  CampRiverCanvasProps["fireIntensity"],
  number
> = {
  embers: 0.45,
  cozy: 0.85,
  roaring: 1.12,
  burst: 1.35,
};

export function CampRiverCanvas({
  active,
  reduced,
  fireRgb,
  fireIntensity,
  fireAnchorRef,
}: CampRiverCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollProgressRef = useRef(0);
  const fireFactorRef = useRef(FIRE_INTENSITY_FACTOR[fireIntensity]);
  const rgbRef = useRef<number[]>([255, 140, 50]);
  const ripplesRef = useRef<WaterRipple[]>([]);
  const fireNormXRef = useRef(0.32);

  useEffect(() => {
    fireFactorRef.current = FIRE_INTENSITY_FACTOR[fireIntensity];
  }, [fireIntensity]);

  useEffect(() => {
    const parsed = fireRgb.trim().split(/\s+/).map(Number);
    if (parsed.length === 3 && parsed.every(Number.isFinite)) {
      rgbRef.current = parsed;
    }
  }, [fireRgb]);

  // Scrubbed scroll progress as user scrolls past Contact toward the Footer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = gsap.context(() => {
      const contactEl = document.getElementById("contact-section");
      if (!contactEl) return;

      ScrollTrigger.create({
        trigger: contactEl,
        start: "bottom bottom",
        end: () => {
          const footer = document.getElementById("footer-section");
          const h = footer?.offsetHeight ?? 400;
          return `bottom+=${Math.max(320, Math.min(480, h))} bottom`;
        },
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, canvas);

    return () => ctx.revert();
  }, []);

  // Pointer & click ripples on the calm river surface
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduced) return;

    let lastMoveAt = 0;

    const spawnRipple = (
      clientX: number,
      clientY: number,
      isClick: boolean,
    ) => {
      const rect = canvas.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return;
      }

      const x = clientX - rect.left;
      const y = clientY - rect.top;
      // Only spawn ripples in the open water zone between the rocks
      const isMobile = rect.width < 640;
      const [minPct, maxPct] = isMobile
        ? WATER_CONFIG.riverMobileSpan
        : WATER_CONFIG.riverDesktopSpan;
      if (x < rect.width * minPct || x > rect.width * maxPct) return;
      if (y < rect.height * 0.16) return;

      const ripples = ripplesRef.current;
      if (ripples.length >= WATER_CONFIG.maxRipples) {
        ripples.shift();
      }
      ripples.push({
        x,
        y,
        radius: isClick ? 5 : 3,
        maxRadius: isClick ? 56 : 28,
        alpha: isClick ? 0.58 : 0.28,
        speed: isClick ? 0.9 : 0.55,
      });
    };

    const handleMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveAt < 140) return;
      lastMoveAt = now;
      spawnRipple(e.clientX, e.clientY, false);
    };

    const handleDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a, form, input, textarea, label")) return;
      spawnRipple(e.clientX, e.clientY, true);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
    };
  }, [reduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let rafId = 0;

    const measureFireAnchor = () => {
      const canvasRect = canvas.getBoundingClientRect();
      const fireRect = fireAnchorRef.current?.getBoundingClientRect();
      if (canvasRect.width > 0 && fireRect && fireRect.width > 0) {
        const relX =
          (fireRect.left + fireRect.width / 2 - canvasRect.left) /
          canvasRect.width;
        fireNormXRef.current = Math.max(0.18, Math.min(0.65, relX));
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(rect.width));
      H = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureFireAnchor();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("resize", resize);

    const drawFrame = (tSec: number) => {
      ctx.clearRect(0, 0, W, H);
      if (W <= 0 || H <= 0) return;

      const isMobile = W < 640;
      const [rLeftPct, rRightPct] = isMobile
        ? WATER_CONFIG.riverMobileSpan
        : WATER_CONFIG.riverDesktopSpan;
      const riverLeft = W * rLeftPct;
      const riverRight = W * rRightPct;
      const riverTop = H * 0.14;

      const wf = getWaterfallBounds(W);
      const spill = scrollProgressRef.current;
      const [fr, fg, fb] = rgbRef.current;
      const fireIntensityMult = fireFactorRef.current;
      const fireX = W * fireNormXRef.current;

      // 1. Curved midnight river pond silhouette fading seamlessly into the bottom lip
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(riverLeft - W * 0.03, H);
      ctx.quadraticCurveTo(
        riverLeft + (riverRight - riverLeft) * 0.14,
        riverTop + H * 0.08,
        (riverLeft + riverRight) * 0.5,
        riverTop,
      );
      ctx.quadraticCurveTo(
        riverRight - (riverRight - riverLeft) * 0.14,
        riverTop + H * 0.08,
        riverRight + W * 0.03,
        H,
      );
      ctx.closePath();

      const waterGrad = ctx.createLinearGradient(0, riverTop, 0, H);
      waterGrad.addColorStop(0, "rgba(18, 28, 62, 0.88)");
      waterGrad.addColorStop(0.55, "rgba(15, 25, 56, 0.96)");
      waterGrad.addColorStop(1, "rgba(11, 18, 43, 1)");
      ctx.fillStyle = waterGrad;
      ctx.fill();
      ctx.clip();

      // Subtle cool moonlight sheen across the open surface
      const moonGrad = ctx.createRadialGradient(
        wf.center,
        H * 0.48,
        8,
        wf.center,
        H * 0.55,
        W * 0.34,
      );
      moonGrad.addColorStop(0, "rgba(122, 168, 232, 0.18)");
      moonGrad.addColorStop(1, "rgba(18, 28, 62, 0)");
      ctx.fillStyle = moonGrad;
      ctx.fillRect(0, 0, W, H);

      // 2. Campfire warm water reflection bands directly underneath the flame
      const bandCount = 11;
      for (let i = 0; i < bandCount; i++) {
        const ratio = i / (bandCount - 1);
        const yBase = riverTop + 8 + ratio * (H - riverTop - 10);
        const sway =
          Math.sin(tSec * 2.6 + i * 1.15) * (4 + ratio * 7) +
          Math.cos(tSec * 1.7 - i * 0.7) * 3;
        const halfLen =
          (22 + ratio * 42) *
          (0.84 + 0.18 * Math.sin(tSec * 3.4 + i)) *
          Math.min(1.2, fireIntensityMult);
        const ribbonPull = spill * ratio * 10;
        const alpha =
          (0.38 - ratio * 0.18) * Math.min(1.15, fireIntensityMult);

        ctx.strokeStyle = `rgba(${fr}, ${Math.min(220, fg + 35)}, ${fb + 20}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 2.4 + ratio * 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(fireX - halfLen + sway, yBase);
        ctx.quadraticCurveTo(
          fireX + sway * 0.5,
          yBase + ribbonPull,
          fireX + halfLen + sway,
          yBase,
        );
        ctx.stroke();
      }

      // 3. Soft shimmering moonlight wave lines across the wider pond
      ctx.lineCap = "round";
      for (let i = 0; i < 10; i++) {
        const ratio = i / 9;
        const y = riverTop + 10 + ratio * (H - riverTop - 16);
        const waveShift = Math.sin(tSec * 1.4 + i * 1.7) * 18;
        const xStart =
          riverLeft + (riverRight - riverLeft) * (0.18 + (i % 3) * 0.16) + waveShift;
        const len = 34 + (i % 4) * 18;
        ctx.strokeStyle = `rgba(148, 190, 245, ${(0.08 + (1 - ratio) * 0.09).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(xStart, y);
        ctx.lineTo(xStart + len, y);
        ctx.stroke();
      }

      // 4. Cursor / click expanding ripples
      const ripples = ripplesRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += rp.speed;
        rp.alpha *= 0.968;
        if (rp.radius >= rp.maxRadius || rp.alpha <= 0.02) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(175, 215, 255, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(
          rp.x,
          rp.y,
          rp.radius,
          rp.radius * 0.34,
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }

      // 5. Scroll-triggered Waterfall Brink Overflow (morphs river lip into cascade)
      if (spill > 0.015) {
        const brinkTop = H * (0.64 - spill * 0.28);
        const ribbonCount = 16;

        // Luminous top brink mist / foam highlight along the waterfall crest
        const lipGrad = ctx.createLinearGradient(0, brinkTop, 0, H);
        lipGrad.addColorStop(0, `rgba(145, 200, 255, ${(spill * 0.14).toFixed(3)})`);
        lipGrad.addColorStop(0.55, `rgba(110, 175, 245, ${(spill * 0.32).toFixed(3)})`);
        lipGrad.addColorStop(1, `rgba(175, 224, 255, ${(spill * 0.46).toFixed(3)})`);
        ctx.fillStyle = lipGrad;
        ctx.fillRect(wf.left, brinkTop, wf.spanWidth, H - brinkTop);

        for (let i = 0; i < ribbonCount; i++) {
          const u = (i + 0.5) / ribbonCount;
          const rx = wf.left + u * wf.spanWidth;
          const flowOffset = ((tSec * (1.2 + spill * 2.4) + u * 3.7) % 1) * (H - brinkTop);
          const streakY = brinkTop + flowOffset;
          const streakLen = Math.min(H - streakY, 18 + spill * 26);

          const isFireLit = Math.abs(rx - fireX) < 52;
          ctx.strokeStyle = isFireLit
            ? `rgba(${fr}, ${Math.min(230, fg + 55)}, ${fb + 40}, ${(0.28 * spill).toFixed(3)})`
            : `rgba(186, 226, 255, ${(0.26 * spill).toFixed(3)})`;
          ctx.lineWidth = 1.8 + (i % 3) * 0.8;
          ctx.beginPath();
          ctx.moveTo(rx, Math.max(brinkTop, streakY - 8));
          ctx.quadraticCurveTo(
            rx + Math.sin(tSec * 3 + i) * 2.5,
            streakY + streakLen * 0.5,
            rx,
            Math.min(H, streakY + streakLen),
          );
          ctx.stroke();
        }
      }

      // Soft shoreline highlight curve at upper bank rim
      ctx.strokeStyle = "rgba(115, 158, 224, 0.24)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(riverLeft, riverTop + H * 0.26);
      ctx.quadraticCurveTo(
        (riverLeft + riverRight) * 0.5,
        riverTop + 2,
        riverRight,
        riverTop + H * 0.26,
      );
      ctx.stroke();

      ctx.restore();
    };

    if (reduced) {
      drawFrame(0);
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", resize);
      };
    }

    if (!active) {
      drawFrame(0);
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", resize);
      };
    }

    const loop = (now: number) => {
      drawFrame(now * 0.001);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [active, reduced, fireAnchorRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none block h-full w-full"
    />
  );
}
