// src/components/contact/scene/CampFireflies.tsx
"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import type { CampPoint } from "./useCampParallax";

// ============================================================================
// TWEAKABLE SOCIAL LINKS & FIREFLY SETTINGS (update your real handles here)
// ============================================================================
export const SOCIAL_CONFIG = {
  email: "sachinpd1703@gmail.com",
  githubUrl: "https://github.com/sachinpd1703",
  linkedinUrl: "https://www.linkedin.com/in/sachinpd1703",

  // --- Firefly Motion ---
  floatAmplitudeX: 10, // Max horizontal bobbing distance (px)
  floatAmplitudeY: 8, // Max vertical bobbing distance (px)
  hoverSlowdown: 0.15, // Speed multiplier when hovered (lower = easier to click)
  magnetRadius: 150, // Distance (px) where cursor gently attracts a firefly
  magnetStrength: 0.32, // Pull strength (0..1)
  magnetMaxOffset: 34, // Max magnetic displacement (px)
  smoothing: 0.1, // Frame interpolation factor
} as const;

interface FireflyLink {
  id: "github" | "linkedin" | "email";
  label: string;
  href: string;
  /** Desktop staggered position (%) inside the bottom-left firefly zone */
  xPct: number;
  yPct: number;
  freqX: number;
  freqY: number;
  phase: number;
  icon: ReactNode;
}

const FIREFLY_LINKS: FireflyLink[] = [
  {
    id: "github",
    label: "GitHub",
    href: SOCIAL_CONFIG.githubUrl,
    xPct: 0,
    yPct: 36,
    freqX: 0.00075,
    freqY: 0.00095,
    phase: 0,
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 sm:h-4.5 sm:w-4.5"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    ),
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: SOCIAL_CONFIG.linkedinUrl,
    xPct: 33,
    yPct: 16,
    freqX: 0.0009,
    freqY: 0.00065,
    phase: 2.1,
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 sm:h-4.5 sm:w-4.5"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.5H3V9.75Zm6.5 0h3.83v1.57h.06c.53-1 1.84-2.07 3.78-2.07 4.04 0 4.78 2.66 4.78 6.12v5.88h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75v5.29h-4V9.75Z" />
      </svg>
    ),
  },
  {
    id: "email",
    label: "Copy Email",
    href: `mailto:${SOCIAL_CONFIG.email}`,
    xPct: 66,
    yPct: 40,
    freqX: 0.00065,
    freqY: 0.00085,
    phase: 4.2,
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 sm:h-4.5 sm:w-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    ),
  },
];

interface CampFirefliesProps {
  clientPointerRef: RefObject<CampPoint>;
  active: boolean;
  reduced: boolean;
  onToast: (msg: string) => void;
}

