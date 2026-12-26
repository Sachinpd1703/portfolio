// src/components/hero/clouds/useNormalizedParallax.ts
"use client";

import { useEffect } from "react";
import { useMotionValue, useSpring } from "framer-motion";

interface NormalizedParallaxOptions {
  maxX: number;
  maxY: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function useNormalizedParallax({
  maxX,
  maxY,
  active = true,
  stiffness = 45,
  damping = 18,
  mass = 1,
}: NormalizedParallaxOptions) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness, damping, mass });
  const y = useSpring(rawY, { stiffness, damping, mass });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reset = () => {
      rawX.set(0);
      rawY.set(0);
    };

    if (!active) {
      reset();
      return;
    }

    const isCoarsePointer = window.matchMedia(
      "(hover: none), (pointer: coarse)",
    ).matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (isCoarsePointer || prefersReducedMotion) {
      reset();
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const nx = clamp((event.clientX / vw) * 2 - 1, -1, 1);
      const ny = clamp((event.clientY / vh) * 2 - 1, -1, 1);
      rawX.set(nx * maxX);
      rawY.set(ny * maxY);
    };

    const handlePointerLeave = () => reset();

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, [active, maxX, maxY, rawX, rawY]);

  return { x, y };
}
