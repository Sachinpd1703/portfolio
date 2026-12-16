// src/components/contact/scene/Campfire.tsx
"use client";

import Image from "next/image";
import { useEffect, useId, useRef, type RefObject } from "react";
import type { CampPoint } from "./useCampParallax";

export type FireIntensity = "embers" | "cozy" | "roaring" | "burst";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  r: number;
}

interface CampfireProps {
  intensity: FireIntensity;
  fireRgb: string;
  active: boolean;
  reduced: boolean;
  smoothedNormRef: RefObject<CampPoint>;
  onToggle: () => void;
  /** Set false when campfire wood logs are already baked into Master-Frame.svg */
  showWood?: boolean;
}

const FLAME_SCALE: Record<FireIntensity, number> = {
  embers: 0.45,
  cozy: 0.96,
  roaring: 1.24,
  burst: 1.48,
};

const SPARK_RATE: Record<FireIntensity, number> = {
  embers: 0.14,
  cozy: 0.38,
  roaring: 0.9,
  burst: 3.1,
};

export function Campfire({
  intensity,
  fireRgb,
  active,
  reduced,
  smoothedNormRef,
  onToggle,
  showWood = true,
}: CampfireProps) {
  const rawId = useId().replace(/:/g, "");
  const filterId = `camp-flame-warp-${rawId}`;
  const gradId = `camp-flame-grad-${rawId}`;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flameWrapRef = useRef<HTMLDivElement>(null);
  const intensityRef = useRef(intensity);
  const rgbRef = useRef<number[]>([255, 140, 50]);
  const sparksRef = useRef<Spark[]>([]);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    const parsed = fireRgb.trim().split(/\s+/).map(Number);
    if (parsed.length === 3 && parsed.every(Number.isFinite)) {
      rgbRef.current = parsed;
    }
  }, [fireRgb]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !active || reduced) return;

    const W = 240;
    const H = 360;
    let acc = 0;
    let rafId = 0;

    const loop = (now: number) => {
      const windX = (smoothedNormRef.current?.x ?? 0) * 0.65;
      const mode = intensityRef.current;

      if (flameWrapRef.current) {
        const flickerScale =
          FLAME_SCALE[mode] * (0.96 + 0.06 * Math.sin(now * 0.012));
        const tiltDeg = windX * 7;
        flameWrapRef.current.style.transform = `scale(${flickerScale.toFixed(3)}) skewX(${tiltDeg.toFixed(2)}deg)`;
      }

      acc += SPARK_RATE[mode];
      while (acc >= 1) {
        acc -= 1;
        sparksRef.current.push({
          x: W / 2 + (Math.random() - 0.5) * 26,
          y: H - 54,
          vx: (Math.random() - 0.5) * 0.55 + windX * 0.35,
          vy: -(0.85 + Math.random() * 1.65),
          life: 0,
          max: 70 + Math.random() * 85,
          r: 0.75 + Math.random() * 1.7,
        });
      }

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";

      const [r, g, b] = rgbRef.current;
      const sparks = sparksRef.current;

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life++;
        if (p.life > p.max) {
          sparks.splice(i, 1);
          continue;
        }
        p.x += p.vx + windX * 0.25 + Math.sin((p.life + p.x) * 0.06) * 0.38;
        p.y += p.vy;
        const alpha = 1 - p.life / p.max;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.55 + alpha * 0.65), 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [active, reduced, smoothedNormRef]);

  const handlePress = () => {
    if (!reduced) {
      const W = 240;
      const H = 360;
      for (let i = 0; i < 14; i++) {
        sparksRef.current.push({
          x: W / 2 + (Math.random() - 0.5) * 34,
          y: H - 56,
          vx: (Math.random() - 0.5) * 1.6,
          vy: -(1.3 + Math.random() * 2.2),
          life: 0,
          max: 60 + Math.random() * 60,
          r: 1 + Math.random() * 1.8,
        });
      }
    }
    onToggle();
  };

  return (
    <button
      type="button"
      onClick={handlePress}
      aria-label={`Campfire (${intensity}). Click to adjust fire intensity.`}
      className="group relative block w-full cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200"
    >
      {/* Rising ember sparks */}
      <canvas
        ref={canvasRef}
        width={240}
        height={360}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[22%] left-1/2 z-20 w-[180%] max-w-none -translate-x-1/2"
      />

      {/* Warm clearing ring + contact shadow under the wood logs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[14%] left-1/2 h-[54%] w-[132%] -translate-x-1/2 rounded-[50%]"
        style={{
          background: `radial-gradient(ellipse at center, rgb(${fireRgb} / ${intensity === "embers" ? 0.36 : 0.25}) 0%, rgba(72, 52, 48, 0.52) 48%, rgba(16, 22, 46, 0) 76%)`,
        }}
      />

      {/* Animated SVG flame emerging from the center saddle of the campfire wood */}
      <div
        className="pointer-events-none absolute bottom-[26%] left-1/2 z-10 w-[64%] -translate-x-1/2"
        aria-hidden="true"
      >
        <div
          ref={flameWrapRef}
          style={{
            transform: `scale(${reduced ? 1 : FLAME_SCALE[intensity]})`,
            transformOrigin: "50% 90%",
            transition: "transform 450ms cubic-bezier(.2,.8,.2,1)",
          }}
        >
          <svg viewBox="0 0 100 120" className="block w-full overflow-visible">
          <defs>
            <filter
              id={filterId}
              x="-15%"
              y="-15%"
              width="130%"
              height="130%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.016 0.055"
                numOctaves="2"
                seed="4"
                result="noise"
              >
                {!reduced && (
                  <animate
                    attributeName="baseFrequency"
                    dur="2.8s"
                    values="0.015 0.05;0.024 0.078;0.015 0.05"
                    repeatCount="indefinite"
                  />
                )}
              </feTurbulence>
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="7.5" />
            </filter>

            <radialGradient id={gradId} cx="50%" cy="86%" r="75%">
              <stop offset="0" stopColor="#ffe184" />
              <stop offset="0.55" style={{ stopColor: `rgb(${fireRgb})` }} />
              <stop offset="1" stopColor="#b9220e" />
            </radialGradient>
          </defs>

          <g filter={`url(#${filterId})`}>
            <path
              d="M50 8C61 32 86 48 84 82C83 105 67 116 50 116C33 116 17 105 16 82C15 52 39 38 50 8Z"
              fill={`url(#${gradId})`}
            />
            <path
              d="M50 38C58 55 72 65 70 89C69 103 60 112 50 112C40 112 31 103 30 89C29 69 43 57 50 38Z"
              fill="#ffb347"
            />
            <path
              d="M50 66C55 78 62 84 60 98C59 107 55 111 50 111C45 111 41 107 40 98C38 84 46 78 50 66Z"
              fill="#fff3c4"
            />
          </g>
        </svg>
        </div>
      </div>

      {/* Crossed campfire wood logs asset (or transparent spacer when baked into Master-Frame) */}
      {showWood ? (
        <Image
          src="/camp/camp-fire-wood.svg"
          alt=""
          width={1196}
          height={448}
          unoptimized
          className="relative z-10 block h-auto w-full drop-shadow-[0_6px_12px_rgba(4,7,22,0.75)]"
        />
      ) : (
        <div aria-hidden="true" className="relative z-10 aspect-[1196/448] w-full" />
      )}
    </button>
  );
}
