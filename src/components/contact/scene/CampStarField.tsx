// src/components/contact/scene/CampStarField.tsx
"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type RefObject,
} from "react";
import type { CampPoint } from "./useCampParallax";

// ============================================================================
// TWEAKABLE SETTINGS (adjust these values anytime to tune the night sky)
// ============================================================================
const STAR_FIELD_CONFIG = {
  // --- Background Stars ---
  areaPerStar: 7200, // Higher = fewer stars, Lower = more stars
  minStars: 85, // Minimum stars on small screens
  maxStars: 280, // Maximum stars cap (keeps 4K screens smooth)
  skyHeightRatio: 0.72, // Stars appear in top 72% of the sky (above hills)
  dotRadiusMin: 0.45, // Smallest normal star radius (px)
  dotRadiusRange: 1.1, // Random extra size added to normal stars
  sparkleEveryNth: 14, // Every 14th star is a 4-point sparkle star
  sparkleRadiusMin: 1.45, // Base size of 4-point sparkle stars
  sparkleRadiusRange: 0.5,
  sparkleArmScale: 3.4, // How long the 4-point sparkle rays stretch
  twinkleMinAlpha: 0.38, // Minimum star brightness during twinkle
  twinkleSpeedMin: 0.0007, // Slowest twinkle speed
  twinkleSpeedRange: 0.0018, // Random extra twinkle speed

  // --- Shooting Stars (old random upper-sky logic) ---
  shotSpawnXMin: 0.1, // Spawn between 10% and 60% across screen width
  shotSpawnXSpan: 0.5,
  shotSpawnYMax: 0.25, // Spawn inside top 25% of the sky
  shotSpeedX: 9, // Horizontal speed per frame (px)
  shotSpeedY: 4, // Vertical speed per frame (px)
  shotTailX: 70, // Trail length behind the head horizontally (px)
  shotTailY: 30, // Trail length behind the head vertically (px)
  shotLineWidth: 1.6, // Thickness of shooting star streak
  shotFadePerFrame: 0.018, // How fast the shooting star fades (higher = shorter life)
  ambientShotEnabled: true, // Set false to only shoot when user clicks sky
  ambientShotMinMs: 7000, // Minimum wait between automatic shooting stars
  ambientShotExtraMs: 7000, // Random extra wait added on top of minMs

  // --- Constellations ---
  constellationBaseOpacity: 0.34, // Resting visibility of constellation lines
  constellationHoverBoost: 0.56, // Extra brightness when mouse gets close
  constellationHoverRadius: 260, // Mouse distance (px) that lights up constellations

  // --- Message-Sent Pinned Star (used in Step 2) ---
  pinnedStarRadius: 2.3,
  pinnedHaloRadius: 14,
  pinnedHaloDurationMs: 4200,
} as const;

export interface CampStarFieldHandle {
  /** Fire a shooting star at a random spot in the upper sky (call on sky click). */
  shoot: () => void;
  /** Pin a warm glowing star at viewport coords (call when a message is sent). */
  addStar: (clientX: number, clientY: number) => void;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  sparkle: boolean;
  born?: number;
}

interface ShootingStar {
  x: number;
  y: number;
  life: number;
}

interface CampStarFieldProps {
  active: boolean;
  reduced: boolean;
  clientPointerRef: RefObject<CampPoint>;
}

interface Constellation {
  id: string;
  viewBox: string;
  className: string;
  points: readonly (readonly [number, number])[];
  edges: readonly (readonly [number, number])[];
}

