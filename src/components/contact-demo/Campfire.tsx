'use client';

import { useEffect, useRef } from 'react';

export type FireMode = 'idle' | 'typing' | 'burst';

const SCALE: Record<FireMode, number> = { idle: 0.9, typing: 1.08, burst: 1.5 };
const RATE: Record<FireMode, number> = { idle: 0.25, typing: 0.8, burst: 3.2 };

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number };

/** Width is controlled by the parent. Colours come from the --fire-rgb CSS variable. */
export function Campfire({ mode, active, reduced }: { mode: FireMode; active: boolean; reduced: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const c = cv.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx || !active || reduced) return;
    const W = 200;
    const H = 300;
    const sparks: Spark[] = [];
    let acc = 0;
    let n = 0;
    let raf = 0;
    let rgb = [255, 140, 50];

    const loop = () => {
      if (n++ % 30 === 0) {
        const v = getComputedStyle(c).getPropertyValue('--fire-rgb').trim().split(/\s+/).map(Number);
        if (v.length === 3 && v.every(Number.isFinite)) rgb = v;
      }
      acc += RATE[modeRef.current];
      while (acc >= 1) {
        acc -= 1;
        sparks.push({
          x: W / 2 + (Math.random() - 0.5) * 22,
          y: H - 40,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -(0.6 + Math.random() * 1.3),
          life: 0,
          max: 70 + Math.random() * 80,
          r: 0.7 + Math.random() * 1.6,
        });
      }
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life++;
        if (p.life > p.max) {
          sparks.splice(i, 1);
          continue;
        }
        p.x += p.vx + Math.sin((p.life + p.x) * 0.05) * 0.35;
        p.y += p.vy;
        const a = 1 - p.life / p.max;
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.6 + a * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced]);

  return (
    <div className="relative w-full" aria-hidden>
      <canvas
        ref={cv}
        width={200}
        height={300}
        className="pointer-events-none absolute bottom-[8%] left-1/2 w-[240%] max-w-none -translate-x-1/2"
      />
      <div
        style={{
          transform: `scale(${reduced ? 1 : SCALE[mode]})`,
          transformOrigin: '50% 95%',
          transition: 'transform 700ms cubic-bezier(.2,.8,.2,1)',
        }}
      >
        <svg viewBox="0 0 100 130" className="relative block w-full overflow-visible">
          <defs>
            <filter id="flame-warp" x="-30%" y="-30%" width="160%" height="160%">
              <feTurbulence type="fractalNoise" baseFrequency="0.015 0.05" numOctaves="2" seed="3" result="n">
                {!reduced && (
                  <animate
                    attributeName="baseFrequency"
                    dur="3s"
                    values="0.015 0.05;0.022 0.075;0.015 0.05"
                    repeatCount="indefinite"
                  />
                )}
              </feTurbulence>
              <feDisplacementMap in="SourceGraphic" in2="n" scale="9" />
            </filter>
            <radialGradient id="flame-outer" cx="50%" cy="85%" r="75%">
              <stop offset="0" stopColor="#ffd36a" />
              <stop offset="0.55" style={{ stopColor: 'rgb(var(--fire-rgb))' }} />
              <stop offset="1" stopColor="#b8200d" />
            </radialGradient>
          </defs>
          <g filter="url(#flame-warp)">
            <path d="M50 6C60 30 86 48 84 82C83 108 66 124 50 124C34 124 17 108 16 82C15 52 40 40 50 6Z" fill="url(#flame-outer)" />
            <path d="M50 40C57 58 72 68 70 92C69 108 60 118 50 118C40 118 31 108 30 92C29 70 44 60 50 40Z" fill="#ffb347" />
            <path d="M50 70C55 82 62 88 60 102C59 112 55 117 50 117C45 117 41 112 40 102C38 88 46 82 50 70Z" fill="#fff3c4" />
          </g>
          <rect x="6" y="113" width="88" height="12" rx="6" fill="#4a2a1d" transform="rotate(-9 50 119)" />
          <rect x="6" y="113" width="88" height="12" rx="6" fill="#5d3524" transform="rotate(9 50 119)" />
        </svg>
      </div>
    </div>
  );
}
