"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Lenis, { type ScrollToOptions } from "lenis";
import { useReducedMotion } from "framer-motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export interface ScrollContextValue {
  lenis: Lenis | null;
  isSplashLocked: boolean;
  setSplashLocked: (locked: boolean) => void;
  isReducedMotion: boolean;
  isProgrammaticNavRef: React.RefObject<boolean>;
  scrollToTarget: (
    target: number | string | HTMLElement,
    options?: ScrollToOptions,
  ) => void;
}

const ScrollContext = createContext<ScrollContextValue | null>(null);

export function useScrollContext(): ScrollContextValue {
  const ctx = useContext(ScrollContext);
  if (!ctx) {
    throw new Error("useScrollContext must be used within a ScrollProvider");
  }
  return ctx;
}

const SPECIAL_LENIS_TARGETS = new Set([
  "top",
  "left",
  "start",
  "#",
  "#top",
  "bottom",
  "right",
  "end",
]);

export default function ScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const [isSplashLocked, setIsSplashLockedState] = useState(true);
  const isSplashLockedRef = useRef(true);
  const isProgrammaticNavRef = useRef(false);
  const navIdRef = useRef(0);
  const navFallbackTimerRef = useRef<number | null>(null);
  const navReleaseTimerRef = useRef<number | null>(null);

  const isReducedMotion = Boolean(useReducedMotion());

  const setSplashLocked = useCallback((locked: boolean) => {
    isSplashLockedRef.current = locked;
    setIsSplashLockedState(locked);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const instance = new Lenis({
      duration: 0.85,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: !isReducedMotion,
    });

    lenisRef.current = instance;

    if (
      isSplashLockedRef.current ||
      document.documentElement.classList.contains("splash-active")
    ) {
      instance.stop();
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- Expose mounted Lenis instance to context consumers
    setLenis(instance);
    instance.on("scroll", ScrollTrigger.update);

    const updateRaf = (time: number) => {
      instance.raf(time * 1000);
    };

    gsap.ticker.add(updateRaf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      navIdRef.current += 1;
      if (navFallbackTimerRef.current !== null) {
        window.clearTimeout(navFallbackTimerRef.current);
        navFallbackTimerRef.current = null;
      }
      if (navReleaseTimerRef.current !== null) {
        window.clearTimeout(navReleaseTimerRef.current);
        navReleaseTimerRef.current = null;
      }
      isProgrammaticNavRef.current = false;
      gsap.ticker.remove(updateRaf);
      instance.off("scroll", ScrollTrigger.update);
      instance.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, [isReducedMotion]);

  useEffect(() => {
    if (!lenis) return;
    if (isSplashLocked) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isSplashLocked, lenis]);

  const scrollToTarget = useCallback(
    (
      target: number | string | HTMLElement,
      options?: ScrollToOptions,
    ) => {
      if (isSplashLockedRef.current) return;

      const instance = lenisRef.current;
      if (!instance) return;

      if (typeof target === "number" && !Number.isFinite(target)) {
        return;
      }
      if (typeof target === "string" && !SPECIAL_LENIS_TARGETS.has(target)) {
        try {
          if (!document.querySelector(target)) return;
        } catch {
          return;
        }
      }

      const effectiveForce = options?.force ?? true;
      if ((instance.isStopped || instance.isLocked) && !effectiveForce) {
        return;
      }

      if (navFallbackTimerRef.current !== null) {
        window.clearTimeout(navFallbackTimerRef.current);
        navFallbackTimerRef.current = null;
      }
      if (navReleaseTimerRef.current !== null) {
        window.clearTimeout(navReleaseTimerRef.current);
        navReleaseTimerRef.current = null;
      }

      const navId = ++navIdRef.current;
      isProgrammaticNavRef.current = true;
      ScrollTrigger.getAll().forEach((st) => st.getTween(true)?.kill());

      const releaseNavLock = () => {
        if (navId === navIdRef.current) {
          isProgrammaticNavRef.current = false;
        }
      };

      const duration =
        typeof options?.duration === "number" &&
        Number.isFinite(options.duration) &&
        options.duration >= 0
          ? options.duration
          : 1.0;

      // Safety fallback in case Lenis aborts animation without invoking onComplete
      navFallbackTimerRef.current = window.setTimeout(() => {
        navFallbackTimerRef.current = null;
        releaseNavLock();
      }, duration * 1000 + 300);

      instance.scrollTo(target, {
        lock: true,
        force: true,
        duration: 1.0,
        immediate: isReducedMotion,
        ...options,
        onComplete: (inst) => {
          if (navFallbackTimerRef.current !== null) {
            window.clearTimeout(navFallbackTimerRef.current);
            navFallbackTimerRef.current = null;
          }
          if (navReleaseTimerRef.current !== null) {
            window.clearTimeout(navReleaseTimerRef.current);
          }
          // Wait past ScrollTrigger snap delays (0.05s-0.1s) before re-enabling snap
          navReleaseTimerRef.current = window.setTimeout(() => {
            navReleaseTimerRef.current = null;
            releaseNavLock();
          }, 120);
          options?.onComplete?.(inst);
        },
      });
    },
    [isReducedMotion],
  );

  const value = useMemo<ScrollContextValue>(
    () => ({
      lenis,
      isSplashLocked,
      setSplashLocked,
      isReducedMotion,
      isProgrammaticNavRef,
      scrollToTarget,
    }),
    [lenis, isSplashLocked, setSplashLocked, isReducedMotion, scrollToTarget],
  );

  return (
    <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>
  );
}
