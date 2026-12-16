# Phase 2: Scroll Choreography & Horizontal Projects - Pattern Map

**Mapped:** 2026-11-30
**Files analyzed:** 11
**Analogs found:** 11 / 11 (10 direct self-analogs + 1 role-match analog for new `PixelTransition.tsx`)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/app/page.tsx` | route / composition | static-shell | `src/app/page.tsx` (self) & `src/app/layout.tsx` | exact |
| `src/components/providers/ScrollProvider.tsx` | provider | event-driven | `src/components/providers/ScrollProvider.tsx` (self) | exact |
| `src/components/ui/PixelTransition.tsx` | component (overlay) | event-driven | `src/components/ui/DevelopmentSplash.tsx` | role-match |
| `src/components/navbar/Navbar.tsx` | component | event-driven | `src/components/navbar/Navbar.tsx` (self) | exact |
| `src/components/hero/Hero.tsx` | component | event-driven | `src/components/hero/Hero.tsx` (self) & `src/components/about/About.tsx` | exact |
| `src/components/about/About.tsx` | component | event-driven | `src/components/about/About.tsx` (self) & `src/components/about/animations/aboutAnimations.ts` | exact |
| `src/components/about/AboutFloatingMenu.tsx` | component | event-driven | `src/components/about/AboutFloatingMenu.tsx` (self) | exact |
| `src/components/projects/Projects.tsx` | component | event-driven | `src/components/projects/Projects.tsx` (self) & `src/components/contact/Contact.tsx` | exact |
| `src/components/projects/Project1.tsx` | component | presentational | `src/components/projects/Project1.tsx` (self) & `src/components/ui/DevelopmentSplash.tsx` | exact |
| `src/components/projects/Project2.tsx` | component | presentational | `src/components/projects/Project2.tsx` (self) & `src/components/ui/DevelopmentSplash.tsx` | exact |
| `src/components/projects/Project3.tsx` | component | presentational | `src/components/projects/Project3.tsx` (self) & `src/components/ui/DevelopmentSplash.tsx` | exact |

## Pattern Assignments

### `src/app/page.tsx` (route / composition, static-shell)

**Analog:** `src/app/page.tsx` (self)

**Imports & section composition pattern** (`src/app/page.tsx` lines 1-22):
```tsx
// src/app/page.tsx
import Navbar from "@/components/navbar/Navbar";
import Hero from "@/components/hero/Hero";
import About from "@/components/about/About";
import Project from "@/components/projects/Projects";
import Contact from "@/components/contact/Contact";

export default function Home() {
  return (
    <main className="relative">
      <div
        id="storm-wipe"
        className="pointer-events-none fixed top-0 right-0 z-[100] h-[50px] w-[50px] origin-top-right scale-0 rounded-bl-full bg-blue-600 opacity-0 transition-none"
      />
      <Navbar />
      <Hero />
      <About />
      <Project />
      <Contact />
    </main>
  );
}
```
**How to adapt:**
- Keep `src/app/page.tsx` as a thin Server Component composition shell with leading path comment (`// src/app/page.tsx`) and `@/` path-aliased imports.
- Replace the `<div id="storm-wipe" ... />` element (lines 11-14) with `<PixelTransition />` imported from `@/components/ui/PixelTransition`.
- Preserve the vertical document order `<Navbar />`, `<Hero />`, `<About />`, `<Project />`, `<Contact />` so `#projects-section` sits in normal document flow directly after `#about-section` and before `#contact-section`.

---

### `src/components/providers/ScrollProvider.tsx` (provider, event-driven)

**Analog:** `src/components/providers/ScrollProvider.tsx` (self)

**Imports & Context contract pattern** (`src/components/providers/ScrollProvider.tsx` lines 1-36):
```tsx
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
```

**Lenis + GSAP ticker bridge & cleanup pattern** (`src/components/providers/ScrollProvider.tsx` lines 70-118):
```tsx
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
```

