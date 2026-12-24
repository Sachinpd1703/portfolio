// src/components/providers/ScrollProvider.tsx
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
import { usePathname } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export type ScrollZone = "hero" | "about" | "projects" | "contact";

export interface ScrollContextValue {
  lenis: Lenis | null;
  isSplashLocked: boolean;
  setSplashLocked: (locked: boolean) => void;
  isReducedMotion: boolean;
  isProgrammaticNavRef: React.RefObject<boolean>;
  activeZone: ScrollZone;
  setActiveZone: (zone: ScrollZone) => void;
  activeZoneRef: React.RefObject<ScrollZone>;
  isSnappingRef: React.RefObject<boolean>;
  isCooldownRef: React.RefObject<boolean>;
  isTransitioningRef: React.RefObject<boolean>;
  snapWithCooldown: (
    target: number | string | HTMLElement,
    nextZone: ScrollZone,
    cooldownMs?: number,
  ) => void;
  pixelTransitionTo: (
    target: number | string | HTMLElement,
    nextZone: ScrollZone,
    onReveal?: () => void,
  ) => void;
  clearPixelTransition: () => void;
  scrollToTarget: (
    target: number | string | HTMLElement,
    options?: ScrollToOptions,
    nextZone?: ScrollZone,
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

function normalizeTarget(
  target: number | string | HTMLElement,
  limit: number,
): number | string | HTMLElement | null {
  if (typeof target === "number") {
    if (!Number.isFinite(target)) {
      return null;
    }
    const maxLimit = Number.isFinite(limit) ? Math.max(0, limit) : 0;
    return Math.min(Math.max(0, Math.ceil(target)), maxLimit);
  }

  if (typeof target === "string") {
    if (SPECIAL_LENIS_TARGETS.has(target)) {
      return target;
    }
    try {
      if (!document.querySelector(target)) {
        return null;
      }
    } catch {
      return null;
    }
    return target;
  }

  return target ?? null;
}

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

  const [activeZone, setActiveZoneState] = useState<ScrollZone>("hero");
  const activeZoneRef = useRef<ScrollZone>("hero");
  const isSnappingRef = useRef(false);
  const isCooldownRef = useRef(false);
  const isTransitioningRef = useRef(false);

  const navIdRef = useRef(0);
  const choreoIdRef = useRef(0);
  const transitionIdRef = useRef(0);

  const navFallbackTimerRef = useRef<number | null>(null);
  const navReleaseTimerRef = useRef<number | null>(null);
  const choreoFallbackTimerRef = useRef<number | null>(null);
  const transitionFallbackTimerRef = useRef<number | null>(null);
  const cooldownTimerRef = useRef<number | null>(null);

  const pixelTlRef = useRef<gsap.core.Timeline | null>(null);
  const pixelUncoverTweenRef = useRef<gsap.core.Tween | null>(null);

  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));
  const isReducedMotion = Boolean(useReducedMotion());

  const setSplashLocked = useCallback((locked: boolean) => {
    isSplashLockedRef.current = locked;
    setIsSplashLockedState(locked);
  }, []);

  const setActiveZone = useCallback((zone: ScrollZone) => {
    activeZoneRef.current = zone;
    setActiveZoneState(zone);
  }, []);

  const clearPixelTransition = useCallback(() => {
    transitionIdRef.current += 1;

    if (cooldownTimerRef.current !== null) {
      window.clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
    if (transitionFallbackTimerRef.current !== null) {
      window.clearTimeout(transitionFallbackTimerRef.current);
      transitionFallbackTimerRef.current = null;
    }

    pixelTlRef.current?.kill();
    pixelTlRef.current = null;
    pixelUncoverTweenRef.current?.kill();
    pixelUncoverTweenRef.current = null;

    if (typeof document !== "undefined") {
      const tiles = document.querySelectorAll<HTMLElement>(
        "#pixel-transition .pixel-tile",
      );
      if (tiles.length > 0) {
        gsap.killTweensOf(tiles);
        gsap.set(tiles, { opacity: 0, scale: 0.4 });
      }
    }

    isTransitioningRef.current = false;
    isSnappingRef.current = false;
    isCooldownRef.current = false;

    if (!isSplashLockedRef.current) {
      lenisRef.current?.start();
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || isAdminRoute) return;

    const instance = new Lenis({
      duration: 0.85,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: !isReducedMotion,
      virtualScroll: (data) => {
        // Permit zero-delta touchstart taps so buttons and links stay clickable on mobile
        if (data.deltaX === 0 && data.deltaY === 0) {
          return true;
        }
        if (
          isSplashLockedRef.current ||
          isSnappingRef.current ||
          isCooldownRef.current ||
          isTransitioningRef.current
        ) {
          if (data.event.cancelable) {
            data.event.preventDefault();
          }
          return false;
        }
        return true;
      },
    });

    lenisRef.current = instance;

    if (
      isSplashLockedRef.current ||
      document.documentElement.classList.contains("splash-active")
    ) {
      instance.stop();
    }

    setLenis(instance);
    instance.on("scroll", ScrollTrigger.update);

    const updateRaf = (time: number) => {
      instance.raf(time * 1000);
    };

    gsap.ticker.add(updateRaf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      navIdRef.current += 1;
      choreoIdRef.current += 1;
      transitionIdRef.current += 1;

      if (navFallbackTimerRef.current !== null) {
        window.clearTimeout(navFallbackTimerRef.current);
        navFallbackTimerRef.current = null;
      }
      if (navReleaseTimerRef.current !== null) {
        window.clearTimeout(navReleaseTimerRef.current);
        navReleaseTimerRef.current = null;
      }
      if (choreoFallbackTimerRef.current !== null) {
        window.clearTimeout(choreoFallbackTimerRef.current);
        choreoFallbackTimerRef.current = null;
      }
      if (transitionFallbackTimerRef.current !== null) {
        window.clearTimeout(transitionFallbackTimerRef.current);
        transitionFallbackTimerRef.current = null;
      }
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
      }

      pixelTlRef.current?.kill();
      pixelTlRef.current = null;
      pixelUncoverTweenRef.current?.kill();
      pixelUncoverTweenRef.current = null;

      const tiles = document.querySelectorAll<HTMLElement>(
        "#pixel-transition .pixel-tile",
      );
      if (tiles.length > 0) {
        gsap.killTweensOf(tiles);
        gsap.set(tiles, { opacity: 0, scale: 0.4 });
      }

      isProgrammaticNavRef.current = false;
      isSnappingRef.current = false;
      isCooldownRef.current = false;
      isTransitioningRef.current = false;
      setActiveZone("hero");

      gsap.ticker.remove(updateRaf);
      instance.off("scroll", ScrollTrigger.update);
      instance.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, [isAdminRoute, isReducedMotion, setActiveZone]);

  useEffect(() => {
    if (!lenis) return;
    if (isSplashLocked) {
      lenis.stop();
    } else if (
      !isSnappingRef.current &&
      !isCooldownRef.current &&
      !isTransitioningRef.current
    ) {
      lenis.start();
    }
  }, [isSplashLocked, lenis]);

  const snapWithCooldown = useCallback(
    (
      target: number | string | HTMLElement,
      nextZone: ScrollZone,
      cooldownMs = 300,
    ) => {
      if (
        isSplashLockedRef.current ||
        isProgrammaticNavRef.current ||
        isTransitioningRef.current ||
        isSnappingRef.current ||
        isCooldownRef.current
      ) {
        return;
      }

      const instance = lenisRef.current;
      if (!instance) return;

      const resolvedTarget = normalizeTarget(target, instance.limit);
      if (resolvedTarget === null) return;

      if (choreoFallbackTimerRef.current !== null) {
        window.clearTimeout(choreoFallbackTimerRef.current);
        choreoFallbackTimerRef.current = null;
      }
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
      }

      const safeCooldownMs =
        typeof cooldownMs === "number" &&
        Number.isFinite(cooldownMs) &&
        cooldownMs >= 0
          ? cooldownMs
          : 300;

      const choreoId = ++choreoIdRef.current;
      isSnappingRef.current = true;

      choreoFallbackTimerRef.current = window.setTimeout(() => {
        choreoFallbackTimerRef.current = null;
        if (choreoId !== choreoIdRef.current) return;
        isSnappingRef.current = false;
        isCooldownRef.current = false;
        if (!isSplashLockedRef.current && !isTransitioningRef.current) {
          lenisRef.current?.start();
        }
      }, 850 + safeCooldownMs + 350);

      instance.scrollTo(resolvedTarget, {
        lock: true,
        force: true,
        duration: 0.85,
        immediate: isReducedMotion,
        onComplete: () => {
          if (choreoId !== choreoIdRef.current) return;

          if (choreoFallbackTimerRef.current !== null) {
            window.clearTimeout(choreoFallbackTimerRef.current);
            choreoFallbackTimerRef.current = null;
          }

          setActiveZone(nextZone);
          isSnappingRef.current = false;
          isCooldownRef.current = true;
          instance.stop();

          if (cooldownTimerRef.current !== null) {
            window.clearTimeout(cooldownTimerRef.current);
          }

          cooldownTimerRef.current = window.setTimeout(() => {
            cooldownTimerRef.current = null;
            if (choreoId !== choreoIdRef.current) return;
            isCooldownRef.current = false;
            if (!isSplashLockedRef.current && !isTransitioningRef.current) {
              lenisRef.current?.start();
            }
          }, safeCooldownMs);
        },
      });
    },
    [isReducedMotion, setActiveZone],
  );

  const pixelTransitionTo = useCallback(
    (
      target: number | string | HTMLElement,
      nextZone: ScrollZone,
      onReveal?: () => void,
    ) => {
      if (
        isSplashLockedRef.current ||
        isProgrammaticNavRef.current ||
        isTransitioningRef.current
      ) {
        return;
      }

      const instance = lenisRef.current;
      if (!instance) return;

      const resolvedTarget = normalizeTarget(target, instance.limit);
      if (resolvedTarget === null) return;

      choreoIdRef.current += 1;
      if (choreoFallbackTimerRef.current !== null) {
        window.clearTimeout(choreoFallbackTimerRef.current);
        choreoFallbackTimerRef.current = null;
      }
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
      }
      if (transitionFallbackTimerRef.current !== null) {
        window.clearTimeout(transitionFallbackTimerRef.current);
        transitionFallbackTimerRef.current = null;
      }

      pixelTlRef.current?.kill();
      pixelTlRef.current = null;
      pixelUncoverTweenRef.current?.kill();
      pixelUncoverTweenRef.current = null;

      const tiles =
        typeof document !== "undefined"
          ? document.querySelectorAll<HTMLElement>(
              "#pixel-transition .pixel-tile",
            )
          : null;

      if (!tiles || tiles.length === 0) {
        isSnappingRef.current = false;
        isCooldownRef.current = false;
        snapWithCooldown(resolvedTarget, nextZone, 280);
        return;
      }

      const transitionId = ++transitionIdRef.current;
      isTransitioningRef.current = true;
      isSnappingRef.current = true;
      isCooldownRef.current = false;
      instance.stop();

      transitionFallbackTimerRef.current = window.setTimeout(() => {
        transitionFallbackTimerRef.current = null;
        if (transitionId !== transitionIdRef.current) return;
        clearPixelTransition();
      }, 1800);

      gsap.killTweensOf(tiles);
      const tl = gsap.timeline();
      pixelTlRef.current = tl;

      tl.fromTo(
        tiles,
        { opacity: 0, scale: 0.4 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.14,
          stagger: { amount: 0.22, from: "random" },
          ease: "power2.out",
          onComplete: () => {
            if (transitionId !== transitionIdRef.current) return;

            if (!isSplashLockedRef.current) {
              instance.start();
            }

            instance.scrollTo(resolvedTarget, {
              lock: true,
              force: true,
              duration: 0.45,
              immediate: isReducedMotion,
              onComplete: () => {
                if (transitionId !== transitionIdRef.current) return;

                setActiveZone(nextZone);
                onReveal?.();
                instance.stop();

                pixelUncoverTweenRef.current = gsap.to(tiles, {
                  opacity: 0,
                  scale: 0.4,
                  duration: 0.16,
                  stagger: { amount: 0.24, from: "random" },
                  ease: "power2.in",
                  onComplete: () => {
                    if (transitionId !== transitionIdRef.current) return;

                    if (transitionFallbackTimerRef.current !== null) {
                      window.clearTimeout(transitionFallbackTimerRef.current);
                      transitionFallbackTimerRef.current = null;
                    }

                    isSnappingRef.current = false;
                    isCooldownRef.current = true;

                    if (cooldownTimerRef.current !== null) {
                      window.clearTimeout(cooldownTimerRef.current);
                    }

                    cooldownTimerRef.current = window.setTimeout(() => {
                      cooldownTimerRef.current = null;
                      if (transitionId !== transitionIdRef.current) return;
                      isCooldownRef.current = false;
                      isTransitioningRef.current = false;
                      pixelTlRef.current = null;
                      pixelUncoverTweenRef.current = null;
                      if (!isSplashLockedRef.current) {
                        lenisRef.current?.start();
                      }
                    }, 280);
                  },
                });
              },
            });
          },
        },
      );
    },
    [clearPixelTransition, isReducedMotion, setActiveZone, snapWithCooldown],
  );

  const scrollToTarget = useCallback(
    (
      target: number | string | HTMLElement,
      options?: ScrollToOptions,
      nextZone?: ScrollZone,
    ) => {
      if (isSplashLockedRef.current) return;

      const instance = lenisRef.current;
      if (!instance) return;

      const resolvedTarget = normalizeTarget(target, instance.limit);
      if (resolvedTarget === null) return;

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
      if (choreoFallbackTimerRef.current !== null) {
        window.clearTimeout(choreoFallbackTimerRef.current);
        choreoFallbackTimerRef.current = null;
      }

      choreoIdRef.current += 1;
      clearPixelTransition();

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

      instance.scrollTo(resolvedTarget, {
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
          if (navId === navIdRef.current && nextZone) {
            setActiveZone(nextZone);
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
    [clearPixelTransition, isReducedMotion, setActiveZone],
  );

  const value = useMemo<ScrollContextValue>(
    () => ({
      lenis,
      isSplashLocked,
      setSplashLocked,
      isReducedMotion,
      isProgrammaticNavRef,
      activeZone,
      setActiveZone,
      activeZoneRef,
      isSnappingRef,
      isCooldownRef,
      isTransitioningRef,
      snapWithCooldown,
      pixelTransitionTo,
      clearPixelTransition,
      scrollToTarget,
    }),
    [
      lenis,
      isSplashLocked,
      setSplashLocked,
      isReducedMotion,
      activeZone,
      setActiveZone,
      snapWithCooldown,
      pixelTransitionTo,
      clearPixelTransition,
      scrollToTarget,
    ],
  );

  return (
    <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>
  );
}
