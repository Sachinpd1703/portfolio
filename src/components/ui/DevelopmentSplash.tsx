"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";
import { useScrollContext } from "@/components/providers/ScrollProvider";
import { ScrollTrigger } from "@/lib/gsap";

function SplashContent({ onEnter }: { onEnter: () => void }) {
  const buttonRef = useLiquidGlass({
    scale: -80, // balanced displacement scale
    chroma: 4, // subtle chromatic aberration
    border: 0.1, // edge refraction boundary
    blur: 3, // background blur
    saturate: 1.5, // saturation boost
    fallbackBlur: 8, // fallback blur
  }) as React.RefObject<HTMLButtonElement>;

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="flex flex-col items-center gap-6"
    >
      <h1
        id="splash-title"
        className="text-2xl font-bold tracking-tight md:text-5xl"
      >
        Still in development
      </h1>
      <p className="max-w-md text-sm text-gray-400 md:text-base">
        I&apos;m currently crafting this experience. Some sections might be
        incomplete,{" "}
        <strong>adjust screen size for better experience</strong>, but feel free
        to explore the progress.
      </p>
      <motion.button
        ref={buttonRef}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onEnter}
        className="mt-4 min-h-[44px] rounded-full border border-blue-500/20 bg-gradient-to-b from-blue-500/10 to-blue-600/5 px-8 py-3 font-medium text-white shadow-[0_4px_24px_rgba(37,99,235,0.25),inset_0_1px_1px_rgba(255,255,255,0.45),inset_0_-4px_10px_rgba(255,255,255,0.05),inset_0_0_0_1px_rgba(255,255,255,0.12)] transition-colors duration-300 hover:from-blue-500/20 hover:to-blue-600/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        Enter Portfolio
      </motion.button>
    </motion.div>
  );
}

export default function DevelopmentSplash() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));
  const { lenis, setSplashLocked } = useScrollContext();
  const shieldRef = useRef<HTMLDivElement>(null);

  // Start as true so it's part of the initial HTML/Server-side render
  const [isVisible, setIsVisible] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [hasExited, setHasExited] = useState(false);

  useEffect(() => {
    if (isAdminRoute) {
      document.documentElement.classList.remove("splash-active");
      setSplashLocked(false);
      return;
    }

    const checkVisit = () => {
      const TEN_MINUTES = 10 * 60 * 1000;
      let shouldShow = true;

      try {
        const visitData = localStorage.getItem("devSplashData");
        if (visitData) {
          const { timestamp } = JSON.parse(visitData);
          if (
            typeof timestamp === "number" &&
            Number.isFinite(timestamp) &&
            Date.now() - timestamp <= TEN_MINUTES
          ) {
            shouldShow = false;
          }
        }
      } catch {
        shouldShow = true;
      }

      if (!shouldShow) {
        document.documentElement.classList.remove("splash-active");
        setSplashLocked(false);
        setIsVisible(false);
        setHasExited(true);
      } else {
        document.documentElement.classList.add("splash-active");
        setSplashLocked(true);
      }
      setIsInitialized(true);
    };

    checkVisit();
  }, [isAdminRoute, setSplashLocked]);

  const handleEnter = useCallback(() => {
    try {
      const visitData = {
        timestamp: Date.now(),
      };
      localStorage.setItem("devSplashData", JSON.stringify(visitData));
    } catch {
      // Restricted storage fallback: dismiss in-memory without throwing
    }
    shieldRef.current?.classList.add("pointer-events-none");
    document.documentElement.classList.remove("splash-active");
    setSplashLocked(false);
    setIsVisible(false);
    requestAnimationFrame(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
    });
  }, [lenis, setSplashLocked]);

  useEffect(() => {
    if (isAdminRoute || !isVisible || !isInitialized) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleEnter();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAdminRoute, isVisible, isInitialized, handleEnter]);

  if (isAdminRoute || hasExited) return null;

  return (
    <AnimatePresence
      onExitComplete={() => {
        setHasExited(true);
        lenis?.resize();
        ScrollTrigger.refresh();
      }}
    >
      {isVisible && (
        <motion.div
          ref={shieldRef}
          id="critical-splash-shield"
          role="dialog"
          aria-modal="true"
          aria-labelledby="splash-title"
          initial={false}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#111827] p-4 text-center text-white${
            !isVisible ? " pointer-events-none" : ""
          }`}
        >
          {/* Only show content once we've confirmed it's a first visit to avoid flashing text for repeat users */}
          {isInitialized && <SplashContent onEnter={handleEnter} />}

          <div className="absolute bottom-10 text-[10px] tracking-[0.2em] text-gray-600 uppercase">
            © 2026 Sachin Prasad
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
