'use client';

import { useEffect, useRef, type MouseEvent, type ReactNode, type RefObject } from 'react';
import type { Point } from './Character';

// TODO: put your real handles here
const EMAIL = 'you@example.com';

const LINKS: { id: string; label: string; href: string; x: number; y: number; fx: number; fy: number; ph: number; icon: ReactNode }[] = [
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/your-handle',
    x: 4, y: 50, fx: 0.0007, fy: 0.0009, ph: 0,
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    ),
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/your-handle',
    x: 36, y: 12, fx: 0.0009, fy: 0.0006, ph: 2,
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.5H3V9.75Zm6.5 0h3.83v1.57h.06c.53-1 1.84-2.07 3.78-2.07 4.04 0 4.78 2.66 4.78 6.12v5.88h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75v5.29h-4V9.75Z" />
      </svg>
    ),
  },
  {
    id: 'email',
    label: 'Copy email',
    href: `mailto:${EMAIL}`,
    x: 66, y: 55, fx: 0.0006, fy: 0.0008, ph: 4,
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    ),
  },
];

type Props = {
  pointer: RefObject<Point>;
  active: boolean;
  reduced: boolean;
  onToast: (msg: string) => void;
};

export function Fireflies({ pointer, active, reduced, onToast }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const slow = useRef<boolean[]>([false, false, false]);

  useEffect(() => {
    if (!active || reduced) return;
    let raf = 0;
    let last = performance.now();
    const t = [0, 0, 0];
    const pos = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];

    const loop = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const box = wrap.current?.getBoundingClientRect();
      if (box) {
        LINKS.forEach((l, i) => {
          const el = refs.current[i];
          if (!el) return;
          t[i] += dt * (slow.current[i] ? 0.15 : 1);
          let dx = Math.sin(t[i] * l.fx + l.ph) * 16;
          let dy = Math.cos(t[i] * l.fy + l.ph * 1.3) * 12;
          // gentle magnetic pull toward the cursor
          const bx = box.left + (box.width * l.x) / 100 + 18;
          const by = box.top + (box.height * l.y) / 100 + 18;
          const px = (pointer.current?.x ?? -9999) - bx;
          const py = (pointer.current?.y ?? -9999) - by;
          const d = Math.hypot(px, py);
          if (d < 160 && d > 0) {
            const k = Math.min((1 - d / 160) * 0.35, 40 / d);
            dx += px * k;
            dy += py * k;
          }
          pos[i].x += (dx - pos[i].x) * 0.1;
          pos[i].y += (dy - pos[i].y) * 0.1;
          el.style.transform = `translate3d(${pos[i].x}px, ${pos[i].y}px, 0)`;
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, pointer]);

  const copyEmail = async (e: MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(EMAIL);
      onToast('Email copied');
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <nav ref={wrap} aria-label="Social links" className="absolute bottom-3 left-4 z-20 h-40 w-72 sm:left-8">
      {LINKS.map((l, i) => {
        const isEmail = l.id === 'email';
        return (
          <a
            key={l.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            href={l.href}
            target={isEmail ? undefined : '_blank'}
            rel={isEmail ? undefined : 'noreferrer'}
            onClick={isEmail ? copyEmail : undefined}
            onPointerEnter={() => (slow.current[i] = true)}
            onPointerLeave={() => (slow.current[i] = false)}
            onFocus={() => (slow.current[i] = true)}
            onBlur={() => (slow.current[i] = false)}
            aria-label={l.label}
            className="group absolute flex items-center gap-2 rounded-full outline-none"
            style={{ left: `${l.x}%`, top: `${l.y}%` }}
          >
            <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-200 text-[#2a1b05] shadow-[0_0_14px_5px_rgba(253,224,71,.55)] transition-shadow group-hover:shadow-[0_0_26px_10px_rgba(253,224,71,.8)] group-focus-visible:ring-2 group-focus-visible:ring-white">
              <span className="absolute inset-0 -z-10 animate-pulse rounded-full bg-amber-300/40 blur-md" />
              {l.icon}
            </span>
            <span className="max-w-0 overflow-hidden whitespace-nowrap rounded-full bg-[#10163d]/90 text-sm font-semibold text-amber-100 opacity-0 transition-all duration-300 group-hover:max-w-32 group-hover:px-3 group-hover:py-1 group-hover:opacity-100 group-focus-visible:max-w-32 group-focus-visible:px-3 group-focus-visible:py-1 group-focus-visible:opacity-100">
              {l.label}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
