// src/components/footer/Footer.tsx
"use client";

import { ArrowUp } from "lucide-react";
import { Capriola } from "next/font/google";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useScrollContext, type ScrollZone } from "@/components/providers/ScrollProvider";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";
import { ScrollTrigger } from "@/lib/gsap";
import { CampWaterfallCanvas } from "./CampWaterfallCanvas";

const capriola = Capriola({ weight: "400", subsets: ["latin"] });

const QUICK_NAV = [
  { label: "Home", targetId: "home" },
  { label: "About", targetId: "about" },
  { label: "Projects", targetId: "projects" },
] as const;

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const { scrollToTarget } = useScrollContext();

  const glassCardRef = useLiquidGlass({
    scale: -68,
    chroma: 3,
    border: 0.06,
    mapBlur: 10,
    blur: 6,
    saturate: 1.35,
    fallbackBlur: 16,
    glassShadow: true,
  }) as RefObject<HTMLDivElement>;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => setIsActive(entry.isIntersecting),
      { threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleNavigate = (targetId: "home" | "about" | "projects") => {
    let target: number | HTMLElement | null = null;
    let nextZone: ScrollZone | undefined;

    if (targetId === "home") {
      target = 0;
      nextZone = "hero";
    } else if (targetId === "about") {
      const aboutPin = ScrollTrigger.getById("about-pin");
      target = aboutPin
        ? Math.ceil(aboutPin.start)
        : document.getElementById("about-section");
      nextZone = "about";
    } else if (targetId === "projects") {
      const horizontalSt = ScrollTrigger.getById("projects-horizontal");
      target = horizontalSt
        ? Math.ceil(horizontalSt.start)
        : document.getElementById("projects-section");
      nextZone = "projects";
    }

    if (
      target === null ||
      (typeof target === "number" && !Number.isFinite(target))
    ) {
      return;
    }

    scrollToTarget(target, undefined, nextZone);
  };

  return (
    <footer
      id="footer-section"
      ref={footerRef}
      aria-label="Footer"
      className="relative z-30 isolate flex min-h-[380px] w-full items-end justify-center overflow-hidden bg-[#060918] px-4 pt-32 pb-8 text-white select-none sm:min-h-[420px] sm:px-8 sm:pt-36 sm:pb-10"
    >
      {/* Dynamic waterfall cascade & splash pool aligned to Contact river lip */}
      <CampWaterfallCanvas
        footerRef={footerRef}
        active={isActive}
        reduced={prefersReducedMotion}
      />

      {/* Minimal floating dark-glass card resting over the glowing splash pool */}
      <div
        className="relative z-10 w-full max-w-3xl rounded-[1.75rem] p-[1.5px]"
        style={{
          background:
            "linear-gradient(135deg, rgba(145, 208, 255, 0.52) 0%, rgba(105, 148, 240, 0.25) 55%, rgba(255, 178, 92, 0.35) 100%)",
          boxShadow:
            "0 0 36px rgba(96, 172, 255, 0.22), 0 18px 42px rgba(3, 6, 18, 0.72)",
        }}
      >
        <div
          ref={glassCardRef}
          className="relative flex flex-col items-center justify-between gap-4 overflow-hidden rounded-[calc(1.75rem-1.5px)] bg-[#080e28]/78 px-5 py-4 backdrop-blur-md sm:flex-row sm:px-7 sm:py-4.5"
        >
          {/* Splash mist shimmer highlight inside top rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 left-1/2 h-24 w-64 -translate-x-1/2 rounded-full bg-sky-300/15 blur-2xl"
          />

          <p
            className={`${capriola.className} relative z-10 text-center text-sm tracking-wide text-slate-100/95 sm:text-left sm:text-base`}
          >
            Designed &amp; Built by Sachin
          </p>

          <nav
            aria-label="Footer quick navigation"
            className="relative z-10 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
          >
            {QUICK_NAV.map((item) => (
              <button
                key={item.targetId}
                type="button"
                onClick={() => handleNavigate(item.targetId)}
                className="cursor-pointer rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-200/35 hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200 sm:text-sm"
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => handleNavigate("home")}
              aria-label="Back to Top"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-200/30 bg-amber-300/12 px-3.5 py-1.5 text-xs font-semibold text-amber-100 transition hover:border-amber-200/60 hover:bg-amber-300/22 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 sm:text-sm"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </div>
    </footer>
  );
}
