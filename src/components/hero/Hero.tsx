// src/components/hero/Hero.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useScrollContext } from "@/components/providers/ScrollProvider";
import HeroBackground from "./HeroBackground";
import HeroParticles from "./HeroParticles";
import HeroCharacter from "./HeroCharacter";
import HeroClouds from "./clouds/HeroClouds";
import { HeroLeftContent, HeroRightContent } from "./HeroContent";
import BackgroundClouds from "./clouds/BackgroundClouds";

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isActive, setIsActive] = useState(true);
  const {
    activeZoneRef,
    isProgrammaticNavRef,
    isSnappingRef,
    isCooldownRef,
    isTransitioningRef,
    setActiveZone,
    snapWithCooldown,
  } = useScrollContext();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      ([entry]) => setIsActive(entry.isIntersecting),
      { threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions ?? {};
        if (!isDesktop || reduceMotion || !sectionRef.current) return;

        ScrollTrigger.create({
          id: "hero-snap",
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          refreshPriority: 3,
          onLeaveBack: () => {
            if (
              !isSnappingRef.current &&
              !isProgrammaticNavRef.current &&
              !isTransitioningRef.current
            ) {
              setActiveZone("hero");
            }
          },
          onUpdate: (self) => {
            if (
              self.progress <= 0.02 &&
              !isSnappingRef.current &&
              !isProgrammaticNavRef.current &&
              !isTransitioningRef.current
            ) {
              if (activeZoneRef.current !== "hero") {
                setActiveZone("hero");
              }
              return;
            }

            if (
              isProgrammaticNavRef.current ||
              isSnappingRef.current ||
              isCooldownRef.current ||
              isTransitioningRef.current
            ) {
              return;
            }

            if (
              self.direction === 1 &&
              self.progress >= 0.48 &&
              activeZoneRef.current === "hero"
            ) {
              const aboutSt = ScrollTrigger.getById("about-pin");
              const target = aboutSt
                ? Math.ceil(aboutSt.start)
                : "#about-section";
              snapWithCooldown(target, "about", 300);
            } else if (
              self.direction === -1 &&
              self.progress < 0.99 &&
              activeZoneRef.current === "about"
            ) {
              snapWithCooldown(0, "hero", 300);
            }
          },
        });
      },
    );

    return () => mm.revert();
  }, [
    activeZoneRef,
    isCooldownRef,
    isProgrammaticNavRef,
    isSnappingRef,
    isTransitioningRef,
    setActiveZone,
    snapWithCooldown,
  ]);

  return (
    /* THE INVISIBLE SPACER
       This is a normal relative section that takes up exactly 1 screen height.
       'overflow-hidden' and 'max-w-full' ensure no scrollbars are triggered.
    */
    <section
      id="hero-section"
      ref={sectionRef}
      className="relative z-0 h-screen w-full max-w-full overflow-hidden"
    >
      {/* LAYER 1: BACK FROZEN LAYER
          'fixed inset-0' handles full screen coverage more reliably than h-screen w-full.
      */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 z-10 h-[min(70vw,680px)] w-[min(70vw,680px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(34, 211, 238, 0.20) 0%, rgba(34, 211, 238, 0.06) 42%, transparent 72%)",
          }}
        />
        <HeroBackground />
        <HeroParticles active={isActive} />
        <BackgroundClouds active={isActive} />

        {/* BIG BACKGROUND TYPOGRAPHY */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 overflow-hidden select-none">
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            transition={{ duration: 1.5 }}
            className="text-[24vw] leading-none font-black tracking-[-0.08em] text-white uppercase"
          >
            SACHIN
          </motion.h1>
        </div>

        {/* Character */}
        <div className="relative z-20 flex h-full w-full items-center justify-center overflow-hidden">
          <HeroCharacter active={isActive} />
        </div>

        {/* Left Content (Behind clouds) */}
        <div className="absolute inset-0 z-30 overflow-hidden">
          <div className="relative mx-auto h-full w-full max-w-7xl px-6">
            <HeroLeftContent />
          </div>
        </div>
      </div>

      {/* LAYER 2: SCROLLING FOREGROUND CLOUDS */}
      <HeroClouds placement="bottom" active={isActive} />

      {/* LAYER 3: FRONT FROZEN LAYER
          'fixed inset-0' ensures right content stays on top of the clouds (z-10).
      */}
      <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
        <div className="relative h-full w-full overflow-hidden">
          <div className="mx-auto h-full w-full max-w-7xl px-6">
            <HeroRightContent />
          </div>
        </div>
      </div>
    </section>
  );
}