**Incrementing token + safety fallback timer + `scrollTo` pattern** (`src/components/providers/ScrollProvider.tsx` lines 129-211):
```tsx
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
```
**How to adapt:**
- Keep all existing target validation (`SPECIAL_LENIS_TARGETS`, `Number.isFinite`, `try/catch` `document.querySelector`) and `navIdRef` / timer cleanup intact.
- Extend `new Lenis({ ... })` with `virtualScroll: (data) => { ... }` (allowing `data.deltaX === 0 && data.deltaY === 0` so touchstart taps remain clickable, and blocking wheel/touchmove while `isSplashLockedRef`, `isSnappingRef`, `isCooldownRef`, or `isTransitioningRef` is true).
- Mirror the `navIdRef` + `navFallbackTimerRef` pattern for `snapWithCooldown` (`choreoIdRef`, `cooldownTimerRef`, `force: true`, `300ms` `lenis.stop()`/`start()`) and `pixelTransitionTo` (`transitionIdRef`, `pixelTlRef`, `pixelUncoverTweenRef`, `280ms` cooldown), and clear/reset them in both `scrollToTarget` (when Navbar jumps) and `useEffect` unmount cleanup.

---

### `src/components/ui/PixelTransition.tsx` (component [overlay], event-driven)

**Analog:** `src/components/ui/DevelopmentSplash.tsx` (role-match: fixed viewport overlay in `src/components/ui/`)