const CONSTELLATIONS: Constellation[] = [
  {
    id: "west-dipper",
    viewBox: "0 0 220 120",
    className:
      "left-[6%] top-[9%] w-[clamp(120px,14vw,230px)] hidden sm:block",
    points: [
      [22, 28],
      [62, 42],
      [96, 66],
      [136, 56],
      [152, 92],
      [194, 86],
      [182, 46],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  {
    id: "east-cassiopeia",
    viewBox: "0 0 220 110",
    className:
      "right-[6%] top-[8%] w-[clamp(120px,14vw,240px)] hidden sm:block",
    points: [
      [22, 68],
      [68, 32],
      [114, 62],
      [162, 26],
      [202, 54],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
];

export const CampStarField = forwardRef<CampStarFieldHandle, CampStarFieldProps>(
  function CampStarField({ active, reduced, clientPointerRef }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const constellationRefs = useRef<(SVGSVGElement | null)[]>([]);
    const starsRef = useRef<Star[]>([]);
    const shotsRef = useRef<ShootingStar[]>([]);
    const dimRef = useRef({ w: 0, h: 0 });
    const redrawRef = useRef<(() => void) | null>(null);

    // Expose shoot() and addStar() to parent (ContactScene)
    useImperativeHandle(
      ref,
      () => ({
        shoot() {
          if (reduced) return;
          const { w, h } = dimRef.current;
          if (w === 0 || h === 0) return;

          // Spawn in a random spot across the upper sky, just like the demo logic
          shotsRef.current.push({
            x:
              w *
              (STAR_FIELD_CONFIG.shotSpawnXMin +
                Math.random() * STAR_FIELD_CONFIG.shotSpawnXSpan),
            y: h * Math.random() * STAR_FIELD_CONFIG.shotSpawnYMax,
            life: 1,
          });
        },
        addStar(clientX: number, clientY: number) {
          const rect = canvasRef.current?.getBoundingClientRect();
          if (!rect) return;

          starsRef.current.push({
            x: clientX - rect.left,
            y: clientY - rect.top,
            r: STAR_FIELD_CONFIG.pinnedStarRadius,
            phase: 0,
            speed: 0.0018,
            sparkle: true,
            born: performance.now(),
          });
          redrawRef.current?.();
        },
      }),
      [reduced],
    );

    useEffect(() => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;

      const parent = canvas.parentElement;
      if (!parent) return;

      // Draws a 4-point sparkle star shape
      const drawSparkle = (x: number, y: number, r: number, alpha: number) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#ffffff";
        const arm = r * STAR_FIELD_CONFIG.sparkleArmScale;
        ctx.beginPath();
        ctx.moveTo(x, y - arm);
        ctx.quadraticCurveTo(x, y, x + arm, y);
        ctx.quadraticCurveTo(x, y, x, y + arm);
        ctx.quadraticCurveTo(x, y, x - arm, y);
        ctx.quadraticCurveTo(x, y, x, y - arm);
        ctx.fill();
        ctx.restore();
      };

      // Main frame renderer: clears canvas, draws twinkling stars, then draws shooting stars
      const draw = (now: number) => {
        const { w, h } = dimRef.current;
        if (w === 0 || h === 0) return;

        ctx.clearRect(0, 0, w, h);

        // 1. Draw all twinkling stars
        for (const star of starsRef.current) {
          const twinkleRange = 1 - STAR_FIELD_CONFIG.twinkleMinAlpha;
          const alpha = reduced
            ? 0.78
            : STAR_FIELD_CONFIG.twinkleMinAlpha +
              twinkleRange * (0.5 + 0.5 * Math.sin(now * star.speed + star.phase));

          // Warm golden halo for newly pinned stars (when user sends a message)
          if (star.born) {
            const age = (now - star.born) / STAR_FIELD_CONFIG.pinnedHaloDurationMs;
            const haloK = reduced ? 0.45 : Math.max(0.18, 1 - age * 0.75);
            ctx.globalAlpha = 0.25 * haloK;
            ctx.fillStyle = "#ffdc96";
            ctx.beginPath();
            ctx.arc(star.x, star.y, STAR_FIELD_CONFIG.pinnedHaloRadius, 0, Math.PI * 2);
            ctx.fill();
          }

          if (star.sparkle) {
            drawSparkle(star.x, star.y, star.r, alpha);
          } else {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = "#e8efff";
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 2. Remove faded shooting stars, then draw & advance active ones
        ctx.globalAlpha = 1;
        shotsRef.current = shotsRef.current.filter((shot) => shot.life > 0);

        for (const shot of shotsRef.current) {
          const tailX = shot.x - STAR_FIELD_CONFIG.shotTailX;
          const tailY = shot.y - STAR_FIELD_CONFIG.shotTailY;

          const grad = ctx.createLinearGradient(shot.x, shot.y, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 255, 255, ${shot.life})`);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");

          ctx.strokeStyle = grad;
          ctx.lineWidth = STAR_FIELD_CONFIG.shotLineWidth;
          ctx.beginPath();
          ctx.moveTo(shot.x, shot.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          // Move shooting star forward and fade it out
          shot.x += STAR_FIELD_CONFIG.shotSpeedX;
          shot.y += STAR_FIELD_CONFIG.shotSpeedY;
          shot.life -= STAR_FIELD_CONFIG.shotFadePerFrame;
        }
      };

      redrawRef.current = () => draw(performance.now());

      // Recalculate canvas resolution and regenerate stars when screen size changes
      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = parent.clientWidth;
        const h = parent.clientHeight;
        if (w === 0 || h === 0) return;

        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        dimRef.current = { w, h };

        // Keep any message-pinned stars across resizes
        const pinned = starsRef.current.filter((s) => s.born);

        // Scale star count with screen area, clamped for 4K performance
        const count = Math.min(
          STAR_FIELD_CONFIG.maxStars,
          Math.max(
            STAR_FIELD_CONFIG.minStars,
            Math.round((w * h) / STAR_FIELD_CONFIG.areaPerStar),
          ),
        );

        starsRef.current = [
          ...Array.from({ length: count }, (_, idx) => {
            const isSparkle = idx % STAR_FIELD_CONFIG.sparkleEveryNth === 0;
            return {
              x: Math.random() * w,
              y: Math.random() * h * STAR_FIELD_CONFIG.skyHeightRatio,
              r: isSparkle
                ? STAR_FIELD_CONFIG.sparkleRadiusMin +
                  Math.random() * STAR_FIELD_CONFIG.sparkleRadiusRange
                : STAR_FIELD_CONFIG.dotRadiusMin +
                  Math.random() * STAR_FIELD_CONFIG.dotRadiusRange,
              phase: Math.random() * Math.PI * 2,
              speed:
                STAR_FIELD_CONFIG.twinkleSpeedMin +
                Math.random() * STAR_FIELD_CONFIG.twinkleSpeedRange,
              sparkle: isSparkle,
            };
          }),
          ...pinned,
        ];

        draw(performance.now());
      };

      const ro = new ResizeObserver(resize);
      ro.observe(parent);
      resize();

      let rafId = 0;
      let nextAmbientShotAt =
        performance.now() +
        STAR_FIELD_CONFIG.ambientShotMinMs +
        Math.random() * STAR_FIELD_CONFIG.ambientShotExtraMs;

      const loop = (now: number) => {
        // Trigger occasional automatic shooting stars in the upper sky
        if (
          STAR_FIELD_CONFIG.ambientShotEnabled &&
          now >= nextAmbientShotAt
        ) {
          const { w, h } = dimRef.current;
          if (w > 0 && h > 0) {
            shotsRef.current.push({
              x:
                w *
                (STAR_FIELD_CONFIG.shotSpawnXMin +
                  Math.random() * STAR_FIELD_CONFIG.shotSpawnXSpan),
              y: h * Math.random() * STAR_FIELD_CONFIG.shotSpawnYMax,
              life: 1,
            });
          }
          nextAmbientShotAt =
            now +
            STAR_FIELD_CONFIG.ambientShotMinMs +
            Math.random() * STAR_FIELD_CONFIG.ambientShotExtraMs;
        }

        // Brighten constellations smoothly when the mouse moves near them
        const ptr = clientPointerRef.current;
        if (ptr) {
          for (const svgEl of constellationRefs.current) {
            if (!svgEl) continue;
            const rect = svgEl.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dist = Math.hypot(ptr.x - cx, ptr.y - cy);
            const boost = Math.max(
              0,
              1 - dist / STAR_FIELD_CONFIG.constellationHoverRadius,
            );
            svgEl.style.opacity = (
              STAR_FIELD_CONFIG.constellationBaseOpacity +
              boost * STAR_FIELD_CONFIG.constellationHoverBoost
            ).toFixed(2);
          }
        }

        draw(now);
        rafId = requestAnimationFrame(loop);
      };

      // Only run the animation loop when the section is visible on screen
      if (active && !reduced) {
        rafId = requestAnimationFrame(loop);
      }

      return () => {
        ro.disconnect();
        cancelAnimationFrame(rafId);
        redrawRef.current = null;
      };
    }, [active, reduced, clientPointerRef]);

    return (
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {/* Subtle SVG Constellations in upper left and right corners */}
        {CONSTELLATIONS.map((c, idx) => (
          <svg
            key={c.id}
            ref={(el) => {
              constellationRefs.current[idx] = el;
            }}
            viewBox={c.viewBox}
            className={`absolute transition-opacity duration-300 ${c.className}`}
            style={{ opacity: STAR_FIELD_CONFIG.constellationBaseOpacity }}
          >
            {c.edges.map(([a, b], edgeIdx) => {
              const p1 = c.points[a];
              const p2 = c.points[b];
              if (!p1 || !p2) return null;
              const [x1, y1] = p1;
              const [x2, y2] = p2;
              return (
                <line
                  key={edgeIdx}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#a5b4fc"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
              );
            })}
            {c.points.map(([px, py], ptIdx) => (
              <g key={ptIdx}>
                <circle
                  cx={px}
                  cy={py}
                  r="4.2"
                  fill="#c7d2fe"
                  fillOpacity="0.22"
                />
                <circle cx={px} cy={py} r="1.9" fill="#eef2ff" />
              </g>
            ))}
          </svg>
        ))}
      </div>
    );
  },
);