export function CampFireflies({
  clientPointerRef,
  active,
  reduced,
  onToast,
}: CampFirefliesProps) {
  const containerRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const hoveredRef = useRef<boolean[]>([false, false, false]);
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (reduced) {
      linkRefs.current.forEach((el) => {
        if (el) el.style.transform = "translate3d(0px, 0px, 0)";
      });
      return;
    }

    if (!active) return;

    let rafId = 0;
    let lastNow = performance.now();
    const localTime = [0, 0, 0];
    const currentPos = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];

    const loop = (now: number) => {
      const dt = Math.min(now - lastNow, 64);
      lastNow = now;

      const box = containerRef.current?.getBoundingClientRect();
      const isDesktopStagger = (window.innerWidth || 0) >= 640;

      if (box && isDesktopStagger) {
        const ptr = clientPointerRef.current;

        for (let i = 0; i < FIREFLY_LINKS.length; i++) {
          const item = FIREFLY_LINKS[i];
          const el = linkRefs.current[i];
          if (!el) continue;

          // Slow down bobbing while hovered or focused so clicking feels steady
          localTime[i] +=
            dt * (hoveredRef.current[i] ? SOCIAL_CONFIG.hoverSlowdown : 1);

          let targetX =
            Math.sin(localTime[i] * item.freqX + item.phase) *
            SOCIAL_CONFIG.floatAmplitudeX;
          let targetY =
            Math.cos(localTime[i] * item.freqY + item.phase * 1.3) *
            SOCIAL_CONFIG.floatAmplitudeY;

          // Gentle magnetic attraction when cursor approaches this firefly
          if (ptr) {
            const anchorX = box.left + (box.width * item.xPct) / 100 + 20;
            const anchorY = box.top + (box.height * item.yPct) / 100 + 20;
            const dx = ptr.x - anchorX;
            const dy = ptr.y - anchorY;
            const dist = Math.hypot(dx, dy);

            if (dist > 0 && dist < SOCIAL_CONFIG.magnetRadius) {
              const pull = Math.min(
                (1 - dist / SOCIAL_CONFIG.magnetRadius) *
                  SOCIAL_CONFIG.magnetStrength,
                SOCIAL_CONFIG.magnetMaxOffset / dist,
              );
              targetX += dx * pull;
              targetY += dy * pull;
            }
          }

          currentPos[i].x +=
            (targetX - currentPos[i].x) * SOCIAL_CONFIG.smoothing;
          currentPos[i].y +=
            (targetY - currentPos[i].y) * SOCIAL_CONFIG.smoothing;

          el.style.transform = `translate3d(${currentPos[i].x.toFixed(2)}px, ${currentPos[i].y.toFixed(2)}px, 0)`;
        }
      } else {
        // Keep mobile row cleanly aligned inside the foreground ridge
        linkRefs.current.forEach((el) => {
          if (el) el.style.transform = "translate3d(0px, 0px, 0)";
        });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [active, reduced, clientPointerRef]);

  const handleEmailClick = async (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(SOCIAL_CONFIG.email);
      setCopied(true);
      onToast(`Copied ${SOCIAL_CONFIG.email}`);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copiedTimerRef.current = null;
      }, 2200);
    } catch {
      window.location.href = `mailto:${SOCIAL_CONFIG.email}`;
    }
  };

  return (
    <nav
      ref={containerRef}
      aria-label="Social links"
      className="pointer-events-auto flex items-center gap-3 sm:relative sm:block sm:h-16 sm:w-64"
    >
      {FIREFLY_LINKS.map((item, idx) => {
        const isEmail = item.id === "email";
        const displayLabel = isEmail && copied ? "Copied!" : item.label;

        return (
          <a
            key={item.id}
            ref={(el) => {
              linkRefs.current[idx] = el;
            }}
            href={item.href}
            target={isEmail ? undefined : "_blank"}
            rel={isEmail ? undefined : "noopener noreferrer"}
            onClick={isEmail ? handleEmailClick : undefined}
            onPointerEnter={() => {
              hoveredRef.current[idx] = true;
            }}
            onPointerLeave={() => {
              hoveredRef.current[idx] = false;
            }}
            onFocus={() => {
              hoveredRef.current[idx] = true;
            }}
            onBlur={() => {
              hoveredRef.current[idx] = false;
            }}
            aria-label={displayLabel}
            className="group relative flex items-center gap-2 rounded-full outline-none sm:absolute"
            style={{
              left: `${item.xPct}%`,
              top: `${item.yPct}%`,
            }}
          >
            {/* Glowing firefly orb */}
            <span className="relative grid h-8.5 w-8.5 shrink-0 place-items-center rounded-full bg-amber-200/90 text-[#291a04] shadow-[0_0_12px_3px_rgba(253,224,71,0.42)] transition duration-300 group-hover:scale-110 group-hover:bg-amber-100 group-hover:shadow-[0_0_22px_7px_rgba(253,224,71,0.78)] group-focus-visible:ring-2 group-focus-visible:ring-white sm:h-9 sm:w-9">
              {/* Warm outer aura */}
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 animate-pulse rounded-full bg-amber-300/45 blur-md"
              />
              {item.icon}
            </span>

            {/* Expandable label pill on hover / focus */}
            <span className="max-w-0 overflow-hidden rounded-full border border-amber-200/20 bg-[#0d1436]/90 text-xs font-semibold whitespace-nowrap text-amber-100 opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 group-hover:max-w-32 group-hover:px-3 group-hover:py-1 group-hover:opacity-100 group-focus-visible:max-w-32 group-focus-visible:px-3 group-focus-visible:py-1 group-focus-visible:opacity-100 sm:text-sm">
              {displayLabel}
            </span>
          </a>
        );
      })}
    </nav>
  );
}

