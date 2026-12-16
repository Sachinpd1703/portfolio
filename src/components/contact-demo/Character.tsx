'use client';

import { useEffect, useRef, type RefObject } from 'react';

export type Mood = 'idle' | 'wave';
export type Point = { x: number; y: number };

type Props = {
  /** Viewport-space point the character looks at (cursor, or the focused input). */
  look: RefObject<Point>;
  mood: Mood;
  active: boolean;
  reduced: boolean;
};

/**
 * Placeholder seated character. When your final SVG is ready, keep this prop
 * contract (look / mood) and swap the <svg> body. Pupils are the two circles
 * driven in the rAF loop below.
 */
export function Character({ look, mood, active, reduced }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const pl = useRef<SVGCircleElement>(null);
  const pr = useRef<SVGCircleElement>(null);

  useEffect(() => {
    if (!active || reduced) return;
    let raf = 0;
    let cx = 0;
    let cy = 0;
    let nextBlink = performance.now() + 2500;
    let blinkUntil = 0;

    const place = (el: SVGCircleElement | null, px: number, py: number, sy: number) =>
      el?.setAttribute('transform', `translate(${cx + px} ${cy + py}) scale(1 ${sy}) translate(${-px} ${-py})`);

    const loop = (now: number) => {
      const el = svg.current;
      if (el && look.current) {
        const r = el.getBoundingClientRect();
        const dx = look.current.x - (r.left + r.width * 0.53);
        const dy = look.current.y - (r.top + r.height * 0.34);
        const d = Math.hypot(dx, dy) || 1;
        const m = Math.min(1, d / 250) * 2.6;
        cx += ((dx / d) * m - cx) * 0.15;
        cy += ((dy / d) * m - cy) * 0.15;
        if (now > nextBlink) {
          blinkUntil = now + 120;
          nextBlink = now + 2600 + Math.random() * 3200;
        }
        const sy = now < blinkUntil ? 0.1 : 1;
        place(pl.current, 55, 50, sy);
        place(pr.current, 75, 50, sy);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, look]);

  return (
    <svg
      ref={svg}
      viewBox="0 0 130 150"
      className="block h-auto w-full overflow-visible"
      style={{ filter: 'drop-shadow(10px 0 16px rgb(var(--fire-rgb) / calc(var(--flick, 1) * .3)))' }}
      aria-hidden
    >
      {/* thighs + shoe, facing the fire */}
      <path d="M40 130C64 122 100 120 124 128L124 144L38 148Z" fill="#2f3b3e" />
      <path d="M112 132L128 130L130 146L110 146Z" fill="#3b3f7a" />
      {/* hoodie torso */}
      <path d="M26 150L32 96C34 80 48 72 62 72C78 72 90 82 92 98L98 150Z" fill="#26254a" />
      <path d="M38 72C40 58 84 58 86 72C80 82 44 82 38 72Z" fill="#1e1d3c" />
      <path d="M57 86L55 112M70 86L72 112" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      {/* head */}
      <circle cx="65" cy="48" r="23" fill="#f2bfa6" />
      <path d="M41 46C40 22 90 18 90 46C80 34 56 33 41 46Z" fill="#3a3436" />
      <path d="M43 54C45 80 85 82 89 54C79 62 53 62 43 54Z" fill="#3b3234" />
      {/* eyes */}
      <circle cx="55" cy="50" r="6.5" fill="#fff" />
      <circle cx="75" cy="50" r="6.5" fill="#fff" />
      <circle ref={pl} cx="55" cy="50" r="3" fill="#14122a" />
      <circle ref={pr} cx="75" cy="50" r="3" fill="#14122a" />
      <g fill="none" stroke="#4d4b86" strokeWidth="2">
        <circle cx="55" cy="50" r="8.5" />
        <circle cx="75" cy="50" r="8.5" />
        <path d="M63.5 50H66.5" />
      </g>
      {/* waving hand (success state) */}
      {mood === 'wave' && (
        <g>
          <path d="M90 100L112 68" stroke="#26254a" strokeWidth="10" strokeLinecap="round" />
          <circle cx="113" cy="64" r="6" fill="#f2bfa6" />
          <animateTransform attributeName="transform" type="rotate" values="-10 90 100;14 90 100;-10 90 100" dur="0.7s" repeatCount="indefinite" />
        </g>
      )}
    </svg>
  );
}
