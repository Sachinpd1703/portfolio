// src/components/contact/scene/useCampParallax.ts
"use client";

import { useEffect, useRef, type RefObject } from "react";

export interface CampPoint {
  x: number;
  y: number;
}

interface UseCampParallaxOptions {
  active: boolean;
  reduced: boolean;
  /** Layer depth multipliers in order: [sky, farForest, campGround, foreground] */
  depths?: readonly [number, number, number, number];
  /** Optional per-layer Y-axis lock so bottom-anchored stages don't lift or clip */
  lockY?: readonly [boolean, boolean, boolean, boolean];
}

interface UseCampParallaxReturn {
  layerRefs: readonly [
    RefObject<HTMLDivElement | null>,
    RefObject<HTMLDivElement | null>,
    RefObject<HTMLDivElement | null>,
    RefObject<HTMLDivElement | null>,
  ];
  /** Normalized pointer (-1..1) smoothed per frame for flame wind & sky glow */
  smoothedNormRef: RefObject<CampPoint>;
  /** Raw client pointer coordinates for localized hover proximity */
  clientPointerRef: RefObject<CampPoint>;
}

const DEFAULT_DEPTHS: readonly [number, number, number, number] = [
  0.22, 0.48, 0.85, 1.3,
];

const DEFAULT_LOCK_Y: readonly [boolean, boolean, boolean, boolean] = [
  false,
  false,
  false,
  false,
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Drives 4 parallax scene layers directly via DOM transforms (zero React re-renders
 * and zero root CSS-variable subtree style invalidations). Travel scales with
 * viewport dimensions so 1366px laptops and 3840px 4K displays feel equally responsive.
 */
export function useCampParallax({
  active,
  reduced,
  depths = DEFAULT_DEPTHS,
  lockY = DEFAULT_LOCK_Y,
}: UseCampParallaxOptions): UseCampParallaxReturn {
  const skyRef = useRef<HTMLDivElement>(null);
  const forestRef = useRef<HTMLDivElement>(null);
  const campRef = useRef<HTMLDivElement>(null);
  const foregroundRef = useRef<HTMLDivElement>(null);

  const targetNormRef = useRef<CampPoint>({ x: 0, y: 0 });
  const smoothedNormRef = useRef<CampPoint>({ x: 0, y: 0 });
  const clientPointerRef = useRef<CampPoint>({ x: -9999, y: -9999 });
  const lastMoveTimeRef = useRef(0);
  const isTouchDeviceRef = useRef(false);

  const [d0, d1, d2, d3] = depths;
  const [ly0, ly1, ly2, ly3] = lockY;

  useEffect(() => {
    const layers = [
      skyRef.current,
      forestRef.current,
      campRef.current,
      foregroundRef.current,
    ];

    if (reduced) {
      layers.forEach((el) => {
        if (el) el.style.transform = "translate3d(0px, 0px, 0)";
      });
      smoothedNormRef.current = { x: 0, y: 0 };
      return;
    }

    if (!active) return;

    let maxShiftX = clamp(window.innerWidth * 0.022, 18, 46);
    let maxShiftY = clamp(window.innerHeight * 0.014, 10, 24);

    const handleResize = () => {
      maxShiftX = clamp(window.innerWidth * 0.022, 18, 46);
      maxShiftY = clamp(window.innerHeight * 0.014, 10, 24);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        isTouchDeviceRef.current = true;
        return;
      }
      isTouchDeviceRef.current = false;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      targetNormRef.current = {
        x: clamp((e.clientX / vw - 0.5) * 2, -1, 1),
        y: clamp((e.clientY / vh - 0.5) * 2, -1, 1),
      };
      clientPointerRef.current = { x: e.clientX, y: e.clientY };
      lastMoveTimeRef.current = performance.now();
    };

    const handlePointerLeave = () => {
      targetNormRef.current = { x: 0, y: 0 };
      clientPointerRef.current = { x: -9999, y: -9999 };
    };

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    let rafId = 0;
    const layerDepths = [d0, d1, d2, d3];
    const layerLockY = [ly0, ly1, ly2, ly3];

    const tick = (now: number) => {
      const idle =
        isTouchDeviceRef.current || now - lastMoveTimeRef.current > 3200;

      const goalX = idle
        ? Math.sin(now / 2800) * 0.35
        : targetNormRef.current.x;
      const goalY = idle
        ? Math.cos(now / 3400) * 0.22
        : targetNormRef.current.y;

      const cur = smoothedNormRef.current;
      cur.x += (goalX - cur.x) * 0.065;
      cur.y += (goalY - cur.y) * 0.065;

      for (let i = 0; i < layers.length; i++) {
        const el = layers[i];
        if (!el) continue;
        const depth = layerDepths[i];
        const tx = -(cur.x * maxShiftX * depth);
        const ty = layerLockY[i] ? 0 : -(cur.y * maxShiftY * depth);
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, [active, reduced, d0, d1, d2, d3, ly0, ly1, ly2, ly3]);

  return {
    layerRefs: [skyRef, forestRef, campRef, foregroundRef] as const,
    smoothedNormRef,
    clientPointerRef,
  };
}