interface AmbientFireflySpec {
  leftPct: number;
  bottomPct: number;
  sizePx: number;
  freqX: number;
  freqY: number;
  phase: number;
}

const RIGHT_AMBIENT_FIREFLIES: AmbientFireflySpec[] = [
  { leftPct: 14, bottomPct: 72, sizePx: 6, freqX: 0.0007, freqY: 0.001, phase: 0.4 },
  { leftPct: 36, bottomPct: 46, sizePx: 5, freqX: 0.0009, freqY: 0.0007, phase: 1.9 },
  { leftPct: 58, bottomPct: 80, sizePx: 7, freqX: 0.0006, freqY: 0.00085, phase: 3.1 },
  { leftPct: 76, bottomPct: 36, sizePx: 5, freqX: 0.00085, freqY: 0.00075, phase: 4.7 },
  { leftPct: 46, bottomPct: 20, sizePx: 6, freqX: 0.00075, freqY: 0.00095, phase: 5.5 },
  { leftPct: 86, bottomPct: 62, sizePx: 4, freqX: 0.00065, freqY: 0.0009, phase: 2.6 },
  { leftPct: 24, bottomPct: 26, sizePx: 5, freqX: 0.0008, freqY: 0.00065, phase: 0.9 },
];

const LEFT_AMBIENT_FIREFLIES: AmbientFireflySpec[] = [
  { leftPct: 18, bottomPct: 76, sizePx: 5, freqX: 0.00082, freqY: 0.00068, phase: 1.1 },
  { leftPct: 42, bottomPct: 58, sizePx: 6, freqX: 0.00064, freqY: 0.00092, phase: 2.7 },
  { leftPct: 66, bottomPct: 70, sizePx: 5, freqX: 0.00078, freqY: 0.0008, phase: 4.2 },
  { leftPct: 28, bottomPct: 34, sizePx: 7, freqX: 0.00068, freqY: 0.00088, phase: 5.9 },
  { leftPct: 54, bottomPct: 24, sizePx: 4, freqX: 0.00092, freqY: 0.00072, phase: 0.6 },
  { leftPct: 78, bottomPct: 44, sizePx: 6, freqX: 0.00072, freqY: 0.00096, phase: 3.5 },
];

export function AmbientFireflies({
  active,
  reduced,
  side = "right",
}: {
  active: boolean;
  reduced: boolean;
  side?: "left" | "right";
}) {
  const specs = side === "left" ? LEFT_AMBIENT_FIREFLIES : RIGHT_AMBIENT_FIREFLIES;
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (reduced) {
      dotRefs.current.forEach((el) => {
        if (el) el.style.transform = "translate3d(0px, 0px, 0)";
      });
      return;
    }

    if (!active) return;

    let rafId = 0;
    const loop = (now: number) => {
      for (let i = 0; i < specs.length; i++) {
        const dot = specs[i];
        const el = dotRefs.current[i];
        if (!el) continue;
        const dx = Math.sin(now * dot.freqX + dot.phase) * 14;
        const dy = Math.cos(now * dot.freqY + dot.phase * 1.4) * 10;
        const pulse = 0.52 + 0.48 * Math.sin(now * 0.0024 + dot.phase * 2);
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        el.style.opacity = pulse.toFixed(3);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [active, reduced, specs]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative h-full w-full"
    >
      {specs.map((dot, idx) => (
        <span
          key={idx}
          ref={(el) => {
            dotRefs.current[idx] = el;
          }}
          className="absolute rounded-full bg-amber-200 shadow-[0_0_12px_4px_rgba(253,224,71,0.58)] will-change-transform"
          style={{
            left: `${dot.leftPct}%`,
            bottom: `${dot.bottomPct}%`,
            width: `${dot.sizePx}px`,
            height: `${dot.sizePx}px`,
          }}
        />
      ))}
    </div>
  );
}