**Overlay imports, accessibility & fixed layer pattern** (`src/components/ui/DevelopmentSplash.tsx` lines 1-8, 138-152):
```tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";
import { useScrollContext } from "@/components/providers/ScrollProvider";
import { ScrollTrigger } from "@/lib/gsap";
```
```tsx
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
```
**How to adapt:**
- Place at `src/components/ui/PixelTransition.tsx` with PascalCase naming matching `DevelopmentSplash.tsx` and leading `// src/components/ui/PixelTransition.tsx` + `"use client";`.
- Render a fixed viewport grid (`id="pixel-transition"`, `aria-hidden="true"`, `className="pointer-events-none fixed inset-0 z-[850] grid grid-cols-12 grid-rows-8"`) sitting strictly between `AboutFloatingMenu` (`z-50`) and `Navbar` (`z-[999]`) / `DevelopmentSplash` (`z-[9999]`).
- Generate `96` `.pixel-tile` `<div>` nodes using deterministic index coloring (`(index * 37 + 13) % 100` for `#22d3ee` ~8%, `#0f2854` ~37%, `#1d4ed8` ~55% — NO `Math.random()` in JSX to avoid SSR hydration mismatch, matching `DevelopmentSplash.tsx`'s deterministic initial render).
- Initialize tile classes with `opacity-0 scale-[0.4] will-change-[transform,opacity]` (GPU-composited properties only, replacing `#storm-wipe` `scale: 150`).
- Register tile refs (or container ref) with `ScrollProvider` or expose cleanup on unmount via `gsap.killTweensOf(...)`.

---

### `src/components/navbar/Navbar.tsx` (component, event-driven)

**Analog:** `src/components/navbar/Navbar.tsx` (self)

**Target resolution & pin-safe click handler pattern** (`src/components/navbar/Navbar.tsx` lines 1-71):
```tsx
// src/components/navbar/Navbar.tsx
"use client";

import Link from "next/link";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";
import { ScrollTrigger } from "@/lib/gsap";
import { useScrollContext } from "@/components/providers/ScrollProvider";

const navItems = [
  { label: "Home", href: "#", targetId: "home" },
  { label: "About", href: "#about", targetId: "about" },
  { label: "Projects", href: "#projects", targetId: "projects" },
  { label: "Contact", href: "#contact", targetId: "contact" },
];

export default function Navbar() {
  const { scrollToTarget } = useScrollContext();
...
  const handleScroll = (
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    targetId: string,
  ) => {
    // Prevent default anchor hash navigation
    e.preventDefault();

    let target: number | HTMLElement | null = null;

    if (targetId === "home") {
      target = 0;
    } else if (targetId === "about") {
      target =
        ScrollTrigger.getById("about-pin")?.start ??
        document.getElementById("about-section");
    } else if (targetId === "projects") {
      const horizontalSt = ScrollTrigger.getById("projects-horizontal");
      if (horizontalSt) {
        target = horizontalSt.start;
      } else {
        const aboutPin = ScrollTrigger.getById("about-pin");
        if (aboutPin) {
          // 3/6 (0.5) lands where Panel 1 is slid in and Projects is visible
          target = aboutPin.start + (aboutPin.end - aboutPin.start) * (3 / 6);
        } else {
          target =
            document.getElementById("projects-section") ??
            document.getElementById("about-section");
        }
      }
    } else if (targetId === "contact") {
      target = document.getElementById("contact-section");
    }

    if (
      target === null ||
      (typeof target === "number" && !Number.isFinite(target))
    ) {
      return;
    }

    scrollToTarget(target);
  };
```
**How to adapt:**
- Remove the obsolete `aboutPin.start + (aboutPin.end - aboutPin.start) * (3 / 6)` fallback (lines 48-56) since `#projects-section` now lives in normal document flow.
- Use `Math.ceil(aboutPin.start)` for `about` (falling back to `document.getElementById("about-section")`) and `Math.ceil(horizontalSt.start)` for `projects` (falling back to `document.getElementById("projects-section")`) to avoid subpixel `st.start - 0.2px` misfires.
- Update `activeZone` in `ScrollProvider` cleanly via `scrollToTarget` / `onComplete` (or target zone mapping) so Navbar jumps bypass snaps and `PixelTransition` without leaving `activeZone` stale.

---

### `src/components/hero/Hero.tsx` (component, event-driven)

**Analog:** `src/components/hero/Hero.tsx` (self) & `src/components/about/About.tsx` (lines 42-65, 160-164 for `ScrollTrigger` lifecycle)

**Section stacking & fixed-layer containment pattern** (`src/components/hero/Hero.tsx` lines 18-71):
```tsx
    <section 
      id="hero-section" 
      className="relative h-screen w-full max-w-full overflow-hidden z-0"
    >
      
      {/* LAYER 1: BACK FROZEN LAYER
          'fixed inset-0' handles full screen coverage more reliably than h-screen w-full.
      */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        ...
      </div>

      {/* LAYER 2: SCROLLING FOREGROUND CLOUDS */}
      <HeroClouds />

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
```
**How to adapt:**
- Preserve `id="hero-section"` and `z-0` containment (`relative h-screen w-full max-w-full overflow-hidden z-0`) so its `fixed inset-0` layers never bleed over `z-30` opaque sections (`#about-section`, `#projects-section`, `#contact-section`). Do not refactor `Character`, `HeroParticles`, or `HeroClouds` internals in Phase 2 (`PERF-01`..`PERF-04` are Phase 3).
- Either in `Hero.tsx` (inside `gsap.matchMedia()` + `useEffect`) or alongside the choreography setup, register `hero-snap` (`id: "hero-snap"`, `trigger: sectionRef.current` / `"#hero-section"`, `start: "top top"`, `end: "bottom top"`, `refreshPriority: 3`) in the desktop (`(min-width: 768px)` and `(prefers-reduced-motion: no-preference)`) branch using `snapWithCooldown` (`>= 0.48` down when `activeZone === "hero"`, `<= 0.95 && > 0.02` up when `activeZone === "about"`).

---

### `src/components/about/About.tsx` (component, event-driven)

**Analog:** `src/components/about/About.tsx` (self) & `src/components/about/animations/aboutAnimations.ts`

**GSAP context, ScrollTrigger callbacks & tab-switch lifecycle pattern** (`src/components/about/About.tsx` lines 42-83, 167-236, 269-285):
```tsx
  useEffect(() => {
    if (typeof window === "undefined") return;

    const context = gsap.context(() => {
      if (!sectionRef.current) return;

      // --- SCROLL ENTRY / EXIT ANIMATIONS ---
      let hasPulsed = false;
      ...
      // 2. Main About Interaction & Pinning
      ScrollTrigger.create({
        id: "about-pin",
        trigger: sectionRef.current,
        start: "top top",
        end: "+=6000",
        pin: true,
        // Scrolling DOWN into About
        onEnter: () => {
          setIsMenuVisible(true);
          if (!hasEnteredRef.current) {
            hasEnteredRef.current = true;
            setHasEntered(true);
          } else {
            activeTimelineRef.current?.timeScale(1).play(0);
          }
        },
        ...
      });
    }, sectionRef);

    return () => {
      activeTimelineRef.current?.kill();
      context.revert();
    };
  }, [isProgrammaticNavRef]);
```
```tsx
  // --- TAB SWITCHING EXIT ANIMATION ---
  useEffect(() => {
    if (activePersonality === renderedPersonality) return;

    let isCancelled = false;

    // If it hasn't loaded yet, swap instantly
    if (!hasEntered || !rootRef.current) {
      setRenderedPersonality(activePersonality);
      return;
    }

    const currentRoot = rootRef.current;

    // Explicit, highly-visible Exit Animation
    gsap.to(currentRoot, {
      y: 40,               // Drops down
      opacity: 0,          // Fades out
      scale: 0.95,         // Shrinks slightly
      filter: "blur(8px)", // Cinematic blur
      duration: 0.35,      // Fast but perceptible
      ease: "power2.in",   // Accelerates out
      onComplete: () => {
        if (!isCancelled) {
          // Once the exit is done, swap the component!
          // The new component's entry animation will automatically reset the blur/opacity.
          setRenderedPersonality(activePersonality);
        }
      },
    });

    return () => {
      isCancelled = true;
      gsap.killTweensOf(currentRoot);
    };
  }, [activePersonality, renderedPersonality, hasEntered]);
```
```tsx
  return (
    <section
      id="about-section"
      ref={sectionRef}
      className="noise relative z-30 flex h-screen items-center justify-center overflow-hidden bg-blue-950"
    >
```
**How to adapt:**
- Migrate `gsap.context(...)` + `ScrollTrigger.create` to `gsap.matchMedia()` with `{ isDesktop: "(min-width: 768px)", reduceMotion: "(prefers-reduced-motion: reduce)" }`, returning `() => { activeTimelineRef.current?.kill(); mm.revert(); }`.
- Remove the old `snap` trigger (lines 53-65) and all `#storm-wipe` / `stormTl` code (lines 50-51, 108-150).
- On desktop (`isDesktop && !reduceMotion`): set `id: "about-pin"`, `end: "+=1400"`, `refreshPriority: 2`, `pin: true`.
  - Track `isInAboutRef = useRef(false)`.
  - On `onEnter`/`onEnterBack`: set `isInAboutRef.current = true`, `setIsMenuVisible(true)`, reset `hasOpenedOnScroll = false`, and play `activeTimelineRef.current` (or trigger `setHasEntered(true)` on first visit).
  - On `onUpdate`: guard `if (isProgrammaticNavRef.current || isTransitioningRef.current) return;`; at `self.direction === 1 && self.progress >= 0.25 && !hasOpenedOnScroll`, set `hasOpenedOnScroll = true`, dispatch `"force-menu-open"`, and register the glow pulse (`gsap.fromTo("#about-floating-menu", ...)`) inside `context.add(...)` (`WR-03`).
  - On `onLeave` & `onLeaveBack`: ALWAYS set `isInAboutRef.current = false`, `setIsMenuVisible(false)` (`CR-03`), reverse `activeTimelineRef.current`, and on `onLeave` (when `!isTransitioningRef.current && !isProgrammaticNavRef.current`) invoke `pixelTransitionTo(...)` to `projects-horizontal.start`.
- On mobile or reduced motion (`!isDesktop || reduceMotion`): immediately set `hasEnteredRef.current = true; isInAboutRef.current = true; setHasEntered(true);`, and attach a non-pinned `ScrollTrigger` (`start: "top 65%", end: "bottom 35%"`) to toggle `setIsMenuVisible(true/false)` while `#about-section` is in view (`CHOR-06`).
- In the `[renderedPersonality, hasEntered]` effect (lines 203-236): if `isReducedMotion`, call `activeTimelineRef.current.progress(1)` so `opacity-0` `AboutSplit`/`AboutResume`/`AboutVideo` roots snap visible immediately; else if `!isInAboutRef.current`, call `activeTimelineRef.current.progress(0).pause()` (`WR-05`).
- Update `<section id="about-section">` classes to `noise relative z-30 flex min-h-screen md:h-screen items-center justify-center overflow-x-hidden md:overflow-hidden bg-[#0f2854]` so mobile views (`AboutResume`/`AboutSplit`) do not clip vertically and background matches `#0f2854` (`02-UI-SPEC.md`).

---

### `src/components/about/AboutFloatingMenu.tsx` (component, event-driven)

**Analog:** `src/components/about/AboutFloatingMenu.tsx` (self)

**Timer cleanup, force-open listener & conditional class list pattern** (`src/components/about/AboutFloatingMenu.tsx` lines 29-31, 43-86, 89-101):
```tsx
  const [isExpanded, setIsExpanded] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const isMenuExpanded = isVisible && isExpanded;
...
  const clearCloseTimer = () => {
    if (closeTimerRef.current === null) return;
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  };
...
  // Listens for the GSAP ScrollTrigger to force the menu open
  useEffect(() => {
    const handleForceOpen = () => {
      clearCloseTimer();
      setIsExpanded(true);
      
      // Optional: Auto-collapse it after 2 seconds if they don't interact
      closeTimerRef.current = window.setTimeout(() => {
        setIsExpanded(false);
        closeTimerRef.current = null;
      }, 2500); 
    };

    window.addEventListener("force-menu-open", handleForceOpen);
    return () => window.removeEventListener("force-menu-open", handleForceOpen);
  }, []);
```
```tsx
      className={[
        "fixed bottom-8 left-8 z-50 flex h-14 items-center overflow-hidden border border-cyan-300/20 bg-gradient-to-b from-slate-950/30 to-slate-950/50 text-white shadow-[0_4px_34px_rgba(34,211,238,0.35),inset_0_1px_1px_rgba(255,255,255,0.45),inset_0_-8px_20px_rgba(255,255,255,0.06),inset_0_0_0_1px_rgba(255,255,255,0.12)] transition-all duration-500 ease-out",
        isVisible
          ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-4 scale-95 opacity-0",
        isMenuExpanded
          ? "w-[min(88vw,28rem)] rounded-full px-2"
          : "w-14 rounded-full px-0",
      ].join(" ")}
```
**How to adapt:**
- Track `isVisibleRef` (or depend on `isVisible` inside `useEffect`) so whenever `isVisible` becomes `false`, `clearCloseTimer()` runs and `setIsExpanded(false)` resets the pill to its collapsed `56px` (`w-14`) state before re-entry (`D-03`, `D-05`, `CR-03`).
- Guard `handleForceOpen` with `if (!isVisibleRef.current) return;` so stray events cannot expand the pill offscreen.
- Keep `useLiquidGlass(...)`, `aria-hidden={!isVisible}`, and the `.join(" ")` class formatting convention unchanged.

---

### `src/components/projects/Projects.tsx` (component, event-driven)

**Analog:** `src/components/projects/Projects.tsx` (self) & `src/components/contact/Contact.tsx` (lines 24-27 for normal-flow `relative z-30` section shell)

**Normal-flow opaque section shell pattern** (`src/components/contact/Contact.tsx` lines 24-27):
```tsx
    <section 
      id="contact-section" 
      className="relative z-30 flex min-h-screen w-full items-center justify-center bg-[#0d0e12] px-6 py-20 text-white"
    >
```

**Existing Projects imports & panel composition pattern** (`src/components/projects/Projects.tsx` lines 1-23, 126-163):
```tsx
// src/components/projects/Projects.tsx
"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useScrollContext } from "@/components/providers/ScrollProvider";
import Project1 from "./Project1";
import Project2 from "./Project2";
import Project3 from "./Project3";
```
**How to adapt:**
- Replace `fixed inset-0 ... z-50` + `autoAlpha: 0` + `#about-section` `+=6000` timeline (lines 21-162) with a normal-flow `<section id="projects-section" ref={sectionRef} className="relative z-30 min-h-screen md:h-screen w-full overflow-visible md:overflow-hidden bg-[#0f2854]">` (plus `motion-reduce:h-auto motion-reduce:overflow-visible` for desktop `prefers-reduced-motion: reduce`).
- Inside `#projects-section`, render the minimal header row (`pt-24 px-6`, `PROJECTS` badge + live `0%–100%` readout per `02-UI-SPEC.md`) and `<div ref={trackRef} id="projects-track" className="flex flex-col w-full md:h-full md:w-max md:flex-row motion-reduce:flex-col motion-reduce:w-full motion-reduce:h-auto">`.
- Each project wrapper uses `w-full min-h-[70vh] md:h-full md:w-screen md:shrink-0 motion-reduce:w-full motion-reduce:min-h-[70vh]` wrapping `<Project1 />`, `<Project2 />`, `<Project3 />`.
- Inside `useEffect`, use `gsap.matchMedia()` (`{ isDesktop: "(min-width: 768px)", reduceMotion: "(prefers-reduced-motion: reduce)" }`): when `isDesktop && !reduceMotion`, register `gsap.to(track, { x: () => -getDistance(), ease: "none", scrollTrigger: { id: "projects-horizontal", trigger: section, start: "top top", end: () => "+=" + getDistance(), pin: true, scrub: 0.8, invalidateOnRefresh: true, refreshPriority: 1, ... } })`, updating `progressPct` in `onUpdate`, setting `activeZone = "contact"` in `onLeave`, and calling `pixelTransitionTo(aboutTarget, "about")` in `onLeaveBack` when `!isTransitioningRef.current && !isProgrammaticNavRef.current && !isSnappingRef.current && !isCooldownRef.current`.

---

### `src/components/projects/Project1.tsx`, `Project2.tsx`, `Project3.tsx` (components, presentational)

**Analog:** `src/components/projects/Project1.tsx`–`Project3.tsx` (self) & `src/components/ui/DevelopmentSplash.tsx` (line 28 for `text-2xl font-bold ... md:text-5xl`)

**Current card pattern** (`src/components/projects/Project1.tsx` lines 1-8):
```tsx
// src/components/projects/Project1.tsx
export default function Project1() {
  return (
    <div className="flex h-full w-full items-center justify-center border-r border-white/10 bg-[#17243e]">
      <h1 className="text-5xl font-bold text-white">Project 1: FocusFlow</h1>
    </div>
  );
}
```
**Responsive heading scale analog** (`src/components/ui/DevelopmentSplash.tsx` lines 26-31):
```tsx
      <h1
        id="splash-title"
        className="text-2xl font-bold tracking-tight md:text-5xl"
      >
        Still in development
      </h1>
```
**How to adapt:**
- Update card titles from `text-5xl` to `text-2xl font-bold text-white md:text-5xl` (or `h2` / `h1` matching `02-UI-SPEC.md` Heading `24px` mobile / Display `48px` desktop) inside padded responsive containers (`px-4 py-12 md:p-6`).
- Change horizontal dividers `border-r border-white/10` (`Project1.tsx:4`, `Project2.tsx:4`) to responsive `border-b border-white/10 md:border-b-0 md:border-r motion-reduce:border-b motion-reduce:border-r-0` so stacked mobile and reduced-motion cards divide cleanly horizontally instead of showing a dangling right border.

## Shared Patterns

### 1. Single GSAP + ScrollTrigger Registry
**Source:** `src/lib/gsap.ts` lines 1-10
**Apply to:** `ScrollProvider.tsx`, `Hero.tsx`, `About.tsx`, `Projects.tsx`, `Navbar.tsx`, `PixelTransition.tsx`
```tsx
"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };
```
*Rule:* Never import from `"gsap/dist/ScrollTrigger"` or raw `"gsap"` when registering or querying `ScrollTrigger`.

### 2. `gsap.matchMedia()` & `gsap.context()` Cleanup
**Source:** `src/components/about/About.tsx` lines 42-46, 158-164 & `02-RESEARCH.md` lines 344-408
**Apply to:** `Hero.tsx`, `About.tsx`, `Projects.tsx`
```tsx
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
        // Desktop-only pins/snaps vs. mobile/reduced-motion fallback
      },
    );

    return () => {
      mm.revert();
    };
  }, [...]);
```
*Rule:* Any tween created inside a `ScrollTrigger` callback (`onEnter`, `onUpdate`, `onLeave`) must be wrapped in `context.add(...)` or stored in a component ref and killed in cleanup (`WR-03`).

### 3. Lenis Input Gating & Programmatic Navigation Bypass
**Source:** `src/components/providers/ScrollProvider.tsx` lines 129-211
**Apply to:** `ScrollProvider.tsx`, `Navbar.tsx`, `Hero.tsx`, `About.tsx`, `Projects.tsx`
- Always pass `force: true` on choreography `lenis.scrollTo(...)` calls that execute while `lenis.stop()` or `lock: true` may be active, and guard against `!isSplashLockedRef.current`.
- Always read `isProgrammaticNavRef.current`, `isSnappingRef.current`, `isCooldownRef.current`, and `isTransitioningRef.current` at the top of `hero-snap`, `about-pin.onUpdate`, `about-pin.onLeave`, and `projects-horizontal.onLeaveBack` so programmatic `Navbar` jumps never trigger intermediate snaps or `PixelTransition`.
- Target `Math.ceil(st.start)` when scrolling to `about-pin` or `projects-horizontal` to avoid fractional-pixel `onLeaveBack` misfires.

### 4. Client-Safe SSR Hydration & Browser Global Guards
**Source:** `src/components/ui/DevelopmentSplash.tsx` lines 55-94 & `src/components/providers/ScrollProvider.tsx` line 71
**Apply to:** `PixelTransition.tsx`, `ScrollProvider.tsx`, `About.tsx`, `Projects.tsx`, `Hero.tsx`
- Guard `useEffect` browser-only setup with `if (typeof window === "undefined") return;`.
- Never use `Math.random()` inside React JSX render; use deterministic index arithmetic for `PixelTransition` tile variants so server HTML and client hydration match.

### 5. Z-Index Layering & Opaque Section Occlusion
**Source:** `src/components/hero/Hero.tsx` line 20, `src/components/about/About.tsx` line 273, `src/components/contact/Contact.tsx` line 26, `src/components/navbar/Navbar.tsx` line 73, `src/components/ui/DevelopmentSplash.tsx` line 148
**Apply to:** `Hero.tsx`, `About.tsx`, `Projects.tsx`, `Contact.tsx`, `PixelTransition.tsx`, `AboutFloatingMenu.tsx`
- `#hero-section`: `z-0` (contains its `fixed inset-0` layers)
- `#about-section`, `#projects-section`, `#contact-section`: `relative z-30` with opaque backgrounds (`bg-[#0f2854]` for About & Projects, `bg-[#0d0e12]` for Contact)
- `AboutFloatingMenu`: `fixed bottom-8 left-8 z-50`
- `PixelTransition`: `fixed inset-0 z-[850] pointer-events-none`
- `Navbar`: `fixed top-0 left-0 z-[999]`
- `DevelopmentSplash`: `fixed inset-0 z-[9999]`

## No Analog Found

All 11 target files have direct or role-matched tracked analogs in `src/`. Two specific implementation mechanics are new to `src/` and should copy directly from `02-RESEARCH.md` / `.planning/spikes/003-horizontal-projects-to-contact/index.html`:

| File / Mechanism | Role | Data Flow | Reason |
|------------------|------|-----------|--------|
| `src/components/ui/PixelTransition.tsx` (deterministic `12×8` tile grid + GSAP stagger cover/uncover) | component | event-driven | `DevelopmentSplash.tsx` provides the fixed-overlay component structure, while the 96-tile `grid-cols-12 grid-rows-8` cover/uncover animation comes from `02-RESEARCH.md` Pattern 3 & `Spike 003` |
| `ScrollProvider.tsx` (`options.virtualScroll` + `snapWithCooldown` + `pixelTransitionTo`) | provider | event-driven | Current `ScrollProvider.tsx` only has `scrollToTarget`; `virtualScroll` constructor option and `300ms`/`280ms` cooldowns come from `02-RESEARCH.md` Pattern 1 & `lenis@1.3.23` |

## Metadata

**Analog search scope:** `src/app/`, `src/components/providers/`, `src/components/ui/`, `src/components/navbar/`, `src/components/hero/`, `src/components/about/`, `src/components/projects/`, `src/components/contact/`, `src/lib/` (verified git-tracked via `git ls-files -- src/`)
**Files scanned:** 14 source files + 7 planning/reference docs
**Pattern extraction date:** 2026-11-30
