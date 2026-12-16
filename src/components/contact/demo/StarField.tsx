'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export type StarFieldHandle = {
  /** Fire a shooting star (call on sky click). */
  shoot: () => void;
  /** Pin a new glowing star at viewport coords (call when a message is sent). */
  addStar: (clientX: number, clientY: number) => void;
};

type Star = { x: number; y: number; r: number; phase: number; speed: number; born?: number };
type Shot = { x: number; y: number; life: number };

export const StarField = forwardRef<StarFieldHandle, { active: boolean; reduced: boolean }>(
  function StarField({ active, reduced }, ref) {
    const cv = useRef<HTMLCanvasElement>(null);
    const stars = useRef<Star[]>([]);
    const shots = useRef<Shot[]>([]);
    const dim = useRef({ w: 0, h: 0 });
    const redraw = useRef<(() => void) | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        shoot() {
          if (reduced) return;
          const { w, h } = dim.current;
          shots.current.push({ x: w * (0.1 + Math.random() * 0.5), y: h * Math.random() * 0.25, life: 1 });
        },
        addStar(cx, cy) {
          const r = cv.current?.getBoundingClientRect();
          if (!r) return;
          stars.current.push({ x: cx - r.left, y: cy - r.top, r: 2.2, phase: 0, speed: 0.0015, born: performance.now() });
          redraw.current?.();
        },
      }),
      [reduced],
    );

    useEffect(() => {
      const canvas = cv.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      const parent = canvas.parentElement as HTMLElement;

      const draw = (now: number) => {
        const { w, h } = dim.current;
        ctx.clearRect(0, 0, w, h);
        for (const s of stars.current) {
          ctx.globalAlpha = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(now * s.speed + s.phase);
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
          if (s.born) {
            const age = (now - s.born) / 4000;
            if (age < 1 || reduced) {
              const k = reduced ? 0.6 : 1 - age;
              const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 28);
              g.addColorStop(0, `rgba(255,220,150,${0.8 * k})`);
              g.addColorStop(1, 'rgba(255,220,150,0)');
              ctx.globalAlpha = 1;
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(s.x, s.y, 28, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.globalAlpha = 1;
        shots.current = shots.current.filter((s) => s.life > 0);
        for (const s of shots.current) {
          const g = ctx.createLinearGradient(s.x, s.y, s.x - 70, s.y - 30);
          g.addColorStop(0, `rgba(255,255,255,${s.life})`);
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - 70, s.y - 30);
          ctx.stroke();
          s.x += 9;
          s.y += 4;
          s.life -= 0.018;
        }
      };
      redraw.current = () => draw(performance.now());

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = parent.clientWidth;
        const h = parent.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        dim.current = { w, h };
        const pinned = stars.current.filter((s) => s.born);
        const n = Math.round((w * h) / 5500);
        stars.current = [
          ...Array.from({ length: n }, () => ({
            x: Math.random() * w,
            y: Math.random() * h * 0.8,
            r: Math.random() * 1.3 + 0.3,
            phase: Math.random() * Math.PI * 2,
            speed: 0.0008 + Math.random() * 0.002,
          })),
          ...pinned,
        ];
        draw(performance.now());
      };

      const ro = new ResizeObserver(resize);
      ro.observe(parent);
      resize();

      let raf = 0;
      const loop = (t: number) => {
        draw(t);
        raf = requestAnimationFrame(loop);
      };
      if (active && !reduced) raf = requestAnimationFrame(loop);

      return () => {
        ro.disconnect();
        cancelAnimationFrame(raf);
        redraw.current = null;
      };
    }, [active, reduced]);

    return <canvas ref={cv} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />;
  },
);
